# Database dan API
Skema diambil dari SQL repo, tidak dari database aktif; migrasi tidak dijalankan.

| Tabel | Kolom/kunci utama | Relasi source |
|---|---|---|
| users | id TEXT PK; username/email UNIQUE; role/status/password_hash | parent user_follows |
| user_follows | follower_id/followed_id; PK komposit | FK ke users |
| videos | id PK, title, video_url, author, status/category | parent comments |
| comments | id UUID PK, video_id, text | FK videos |
| notifications | id PK, type/text/read | tidak ada user FK pada schema master |
| classes | id PK, code UNIQUE, name/category/instructor | parent modul/enrollment/submission/discussion/assessment |
| curriculum_modules | id PK, class_id, title, description, video_url, videos_json JSONB, linked_quiz_id | class_id FK |
| comprehensions | id PK, type/title/content_json JSONB | link FK ke modul tidak ditulis |
| student_enrollments | id UUID PK, class_id, student_name/email, scores, final_score, progress_percent | class_id FK; unique class/name |
| student_submissions | id UUID PK, class_id, item_type, score, submission_data JSONB, feedback | class_id FK |
| class_discussions | id UUID PK, class_id, sender/message | class_id FK |
| chapter_assessments | id UUID PK, class_id, student/chapter/score/feedback | class FK; unique class/student/email/chapter |
| reel_likes/reel_saves/mentor_follows | id UUID, user/reel/mentor, unique pair | FK tidak terlihat dalam migration |

~~~~mermaid
erDiagram
 USERS ||--o{ USER_FOLLOWS : follows
 CLASSES ||--o{ CURRICULUM_MODULES : contains
 CLASSES ||--o{ STUDENT_ENROLLMENTS : has
 CLASSES ||--o{ STUDENT_SUBMISSIONS : receives
 CLASSES ||--o{ CLASS_DISCUSSIONS : hosts
 CLASSES ||--o{ CHAPTER_ASSESSMENTS : grades
 VIDEOS ||--o{ COMMENTS : has
~~~~
API buatan project tidak ditemukan. cloudService.js memanggil Supabase REST/Auth: classes GET/POST/PATCH/DELETE; modules CRUD/upsert; videos CRUD; comments/discussions GET/POST; chapter_assessments GET/upsert/DELETE; enrollments GET; users/Auth login/register/update; notifications GET; social tables GET/POST/DELETE. Cloudinary POST multipart upload. Tidak ada OpenAPI/controller/validasi request server terpusat. Constraint SQL mencakup FK, unique dan check nilai tertentu.
Progres peserta: attempts/pass, attendance, XP dan sejumlah skor disimpan localStorage; chapter_assessments punya jalur cloud; write student_submissions tidak ditemukan. Migration: master, production_rls_auth, patch_columns, fix_videos_columns, migration_penilaian_bab_realtime. Policy master sekitar 215–254 dan migration assessment memberi akses luas ke anon/authenticated; skema aktif belum diverifikasi.
