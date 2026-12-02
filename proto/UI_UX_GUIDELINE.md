# UI/UX DESIGN GUIDELINES & DESIGN SYSTEM
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 INFORMASI PANDUAN
- **Nama Produk:** Hilal Hilmawan Institute Learning Platform (HHI Academy)
- **Tipe Dokumen:** UI/UX Design System & Frontend Guidelines
- **Versi:** v3.5.0
- **Status:** Standard Reference
- **Engine Styling:** Custom CSS3 Design Tokens, Tailwind Utility Mapping, GSAP Motion, Lenis Smooth Scroll

---

## 1. FILOSOFI DESAIN & PRINSIP UTAMA

Desain HHI Academy dibangun berlandaskan 4 prinsip utama:

1. **Modern Minimalist & Content-First:** Antarmuka dirancang bersih, lapang, dan bebas dari elemen dekoratif yang mengalihkan perhatian dari materi video dan evaluasi akademik.
2. **Harmonious Dual-Theme:** Mendukung tema terang (*Light Theme*) yang cerah dan nyaman untuk belajar siang hari, serta tema gelap (*Harmonious Dark Mode*) yang seimbang dan tidak menyilaukan mata untuk sesi belajar malam.
3. **Fluid Micro-Interactions:** Setiap interaksi pengguna (hover tombol, kartu membalik, buka modal, transisi halaman) diperkaya dengan animasi halus berbasis GSAP dan kurva bezier elastis (`cubic-bezier(0.34, 1.56, 0.64, 1)`).
4. **Zero Native Alerts:** Larangan mutlak terhadap dialog bawaan browser (`alert`, `confirm`, `prompt`). Seluruh umpan balik sistem wajib menggunakan komponen in-app kustom yang elegan.

---

## 2. SISTEM WARNA & DESIGN TOKENS

### 2.1 Palet Tema Terang (Light Mode - Default)
Diterapkan melalui `:root`, `html[data-theme="light"]`, atau `body[data-theme="light"]`:

| Token CSS | Kode Heksadesimal | Nilai RGB / Alfa | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| `--bg-page` | `#f8fafc` | `rgb(248, 250, 252)` | Latar belakang kanvas halaman utama |
| `--bg-card` | `#ffffff` | `rgb(255, 255, 255)` | Latar kartu konten, modal, container |
| `--bg-sidebar` | `#ffffff` | `rgb(255, 255, 255)` | Latar sidebar navigasi desktop |
| `--text-heading` | `#0f172a` | `rgb(15, 23, 42)` | Judul utama, heading H1-H3, nama profil |
| `--text-main` | `#1e293b` | `rgb(30, 41, 59)` | Teks isi (*body text*), label formulir |
| `--text-muted` | `#64748b` | `rgb(100, 116, 139)` | Subtitle, deskripsi singkat, placeholder |
| `--border-color` | `#f1f5f9` | `rgb(241, 245, 249)` | Garis batas sekat halus, pembatas baris |
| `--border-subtle`| `#e2e8f0` | `rgb(226, 232, 240)` | Garis batas kartu, input outline |
| `--primary` | `#2563eb` | `rgb(37, 99, 235)` | Warna brand utama, tombol aksi primer |
| `--primary-hover`| `#1d4ed8` | `rgb(29, 78, 216)` | State hover pada tombol primer |
| `--primary-soft` | `#eff6ff` | `rgb(239, 246, 255)` | Background pill aktif, badge terpilih |

### 2.2 Palet Tema Gelap (Harmonious Dark Mode)
Diterapkan melalui `html[data-theme="dark"]` atau `body[data-theme="dark"]`:

| Token CSS | Kode Heksadesimal | Penggunaan Utama |
| :--- | :--- | :--- |
| `--bg-page` | `#0b1120` / `#0f172a` | Latar kanvas gelap, kontras lembut |
| `--bg-card` | `#1e293b` | Kartu modul, kontainer dialog |
| `--bg-sidebar` | `#0f172a` | Sidebar navigasi admin/mentor |
| `--text-heading` | `#f8fafc` | Judul teks putih cerah |
| `--text-main` | `#e2e8f0` | Teks tubuh utama di mode malam |
| `--text-muted` | `#94a3b8` | Teks sekunder dan keterangan redup |
| `--border-color` | `#334155` | Garis batas komponen gelap |
| `--border-glass` | `rgba(255, 255, 255, 0.10)` | Efek border kaca tembus pandang |

### 2.3 Warna Aksen Semantik (Status & Feedback)

```
[ Primary Blue ]  #2563eb  (Aksi Utama, Tombol Simpan, Link)
[ Success Green ] #10b981  (Kelulusan Grade A/B, Berhasil Simpan, Status Aktif)
[ Warning Amber ] #f59e0b  (Peringatan, Nilai Bersyarat, Menunggu Verifikasi)
[ Danger Red ]    #ef4444  (Tolak Mentor, Hapus Permanen, Takedown, Error)
[ Purple/Indigo ] #6366f1  (Kategori Khusus, Badge Role Mentor)
```

