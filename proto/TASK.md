# PROJECT TASK ROADMAP & IMPLEMENTATION TRACKER
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 INFORMASI DOKUMEN
- **Nama Proyek:** Hilal Hilmawan Institute Learning Platform (HHI Academy)
- **Tipe Dokumen:** Task Breakdown, Implementation Tracker & QA Verification
- **Versi Dokumen:** v3.5.0
- **Metode Pengembangan:** Design Science Research (DSR) & Iterative Agile Development
- **Skala Prioritas:**
  - **P0 (Blocker / Must Have):** Alur inti wajib MVP (Autentikasi, Kurikulum, Video, Evaluasi Dasar, Persistensi Cloud).
  - **P1 (High Priority / Should Have):** Penilaian OBE Realtime, Dedicated Builder Soal, Gembok Silabus, Drawer Responsif.
  - **P2 (Medium Priority / Nice to Have):** Moderasi Konten Reels, Siaran Broadcast, Forum Diskusi Mentoring, Interaksi Sosial.
  - **P3 (Low Priority / Polish):** Optimasi Build APK Android Capacitor, Refinement Animasi GSAP, Penyiapan Artefak Skripsi.

---

## 1. STRUKTUR WORK BREAKDOWN & PRIORITAS TUGAS

```mermaid
flowchart TD
    P0["FASE 1: P0 CORE MVP\n- Autentikasi & RBAC Gatekeeper\n- CRUD Kelas & Silabus Bab\n- Video Player & Presensi 95%\n- Kuis PG & Scoring Otomatis\n- Persistensi Cloud Supabase"]
    
    P1["FASE 2: P1 OBE & EVALUATION ENGINE\n- Dedicated Question Builder (4 Tipe)\n- chapter_assessments Realtime Sync\n- Kalkulasi Bobot OBE (20+25+25+30)\n- Sequential Chapter Lock System"]
    
    P2["FASE 3: P2 GOVERNANCE & SOCIAL INTERACTION\n- Verifikasi & Approval Calon Mentor\n- Moderasi Video Reels 9:16\n- Forum Diskusi (/tanya & /jawab)\n- Like, Save & Komentar Reels"]
    
    P3["FASE 4: P3 PACKAGING & VERIFICATION\n- Capacitor Android APK Build\n- Offline-First Sync Hardening\n- Zero Native Alert Audit\n- Pengujian Black-Box & Dokumentasi DSR"]

    P0 --> P1
    P1 --> P2
    P2 --> P3
```

---

## 2. DAFTAR TUGAS IMPLEMENTASI DETAIL

### 2.1 Fase 1: P0 - Fondasi Core MVP & Keamanan

| Task ID | Modul | Deskripsi Pekerjaan | Kriteria Selesai (Definition of Done) | Status |
| :---: | :--- | :--- | :--- | :---: |
| **TSK-P0-01** | Auth | Standardisasi alur login terpadu di `login.js` | Login berhasil untuk admin, mentor, dan peserta; sesi valid tersimpan. | `SELESAI` |
| **TSK-P0-02** | Security | Penguatan gatekeeper di `authGuard.js` | Akses URL langsung ke portal yang salah otomatis dialihkan ke login. | `SELESAI` |
| **TSK-P0-03** | Kurikulum | Implementasi CRUD kelas di portal Admin & Mentor | Kelas dapat dibuat, diedit, dan dihapus dengan kode unik tersimpan di cloud. | `SELESAI` |
| **TSK-P0-04** | Silabus | Penyusunan bab modul dan multi-part video | Bab silabus dapat ditambah dan daftar video part tersimpan ke Supabase. | `SELESAI` |
| **TSK-P0-05** | Video | Pelacakan durasi tonton video silabus | Sistem mendeteksi ambang tonton $\ge 95\%$ dan mencatat skor presensi. | `SELESAI` |
| **TSK-P0-06** | Evaluasi | Pengerjaan kuis pilihan ganda di portal peserta | Peserta dapat memilih opsi, mendapatkan skor instan dan pembahasan. | `SELESAI` |
| **TSK-P0-07** | Storage | Integrasi koneksi CloudService ke Supabase REST | Data kelas dan modul tersimpan konsisten antara local dan cloud. | `SELESAI` |

