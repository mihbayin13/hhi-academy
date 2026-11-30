-- ==============================================================================================
-- HHI ACADEMY - ALL-IN-ONE MASTER DATABASE SCHEMA (SUPABASE POSTGRESQL) v3.0
-- Terintegrasi Penuh:
--   1. Manajemen Pengguna & Autentikasi (Users & Roles: Mentor / Peserta)
--   2. Modul Utama Reels & Interaksi (Videos, Comments, Notifications)
--   3. Modul LMS Kurikulum & Kelas (Classes, Curriculum Modules)
--   4. Bank Soal & Evaluasi 4-Pilar (Comprehensions: Kuis PG, Flashcard, Checkpoint, Tugas)
--   5. Hasil Belajar, Submisi & OBE Grading (Student Enrollments & Submissions)
--   6. Forum Diskusi & Chat Mentoring (Class Discussions)
--   7. Realtime Replication & RLS Security Policies
--
-- CARA PENGGUNAAN:
-- Buka Supabase Dashboard -> SQL Editor -> Tempelkan seluruh isi file ini -> Klik "Run" (Selesai!)
-- ==============================================================================================

-- ----------------------------------------------------------------------------------------------
-- 1. TABEL PENGGUNA & HAK AKSES (USERS)
-- Mendukung Halaman Login, Registrasi, dan Kelola Pengguna di Dashboard Admin/Mentor
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY,                       -- contoh: 'usr_mentor_01', 'usr_std_hilal' atau Supabase Auth UUID
    full_name TEXT NOT NULL,                   -- Nama Lengkap
    username TEXT UNIQUE NOT NULL,             -- Username unik
    email TEXT UNIQUE NOT NULL,                -- Alamat email
    password_hash TEXT NOT NULL,               -- Sandi / Hash (default demo: '123456')
    phone TEXT DEFAULT '',                     -- Nomor Telepon / WhatsApp
    role TEXT DEFAULT 'peserta',               -- 'mentor' (Admin) atau 'peserta' (Siswa)
    angkatan TEXT DEFAULT '2026',              -- Angkatan / Tahun Masuk
    avatar TEXT DEFAULT '👨‍🎓',                 -- Emoji avatar atau URL foto Cloudinary
    bio TEXT DEFAULT '',                       -- Bio profil mahasiswa / pengajar
    birth_date DATE DEFAULT '2004-05-15',      -- Tanggal Lahir
    address TEXT DEFAULT '',                   -- Alamat domisili
    portfolio_url TEXT DEFAULT '',             -- URL Berkas Portofolio / CV Calon Mentor
    status TEXT DEFAULT 'Aktif',               -- 'Aktif', 'Pending', 'Nonaktif', 'Alumni'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Follow generik untuk semua role (Peserta, Mentor, Admin).
CREATE TABLE IF NOT EXISTS public.user_follows (
    follower_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    followed_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (follower_id, followed_id),
    CHECK (follower_id <> followed_id)
);

