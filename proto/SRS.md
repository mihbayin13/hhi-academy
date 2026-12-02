# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 IDENTIFIKASI DOKUMEN
- **Nama Sistem:** Hilal Hilmawan Institute Learning Platform (HHI Academy Core Engine)
- **Dokumen:** Software Requirements Specification (SRS)
- **Standar Format:** IEEE Std 830-1998 / ISO/IEC/IEEE 29148:2018
- **Versi Dokumen:** v3.5.0
- **Status:** Approved Baseline
- **Ruang Lingkup:** Client Application (Admin, Mentor, Peserta), CloudService Integration, Database Storage, Media Processing, dan Hybrid Mobile Packaging.

---

## 1. PENDAHULUAN

### 1.1 Tujuan Dokumen
Dokumen Spesifikasi Kebutuhan Perangkat Lunak (*Software Requirements Specification* - SRS) ini mendefinisikan secara menyeluruh kebutuhan fungsional, kebutuhan non-fungsional, batasan desain, aturan bisnis (*business rules*), serta perilaku interaksi dari sistem **HHI Academy**. Dokumen ini menjadi acuan tunggal bagi tim rekayasa perangkat lunak, penguji mutu (*QA*), perancang antarmuka (*UI/UX designer*), dan tim akademis.

### 1.2 Cakupan Produk
HHI Academy adalah media pembelajaran interaktif berbasis *microlearning* video vertikal (format 9:16) yang memadukan sistem manajemen kurikulum dengan metodologi evaluasi berbasis luaran (*Outcome-Based Education* / OBE). Sistem terdiri dari tiga antarmuka web responsif utama:
1. **Portal Super Admin (`Admin/admin.html`):** Manajemen institusional, verifikasi mentor, katalog kurikulum terpusat, moderasi konten reels, siaran darurat, dan manajemen koneksi database.
2. **Portal Pengajar / Mentor (`Mentor/mentor.html`):** Pengelolaan kelas bimbingan, penyusunan bab dan materi multi-part video, pembuatan butir evaluasi (Dedicated Builder), koreksi penilaian OBE, dan mentoring interaktif.
3. **Portal Mahasiswa / Peserta (`Peserta/peserta.html`):** Eksplorasi video microlearning reels, pendaftaran kelas, pemutaran materi video silabus dengan deteksi durasi tonton, pengerjaan kuis/evaluasi, pemantauan transkrip nilai OBE, dan forum diskusi.

---

## 2. ARSITEKTUR & GAMBARAN UMUM SISTEM

### 2.1 Diagram Blok Arsitektur

```mermaid
flowchart TB
    subgraph ClientLayer ["Client Layer (Responsive Browser & Capacitor Android WebView)"]
        UI_Admin["Portal Super Admin (Admin/admin.html)"]
        UI_Mentor["Portal Pengajar (Mentor/mentor.html)"]
        UI_Peserta["Portal Mahasiswa (Peserta/peserta.html)"]
        UI_Login["Portal Autentikasi (login.html)"]
        UI_Reels["Dedicated Reels Engine (reels_kurikulum.html)"]
    end

    subgraph SecurityLogic ["Client Gatekeeper & State Management"]
        AG["AuthGuard.js (RBAC & Session Validator)"]
        CS["CloudService.js (Unified API & Sync Adapter)"]
        LS[("Browser LocalStorage (Offline-First Cache)")]
    end

    subgraph ExternalCloud ["Cloud Infrastructure & BaaS"]
        direction TB
        SB_Auth["Supabase GoTrue (Authentication API)"]
        SB_REST["Supabase PostgREST (PostgreSQL Database API)"]
        SB_RT["Supabase Realtime (WebSocket Replication Engine)"]
        CDN["Cloudinary Video/Image CDN (Adaptive Media Delivery)"]
    end

    UI_Login --> AG
    UI_Admin --> AG
    UI_Mentor --> AG
    UI_Peserta --> AG
    UI_Reels --> AG

    AG --> CS
    CS <--> LS
    CS <--> SB_Auth
    CS <--> SB_REST
    CS <--> SB_RT
    CS <--> CDN
```