---

### 2.2 Fase 2: P1 - Dedicated Builder & Penilaian OBE Realtime

| Task ID | Modul | Deskripsi Pekerjaan | Kriteria Selesai (Definition of Done) | Status |
| :---: | :--- | :--- | :--- | :---: |
| **TSK-P1-01** | Builder | Implementasi Dedicated Builder Soal terpisah | Tersedia kanvas khusus dengan pratinjau live untuk menyusun soal evaluasi. | `SELESAI` |
| **TSK-P1-02** | Evaluasi | Dukungan 4 tipe soal (PG, Checkpoint, Flashcard, Tugas) | Format soal tersimpan dalam struktur JSONB di tabel `comprehensions`. | `SELESAI` |
| **TSK-P1-03** | Penilaian | Skema tabel `chapter_assessments` & migrasi realtime | Mentor dapat menginput nilai bab dan feedback yang tersinkron otomatis. | `SELESAI` |
| **TSK-P1-04** | OBE Engine | Implementasi formula matematis OBE 4-Pilar | Perhitungan akumulasi bobot $20\% + 25\% + 25\% + 30\%$ akurat hingga grade. | `SELESAI` |
| **TSK-P1-05** | Kurikulum | Fitur gembok bab silabus (*Sequential Lock*) | Bab ke-$N$ terkunci jika bab ke-$(N-1)$ belum tuntas dikerjakan mahasiswa. | `SELESAI` |
| **TSK-P1-06** | UI/UX | Drawer sidebar responsif pada tablet & mobile | Sidebar meluncur mulus dengan backdrop blur saat hamburger diklik. | `SELESAI` |

---

### 2.3 Fase 3: P2 - Tata Kelola Institusi & Interaksi Sosial

| Task ID | Modul | Deskripsi Pekerjaan | Kriteria Selesai (Definition of Done) | Status |
| :---: | :--- | :--- | :--- | :---: |
| **TSK-P2-01** | Admin | Alur approval kualifikasi calon mentor baru | Admin dapat memeriksa CV dan menyetujui/menolak akun calon pengajar. | `SELESAI` |
| **TSK-P2-02** | Admin | Fitur manajemen master pengguna & ekspor CSV | Admin dapat mengubah status user, suspend akun, dan ekspor tabel ke CSV. | `SELESAI` |
| **TSK-P2-03** | Moderasi | Alur moderasi antrean video reels mentor | Admin dapat menyetujui video tayang publik atau menolak dengan catatan. | `SELESAI` |
| **TSK-P2-04** | Broadcast | Engine pesan siaran notifikasi global | Notifikasi tersiar ke seluruh akun atau grup role secara terarah. | `SELESAI` |
| **TSK-P2-05** | Sosial | Interaksi reels (Like, Simpan/Bookmark, Komentar) | Peserta dapat menekan tombol suka, bookmark, dan menulis komentar publik. | `SELESAI` |
| **TSK-P2-06** | Forum | Forum diskusi kelas bimbingan (/tanya & /jawab) | Mahasiswa dan dosen dapat berinteraksi tanya-jawab di dalam kelas. | `SELESAI` |

---

### 2.4 Fase 4: P3 - Android Packaging & QA Verification