---

## 3. TIPOGRAFI & SKALA TEKS

### 3.1 Font Family
- **Font Utama:** `'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Karakteristik: Geometris, modern, keterbacaan tinggi pada layar mobile kecil maupun desktop beresolusi tinggi.

### 3.2 Skala Hirarki Tipografi

| Tingkatan | Ukuran (Font Size) | Tebal (Font Weight) | Line Height | Contoh Penerapan |
| :--- | :--- | :--- | :--- | :--- |
| **Display / H1** | $28\text{px} - 32\text{px}$ | 800 (Extra Bold) | 1.2 | Judul Halaman Dashboard, Headline Hero |
| **Heading H2** | $22\text{px} - 24\text{px}$ | 700 (Bold) | 1.3 | Judul Bagian Modul, Nama Kelas Utama |
| **Heading H3** | $18\text{px} - 20\text{px}$ | 700 (Bold) | 1.4 | Judul Kartu Kelas, Judul Modal Dialog |
| **Sub-heading H4**| $15\text{px} - 16\text{px}$ | 600 (Semi Bold) | 1.4 | Judul Bab Silabus, Label Group |
| **Body Regular** | $14\text{px} - 15\text{px}$ | 400 / 500 (Medium) | 1.6 | Teks Paragraf Deskripsi, Isi Soal Evaluasi |
| **Small / Muted** | $12\text{px} - 13\text{px}$ | 400 / 500 | 1.5 | Meta info, durasi tonton, tanggal dibuat |
| **Micro Caption** | $10\text{px} - 11\text{px}$ | 600 (Semi Bold) | 1.4 | Badge counter, label status, pill kategori |

---

## 4. RADIUS, ELEVASI, & SPACING SYSTEM

### 4.1 Corner Radius Tokens
- **`--radius-card`:** `20px` (Kartu kelas, kartu profil, kontainer modul).
- **`--radius-btn`:** `14px` (Tombol primer/sekunder, input text, select).
- **`--radius-pill`:** `9999px` (Badge status, tag kategori, tombol navigasi bulat).
- **`--radius-modal`:** `24px` (Modal pop-up dan drawer).

### 4.2 Shadow Elevation Tokens
- **`--shadow-sm`:** `0 2px 8px rgba(15, 23, 42, 0.04)` (State statis kartu biasa).
- **`--shadow-md`:** `0 4px 20px -2px rgba(15, 23, 42, 0.06)` (Elemen kartu penting, dropdown menu).
- **`--shadow-lg`:** `0 12px 32px -4px rgba(15, 23, 42, 0.08)` (Modal dialog, toast mengambang).
- **`--shadow-hover`:** `0 10px 25px -3px rgba(15, 23, 42, 0.12)` (Efek saat cursor melayang di atas kartu).

---

## 5. TATA LETAK & SISTEM RESPONSIVITAS (LAYOUT SYSTEM)

```mermaid
flowchart LR
    Device[Deteksi Lebar Layar]
    Device -- "Lebar <= 768px" --> MobileView["Mobile Layout:\n- Sticky Mobile Topbar\n- Phone-Frame Simulation\n- Floating Bottom Nav Bar\n- Single Column Stack"]
    Device -- "769px - 1024px" --> TabletView["Tablet Layout:\n- Off-Canvas Drawer Sidebar\n- Hamburger Trigger\n- 2-Column Responsive Grid"]
    Device -- "Lebar >= 1025px" --> DesktopView["Desktop Layout:\n- Persistent Sidebar (270px)\n- Fixed Left Navigation\n- 3-4 Column Grid Layout\n- Split Canvas Dedicated Builder"]
```

### 5.1 Spesifikasi Breakpoints
1. **Mobile Smartphone ($\le 768\text{px}$):**
   - Menggunakan header lengket (`sticky top-0`) dengan backdrop-blur 16px.
   - Menu utama diletakkan di navigasi bawah (*Bottom Navigation Bar*) tinggi $64\text{px}$ dengan penanda ikon aktif.
   - Tabel dikonfigurasi dengan *horizontal scroll* ramah sentuhan atau diubah menjadi bentuk tumpukan kartu (*card stack*).
2. **Tablet & Layar Sedang ($769\text{px} - 1024\text{px}$):**
   - Sidebar navigasi disembunyikan sebagai *Off-Canvas Drawer*.
   - Saat tombol hamburger ditekan, sidebar meluncur dengan latar gelap blur (`#sidebarBackdrop`).
   - Konten ditampilkan dalam grid 2-kolom.
