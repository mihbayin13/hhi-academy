# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 INFORMASI DOKUMEN
- **Nama Produk:** Hilal Hilmawan Institute Learning Platform (HHI Academy)
- **Tipe Dokumen:** Product Requirements Document (PRD)
- **Versi Dokumen:** v3.5.0
- **Status:** Approved / Specification Baseline
- **Target Platform:** Responsive Web (Desktop, Tablet, Mobile) & Hybrid Android APK (Capacitor Engine)
- **Pengembang:** Hilal Hilmawan Institute / STMIK IKMI Cirebon (RPL)

---

## 1. EXECUTIVE SUMMARY & VISI PRODUK

### 1.1 Latar Belakang Masalah
Di era digital, media pembelajaran konvensional (LMS berbasis teks panjang, video kuliah 1-2 jam yang pasif, serta format desktop-oriented) mengalami penurunan *engagement* yang drastis, khususnya di kalangan generasi muda dan mahasiswa. Topik-topik krusial seperti **tata kelola negara, advokasi kebijakan publik, etika kepemimpinan, dan hak asasi sosial** sering kali dipersepsikan sebagai materi yang kaku, teoritis, dan membosankan.

Di sisi lain, media sosial berbasis video pendek vertikal (format 9:16 seperti Reels dan TikTok) telah membuktikan daya jangkau dan retensi perhatian yang luar biasa. Namun, media sosial umum tidak memiliki struktur kurikulum akademik, tidak memiliki mekanisme evaluasi terukur, serta minim validasi mutu materi.

**Hilal Hilmawan Institute (HHI) Learning Platform** hadir untuk menjembatani jurang tersebut. Platform ini mengawinkan daya pikat format **Microlearning Reels 9:16 vertikal** dengan ketatnya standar akademik berbasis **Outcome-Based Education (OBE)**.

### 1.2 Visi & Nilai Unik Produk (Value Proposition)
1. **Bite-Sized Academic Microlearning:** Materi disajikan dalam modul video vertikal ringkas (1-3 menit) yang fokus pada satu capaian kompetensi spesifik (*single learning objective*).
2. **Outcome-Based Education (OBE) Terintegrasi:** Evaluasi mahasiswa tidak hanya bertumpu pada ujian akhir, melainkan pada 4 pilar partisipatif nyata: *Presensi Tonton Video (20%)*, *Kuis Pilihan Ganda (25%)*, *Checkpoint Reflektif (25%)*, dan *Tugas Portofolio Praktik (30%)*.
3. **Multi-Role Collaborative Ecosystem:** Tiga pilar peran (Super Admin, Mentor Pengampu, dan Peserta Siswa) bekerja dalam satu siklus pembelajaran yang terhubung secara realtime.
4. **Fluid, Zero-Distraction User Experience:** Antarmuka responsif modern dengan filosofi *Modern Minimalist*, dukungan penuh *Dual-Theme (Light & Dark)*, transisi halus berbasis GSAP & Lenis, serta eliminasi total *native pop-up alerts*.

---

## 2. TARGET PENGGUNA & USER PERSONA

Sistem HHI Academy melayani 3 segmen pengguna utama:

### 2.1 Persona 1: Mahasiswa / Peserta (Learner)
- **Karakteristik:** Mahasiswa aktif, aktivis muda, profesional pemula berusia 18–28 tahun yang mobile-first.
- **Kebutuhan:**
  - Belajar topik kepemimpinan dan kebijakan secara cepat dan fleksibel di smartphone.
  - Video interaktif tanpa kebosanan format teks kaku.
  - Umpan balik langsung atas pemahaman materi (kuis, flashcard, checkpoint).
  - Transparansi nilai OBE dan sertifikat kompetensi yang terverifikasi.
- **Pain Points:** Terlalu sibuk untuk menonton webinar panjang; LMS konvensional lambat dan membosankan; tidak tahu progres kompetensi diri.

