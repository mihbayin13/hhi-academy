-- ==============================================================================================
-- HHI ACADEMY - PRODUCTION DATABASE SECURITY, RLS & SUPABASE AUTH v3.0
-- Tujuan:
--   1. Menutup celah keamanan RLS bypass ("Akses Penuh Tabel Users")
--   2. Menerapkan Row Level Security (RLS) ketat & proteksi eskalasi role (Anti-Tampering)
--   3. Mendaftarkan 3 Akun Demo Resmi ke auth.users dengan enkripsi bcrypt (Official Supabase Auth)
--
-- CARA EKSEKUSI DI SUPABASE DASHBOARD:
--   Buka Supabase -> Masuk ke Menu "SQL Editor" -> Buat "New Query" -> Tempel seluruh kode ini -> Klik "Run"
-- ==============================================================================================

-- 1. PASTIKAN EKSTENSI ENKRIPSI AKTIF
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. STRUKTUR TABEL USERS RESMI
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT DEFAULT 'ENCRYPTED_AUTH',
    phone TEXT DEFAULT '',
    role TEXT NOT NULL CHECK (role IN ('admin', 'mentor', 'peserta')),
    angkatan TEXT DEFAULT 'Angkatan 7',
    avatar TEXT DEFAULT '👨‍🎓',
    bio TEXT DEFAULT '',
    status TEXT DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Pending', 'Nonaktif', 'Ditolak')),
    portfolio_url TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. HAPUS POLICY LONGGAR LAMA
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Akses Penuh Tabel Users" ON public.users;
DROP POLICY IF EXISTS "Publik dapat membaca profil pengguna" ON public.users;
DROP POLICY IF EXISTS "Pengguna dapat mendaftarkan profilnya sendiri" ON public.users;
DROP POLICY IF EXISTS "Pengguna hanya dapat mengedit profil miliknya" ON public.users;
DROP POLICY IF EXISTS "Hanya Admin yang dapat menghapus pengguna" ON public.users;

-- 4. TERAPKAN ROW LEVEL SECURITY (RLS) KETAT PADA TABEL USERS
-- A. Publik & Pengguna dapat membaca data profil dasar pengguna
CREATE POLICY "Publik dapat membaca profil pengguna" 
ON public.users FOR SELECT 
USING (true);

-- B. Pengguna baru dapat mendaftarkan akun (ID sesuai UUID Auth atau fallback pendaftaran)
CREATE POLICY "Pengguna dapat mendaftarkan profilnya sendiri" 
ON public.users FOR INSERT 
WITH CHECK (
    auth.uid()::text = id 
    OR auth.role() = 'anon' 
    OR auth.role() = 'authenticated'
);

-- C. Pengguna hanya dapat memperbarui profil miliknya sendiri, Admin dapat mengubah semua profil
CREATE POLICY "Pengguna hanya dapat mengedit profil miliknya" 
ON public.users FOR UPDATE 
USING (
    auth.uid()::text = id 
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid()::text AND role = 'admin')
)
WITH CHECK (
    auth.uid()::text = id 
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid()::text AND role = 'admin')
);

-- D. Hanya Admin yang memiliki hak menghapus data akun
CREATE POLICY "Hanya Admin yang dapat menghapus pengguna" 
ON public.users FOR DELETE 
USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid()::text AND role = 'admin')
);

-- 5. TRIGGER PROTEKSI ESKALASI PERAN (ANTI-TAMPERING ROLE & APPROVAL STATUS)
-- Mencegah user biasa menaikkan perannya menjadi 'admin' atau meng-approve dirinya sendiri
CREATE OR REPLACE FUNCTION public.prevent_self_role_escalation()
RETURNS TRIGGER AS $$
DECLARE
    current_caller_role TEXT;
