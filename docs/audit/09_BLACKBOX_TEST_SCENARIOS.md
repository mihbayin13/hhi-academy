# Black-box Test Scenarios
Seluruh hasil aktual dan status BELUM DIUJI. Gunakan staging/data sintetis.
| ID | Role/fitur | Skenario/input | Expected | Aktual | Status |
|---|---|---|---|---|---|
| BB01 | Semua/login | Login valid tiap role | Redirect role/target | BELUM DIUJI | BELUM DIUJI |
| BB02 | Login | Password salah | Error, sesi tidak dibuat | BELUM DIUJI | BELUM DIUJI |
| BB03 | Auth | Revoke sesi lalu refresh | Redirect; API menolak | BELUM DIUJI | BELUM DIUJI |
| BB04 | Admin | Sesi peserta/target CLIENT akses Admin | Ditolak UI dan API | BELUM DIUJI | BELUM DIUJI |
| BB05 | Mentor | Tanpa sesi/role peserta | Ditolak sesuai policy | BELUM DIUJI | BELUM DIUJI |
| BB06 | Peserta | Tanpa sesi/role mentor | Policy role konsisten | BELUM DIUJI | BELUM DIUJI |
| BB07 | Admin approval | Daftar, approve/reject mentor | Status tersimpan dan berlaku login | BELUM DIUJI | BELUM DIUJI |
| BB08 | Kelas | CRUD lalu reload/browser lain | Persisten, hak role benar | BELUM DIUJI | BELUM DIUJI |
| BB09 | Materi | Tambah bab/part, urutkan | Urutan/link tersimpan | BELUM DIUJI | BELUM DIUJI |
| BB10 | Upload | Format/ukuran valid dan invalid | Validasi/error benar | BELUM DIUJI | BELUM DIUJI |
| BB11 | Peserta | Katalog/detail kelas | Data sesuai enrollment | BELUM DIUJI | BELUM DIUJI |
| BB12 | Presensi | Tonton <, =, >95%, pause/seek | Ambang tepat, tidak double count | BELUM DIUJI | BELUM DIUJI |
| BB13 | Kuis | Benar/salah, batas KKM, retry | Skor/attempt/pass tepat | BELUM DIUJI | BELUM DIUJI |
| BB14 | Progres | Logout/reload/perangkat kedua | Sesuai kontrak persistensi | BELUM DIUJI | BELUM DIUJI |
| BB15 | Nilai | Mentor simpan skor/feedback | Konsisten cloud/Admin | BELUM DIUJI | BELUM DIUJI |
| BB16 | Diskusi | Kosong, HTML, teks panjang | Validasi/escaping aman | BELUM DIUJI | BELUM DIUJI |
| BB17 | Moderasi | Approve/reject/delete video | Visibilitas/status sesuai | BELUM DIUJI | BELUM DIUJI |
| BB18 | RLS | Request anon pada tabel sensitif | Hanya policy publik berhasil | BELUM DIUJI | BELUM DIUJI |
| BB19 | Resilience | Blokir API saat simpan | Error nyata, tidak klaim sukses | BELUM DIUJI | BELUM DIUJI |
| BB20 | UI | Mobile/tablet/desktop/keyboard | Tidak overflow, usable | BELUM DIUJI | BELUM DIUJI |
| BB21 | Social | Like/save/follow dan reload | Tidak duplikat, sinkron | BELUM DIUJI | BELUM DIUJI |
| BB22 | Realtime | Ubah nilai pada sesi pertama | Sesi berhak menerima update | BELUM DIUJI | BELUM DIUJI |
Catat build/browser, actual, status, dan evidence tersanitasi setelah eksekusi. Tidak ada tes dijalankan audit ini.