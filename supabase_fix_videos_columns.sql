-- ============================================================
-- MIGRASI: Tambah Kolom category, hashtag, orientation
-- pada tabel public.videos
-- HHI Academy - Fix for HTTP 400 Bad Request
-- ============================================================
-- Jalankan seluruh script ini di Supabase SQL Editor
-- (https://supabase.com/dashboard -> SQL Editor)
-- ============================================================

-- 1. Tambah kolom 'category' jika belum ada
ALTER TABLE public.videos
    ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'umum';

-- 2. Tambah kolom 'hashtag' jika belum ada
ALTER TABLE public.videos
    ADD COLUMN IF NOT EXISTS hashtag TEXT DEFAULT '';

-- 3. Tambah kolom 'orientation' jika belum ada
ALTER TABLE public.videos
    ADD COLUMN IF NOT EXISTS orientation TEXT DEFAULT 'portrait';

-- 4. Update nilai kosong agar kolom tidak NULL
UPDATE public.videos
SET
    category = COALESCE(NULLIF(category, ''), 'umum'),
    hashtag  = COALESCE(NULLIF(hashtag,  ''), ''),
    orientation = COALESCE(NULLIF(orientation, ''), 'portrait')
WHERE
    category IS NULL OR hashtag IS NULL OR orientation IS NULL;

-- 5. Konfirmasi hasil
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name   = 'videos'
  AND column_name  IN ('category', 'hashtag', 'orientation');
