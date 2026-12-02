# API SPECIFICATION & COMMUNICATION PROTOCOL
# HILAL HILMAWAN INSTITUTE (HHI LEARNING PLATFORM)

---

## 📌 IDENTIFIKASI DOKUMEN
- **Nama Sistem:** Hilal Hilmawan Institute Learning Platform (HHI Academy)
- **Tipe Dokumen:** REST API & Realtime WebSocket Specification
- **Versi Dokumen:** v3.5.0
- **Format Pertukaran Data:** JSON (`application/json`) & Multipart Form Data
- **BaaS Provider:** Supabase (PostgREST v11+ / Realtime Engine) & Cloudinary CDN API

---

## 1. ARSITEKTUR KOMUNIKASI FRONTEND - BACKEND

Komunikasi data pada HHI Academy beroperasi melalui perantara **`CloudService.js`** yang mengimplementasikan protokol *Dual-Storage Hybrid*:

```mermaid
sequenceDiagram
    autonumber
    actor User as Pengguna (Browser / WebView)
    participant UI as Halaman Web (Admin / Mentor / Peserta)
    participant CS as CloudService.js Adapter
    participant Cache as LocalStorage Cache
    participant SB as Supabase PostgREST & Auth
    participant RT as Supabase Realtime (WebSocket)
    participant CDN as Cloudinary Media Storage

    User->>UI: Melakukan Aksi (misal: Simpan Nilai Bab)
    UI->>CS: saveChapterAssessment(data)
    CS->>Cache: Simpan salinan lokal (Instant Response)
    CS->>SB: POST /rest/v1/chapter_assessments (Upsert)
    SB-->>CS: 201 Created / 200 OK
    SB->>RT: Publikasikan Perubahan (UPDATE event)
    RT-->>UI: Event Realtime diterima di Portal Siswa
    UI->>User: Notifikasi Toast "Nilai Berhasil Disimpan"
```

---

## 2. STANDAR HEADERS & AUTENTIKASI

Setiap permintaan HTTP menuju Supabase PostgREST wajib menyertakan header berikut:

```http
apikey: <SUPABASE_ANON_KEY>
Authorization: Bearer <SUPABASE_ANON_KEY_ATAU_USER_ACCESS_TOKEN>
Content-Type: application/json
Accept: application/json
Prefer: return=representation
```

Untuk operasi **Upsert** (Insert or Update), sertakan header tambahan:
```http
Prefer: resolution=merge-duplicates, return=representation
```

---

## 3. SPESIFIKASI ENDPOINT LENGKAP

### 3.1 Kelompok 1: Autentikasi & Akun Pengguna

#### Endpoint 1.1: Ambil Data Master Pengguna
- **Method:** `GET`
- **URL:** `/rest/v1/users`
- **Query Parameters:**
  - `select=*`: Memilih seluruh kolom.
  - `role=eq.{role}`: Filter role (`admin`, `mentor`, `peserta`).
  - `status=eq.{status}`: Filter status akun (`Aktif`, `Pending`, `Ditolak`).
  - `order=created_at.desc`: Urutan data terbaru.
- **Response 200 OK:**
```json
[
  {
    "id": "usr_mentor_01",
    "full_name": "Dr. Hilal Hilmawan, S.H., M.H.",
    "username": "hilal_mentor",
    "email": "hilal@hhi.ac.id",
    "role": "mentor",
    "angkatan": "2026",
    "avatar": "👨‍🏫",
    "bio": "Pakar Tata Kelola Negara dan Advokasi Kebijakan Publik.",
    "status": "Aktif",
    "portfolio_url": "https://res.cloudinary.com/.../cv_hilal.pdf",
    "created_at": "2026-11-20T10:00:00Z"
  }
]
```

#### Endpoint 1.2: Perbarui Data / Status Pengguna (Approval/Suspend)
- **Method:** `PATCH`
- **URL:** `/rest/v1/users?id=eq.{user_id}`
- **Request Body:**
```json
{
  "status": "Aktif",
  "updated_at": "2026-12-01T06:00:00Z"
}
```
- **Response 200 OK:** Mengembalikan objek pengguna yang telah diperbarui.

---

### 3.2 Kelompok 2: Manajemen Kurikulum & Kelas

