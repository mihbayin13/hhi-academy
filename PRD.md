# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 INFORMASI DOKUMEN
- **Nama Produk:** Hilal Hilmawan Institute Learning Platform (HHI Academy)
- **Dokumen:** Product Requirements Document (PRD) - Core System & Super Admin Portal
- **Versi Dokumen:** v3.5.0 (Production-Ready MVP)
- **Status Dokumen:** Approved / Implemented
- **Target Platform:** Responsive Web (Desktop, Tablet, Mobile) & Hybrid Android APK (Capacitor Engine)
- **Tech Stack Utama:** Pure Vanilla JavaScript (ES6+), HTML5 Semantics, Custom CSS3 Design System, Supabase Realtime (PostgreSQL), Cloudinary CDN, GSAP & Lenis Smooth Motion Engine.

---

## 1. EXECUTIVE SUMMARY & PRODUCT VISION

### 1.1 Latar Belakang
**Hilal Hilmawan Institute (HHI)** adalah platform microlearning edukatif yang dirancang untuk mempercepat pemahaman masyarakat, pemuda, dan mahasiswa terkait tata kelola negara, kebijakan publik, etika kepemimpinan, dan advokasi sosial. Berbeda dari LMS konvensional yang kaku dan membosankan, HHI mengadopsi format video vertikal bergaya media sosial (9:16 Microlearning Reels) dipadukan dengan standar kurikulum akademik murni berbasis **Outcome-Based Education (OBE)**.

### 1.2 Tujuan Produk
1. Menyediakan sistem manajemen pembelajaran terpusat yang aman, intuitif, dan responsif tanpa ketergantungan framework berat.
2. Memberikan kontrol penuh dan pengawasan menyeluruh kepada **Super Admin** untuk mengatur pengguna, memvalidasi kualifikasi mentor, mengawasi kurikulum, memoderasi konten video reels, dan menyiarkan notifikasi darurat.
3. Menjamin sinkronisasi data 100% realtime antara Super Admin, Pengajar (Mentor), dan Mahasiswa (Peserta) baik secara lokal (*offline-first fallback*) maupun cloud database (*Supabase & Cloudinary*).
4. Menghadirkan pengalaman pengguna kelas dunia dengan standar modern: *Zero Native Alerts*, *Floating Toast System*, *Custom Confirmation Modals*, serta *Adaptive Drawer Navigation*.

---

## 2. ARSITEKTUR PERAN & MATRIKS HAK AKSES (RBAC)

Sistem menerapkan **Role-Based Access Control (RBAC)** yang ketat dan divalidasi di tingkat *client-side gatekeeper* (`AuthGuard.js`) serta *database level policy*:

```mermaid
flowchart TD
    User([Pengguna Masuk]) --> AuthGuard{Cek Sesi & Role di AuthGuard}
    AuthGuard -- "Role: Admin" --> AdminPortal["Portal Super Admin (admin.html)\nOtoritas Tertinggi Platform"]
    AuthGuard -- "Role: Mentor" --> MentorPortal["Portal Pengajar Mentor (mentor.html)\nKhusus Kelas & Silabus Bimbingan Sendiri"]
    AuthGuard -- "Role: Peserta" --> PesertaPortal["Portal Mahasiswa (peserta.html)\nAkses Pembelajaran, Kuis, & Transkrip OBE"]
    AuthGuard -- "Tidak Ada Sesi" --> LoginPage["Halaman Login (login.html)"]
```

### 2.1 Matriks Perbandingan Wewenang

| Modul / Fitur | Super Admin (`Admin/admin.html`) | Mentor Pengampu (`Mentor/mentor.html`) | Peserta Siswa (`Peserta/peserta.html`) |
| :--- | :---: | :---: | :---: |
| **Manajemen Pengguna** | Full CRUD, Banned, Reset Password | View Only Peserta Bimbingan | View Profil Sendiri |
| **Approval Mentor Baru** | Hak Mutlak (Approve/Reject + Feedback) | Tidak Memiliki Akses | Tidak Memiliki Akses |
| **Pusat Kurikulum Kelas** | Mengelola seluruh kelas semua pengampu | Hanya mengelola kelas bimbingan sendiri | Mengikuti kelas terdaftar |
| **Penetapan Pengampu** | Bebas menetapkan & mengubah pengampu | Terkunci pada diri sendiri (Readonly) | Tidak Memiliki Akses |
| **Bank Soal & Pemahaman** | Master Builder & Pusat Semua Soal | Builder Soal Modul Bimbingan Sendiri | Mengerjakan Evaluasi |
| **Moderasi Video Reels** | Menyetujui / Menolak Video + Catatan | Mengunggah Video & Melihat Status | Menonton Video Approved |
| **Notifikasi Siaran** | Membuat Siaran Global Platform | Menerima Siaran | Menerima Siaran |
| **Integrasi Cloud & Database** | Full Konfigurasi & Reset Cache Master | Sinkronisasi Otomatis | Sinkronisasi Otomatis |