-- ----------------------------------------------------------------------------------------------
-- 2. TABEL VIDEO REELS & UPLOAD KARYA (VIDEOS)
-- Mendukung Feed Reels Explorer, Upload Kreator/Mentor & Tugas Video Siswa
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.videos (
    id TEXT PRIMARY KEY,                       -- ID video (misal: 'vid_1', 'vid_std_1794...')
    title TEXT NOT NULL,                       -- Judul video
    description TEXT DEFAULT '',               -- Deskripsi & Hashtag (#demo #advokasi)
    video_url TEXT NOT NULL,                   -- URL Cloudinary (atau file sample mp4)
    author TEXT DEFAULT '@kreator.reels',      -- Handle kreator (@mentor atau @peserta)
    author_role TEXT DEFAULT 'mentor',         -- 'mentor' atau 'peserta'
    is_student_upload BOOLEAN DEFAULT FALSE,   -- Penanda upload dari sisi peserta
    likes INTEGER DEFAULT 0,                   -- Total like
    views INTEGER DEFAULT 120,                 -- Total penayangan
    status TEXT DEFAULT 'approved',            -- 'approved', 'flagged', 'taken_down'
    takedown_expires_at BIGINT DEFAULT NULL,   -- Timestamp batas akhir 24 jam takedown grace period
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------------------------
-- 3. TABEL KOMENTAR VIDEO (COMMENTS)
-- Mendukung Fitur Komentar di Reels Explorer & Balas Komentar di Profil Peserta
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id TEXT REFERENCES public.videos(id) ON DELETE CASCADE,
    user_name TEXT NOT NULL,                   -- Nama pengirim komentar
    user_avatar TEXT DEFAULT '💬',             -- Avatar pengirim
    comment_text TEXT NOT NULL,                -- Teks isi komentar
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------------------------
-- 4. TABEL NOTIFIKASI AKTIVITAS (NOTIFICATIONS)
-- Mendukung Lonceng Notifikasi di Sidebar Kreator & Profil Peserta
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,                        -- 'suka', 'komentar', 'kurikulum', 'nilai'
    text TEXT NOT NULL,                        -- Isi pesan notifikasi (HTML friendly)
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------------------------
-- 5. TABEL DAFTAR KELAS (CLASSES)
-- Modul Kelas Pembelajaran HHI Academy
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.classes (
    id TEXT PRIMARY KEY,                       -- contoh: 'cls_1', 'cls_2'
    name TEXT NOT NULL,                        -- Nama kelas
    description TEXT DEFAULT '',               -- Deskripsi silabus
    code TEXT UNIQUE NOT NULL,                 -- Kode unik (contoh: 'KLS-ADV-01')
    category TEXT DEFAULT 'Umum',              -- 'Hukum & Sosial', 'Politik', dll
    instructor_name TEXT DEFAULT 'Mentor HHI', -- Pengampu kelas
    banner_gradient TEXT DEFAULT '',           -- Gaya visual header
    thumbnail TEXT DEFAULT '',                 -- URL Sampul / Thumbnail Kelas
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------------------------
-- 6. TABEL MODUL & BAB MATERI KELAS (CURRICULUM_MODULES)
-- Mendukung Playlist Bab, Multi-part video pembelajaran vertikal
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.curriculum_modules (
    id TEXT PRIMARY KEY,                       -- contoh: 'mat_1', 'mat_2'
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,                       -- Judul Bab (Bab 1: Logika Demonstrasi...)
    part TEXT DEFAULT 'Part 1',
    description TEXT DEFAULT '',
    video_url TEXT NOT NULL,                   -- Video URL utama
    video_title TEXT DEFAULT '',
    videos_json JSONB DEFAULT '[]'::jsonb,     -- Array sub-video (Part 1, Part 2, dll)
    linked_quiz_id TEXT DEFAULT NULL,          -- ID pemahaman yang ditautkan
    sort_order INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------------------------
-- 7. TABEL BANK SOAL & EVALUASI PEMAHAMAN (COMPREHENSIONS)
-- Mendukung Kuis PG, Flashcard 3D, Checkpoint Esai, dan Tugas Portofolio
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.comprehensions (
    id TEXT PRIMARY KEY,                       -- contoh: 'quiz_1', 'flash_1', 'cp_1', 'tugas_1'
    type TEXT NOT NULL,                        -- 'pilihan-ganda', 'flash-card', 'checkpoint', 'tugas'
    type_label TEXT DEFAULT '',                -- 'Pilihan Ganda', 'Flash Card', dll
    title TEXT NOT NULL,                       -- Judul soal/materi pemahaman
    description TEXT DEFAULT '',               -- Petunjuk/instruksi
    content_json JSONB DEFAULT '{}'::jsonb,    -- Struktur soal, kartu flashcard, atau rubrik tugas
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------------------------
-- 8. TABEL PENDAFTARAN & REKAP OBE 4-PILAR SISWA (STUDENT_ENROLLMENTS)
-- Menghitung Nilai Kumulatif & Progres Mahasiswa
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    student_email TEXT DEFAULT '',
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- 4 Pilar Penilaian Outcome-Based Education (OBE)
    video_score NUMERIC DEFAULT 0,             -- Pilar 1: Presensi Nonton Reels >= 95% (Bobot 20%)
    quiz_score NUMERIC DEFAULT 0,              -- Pilar 2: Kuis Pilihan Ganda (Bobot 25%)
    checkpoint_score NUMERIC DEFAULT 0,        -- Pilar 3: Checkpoint Evaluasi Pemahaman (Bobot 25%)
    tugas_score NUMERIC DEFAULT 0,             -- Pilar 4: Portofolio & Tugas Praktik (Bobot 30%)
    
    final_score NUMERIC DEFAULT 0,             -- Nilai Akhir Kumulatif (0 - 100)
    progress_percent INTEGER DEFAULT 0,        -- Persentase Ketuntasan Bab Materi (0 - 100%)
    status TEXT DEFAULT 'Aktif',               -- 'Aktif', 'Kompeten', 'Perlu Bimbingan'
    mentoring_status TEXT DEFAULT '',
    mentoring_notes TEXT DEFAULT '',
    
    UNIQUE (class_id, student_name)
);

-- ----------------------------------------------------------------------------------------------
-- 9. TABEL SUBMISI JAWABAN & LOG AKTIVITAS (STUDENT_SUBMISSIONS)
-- Merekam Setiap Jawaban Kuis, Esai Checkpoint, dan Pengumpulan Tugas
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    item_id TEXT NOT NULL,                     -- ID materi / soal yang dikerjakan
    item_type TEXT NOT NULL,                   -- 'video_watch', 'kuis', 'checkpoint', 'tugas'
    item_title TEXT DEFAULT '',
    score NUMERIC DEFAULT 0,
    submission_data JSONB DEFAULT '{}'::jsonb, -- Detail submisi (jawaban opsi, esai teks, link file)
    mentor_feedback TEXT DEFAULT '',           -- Catatan / review langsung dari mentor
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------------------------
-- 10. TABEL FORUM & CHAT MENTORING KELAS (CLASS_DISCUSSIONS)
-- Komunikasi Interaktif Mahasiswa & Dosen / Mentor (/tanya & /jawab)
-- ----------------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.class_discussions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    sender_name TEXT NOT NULL,
    sender_role TEXT DEFAULT 'siswa',          -- 'siswa' atau 'mentor'
    type TEXT DEFAULT 'biasa',                 -- 'tanya', 'jawab', 'biasa'
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================================
-- KEBIJAKAN KEAMANAN (ROW LEVEL SECURITY / RLS) UNTUK SUPABASE
-- Mengizinkan Operasi CRUD untuk Role Publik (anon) & Pengguna Terautentikasi (authenticated)
-- ==============================================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comprehensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_discussions ENABLE ROW LEVEL SECURITY;

-- 1. Policies Users
DROP POLICY IF EXISTS "Akses Penuh Users" ON public.users;
CREATE POLICY "Akses Penuh Users" ON public.users FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Akses Penuh User Follows" ON public.user_follows;
CREATE POLICY "Akses Penuh User Follows" ON public.user_follows FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 2. Policies Videos
DROP POLICY IF EXISTS "Akses Penuh Videos" ON public.videos;
CREATE POLICY "Akses Penuh Videos" ON public.videos FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 3. Policies Comments
DROP POLICY IF EXISTS "Akses Penuh Comments" ON public.comments;
CREATE POLICY "Akses Penuh Comments" ON public.comments FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 4. Policies Notifications
DROP POLICY IF EXISTS "Akses Penuh Notifications" ON public.notifications;
CREATE POLICY "Akses Penuh Notifications" ON public.notifications FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 5. Policies Classes
DROP POLICY IF EXISTS "Akses Penuh Classes" ON public.classes;
CREATE POLICY "Akses Penuh Classes" ON public.classes FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 6. Policies Curriculum Modules
DROP POLICY IF EXISTS "Akses Penuh Curriculum Modules" ON public.curriculum_modules;
CREATE POLICY "Akses Penuh Curriculum Modules" ON public.curriculum_modules FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 7. Policies Comprehensions
DROP POLICY IF EXISTS "Akses Penuh Comprehensions" ON public.comprehensions;
CREATE POLICY "Akses Penuh Comprehensions" ON public.comprehensions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 8. Policies Student Enrollments
DROP POLICY IF EXISTS "Akses Penuh Student Enrollments" ON public.student_enrollments;
CREATE POLICY "Akses Penuh Student Enrollments" ON public.student_enrollments FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 9. Policies Student Submissions
DROP POLICY IF EXISTS "Akses Penuh Student Submissions" ON public.student_submissions;
CREATE POLICY "Akses Penuh Student Submissions" ON public.student_submissions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 10. Policies Class Discussions
DROP POLICY IF EXISTS "Akses Penuh Class Discussions" ON public.class_discussions;
CREATE POLICY "Akses Penuh Class Discussions" ON public.class_discussions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- ==============================================================================================
-- AKTIFKAN SUPABASE REALTIME REPLICATION
-- Mengaktifkan sinkronisasi data seketika antar-perangkat (Web & HP Capacitor)
-- ==============================================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.users;
ALTER PUBLICATION supabase_realtime ADD TABLE public.videos;
ALTER PUBLICATION supabase_realtime ADD TABLE public.comments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.classes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.curriculum_modules;
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_enrollments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.class_discussions;

-- ==============================================================================================
-- SEED DATA AWAL (SIAP DEMO & PENGUJIAN APLIKASI)
-- ==============================================================================================

-- 1. Data Akun Pengguna (Mentor & Peserta)
INSERT INTO public.users (id, full_name, username, email, password_hash, phone, role, angkatan, avatar, bio, status)
VALUES 
    (
        'usr_mentor_01', 
        'Kreator Reels (Mentor)', 
        'mentor.hhi', 
        'mentor@hhiacademy.id', 
        '123456', 
        '081234567890', 
        'mentor', 
        '2024', 
        '👨‍🏫', 
        'Pengampu Kurikulum Advokasi & Kebijakan Publik HHI Academy', 
        'Aktif'
    ),
    (
        'usr_std_hilal', 
        'Hilal Hilmawan', 
        'hilal.peserta', 
        'hilal@hhiacademy.id', 
        '123456', 
        '089876543210', 
        'peserta', 
        '2026', 
        '👨‍🎓', 
        'Mahasiswa Semester 7 • Program Studi Advokasi & Komunikasi Digital', 
        'Aktif'
    ),
    (
        'usr_std_siti', 
        'Siti Nurhaliza', 
        'siti.peserta', 
        'siti@hhiacademy.id', 
        '123456', 
        '082133445566', 
        'peserta', 
        '2026', 
        '👩‍🎓', 
        'Mahasiswi Semester 7 • Antusias Kebijakan Publik & Gerakan Sosial', 
        'Aktif'
    )
ON CONFLICT (id) DO UPDATE 
SET full_name = EXCLUDED.full_name, role = EXCLUDED.role, bio = EXCLUDED.bio;

-- 2. Data Video Reels Awal (Cloudinary & Media)
INSERT INTO public.videos (id, title, description, video_url, author, author_role, likes, views)
VALUES 
    (
        'vid_1', 
        'Kondisi Indonesia Sekarang', 
        'Penyusunan aspirasi berbasis data dan naskah akademik #TugasPraktik #Advokasi', 
        'https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4', 
        '@hilal.peserta', 
        'peserta', 
        12, 
        345
    ),
    (
        'vid_2', 
        'Logika Demonstrasi & DPR', 
        'Penjelasan mendalam mengapa aksi penyampaian pendapat dijamin konstitusi #demo #advokasi', 
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 
        '@mentor.hhi', 
        'mentor', 
        45, 
        890
    )
ON CONFLICT (id) DO UPDATE 
SET title = EXCLUDED.title, video_url = EXCLUDED.video_url;

-- 3. Data Komentar Video
INSERT INTO public.comments (video_id, user_name, user_avatar, comment_text)
VALUES 
    ('vid_1', 'Mentor Advokasi', '👨‍🏫', 'Analisis data pada menit 0:45 sudah sangat kuat. Pertahankan!'),
    ('vid_1', 'Siti Nurhaliza', '👩‍🎓', 'Suka banget sama penyampaiannya yang lugas dan solutif!')
ON CONFLICT DO NOTHING;

-- 4. Data Notifikasi Awal
INSERT INTO public.notifications (id, type, text, created_at)
VALUES 
    ('notif_1', 'suka', '<b>Siti Nurhaliza</b> menyukai video karya Anda.', NOW() - INTERVAL '15 minutes'),
    ('notif_2', 'komentar', '<b>Mentor Advokasi</b> mengomentari: <i>''Analisis data pada menit 0:45 sudah sangat kuat!''</i>', NOW() - INTERVAL '1 hour'),
    ('notif_3', 'kurikulum', '🎉 <b>Modul Baru Terbit:</b> Bab 2 Desain Komunikasi Aspirasi siap dipelajari.', NOW() - INTERVAL '3 hours')
ON CONFLICT (id) DO NOTHING;

-- 5. Data Kelas Pembelajaran
INSERT INTO public.classes (id, name, description, code, category, instructor_name)
VALUES 
    (
        'cls_1', 
        'Kelas Advokasi & Kebijakan Publik', 
        'Mempelajari strategi penyusunan naskah aspirasi, logika demonstrasi, dan advokasi perundang-undangan.', 
        'KLS-ADV-01', 
        'Hukum & Sosial', 
        'Mentor Advokasi HHI'
    ),
    (
        'cls_2', 
        'Kelas Komunikasi Politik & Media', 
        'Teknik kampanye digital, pembuatan konten edukasi masyarakat, dan resonansi publik.', 
        'KLS-POL-02', 
        'Politik & Pemerintahan', 
        'Tim Kreator HHI'
    )
ON CONFLICT (id) DO UPDATE 
SET name = EXCLUDED.name, description = EXCLUDED.description, code = EXCLUDED.code;

-- 6. Data Modul Materi Kelas
INSERT INTO public.curriculum_modules (id, class_id, title, part, description, video_url, video_title, videos_json, linked_quiz_id, sort_order)
VALUES 
    (
        'mat_1', 
        'cls_1', 
        'Bab 1: Logika Demonstrasi & Partisipasi Sipil', 
        'Part 1',
        'Dasar hukum hak berpendapat dan tahapan administratif penyampaian aspirasi.',
        'https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4', 
        'Logika Demonstrasi & Partisipasi Sipil (Part 1)',
        '[
            {"id": "mat_1_v1", "title": "Logika Demonstrasi & Partisipasi Sipil (Part 1)", "part": "Part 1", "videoUrl": "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"},
            {"id": "mat_1_v2", "title": "Studi Kasus Advokasi Lapangan (Part 2)", "part": "Part 2", "videoUrl": "https://www.w3schools.com/html/mov_bbb.mp4"}
        ]'::jsonb,
        'quiz_1', 
        1
    ),
    (
        'mat_2', 
        'cls_1', 
        'Bab 2: Desain Komunikasi Aspirasi', 
        'Part 1',
        'Teknik merancang infografis dan video reels aspirasi yang efektif diterima pemangku kebijakan.',
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 
        'Desain Komunikasi Aspirasi (Part 1)',
        '[
            {"id": "mat_2_v1", "title": "Desain Komunikasi Aspirasi (Part 1)", "part": "Part 1", "videoUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"}
        ]'::jsonb,
        'cp_1', 
        2
    )
ON CONFLICT (id) DO UPDATE 
SET title = EXCLUDED.title, video_url = EXCLUDED.video_url, videos_json = EXCLUDED.videos_json;

-- 7. Data Bank Pemahaman
INSERT INTO public.comprehensions (id, type, type_label, title, description, content_json)
VALUES 
    (
        'quiz_1', 
        'pilihan-ganda', 
        'Pilihan Ganda',
        'Kuis Logika Demonstrasi & DPR', 
        'Evaluasi pemahaman mengenai hak konstitusi dan fungsi legislatif dalam menampung aspirasi.',
        '{
            "questions": [
                {
                    "text": "Apakah demonstrasi memerlukan surat izin dari kepolisian?",
                    "options": [
                        "Ya, wajib ada surat izin resmi",
                        "Tidak, cukup berupa surat pemberitahuan tertulis 3x24 jam",
                        "Hanya jika dihadiri lebih dari 10.000 orang",
                        "Tergantung izin walikota"
                    ],
                    "correctIndex": 1
                }
            ]
        }'::jsonb
    ),
    (
        'flash_1', 
        'flash-card', 
        'Flash Card',
        'Istilah Kunci Hukum & Konstitusi', 
        'Hafalan cepat definisi penting tata kelola negara dan advokasi.',
        '{
            "cards": [
                {"front": "Judicial Review", "back": "Hak uji materi undang-undang terhadap UUD 1945 oleh Mahkamah Konstitusi."},
                {"front": "Legislative Threshold", "back": "Ambang batas perolehan suara partai politik untuk masuk ke parlemen."}
            ]
        }'::jsonb
    ),
    (
        'cp_1', 
        'checkpoint', 
        'Checkpoint',
        'Checkpoint Refleksi Logika Advokasi', 
        'Uji pemahaman esai reflektif setelah menuntaskan tontonan video reels.',
        '{
            "questions": [
                {"text": "Bagaimana strategi agar aspirasi mahasiswa tidak ditunggangi oleh provokator lapangan?", "guide": "Fokus pada konsistensi tuntutan tertulis dan korlap yang terstruktur."}
            ]
        }'::jsonb
    ),
    (
        'tugas_1', 
        'tugas', 
        'Tugas Praktik',
        'Pembuatan Naskah Ringkasan Kebijakan (Policy Brief)', 
        'Unggah draf naskah rekomendasi kebijakan publik maksimal 3 halaman.',
        '{
            "format": "PDF / Dokumen",
            "deadline": "2026-11-30",
            "rubrik": "Kesesuaian masalah (30%), Analisis bukti (40%), Rekomendasi solusi (30%)"
        }'::jsonb
    )