### 2.2 Hubungan Dependensi Komponen
- **`AuthGuard.js`:** Berjalan secara sinkron sebelum DOM sepenuhnya dimanipulasi untuk memverifikasi hak akses pengguna berdasarkan token/data sesi `hhi_session_user`. Jika tidak berwenang, pengguna langsung dialihkan ke `login.html`.
- **`CloudService.js`:** Menyediakan abstraksi *dual-storage*: membaca data dari `localStorage` untuk kecepatan respon instan ($<10\text{ms}$), dan secara asinkron menyinkronkan data dengan Supabase REST / Realtime.
- **`theme.css` & `style.css`:** Mengatur sistem token desain terpadu (*CSS variables*) yang mendukung perpindahan instan antara tema terang (*Modern Minimalist Light*) dan tema gelap (*Harmonious Dark*).

---

## 3. SPESIFIKASI KEBUTUHAN FUNGSIONAL (FUNCTIONAL REQUIREMENTS)

### 3.1 Modul 1: Autentikasi & Manajemen Sesi (FR-AUTH)

| Kode Kebutuhan | Nama Kebutuhan | Deskripsi Fungsional & Kriteria Penerimaan |
| :--- | :--- | :--- |
| **FR-AUTH-01** | Registrasi Akun Peserta | Sistem menyediakan formulir registrasi untuk peserta dengan input: Nama Lengkap, Username unik, Email unik, Password (min 6 karakter), dan Angkatan. |
| **FR-AUTH-02** | Registrasi Akun Calon Mentor | Calon mentor wajib mengisi data tambahan berupa Portofolio/CV (URL Cloudinary atau PDF link), Nomor Telepon/WhatsApp, dan Biografi singkat. Akun langsung diset berstatus `Pending`. |
| **FR-AUTH-03** | Login Terpadu Multi-Role | Sistem memvalidasi kredensial pengguna (email/username + password) terhadap Supabase Auth / tabel `users`. Jika valid, sistem menyimpan sesi di `localStorage` dan mengarahkan pengguna sesuai role. |
| **FR-AUTH-04** | Role Redirection Gatekeeper | Pengguna yang membuka URL portal yang tidak sesuai dengan rolenya (misal peserta membuka `admin.html`) otomatis ditolak dan diarahkan ke portal yang sah oleh `AuthGuard.js`. |
| **FR-AUTH-05** | Logout & Sesi Pembersihan | Saat tombol keluar ditekan, sistem menghapus kunci sesi lokal (`hhi_session_user`), memutuskan koneksi WebSocket Realtime, dan mengarahkan kembali ke `login.html`. |
| **FR-AUTH-06** | Sanitasi Input Anti-XSS | Semua input teks pengguna wajib melewati fungsi sanitasi `escapeHTML()` sebelum disisipkan ke dalam antarmuka melalui properti `innerHTML`. |
| **FR-AUTH-07** | Client-Side Image Compression | Saat pengguna mengunggah foto profil, kanvas browser otomatis meresolusi dan mengompresi gambar ke ukuran maksimal $256 \times 256$ piksel dengan target ukuran file $<200\text{KB}$. |

---

### 3.2 Modul 2: Portal Super Admin (FR-ADM)

