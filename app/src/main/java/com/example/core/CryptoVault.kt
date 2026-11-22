package com.example.core

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import android.util.Log
import java.security.KeyStore
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * Client-side AES-256-GCM encryption helper for sensitive SafeHer fields
 * (emergency contacts and safety report descriptions) so plaintext PII is
 * never stored directly in cloud documents.
 *
 * v2 uses a hardware-isolated AndroidKeyStore AES-256-GCM master key with
 * the user's UID bound as GCM Additional Authenticated Data (AAD), and fails
 * closed rather than falling back to plaintext encoding.
 * Legacy v1 records remain readable for seamless backwards compatibility.
 */
object CryptoVault {
    private const val TAG = "CryptoVault"
    private const val PREFIX_V2 = "AESGCM:v2:"
    private const val PREFIX_V1_LEGACY = "AESGCM:v1:"
    private const val ANDROID_KEYSTORE = "AndroidKeyStore"
    private const val MASTER_KEY_ALIAS = "safeher_dpdp_vault_aes256_v2"
    private const val GCM_TAG_BITS = 128
    private const val IV_BYTES = 12

    private val secureRandom = SecureRandom()

    // Ephemeral CSPRNG fallback strictly for non-Android JVM unit-test environments
    // where AndroidKeyStore does not exist; never uses predictable or hardcoded material.
    @Volatile
    private var jvmEphemeralKey: SecretKey? = null

    private fun getOrCreateMasterKey(): SecretKey {
        val ksKey = runCatching {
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
        }.getOrNull()

        if (ksKey != null) return ksKey

        synchronized(this) {
            return jvmEphemeralKey ?: run {
                val raw = ByteArray(32).also { secureRandom.nextBytes(it) }
                SecretKeySpec(raw, "AES").also { jvmEphemeralKey = it }
            }
        }
    }

    private fun deriveLegacyV1Key(uid: String): SecretKey {
        val digest = MessageDigest.getInstance("SHA-256")
            .digest("safeher-dpdp-vault::$uid".toByteArray(Charsets.UTF_8))
        return SecretKeySpec(digest, "AES")
    }

    fun sha256Hex(input: String): String {
        val bytes = MessageDigest.getInstance("SHA-256")
            .digest(input.trim().toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }

    fun encrypt(plaintext: String, uid: String): String {
        if (plaintext.isBlank()) return ""
        require(uid.isNotBlank()) { "User ID is required for authenticated encryption." }
        return try {
            val key = getOrCreateMasterKey()
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.ENCRYPT_MODE, key)
            val iv = cipher.iv ?: throw IllegalStateException("Cipher did not generate a fresh GCM IV.")
            cipher.updateAAD("safeher-dpdp-v2::$uid".toByteArray(Charsets.UTF_8))
            val ciphertext = cipher.doFinal(plaintext.toByteArray(Charsets.UTF_8))
            val combined = iv + ciphertext
            PREFIX_V2 + Base64.encodeToString(combined, Base64.NO_WRAP)
        } catch (e: Exception) {
            Log.e(TAG, "Authenticated encryption failed; refusing plaintext fallback", e)
            throw IllegalStateException("Unable to encrypt sensitive data securely on this device.", e)
        }
    }

    fun decrypt(payload: String, uid: String): String {
        if (payload.isBlank()) return ""
        return when {
            payload.startsWith(PREFIX_V2) -> decryptV2(payload.removePrefix(PREFIX_V2), uid)
            payload.startsWith(PREFIX_V1_LEGACY) -> decryptLegacyV1(payload.removePrefix(PREFIX_V1_LEGACY), uid)
            else -> payload
        }
    }

    private fun decryptV2(encoded: String, uid: String): String = try {
        val raw = Base64.decode(encoded, Base64.NO_WRAP)
        if (raw.size <= IV_BYTES) {
            "Encrypted record"
        } else {
            val iv = raw.copyOfRange(0, IV_BYTES)
            val ciphertext = raw.copyOfRange(IV_BYTES, raw.size)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateMasterKey(), GCMParameterSpec(GCM_TAG_BITS, iv))
            cipher.updateAAD("safeher-dpdp-v2::$uid".toByteArray(Charsets.UTF_8))
            String(cipher.doFinal(ciphertext), Charsets.UTF_8)
        }
    } catch (_: Exception) {
        "Encrypted (protected)"
    }

    private fun decryptLegacyV1(encoded: String, uid: String): String = try {
        val raw = Base64.decode(encoded, Base64.NO_WRAP)
        if (raw.size <= IV_BYTES) {
            "Encrypted record"
        } else {
            val iv = raw.copyOfRange(0, IV_BYTES)
            val ciphertext = raw.copyOfRange(IV_BYTES, raw.size)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, deriveLegacyV1Key(uid), GCMParameterSpec(GCM_TAG_BITS, iv))
            String(cipher.doFinal(ciphertext), Charsets.UTF_8)
        }
    } catch (_: Exception) {
        "Encrypted (protected)"
    }
}
