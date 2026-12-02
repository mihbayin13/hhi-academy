# DATABASE ARCHITECTURE & DATA DICTIONARY SPECIFICATION
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 IDENTIFIKASI DOKUMEN
- **Nama Sistem:** Hilal Hilmawan Institute Learning Platform (HHI Academy)
- **Dokumen:** Database Architecture & Data Dictionary
- **Versi:** v3.5.0
- **Database Engine:** PostgreSQL 15+ (Hosted on Supabase Cloud)
- **Metode Akses:** Supabase PostgREST API, Supabase Realtime (WebSockets), dan Direct SQL DDL
- **Pola Persistensi:** Hybrid Dual-Storage (Cloud PostgreSQL + Offline-First Client Cache)

---

## 1. GAMBARAN UMUM ARSITEKTUR BASIS DATA

Sistem basis data HHI Academy dirancang untuk mendukung pembelajaran microlearning terdistribusi dengan karakteristik:
1. **Model Relasional Berintegritas Tinggi:** Menggunakan foreign keys berantai (`ON DELETE CASCADE`) untuk menjamin konsistensi data antara kelas, bab silabus, submisi tugas, dan penilaian.
2. **Fleksibilitas Struktur Butir Soal:** Memanfaatkan tipe data `JSONB` pada tabel `comprehensions` dan `curriculum_modules` untuk menyimpan struktur kuis dinamis, opsi jawaban, kartu flashcard 3D, dan daftar multi-part video.
3. **Replikasi Realtime Terpilih:** Mengaktifkan publication `supabase_realtime` khusus pada tabel krusial seperti `chapter_assessments`, `student_enrollments`, dan `notifications` sehingga pembaruan nilai langsung terpantul ke layar mahasiswa tanpa reload halaman.
4. **Row-Level Security (RLS):** Kebijakan pengamanan data granular yang membatasi hak baca dan tulis berdasarkan token autentikasi.

---

## 2. ENTITY RELATIONSHIP OVERVIEW

```mermaid
erDiagram
    USERS ||--o{ USER_FOLLOWS : "follows / followed_by"
    USERS ||--o{ CLASSES : "instructs / teaches"
    USERS ||--o{ VIDEOS : "uploads / creates"
    USERS ||--o{ STUDENT_ENROLLMENTS : "registers in"
    USERS ||--o{ CHAPTER_ASSESSMENTS : "evaluated in"

    CLASSES ||--|{ CURRICULUM_MODULES : "contains chapters"
    CLASSES ||--o{ STUDENT_ENROLLMENTS : "enrolled students"
    CLASSES ||--o{ STUDENT_SUBMISSIONS : "receives submissions"
    CLASSES ||--o{ CLASS_DISCUSSIONS : "hosts forum"
    CLASSES ||--o{ CHAPTER_ASSESSMENTS : "chapter grades"

    CURRICULUM_MODULES ||--o| COMPREHENSIONS : "links quiz / task"

    VIDEOS ||--o{ COMMENTS : "receives comments"
    VIDEOS ||--o{ REEL_LIKES : "liked by"
    VIDEOS ||--o{ REEL_SAVES : "saved by"
```

---

## 3. KAMUS DATA LENGKAP (DATA DICTIONARY)

### 3.1 Tabel: `public.users`
Menyimpan master data pengguna institusi (Admin, Mentor, dan Peserta/Mahasiswa).

| Nama Kolom | Tipe Data | Constraint | Nilai Default | Deskripsi & Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | - | Pengenal unik pengguna (misal: `usr_mentor_01`, UUID GoTrue) |
| `full_name` | `TEXT` | `NOT NULL` | - | Nama lengkap beserta gelar akademik pengguna |
| `username` | `TEXT` | `UNIQUE NOT NULL`| - | Username login sistem |
| `email` | `TEXT` | `UNIQUE NOT NULL`| - | Alamat email terdaftar |
| `password_hash` | `TEXT` | `NOT NULL` | - | Hash kata sandi akun |
| `phone` | `TEXT` | `NULLABLE` | `''` | Nomor telepon seluler / WhatsApp pengguna |
| `role` | `TEXT` | `NOT NULL` | `'peserta'` | Hak akses: `'admin'`, `'mentor'`, atau `'peserta'` |
| `angkatan` | `TEXT` | `NULLABLE` | `'2026'` | Tahun angkatan masuk mahasiswa / pengajar |
| `avatar` | `TEXT` | `NULLABLE` | `'👨‍🎓'` | URL foto profil Cloudinary atau emoji representasi |
| `bio` | `TEXT` | `NULLABLE` | `''` | Deskripsi biografi dan latar belakang singkat |
| `birth_date` | `DATE` | `NULLABLE` | `'2004-05-15'`| Tanggal lahir pengguna |
| `address` | `TEXT` | `NULLABLE` | `''` | Alamat domisili lengkap |
| `portfolio_url` | `TEXT` | `NULLABLE` | `''` | Tautan berkas CV / Portofolio calon mentor |
| `status` | `TEXT` | `NOT NULL` | `'Aktif'` | Status akun: `'Aktif'`, `'Pending'`, `'Nonaktif'`, `'Ditolak'` |
| `created_at` | `TIMESTAMPTZ` | - | `NOW()` | Waktu pembuatan akun |
| `updated_at` | `TIMESTAMPTZ` | - | `NOW()` | Waktu pembaruan profil terakhir |

