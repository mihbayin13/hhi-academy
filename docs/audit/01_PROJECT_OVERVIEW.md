# Ikhtisar Project HHI Academy
Tanggal audit: 1 Desember 2026; source branch main, commit 5394b69. Audit statis; aplikasi/database tidak dijalankan.

## Identifikasi
Aplikasi multi-halaman microlearning. Frontend HTML/CSS/JavaScript vanilla; Supabase Auth, PostgreSQL via PostgREST, Realtime; Cloudinary untuk upload; Capacitor untuk Android. Server/API buatan project tidak ditemukan.

## Struktur dan entry
Admin/ (admin.html/js/css), Mentor/ (mentor.html/js/css), Peserta/ (peserta.html/js/css), login.html/login.js, kurikulum.html/js/css, reels_kurikulum.html/js/css, preview.html/js/css, explore.html (redirect preview), cloudService.js, authGuard.js, demoData.js, app.js/tampilan.js (feed alternatif), supabase_*.sql, www/ (generated), android/, docs_skripsi/, md/.
Index.html redirect ke login. vercel.json menunjuk www. npm run build menjalankan build.js; build:react terpisah menggunakan Vite. build.js menyalin, menghapus/membuat ulang www, menyisip konfigurasi dan sinkronisasi aset Android. React ada di dependencies tetapi entry JSX tidak ditemukan.

## Backend/auth
Browser mengakses Supabase langsung; CloudService mengimplementasikan Auth/REST/Realtime, Cloudinary dan fallback lokal. AuthGuard memakai localStorage dan redirect role. SQL repo bukan bukti DB aktif. .env tidak terlacak Git; env.js terlacak sebagai konfigurasi publik. Nilai credential sengaja dikecualikan.

## Batas
Vercel environment, database/provider aktif, runtime, logs, devices dan screenshot terdahulu tidak diverifikasi. Tidak ada tes yang dijalankan.