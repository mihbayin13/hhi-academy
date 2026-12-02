# Role dan Access Control
| Role | Menu/fungsi/data | Guard frontend | Server enforcement |
|---|---|---|---|
| Admin | Dashboard, approval, users, kelas, nilai, moderasi, notifikasi, cloud, profil | protectAdminPage memerlukan target ADMIN dan role admin | Tidak ada API server sendiri; bergantung RLS |
| Mentor | Kelas, materi/soal, penilaian, monitoring, explore/profil | protectMentorPage; menerima mentor dan kondisi admin | RLS belum diverifikasi |
| Peserta | Katalog, video, evaluasi, profil, interaksi | protectPesertaPage membaca sesi/target, role peserta tidak eksplisit dibatasi | RLS belum diverifikasi |
| Publik | Login; preview/player; explore redirect | preview memuat AuthGuard tetapi pemanggilan tidak ditemukan; reels tidak memuat guard | API/RLS |
## Risiko
authGuard.js memakai localStorage (dapat dimanipulasi) dan memanggil verifySessionIntegrity tanpa await. Route Vercel bukan otorisasi. protectAdminPage menolak target CLIENT; build.js fallback CLIENT, environment Vercel belum diperiksa. protectPesertaPage tidak memastikan role peserta. SQL master baris sekitar 215–254 dan migration chapter_assessments memberi FOR ALL kepada anon/authenticated dengan true conditions. Jika aktif, CRUD data bisa terbuka: P0 bersyarat. production_rls_auth.sql juga menerima anon pada beberapa operasi.
## Verifikasi
Baca pg_policies database aktif, uji anon/role di staging, akses URL langsung dengan sesi kosong/expired/role silang, dan cek target build. Belum diuji.