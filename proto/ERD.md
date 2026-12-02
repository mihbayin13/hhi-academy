# ENTITY RELATIONSHIP DIAGRAM (ERD) & RELATIONAL SCHEMA
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 INFORMASI DOKUMEN
- **Nama Dokumen:** Entity Relationship Diagram (ERD) & Schema Specification
- **Sistem:** HHI Academy (Hilal Hilmawan Institute)
- **Database Engine:** PostgreSQL (Supabase Cloud BaaS)
- **Versi:** v3.5.0
- **Format Notasi:** Crow's Foot Notation via Mermaid JS

---

## 1. COMPLETE ENTITY RELATIONSHIP DIAGRAM (ERD)

```mermaid
erDiagram
    USERS {
        TEXT id PK "ID Pengguna / GoTrue UUID"
        TEXT full_name "Nama Lengkap"
        TEXT username UK "Username Unik"
        TEXT email UK "Email Pengguna"
        TEXT password_hash "Hash Kata Sandi"
        TEXT phone "Nomor Kontak / WhatsApp"
        TEXT role "admin | mentor | peserta"
        TEXT angkatan "Tahun Angkatan"
        TEXT avatar "URL Avatar / Emoji"
        TEXT bio "Biografi Singkat"
        DATE birth_date "Tanggal Lahir"
        TEXT address "Alamat Domisili"
        TEXT portfolio_url "URL Berkas CV Calon Mentor"
        TEXT status "Aktif | Pending | Nonaktif | Ditolak"
        TIMESTAMPTZ created_at "Waktu Buat"
        TIMESTAMPTZ updated_at "Waktu Update"
    }

    USER_FOLLOWS {
        TEXT follower_id PK,FK "ID Pengikut"
        TEXT followed_id PK,FK "ID yang Diikuti"
        TIMESTAMPTZ created_at "Waktu Mulai"
    }

    CLASSES {
        TEXT id PK "Kode ID Kelas (cls_1)"
        TEXT name "Nama Mata Kuliah / Kelas"
        TEXT description "Deskripsi Silabus"
        TEXT code UK "Kode Unik Kelas (KLS-ADV-01)"
        TEXT category "Kategori Materi"
        TEXT instructor_name "Nama Pengampu"
        TEXT banner_gradient "Gaya Visual CSS"
        TEXT thumbnail "URL Sampul Kelas"
        TIMESTAMPTZ created_at "Waktu Buat"
    }

    CURRICULUM_MODULES {
        TEXT id PK "ID Bab Modul (mat_1)"
        TEXT class_id FK "Relasi ke Classes"
        TEXT title "Judul Bab Silabus"
        TEXT part "Part Penanda"
        TEXT description "Deskripsi Bab"
        TEXT video_url "URL Video Utama"
        TEXT video_title "Judul Tayangan"
        JSONB videos_json "Daftar Multi-part Video"
        TEXT linked_quiz_id "ID Soal Tertaut"
        INTEGER sort_order "Urutan Tampilan"
        TIMESTAMPTZ created_at "Waktu Buat"
    }

    COMPREHENSIONS {
        TEXT id PK "ID Soal (quiz_1, cp_1)"
        TEXT type "pilihan-ganda | flash-card | checkpoint | tugas"
        TEXT type_label "Label Tipe Evaluasi"
        TEXT title "Judul Pertanyaan"
        TEXT description "Petunjuk / Rubrik"
        JSONB content_json "Payload Soal / Opsi A-D / Flashcard"
        TIMESTAMPTZ created_at "Waktu Buat"
    }

    STUDENT_ENROLLMENTS {
        UUID id PK "ID Pendaftaran"
        TEXT class_id FK "Relasi ke Classes"
        TEXT student_name "Nama Mahasiswa"
        TEXT student_email "Email Mahasiswa"
        TIMESTAMPTZ enrolled_at "Waktu Daftar"
        NUMERIC video_score "Pilar 1: Presensi Video (20%)"
        NUMERIC quiz_score "Pilar 2: Kuis PG (25%)"
        NUMERIC checkpoint_score "Pilar 3: Checkpoint (25%)"
        NUMERIC tugas_score "Pilar 4: Tugas Praktik (30%)"
        NUMERIC final_score "Nilai Akhir Kumulatif OBE"
        INTEGER progress_percent "Progres Silabus (0-100%)"
        TEXT status "Aktif | Kompeten | Perlu Bimbingan"
        TEXT mentoring_status "Status Pembinaan"
        TEXT mentoring_notes "Catatan Mentor"
    }

    CHAPTER_ASSESSMENTS {
        UUID id PK "ID Rekap Bab"
        TEXT class_id FK "Relasi ke Classes"
        TEXT student_name "Nama Mahasiswa"
        TEXT student_email "Email Mahasiswa"
        TEXT chapter_id "ID Bab Silabus"
        TEXT chapter_title "Judul Bab"
        NUMERIC score "Nilai Capaian Bab (0-100)"
        TEXT feedback "Catatan Masukan Mentor"
        TIMESTAMPTZ updated_at "Waktu Koreksi"
    }

    STUDENT_SUBMISSIONS {
        UUID id PK "ID Jawaban"
        TEXT class_id FK "Relasi ke Classes"
        TEXT student_name "Nama Mahasiswa"
        TEXT item_id "ID Materi / Soal"
        TEXT item_type "video_watch | kuis | checkpoint | tugas"
        TEXT item_title "Judul Materi"
        NUMERIC score "Nilai Perolehan"
        JSONB submission_data "Jawaban Esai / Berkas Submisi"
        TEXT mentor_feedback "Ulasan Mentor"
        TIMESTAMPTZ created_at "Waktu Kumpul"
    }

    CLASS_DISCUSSIONS {
        UUID id PK "ID Pesan"
        TEXT class_id FK "Relasi ke Classes"
        TEXT sender_name "Nama Pengirim"
        TEXT sender_role "siswa | mentor"
        TEXT type "tanya | jawab | biasa"
        TEXT message "Teks Isi Pesan Diskusi"
        TIMESTAMPTZ created_at "Waktu Kirim"
    }

    VIDEOS {
        TEXT id PK "ID Video (vid_1)"
        TEXT title "Judul Video Reels"
        TEXT description "Deskripsi & Tagar"
        TEXT video_url "URL Streaming Cloudinary"
        TEXT author "Handle Kreator (@mentor)"
        TEXT author_role "mentor | peserta"
        BOOLEAN is_student_upload "Upload Mandiri Siswa"
        INTEGER likes "Jumlah Like"
        INTEGER views "Jumlah Penayangan"
        TEXT status "approved | pending | flagged | taken_down"
        BIGINT takedown_expires_at "Batas Grace Period"
        TIMESTAMPTZ created_at "Waktu Unggah"
    }

    COMMENTS {
        UUID id PK "ID Komentar"
        TEXT video_id FK "Relasi ke Videos"
        TEXT user_name "Nama Pengirim Komentar"
        TEXT user_avatar "Avatar Pengirim"
        TEXT comment_text "Isi Komentar"
        TIMESTAMPTZ created_at "Waktu Tulis"
    }

    REEL_LIKES {
        UUID id PK "ID Penandaan"
        TEXT user_id "ID Pengguna"
        TEXT reel_id "ID Video Reels"
        TIMESTAMPTZ created_at "Waktu Suka"
    }

    REEL_SAVES {
        UUID id PK "ID Simpanan"
        TEXT user_id "ID Pengguna"
        TEXT reel_id "ID Video Reels"
        TIMESTAMPTZ created_at "Waktu Simpan"
    }

    NOTIFICATIONS {
        TEXT id PK "ID Notifikasi"
        TEXT type "suka | komentar | kurikulum | nilai | info"
        TEXT text "Konten HTML Notifikasi"
        BOOLEAN is_read "Status Terbaca"
        TIMESTAMPTZ created_at "Waktu Siar"
    }

    %% Definisi Hubungan dan Kardinalitas
    USERS ||--o{ USER_FOLLOWS : "follower"
    USERS ||--o{ USER_FOLLOWS : "followed"
    USERS ||--o{ CLASSES : "mengampu"
    USERS ||--o{ VIDEOS : "mengunggah"

    CLASSES ||--|{ CURRICULUM_MODULES : "memiliki silabus"
    CLASSES ||--o{ STUDENT_ENROLLMENTS : "memiliki peserta"
    CLASSES ||--o{ CHAPTER_ASSESSMENTS : "memiliki penilaian bab"
    CLASSES ||--o{ STUDENT_SUBMISSIONS : "menerima submisi"
    CLASSES ||--o{ CLASS_DISCUSSIONS : "memiliki forum diskusi"

    VIDEOS ||--o{ COMMENTS : "memiliki komentar"
    VIDEOS ||--o{ REEL_LIKES : "disukai oleh"
    VIDEOS ||--o{ REEL_SAVES : "disimpan oleh"
```