---

## 3. SPESIFIKASI FITUR DETAIL ROLE SUPER ADMIN

### 3.1 Persistent Navigation & App-Shell
- **Sidebar Navigasi Tetap:**
  - Menampilkan Brand Hilal Hilmawan Institute dengan logo motion dinamis.
  - Switcher tema terpusat (Mode Gelap vs Mode Terang) yang sinkron lintas tab.
  - Badge counter dinamis untuk item yang membutuhkan atensi (Approval Mentor tertunda, Notifikasi belum dibaca).
  - Tautan langsung pembuka *Portal Peserta* di tab baru untuk keperluan simulasi live.
- **Responsivitas & Drawer Navigasi ($\le 1024\text{px}$):**
  - Header sticky `#adminMobileTopbar` dengan tombol hamburger.
  - Sidebar meluncur mulus sebagai *Off-Canvas Drawer* dengan overlay backdrop blur (`#sidebarBackdrop`).
  - Auto-close saat navigasi diklik pada layar mobile/tablet.

---

### 3.2 View 1: Dashboard Utama (`#viewDashboard`)
- **Tujuan:** Memberikan *helicopter view* performa platform dalam 1 layar komprehensif.
- **Elemen Utama:**
  - **4 Metrik Utama:** Total Pengguna Terdaftar, Total Kelas Aktif, Butir Soal Pemahaman, dan Video Microlearning.
  - **Monitoring Aktivitas Mahasiswa Terkini:** Tabel log realtime yang menampilkan waktu tonton, penyelesaian kuis, dan interaksi peserta.
  - **Banner Peringatan Tindakan Cepat:** Notifikasi otomatis jika terdapat pendaftar mentor baru yang menunggu verifikasi.
  - **Tombol Pintasan Aksi:** + Buat Kelas Baru, + Buat Soal Evaluasi, Broadcast Notifikasi, dan Kelola Database.

---

### 3.3 View 2: Approval Mentor (`#viewApproval`)
- **Tujuan:** Gerbang verifikasi kualitas pengajar sebelum diberikan hak akses membuat materi kurikulum.
- **Alur Kerja (Workflow):**
  1. Calon mentor mendaftar melalui form registrasi dan berstatus `pending_approval`.
  2. Super Admin menerima notifikasi badge angka di sidebar navigasi.
  3. Super Admin memeriksa detail profil: Nama Lengkap, Gelar, Kontak, CV (PDF preview/download), dan Portofolio.
  4. Super Admin mengambil keputusan:
     - **Setujui (Approve):** Status berubah menjadi `Aktif`, akun dapat login sebagai Mentor, notifikasi ucapan selamat terkirim.
     - **Tolak (Reject):** Modal khusus meminta Admin menulis alasan/masukan penolakan secara jelas. Status berubah menjadi `ditolak`.

---

### 3.4 View 3: Manajemen Pengguna (`#viewUsers`)
- **Tujuan:** Pengendalian master data pengguna institusi secara akurat.
- **Fitur Spesifik:**
  - **Pencarian & Multi-Filter:** Cari nama/email/telepon, filter berdasarkan Role (Admin, Mentor, Peserta), dan Angkatan.
  - **Tabel Master Data:** Menampilkan foto avatar, nama lengkap, kontak domisili, nomor angkatan, badge role, status akun.
  - **Modal Tambah Pengguna Baru:** Admin dapat menambahkan peserta atau mentor secara manual dengan validasi form ketat.
  - **Manajemen Akun:** Fitur suspend akun, aktivasi kembali, edit data personal, dan modal konfirmasi reset password.
  - **Export Data:** Ekspor seluruh data tabel ke format CSV dengan 1 klik.
  - **Paginasi Cerdas:** Pengaturan jumlah baris dinamis (5, 10, 20 data per halaman).

---

### 3.5 View 4: Pusat Kurikulum & Pembelajaran (`#viewKurikulum`)
Merupakan inti (*core engine*) akademis platform yang memisahkan antara **Materi Pembelajaran** dan **Bank Soal Pemahaman**:

