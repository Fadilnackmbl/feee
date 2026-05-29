package com.skydashindo.app

import android.app.Application
import android.webkit.WebView

class SkyDashApp : Application() {
    override fun onCreate() {
        super.onCreate()
        // Aktifkan remote debugging WebView hanya di build debug
        if (BuildConfig.DEBUG) {
            WebView.setWebContentsDebuggingEnabled(true)
        }
    }
}
