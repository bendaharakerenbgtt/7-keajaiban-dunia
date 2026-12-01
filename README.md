# WonderlandAR Web — Menjelajah 7 Keajaiban Dunia

Versi web interaktif dari **WonderlandAR** (*7 Keajaiban Peradaban Manusia*) yang dibangun menggunakan **React + TypeScript + Three.js + MindAR.js**.

## Fitur Utama

- **Mode Scan AR (WebAR)**: Pindai 7 gambar marker buku langsung melalui kamera browser menggunakan **MindAR.js** (tanpa perlu install APK atau Vuforia).
- **Mode Jelajah 3D (Tanpa Kamera)**: Putar dan zoom ketujuh model 3D beresolusi tinggi (dikompresi Draco + WebP) langsung di browser desktop maupun HP.
- **Narasi Suara & Lip-Sync Maskot**: Audio pengenalan dan sesi tanya-jawab interaktif lengkap dengan animasi mulut maskot yang sinkron dengan `lipsync.json`.
- **Kuis Penjelajah**: 7 soal pilihan ganda edukatif beserta pembahasan sejarahnya.
- **Pengaturan Lengkap**: Kontrol BGM (dengan auto-ducking), SFX, narasi otomatis, kecepatan suara (`0.75x`–`1.35x`), dan katalog marker buku yang bisa diunduh.

## Keajaiban Dunia yang Tersedia

1. Great Pyramid of Giza (Mesir)
2. Ka'bah — Masjidil Haram (Arab Saudi)
3. Candi Borobudur (Indonesia)
4. Angkor Wat (Kamboja)
5. Petra — Al-Khazneh (Yordania)
6. Machu Picchu (Peru)
7. Great Wall of China (Tiongkok)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

> **Catatan Kamera WebAR**: Browser hanya mengizinkan akses kamera pada `https://` atau `localhost`. Saat di-deploy online (misalnya lewat GitHub Pages, Vercel, atau Netlify), fitur Scan AR otomatis berjalan lewat HTTPS.

## Build Produksi

```bash
npm run build
```

Hasil build statis tersimpan di folder `dist/`.
