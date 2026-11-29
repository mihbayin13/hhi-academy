-- ==============================================================================================
-- HHI ACADEMY - PATCH SKEMA SUPABASE (KOLOM & CONSTRAINT TAMBAHAN)
-- Jalankan skrip ini di SQL Editor Supabase untuk memastikan seluruh kolom aplikasi tersedia
-- ==============================================================================================

-- 1. Pastikan kolom portfolio_url & default password_hash pada public.users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS portfolio_url TEXT DEFAULT '';
ALTER TABLE public.users ALTER COLUMN password_hash SET DEFAULT '123456';

-- 2. Pastikan kolom status dan takedown_expires_at pada public.videos (Masa tenggang 24 jam takedown)
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'approved';
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS takedown_expires_at BIGINT DEFAULT NULL;

-- 3. Pastikan kolom thumbnail pada public.classes
ALTER TABLE public.classes ADD COLUMN IF NOT EXISTS thumbnail TEXT DEFAULT '';

-- 4. Pastikan kolom videos_json pada public.curriculum_modules (Multi-part sub-videos)
ALTER TABLE public.curriculum_modules ADD COLUMN IF NOT EXISTS videos_json JSONB DEFAULT '[]'::jsonb;

-- 5. Indeks performa pencarian dan relasi
CREATE INDEX IF NOT EXISTS idx_users_username_email ON public.users(username, email);
CREATE INDEX IF NOT EXISTS idx_videos_status ON public.videos(status);