---

### 3.2 Tabel: `public.user_follows`
Mencatat hubungan relasi pertemanan / pengikut antar pengguna (Peserta mengikuti Mentor).

| Nama Kolom | Tipe Data | Constraint | Nilai Default | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `follower_id` | `TEXT` | `FK -> users(id) ON DELETE CASCADE` | - | ID pengguna yang mengikuti |
| `followed_id` | `TEXT` | `FK -> users(id) ON DELETE CASCADE` | - | ID pengguna yang diikuti |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Waktu mulai mengikuti |

*Primary Key:* Komposit `(follower_id, followed_id)`  
*Check Constraint:* `CHECK (follower_id <> followed_id)`

---

### 3.3 Tabel: `public.classes`
Master data kelas dan kurikulum terdaftar di HHI Academy.

| Nama Kolom | Tipe Data | Constraint | Nilai Default | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | - | Kode identifikasi kelas (misal: `cls_1`, `cls_advokasi_01`) |
| `name` | `TEXT` | `NOT NULL` | - | Judul lengkap mata kuliah / kelas |
| `description` | `TEXT` | `NULLABLE` | `''` | Ringkasan silabus dan capaian pembelajaran mata kuliah |
| `code` | `TEXT` | `UNIQUE NOT NULL`| - | Kode unik kelas (contoh: `KLS-ADV-01`, `KLS-9495`) |
| `category` | `TEXT` | `NULLABLE` | `'Umum'` | Kategori materi (misal: 'Hukum & Sosial', 'Kebijakan Publik') |
| `instructor_name`| `TEXT` | `NULLABLE` | `'Mentor HHI'`| Nama mentor pengampu yang bertanggung jawab |
| `banner_gradient`| `TEXT` | `NULLABLE` | `''` | CSS gradient string untuk tema kartu kelas |
| `thumbnail` | `TEXT` | `NULLABLE` | `''` | URL Cloudinary untuk banner sampul kelas |
| `created_at` | `TIMESTAMPTZ` | - | `NOW()` | Waktu pembuatan kelas |

---

### 3.4 Tabel: `public.curriculum_modules`
Menyimpan struktur bab materi, daftar video part, dan penautan kuis dalam suatu kelas.

| Nama Kolom | Tipe Data | Constraint | Nilai Default | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | - | ID bab modul (misal: `mat_1`, `mod_bab_2`) |
| `class_id` | `TEXT` | `FK -> classes(id) ON DELETE CASCADE` | - | Relasi ke kelas pemilik modul |
| `title` | `TEXT` | `NOT NULL` | - | Judul bab (contoh: "Bab 1: Konsep Dasar Advokasi") |
| `part` | `TEXT` | `NULLABLE` | `'Part 1'` | Penanda part pembelajaran |
| `description` | `TEXT` | `NULLABLE` | `''` | Ringkasan materi bab |
| `video_url` | `TEXT` | `NOT NULL` | - | URL Cloudinary untuk file video utama |
| `video_title` | `TEXT` | `NULLABLE` | `''` | Judul tayangan video |
| `videos_json` | `JSONB` | `NULLABLE` | `'[]'::jsonb`| Array metadata multi-part video (url, judul, durasi) |
| `linked_quiz_id`| `TEXT` | `NULLABLE` | `NULL` | ID butir soal di tabel `comprehensions` yang ditautkan |
| `sort_order` | `INTEGER` | `NULLABLE` | `1` | Nomor urut tampilan bab di dalam silabus |
| `created_at` | `TIMESTAMPTZ` | - | `NOW()` | Waktu penambahan bab modul |

