-- =================================================================
-- SKEMA SUPABASE KURIKULUM & LMS MICROLEARNING HHI ACADEMY v2.0
-- Terintegrasi: Admin/Mentor & Aplikasi Peserta (Realtime Sync)
-- Eksekusi di: Supabase Dashboard -> SQL Editor -> Run
-- =================================================================

-- 1. TABEL KELAS (CLASSES)
CREATE TABLE IF NOT EXISTS public.classes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    code TEXT UNIQUE NOT NULL,
    category TEXT DEFAULT 'Umum',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL MODUL & BAB MATERI (CURRICULUM_MODULES)
CREATE TABLE IF NOT EXISTS public.curriculum_modules (
    id TEXT PRIMARY KEY,
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    part TEXT DEFAULT 'Part 1',
    description TEXT DEFAULT '',
    video_url TEXT NOT NULL,
    video_title TEXT DEFAULT '',
    videos_json JSONB DEFAULT '[]'::jsonb, -- Mendukung multi sub-video per Bab
    linked_quiz_id TEXT DEFAULT NULL,
    sort_order INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL BANK SOAL & PEMAHAMAN (COMPREHENSIONS)
CREATE TABLE IF NOT EXISTS public.comprehensions (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL, -- 'pilihan-ganda', 'flash-card', 'checkpoint', 'tugas'
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    content_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL ENROLLMENT & REKAP NILAI PESERTA (STUDENT_ENROLLMENTS)
CREATE TABLE IF NOT EXISTS public.student_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    student_email TEXT DEFAULT '',
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    video_score NUMERIC DEFAULT 0,       -- Bobot 20%
    quiz_score NUMERIC DEFAULT 0,        -- Bobot 25%
    checkpoint_score NUMERIC DEFAULT 0,  -- Bobot 25%
    tugas_score NUMERIC DEFAULT 0,       -- Bobot 30%
    final_score NUMERIC DEFAULT 0,
    progress_percent INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Aktif',
    UNIQUE (class_id, student_name)
);

-- 5. TABEL SUBMISI & LOG AKTIVITAS (STUDENT_SUBMISSIONS)
CREATE TABLE IF NOT EXISTS public.student_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    item_id TEXT NOT NULL,
    item_type TEXT NOT NULL, -- 'video_watch', 'kuis', 'checkpoint', 'tugas'
    item_title TEXT DEFAULT '',
    score NUMERIC DEFAULT 0,
    submission_data JSONB DEFAULT '{}'::jsonb, -- Jawaban kuis / esai checkpoint / url file tugas
    mentor_feedback TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABEL FORUM & CHAT MENTORING KELAS (CLASS_DISCUSSIONS)
CREATE TABLE IF NOT EXISTS public.class_discussions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    sender_name TEXT NOT NULL,
    sender_role TEXT DEFAULT 'siswa', -- 'siswa' / 'mentor'
    type TEXT DEFAULT 'biasa',        -- 'biasa', 'tanya', 'jawab'
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =================================================================
-- ROW LEVEL SECURITY (RLS) & POLICIES (AKSES REALTIME PUBLIK / ANON)
-- =================================================================
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comprehensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_discussions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anon CRUD classes" ON public.classes;
CREATE POLICY "Anon CRUD classes" ON public.classes FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anon CRUD curriculum_modules" ON public.curriculum_modules;
CREATE POLICY "Anon CRUD curriculum_modules" ON public.curriculum_modules FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anon CRUD comprehensions" ON public.comprehensions;
CREATE POLICY "Anon CRUD comprehensions" ON public.comprehensions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anon CRUD student_enrollments" ON public.student_enrollments;
CREATE POLICY "Anon CRUD student_enrollments" ON public.student_enrollments FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anon CRUD student_submissions" ON public.student_submissions;
CREATE POLICY "Anon CRUD student_submissions" ON public.student_submissions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anon CRUD class_discussions" ON public.class_discussions;
CREATE POLICY "Anon CRUD class_discussions" ON public.class_discussions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- =================================================================
-- AKTIFKAN SUPABASE REALTIME REPLICATION
-- =================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.classes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.curriculum_modules;
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_enrollments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.class_discussions;

-- =================================================================
-- SEED DATA AWAL (DEMO & TESTING KELAS HHI ACADEMY)
-- =================================================================
INSERT INTO public.classes (id, name, description, code, category)
VALUES 
    ('cls_1', 'Kelas Advokasi & Kebijakan Publik', 'Mempelajari strategi penyusunan aspirasi dan pemahaman undang-undang.', 'KLS-ADV-01', 'Hukum & Sosial'),
    ('cls_2', 'Kelas Komunikasi Politik & Media', 'Teknik kampanye digital dan pembuatan konten edukasi masyarakat.', 'KLS-POL-02', 'Politik & Pemerintahan')
ON CONFLICT (id) DO UPDATE 
SET name = EXCLUDED.name, description = EXCLUDED.description, code = EXCLUDED.code;

INSERT INTO public.curriculum_modules (id, class_id, title, part, description, video_url, video_title, videos_json, linked_quiz_id, sort_order)
VALUES 
    (
        'mat_1', 
        'cls_1', 
        'Bab 1: Logika Demonstrasi & Partisipasi Sipil', 
        'Part 1',
        'Dasar hukum hak menyampaikan pendapat di muka umum.',
        'https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4', 
        'Penjelasan Hak Demonstrasi',
        '[
            {"id": "mat_1_v1", "title": "Penjelasan Hak Demonstrasi (Part 1)", "part": "Part 1", "videoUrl": "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"},
            {"id": "mat_1_v2", "title": "Studi Kasus Advokasi Publik (Part 2)", "part": "Part 2", "videoUrl": "https://www.w3schools.com/html/mov_bbb.mp4"}
        ]'::jsonb,
        'quiz_1', 
        1
    ),
    (
        'mat_2', 
        'cls_1', 
        'Bab 2: Desain Komunikasi Aspirasi', 
        'Part 1',
        'Strategi visual dalam menjembatani pesan masyarakat ke instansi pemerintah.',
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 
        'Strategi Komunikasi Massa',
        '[
            {"id": "mat_2_v1", "title": "Strategi Komunikasi Massa (Part 1)", "part": "Part 1", "videoUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"}
        ]'::jsonb,
        'cp_1', 
        2
    )
