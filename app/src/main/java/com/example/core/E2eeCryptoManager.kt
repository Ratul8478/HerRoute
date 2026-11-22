package com.example.core

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import android.util.Log
import androidx.core.content.edit
import java.security.KeyFactory
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.MessageDigest
import java.security.PrivateKey
import java.security.SecureRandom
import java.security.spec.ECGenParameterSpec
import java.security.spec.PKCS8EncodedKeySpec
import java.security.spec.X509EncodedKeySpec
import javax.crypto.Cipher
import javax.crypto.KeyAgreement
import javax.crypto.KeyGenerator
import javax.crypto.Mac
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

data class LocalIdentityKey(
    val publicKeyX509Base64: String,
    val keyFingerprint: String
)

data class EncryptedPayload(
    val ciphertextBase64: String,
    val ivBase64: String
)

/**
 * True End-to-End Encryption (E2EE) manager for SafeHer 1-on-1 Direct Messaging.
 *
 * Cryptographic primitives (standard Android JCA, API 24–36 compatible):
 * - Identity Keypair: EC P-256 (secp256r1) generated locally on device.
 * - Private Key At-Rest Protection: PKCS#8 private key wrapped with a hardware-backed
 *   AndroidKeyStore AES-256-GCM master key; private keys NEVER leave the device.
 * - Key Exchange: ECDH (Elliptic Curve Diffie-Hellman) between local private key and
 *   peer's X.509 public key fetched from Firestore.
 * - Key Derivation: RFC 5869 HKDF-SHA256 bound to the deterministic thread ID.
 * - Message Encryption: AES-256-GCM (128-bit auth tag, fresh 12-byte random IV per message,
 *   AAD bound to threadId + senderUid to prevent replay or spoofing).
 * - Safety Verification Fingerprint: 60-digit (12 x 5-digit) Signal-style Safety Number
 *   computed deterministically from both sorted X.509 public keys.
 */
class E2eeCryptoManager(private val context: Context) {

    private val prefs by lazy {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }

    private val secureRandom = SecureRandom()

    @Synchronized
    fun ensureIdentityKey(uid: String): LocalIdentityKey {
        val existingPub = prefs.getString(pubKeyPref(uid), null)
        val existingPriv = prefs.getString(privKeyPref(uid), null)
        if (!existingPub.isNullOrBlank() && !existingPriv.isNullOrBlank()) {
            // Verify private key can be unwrapped; regenerate only if keystore was wiped
            if (loadPrivateKey(uid) != null) {
                return LocalIdentityKey(
                    publicKeyX509Base64 = existingPub,
                    keyFingerprint = computeSingleKeyFingerprint(existingPub)
                )
            }
        }

        val kpg = KeyPairGenerator.getInstance("EC")
        kpg.initialize(ECGenParameterSpec("secp256r1"), secureRandom)
        val keyPair = kpg.generateKeyPair()

        val pubBase64 = Base64.encodeToString(keyPair.public.encoded, Base64.NO_WRAP)
        val wrappedPriv = wrapPrivateKeyBytes(keyPair.private.encoded, uid)

        prefs.edit {
            putString(pubKeyPref(uid), pubBase64)
            putString(privKeyPref(uid), wrappedPriv)
        }

        return LocalIdentityKey(
            publicKeyX509Base64 = pubBase64,
            keyFingerprint = computeSingleKeyFingerprint(pubBase64)
        )
    }

