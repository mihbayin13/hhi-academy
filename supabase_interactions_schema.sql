-- ==============================================================================================
-- HHI ACADEMY - INTERAKSI REELS & PERSISTENSI (LIKES, SAVES, FOLLOWS)
-- File: supabase_interactions_schema.sql
-- ==============================================================================================

-- 1. TABEL LIKES VIDEO (REEL LIKES)
CREATE TABLE IF NOT EXISTS public.reel_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    reel_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, reel_id)
);

-- 2. TABEL SIMPAN VIDEO (REEL SAVES / BOOKMARKS)
CREATE TABLE IF NOT EXISTS public.reel_saves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    reel_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, reel_id)
);

-- 3. TABEL MENGIKUTI MENTOR (MENTOR FOLLOWS)
CREATE TABLE IF NOT EXISTS public.mentor_follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    mentor_handle TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, mentor_handle)
);

-- 4. AKTIFKAN RLS PADA KETIGA TABEL INTERAKSI
ALTER TABLE public.reel_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reel_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_follows ENABLE ROW LEVEL SECURITY;

-- Policy reel_likes
DROP POLICY IF EXISTS "Pengguna dapat membaca data likes" ON public.reel_likes;
CREATE POLICY "Pengguna dapat membaca data likes" ON public.reel_likes 
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Pengguna dapat menyukai video" ON public.reel_likes;
CREATE POLICY "Pengguna dapat menyukai video" ON public.reel_likes 
FOR INSERT WITH CHECK (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Pengguna dapat membatalkan like" ON public.reel_likes;
CREATE POLICY "Pengguna dapat membatalkan like" ON public.reel_likes 
FOR DELETE USING (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

-- Policy reel_saves
DROP POLICY IF EXISTS "Pengguna dapat membaca bookmark" ON public.reel_saves;
CREATE POLICY "Pengguna dapat membaca bookmark" ON public.reel_saves 
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Pengguna dapat menyimpan video" ON public.reel_saves;
CREATE POLICY "Pengguna dapat menyimpan video" ON public.reel_saves 
FOR INSERT WITH CHECK (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Pengguna dapat menghapus simpanan" ON public.reel_saves;
CREATE POLICY "Pengguna dapat menghapus simpanan" ON public.reel_saves 
FOR DELETE USING (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

-- Policy mentor_follows
DROP POLICY IF EXISTS "Pengguna dapat membaca data follow" ON public.mentor_follows;
CREATE POLICY "Pengguna dapat membaca data follow" ON public.mentor_follows 
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Pengguna dapat mengikuti mentor" ON public.mentor_follows;
CREATE POLICY "Pengguna dapat mengikuti mentor" ON public.mentor_follows 
FOR INSERT WITH CHECK (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Pengguna dapat berhenti mengikuti" ON public.mentor_follows;
CREATE POLICY "Pengguna dapat berhenti mengikuti" ON public.mentor_follows 
FOR DELETE USING (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

-- 5. REALTIME REPLICATION UNTUK KETIGA TABEL INTERAKSI
DO $$
BEGIN
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.reel_likes; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.reel_saves; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.mentor_follows; EXCEPTION WHEN others THEN NULL; END;
END $$;
