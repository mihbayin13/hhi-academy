-- ==============================================
-- SCHEMA EKSTENSI: KURIKULUM, KELAS & PEMAHAMAN
-- HHI Academy (hhi_academy_imy)
-- ==============================================

-- 1. TABEL KELAS
CREATE TABLE IF NOT EXISTS public.classes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    code TEXT NOT NULL,
    category TEXT DEFAULT 'Umum',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL MATERI KELAS
CREATE TABLE IF NOT EXISTS public.curriculum_modules (
    id TEXT PRIMARY KEY,
    class_id TEXT REFERENCES public.classes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    video_url TEXT NOT NULL,
    video_title TEXT DEFAULT '',
    linked_quiz_id TEXT DEFAULT NULL,
    sort_order INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL PEMAHAMAN (Kuis Pilihan Ganda, Flashcard, Checkpoint, Tugas)
CREATE TABLE IF NOT EXISTS public.comprehensions (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL, -- 'pilihan-ganda', 'flash-card', 'checkpoint', 'tugas'
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    content_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================
-- ROW LEVEL SECURITY (RLS) & POLICIES
-- ==============================================
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comprehensions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anon all on classes" ON public.classes;
CREATE POLICY "Allow anon all on classes"
ON public.classes FOR ALL TO anon, authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon all on curriculum_modules" ON public.curriculum_modules;
CREATE POLICY "Allow anon all on curriculum_modules"
ON public.curriculum_modules FOR ALL TO anon, authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon all on comprehensions" ON public.comprehensions;
CREATE POLICY "Allow anon all on comprehensions"
ON public.comprehensions FOR ALL TO anon, authenticated
USING (true) WITH CHECK (true);

-- ==============================================
-- SEED DATA KELAS & MATERI
-- ==============================================
INSERT INTO public.classes (id, name, description, code, category)
VALUES 
    ('cls_1', 'Kelas Advokasi & Kebijakan Publik', 'Mempelajari strategi penyusunan aspirasi dan pemahaman undang-undang.', 'KLS-ADV-01', 'Hukum & Sosial'),
    ('cls_2', 'Kelas Komunikasi Politik & Media', 'Teknik kampanye digital dan pembuatan konten edukasi masyarakat.', 'KLS-POL-02', 'Politik & Pemerintahan')
ON CONFLICT (id) DO UPDATE 
SET name = EXCLUDED.name, description = EXCLUDED.description, code = EXCLUDED.code;

INSERT INTO public.curriculum_modules (id, class_id, title, video_url, video_title, linked_quiz_id, sort_order)
VALUES 
    ('mat_1', 'cls_1', 'Bab 1: Logika Demonstrasi & Partisipasi Sipil', 'https://res.cloudinary.com/f8yfccb6/video/upload/v1794139905/osaocjepqyfe5twed8zs.mp4', 'Video Perdana Cloudinary', 'quiz_1', 1),
    ('mat_2', 'cls_1', 'Bab 2: Desain Komunikasi Aspirasi', 'https://www.w3schools.com/html/mov_bbb.mp4', 'Desain UI Mobile Reels', 'cp_1', 2),
    ('mat_3', 'cls_2', 'Bab 1: Algoritma Media & Resonansi Publik', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 'Tips Animasi Like & Komentar', 'flash_1', 1)
ON CONFLICT (id) DO NOTHING;

-- Notifikasi update fitur di Supabase
INSERT INTO public.notifications (id, type, text, created_at)
VALUES 
    ('notif_kurikulum_launch', 'kurikulum', '🎉 <b>Modul Kurikulum & Reels Pembelajaran v2.0</b> resmi aktif dan terhubung ke Supabase & Cloudinary!', NOW())
ON CONFLICT (id) DO UPDATE
SET text = EXCLUDED.text, created_at = NOW();