---

### 3.5 Tabel: `public.comprehensions`
Bank butir soal pemahaman terpusat (Pilihan Ganda, Flashcard 3D, Checkpoint, dan Tugas).

| Nama Kolom | Tipe Data | Constraint | Nilai Default | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | - | ID butir evaluasi (misal: `quiz_1`, `flash_2`, `cp_3`) |
| `type` | `TEXT` | `NOT NULL` | - | Tipe evaluasi: `'pilihan-ganda'`, `'flash-card'`, `'checkpoint'`, `'tugas'` |
| `type_label` | `TEXT` | `NULLABLE` | `''` | Label tampilan tipe soal |
| `title` | `TEXT` | `NOT NULL` | - | Judul pertanyaan atau topik materi |
| `description` | `TEXT` | `NULLABLE` | `''` | Petunjuk pengerjaan dan rubrik evaluasi |
| `content_json`| `JSONB` | `NULLABLE` | `'{}'::jsonb`| Payload detail: opsi A-D, kunci jawaban, kartu depan/belakang, dll. |
| `created_at` | `TIMESTAMPTZ` | - | `NOW()` | Waktu pembuatan soal |

---

### 3.6 Tabel: `public.student_enrollments`
Mencatat partisipasi mahasiswa pada suatu kelas beserta akumulasi nilai 4 pilar OBE.

| Nama Kolom | Tipe Data | Constraint | Nilai Default | Deskripsi & Bobot Penilaian |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Pengenal unik pendaftaran |
| `class_id` | `TEXT` | `FK -> classes(id) ON DELETE CASCADE` | - | ID kelas yang diikuti |
| `student_name` | `TEXT` | `NOT NULL` | - | Nama mahasiswa terdaftar |
| `student_email`| `TEXT` | `NULLABLE` | `''` | Email mahasiswa terdaftar |
| `enrolled_at` | `TIMESTAMPTZ` | - | `NOW()` | Waktu pendaftaran kelas |
| `video_score` | `NUMERIC` | - | `0` | Skor Pilar 1: Presensi Nonton Video ($\ge 95\%$, Bobot $20\%$) |
| `quiz_score` | `NUMERIC` | - | `0` | Skor Pilar 2: Evaluasi Kuis Pilihan Ganda (Bobot $25\%$) |
| `checkpoint_score`| `NUMERIC`| - | `0` | Skor Pilar 3: Refleksi Checkpoint Bab (Bobot $25\%$) |
| `tugas_score` | `NUMERIC` | - | `0` | Skor Pilar 4: Portofolio Tugas Praktik (Bobot $30\%$) |
| `final_score` | `NUMERIC` | - | `0` | Nilai Akhir Kumulatif OBE ($0 - 100$) |
| `progress_percent`| `INTEGER` | - | `0` | Persentase ketuntasan silabus ($0\% - 100\%$) |
| `status` | `TEXT` | - | `'Aktif'` | Status kelulusan: `'Aktif'`, `'Kompeten'`, `'Perlu Bimbingan'` |
| `mentoring_status`| `TEXT` | `NULLABLE` | `''` | Status keaktifan bimbingan mentor |
| `mentoring_notes` | `TEXT` | `NULLABLE` | `''` | Ulasan umum performa dari mentor |

*Unique Constraint:* `UNIQUE (class_id, student_name)`

---

### 3.7 Tabel: `public.chapter_assessments`
Merekam nilai per bab silabus dan umpan balik spesifik dari mentor kepada mahasiswa secara realtime.

| Nama Kolom | Tipe Data | Constraint | Nilai Default | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | ID unik record penilaian bab |
| `class_id` | `TEXT` | `FK -> classes(id) ON DELETE CASCADE` | - | ID kelas terkait |
| `student_name` | `TEXT` | `NOT NULL` | - | Nama mahasiswa penerima nilai |
| `student_email`| `TEXT` | `NOT NULL` | `''` | Email mahasiswa penerima nilai |
| `chapter_id` | `TEXT` | `NOT NULL` | - | ID bab silabus yang dinilai |
| `chapter_title`| `TEXT` | `NOT NULL` | `''` | Judul bab silabus |
| `score` | `NUMERIC` | `CHECK (score >= 0 AND score <= 100)` | `NULL` | Nilai capaian bab ($0 - 100$) |
| `feedback` | `TEXT` | `NOT NULL` | `''` | Catatan masukan pembinaan dari mentor |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `NOW()` | Waktu pemberian / pembaruan nilai |

