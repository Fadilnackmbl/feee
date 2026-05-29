# Sky Dash — Web Source (untuk upload ke aaPanel)

Folder ini berisi website Sky Dash siap upload ke hosting aaPanel Anda. Tidak butuh PHP, database, atau dependency apapun — pure HTML/CSS/JS statis. Bisa diakses langsung dari semua browser modern (Chrome, Safari, Firefox, Edge) di HP maupun desktop.

---

## Isi folder

```
SkyDashWeb/
├── index.html      ← Halaman utama (game + popup welcome)
├── terms.html      ← Terms of Service
├── privacy.html    ← Privacy Policy
├── style.css       ← Semua styling
├── game.js         ← Logic game tap-to-jump
├── favicon.svg     ← Icon situs
├── manifest.json   ← PWA manifest (bisa diinstall sebagai aplikasi web)
└── .htaccess       ← Config Apache (cache, gzip, security headers, pretty URLs)
```

---

## Cara upload ke aaPanel (step-by-step)

### 1. Login ke aaPanel
Buka panel Anda (biasanya `http://IP-VPS:8888` atau domain panel).

### 2. Tambahkan domain `skydashindo.com`
- Menu **Website** → **Add site**
- Domain: `skydashindo.com`
- Root directory: biarkan default (mis. `/www/wwwroot/skydashindo.com`)
- PHP version: tidak perlu, pilih **Pure static** atau matikan PHP
- Database: **No** (tidak perlu)
- Klik **Submit**

### 3. Upload file
- Menu **Files** → masuk ke folder `/www/wwwroot/skydashindo.com`
- **Hapus** file default `index.html` dan `404.html` yang dibuat aaPanel
- Klik tombol **Upload** → pilih SEMUA file dari folder `SkyDashWeb` (jangan upload foldernya, tapi ISI foldernya):
  - `index.html`
  - `terms.html`
  - `privacy.html`
  - `style.css`
  - `game.js`
  - `favicon.svg`
  - `manifest.json`
  - `.htaccess` ⚠️ file ini hidden, pastikan upload checker "show hidden files" aktif
- Tunggu sampai 100%

### 4. Set permissions (penting!)
- Pilih semua file → klik **Permission** → set `644`
- Owner: `www` (default aaPanel)

### 5. Aktifkan SSL (WAJIB untuk Play Store APK!)
- Klik domain `skydashindo.com` di menu Website → tab **SSL**
- Pilih **Let's Encrypt** → centang `skydashindo.com` dan `www.skydashindo.com`
- Klik **Apply** → tunggu sertifikat ter-issue (~30 detik)
- Aktifkan **Force HTTPS** (toggle di bawah)

### 6. Test
Buka di browser: `https://skydashindo.com`
- ✅ Game muncul, popup welcome tampil sekali
- ✅ Bisa tap untuk main, ada game over screen
- ✅ Klik footer "Terms" → ke `/terms` (atau `/terms.html`)
- ✅ Klik footer "Privacy" → ke `/privacy`
- ✅ SSL aktif (gembok hijau di address bar)

Kalau semua ✅, **kabari saya** dan saya akan rebuild APK WebView yang sudah menunjuk ke `https://skydashindo.com` live Anda.

---

## Customization

### Ganti URL tujuan popup "Visit Portfolio"
Buka `game.js` baris 9:
```js
const PARTNER_URL = "https://skydashindo.com/portfolio";
```
Ganti ke URL apapun (mis. `https://instagram.com/yourbrand` atau halaman portfolio Anda).

### Ganti email kontak
Edit `terms.html` & `privacy.html`, cari `support@skydashindo.com`, ganti dengan email Anda.

### Ganti warna theme
Edit `style.css`, cari `#0b1437` (background biru gelap), `#ffd166` (kuning), `#3ec97a` (hijau pipa).

---

## Troubleshooting

**Game tidak muncul, hanya layar gelap?**
→ Buka Developer Tools (F12) di browser, lihat tab Console. Biasanya error karena salah path file. Pastikan semua file (style.css, game.js, dll) ada di root yang sama dengan index.html.

**Pretty URL `/terms` 404?**
→ Pastikan `.htaccess` ter-upload dan aaPanel pakai Apache (bukan Nginx). Kalau pakai Nginx, lihat section "Nginx config" di bawah.

**Popup welcome muncul terus tiap reload?**
→ Itu karena Anda mode incognito / private browsing. Di mode normal, localStorage akan menyimpan flag dan popup hanya muncul sekali.

---

## (Opsional) Config untuk Nginx

Kalau aaPanel Anda pakai Nginx, tambahkan ini di config domain (Website → Settings → Config):

```nginx
location / {
    try_files $uri $uri.html $uri/ =404;
}

location ~* \.(css|js|svg)$ {
    expires 7d;
    add_header Cache-Control "public, immutable";
}

gzip on;
gzip_types text/css application/javascript application/json image/svg+xml;

add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

Lalu Reload Nginx.

---

## Setelah live

Setelah `https://skydashindo.com` bisa dibuka dan game jalan, beri tahu saya. Saya akan:
1. ✅ Rebuild source code APK WebView yang point ke domain live Anda
2. ✅ Test semua link di dalamnya (Terms, Privacy, popup redirect)
3. ✅ Kirim ZIP final yang siap di-build jadi AAB lewat Android Studio
4. ✅ Update README dengan checklist final Play Store

Selamat upload! 🚀
