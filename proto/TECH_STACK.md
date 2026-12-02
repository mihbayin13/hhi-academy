# TECH STACK ARCHITECTURE & GOVERNANCE RULES
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 IDENTIFIKASI DOKUMEN
- **Nama Sistem:** Hilal Hilmawan Institute Learning Platform (HHI Academy)
- **Tipe Dokumen:** Technology Stack Architecture, Constraints & Engineering Standards
- **Versi Dokumen:** v3.5.0
- **Pengembang:** STMIK IKMI Cirebon / Hilal Hilmawan Institute

---

## 1. RINGKASAN STACK TEKNOLOGI

Arsitektur teknologi HHI Academy dipilih secara sengaja dengan prinsip **High Performance, Lightweight Footprint, Zero Bloatware, and Native Hybrid Ready**:

```mermaid
flowchart TD
    subgraph Presentation ["Presentation & UI Layer"]
        HTML["HTML5 Semantics"]
        CSS["Custom CSS3 Tokens + Bootstrap 5.3 Grid"]
        Motion["GSAP 3 + Lenis Smooth Scroll"]
    end

    subgraph ClientLogic ["Client Engine & Gatekeeper"]
        VanillaJS["Pure Vanilla JavaScript (ES6+)"]
        AuthG["AuthGuard.js (RBAC Engine)"]
        CS["CloudService.js (Sync Adapter)"]
        LocalStorage[("Browser LocalStorage Cache")]
    end

    subgraph CloudBaaS ["Cloud Services & CDN"]
        SupaDB[("Supabase PostgreSQL 15+")]
        SupaAuth["Supabase GoTrue (Auth)"]
        SupaRT["Supabase Realtime (WebSocket)"]
        Cloudinary["Cloudinary CDN (Video/Image Processing)"]
    end

    subgraph Packaging ["Mobile Distribution & Hosting"]
        Capacitor["Capacitor v6 (Android Engine)"]
        Vercel["Vercel Edge Network (Web Deployment)"]
        BuildScript["Node.js build.js Compiler"]
    end

    Presentation --> ClientLogic
    ClientLogic <--> LocalStorage
    ClientLogic <--> CloudBaaS
    ClientLogic --> Packaging
```

---

## 2. RINCIAN KOMPONEN TEKNOLOGI

