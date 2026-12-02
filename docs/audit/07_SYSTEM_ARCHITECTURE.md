# Arsitektur Sistem
~~~~mermaid
flowchart LR
 U[Admin/Mentor/Peserta] --> B[Browser/Android WebView]
 B --> UI[HTML CSS JS]
 UI --> G[AuthGuard frontend]
 UI --> S[CloudService]
 UI --> L[(localStorage/IndexedDB)]
 S --> A[Supabase Auth]
 S --> R[PostgREST]
 S --> T[Realtime]
 S --> C[Cloudinary]
 R --> DB[(PostgreSQL)]
 T --> DB
 Build[build.js] --> W[www]
 W --> V[Vercel static]
 W --> CAP[Capacitor]
~~~~
HTML/JS vanilla berjalan di browser/WebView. Supabase Auth/REST/Realtime dan Cloudinary dipanggil langsung dari browser; backend milik project tidak ditemukan. RLS adalah batas server utama. Cache/data belajar lokal berjalan berdampingan dengan REST. Vercel menyajikan www; Android mengemas www.
Alur: build.js membuat www, menyisipkan target/config; browser memuat halaman/CDN/env; login via CloudService; data lokal/cloud; upload ke Cloudinary; Realtime sebagian untuk nilai/enrollment. Konfigurasi browser bersifat publik, credential private tidak boleh ditaruh di frontend. env.js tracked, .env tidak tracked. Capacitor mengaktifkan cleartext, mixed content dan debugging; Android allowBackup aktif, review release perlu dilakukan.