// ============================================================
//  Sky Dash — App Configuration
// ============================================================
//  Ganti nilai BASE_URL di bawah jika domain Anda berubah.
//  Contoh:  const val BASE_URL = "https://www.skydashindo.com"
// ============================================================
package com.skydashindo.app

object Config {
    // URL utama yang dimuat WebView saat aplikasi dibuka
    const val BASE_URL = "https://skydashindo.com"

    // Daftar host yang boleh dibuka DI DALAM WebView.
    // Host lain (Facebook, WhatsApp, Play Store, link external, dll)
    // akan otomatis dibuka di browser/aplikasi eksternal.
    val ALLOWED_HOSTS = listOf(
        "skydashindo.com",
        "www.skydashindo.com"
    )

    // User-Agent tambahan agar website Anda bisa mendeteksi
    // bahwa request datang dari aplikasi Android resmi.
    const val APP_UA_TAG = "SkyDashAndroid/1.0"
}