| Kode Kebutuhan | Nama Kebutuhan | Deskripsi Fungsional & Kriteria Penerimaan |
| :--- | :--- | :--- |
| **FR-ADM-01** | Dashboard Ringkasan Metrik | Menampilkan 4 kartu ringkasan numerik: Total Pengguna, Total Kelas Aktif, Butir Soal Terdaftar, dan Total Video Reels Publik. |
| **FR-ADM-02** | Log Aktivitas Mahasiswa Realtime | Menampilkan tabel riwayat aktivitas pembelajaran mahasiswa terbaru (nama, aksi yang dilakukan, waktu, dan progres). |
| **FR-ADM-03** | Antrean Approval Calon Mentor | Menampilkan daftar akun calon mentor yang berstatus `Pending`, mencakup pratinjau data diri dan tautan unduh/tinjau berkas CV. |
| **FR-ADM-04** | Aksi Verifikasi Mentor (Approve / Reject) | Admin dapat menyetujui akun (mengubah status ke `Aktif` sehingga mentor dapat login) atau menolak akun dengan menyertakan alasan tertulis dalam modal khusus. |
| **FR-ADM-05** | Master Data Pengguna (CRUD) | Admin dapat mencari pengguna berdasarkan teks bebas, memfilter berdasarkan role (*Admin, Mentor, Peserta*), melihat detail, menambah akun manual, atau mengubah data profil. |
| **FR-ADM-06** | Penonaktifan Akun (Suspend / Banned) | Admin dapat mengubah status pengguna menjadi `Nonaktif` atau membekukan akses tanpa menghapus rekam jejak historis nilainya. |
| **FR-ADM-07** | Ekspor Data Pengguna ke CSV | Admin dapat mengunduh seluruh data pengguna terfilter ke dalam file CSV dengan 1 kali klik. |
| **FR-ADM-08** | Pengawasan Kurikulum Terpusat | Admin dapat melihat seluruh kelas, mengubah mentor pengampu dari sebuah kelas, atau mengarsipkan kelas yang sudah tidak aktif. |
| **FR-ADM-09** | Moderasi Video Reels Microlearning | Admin dapat menyetujui video unggahan mentor yang berstatus `pending` agar tayang ke publik, atau menolaknya dengan catatan evaluasi. |
| **FR-ADM-10** | Siaran Notifikasi Global (Broadcast) | Admin dapat merilis pesan siaran dengan penargetan audiens (*Semua Pengguna, Mentor Saja, Peserta Saja*) dan kategori pesan (*Info, Warning, Danger*). |

---

### 3.3 Modul 3: Portal Mentor Pengampu (FR-MTR)

| Kode Kebutuhan | Nama Kebutuhan | Deskripsi Fungsional & Kriteria Penerimaan |
| :--- | :--- | :--- |
| **FR-MTR-01** | Manajemen Ruang Kelas Bimbingan | Mentor dapat membuat kelas baru, menentukan nama kelas, deskripsi silabus, kategori materi, kode unik kelas, dan thumbnail sampul. |
| **FR-MTR-02** | Pengaturan Silabus & Bab Kelas | Mentor dapat menyusun struktur hierarkis: Kelas $\rightarrow$ Bab Silabus $\rightarrow$ Part Video $\rightarrow$ Evaluasi Pemahaman. |
| **FR-MTR-03** | Unggah Video Materi ke Cloudinary | Mentor dapat memilih file video lokal (.mp4/.webm) untuk diunggah langsung ke Cloudinary melalui preset `hhi_academy_imy` dengan status progres bar unggahan. |
| **FR-MTR-04** | Fitur Gembok Bab (Sequential Lock) | Mentor dapat mengaktifkan atau menonaktifkan gembok pada bab tertentu untuk mewajibkan peserta menuntaskan bab sebelumnya terlebih dahulu. |
| **FR-MTR-05** | Monitoring Progres Belajar Peserta | Mentor dapat melihat daftar seluruh mahasiswa yang terdaftar di kelasnya beserta persentase ketercapaian silabus dan indikator keaktifan. |
| **FR-MTR-06** | Koreksi & Input Penilaian Bab OBE | Mentor dapat mengisi atau memperbarui nilai per bab untuk setiap mahasiswa, disertai catatan umpan balik bimbingan (*mentoring feedback*). |
| **FR-MTR-07** | Sinkronisasi Penilaian Realtime | Setiap perubahan nilai yang disimpan mentor langsung dikirimkan ke tabel `chapter_assessments` dan dipublikasikan via Supabase Realtime ke portal siswa terkait. |
| **FR-MTR-08** | Interaksi Forum Diskusi Kelas | Mentor dapat membaca pertanyaan siswa bertanda khusus (`/tanya`) dan memberikan jawaban resmi bertanda balasan (`/jawab`). |