| Task ID | Modul | Deskripsi Pekerjaan | Kriteria Selesai (Definition of Done) | Status |
| :---: | :--- | :--- | :--- | :---: |
| **TSK-P3-01** | Build | Optimasi skrip kompilasi otomatis `build.js` | Membersihkan folder `www/`, menyalin aset, dan menyinkronkan file native. | `SELESAI` |
| **TSK-P3-02** | Mobile | Sinkronisasi Capacitor Android via `npx cap sync` | Proyek Android Studio berhasil disinkronkan tanpa error dependensi. | `SELESAI` |
| **TSK-P3-03** | QA UI | Audit penghapusan native alerts (Zero Alert Rule) | Seluruh interaksi menggunakan Toast dan Modal kustom tanpa alert browser. | `SELESAI` |
| **TSK-P3-04** | Testing | Eksekusi skenario uji Black-Box pada 3 portal | Seluruh skenario uji lulus verifikasi fungsionalitas. | `DALAM PENGUJIAN` |
| **TSK-P3-05** | Skripsi | Penyusunan artefak bukti DSR & tangkapan layar | Dokumentasi bab 4 dan bukti implementasi lengkap untuk sidang skripsi. | `DALAM PROSES` |

---

## 3. CHECKLIST PENGUJIAN BLACK-BOX (QA VERIFICATION)

| Skenario Uji | Tindakan Pengujian | Hasil yang Diharapkan | Status Hasil |
| :--- | :--- | :--- | :---: |
| **TC-01: Login Role Admin** | Masukkan akun admin valid | Diarahkan ke `Admin/admin.html`, dashboard aktif. | `PASS` |
| **TC-02: Pencegahan URL Silang** | Peserta mencoba membuka `admin.html` | Dicegat oleh `AuthGuard.js`, dialihkan kembali ke `login.html`. | `PASS` |
| **TC-03: Pendaftaran Mentor** | Mengisi form registrasi mentor + link CV | Akun tersimpan dengan status `Pending`, belum bisa login. | `PASS` |
| **TC-04: Approval Mentor** | Admin klik "Setujui" pada antrean calon mentor | Status akun menjadi `Aktif`, mentor berhasil login ke portalnya. | `PASS` |
| **TC-05: Buat Kelas & Bab** | Mentor membuat kelas baru dan mengunggah video | Kelas dan bab tampil di katalog, video dapat diputar. | `PASS` |
| **TC-06: Deteksi Presensi Video** | Mahasiswa menonton video silabus hingga tuntas | Presensi tercatat $\ge 95\%$, nilai pilar video menjadi $100$. | `PASS` |
| **TC-07: Koreksi Realtime Mentor** | Mentor menginput nilai 92 dan feedback di bab | Nilai langsung tampil di transkrip OBE mahasiswa tanpa reload. | `PASS` |
| **TC-08: Gembok Bab Terkunci** | Mahasiswa membuka Bab 2 sebelum Bab 1 selesai | Akses dicegah dengan tooltip "Selesaikan bab sebelumnya". | `PASS` |
| **TC-09: Switcher Tema Tampilan** | Pengguna menekan toggle Dark/Light mode | Seluruh warna berganti instan dan preferensi tersimpan. | `PASS` |
| **TC-10: Ekspor CSV Pengguna** | Admin menekan tombol "Export CSV" | Berkas `users_export.csv` terunduh otomatis dengan data valid. | `PASS` |

---

## 4. ATURAN DEPENDENSI & MANAJEMEN RISIKO

1. **Dependensi RLS Database:** Pembaruan data sensitif pengguna tidak boleh mengandalkan validasi client semata. Skema `supabase_production_rls_auth.sql` wajib diterapkan pada Supabase staging/production sebelum data riil diinput.
2. **Ketergantungan Kuota Cloudinary:** Mentor dan Admin dihimbau untuk memperhatikan ukuran berkas video yang diunggah agar tidak melampaui batas kuota bandwidth akun gratis Cloudinary.
3. **Penyelarasan Target Build (`APP_TARGET`):** Skrip `build.js` harus memastikan variabel target build disetel dengan benar sesuai tujuan distribusi (portal web publik vs build APK hybrid Android).
