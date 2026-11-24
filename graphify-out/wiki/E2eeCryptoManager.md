# E2eeCryptoManager

> 28 nodes

## Key Concepts

- **E2eeCryptoManager** (19 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **SafeHerSecurityAndCryptoTest** (7 connections) — `legacy-android/app/src/test/java/com/example/SafeHerSecurityAndCryptoTest.kt`
- **.ensureIdentityKey()** (7 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.deriveThreadAesKey()** (6 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.loadPrivateKey()** (6 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **ByteArray** (6 connections)
- **.getOrCreateDeviceFallbackWrappingKey()** (5 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.unwrapPrivateKeyBytes()** (5 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.wrapPrivateKeyBytes()** (5 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **E2eeCryptoManager.kt** (5 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.encryptMessage()** (4 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.getOrCreateKeystoreWrappingKey()** (4 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **SecretKey** (4 connections)
- **.hkdfSha256()** (3 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.privKeyPref()** (3 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **EncryptedPayload** (2 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **LocalIdentityKey** (2 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.computeSafetyNumber()** (2 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.computeSingleKeyFingerprint()** (2 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.decryptMessage()** (2 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.pubKeyPref()** (2 connections) — `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- **.`E2eeCryptoManager round-trips ECDH messages and rejects tampered AAD or ciphertext`()** (2 connections) — `legacy-android/app/src/test/java/com/example/SafeHerSecurityAndCryptoTest.kt`
- **.`GoogleMapsRestService redacts API keys from error messages and decodes polylines`()** (2 connections) — `legacy-android/app/src/test/java/com/example/SafeHerSecurityAndCryptoTest.kt`
- **PrivateKey** (2 connections)
- **.`CryptoVault encrypts with v2 prefix, fresh IVs, and enforces UID AAD`()** (1 connections) — `legacy-android/app/src/test/java/com/example/SafeHerSecurityAndCryptoTest.kt`
- *... and 3 more nodes in this community*

## Relationships

- [DeviceSafetyHelpers](DeviceSafetyHelpers.md) (2 shared connections)
- [GeminiSafetyService](GeminiSafetyService.md) (1 shared connections)
- [SafeHerViewModel.kt](SafeHerViewModel.kt.md) (1 shared connections)
- [GeoPointModel](GeoPointModel.md) (1 shared connections)

## Source Files

- `legacy-android/app/src/main/java/com/example/core/E2eeCryptoManager.kt`
- `legacy-android/app/src/test/java/com/example/SafeHerSecurityAndCryptoTest.kt`

## Audit Trail

- EXTRACTED: 58 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*