---

### 3.4 Modul 4: Portal Mahasiswa / Peserta (FR-PST)

| Kode Kebutuhan | Nama Kebutuhan | Deskripsi Fungsional & Kriteria Penerimaan |
| :--- | :--- | :--- |
| **FR-PST-01** | Eksplorasi Feed Reels Microlearning | Peserta dapat menelusuri video pendek 9:16 dengan navigasi scroll vertikal atau tombol swipe di peramban dan mobile. |
| **FR-PST-02** | Kontrol Playback Video Reels | Video memutar otomatis (*autoplay muted*) saat berada di viewport, dengan kontrol tap untuk play/pause, slider timeline, dan toggle suara. |
| **FR-PST-03** | Interaksi Sosial Reels | Peserta dapat menekan tombol suka (*like*), menyimpan video (*bookmark*), dan menambahkan komentar publik pada setiap video. |
| **FR-PST-04** | Katalog & Pendaftaran Kelas | Peserta dapat menjelajahi katalog kelas yang tersedia dan mengklik tombol "Ikuti Kelas" untuk mendaftar (*enroll*). |
| **FR-PST-05** | Pemutar Video Silabus & Tracking Presensi | Saat memutar video bab silabus, sistem mencatat waktu tonton aktual. Jika waktu tonton $\ge 95\%$ durasi, pilar presensi video otomatis dinyatakan tuntas (nilai 100). |
| **FR-PST-06** | Pengerjaan Kuis Pilihan Ganda | Peserta memilih 1 dari 4 opsi jawaban (A, B, C, D). Sistem langsung menghitung skor dan menampilkan pembahasan kunci jawaban yang benar. |
| **FR-PST-07** | Kartu Pemahaman Flashcard 3D | Peserta dapat membalik kartu secara interaktif untuk mempelajari definisi istilah atau teori kunci dengan animasi flip 3D. |
| **FR-PST-08** | Pengumpulan Tugas Portofolio Praktik | Peserta dapat mengunggah file laporan atau memasukkan link Google Drive/dokumen untuk dinilai oleh mentor pengampu. |
| **FR-PST-09** | Kartu Transkrip & Evaluasi OBE | Peserta dapat melihat ringkasan nilai 4 pilar (Video, Kuis, Checkpoint, Tugas), skor akhir kumulatif, serta grade mutu yang diperoleh. |
| **FR-PST-10** | Salin Kode Kelas Cepat (1-Click Copy) | Peserta dapat menyalin kode kelas ke clipboard dengan satu kali klik tombol untuk dibagikan kepada rekan belajar. |

---

### 3.5 Modul 5: Dedicated Question Bank Builder (FR-BLD)

| Kode Kebutuhan | Nama Kebutuhan | Deskripsi Fungsional & Kriteria Penerimaan |
| :--- | :--- | :--- |
| **FR-BLD-01** | Kanvas Khusus Pembuatan Soal | Tersedia halaman khusus di portal Admin dan Mentor untuk merancang butir evaluasi secara terfokus tanpa terdistraksi modul lain. |
| **FR-BLD-02** | Dukungan 4 Tipe Soal Evaluasi | Mendukung pembuatan: (1) Pilihan Ganda dengan 4 opsi dan pembahasan, (2) Checkpoint Reflektif di sela video, (3) Flashcard 3D dua sisi, (4) Tugas Praktik Mandiri. |
| **FR-BLD-03** | Penautan Soal ke Bab Silabus | Butir soal yang disimpan dapat langsung dihubungkan (*linked*) ke modul bab kurikulum tertentu melalui atribut `linked_quiz_id`. |
| **FR-BLD-04** | Pratinjau Interaktif Langsung (Live Preview) | Builder menampilkan panel pratinjau yang merefleksikan tampilan persis seperti apa yang akan dilihat oleh peserta saat mengerjakan soal. |
| **FR-BLD-05** | Duplikasi Butir Soal Cepat | Mentor/Admin dapat menduplikasi butir soal yang sudah ada untuk mempercepat pembuatan variasi soal latihan. |

