-- ==============================================
-- SCHEMA REELS APP: VIDEOS, COMMENTS, NOTIFICATIONS
-- ==============================================

-- 1. TABEL VIDEOS
CREATE TABLE IF NOT EXISTS public.videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    video_url TEXT NOT NULL,
    likes INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL COMMENTS
CREATE TABLE IF NOT EXISTS public.comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id TEXT REFERENCES public.videos(id) ON DELETE CASCADE,
    user_name TEXT NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================
-- ROW LEVEL SECURITY (RLS) & POLICIES
-- ==============================================

ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Policy untuk public/anon agar bisa CRUD (Create, Read, Update, Delete)
DROP POLICY IF EXISTS "Allow anon all on videos" ON public.videos;
CREATE POLICY "Allow anon all on videos"
ON public.videos
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon all on comments" ON public.comments;
CREATE POLICY "Allow anon all on comments"
ON public.comments
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon all on notifications" ON public.notifications;
CREATE POLICY "Allow anon all on notifications"
ON public.notifications
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- ==============================================
-- SEED DATA (VIDEO AWAL JIKA KOSONG)
-- ==============================================
INSERT INTO public.videos (id, title, description, video_url, likes, created_at)
VALUES 
    ('vid_1', 'Desain UI Mobile Reels', 'Tutorial merapikan tampilan video reels fullscreen tanpa menutupi video + scroll ganti video otomatis.', 'https://www.w3schools.com/html/mov_bbb.mp4', 1240, NOW()),
    ('vid_2', 'Tips Animasi Like & Komentar', 'Eksplorasi ikon SVG modern, bottom sheet komentar, dan integrasi autoplay video di HTML.', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 856, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.comments (video_id, user_name, comment_text, created_at)
VALUES 
    ('vid_1', 'Rian Pratama', 'Sekarang tampilannya bersih banget!', NOW()),
    ('vid_1', 'Siti Rahma', 'Scroll langsung otomatis ganti video mantap 👍', NOW()),
    ('vid_2', 'Budi Santoso', 'Alur UX-nya enak banget dipake.', NOW())
ON CONFLICT DO NOTHING;

INSERT INTO public.notifications (id, type, text, created_at)
VALUES 
    ('n1', 'suka', '<b>Rian Pratama</b> menyukai video Anda', NOW() - INTERVAL '10 minutes'),
    ('n2', 'komentar', '<b>Siti Rahma</b> mengomentari: <i>''Scroll langsung otomatis ganti video''</i>', NOW() - INTERVAL '1 hour'),
    ('n3', 'suka', '<b>Budi Santoso</b> menyukai video Anda', NOW() - INTERVAL '3 hours')
ON CONFLICT (id) DO NOTHING;