### 2.2 Persona 2: Pengajar / Mentor (Educator & Content Creator)
- **Karakteristik:** Akademisi, praktisi hukum/kebijakan publik, dan mentor advokasi sosial.
- **Kebutuhan:**
  - Mengunggah video pembelajaran microlearning 9:16 ke silabus kelas bimbingannya.
  - Menyusun butir evaluasi (kuis, checkpoint bab, flashcard, instruksi tugas).
  - Memantau keaktifan peserta bimbingan dan memberikan koreksi nilai/feedback secara cepat.
  - Berinteraksi dengan mahasiswa melalui forum diskusi kelas.
- **Pain Points:** Platform LMS yang rumit untuk upload video; sulit melacak siswa yang tertinggal dalam silabus.

### 2.3 Persona 3: Super Admin (Institutional Authority)
- **Karakteristik:** Tim pengelola Hilal Hilmawan Institute yang memegang kendali tata kelola institusi.
- **Kebutuhan:**
  - Memvalidasi dan menyetujui kualifikasi calon mentor baru (*Mentor Approval Gate*).
  - Mengelola master pengguna (Admin, Mentor, Peserta), suspend, dan reset akses.
  - Mengawasi seluruh katalog kurikulum, menetapkan pengampu, dan memoderasi konten reels sebelum rilis publik.
  - Menyiarkan notifikasi pengumuman darurat (Broadcast Alert).
  - Memantau kesehatan sinkronisasi database cloud (Supabase) dan CDN media (Cloudinary).
- **Pain Points:** Konten tidak layak lolos ke publik tanpa moderasi; kesulitan sinkronisasi data multi-pengguna.

---

## 3. RUANG LINGKUP FITUR (FEATURE SCOPE)

### 3.1 Matriks Hak Akses Berbasis Peran (RBAC)

```mermaid
flowchart TD
    User([Pengguna Masuk]) --> AuthGuard{Cek Sesi & Role di AuthGuard}
    AuthGuard -- "Role: Admin" --> AdminPortal["Portal Super Admin (Admin/admin.html)\nOtoritas Tertinggi Platform"]
    AuthGuard -- "Role: Mentor" --> MentorPortal["Portal Pengajar Mentor (Mentor/mentor.html)\nKhusus Kelas & Silabus Bimbingan Sendiri"]
    AuthGuard -- "Role: Peserta" --> PesertaPortal["Portal Mahasiswa (Peserta/peserta.html)\nAkses Belajar, Reels, Kuis & Transkrip OBE"]
    AuthGuard -- "Tidak Ada Sesi" --> LoginPage["Halaman Login (login.html)"]
```

| Modul & Fitur | Super Admin | Mentor Pengampu | Mahasiswa / Peserta |
| :--- | :---: | :---: | :---: |
| **Login & Autentikasi Terpadu** | Ya | Ya | Ya |
| **Pendaftaran Mentor Baru & Upload CV** | Tidak (Penerima) | Ya (Form Registrasi) | Tidak |
| **Approval / Penolakan Calon Mentor** | Mutlak (Full) | Tidak | Tidak |
| **Manajemen Pengguna (CRUD & Suspend)** | Ya (Semua Akun) | Hanya Peserta Bimbingan | Profil Sendiri |
| **Dashboard Metrik & Analitik** | Platform-Wide | Ruang Kelas Sendiri | Progres Pribadi |
| **Manajemen Katalog Kelas & Silabus** | Full (Semua Kelas) | Kelas Bimbingan Sendiri | Mengikuti Kelas Terdaftar |
| **Penguncian Bab Silabus (Sequential Lock)**| Ya | Ya | Dipatuhi Sesuai Progres |
| **Dedicated Question Bank Builder** | Full (Semua Soal) | Soal Kelas Bimbingan | Mengerjakan Evaluasi |
| **Explore Microlearning Reels 9:16** | Moderasi & Review | Upload & Monitoring | Nonton, Like, Save, Diskusi |
| **Moderasi & Takedown Video Reels** | Mutlak (Full) | Tidak | Laporkan Konten |
| **Sistem Penilaian 4-Pilar OBE** | Rekap & Koreksi | Input & Koreksi Bab | Melihat Hasil & Transkrip |
| **Forum Diskusi Mentoring (/tanya, /jawab)**| Moderasi | Menjawab & Diskusi | Bertanya & Berdiskusi |
| **Broadcast Notifikasi Sistem** | Buat & Kirim | Menerima | Menerima |
| **Cloud Storage & Cache Management** | Konfigurasi & Reset | Sinkronisasi Otomatis | Sinkronisasi Otomatis |

