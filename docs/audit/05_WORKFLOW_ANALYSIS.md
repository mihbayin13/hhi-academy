# Workflow
Analisis statis; tidak membuktikan alur hidup.
## Login/registrasi
login.js memeriksa sesi untuk auto-login, lalu memanggil CloudService.loginUser. CloudService mencoba Supabase Auth/profil users, memiliki jalur query users dan fallback local. Sesi disimpan localStorage, redirect menurut role; register memanggil registerUser, ada fallback lokal dan approval admin. Verifikasi status/approval production belum dilakukan.
## Kelas/materi
Admin/Mentor mengisi metadata kelas, bab/part, ringkasan, video dan link soal. admin.js/mentor.js menyimpan cache dan memanggil CloudService CRUD classes/modules; upload media via Cloudinary. Cache bukan bukti server berhasil.
## Alur belajar
Peserta memilih kelas/bab di peserta.js; reels_kurikulum.js menampilkan video vertikal/autoplay. Ringkasan berada di materi. recordVideoAttendance mencatat progres lokal; source menyebut ambang >=95%. Kuis/checkpoint menghitung skor/KKM, attempts/pass/XP berada banyak di localStorage. KKM 75 dan OBE 20/25/25/30 perlu disahkan pemilik proses. student_submissions ada di SQL tetapi write API tidak ditemukan.
## Monitoring
Mentor/Admin dapat menyimpan nilai bab lokal dan lewat CloudService.saveChapterAssessment; subscription Realtime ada. Sinkronisasi penuh capaian peserta ke enrollment/submission belum terbukti.
~~~~mermaid
flowchart TD
 A([Login]) --> B{Auth/fallback berhasil?}
 B -->|Tidak| A
 B -->|Ya| C[Guard frontend dan redirect]
 C --> D[Pilih kelas/bab]
 D --> E[Tonton video]
 E --> F[Catat presensi lokal]
 F --> G[Baca ringkasan]
 G --> H[Kerjakan evaluasi]
 H --> I[Skor/attempt/progres lokal]
 I --> J{Dinilai mentor?}
 J -->|Ya| K[chapter_assessments cloud/cache]
 J -->|Tidak| L[Tampilkan progres]
 K --> L
~~~~
