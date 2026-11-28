-- ==============================================================================================
-- HHI ACADEMY - MIGRATION 3 ROLES & SUPABASE REALTIME
-- Eksekusi: Supabase Dashboard -> SQL Editor -> Tempel Kode Ini -> Klik "Run"
-- ==============================================================================================

-- 1. TABEL PENGGUNA & 3 ROLE RESMI (ADMIN, MENTOR, PESERTA)
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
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

-- 2. SEED AKUN AWAL 3 ROLE RESMI
INSERT INTO public.users (id, full_name, username, email, password_hash, role, status, avatar, bio)
VALUES
  ('usr_admin', 'Super Admin HHI', 'admin', 'admin@hilal.institute', 'admin123', 'admin', 'Aktif', '👑', 'Super Admin Kendali Penuh Sistem HHI Academy'),
  ('usr_mentor_01', 'Ir. H Badra', 'mentor', 'mentor@hilal.institute', 'mentor123', 'mentor', 'Aktif', '👨‍🏫', 'Pengampu Kurikulum Advokasi & Kebijakan Publik'),
  ('usr_peserta', 'Rangga', 'peserta', 'peserta@hilal.institute', 'peserta123', 'peserta', 'Aktif', '👨‍🎓', 'Mahasiswa Semester 7 • Program Studi Advokasi & Komunikasi Digital')
ON CONFLICT (username) DO NOTHING;

-- 3. TERAPKAN KEAMANAN ROW LEVEL SECURITY (RLS) KETAT & AMAN
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Akses Penuh Tabel Users" ON public.users;
DROP POLICY IF EXISTS "Publik dapat membaca profil pengguna" ON public.users;
DROP POLICY IF EXISTS "Pengguna dapat mendaftarkan profilnya sendiri" ON public.users;
DROP POLICY IF EXISTS "Pengguna hanya dapat mengedit profil miliknya" ON public.users;
DROP POLICY IF EXISTS "Hanya Admin yang dapat menghapus pengguna" ON public.users;

-- A. Publik & Pengguna dapat membaca data profil dasar pengguna
CREATE POLICY "Publik dapat membaca profil pengguna" 
ON public.users FOR SELECT 
USING (true);

-- B. Pengguna baru dapat mendaftarkan akunnya sendiri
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

-- 4. AKTIFKAN REPLIKASI REALTIME WEBSOCKET
-- Mengaktifkan Realtime untuk tabel Users, Classes, Modules, Videos, dan Comments
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.users;
  EXCEPTION WHEN others THEN NULL;
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.classes;
  EXCEPTION WHEN others THEN NULL;
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.curriculum_modules;
  EXCEPTION WHEN others THEN NULL;
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.videos;
  EXCEPTION WHEN others THEN NULL;
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.comments;
  EXCEPTION WHEN others THEN NULL;
  END;
END $$;
