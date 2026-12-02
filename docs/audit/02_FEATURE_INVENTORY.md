# Inventaris Fitur
Status mengukur implementasi source, bukan hasil uji.
## Admin
| Fitur | Bukti/UI/data | Status |
|---|---|---|
| Dashboard | Admin/admin.html viewDashboard; refreshDashboardStats; seed/localStorage/Realtime | MOCK/DUMMY |
| Approval dan akun | viewApproval/viewUsers; renderApprovalQueue, syncUsersFromSupabase, updateUserInSupabase; public.users | PARTIALLY IMPLEMENTED |
| Kelas/bab/video | viewKurikulum; getKurikulumDB/saveKurikulumDB; CloudService classes/modules | PARTIALLY IMPLEMENTED |
| Bank soal | saveDataPemahaman/saveDedicatedBuilderSoal; lokal | PARTIALLY IMPLEMENTED |
| Penilaian OBE | hitungNilaiDanStatus; chapter_assessments | PARTIALLY IMPLEMENTED |
| Moderasi reels | approveReel/submitTolakVideoReel; videos | PARTIALLY IMPLEMENTED |
| Notif/broadcast/settings | localStorage, sebagian CloudService; service health tidak terbukti | UI ONLY/PARTIAL |
## Mentor
| Fitur | Bukti | Status |
|---|---|---|
| Kelas/silabus/diskusi | renderMentorClasses/openClassDetailSyllabus; classes/modules/class_discussions | PARTIAL |
| CRUD kelas dan builder materi/video | mentor.js; CloudService, Cloudinary | PARTIAL |
| Bank soal/preview | mentor.js builder dan localStorage | PARTIAL |
| Penilaian OBE/feedback | saveLocalChapterAssessment + saveChapterAssessment; chapter_assessments | PARTIAL |
| Monitoring, pengingat, explore, profil/notif | mentor.js UI/handlers, cache/Realtime | PARTIAL |
## Peserta
| Fitur | Bukti | Status |
|---|---|---|
| Beranda/profil/katalog/detail | peserta.js; localStorage/kelas | PARTIAL |
| Video vertikal/autoplay | renderCourseReelsFeed, observer di reels_kurikulum.js | PARTIAL |
| Ringkasan, progres, presensi, XP | updateStudentDetailProgress/recordVideoAttendance; localStorage | PARTIAL |
| Kuis/checkpoint/flashcard | peserta.js/reels_kurikulum.js; attempts/pass lokal | PARTIAL |
| Diskusi/komentar/like/save/follow | CloudService dan cache lokal | PARTIAL |
| Upload/notifikasi/nilai | Cloudinary, cache, sebagian assessment API | PARTIAL |
demoData.js dan beberapa role memiliki seed/fallback; tandai datanya sebelum screenshot. comprehensions dan student_submissions ada di SQL, tetapi CRUD submission/pemahaman cloud tidak ditemukan. Notifikasi push/email dan API server project NOT FOUND. Semua perilaku belum diuji.