---

## 4. FORMULASI OUTCOME-BASED EDUCATION (OBE)

Model evaluasi HHI Academy menerapkan pembobotan proporsional yang mengukur keaktifan holistik peserta:

$$\text{Nilai Akhir OBE} = (0.20 \times \text{Durasi Tonton}) + (0.25 \times \text{Kuis PG}) + (0.25 \times \text{Checkpoint}) + (0.30 \times \text{Tugas Praktik})$$

### 4.1 Rincian 4 Pilar Penilaian
1. **Presensi Durasi Tonton Video ($20\%$):** Dihitung otomatis oleh video engine. Peserta wajib menonton $\ge 95\%$ dari total durasi video bab untuk mendapatkan skor penuh ($100$).
2. **Kuis Pilihan Ganda ($25\%$):** Evaluasi berbasis butir soal objektif dengan sistem koreksi otomatis instan dan pembahasan kunci.
3. **Checkpoint Evaluasi Reflektif ($25\%$):** Pertanyaan esai/refleksi yang disematkan di tengah atau akhir materi untuk menguji daya kritis. Dinilai oleh Mentor.
4. **Tugas Praktik Mandiri / Portofolio ($30\%$):** Penugasan aksi nyata (analisis kasus kebijakan publik, resume advokasi) yang diunggah peserta dan dinilai menggunakan rubrik penilaian.

### 4.2 Standar Konversi Mutu & Kelulusan

| Rentang Skor Akhir | Huruf Mutu | Bobot | Status Akademik & Keterangan |
| :---: | :---: | :---: | :--- |
| **85.00 – 100.00** | **Grade A** | 4.00 | **Lulus dengan Pujian (Berhak Mendapat Sertifikat OBE)** |
| **80.00 – 84.99** | **Grade B+** | 3.50 | **Lulus Sangat Memuaskan (Sertifikat OBE)** |
| **75.00 – 79.99** | **Grade B** | 3.00 | **Lulus Standar Kompetensi Dasar** |
| **70.00 – 74.99** | **Grade B-** | 2.75 | **Lulus Bersyarat (Perlu Pengayaan Mandiri)** |
| **60.00 – 69.99** | **Grade C** | 2.00 | **Belum Memenuhi KKM (Remedial Parsial)** |
| **0.00 – 59.99** | **Grade D** | 1.00 | **Tidak Lulus (Wajib Mengulang Silabus Kelas)** |

---

## 5. PERSYARATAN PENGGUNA (USER REQUIREMENTS)

### 5.1 Kebutuhan Mahasiswa / Peserta
- UR-P01: Pengguna dapat mendaftar akun baru dengan cepat dan langsung login ke portal peserta.
- UR-P02: Pengguna dapat menjelajahi feed video reels 9:16 vertikal dengan navigasi scroll mulus.
- UR-P03: Pengguna dapat menyukai (*like*), menyimpan (*bookmark*), dan mengomentari video reels.
- UR-P04: Pengguna dapat melihat daftar kelas, mendaftar ke kelas pilihan, dan melihat struktur bab silabus.
- UR-P05: Pengguna dapat memutar video materi bab dengan pelacakan durasi tonton otomatis.
- UR-P06: Pengguna dapat mengerjakan evaluasi kuis PG, kartu flashcard 3D, checkpoint pemahaman, dan tugas praktik.
- UR-P07: Pengguna dapat melihat ringkasan nilai OBE, grafik progres silabus, dan status kelulusan kompetensi.
- UR-P08: Pengguna dapat berinteraksi di ruang diskusi kelas dengan menandai pertanyaan (`/tanya`).