*Unique Constraint:* `UNIQUE (class_id, student_name, student_email, chapter_id)`

---

### 3.8 Tabel: `public.videos`
Katalog pustaka video microlearning reels 9:16 vertikal dan metadata kurasi konten.

| Nama Kolom | Tipe Data | Constraint | Nilai Default | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | - | ID unik video (misal: `vid_1`, `vid_std_1794...`) |
| `title` | `TEXT` | `NOT NULL` | - | Judul tayangan video |
| `description` | `TEXT` | `NULLABLE` | `''` | Deskripsi, ringkasan, dan tagar (#kebijakan) |
| `video_url` | `TEXT` | `NOT NULL` | - | URL streaming Cloudinary CDN |
| `author` | `TEXT` | `NULLABLE` | `'@kreator.reels'`| Handle akun pembuat video |
| `author_role` | `TEXT` | `NULLABLE` | `'mentor'` | Role pengunggah: `'mentor'` atau `'peserta'` |
| `is_student_upload`| `BOOLEAN`| - | `FALSE` | Penanda karya mandiri mahasiswa |
| `likes` | `INTEGER` | - | `0` | Akumulasi jumlah tombol suka yang ditekan |
| `views` | `INTEGER` | - | `120` | Estimasi total penayangan video |
| `status` | `TEXT` | `NOT NULL` | `'approved'` | Status moderasi: `'approved'`, `'pending'`, `'flagged'`, `'taken_down'` |
| `takedown_expires_at`| `BIGINT`| `NULLABLE` | `NULL` | Timestamp masa tenggang takedown (24 jam) |
| `created_at` | `TIMESTAMPTZ` | - | `NOW()` | Waktu unggah video |

---

### 3.9 Tabel Pendukung & Interaksi Sosial

- **`public.comments`:** Menyimpan riwayat komentar pada video reels (`id UUID PK`, `video_id FK`, `user_name`, `user_avatar`, `comment_text`, `created_at`).
- **`public.class_discussions`:** Forum tanya-jawab kelas bimbingan (`id UUID PK`, `class_id FK`, `sender_name`, `sender_role`, `type` ['tanya'|'jawab'|'biasa'], `message`, `created_at`).
- **`public.notifications`:** Master log siaran notifikasi sistem (`id TEXT PK`, `type`, `text`, `is_read`, `created_at`).
- **`public.reel_likes`:** Log penandaan suka video per pengguna (`id UUID PK`, `user_id`, `reel_id`, `UNIQUE (user_id, reel_id)`).
- **`public.reel_saves`:** Koleksi video yang disimpan ke bookmark oleh pengguna (`id UUID PK`, `user_id`, `reel_id`, `UNIQUE (user_id, reel_id)`).

---

## 4. PEMETAAN STORAGE HYBRID (LOCAL STORAGE FALLBACK)

Untuk menjamin prinsip *Zero-Latency UX* dan fungsi *Offline-First Resilience*, data di cloud disinkronkan ke kunci `localStorage` berikut:

| Kunci LocalStorage | Sumber Data Cloud | Isi Struktur Data |
| :--- | :--- | :--- |
| `hhi_session_user` | `public.users` (Row aktif) | Data sesi akun yang sedang aktif login di peramban |
| `HHI_USERS_DATABASE` | `public.users` (All rows) | Seluruh profil pengguna institusi untuk pencarian cepat |
| `hhi_kurikulum_db_v4` | `classes` + `curriculum_modules` | Master daftar kelas beserta seluruh bab dan playlist video |
| `hhi_pemahaman_db_v2` | `public.comprehensions` | Bank butir soal PG, checkpoint, flashcard, dan tugas |
| `hhi_videos_db_v3` | `public.videos` | Feed video reels dan metadata moderasi konten |
| `hhi_chapter_assessments_db` | `public.chapter_assessments` | Cache nilai bab dan umpan balik pembimbing |
| `hhi_notifications_db_v2` | `public.notifications` | Riwayat siaran pengumuman sistem |
| `hhi_theme_preference` | Client-only Preference | Pilihan tema visual aktif (`light` vs `dark`) |