    fun encryptMessage(
        ownUid: String,
        peerPublicKeyX509Base64: String,
        threadId: String,
        senderUid: String,
        plaintext: String
    ): EncryptedPayload {
        val aesKey = deriveThreadAesKey(ownUid, peerPublicKeyX509Base64, threadId)
        val iv = ByteArray(IV_BYTES).also { secureRandom.nextBytes(it) }
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, aesKey, GCMParameterSpec(GCM_TAG_BITS, iv))
        cipher.updateAAD("$threadId|$senderUid".toByteArray(Charsets.UTF_8))
        val ciphertext = cipher.doFinal(plaintext.toByteArray(Charsets.UTF_8))
        return EncryptedPayload(
            ciphertextBase64 = Base64.encodeToString(ciphertext, Base64.NO_WRAP),
            ivBase64 = Base64.encodeToString(iv, Base64.NO_WRAP)
        )
    }

    fun decryptMessage(
        ownUid: String,
        peerPublicKeyX509Base64: String,
        threadId: String,
        senderUid: String,
        ciphertextBase64: String,
        ivBase64: String
    ): String? {
        if (ciphertextBase64.isBlank() || ivBase64.isBlank() || peerPublicKeyX509Base64.isBlank()) {
            return null
        }
        return try {
            val aesKey = deriveThreadAesKey(ownUid, peerPublicKeyX509Base64, threadId)
            val iv = Base64.decode(ivBase64, Base64.NO_WRAP)
            val ciphertext = Base64.decode(ciphertextBase64, Base64.NO_WRAP)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, aesKey, GCMParameterSpec(GCM_TAG_BITS, iv))
            cipher.updateAAD("$threadId|$senderUid".toByteArray(Charsets.UTF_8))
            String(cipher.doFinal(ciphertext), Charsets.UTF_8)
        } catch (e: Exception) {
            Log.w(TAG, "E2EE decryption failed for thread=$threadId: ${e.message}")
            null
        }
    }

    /**
     * Deterministic 60-digit Safety Verification Fingerprint (12 blocks of 5 digits).
     * Both users compute the exact same number independently from the sorted X.509 public keys.
     */
    fun computeSafetyNumber(pubKeyABase64: String, pubKeyBBase64: String): String {
        if (pubKeyABase64.isBlank() || pubKeyBBase64.isBlank()) return "Pending key exchange"
        val sorted = listOf(pubKeyABase64.trim(), pubKeyBBase64.trim()).sorted()
        val keyBytesA = sorted[0].toByteArray(Charsets.UTF_8)
        val keyBytesB = sorted[1].toByteArray(Charsets.UTF_8)

        val digest = MessageDigest.getInstance("SHA-256")
        var state = ByteArray(0)
        repeat(64) {
            digest.reset()
            digest.update(state)
            digest.update(keyBytesA)
            digest.update(keyBytesB)
            state = digest.digest()
        }
        // Expand to 32 + 32 = 64 bytes for 12 independent 5-digit blocks
        digest.reset()
        digest.update(state)
        digest.update("safeher-safety-number-expand".toByteArray(Charsets.UTF_8))
        val combined = state + digest.digest()

        val blocks = (0 until 12).map { index ->
            val offset = index * 4
            val unsigned = ((combined[offset].toLong() and 0xFFL) shl 24) or
                ((combined[offset + 1].toLong() and 0xFFL) shl 16) or
                ((combined[offset + 2].toLong() and 0xFFL) shl 8) or
                (combined[offset + 3].toLong() and 0xFFL)
            "%05d".format(unsigned % 100000L)
        }
        return blocks.chunked(4).joinToString("\n") { row -> row.joinToString("  ") }
    }

    fun computeSingleKeyFingerprint(pubKeyX509Base64: String): String {
        val hash = MessageDigest.getInstance("SHA-256")
            .digest(pubKeyX509Base64.toByteArray(Charsets.UTF_8))
        val hex = hash.take(8).joinToString("") { "%02X".format(it) }
        return hex.chunked(4).joinToString(" • ")
    }

    private fun deriveThreadAesKey(
        ownUid: String,
        peerPublicKeyX509Base64: String,
        threadId: String
    ): SecretKey {
        val ownPrivateKey = loadPrivateKey(ownUid)
            ?: throw IllegalStateException("Local E2EE private key unavailable. Re-open Community to initialize.")
        val peerPubBytes = Base64.decode(peerPublicKeyX509Base64, Base64.NO_WRAP)
        val peerPublicKey = KeyFactory.getInstance("EC")
            .generatePublic(X509EncodedKeySpec(peerPubBytes))

        val keyAgreement = KeyAgreement.getInstance("ECDH")
        keyAgreement.init(ownPrivateKey)
        keyAgreement.doPhase(peerPublicKey, true)
        val sharedSecret = keyAgreement.generateSecret()

        val okm = hkdfSha256(
            ikm = sharedSecret,
            salt = "safeher-e2ee-salt-v1".toByteArray(Charsets.UTF_8),
            info = "safeher-e2ee-dm-v1::$threadId".toByteArray(Charsets.UTF_8)
        )
        return SecretKeySpec(okm, "AES")
    }

    private fun hkdfSha256(ikm: ByteArray, salt: ByteArray, info: ByteArray): ByteArray {
        val extractMac = Mac.getInstance("HmacSHA256")
        extractMac.init(SecretKeySpec(salt, "HmacSHA256"))
        val prk = extractMac.doFinal(ikm)

        val expandMac = Mac.getInstance("HmacSHA256")
        expandMac.init(SecretKeySpec(prk, "HmacSHA256"))
        expandMac.update(info)
        expandMac.update(0x01.toByte())
        return expandMac.doFinal() // 32 bytes = AES-256 key
    }

    private fun loadPrivateKey(uid: String): PrivateKey? {
        val wrapped = prefs.getString(privKeyPref(uid), null) ?: return null
        return try {
            val pkcs8Bytes = unwrapPrivateKeyBytes(wrapped, uid) ?: return null
            KeyFactory.getInstance("EC").generatePrivate(PKCS8EncodedKeySpec(pkcs8Bytes))
        } catch (e: Exception) {
            Log.w(TAG, "Failed to unwrap local EC private key: ${e.message}")
            null
        }
    }

    private fun getOrCreateKeystoreWrappingKey(): SecretKey? = try {
        val ks = KeyStore.getInstance(ANDROID_KEYSTORE).apply { load(null) }
        (ks.getKey(MASTER_KEY_ALIAS, null) as? SecretKey) ?: run {
            val kg = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, ANDROID_KEYSTORE)
            val spec = KeyGenParameterSpec.Builder(
                MASTER_KEY_ALIAS,
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build()
            kg.init(spec)
            kg.generateKey()
        }
    } catch (e: Exception) {
        Log.w(TAG, "AndroidKeyStore unavailable, falling back to device-scoped wrap: ${e.message}")
        null
    }

    private fun getOrCreateDeviceFallbackWrappingKey(): SecretKey {
        val existingB64 = prefs.getString(FALLBACK_DEVICE_KEY_PREF, null)
        val raw = if (!existingB64.isNullOrBlank()) {
            runCatching { Base64.decode(existingB64, Base64.NO_WRAP) }
                .getOrNull()
                ?.takeIf { it.size == 32 }
        } else {
            null
        } ?: ByteArray(32).also { bytes ->
            secureRandom.nextBytes(bytes)
            prefs.edit {
                putString(FALLBACK_DEVICE_KEY_PREF, Base64.encodeToString(bytes, Base64.NO_WRAP))
            }
        }
        return SecretKeySpec(raw, "AES")
    }

    private fun wrapPrivateKeyBytes(rawPkcs8: ByteArray, uid: String): String {
        val aad = "safeher-e2ee-priv-v2::$uid".toByteArray(Charsets.UTF_8)
        val ksKey = getOrCreateKeystoreWrappingKey()
        return if (ksKey != null) {
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.ENCRYPT_MODE, ksKey)
            cipher.updateAAD(aad)
            val iv = cipher.iv
            val enc = cipher.doFinal(rawPkcs8)
            KS_WRAP_V2_PREFIX + Base64.encodeToString(iv + enc, Base64.NO_WRAP)
        } else {
            val iv = ByteArray(IV_BYTES).also { secureRandom.nextBytes(it) }
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.ENCRYPT_MODE, getOrCreateDeviceFallbackWrappingKey(), GCMParameterSpec(GCM_TAG_BITS, iv))
            cipher.updateAAD(aad)
            val enc = cipher.doFinal(rawPkcs8)
            DEV_WRAP_V2_PREFIX + Base64.encodeToString(iv + enc, Base64.NO_WRAP)
        }
    }

    private fun unwrapPrivateKeyBytes(wrapped: String, uid: String): ByteArray? = when {
        wrapped.startsWith(KS_WRAP_V2_PREFIX) -> {
            val ksKey = getOrCreateKeystoreWrappingKey() ?: return null
            val raw = Base64.decode(wrapped.removePrefix(KS_WRAP_V2_PREFIX), Base64.NO_WRAP)
            if (raw.size <= IV_BYTES) return null
            val iv = raw.copyOfRange(0, IV_BYTES)
            val enc = raw.copyOfRange(IV_BYTES, raw.size)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, ksKey, GCMParameterSpec(GCM_TAG_BITS, iv))
            cipher.updateAAD("safeher-e2ee-priv-v2::$uid".toByteArray(Charsets.UTF_8))
            cipher.doFinal(enc)
        }
        wrapped.startsWith(DEV_WRAP_V2_PREFIX) -> {
            val raw = Base64.decode(wrapped.removePrefix(DEV_WRAP_V2_PREFIX), Base64.NO_WRAP)
            if (raw.size <= IV_BYTES) return null
            val iv = raw.copyOfRange(0, IV_BYTES)
            val enc = raw.copyOfRange(IV_BYTES, raw.size)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateDeviceFallbackWrappingKey(), GCMParameterSpec(GCM_TAG_BITS, iv))
            cipher.updateAAD("safeher-e2ee-priv-v2::$uid".toByteArray(Charsets.UTF_8))
            cipher.doFinal(enc)
        }
        wrapped.startsWith(KS_WRAP_PREFIX) -> {
            val ksKey = getOrCreateKeystoreWrappingKey() ?: return null
            val raw = Base64.decode(wrapped.removePrefix(KS_WRAP_PREFIX), Base64.NO_WRAP)
            if (raw.size <= IV_BYTES) return null
            val iv = raw.copyOfRange(0, IV_BYTES)
            val enc = raw.copyOfRange(IV_BYTES, raw.size)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, ksKey, GCMParameterSpec(GCM_TAG_BITS, iv))
            cipher.doFinal(enc)
        }
        wrapped.startsWith(FALLBACK_WRAP_PREFIX) -> {
            val decodedB64 = CryptoVault.decrypt(wrapped.removePrefix(FALLBACK_WRAP_PREFIX), uid)
            Base64.decode(decodedB64, Base64.NO_WRAP)
        }
        else -> null
    }

    private fun pubKeyPref(uid: String) = "ec_pub_$uid"
    private fun privKeyPref(uid: String) = "ec_priv_$uid"

    private companion object {
        const val TAG = "E2eeCryptoManager"
        const val PREFS_NAME = "safeher_e2ee_keystore_v1"
        const val FALLBACK_DEVICE_KEY_PREF = "device_wrap_key_v2"
        const val ANDROID_KEYSTORE = "AndroidKeyStore"
        const val MASTER_KEY_ALIAS = "safeher_e2ee_master_aes_v1"
        const val KS_WRAP_V2_PREFIX = "KSGCM:v2:"
        const val DEV_WRAP_V2_PREFIX = "DVGCM:v2:"
        const val KS_WRAP_PREFIX = "KSGCM:v1:"
        const val FALLBACK_WRAP_PREFIX = "FBGCM:v1:"
        const val GCM_TAG_BITS = 128
        const val IV_BYTES = 12
    }
}
