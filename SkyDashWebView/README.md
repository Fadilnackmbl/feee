# Sky Dash — Android WebView App

Source code Android Studio yang dibungkus untuk memuat **https://skydashindo.com** sebagai aplikasi Android native (WebView wrapper). Siap dibuild jadi APK/AAB dan diupload ke Google Play Console.

---

## Isi paket

```
SkyDashWebView/
├── build.gradle              ← Project-level Gradle config
├── settings.gradle
├── gradle.properties
├── gradle/wrapper/
│   └── gradle-wrapper.properties
└── app/
    ├── build.gradle          ← Module-level (versi SDK, dependencies)
    ├── proguard-rules.pro
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/com/skydashindo/app/
        │   ├── Config.kt         ← ⭐ GANTI DOMAIN DI SINI
        │   ├── MainActivity.kt   ← WebView logic
        │   └── SkyDashApp.kt
        └── res/
            ├── layout/activity_main.xml
            ├── values/{strings,colors,themes}.xml
            ├── drawable/{splash_background, ic_launcher_foreground}.xml
            ├── mipmap-anydpi-v26/{ic_launcher, ic_launcher_round}.xml
            └── xml/{network_security_config, backup_rules, data_extraction_rules}.xml
```

---

## ⭐ Cara mengganti domain

Buka file: `app/src/main/java/com/skydashindo/app/Config.kt`

```kotlin
object Config {
    const val BASE_URL = "https://skydashindo.com"       // ← ganti di sini

    val ALLOWED_HOSTS = listOf(
        "skydashindo.com",
        "www.skydashindo.com"
    )
}
```

Lalu update juga file: `app/src/main/res/xml/network_security_config.xml`

```xml
<domain includeSubdomains="true">skydashindo.com</domain>   <!-- ganti host -->
```

Selesai. Tidak ada perubahan lain yang diperlukan.

---

## Cara build APK / AAB di Android Studio

### Persyaratan
- Android Studio **Hedgehog (2023.1.1)** atau lebih baru
- JDK 17 (otomatis terbawa Android Studio)
- Internet (untuk download Gradle 8.6 + dependencies pertama kali)

### Langkah
1. **Extract ZIP** ke folder bebas (mis. `C:\Projects\SkyDashWebView`).
2. Buka Android Studio → **File → Open** → pilih folder `SkyDashWebView`.
3. Tunggu Gradle sync selesai (sekitar 2–5 menit pertama kali).
4. Generate **signing key** (wajib untuk Play Store):
   - Menu **Build → Generate Signed Bundle / APK**
   - Pilih **Android App Bundle (AAB)** (format wajib Play Console)
   - **Create new keystore** → isi password & informasi pemilik → **simpan keystore-nya di tempat aman, jangan hilang!**
5. Pilih **release** variant → **Finish**.
6. File AAB ada di: `app/release/app-release.aab` → upload ke Play Console.

> Untuk testing cepat di HP fisik (bukan ke Play Store): cukup klik tombol **Run ▶** di Android Studio dengan HP tersambung via USB (USB Debugging aktif).

---

## Fitur yang sudah ada

- ✅ WebView dengan JavaScript, cookie, DOM storage, dan database aktif
- ✅ **Swipe-to-refresh** (tarik ke bawah untuk reload)
- ✅ **Progress bar** di atas saat halaman dimuat
- ✅ **Offline screen** dengan tombol "Coba Lagi" saat tidak ada internet
- ✅ **Tombol back** otomatis kembali ke halaman sebelumnya di dalam WebView
- ✅ **Link eksternal** (di luar `skydashindo.com`) otomatis dibuka di browser/aplikasi lain (WhatsApp, Telegram, dll)
- ✅ **Download manager** Android built-in untuk file yang di-download dari web
- ✅ **Splash screen** bertema gelap (warna #0b1437) dengan icon paper plane
- ✅ **Adaptive icon** untuk Android 8.0+
- ✅ **Network security config**: hanya HTTPS (cleartext disabled)
- ✅ **Custom User-Agent tag** `SkyDashAndroid/1.0` agar website bisa mendeteksi traffic dari app
- ✅ ProGuard aktif di build release (ukuran APK lebih kecil)

---

## Permissions yang diminta

Hanya **2 permission ringan** — tidak ada permission sensitif yang perlu user approve secara runtime:

- `INTERNET` — wajib untuk WebView
- `ACCESS_NETWORK_STATE` — untuk deteksi offline

Tidak ada akses kamera, mikrofon, lokasi, kontak, atau storage.

---

## ⚠️ Catatan PENTING Soal Play Store

Google Play **Minimum Functionality Policy** (https://support.google.com/googleplay/android-developer/answer/9888077) berkata aplikasi yang **hanya** membungkus website (tanpa nilai tambah) dapat ditolak.

Agar aman, **website `skydashindo.com` harus:**

1. **Punya konten asli & substansial** — game yang benar-benar bisa dimainkan di domain Anda, BUKAN hanya landing page kosong atau redirect.
2. **Mobile-responsive** — tampil rapi di layar HP (gunakan media query, viewport meta tag).
3. **Punya halaman Privacy Policy & Terms of Service** yang bisa diakses dari menu website.
4. **Bukan situs gambling/judi/betting** atau situs yang melanggar kebijakan Play lainnya — pasti ditolak.
5. **HTTPS aktif** dengan sertifikat valid.

Saat upload ke Play Console, isi:
- **Data safety** form (saya rekomendasikan jawaban: "tidak collect data" karena app cuma load website — pastikan website juga sesuai)
- **Privacy Policy URL** → arahkan ke halaman privacy di website Anda (mis. `https://skydashindo.com/privacy`)
- **App content** → kategori "Casual Game" cocok untuk konten Sky Dash

---

## Testing checklist sebelum upload

- [ ] Build release AAB sukses tanpa error
- [ ] Install APK di HP fisik, pastikan website load benar
- [ ] Test offline (matikan WiFi) → harus muncul "Tidak ada koneksi" + tombol retry
- [ ] Test swipe-to-refresh
- [ ] Test back button (kembali ke halaman sebelumnya)
- [ ] Test klik link eksternal (mis. tombol WhatsApp di website) → harus buka aplikasi WhatsApp
- [ ] Test rotasi layar tidak reload halaman (sudah di-handle via `configChanges`)
- [ ] Icon launcher muncul benar di home screen

---

## Troubleshooting

**Gradle sync gagal saat first open?**
→ Pastikan koneksi internet stabil. Android Studio akan otomatis download Gradle 8.6 + Android SDK packages.

**WebView blank putih saat dijalankan?**
→ Cek `Config.kt`, pastikan `BASE_URL` benar dan website online. Lihat juga log via `adb logcat | grep -i webview`.

**Halaman tidak responsif di mobile?**
→ Ini masalah website, bukan APK. Tambahkan di `<head>` website Anda:
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

**Build error "Failed to read keystore"?**
→ Anda belum generate signing keystore. Ikuti langkah 4 di atas.

---

Versi: 1.0.0 · 2026
