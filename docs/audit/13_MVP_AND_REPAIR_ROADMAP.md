# 13 — MVP dan Roadmap Perbaikan

## Batas
MVP berarti cakupan minimum demonstrasi microlearning, bukan klaim source saat ini berhasil. Masalah pengguna tetap hipotesis hingga observasi/wawancara; tidak ada actual test pada audit sebelumnya.

## Fitur wajib MVP
| ID | Alur minimum | Role | Bukti lulus |
|---|---|---|---|
| M1 | Login dan role | Semua | Login valid/invalid, URL langsung, API menolak role silang |
| M2 | Buat kelas, bab, ringkasan, video, tautan evaluasi | Mentor | CRUD tersimpan, reload; peserta melihat data yang sama |
| M3 | Pilih kelas dan materi | Peserta | Katalog/enrollment dan urutan sesuai |
| M4 | Tonton video pendek | Peserta | Video berjalan; completion/ambang terukur |
| M5 | Baca ringkasan dan jawab kuis/checkpoint | Peserta | Soal tertaut, skor/retry benar |
| M6 | Simpan hasil dan progres | Sistem | Bertahan setelah reload/logout dan perangkat kedua |
| M7 | Mentor melihat hasil peserta | Mentor | Rekap sama dengan hasil peserta |
| M8 | Kelola akun untuk demonstrasi tiga role | Admin | Status/role tersimpan dan dibatasi backend |

Alur inti: autentikasi → kelas → video → ringkasan → kuis → persistensi → monitoring. M1–M7 diperlukan untuk demo end-to-end. M8 diperlukan jika demo meliputi ketiga role. Penilaian manual mentor tidak boleh disebut persistensi otomatis jawaban kuis.

### Exit criteria
- Staging terisolasi, akun/konten sintetis, commit/build tercatat.
- Policy aktif direview; anon ditolak untuk data sensitif.
- Auth tidak diam-diam memakai fallback lokal pada skenario production-like.
- Sumber hasil belajar diketahui; lintas sesi/perangkat cocok dengan rekap Mentor.
- Setiap kriteria punya expected/actual/status/evidence/tanggal/tester.
Jika gagal, catat sebagai keterbatasan; jangan klaim berhasil.

## Fitur pendukung
Registrasi/approval mentor (setelah M1); penilaian OBE/feedback (setelah M6); Realtime (setelah CRUD dan RLS); diskusi/komentar; moderasi/notifikasi/broadcast; tema, dashboard, animasi. Like/save/follow dan XP/badge hanya diprioritaskan bila relevan sebagai variabel penelitian.

## Dapat ditunda
Explore sosial, follow/like/save, XP/badge, broadcast, analitik kosmetik, tema/animasi tambahan, pipeline Vite/React alternatif dan penyatuan app.js/tampilan.js. Penundaan bukan penghapusan; konfirmasi ruang lingkup dengan pembimbing/pemilik proses. Tidak menyarankan fitur di luar tujuan.

## Prioritas bug
| Prioritas | Temuan audit | Penutupan yang diperlukan |
|---|---|---|
| P0 bersyarat | SQL master/assessment membuka anon jika policy aktif | Baca pg_policies, tes anon staging; pastikan CRUD sensitif ditolak sebelum data nyata |
| P1 | Fallback auth lokal, sesi localStorage, guard asynchronous | Tetapkan auth otoritatif; tes expired/role silang dan API |
| P1 | Progres peserta lokal; write student_submissions tidak ditemukan | Tetapkan kontrak persistensi; tes reload/perangkat kedua dan rekap |
| P1 | APP_TARGET production belum diketahui; CLIENT menolak Admin | Verifikasi env tanpa secret; smoke test portal |
| P2 | Seed/demo dan fallback cloud menyamarkan data/error | Tandai data sintetis dan uji API gagal |
| P2 | Mojibake sisa pada file tambahan | Inventaris encoding dan cek render |
| P2 | Build side effect/feed ganda/konfigurasi Android debug | Tetapkan entry/build; review release |
| P3 | Tidak ada test script yang terlihat; polish | Regression setelah black-box stabil |

P0 adalah risiko source bersyarat, bukan klaim production terbuka.

## Urutan perbaikan dan dependensi
0. Baseline commit, staging, target dan policy (read-only).
1. Gerbang keamanan: cocokkan RLS; tes anon di staging.
2. M1: target build, autentikasi, sesi dan role.
3. M2: CRUD kelas/bab/ringkasan/video/tautan.
4. M3–M4: enrollment/katalog, playback dan completion.
5. M5: kuis, scoring, KKM, attempts.
6. M6–M7: persistensi terpusat dan monitoring.
7. M8: administrasi akun.
8. Pendukung: encoding, UI/responsiveness, error state, Android release dan screenshot.
Tahap berikutnya menunggu dependensi sebelumnya; catat blocker.

## QA yang dapat dilaksanakan
Staging + data sintetis, satu akun tiap role, video/soal uji. Catat commit/build/browser/device/target. Jalankan dokumen 09: BB18 dahulu, lalu BB01–07, BB08–15, BB16–22. Rekam langkah/input/expected/actual/pass-fail, screenshot/log/network tersanitasi, tanggal dan tester. Ulangi lintas sesi/perangkat. Jangan mengisi actual sebelum tes nyata atau memakai localStorage sebagai bukti cloud.

## DSRM
| Tahap | Roadmap dan keluaran |
|---|---|
| Problem Identification and Motivation | Validasi masalah lapangan; belum tersedia |
| Define Objectives for a Solution | Sepakati M1–M8 dan indikator sukses |
| Design and Development | Rancang akses/data dan artefak; perubahan source menunggu instruksi/keputusan |
| Demonstration | Demo M1–M7 pada data sintetis |
| Evaluation | Black-box, usability, expert review; belum tersedia |
| Communication | Skripsi/lampiran dengan hasil aktual dan keterbatasan |

Masalah penelitian, formula OBE, target production dan keberhasilan semua tes belum terverifikasi.