### 2.1 Lapisan Frontend (Client-Side)
- **Pure Vanilla JavaScript (ES6+):** Digunakan sebagai bahasa pemrograman utama tanpa ketergantungan framework runtime berat (seperti bundle React/Angular/Vue yang besar). Keputusan ini menjamin waktu inisialisasi instan pada smartphone dengan spesifikasi terbatas dan WebView Android.
- **HTML5 Semantic Standard:** Struktur markup semantik (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`) memastikan aksesibilitas tinggi dan SEO yang optimal.
- **Custom CSS3 Design Tokens + Bootstrap 5.3:** Menyatukan kemudahan sistem grid 12-kolom Bootstrap dengan fleksibilitas variabel CSS kustom (`var(--primary)`, `var(--bg-card)`) untuk transisi tema terang/gelap instan.
- **GSAP 3 (GreenSock Animation Platform) & Lenis Scroll:** Menghadirkan animasi mikro (*micro-interactions*), efek flip 3D pada flashcard, serta *smooth scrolling* tanpa lag di seluruh peramban.

### 2.2 Lapisan Cloud & Backend-as-a-Service (BaaS)
- **Supabase Cloud (PostgreSQL 15+):** Basis data relasional enterprise yang menyediakan integritas data kuat, foreign key cascading, tipe data JSONB fleksibel, serta pengamanan Row-Level Security (RLS).
- **PostgREST Engine:** Menghasilkan RESTful API instan dari skema PostgreSQL tanpa memerlukan kode backend server tambahan.
- **Supabase Realtime:** Engine replikasi berbasis WebSockets yang menyiarkan mutasi database (INSERT, UPDATE, DELETE) ke seluruh client yang terhubung.
- **Cloudinary Media CDN:** Penyedia penyimpanan media khusus untuk video reels 9:16 dan foto profil dengan fitur transcoding otomatis, optimasi format WebM/MP4, dan kompresi adaptif sesuai kecepatan bandwidth client.

### 2.3 Lapisan Mobile & Build Pipeline
- **Capacitor v6:** Framework jembatan hybrid modern yang membungkus aset web statis ke dalam format aplikasi Android APK murni dengan akses native bridge.
- **Custom Node.js `build.js` Pipeline:** Skrip otomatisasi yang membersihkan direktori `www/`, menyalin aset, menyisipkan konfigurasi lingkungan (`env.js`), dan menyinkronkan file ke direktori native `android/`.
- **Vercel Static Edge Hosting:** Jaringan pengiriman konten global untuk mendistribusikan aplikasi web ke pengguna dengan latensi minimal.

---

## 3. ATURAN PENGGUNAAN & BATASAN TEKNIKAL (ENGINEERING CONSTRAINTS)

### 3.1 Aturan 1: Larangan Ketergantungan Framework Berat pada Core Runtime
- **Aturan:** Core portal (`Admin/`, `Mentor/`, `Peserta/`, `login.html`) dilarang keras mengimpor framework berbasis virtual DOM yang memerlukan kompilasi runtime berat (seperti React runtime yang besar) untuk antarmuka intinya.
- **Rasional:** Aplikasi ditargetkan berjalan mulus di perangkat Android berspesifikasi rendah melalui WebView Capacitor tanpa jeda waktu *hydration*.

### 3.2 Aturan 2: Larangan Dialog Bawaan Peramban (Zero Native Popups Rule)
- **Aturan:** Dilarang menggunakan fungsi bawaan `alert()`, `confirm()`, dan `prompt()`.
- **Standar Implementasi:**
  - Umpan balik notifikasi wajib menggunakan fungsi `showAdminToast()` atau `#mentorToast`.
  - Aksi konfirmasi wajib menggunakan modal dialog kustom (`#modalConfirmAction` / `#modalMentorConfirmAction`).

### 3.3 Aturan 3: Sanitasi Input Wajib (Anti-XSS Defense)
- **Aturan:** Setiap data teks dari pengguna yang akan dirender ke dalam properti `innerHTML` wajib disanitasi menggunakan fungsi `escapeHTML()`:
```javascript
function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
```

### 3.4 Aturan 4: Protokol Sinkronisasi Dual-Storage
- **Aturan:** Operasi penulisan data wajib menyimpan salinan di `localStorage` terlebih dahulu agar pengguna tidak merasakan jeda latensi jaringan (*Optimistic UI Update*), lalu dilanjutkan dengan pengiriman asinkron ke Supabase.
- **Penanganan Offline:** Jika request Supabase gagal karena jaringan terputus, data di `localStorage` menjadi pelindung agar data pengguna tidak lenyap seketika.

### 3.5 Aturan 5: Manajemen Kredensial & Lingkungan
- **Aturan:** Hanya kunci `VITE_SUPABASE_ANON_KEY` yang diizinkan berada di sisi client frontend (`env.js`). Kunci `SUPABASE_SERVICE_ROLE_KEY` **dilarang keras** diletakkan di repository atau dibundle ke dalam aplikasi client karena dapat membypass seluruh kebijakan Row-Level Security (RLS).

### 3.6 Aturan 6: Optimasi Media & Kuota Penyimpanan
- **Aturan Foto Profil:** Setiap upload avatar wajib dikompresi di sisi client via kanvas HTML5 maksimal $256 \times 256\text{px}$ dengan target payload $<200\text{KB}$.
- **Aturan Video Reels:** Durasi video microlearning dianjurkan berada dalam rentang $60 - 180\text{ detik}$ dengan resolusi 1080x1920 (9:16) dan bitrate terkompresi maksimal $15\text{MB}$ per berkas.

---

## 4. TABEL DEPENDENSI & MATRIX VERSI

| Paket / Library | Versi | Sumber / Registri | Peruntukan Utama |
| :--- | :---: | :--- | :--- |
| `@capacitor/core` | `^6.0.0` | NPM | Hybrid Mobile Bridge Core |
| `@capacitor/android` | `^6.0.0` | NPM | Modul Native Android Engine |
| `@capacitor/cli` | `^6.0.0` | NPM | CLI Tooling Build & Sync |
| `bootstrap` | `^5.3.9` | NPM / CDN | Sistem Grid Responsif & Utility Layout |
| `@supabase/supabase-js` | `^2.39+` | CDN (JSDelivr) | Supabase Client SDK (REST & Realtime) |
| `gsap` | `^3.12+` | CDN (Cloudflare) | Engine Animasi Interaktif |
| `@studio-freight/lenis` | `^1.0+` | CDN (JSDelivr) | Smooth Scrolling Performance |
| `vite` | `^8.3.8` | NPM (Dev) | Tooling Development Server Lokal |
| `Node.js Engine` | `>= 18.x` | Host Environment | Eksekusi `build.js` & Task Otomasi |
