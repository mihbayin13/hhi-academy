-- =================================================================
-- SKRIP SQL SUPABASE: APLIKASI REELS VIDEO (MVP)
-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =================================================================

-- 1. Buat Tabel 'videos'
CREATE TABLE IF NOT EXISTS public.videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    video_url TEXT NOT NULL,
    likes INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Aktifkan Row Level Security (RLS)
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

-- 3. Kebijakan Keamanan (Policies) untuk Akses Anonim / Publik
-- Kebijakan 1: Siapa saja bisa melihat video (SELECT)
CREATE POLICY "Publik dapat membaca video" 
ON public.videos FOR SELECT 
TO anon, authenticated 
USING (true);

-- Kebijakan 2: Siapa saja bisa menambah video baru (INSERT)
CREATE POLICY "Publik dapat menambah video" 
ON public.videos FOR INSERT 
TO anon, authenticated 
WITH CHECK (true);

-- Kebijakan 3: Siapa saja bisa mengupdate judul/deskripsi/like (UPDATE)
CREATE POLICY "Publik dapat mengubah video" 
ON public.videos FOR UPDATE 
TO anon, authenticated 
USING (true);

-- Kebijakan 4: Siapa saja bisa menghapus video (DELETE)
CREATE POLICY "Publik dapat menghapus video" 
ON public.videos FOR DELETE 
TO anon, authenticated 
USING (true);

-- 4. Masukkan Data Awal (Dummy Data Demo)
INSERT INTO public.videos (id, title, description, video_url, likes, created_at)
VALUES 
(
    'vid_supa_1',
    'Desain UI Mobile Reels',
    'Belajar merapikan tampilan video reels fullscreen tanpa menutupi video + scroll ganti video otomatis.',
    'https://www.w3schools.com/html/mov_bbb.mp4',
    1240,
    NOW()
),
(
    'vid_supa_2',
    'Tips CRUD MVP Supabase',
    'Integrasi Supabase REST API dengan HTML & JavaScript murni.',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    856,
    NOW()
)
ON CONFLICT (id) DO NOTHING;

