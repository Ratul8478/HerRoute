package com.example

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ExampleRobolectricTest {

    @Test
    fun `app name matches SafeHer Travel branding`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val appName = context.getString(R.string.app_name)
        assertEquals("SafeHer Travel", appName)
    }

    @Test
    fun `auth and safety strings are properly defined`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val googleLabel = context.getString(R.string.login_google_alt)
        val otpLabel = context.getString(R.string.login_send_otp)
        assertTrue(googleLabel.contains("Google"))
        assertTrue(otpLabel.isNotBlank())
    }
}