#### Sub-View 4A: Katalog Kelas Kurikulum (`#kurikulumViewList`)
- **Statistik Cepat:** Total Kelas, Total Materi Modul, Draft Materi, dan Mentor Pengampu Aktif.
- **Toolbar Kurikulum:** Input pencarian kelas, filter status (*Published, Draft, Arsip*), filter dropdown mentor pengampu, dan sortir data.
- **Kartu & Tabel Kelas:**
  - Menampilkan Kode Kelas unik (contoh: `KLS-9495`, `KLS-ADV-01`).
  - Fitur **1-Click Salin Kode Kelas** langsung ke clipboard.
  - Pengaturan mentor pengampu, total bab, rating, dan jumlah mahasiswa terdaftar.
  - Tombol aksi: Kelola Silabus, Edit Kelas, dan Hapus Kelas permanen.

#### Sub-View 4B: Detail Silabus & Manajemen Kelas (`#kurikulumViewDetail`)
Detail kelas Spotify-style terbagi ke dalam 3 tab:
1. **Tab 1: Silabus Bab & Video Part (`#paneMateriDetailContainer`)**
   - Struktur kurikulum bertingkat: **Kelas $\rightarrow$ Bab Silabus $\rightarrow$ Part Video / Checkpoint**.
   - Pengaturan bab bergembok (*sequential progression lock*).
   - Pengelolaan part video: durasi, thumbnail, tautan kuis pemahaman, dan pratinjau player video.
   - Menu aksi per bab (`⋮`): Edit Bab, Hapus Bab, Duplikasi Bab.
2. **Tab 2: Aktivitas Peserta Kelas (`#paneAktivitasDetailContainer`)**
   - Tabel seluruh mahasiswa yang mendaftar pada kelas terkait.
   - Pemantauan progres pembelajaran aktual (% silabus yang telah diselesaikan).
   - Status keaktifan mahasiswa: *Sangat Aktif* (hijau), *Cukup Aktif* (biru), *Butuh Perhatian* (merah).
   - Fitur "Beri Pengingat / Feedback" langsung kepada siswa.
3. **Tab 3: Penilaian Kelas & Rekap OBE (`#panePenilaianDetailContainer`)**
   - Rekap nilai kuis, checkpoint, dan tugas dari setiap mahasiswa.
   - Fitur koreksi nilai manual oleh Admin/Mentor disertai umpan balik evaluasi.

---

### 3.6 View 5: Dedicated Builder Soal & Pemahaman (`#viewDedicatedBuilderSoal`)
Halaman kanvas terpisah khusus untuk menyusun butir evaluasi berstandar tinggi:
- **Dukungan 4 Tipe Soal:**
  1. **Pilihan Ganda (PG):** 4 opsi jawaban (A, B, C, D), penentuan kunci jawaban, poin bobot, opsi unggah gambar ilustrasi soal, dan pembahasan mendalam.
  2. **Checkpoint Bab:** Soal pemahaman reflektif yang disematkan langsung di tengah materi video untuk memverifikasi atensi penonton.
  3. **Flash Card 3D:** Kartu interaktif dua sisi (*Front & Back*) untuk mengingat definisi istilah atau teori advokasi.
  4. **Tugas Praktik Mandiri:** Penugasan proyek lapangan dengan instruksi tertulis dan pedoman rubrik penilaian.
- **Fitur Pendukung:** Duplikasi butir soal dengan 1 klik, pencarian bank butir soal, filter kategori materi, dan pratinjau live (*split preview*).

---

### 3.7 View 6: Notifikasi & Siaran Platform (`#viewNotifikasi`)
- **Tujuan:** Saluran komunikasi massal maupun terarah dari Admin kepada komunitas pembelajar.
- **Fitur Spesifik:**
  - **Broadcast Engine:** Pembuatan pesan siaran dengan target spesifik (*Semua Pengguna, Seluruh Mentor Saja, Seluruh Peserta Saja*).
  - **Tipe Siaran:** Pengumuman Umum (`info`), Pembaruan Kurikulum (`success`), Peringatan Penting (`warning`), Maintenance Sistem (`danger`).
  - **Distribusi Realtime:** Muncul seketika di badge notifikasi pengguna penerima dan membuka modal dialog peringatan (*In-App Alert*).

---

