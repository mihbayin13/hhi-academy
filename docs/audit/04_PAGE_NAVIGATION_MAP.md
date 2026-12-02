# Peta Halaman
| Screen/URL | Role | Fungsi dan file |
|---|---|---|
| /, /index.html | Semua | Index.html redirect ke login.html |
| /login.html | Publik | Login/register/splash; login.js mengarahkan role |
| /Admin/admin.html | Admin | Dashboard, akun, kurikulum, nilai, moderasi, konfigurasi |
| /Mentor/mentor.html | Mentor | Kelas, builder, explore, profil |
| /Peserta/peserta.html | Peserta | Beranda, katalog, detail, reels, nilai/profil |
| /kurikulum.html | Mentor | Kelas, soal, nilai/rapor/diskusi; guard mentor |
| /reels_kurikulum.html | Peserta | Player microlearning/checkpoint |
| /preview.html | Tautan preview | Video/komentar; guard tidak ditemukan dipanggil |
| /explore.html | Semua | Redirect preview |
File role memakai html/js/css masing-masing; pendukung: cloudService.js, authGuard.js, demoData.js. vercel.json memetakan root/login/admin/mentor/peserta/preview/explore/kurikulum; reels tersedia sebagai file statis. Route tidak membatasi akses.

~~~~mermaid
flowchart TD
 R["/"] --> L["login.html"]
 L --> A["Admin/admin.html"]
 L --> M["Mentor/mentor.html"]
 L --> P["Peserta/peserta.html"]
 A --> K["Kelas dan penilaian"]
 M --> K
 P --> C["Katalog/detail"]
 C --> V["reels_kurikulum.html"]
 V --> Q["Kuis/checkpoint"]
 A --> X["preview.html"]
 M --> X
 E["explore.html"] --> X
~~~~
Peta berdasarkan file dan handler source, navigasi belum diuji.