3. **Desktop & Layar Lebar ($\ge 1025\text{px}$):**
   - Sidebar tetap (*persistent*) di sisi kiri selebar $270\text{px}$.
   - Area konten utama memiliki scrollbar tersendiri dengan padding luas ($32\text{px}$).
   - Dedicated Builder menampilkan format *Split Preview* (sebelah kiri formulir editor, sebelah kanan pratinjau real-time).

---

## 6. SPESIFIKASI KOMPONEN UI UTAMA

### 6.1 Komponen Microlearning Reels Player (9:16 Vertikal)
- **Aspek Rasio:** Standar 9:16 vertikal layar penuh smartphone.
- **Elemen Overlay:**
  - *Bottom Info Overlay:* Menampilkan nama kreator (`@mentor.hhi`), judul video dengan font weight 800, dan deskripsi singkat dengan latar kartu semi-transparan ber-blur (`backdrop-filter: blur(14px)`).
  - *Right Side Action Stack:* Kolom ikon vertikal di kanan: Tombol Suka (ikon hati dengan animasi mekar), Tombol Komentar (membuka bottom sheet), Tombol Simpan/Bookmark, dan Tombol Bagikan.
  - *Scrubber Bar:* Garis progres tipis $3\text{px}$ di bagian paling bawah video yang bergerak sinkron dengan playback.
  - *Sound Toggle:* Ikon status suara (*Muted / Unmuted*) yang merespons ketukan cepat di layar.

### 6.2 Sistem Toast Mengambang (Zero Native Alerts)
- **Komponen:** `#mentorToast` / `showAdminToast(pesan, tipe)`
- **Varian:**
  - `success`: Ikon centang hijau emerald, border hijau lembut.
  - `error`: Ikon silang merah rose, penanda kegagalan aksi.
  - `warning`: Ikon segitiga seru oranye amber, penanda konfirmasi.
  - `info`: Ikon informasi biru primer.
- **Perilaku:** Muncul meluncur dari sudut kanan atas (desktop) atau tengah bawah (mobile), bertahan selama $3.5$ detik, kemudian memudar otomatis (*fade out*) dengan kemampuan ditutup manual dengan tombol silang.

### 6.3 Dialog Konfirmasi Kustom (Confirmation Modals)
- Menggantikan fungsi `window.confirm()`.
- Dilengkapi overlay latar gelap dengan efek blur (`backdrop-filter: blur(8px)`).
- **Pengaman Ganda Aksi Kritis:** Khusus untuk aksi berbahaya (seperti Reset Cache Master atau Hapus Kelas Selamanya), sistem mewajibkan pengguna mengetik kata konfirmasi persis (misal `"RESET"`) sebelum tombol eksekusi aktif.

### 6.4 Komponen Kartu Silabus Bab Spotify-Style
- Menampilkan nomor urutan bab, thumbnail poster video, indikator durasi, judul bab, dan badge status kelulusan.
- **State Gembok (Locked):** Jika bab belum dapat diakses, kartu menampilkan overlay gembok abu-abu dengan tooltip "Selesaikan bab sebelumnya terlebih dahulu".
- **Interaksi Hover:** Mengangkat kartu setinggi $-2\text{px}$ dan menampilkan tombol play bulat berwarna biru aksen.

### 6.5 Komponen Flashcard 3D Interaktif
- Terdiri dari dua sisi: Sisi Depan (*Pertanyaan / Konsep*) dan Sisi Belakang (*Definisi / Pembahasan Lengkap*).
- Animasi membalik menggunakan properti CSS3 `transform: rotateY(180deg)` dengan `perspective: 1000px` dan `transform-style: preserve-3d`.
- Tombol navigasi kartu: "Sebelumnya", "Balik Kartu", dan "Berikutnya" dengan counter progres kartu (contoh: `Kartu 3 dari 10`).

---

## 7. ATURAN & STANDAR KODE UI (CODING STANDARDS)

1. **Kelas Utilitas Semantik:** Selalu utamakan variabel warna CSS resmi (`var(--primary)`, `var(--bg-card)`) daripada menulis nilai warna heksadesimal secara hardcoded di dalam file style halaman.
2. **Animasi Performa Tinggi:** Hanya gunakan animasi pada properti GPU-accelerated: `transform` dan `opacity`. Hindari menganimasikan `width`, `height`, `top`, atau `margin` karena memicu reflow berat di mobile WebView.
3. **Sentuhan Ramah Jari (Touch Target):** Seluruh elemen tombol, link navigasi, dan kontrol form pada tampilan mobile wajib memiliki area sentuh minimal $44 \times 44\text{px}$.
4. **Indikator Loading Nyata:** Setiap pemanggilan API asinkron (seperti unggah video ke Cloudinary atau sinkronisasi data Supabase) wajib menampilkan status spinner atau skeleton loader agar pengguna tidak menganggap sistem macet.