### 3.8 View 7: Explore & Moderasi Reels Microlearning (`#viewExplore`)
- **Tujuan:** Pengawasan kualitas video edukasi 9:16 vertikal sebelum ditayangkan ke publik.
- **Fitur Spesifik:**
  - **Microlearning Reels Engine:** Pemutar feed video vertikal berbasis scroll/wheel otomatis dengan kontrol play/pause, durasi timeline, dan audio toggle.
  - **Workflow Moderasi:**
    - Tab `Semua Video Publik` (Approved & Live).
    - Tab `Antrean Moderasi` (Video unggahan mentor yang berstatus `pending`).
    - Tab `Ditolak / Perlu Revisi` (Video yang tidak memenuhi pedoman materi).
  - **Modal Keputusan Moderasi:** Menyetujui video atau menolak dengan mencantumkan alasan spesifik agar mentor dapat merevisi unggahannya.

---

### 3.9 View 8: Cloud Service & Database Management (`#viewCloud`)
- **Tujuan:** Pusat transparansi dan pemantauan sinkronisasi multi-storage.
- **Spesifikasi:**
  - Status koneksi realtime ke **Supabase Database** (URL & Anon Key validation).
  - Status koneksi CDN ke **Cloudinary Storage** untuk media video berkapasitas besar.
  - **Reset Cache Master Platform:** Dilindungi modal pengaman ganda (`#modalConfirmResetCache`) yang mewajibkan pengetikan kata konfirmasi `"RESET"` guna mencegah kehilangan data lokal secara tidak sengaja.

---

### 3.10 View 9: Profil Super Admin (`#viewProfil`)
- **Tujuan:** Pengelolaan identitas resmi pemegang otoritas sistem.
- **Fitur Spesifik:**
  - Upload & ganti foto avatar dengan kompresi kanvas otomatis $256 \times 256$ piksel (mencegah beban memori dan kuota *storage*).
  - Ubah nama lengkap, kontak institusi, dan alamat domisili.
  - Keamanan akun: Ganti password dengan verifikasi password lama.
  - Tombol **Keluar / Logout** aman yang membersihkan sesi di `AuthGuard` dan mengembalikan pengguna ke `login.html`.

---

## 4. FORMULASI OUTCOME-BASED EDUCATION (OBE)

HHI Learning mengimplementasikan standar evaluasi **Outcome-Based Education (OBE)** murni. Nilai akhir mahasiswa tidak hanya diukur dari hafalan ujian, melainkan dari keterlibatan nyata (*authentic engagement*):

$$\text{Nilai Akhir OBE} = (0.20 \times \text{Durasi Tonton}) + (0.25 \times \text{Kuis PG}) + (0.25 \times \text{Checkpoint}) + (0.30 \times \text{Tugas Praktik})$$

### 4.1 Tabel Konversi Grade & Ambang Kelulusan

| Rentang Skor Akhir | Huruf Mutu (Grade) | Bobot Nilai | Status Akademik |
| :---: | :---: | :---: | :---: |
| $\mathbf{85.00 - 100.00}$ | **Grade A** | 4.00 | **Lulus dengan Pujian (Sertifikat OBE)** |
| $\mathbf{80.00 - 84.99}$ | **Grade B+** | 3.50 | **Lulus Memuaskan (Sertifikat OBE)** |
| $\mathbf{75.00 - 79.99}$ | **Grade B** | 3.00 | **Lulus Standar Kompetensi** |
| $\mathbf{70.00 - 74.99}$ | **Grade B-** | 2.75 | **Lulus Bersyarat** |
| $\mathbf{60.00 - 69.99}$ | **Grade C** | 2.00 | Belum Memenuhi Ambang Kelulusan |
| $\mathbf{0.00 - 59.99}$ | **Grade D** | 1.00 | Tidak Lulus (Wajib Remedial Silabus) |

> [!IMPORTANT]
> Standar kelulusan minimum sertifikasi HHI adalah **85% (Grade A / B+)** dengan syarat durasi tonton video silabus terverifikasi $\ge 95\%$.

---

## 5. SKEMA DATABASE & PERSISTENSI DATA

Sistem mengadopsi pola *Dual-Storage Hybrid*: data tersimpan di `localStorage` peramban sebagai cache berkecepatan tinggi (*zero-latency UX*), sekaligus disinkronkan secara realtime dengan tabel-tabel **Supabase PostgreSQL**:

