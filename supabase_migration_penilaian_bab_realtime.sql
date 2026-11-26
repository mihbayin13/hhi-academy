-- Penilaian kelas per bab, tersinkron antar admin dan mentor melalui Supabase Realtime.
CREATE TABLE IF NOT EXISTS public.chapter_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id TEXT NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL DEFAULT '',
    chapter_id TEXT NOT NULL,
    chapter_title TEXT NOT NULL DEFAULT '',
    score NUMERIC CHECK (score IS NULL OR (score >= 0 AND score <= 100)),
    feedback TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (class_id, student_name, student_email, chapter_id)
);

ALTER TABLE public.chapter_assessments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Akses Penuh Chapter Assessments" ON public.chapter_assessments;
CREATE POLICY "Akses Penuh Chapter Assessments" ON public.chapter_assessments
    FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.chapter_assessments;
EXCEPTION WHEN duplicate_object THEN
    NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.student_enrollments;
EXCEPTION WHEN duplicate_object THEN
    NULL;
END $$;