#### Endpoint 2.1: Ambil Katalog Kelas
- **Method:** `GET`
- **URL:** `/rest/v1/classes?select=*&order=created_at.desc`
- **Response 200 OK:**
```json
[
  {
    "id": "cls_1",
    "name": "Tata Kelola Negara & Advokasi Kebijakan",
    "description": "Pelatihan intensif analisis kebijakan publik berbasis data dan advokasi lapangan.",
    "code": "KLS-ADV-01",
    "category": "Hukum & Sosial",
    "instructor_name": "Dr. Hilal Hilmawan, M.H.",
    "thumbnail": "https://res.cloudinary.com/.../thumb_adv.jpg",
    "created_at": "2026-11-21T08:00:00Z"
  }
]
```

#### Endpoint 2.2: Buat Kelas Baru
- **Method:** `POST`
- **URL:** `/rest/v1/classes`
- **Request Body:**
```json
{
  "id": "cls_9495",
  "name": "Etika Kepemimpinan Publik",
  "description": "Studi kasus integritas birokrasi dan advokasi masyarakat sipil.",
  "code": "KLS-9495",
  "category": "Kepemimpinan",
  "instructor_name": "Agus Bahtiar, M.Kom",
  "thumbnail": "https://res.cloudinary.com/.../sample.jpg"
}
```
- **Response 201 Created:** Mengembalikan data kelas baru.

#### Endpoint 2.3: Ambil Bab Silabus Modul
- **Method:** `GET`
- **URL:** `/rest/v1/curriculum_modules?class_id=eq.{class_id}&order=sort_order.asc`
- **Response 200 OK:**
```json
[
  {
    "id": "mat_1",
    "class_id": "cls_1",
    "title": "Bab 1: Logika Demonstrasi & Saluran Advokasi",
    "part": "Part 1",
    "description": "Memahami pemetaan pemangku kepentingan dan saluran formal aspirasi.",
    "video_url": "https://res.cloudinary.com/.../bab1_video.mp4",
    "videos_json": [
      {
        "part": "Part 1",
        "title": "Pengantar Kebijakan",
        "url": "https://res.cloudinary.com/.../part1.mp4",
        "duration": 180
      }
    ],
    "linked_quiz_id": "quiz_adv_01",
    "sort_order": 1
  }
]
```

---

### 3.3 Kelompok 3: Penilaian OBE Realtime & Pendaftaran Siswa

#### Endpoint 3.1: Upsert Nilai Bab & Feedback Mentor
- **Method:** `POST`
- **URL:** `/rest/v1/chapter_assessments`
- **Header:** `Prefer: resolution=merge-duplicates, return=representation`
- **Request Body:**
```json
{
  "class_id": "cls_1",
  "student_name": "Muhammad Hagi",
  "student_email": "hagi@student.hhi.ac.id",
  "chapter_id": "mat_1",
  "chapter_title": "Bab 1: Logika Demonstrasi & Saluran Advokasi",
  "score": 92.5,
  "feedback": "Analisis kasus advokasi sangat tajam dan sistematis. Pertahankan!",
  "updated_at": "2026-12-01T06:30:00Z"
}
```
- **Response 201 Created / 200 OK:** Data rekap bab tersimpan dan otomatis memicu event WebSocket Realtime.

#### Endpoint 3.2: Ambil Rekap Skor 4-Pilar Siswa
- **Method:** `GET`
- **URL:** `/rest/v1/student_enrollments?class_id=eq.{class_id}&order=student_name.asc`
- **Response 200 OK:**
```json
[
  {
    "id": "b9a52814-7221-4f9e-a81d-e59c1c4f51e1",
    "class_id": "cls_1",
    "student_name": "Muhammad Hagi",
    "student_email": "hagi@student.hhi.ac.id",
    "video_score": 100,
    "quiz_score": 90,
    "checkpoint_score": 92,
    "tugas_score": 95,
    "final_score": 94.0,
    "progress_percent": 100,
    "status": "Kompeten"
  }
]
```

---

### 3.4 Kelompok 4: Pustaka Video Microlearning Reels & Interaksi

#### Endpoint 4.1: Ambil Feed Video Reels Publik
- **Method:** `GET`
- **URL:** `/rest/v1/videos?status=eq.approved&order=created_at.desc`
- **Response 200 OK:**
```json
[
  {
    "id": "vid_101",
    "title": "3 Trik Membedah RUU Secara Cepat #Advokasi",
    "description": "Tips membaca naskah akademik undang-undang bagi pemula.",
    "video_url": "https://res.cloudinary.com/.../reels_101.mp4",
    "author": "@hilal_mentor",
    "author_role": "mentor",
    "likes": 482,
    "views": 2450,
    "status": "approved",
    "created_at": "2026-11-28T14:20:00Z"
  }
]
```

