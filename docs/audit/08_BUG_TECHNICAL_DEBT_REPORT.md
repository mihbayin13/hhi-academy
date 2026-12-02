# Bug dan Technical Debt
Temuan source statis, tidak ada eksploit/runtime test. P0 policy bersyarat.
## P0
- **RLS terbuka bila aktif.** supabase_master_all.sql sekitar 215–254 memberi FOR ALL ke anon/authenticated dengan USING(true)/WITH CHECK(true) pada tabel inti; migration chapter_assessments serupa. Jika aktif, data user/nilai/submission berpotensi CRUD publik. Segera cocokkan pg_policies production dan uji anon di staging.
## P1
- **Local/demo auth fallback:** login.js ensureDefaultUsers; cloudService.js loginUser/getLocalUsers. Client dapat membuat sesi lokal; risiko bergantung target/data. Pastikan nonaktif pada production dan uji tiap role.
- **Frontend guard bukan security boundary:** authGuard.js memakai localStorage dan memanggil verifySessionIntegrity tanpa await. Tegakkan akses di RLS/server dan uji sesi invalid/role silang.
- **Progres peserta lokal:** quiz attempts/pass, presensi dan XP di Peserta/peserta.js/reels_kurikulum.js; submission write API tak ditemukan. Risiko hilang lintas device/manipulasi nilai. Uji reload/perangkat lain dan alur hasil.
- **Target Admin:** fallback build.js CLIENT, protectAdminPage menolak CLIENT; Vercel env belum diperiksa. Verifikasi aman target production.
- **Policy beda antar SQL:** production_rls_auth.sql juga memiliki operasi yang menerima anon; review kumpulan policy aktif, bukan nama file.
## P2
- Pencarian menemukan mojibake di Admin/admin.js, Mentor/mentor.js, kurikulum.js, reels_kurikulum.js, juga authGuard.js/demoData.js/preview.html/SQL. UI teks dapat rusak.
- Seed/fallback/hardcoded metrics dapat disangka data nyata (demoData dan role JS).
- npm run build memakai build.js, menghapus/menghasilkan www dan mengubah salinan Android/config; bukan Vite. app.js/tampilan.js feed paralel membuat entry ownership tidak jelas.
- Beberapa fallback/catch lokal menyamarkan kegagalan cloud. CDN broad/unpinned dan konfigurasi Android cleartext/mixed content/WebView debug/allowBackup perlu review release.
- Responsivitas/accessibility belum dapat dinilai statis.
## P3
package.json tidak menunjukkan test script. PRD.md/R1.md/dokumentasi internal perlu dibandingkan dengan code, database aktif dan hasil tes.