ON CONFLICT (id) DO UPDATE 
SET title = EXCLUDED.title, video_url = EXCLUDED.video_url, videos_json = EXCLUDED.videos_json;

-- Seed Data Enrollment Peserta Hilal Hilmawan
INSERT INTO public.student_enrollments (class_id, student_name, student_email, video_score, quiz_score, checkpoint_score, tugas_score, final_score, progress_percent, status)
VALUES 
    ('cls_1', 'Hilal Hilmawan', 'hilal@hhiacademy.id', 100, 85, 90, 88, 90.15, 67, 'Aktif Kompeten')
ON CONFLICT (class_id, student_name) DO UPDATE 
SET final_score = EXCLUDED.final_score, progress_percent = EXCLUDED.progress_percent;

-- Seed Chat Mentoring
INSERT INTO public.class_discussions (class_id, sender_name, sender_role, type, message)
VALUES 
    ('cls_1', 'Hilal Hilmawan', 'siswa', 'tanya', 'Halo mentor, pada Bab 1 apakah perizinan aksi wajib 3x24 jam sebelum pelaksanaan?'),
    ('cls_1', 'Mentor Advokasi', 'mentor', 'jawab', 'Betul Hilal, menurut UU No. 9 Tahun 1998 cukup berupa pemberitahuan tertulis 3x24 jam sebelum kegiatan, bukan surat izin.')
ON CONFLICT DO NOTHING;
