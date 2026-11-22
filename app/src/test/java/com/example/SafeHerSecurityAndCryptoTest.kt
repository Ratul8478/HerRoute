package com.example

import android.content.Context
import android.net.Uri
import android.util.Base64
import androidx.test.core.app.ApplicationProvider
import com.example.core.CryptoVault
import com.example.core.E2eeCryptoManager
import com.example.data.device.DeviceSafetyHelpers
import com.example.data.model.GeoPointModel
import com.example.data.remote.GoogleMapsRestService
import com.example.data.remote.SupabaseSyncService
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.security.MessageDigest
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class SafeHerSecurityAndCryptoTest {

    @Test
    fun `CryptoVault encrypts with v2 prefix, fresh IVs, and enforces UID AAD`() {
        val secret = "+91 98765 43210"
        val uidA = "user_alpha_123"
        val uidB = "user_beta_456"

        val enc1 = CryptoVault.encrypt(secret, uidA)
        val enc2 = CryptoVault.encrypt(secret, uidA)

        assertTrue("Expected AESGCM:v2: prefix", enc1.startsWith("AESGCM:v2:"))
        assertNotEquals("Each encryption must use a fresh random IV", enc1, enc2)
        assertFalse("Ciphertext must not contain plaintext", enc1.contains("98765"))

        // Same UID decrypts cleanly
        assertEquals(secret, CryptoVault.decrypt(enc1, uidA))
        assertEquals(secret, CryptoVault.decrypt(enc2, uidA))

        // Different UID fails GCM AAD verification
        assertEquals("Encrypted (protected)", CryptoVault.decrypt(enc1, uidB))
    }

    @Test
    fun `CryptoVault maintains read-only compatibility for legacy v1 records`() {
        val uid = "legacy_user_001"
        val plaintext = "Emergency contact +919876543210"
        val digest = MessageDigest.getInstance("SHA-256")
            .digest("safeher-dpdp-vault::$uid".toByteArray(Charsets.UTF_8))
        val iv = ByteArray(12) { (it + 1).toByte() }
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, SecretKeySpec(digest, "AES"), GCMParameterSpec(128, iv))
        val legacyPayload = "AESGCM:v1:" + Base64.encodeToString(
            iv + cipher.doFinal(plaintext.toByteArray(Charsets.UTF_8)),
            Base64.NO_WRAP
        )

        assertEquals(plaintext, CryptoVault.decrypt(legacyPayload, uid))
    }

    @Test
    fun `E2eeCryptoManager round-trips ECDH messages and rejects tampered AAD or ciphertext`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val crypto = E2eeCryptoManager(context)
        val aliceUid = "alice_uid_01"
        val bobUid = "bob_uid_02"
        val threadId = "dm_${aliceUid}_${bobUid}"

        val aliceKey = crypto.ensureIdentityKey(aliceUid)
        val bobKey = crypto.ensureIdentityKey(bobUid)

        // Calling ensureIdentityKey again returns the same persisted public key
        assertEquals(aliceKey.publicKeyX509Base64, crypto.ensureIdentityKey(aliceUid).publicKeyX509Base64)

        // Safety numbers match identically regardless of peer order
        val safetyFromAlice = crypto.computeSafetyNumber(aliceKey.publicKeyX509Base64, bobKey.publicKeyX509Base64)
        val safetyFromBob = crypto.computeSafetyNumber(bobKey.publicKeyX509Base64, aliceKey.publicKeyX509Base64)
        assertEquals(safetyFromAlice, safetyFromBob)

        // Alice encrypts message for Bob
        val message = "Reached Jaipur station safely!"
        val encrypted = crypto.encryptMessage(
            ownUid = aliceUid,
            peerPublicKeyX509Base64 = bobKey.publicKeyX509Base64,
            threadId = threadId,
            senderUid = aliceUid,
            plaintext = message
        )
        assertFalse(encrypted.ciphertextBase64.contains("Jaipur"))

        // Bob decrypts cleanly
        val decrypted = crypto.decryptMessage(
            ownUid = bobUid,
            peerPublicKeyX509Base64 = aliceKey.publicKeyX509Base64,
            threadId = threadId,
            senderUid = aliceUid,
            ciphertextBase64 = encrypted.ciphertextBase64,
            ivBase64 = encrypted.ivBase64
        )
        assertEquals(message, decrypted)

        // Spoofed senderUid fails GCM AAD check
        val spoofedSender = crypto.decryptMessage(
            ownUid = bobUid,
            peerPublicKeyX509Base64 = aliceKey.publicKeyX509Base64,
            threadId = threadId,
            senderUid = bobUid,
            ciphertextBase64 = encrypted.ciphertextBase64,
            ivBase64 = encrypted.ivBase64
        )
        assertNull(spoofedSender)

        // Tampered ciphertext fails GCM authentication tag
        val tamperedBytes = Base64.decode(encrypted.ciphertextBase64, Base64.NO_WRAP).apply {
            this[0] = (this[0].toInt() xor 0xFF).toByte()
        }
        val tampered = crypto.decryptMessage(
            ownUid = bobUid,
            peerPublicKeyX509Base64 = aliceKey.publicKeyX509Base64,
            threadId = threadId,
            senderUid = aliceUid,
            ciphertextBase64 = Base64.encodeToString(tamperedBytes, Base64.NO_WRAP),
            ivBase64 = encrypted.ivBase64
        )
        assertNull(tampered)
    }

    @Test
    fun `DeviceSafetyHelpers allows only https and upi pay URIs`() {
        assertTrue(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("https://www.openstreetmap.org/?mlat=26.9&mlon=75.7")))
        assertTrue(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("upi://pay?pa=safeher@upi&pn=Guide&am=500&cu=INR")))

        // Disallowed dangerous or cleartext schemes
        assertFalse(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("http://example.com")))
        assertFalse(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("file:///etc/passwd")))
        assertFalse(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("content://com.example.provider/secret")))
        assertFalse(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("intent://evil#Intent;end")))
        assertFalse(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("javascript:alert(1)")))
        assertFalse(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("upi://evil?pa=attacker@upi")))
        assertFalse(DeviceSafetyHelpers.isSafeExternalUri(Uri.parse("https://")))
        assertFalse(DeviceSafetyHelpers.isSafeExternalUri(null))
    }

    @Test
    fun `GoogleMapsRestService redacts API keys from error messages and decodes polylines`() {
        val leaked = RuntimeException(
            "Failed GET https://maps.googleapis.com/maps/api/directions/json?origin=26.9,75.7&key=AIzaFakeSecretKey12345&region=in"
        )
        val sanitized = GoogleMapsRestService.sanitizeErrorMessage(leaked)
        assertFalse("API key must be redacted from logs", sanitized.contains("AIzaFakeSecretKey12345"))
        assertTrue(sanitized.contains("key=REDACTED"))

        // Google official polyline example: "_p~iF~ps|U_ulLnnqC_mqNvxq`@"
        val points = GoogleMapsRestService.decodeGooglePolyline("_p~iF~ps|U_ulLnnqC_mqNvxq`@")
        assertEquals(3, points.size)
        assertEquals(38.5, points[0].lat, 0.001)
        assertEquals(-120.2, points[0].lng, 0.001)
        assertEquals(43.252, points[2].lat, 0.001)
        assertEquals(-126.453, points[2].lng, 0.001)

        val cleanedStep = GoogleMapsRestService.stripHtmlTags("Head <b>north</b> on <div>MI Road</div>&nbsp;&amp; turn left")
        assertNotNull(cleanedStep)
        assertFalse(cleanedStep.contains("<b>"))
        assertTrue(cleanedStep.contains("MI Road"))
        assertTrue(cleanedStep.contains("&"))

        // Standalone raw Google API key in an error string must also be redacted
        val rawKeyLeak = GoogleMapsRestService.sanitizeErrorString("Denied key AIzaSyFakeToken1234567890abcdefg")
        assertFalse(rawKeyLeak.contains("AIzaSyFakeToken"))
        assertTrue(rawKeyLeak.contains("REDACTED_API_KEY"))

        // Coordinate bounds validation
        assertTrue(GoogleMapsRestService.isValidCoord(GeoPointModel(26.9124, 75.7873)))
        assertFalse(GoogleMapsRestService.isValidCoord(GeoPointModel(Double.NaN, 75.7873)))
        assertFalse(GoogleMapsRestService.isValidCoord(GeoPointModel(95.0, 75.7873)))
    }

    @Test
    fun `SupabaseSyncService accepts publishable anon keys and blocks privileged service_role keys`() {
        assertTrue(SupabaseSyncService.isSafeClientAnonKey("sb_publishable_demo_public_key_123"))

        // Standard anon JWT payload: {"role":"anon"}
        val anonPayload = Base64.encodeToString(
            """{"role":"anon"}""".toByteArray(Charsets.UTF_8),
            Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING
        )
        assertTrue(SupabaseSyncService.isSafeClientAnonKey("eyJhbGciOiJIUzI1NiJ9.$anonPayload.sig"))

        // Privileged service_role JWT payload: {"role":"service_role"} must be rejected
        val serviceRolePayload = Base64.encodeToString(
            """{"role":"service_role"}""".toByteArray(Charsets.UTF_8),
            Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING
        )
        assertFalse(SupabaseSyncService.isSafeClientAnonKey("eyJhbGciOiJIUzI1NiJ9.$serviceRolePayload.sig"))

        // Supabase secret key prefix and placeholders must be rejected
        assertFalse(SupabaseSyncService.isSafeClientAnonKey("sb_secret_privileged_key_999"))
        assertFalse(SupabaseSyncService.isSafeClientAnonKey("YOUR_SUPABASE_ANON_KEY"))
        assertFalse(SupabaseSyncService.isSafeClientAnonKey(""))
    }
}