### 5.2 Kebutuhan Mentor / Pengajar
- UR-M01: Calon mentor dapat mendaftar dengan mengunggah profil kualifikasi, kontak, dan tautan CV/Portofolio.
- UR-M02: Mentor dapat membuat kelas baru, menyusun bab materi, mengunggah video pembelajaran ke Cloudinary.
- UR-M03: Mentor dapat mengatur gembok urutan bab (*sequential progression lock*).
- UR-M04: Mentor dapat membuat bank soal (Pilihan Ganda, Checkpoint, Flashcard 3D, Tugas) menggunakan Dedicated Builder.
- UR-M05: Mentor dapat memantau progres belajar setiap mahasiswa di kelas bimbingannya secara realtime.
- UR-M06: Mentor dapat memberikan penilaian per bab (*chapter assessment*) beserta catatan umpan balik (*mentoring feedback*).
- UR-M07: Mentor dapat menjawab pertanyaan mahasiswa di forum diskusi kelas (`/jawab`).

### 5.3 Kebutuhan Super Admin
- UR-A01: Admin dapat memverifikasi profil pendaftar mentor, menelaah CV, dan mengambil keputusan (Approve / Reject + Alasan).
- UR-A02: Admin dapat mengelola master akun seluruh pengguna, mengubah role, membekukan akun, atau mereset password.
- UR-A03: Admin dapat meninjau semua kelas kurikulum lintas pengampu dan mengganti pengampu jika diperlukan.
- UR-A04: Admin dapat memoderasi antrean video reels unggahan mentor sebelum ditayangkan ke publik (Approve / Reject).
- UR-A05: Admin dapat membuat siaran pesan massal (*broadcast notification*) bertarget.
- UR-A06: Admin dapat memantau status koneksi Supabase & Cloudinary serta mereset cache lokal secara aman.

---

## 6. BATASAN SISTEM & KRITERIA KESUKSESAN (SUCCESS METRICS)

### 6.1 Batasan Sistem (Constraints)
1. **Browser Architecture:** Mengutamakan Vanilla JavaScript (ES6+) modern tanpa framework runtime berat seperti React/Angular untuk portal utama, menjamin *low bundle size* dan rendering instan di WebView.
2. **Offline-First Hybrid Persistence:** Aplikasi tetap dapat beroperasi menampilkan data ter-cache di `localStorage` saat koneksi jaringan terputus, dan melakukan sinkronisasi otomatis ke cloud saat jaringan aktif.
3. **Responsive Target:** Mendukung desktop browser ($>1024\text{px}$), tablet ($769 - 1024\text{px}$), smartphone mobile ($\le 768\text{px}$), serta pembungkus APK hybrid via Capacitor.
4. **Zero Native Alerts:** Semua interaksi konfirmasi dan notifikasi menggunakan sistem komponen UI khusus (*Toast* dan *Modal* tematik).

### 6.2 Kriteria Kesuksesan (Success Metrics)
- **Engagement Rate:** Rata-rata persentase penyelesaian tonton video silabus di atas $85\%$.
- **Response Time:** Kecepatan perpindahan antar view di bawah $200\text{ms}$ berkat arsitektur SPA Vanilla.
- **Data Integrity:** Nilai OBE mahasiswa tersinkronisasi 100% konsisten antara portal Peserta, Mentor, dan Super Admin.
- **Crash Rate:** $0\%$ unhandled exception pada browser Chromium dan WebView Android v6+.