#### Endpoint 4.2: Moderasi Video (Super Admin Action)
- **Method:** `PATCH`
- **URL:** `/rest/v1/videos?id=eq.{video_id}`
- **Request Body (Contoh Takedown):**
```json
{
  "status": "taken_down",
  "takedown_expires_at": 1796123456789
}
```

#### Endpoint 4.3: Kirim Komentar Video
- **Method:** `POST`
- **URL:** `/rest/v1/comments`
- **Request Body:**
```json
{
  "video_id": "vid_101",
  "user_name": "Muhammad Hagi",
  "user_avatar": "👨‍🎓",
  "comment_text": "Sangat mencerahkan, terima kasih ilmunya Dok!"
}
```

---

### 3.5 Kelompok 5: Media Upload Langsung ke Cloudinary CDN

Untuk menjaga efisiensi dan keamanan, pengunggahan media video dan gambar dilakukan langsung dari browser ke Cloudinary tanpa membebani server database.

- **Method:** `POST`
- **URL:** `https://api.cloudinary.com/v1_1/{cloud_name}/{resource_type}/upload`
  - `{cloud_name}`: `f8yfccb6`
  - `{resource_type}`: `'video'` atau `'image'`
- **Payload (Multipart Form Data):**
  - `file`: Objek file lokal (Video `.mp4` atau Gambar `.png`/`.jpg`).
  - `upload_preset`: `hhi_academy_imy`
  - `folder`: `'hhi_academy_media'`
- **Response 200 OK:**
```json
{
  "public_id": "hhi_academy_media/vid_984128",
  "version": 1733038800,
  "format": "mp4",
  "resource_type": "video",
  "created_at": "2026-12-01T06:20:00Z",
  "bytes": 8492011,
  "secure_url": "https://res.cloudinary.com/f8yfccb6/video/upload/v1733038800/hhi_academy_media/vid_984128.mp4",
  "duration": 142.5
}
```

---

### 3.6 Kelompok 6: Komunikasi Realtime (WebSocket Channels)

HHI Academy memanfaatkan channel WebSocket Supabase (`supabase_realtime`) untuk mendengarkan mutasi data secara langsung:

```javascript
// Contoh Registrasi Listener Realtime Penilaian Bab di CloudService.js
const client = getSupabaseClient();
const channel = client.channel('public:chapter_assessments')
  .on(
    'postgres_changes',
    { event: '*', schema: 'public', table: 'chapter_assessments' },
    (payload) => {
      console.log('Penilaian Diperbarui Realtime:', payload);
      // Pemicu pembaruan antarmuka tabel nilai tanpa me-refresh halaman
      if (typeof window.refreshOBEAssessmentUI === 'function') {
        window.refreshOBEAssessmentUI(payload.new);
      }
    }
  )
  .subscribe();
```

---

## 4. KODE STATUS HTTP & PENANGANAN KESALAHAN

| Kode HTTP | Status Standar | Keterangan & Tindakan Client |
| :---: | :--- | :--- |
| **200** | `OK` | Permintaan berhasil diproses dan mengembalikan data yang diminta. |
| **201** | `Created` | Entitas baru berhasil dibuat di database. |
| **204** | `No Content` | Operasi sukses (misal: DELETE), tidak ada konten kembali. |
| **400** | `Bad Request` | Format parameter atau request body tidak valid. Sistem menampilkan toast error. |
| **401** | `Unauthorized` | Token sesi tidak valid atau kedaluwarsa. `AuthGuard` mengarahkan ke `login.html`. |
| **403** | `Forbidden` | Role pengguna tidak memiliki hak atas resource terkait (dicegah oleh RLS). |
| **404** | `Not Found` | Data kelas, materi, atau video yang dicari tidak ditemukan. |
| **409** | `Conflict` | Pelanggaran constraint unik (contoh: email atau username sudah dipakai). |
| **500** | `Internal Server Error`| Gangguan pada penyedia cloud. Sistem beralih ke cache lokal (*Offline Fallback*). |