ON CONFLICT (id) DO UPDATE 
SET title = EXCLUDED.title, content_json = EXCLUDED.content_json;

-- 8. Data Enrollment & Rekap Nilai Siswa
INSERT INTO public.student_enrollments (class_id, student_name, student_email, video_score, quiz_score, checkpoint_score, tugas_score, final_score, progress_percent, status)
VALUES 
    ('cls_1', 'Hilal Hilmawan', 'hilal@hhiacademy.id', 100, 85, 90, 88, 89.9, 67, 'Aktif Kompeten'),
    ('cls_1', 'Siti Nurhaliza', 'siti@hhiacademy.id', 95, 90, 85, 92, 90.8, 80, 'Aktif Kompeten')
ON CONFLICT (class_id, student_name) DO UPDATE 
SET final_score = EXCLUDED.final_score, progress_percent = EXCLUDED.progress_percent;

-- 9. Data Forum Diskusi Mentoring
INSERT INTO public.class_discussions (class_id, sender_name, sender_role, type, message)
VALUES 
    ('cls_1', 'Hilal Hilmawan', 'siswa', 'tanya', 'Halo mentor, pada Bab 1 apakah perizinan aksi wajib 3x24 jam sebelum pelaksanaan?'),
    ('cls_1', 'Mentor Advokasi', 'mentor', 'jawab', 'Betul Hilal, menurut UU No. 9 Tahun 1998 cukup berupa pemberitahuan tertulis 3x24 jam sebelum kegiatan, bukan surat izin.')
ON CONFLICT DO NOTHING;

-- Selesai!
