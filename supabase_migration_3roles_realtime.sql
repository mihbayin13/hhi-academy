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

-- 3. BUKA AKSES ROW LEVEL SECURITY (RLS) AGAR WEBSITE DAPAT MEMBACA & MENULIS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Akses Penuh Tabel Users" ON public.users;
CREATE POLICY "Akses Penuh Tabel Users" 
ON public.users FOR ALL TO anon, authenticated 
USING (true) WITH CHECK (true);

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
