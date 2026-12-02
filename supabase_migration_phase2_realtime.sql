-- ==============================================================================================
-- HHI ACADEMY - MIGRASI FASE 2: PUBLIC VIDEO EXPLORER, PENGUMUMAN & REALTIME SYNC
-- Jalankan di Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)
-- ==============================================================================================

-- 1. Pastikan kolom identitas pengunggah & views tersedia di public.videos
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS user_id TEXT DEFAULT '';
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS author TEXT DEFAULT '';
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS author_role TEXT DEFAULT 'peserta';
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS is_student_upload BOOLEAN DEFAULT FALSE;
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS views INTEGER DEFAULT 0;
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'approved';
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS takedown_expires_at BIGINT DEFAULT NULL;
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Umum';
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS hashtag TEXT DEFAULT '';
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS orientation TEXT DEFAULT 'portrait';

-- 2. Pastikan kolom instructor_name tersedia di public.classes
ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS instructor_name TEXT DEFAULT 'Mentor HHI';

-- 3. Pastikan kolom part & description tersedia di public.curriculum_modules
ALTER TABLE public.curriculum_modules ADD COLUMN IF NOT EXISTS part TEXT DEFAULT 'Part 1';
ALTER TABLE public.curriculum_modules ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';

-- 4. Pastikan tabel public.announcements tersedia untuk pengumuman realtime Admin -> Mentor & Peserta
CREATE TABLE IF NOT EXISTS public.announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    target TEXT DEFAULT 'Semua Pengguna',
    category TEXT DEFAULT 'Info Umum',
    banner BOOLEAN DEFAULT FALSE,
    status TEXT DEFAULT 'Aktif',
    author TEXT DEFAULT 'Super Admin',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Akses Penuh Announcements" ON public.announcements;
CREATE POLICY "Akses Penuh Announcements" ON public.announcements
    FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 5. Aktifkan Supabase Realtime Publication untuk seluruh tabel lintas portal
DO $$
BEGIN
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.users; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.classes; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.curriculum_modules; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.videos; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.comments; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.reel_likes; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.reel_saves; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.comprehensions; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.class_discussions; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.student_enrollments; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.student_submissions; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.chapter_assessments; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications; EXCEPTION WHEN others THEN NULL; END;
    BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.announcements; EXCEPTION WHEN others THEN NULL; END;
END $$;