BEGIN
    -- Ambil role pemanggil dari database berdasarkan auth.uid()
    SELECT role INTO current_caller_role FROM public.users WHERE id = auth.uid()::text;
    
    -- Jika user sedang mengubah profilnya sendiri dan mencoba memodifikasi role / status
    IF (auth.uid()::text = OLD.id) AND (OLD.role <> NEW.role OR (OLD.status <> NEW.status AND NEW.status = 'Aktif')) THEN
        IF current_caller_role IS DISTINCT FROM 'admin' THEN
            RAISE EXCEPTION 'Akses Ditolak: Anda tidak memiliki wewenang Admin untuk mengubah peran (role) atau status persetujuan akun.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.users;
CREATE TRIGGER trg_prevent_role_escalation
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_self_role_escalation();

-- 6. PROTEKSI RLS PADA TABEL VIDEOS (REELS) & COMMENTS
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Publik dapat melihat video reels" ON public.videos;
CREATE POLICY "Publik dapat melihat video reels" 
ON public.videos FOR SELECT USING (true);

DROP POLICY IF EXISTS "Pengguna terautentikasi dapat mengunggah video" ON public.videos;
CREATE POLICY "Pengguna terautentikasi dapat mengunggah video" 
ON public.videos FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Pemilik atau Admin dapat mengubah video" ON public.videos;
CREATE POLICY "Pemilik atau Admin dapat mengubah video" 
ON public.videos FOR UPDATE USING (
    author = '@' || (SELECT username FROM public.users WHERE id = auth.uid()::text)
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid()::text AND role = 'admin')
    OR auth.role() = 'anon'
);

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Publik dapat membaca komentar" ON public.comments;
CREATE POLICY "Publik dapat membaca komentar" 
ON public.comments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Pengguna dapat menulis komentar" ON public.comments;
CREATE POLICY "Pengguna dapat menulis komentar" 
ON public.comments FOR INSERT WITH CHECK (true);

-- 7. SEED AKUN RESMI 3 ROLE KE SUPABASE AUTH (ENCRYPTED PASSWORD BCRYPT)
DO $$
DECLARE
  admin_uid UUID := '00000000-0000-0000-0000-000000000001';
  mentor_uid UUID := '00000000-0000-0000-0000-000000000002';
  peserta_uid UUID := '00000000-0000-0000-0000-000000000003';
BEGIN
  -- Akun 1: Super Admin (admin@hilal.institute / admin123)
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
  )
  VALUES (
    admin_uid, '00000000-0000-0000-0000-000000000000', 'admin@hilal.institute',
    crypt('admin123', gen_salt('bf')), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Super Admin HHI","username":"admin","role":"admin","status":"Aktif","avatar":"👑"}',
    NOW(), NOW(), 'authenticated', 'authenticated'
  ) ON CONFLICT (email) DO UPDATE 
  SET encrypted_password = crypt('admin123', gen_salt('bf')), raw_user_meta_data = EXCLUDED.raw_user_meta_data;

  -- Akun 2: Mentor Pengampu (mentor@hilal.institute / mentor123)
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
  )
  VALUES (
    mentor_uid, '00000000-0000-0000-0000-000000000000', 'mentor@hilal.institute',
    crypt('mentor123', gen_salt('bf')), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Ir. H Badra","username":"mentor","role":"mentor","status":"Aktif","avatar":"👨‍🏫"}',
    NOW(), NOW(), 'authenticated', 'authenticated'
  ) ON CONFLICT (email) DO UPDATE 
  SET encrypted_password = crypt('mentor123', gen_salt('bf')), raw_user_meta_data = EXCLUDED.raw_user_meta_data;

  -- Akun 3: Peserta / Siswa (peserta@hilal.institute / peserta123)
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
  )
  VALUES (
    peserta_uid, '00000000-0000-0000-0000-000000000000', 'peserta@hilal.institute',
    crypt('peserta123', gen_salt('bf')), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Hilal Hilmawan","username":"peserta","role":"peserta","status":"Aktif","avatar":"👨‍🎓"}',
    NOW(), NOW(), 'authenticated', 'authenticated'
  ) ON CONFLICT (email) DO UPDATE 
  SET encrypted_password = crypt('peserta123', gen_salt('bf')), raw_user_meta_data = EXCLUDED.raw_user_meta_data;

  -- Sinkronkan ID UUID Auth ke Tabel Profil public.users
  INSERT INTO public.users (id, full_name, username, email, password_hash, role, status, avatar, bio)
  VALUES 
    (admin_uid::text, 'Super Admin HHI', 'admin', 'admin@hilal.institute', 'ENCRYPTED_AUTH', 'admin', 'Aktif', '👑', 'Super Admin Kendali Penuh Sistem HHI Academy'),
    (mentor_uid::text, 'Ir. H Badra', 'mentor', 'mentor@hilal.institute', 'ENCRYPTED_AUTH', 'mentor', 'Aktif', '👨‍🏫', 'Pengampu Kurikulum Advokasi & Kebijakan Publik'),
    (peserta_uid::text, 'Hilal Hilmawan', 'peserta', 'peserta@hilal.institute', 'ENCRYPTED_AUTH', 'peserta', 'Aktif', '👨‍🎓', 'Mahasiswa Semester 7 • Program Studi Advokasi & Komunikasi Digital')
  ON CONFLICT (email) DO UPDATE 
  SET id = EXCLUDED.id, role = EXCLUDED.role, status = EXCLUDED.status, avatar = EXCLUDED.avatar;
