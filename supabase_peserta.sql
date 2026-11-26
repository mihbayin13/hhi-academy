-- =================================================================
-- SKEMA SUPABASE KHUSUS FITUR PESERTA (SISWA) - HHI ACADEMY
-- File Khusus: Enrollment Kelas, Submisi Jawaban 4-Pilar & Chat Mentoring
-- Eksekusi di: Supabase Dashboard -> SQL Editor -> Run
-- =================================================================

-- 1. TABEL PENDAFTARAN & REKAP NILAI 4-PILAR PESERTA (STUDENT_ENROLLMENTS)
CREATE TABLE IF NOT EXISTS public.student_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT NOT NULL,
    student_name TEXT NOT NULL,
    student_email TEXT DEFAULT '',
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- 4 Pilar Penilaian Siswa
    video_score NUMERIC DEFAULT 0,       -- Pilar 1: Presensi Tonton Video Reels >= 95% (Bobot 20%)
    quiz_score NUMERIC DEFAULT 0,        -- Pilar 2: Kuis Pilihan Ganda (Bobot 25%)
    checkpoint_score NUMERIC DEFAULT 0,  -- Pilar 3: Checkpoint Pemahaman Esai/Kasus (Bobot 25%)
    tugas_score NUMERIC DEFAULT 0,       -- Pilar 4: Tugas Praktik / Portofolio (Bobot 30%)
    
    final_score NUMERIC DEFAULT 0,       -- Akumulasi Nilai Akhir
    progress_percent INTEGER DEFAULT 0,  -- Persentase Ketuntasan Video Materi
    status TEXT DEFAULT 'Aktif',
    
    UNIQUE (class_id, student_name)
);

-- 2. TABEL LOG SUBMISI / RIWAYAT PENGERJAAN SISWA (STUDENT_SUBMISSIONS)
CREATE TABLE IF NOT EXISTS public.student_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT NOT NULL,
    student_name TEXT NOT NULL,
    item_id TEXT NOT NULL,
    item_type TEXT NOT NULL,             -- 'video_watch', 'kuis', 'checkpoint', 'tugas'
    item_title TEXT DEFAULT '',
    score NUMERIC DEFAULT 0,
    submission_data JSONB DEFAULT '{}'::jsonb, -- Jawaban kuis / refleksi checkpoint / URL tugas
    mentor_feedback TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL FORUM & CHAT MENTORING KELAS (CLASS_DISCUSSIONS)
CREATE TABLE IF NOT EXISTS public.class_discussions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    sender_role TEXT DEFAULT 'siswa',    -- 'siswa' atau 'mentor'
    type TEXT DEFAULT 'biasa',           -- 'tanya' (/tanya), 'jawab' (/jawab), 'biasa'
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =================================================================
-- ROW LEVEL SECURITY (RLS) & KEBIJAKAN AKSES
-- =================================================================
ALTER TABLE public.student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_discussions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Akses Penuh student_enrollments" ON public.student_enrollments;
CREATE POLICY "Akses Penuh student_enrollments" 
ON public.student_enrollments FOR ALL TO anon, authenticated 
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Akses Penuh student_submissions" ON public.student_submissions;
CREATE POLICY "Akses Penuh student_submissions" 
ON public.student_submissions FOR ALL TO anon, authenticated 
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Akses Penuh class_discussions" ON public.class_discussions;
CREATE POLICY "Akses Penuh class_discussions" 
ON public.class_discussions FOR ALL TO anon, authenticated 
USING (true) WITH CHECK (true);

-- =================================================================
-- PUBLIKASI REALTIME SUPABASE UNTUK TABEL PESERTA
-- =================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_enrollments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_submissions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.class_discussions;

-- =================================================================
-- SEED DATA CONTOH PESERTA (HILAL HILMAWAN)
-- =================================================================
INSERT INTO public.student_enrollments (
    class_id, student_name, student_email, 
    video_score, quiz_score, checkpoint_score, tugas_score, 
    final_score, progress_percent, status
)
VALUES (
    'cls_1', 'Hilal Hilmawan', 'hilal@hhiacademy.id',
    100, 85, 90, 88,
    90.15, 67, 'Aktif'
)
ON CONFLICT (class_id, student_name) DO UPDATE 
SET final_score = EXCLUDED.final_score, 
    progress_percent = EXCLUDED.progress_percent;

-- Contoh Log Submisi Peserta
INSERT INTO public.student_submissions (
    class_id, student_name, item_id, item_type, item_title, score, submission_data
)
VALUES 
    ('cls_1', 'Hilal Hilmawan', 'mat_1_v1', 'video_watch', 'Tonton Bab 1 (Part 1)', 100, '{"watchPercent": 100}'::jsonb),
    ('cls_1', 'Hilal Hilmawan', 'quiz_1', 'kuis', 'Kuis Logika Demonstrasi', 85, '{"correct": 4, "total": 5}'::jsonb),
    ('cls_1', 'Hilal Hilmawan', 'cp_1', 'checkpoint', 'Checkpoint Pemahaman Bab 1', 90, '{"essay": "Analisis keterbukaan aspirasi publik dan UU No. 9 Tahun 1998."}'::jsonb)
ON CONFLICT DO NOTHING;

-- Contoh Chat Forum Mentoring
INSERT INTO public.class_discussions (
    class_id, sender_name, sender_role, type, message
)
VALUES 
    ('cls_1', 'Hilal Hilmawan', 'siswa', 'tanya', 'Halo mentor, pada Bab 1 apakah surat pemberitahuan harus diserahkan langsung ke Mabes atau Polda setempat?'),
    ('cls_1', 'Mentor Advokasi', 'mentor', 'jawab', 'Tergantung cakupan aksi ya Hilal. Jika tingkat daerah ke Polres/Polda, jika nasional ke Mabes Polri.')
ON CONFLICT DO NOTHING;