---

## 4. ATURAN BISNIS SISTEM (BUSINESS RULES)

### 4.1 BR-01: Kontrol Akses Berbasis Peran (RBAC Matrix)
Setiap pengguna wajib memiliki tepat 1 role: `admin`, `mentor`, atau `peserta`.
- Halaman `Admin/admin.html` hanya dapat diakses jika `role === 'admin'`.
- Halaman `Mentor/mentor.html` hanya dapat diakses jika `role === 'mentor'` dan `status === 'Aktif'`.
- Halaman `Peserta/peserta.html` hanya dapat diakses jika `role === 'peserta'` dan `status === 'Aktif'`.
- Pelanggaran akses akan memicu pembersihan sesi mencurigakan dan pengalihan paksa ke `login.html`.

### 4.2 BR-02: Kebijakan Approval Akun Calon Mentor
Akun baru yang mendaftar dengan role `mentor` tidak dapat melakukan login sampai Super Admin menyetujui kualifikasinya (*approval status = 'Aktif'*). Jika ditolak (*status = 'Ditolak'*), calon mentor akan menerima pesan penolakan beserta masukan saat mencoba login.

### 4.3 BR-03: Formula Pembobotan Mutu OBE
Nilai akhir kumulatif peserta dihitung secara matematis dengan formula:

$$\text{Nilai Akhir} = (0.20 \times \text{Skor Video}) + (0.25 \times \text{Skor Kuis}) + (0.25 \times \text{Skor Checkpoint}) + (0.30 \times \text{Skor Tugas})$$

Skor berbobot minimum untuk memperoleh sertifikat kelulusan kompetensi OBE adalah **80.00 (Grade B+)**.

### 4.4 BR-04: Aturan Presensi Nonton Video ($\ge 95\%$)
Peserta dianggap telah menyelesaikan (*completed*) video bab kurikulum jika dan hanya jika durasi tonton akumulatif mencapai minimal $95\%$ dari total durasi video. Pemutaran dengan mempercepat video (*playback rate $> 2x$*) atau memotong langsung ke detik akhir tidak akan memicu status ketuntasan.

### 4.5 BR-05: Mekanisme Gembok Bab Silabus (Sequential Lock)
Jika opsi gembok bab diaktifkan pada Bab ke-$N$, peserta tidak dapat membuka materi, memutar video, atau mengerjakan evaluasi pada Bab ke-$N$ sebelum seluruh komponen kelulusan pada Bab ke-$(N-1)$ tuntas.

### 4.6 BR-06: Moderasi Video Reels & Grace Period Takedown
Video reels yang diunggah oleh mentor harus berstatus `approved` oleh Super Admin sebelum dapat tampil di feed publik peserta. Jika terdapat laporan pelanggaran etika/konten, Admin dapat memberikan status `taken_down` dengan masa tenggang (*grace period*) 24 jam sebelum dihapus permanen dari basis data.

### 4.7 BR-07: Kebijakan Tanpa Notifikasi Bawaan Peramban (Zero Native Popups)
Sistem secara mutlak melarang pemanggilan fungsi `window.alert()`, `window.confirm()`, dan `window.prompt()`. Seluruh notifikasi wajib dirender menggunakan komponen kustom toast mengambang (`showAdminToast()` / `#mentorToast`) dan konfirmasi modal berbasis elemen DOM interaktif.

---

## 5. KEBUTUHAN NON-FUNGSIONAL (NON-FUNCTIONAL REQUIREMENTS)