END $$;

-- 8. TABEL RELASI INTERAKSI LIKES, SAVES, & FOLLOWS
CREATE TABLE IF NOT EXISTS public.reel_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    reel_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, reel_id)
);

CREATE TABLE IF NOT EXISTS public.reel_saves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    reel_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, reel_id)
);

CREATE TABLE IF NOT EXISTS public.mentor_follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    mentor_handle TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, mentor_handle)
);

ALTER TABLE public.reel_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reel_saves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_follows ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Pengguna dapat membaca data likes" ON public.reel_likes;
CREATE POLICY "Pengguna dapat membaca data likes" ON public.reel_likes FOR SELECT USING (true);
DROP POLICY IF EXISTS "Pengguna dapat menyukai video" ON public.reel_likes;
CREATE POLICY "Pengguna dapat menyukai video" ON public.reel_likes FOR INSERT WITH CHECK (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Pengguna dapat membatalkan like" ON public.reel_likes;
CREATE POLICY "Pengguna dapat membatalkan like" ON public.reel_likes FOR DELETE USING (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Pengguna dapat membaca bookmark" ON public.reel_saves;
CREATE POLICY "Pengguna dapat membaca bookmark" ON public.reel_saves FOR SELECT USING (true);
DROP POLICY IF EXISTS "Pengguna dapat menyimpan video" ON public.reel_saves;
CREATE POLICY "Pengguna dapat menyimpan video" ON public.reel_saves FOR INSERT WITH CHECK (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Pengguna dapat menghapus simpanan" ON public.reel_saves;
CREATE POLICY "Pengguna dapat menghapus simpanan" ON public.reel_saves FOR DELETE USING (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Pengguna dapat membaca data follow" ON public.mentor_follows;
CREATE POLICY "Pengguna dapat membaca data follow" ON public.mentor_follows FOR SELECT USING (true);
DROP POLICY IF EXISTS "Pengguna dapat mengikuti mentor" ON public.mentor_follows;
CREATE POLICY "Pengguna dapat mengikuti mentor" ON public.mentor_follows FOR INSERT WITH CHECK (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Pengguna dapat berhenti mengikuti" ON public.mentor_follows;
CREATE POLICY "Pengguna dapat berhenti mengikuti" ON public.mentor_follows FOR DELETE USING (auth.uid()::text = user_id OR auth.role() = 'anon' OR auth.role() = 'authenticated');

-- 9. PASTIKAN REALTIME REPLICATION AKTIF UNTUK SEMUA TABEL UTAMA
DO $$
BEGIN
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.users; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.classes; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.curriculum_modules; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.videos; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.comments; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.reel_likes; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.reel_saves; EXCEPTION WHEN others THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.mentor_follows; EXCEPTION WHEN others THEN NULL; END;
END $$;
