# Sky Dash — Play Store Submission Pack

Folder ini berisi SEMUA aset yang Anda butuhkan untuk upload Sky Dash ke Google Play Console.

## 📦 Isi Folder

```
store_assets/
├── icon-512.png                       (512×512)  — App icon untuk Play Console
├── feature-graphic-1024x500.png       (1024×500) — Banner Play Store
├── screenshot-1-popup.png             (1080×1920) — Phone screenshot #1
├── screenshot-2-menu.png              (1080×1920) — Phone screenshot #2
├── screenshot-3-gameover.png          (1080×1920) — Phone screenshot #3
├── STORE_LISTING.md                   — Semua text (title, description, tags, dll)
└── README.md                          — File ini
```

Semua aset sudah sesuai **spesifikasi resmi Play Console 2026**:
- Icon: PNG 32-bit, 512×512, max 1 MB ✅
- Feature graphic: PNG/JPEG, 1024×500, max 15 MB ✅
- Screenshots: PNG/JPEG, 16:9 atau 9:16 portrait, min 320 px max 3840 px, max 8 MB each ✅
- Minimum 2 screenshots (saya kasih 3) ✅

---

## 🚀 Langkah Submit ke Play Console

### Persiapan satu kali:
1. Daftar **Google Play Console** (https://play.google.com/console) — **biaya $25 one-time** untuk akun developer
2. Verifikasi identitas (KTP/passport) + alamat — biasanya 1-2 hari

### Setelah akun aktif:

#### 1. Generate AAB (Android App Bundle)
Klik tombol **🚀 Publish** di pojok kanan atas Emergent → pilih **Android (AAB)** → Emergent akan:
- Build aplikasi
- Generate signing keystore (atau Anda upload sendiri jika sudah punya)
- Hasilkan file `.aab` siap upload

**⚠️ PENTING soal keystore:** simpan keystore + password di tempat AMAN. Kalau hilang, Anda **tidak bisa update aplikasi selamanya** dan harus publish ulang dengan package name baru.

#### 2. Buat app baru di Play Console
- **Create app**
- **App name**: Sky Dash
- **Default language**: Indonesian (id) atau English (US) — pilih sesuai target
- **App or game**: **Game**
- **Free or paid**: **Free**
- Centang semua declaration → **Create**

#### 3. Main store listing (tab "Main store listing")
Buka `STORE_LISTING.md` dan **copy-paste** ke field yang sesuai:
- **App icon**: upload `icon-512.png`
- **Feature graphic**: upload `feature-graphic-1024x500.png`
- **Phone screenshots**: upload ketiga `screenshot-*.png` (drag-drop semuanya)
- **Short description**: copy dari STORE_LISTING.md (pilih A/B/C)
- **Full description**: copy dari STORE_LISTING.md
- **App category**: Game → Arcade
- **Tags**: Arcade, Casual, Endless, Tap to play, Offline

#### 4. Privacy Policy
Field **Privacy Policy URL**: `https://skydashindo.com/privacy`
(URL ini sudah dibangun di web Anda — pastikan `skydashindo.com/privacy` accessible dari publik)

#### 5. App content (sidebar kiri)
Wajib selesai semua sebelum bisa submit:
- ☐ **Privacy policy** → isi URL di atas
- ☐ **App access** → "All functionality is available without restrictions"
- ☐ **Ads** → "No, my app does not contain ads"
- ☐ **Content rating** → Start questionnaire → ikuti jawaban di STORE_LISTING.md → submit → rating: **Everyone** ✅
- ☐ **Target audience** → 13 and over (atau all ages)
- ☐ **News app** → No
- ☐ **COVID-19 contact tracing** → No
- ☐ **Data safety** → ikuti jawaban di STORE_LISTING.md (semua "No data collected")
- ☐ **Government apps** → No
- ☐ **Financial features** → No

#### 6. Pricing & distribution
- **Free** ✅
- **Countries** → centang Indonesia + negara lain yang Anda inginkan
- **Contains ads** → No
- **Primary purpose: entertainment** → setuju
- **Sensitive permissions** → tidak ada

#### 7. Production release
- Sidebar kiri → **Production** → **Create new release**
- Upload file `.aab` dari Emergent
- **Release name**: 1.0.0 (1)
- **Release notes**:
  ```
  • Initial release
  • Tap-to-fly arcade gameplay
  • Local high score tracking
  • Privacy-first: no ads, no tracking, no accounts
  ```
- **Save** → **Review release** → **Start rollout to production**

#### 8. Tunggu review
- Review pertama biasanya **3-7 hari** (bisa lebih cepat 24 jam, bisa lebih lama jika ditahan)
- Anda akan dapat email status approval / rejection
- Kalau ditolak: baca alasan dengan teliti, perbaiki, resubmit (tidak ada limit jumlah resubmit)

---

## ✅ Assessment Risiko Approval untuk Sky Dash

Saya nilai aplikasi ini berdasarkan **Play Store Developer Policy** terbaru:

### 🟢 Faktor POSITIF (memperbesar peluang approval)
| Faktor | Status |
|---|---|
| Substantive functionality (real game, bukan webview wrapper) | ✅ |
| Tidak collect data pribadi | ✅ |
| Tidak ada permission sensitif (camera/lokasi/dll) | ✅ |
| Ada Privacy Policy + Terms publik | ✅ |
| Tidak ada konten dewasa/judi/violence | ✅ |
| Metadata (icon, title, screenshot) sesuai gameplay | ✅ |
| Tidak ada ads, IAP, atau monetization mencurigakan | ✅ |
| App size kecil (<5 MB) | ✅ |
| Target SDK 34+ (terpenuhi otomatis via Emergent build) | ✅ |
| HTTPS-only external link | ✅ |

### 🟡 Faktor RISIKO (yang harus Anda pastikan)
| Faktor | Tindakan yang harus Anda lakukan |
|---|---|
| Popup ke `skydashindo.com` saat first launch | Domain harus LIVE & isinya bukan spam/judi/affiliate murahan |
| External link CTA "Visit Portfolio" | Pastikan tujuan = website yang Anda klaim (portfolio asli) |
| Package name harus unik (com.skydashindo.app) | Pastikan belum ada app lain pakai package ini |
| Keystore tidak boleh hilang | Backup di **2 tempat berbeda** |

### 📊 Estimasi peluang approval
- **Submission pertama**: ~75-85% disetujui (asumsi domain live & content normal)
- **Setelah revisi (jika ditolak)**: ~95% disetujui

### 🚫 Hal yang akan PASTI ditolak (HINDARI):
- Mengarahkan popup ke situs judi/gambling/togel/slot
- Mengarahkan ke affiliate spam (penjual obat, "pinjol", dll yang dilarang)
- Domain `skydashindo.com` kosong / hanya redirect
- Memakai screenshot palsu / dari game lain
- Title/icon yang mirip aplikasi populer (Flappy Bird dll)
- Menjanjikan hadiah/uang real money yang tidak dibayarkan

### 🎯 Pesan jujur:
Kalau Anda mengikuti panduan ini apa adanya, **kemungkinan besar Sky Dash akan disetujui** pada submission pertama atau kedua. Tapi Google bisa menolak kapan saja dengan alasan apapun — tidak ada jaminan 100%. Yang bisa kita lakukan: minimize risiko dengan kepatuhan ketat ke policy, itu sudah kita kerjakan di sini.

---

## 📞 Setelah submission

- **Disetujui**: Anda akan email + bisa share link Play Store: `https://play.google.com/store/apps/details?id=com.skydashindo.app`
- **Ditolak**: baca alasan di Play Console → kabari saya alasannya → saya bantu perbaiki

Selamat publish! 🚀