```mermaid
erDiagram
    HHI_USERS_DATABASE ||--o{ curriculum_classes : teaches
    curriculum_classes ||--|{ curriculum_chapters : contains
    curriculum_chapters ||--|{ curriculum_parts : contains
    curriculum_parts ||--o| hhi_pemahaman_db : evaluates
    HHI_USERS_DATABASE ||--o{ hhi_videos_db : uploads
    HHI_USERS_DATABASE ||--o{ hhi_student_progress : tracks
```

### 5.1 Kunci Penyimpanan Lokal (Local Storage Keys)
1. `HHI_USERS_DATABASE`: Master data profil seluruh Admin, Mentor, dan Peserta.
2. `hhi_kurikulum_db_v4`: Master kelas, bab bergembok, urutan part materi, dan relasi kuis.
3. `hhi_pemahaman_db_v2`: Bank butir soal PG, checkpoint, flashcard 3D, dan rubrik tugas.
4. `hhi_videos_db_v3`: Pustaka video microlearning 9:16 beserta metadata moderasi.
5. `hhi_notifications_db_v2`: Log riwayat pesan siaran dan status keterbacaan (*read/unread*).
6. `hhi_theme_preference`: Penyimpan tema tampilan pengguna (`dark` vs `light`).

---

## 6. PERSYARATAN NON-FUNGSIONAL (NON-FUNCTIONAL REQUIREMENTS)

### 6.1 Desain & UI/UX Standards
- **Zero Native Browser Popups:** Seluruh interaksi tidak boleh menggunakan `alert()`, `confirm()`, atau `prompt()` bawaan peramban. Wajib menggunakan komponen kustom:
  - Notifikasi Mengambang: `#mentorToast` / `showAdminToast()` (success, warning, error, info).
  - Dialog Konfirmasi: `#modalMentorConfirmAction` / `#modalConfirmAction` dengan tombol aksi tematik (*danger red* / *primary blue*).
- **Motion & Micro-interactions:** Integrasi GSAP ScrollTrigger dan Lenis Smooth Scroll untuk sensasi scroll fluid dan transisi view halus.
- **Responsivitas Perangkat:**
  - Desktop ($\ge 1200\text{px}$): Sidebar persisten lebar $270\text{px}$, grid 2-kolom hingga 4-kolom.
  - Tablet ($769\text{px} - 1024\text{px}$): Sidebar drawer off-canvas, grid menyesuaikan 2-kolom.
  - Mobile Smartphone ($\le 768\text{px}$): Sticky mobile topbar, tombol aksi satu kolom vertikal, tabel scroll horizontal dengan penanda sentuh.

### 6.2 Keamanan & Integritas Data
- Setiap pemanggilan view dilindungi `AuthGuard.protectAdminPage()` dan `AuthGuard.protectMentorPage()`. Pengguna tanpa otorisasi akan otomatis diarahkan kembali ke `login.html`.
- Pencegahan serangan XSS menggunakan fungsi sanitasi string `escapeHtml()` pada setiap injeksi dinamis `innerHTML`.
- Kompresi sisi klien (*Client-side Canvas Compression*) pada unggahan gambar profil guna membatasi payload data di bawah $200\text{KB}$.

---

## 7. ROADMAP PENGEMBANGAN & STATUS IMPLEMENTASI

| Fase | Target Modul & Fitur | Status |
| :---: | :--- | :---: |
| **Fase 1** | Fondasi AuthGuard, Login Terpadu, Persistent Admin Sidebar & Topbar | **Selesai (100%)** |
| **Fase 2** | Manajemen Pengguna CRUD, Approval Mentor, Export CSV, Sistem Notifikasi | **Selesai (100%)** |
| **Fase 3** | Pusat Kurikulum Kelas, Struktur Bab Bergembok, Tab Aktivitas & Penilaian OBE | **Selesai (100%)** |
| **Fase 4** | Dedicated Builder Soal (PG, Checkpoint, Flashcard 3D, Tugas), Live Preview | **Selesai (100%)** |
| **Fase 5** | Explore Microlearning Reels 9:16 Vertikal & Workflow Moderasi Admin | **Selesai (100%)** |
| **Fase 6** | Turunkan Kurikulum ke Mentor dengan Batasan RBAC, Drawer Mobile, 1-Click Salin Kode | **Selesai (100%)** |
| **Fase 7** | Uji Coba Lapangan / MVP Public Beta Testing & Build Hybrid Capacitor APK | **Siap Dijalankan** |

---

*Dokumen PRD ini disusun dan disahkan sebagai acuan tunggal arsitektur perangkat lunak bagi seluruh tim pengembang Hilal Hilmawan Institute.*