---

## 2. MATRIKS KARDINALITAS & REFERENTIAL INTEGRITY

| Tabel Induk (Parent) | Tabel Anak (Child) | Foreign Key | Kardinalitas | Aturan Hapus (On Delete) | Keterangan Bisnis |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `classes` | `curriculum_modules` | `class_id` | $1 : N$ | `CASCADE` | Menghapus kelas otomatis membersihkan seluruh bab silabus |
| `classes` | `student_enrollments` | `class_id` | $1 : N$ | `CASCADE` | Pendaftaran mahasiswa terikat langsung pada kelas |
| `classes` | `chapter_assessments` | `class_id` | $1 : N$ | `CASCADE` | Rekap nilai bab terikat pada kelas |
| `classes` | `student_submissions` | `class_id` | $1 : N$ | `CASCADE` | Submisi tugas terikat pada kelas |
| `classes` | `class_discussions` | `class_id` | $1 : N$ | `CASCADE` | Menghapus kelas membersihkan riwayat obrolan forum |
| `videos` | `comments` | `video_id` | $1 : N$ | `CASCADE` | Menghapus video reels membersihkan komentar terkait |
| `users` | `user_follows` (follower) | `follower_id` | $1 : N$ | `CASCADE` | Menghapus akun membersihkan relasi pertemanan |
| `users` | `user_follows` (followed) | `followed_id` | $1 : N$ | `CASCADE` | Menghapus akun membersihkan daftar pengikut |

---

## 3. INDEKS & OPTIMASI QUERY (INDEX SPECIFICATION)

Untuk mempertahankan latensi query di bawah $50\text{ms}$ saat volume data meningkat, indeks berikut diterapkan:

```sql
-- Indeks Pencarian Cepat Pengguna
CREATE INDEX IF NOT EXISTS idx_users_role_status ON public.users (role, status);
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users (username);

-- Indeks Silabus & Modul Berdasarkan Kelas
CREATE INDEX IF NOT EXISTS idx_modules_class_sort ON public.curriculum_modules (class_id, sort_order ASC);

-- Indeks Penilaian Realtime & Pencarian Mahasiswa
CREATE INDEX IF NOT EXISTS idx_assessments_class_student ON public.chapter_assessments (class_id, student_email, chapter_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_class_student ON public.student_enrollments (class_id, student_name);

-- Indeks Filter Video Reels Publik & Moderasi
CREATE INDEX IF NOT EXISTS idx_videos_status_created ON public.videos (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_video ON public.comments (video_id, created_at DESC);
```
