package com.example

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class PhoneNumberNormalizerTest {

    @Test
    fun `normalizes standard 10-digit Indian mobile numbers starting with 6 to 9`() {
        listOf("6123456789", "7123456789", "8123456789", "9876543210").forEach { local ->
            val result = PhoneNumberNormalizer.normalize("+91", local)
            assertTrue("Expected $local to be valid", result is NormalizedPhoneResult.Valid)
            val valid = result as NormalizedPhoneResult.Valid
            assertEquals("+91$local", valid.e164)
            assertEquals(local, valid.cleanedLocalDigits)
        }
    }

    @Test
    fun `strips domestic leading zero and duplicated +91 or 91 prefix for Indian numbers`() {
        val withZero = PhoneNumberNormalizer.normalize("+91", "09876543210")
        assertTrue(withZero is NormalizedPhoneResult.Valid)
        assertEquals("+919876543210", (withZero as NormalizedPhoneResult.Valid).e164)

        val with91 = PhoneNumberNormalizer.normalize("+91", "919876543210")
        assertTrue(with91 is NormalizedPhoneResult.Valid)
        assertEquals("+919876543210", (with91 as NormalizedPhoneResult.Valid).e164)

        val formattedPlus91 = PhoneNumberNormalizer.normalize("+91", "+91 98765-43210")
        assertTrue(formattedPlus91 is NormalizedPhoneResult.Valid)
        assertEquals("+919876543210", (formattedPlus91 as NormalizedPhoneResult.Valid).e164)
    }

    @Test
    fun `extracts pasted Indian +91 number cleanly and rejects foreign prefixes`() {
        val (inCode, inLocal) = PhoneNumberNormalizer.extractCountryCodeAndLocal("+91 98765 43210", "+91")
        assertEquals("+91", inCode)
        assertEquals("9876543210", inLocal)
        assertFalse(PhoneNumberNormalizer.hasForeignCountryPrefix("+91 98765 43210"))

        assertTrue(PhoneNumberNormalizer.hasForeignCountryPrefix("+8801712345678"))
        assertTrue(PhoneNumberNormalizer.hasForeignCountryPrefix("+16505553434"))
        assertTrue(PhoneNumberNormalizer.hasForeignCountryPrefix("+447700900123"))
        assertTrue(PhoneNumberNormalizer.hasForeignCountryPrefix("+971501234567"))

        val (rejectedCode, rejectedLocal) = PhoneNumberNormalizer.extractCountryCodeAndLocal("+880 1712345678", "+91")
        assertEquals("+91", rejectedCode)
        assertEquals("", rejectedLocal)
    }

    @Test
    fun `strictly rejects all non-Indian country codes`() {
        assertTrue(PhoneNumberNormalizer.normalize("+880", "1712345678") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+1", "6505553434") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+44", "7700900123") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+65", "91234567") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+971", "501234567") is NormalizedPhoneResult.Invalid)

        // Also rejects foreign +country codes pasted directly into the input field
        assertTrue(PhoneNumberNormalizer.normalize("+91", "+8801712345678") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+91", "+16505553434") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+91", "+447700900123") is NormalizedPhoneResult.Invalid)
    }

    @Test
    fun `rejects empty, too-short, too-long, or non-mobile Indian numbers`() {
        assertTrue(PhoneNumberNormalizer.normalize("+91", "") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+91", "98765") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+91", "98765432101") is NormalizedPhoneResult.Invalid)
        // Indian mobile numbers must start with 6, 7, 8, or 9
        assertTrue(PhoneNumberNormalizer.normalize("+91", "5876543210") is NormalizedPhoneResult.Invalid)
        assertTrue(PhoneNumberNormalizer.normalize("+91", "1234567890") is NormalizedPhoneResult.Invalid)
    }
}