### 5.1 Performa & Efisiensi Memori (NFR-PERF)
- **Waktu Muat Awal (FCP):** Halaman awal harus dapat merender konten utama dalam waktu kurang dari $1.5$ detik pada koneksi internet standar (4G / 10 Mbps).
- **Latensi Transisi Antar View:** Perpindahan antar tampilan di portal SPA Vanilla JavaScript harus terjadi di bawah $100\text{ms}$.
- **Video Buffer Optimization:** Video reels disajikan melalui Cloudinary dengan format adaptif (WebM/MP4 resolusi H.264/AAC) dengan ukuran file video microlearning dianjurkan di bawah $15\text{MB}$ per modul.

### 5.2 Keamanan & Integritas Data (NFR-SEC)
- **Perlindungan Terhadap XSS:** Seluruh data teks masukan pengguna yang dicetak ke elemen HTML wajib melewati fungsi escape karakter `<, >, &, ", '`.
- **Row Level Security (RLS):** Basis data PostgreSQL pada Supabase dilindungi oleh kebijakan RLS untuk memisahkan wewenang baca/tulis data antar pengguna.
- **Isolasi Token Otentikasi:** Kredensial anon key Supabase hanya memiliki hak akses publik terbatas, dan data otentikasi sesi disimpan aman di penyimpanan lokal peramban.

### 5.3 Keandalan & Offline-First Resilience (NFR-REL)
- **Toleransi Gangguan Jaringan:** Saat jaringan internet tidak tersedia (*offline*), aplikasi tetap dapat membuka data kurikulum dan profil yang tersimpan di `localStorage`.
- **Graceful Error Recovery:** Jika pemanggilan API cloud gagal (*timeout* atau network error), aplikasi menampilkan pesan toast informatif dan menggunakan cache lokal tanpa menyebabkan aplikasi membeku (*freeze*).

### 5.4 Kemudahan Penggunaan & Aksesibilitas (NFR-USA)
- **Responsivitas Multi-Resolusi:** Tata letak antarmuka wajib menyesuaikan secara mulus pada tiga kategori layar:
  - *Mobile Phone:* Lebar $\le 768\text{px}$ (Sticky Topbar, Bottom Navigation, Touch Gesture).
  - *Tablet:* Lebar $769\text{px} - 1024\text{px}$ (Collapsible Drawer Sidebar).
  - *Desktop:* Lebar $\ge 1025\text{px}$ (Fixed Persistent Sidebar lebar $270\text{px}$, Full Grid View).
- **Dukungan Dua Tema (Dual-Theme):** Pengguna dapat berganti tema (*Light* atau *Dark*) kapan saja dengan persistensi otomatis di `localStorage`.

---

## 6. USE CASE & SKENARIO INTERAKSI

```mermaid
usecaseDiagram
    actor Peserta as "Mahasiswa / Peserta"
    actor Mentor as "Mentor Pengampu"
    actor Admin as "Super Admin"

    package "HHI Academy System" {
        usecase UC01 as "Login & Validasi Sesi"
        usecase UC02 as "Eksplorasi Reels 9:16"
        usecase UC03 as "Tonton Silabus & Catat Presensi"
        usecase UC04 as "Kerjakan Evaluasi (Kuis, CP, Tugas)"
        usecase UC05 as "Kelola Kelas & Materi Silabus"
        usecase UC06 as "Buat Soal di Dedicated Builder"
        usecase UC07 as "Input Nilai & Mentoring Feedback"
        usecase UC08 as "Verifikasi & Approval Akun Mentor"
        usecase UC09 as "Kelola Master Pengguna & Role"
        usecase UC10 as "Moderasi Video Reels Publik"
        usecase UC11 as "Kirim Broadcast Notifikasi"
    }

    Peserta --> UC01
    Peserta --> UC02
    Peserta --> UC03
    Peserta --> UC04

    Mentor --> UC01
    Mentor --> UC05
    Mentor --> UC06
    Mentor --> UC07

    Admin --> UC01
    Admin --> UC08
    Admin --> UC09
    Admin --> UC10
    Admin --> UC11
```
