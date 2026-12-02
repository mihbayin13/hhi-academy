# 14 — Requirements Traceability Matrix

## Cara membaca
Kolom masalah adalah hipotesis penelitian yang harus diuji dengan pengguna, bukan temuan lapangan. “Ada di source” berarti jejak implementasi ditemukan, bukan berjalan. Database mengacu pada SQL repository; status production belum diketahui. Test ID merujuk 09_BLACKBOX_TEST_SCENARIOS.md. Semua test masih BELUM DIUJI.

## Matriks keterlacakan
| ID / masalah penelitian (hipotesis) | Kebutuhan pengguna | Kebutuhan fungsional | Fitur dan role | Komponen data | Test | Status bukti |
|---|---|---|---|---|---|---|
| P-01 Materi sulit diakses ringkas/bertahap? Validasi lapangan | U-01 Peserta menemukan materi sesuai kelas | FR-01 Login; FR-02 tampil kelas, bab, urutan | Katalog/detail; Peserta; authoring Mentor | users, classes, curriculum_modules; student_enrollments (keterkaitan akses perlu validasi) | BB01–06, BB08–11 | Katalog dan model materi ada di source; akses/enrollment lintas role belum terbukti |
| P-02 Peserta membutuhkan format belajar singkat? Validasi | U-02 Putar video per bab dan pahami ringkasan | FR-03 Tampilkan video/summary dan catat completion sesuai aturan | Reels, ringkasan, presensi; Peserta/Mentor | curriculum_modules.videos_json/video_url; videos; progres lokal; student_enrollments di schema | BB09, BB11–12, BB14 | Player dan rumus lokal terlacak; completion/cloud persistence belum teruji |
| P-03 Pemahaman perlu diperiksa setelah materi? Hipotesis | U-03 Kerjakan evaluasi yang terhubung dengan bab | FR-04 Tampilkan soal; nilai; feedback/pass sesuai kriteria disepakati | Kuis/checkpoint/flashcard; Peserta; builder Mentor/Admin | comprehensions.content_json, linked_quiz_id; student_submissions (write API tak ditemukan) | BB09, BB13–14, BB16 | UI/scoring lokal ada; submission server belum terbukti |
| P-04 Peserta/Mentor memerlukan progres yang konsisten? Validasi | U-04 Simpan dan tinjau hasil lintas sesi | FR-05 Persist hasil; FR-06 tampilkan rekap per peserta/bab | Progres peserta; monitoring/penilaian Mentor/Admin | student_enrollments, student_submissions, chapter_assessments | BB14–15,