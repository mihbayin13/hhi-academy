# DOKUMENTASI PENGEMBANGAN DAN REVISI HILAL LEARNING

**Draft 1 - Penyempurnaan Catatan Pengembangan Aplikasi**

---

## A. Pengembangan Umum dan Fondasi Aplikasi

1. Menambahkan logo resmi **Hilal Hilmawan Institute** pada aplikasi.
2. Mempertahankan tampilan *loading* (*loading screen*) saat aplikasi dibuka, termasuk setelah pengguna berhasil *login*.
3. Melakukan penyesuaian desain dan responsivitas seluruh halaman. Untuk tahap pengembangan saat ini, fokus utama adalah mengubah tampilan aplikasi menjadi website terlebih dahulu. Setelah website selesai dan stabil, pengembangan akan dilanjutkan kembali ke versi aplikasi *mobile*.
4. Mengembangkan *frontend* menggunakan **React.js** dengan **Vite** serta **Bootstrap CSS** untuk membantu pengelolaan komponen dan responsivitas tampilan.
5. Menggunakan tema terang (*light theme*) sebagai tema *default* website.
6. Memperbarui tema visual aplikasi, termasuk ikon, elemen antarmuka, dan komponen lainnya agar terlihat lebih natural, profesional, dan tidak terkesan seperti hasil desain AI secara berlebihan.
7. Menjaga konsistensi desain, navigasi, dan interaksi agar aplikasi mudah digunakan serta tidak terasa rumit atau berantakan.

---

## B. Role Admin

### 1. Pengelolaan Akun dan Hak Akses
1. Memisahkan *role* **Admin** dan **Mentor** agar masing-masing memiliki hak akses dan tanggung jawab yang berbeda.
2. Mengembangkan Role Admin terlebih dahulu sebagai operator utama yang memiliki kendali terhadap pengelolaan seluruh konten, pengguna, dan konfigurasi aplikasi.
3. Menambahkan halaman profil Admin.
4. Memindahkan tombol *Logout* dari bagian atas halaman ke dalam halaman Profil.
5. Memastikan setiap aktivitas pengguna memiliki identitas yang jelas. Contohnya: siapa yang membuat konten, siapa yang memberikan komentar, siapa yang menyukai konten, dan siapa yang melakukan perubahan data.
6. Memastikan setiap identitas pengguna memiliki tautan menuju halaman profil masing-masing.
7. Memperbaiki sistem notifikasi pada halaman *Reels* agar informasi aktivitas, seperti *Like* dan Komentar, terhubung dengan identitas pengguna yang melakukan aktivitas tersebut.

### 2. Pengelolaan Tampilan dan Navigasi Mentor
1. Memisahkan direktori khusus untuk Role Mentor agar struktur kode lebih terorganisasi.
2. Menyediakan direktori dan file khusus untuk HTML, CSS/Tailwind, serta JavaScript pada bagian Mentor selama proses transisi sebelum migrasi *frontend* selesai.
3. Menambahkan navigasi utama pada halaman Mentor dengan menu:
   * Kelas
   * Explore
   * Tombol Tambah (`+`)
   * Search
   * Profil
4. Membatasi akses Mentor terhadap fitur tertentu yang hanya boleh dikelola oleh Admin, seperti:
   * Pengelolaan pengguna
   * Konfigurasi integrasi layanan Cloud
   * Pengaturan tema aplikasi
   * Konfigurasi Supabase dan Cloudinary
5. Memastikan Mentor hanya dapat mengakses fitur sesuai dengan hak akses dan tanggung jawabnya.

### 3. Pengelolaan Reels dan Unggahan Video
1. Memperbaiki responsivitas halaman unggah video, khususnya pada alur unggah, lanjutkan, dan pratinjau video.
2. Menambahkan kontrol pemutaran video berupa *Play*, *Pause*, serta pengaturan durasi (*timeline*) yang dapat dikendalikan secara manual oleh pengguna.
3. Memperbaiki masalah *thumbnail* video yang masih menampilkan status *Unknown Video* atau tampilan kosong. *Thumbnail* harus dibuat atau ditampilkan secara otomatis.
4. Menghapus tulisan `"Ke Cloud"` dan menggantinya dengan istilah `"Mengunggah"` agar lebih sederhana dan mudah dipahami.
5. Memastikan fitur penyimpanan *Draft* dapat berjalan otomatis (*Auto Save*).
6. Memperbaiki tombol *Kembali* agar selalu mengarahkan pengguna ke halaman sebelumnya atau halaman asal sebelum membuka halaman maupun *pop-up*.
7. Memastikan audio video dapat diputar secara normal tanpa mengharuskan pengguna menekan tombol *Mute* terlebih dahulu.
8. Memperbaiki kecepatan pemuatan video agar *thumbnail* dan konten video dapat tampil dengan baik tanpa mengalami jeda yang terlalu lama.

### 4. Pengelolaan Login dan Registrasi
1. Merapikan halaman *Login* agar tampil lebih bersih dan profesional.
2. Menyediakan elemen pendukung pada halaman *Login*, seperti:
   * Akses cepat
   * Pengaturan tema
   * Akses uji coba
   * Teks identitas **Hilal Hilmawan Institute** pada bagian bawah
3. Menyiapkan tampilan *Login* yang dapat digunakan untuk pengembangan aplikasi Mentor dan Peserta pada tahap berikutnya.
4. Mengubah kolom **Angkatan** pada halaman Registrasi agar menggunakan nomor angkatan, bukan tahun kelulusan atau tahun masuk.
5. Memisahkan pilihan registrasi antara **Peserta** dan **Mentor** agar proses pendaftaran sesuai dengan *role* yang dipilih.

### 5. Pengelolaan Pemahaman dan Soal Evaluasi
1. Merapikan halaman **Kelola Pemahaman** karena masih terdapat teks yang bertabrakan dan tata letak pilihan (*selection*) yang kurang teratur.
2. Memperbaiki tata letak formulir pengelolaan pemahaman agar lebih nyaman digunakan.
3. Menggunakan *keyboard* bawaan perangkat pengguna saat mengetik, tanpa membuat tampilan *keyboard* khusus yang terasa kaku.
4. Memperbesar dan menyesuaikan kolom pengisian soal agar dapat mengikuti panjang teks yang dimasukkan.
5. Menambahkan opsi unggah gambar pada soal pilihan ganda.
6. Menambahkan fitur **Duplicate Soal** agar Mentor dapat menggandakan soal yang sudah dibuat tanpa harus mengulang pengisian dari awal.
7. Memastikan fitur tambahan tersebut tersedia pada seluruh bagian pengelolaan pemahaman yang relevan.
8. Untuk sementara, fitur *Checkpoint* pada video tidak perlu diubah. Pertahankan mekanisme atau tampilan aslinya terlebih dahulu.
9. Menghapus penggunaan data nilai *Dummy* pada kelas baru. Jika kelas baru belum memiliki peserta dan belum ada materi atau evaluasi yang dikerjakan, maka tidak boleh muncul data nilai secara otomatis.
10. Menambahkan fitur pemberian nilai otomatis pada soal pilihan ganda agar Peserta dapat mengetahui hasil nilainya setelah menyelesaikan sesi evaluasi.
11. Memastikan kelas yang baru dibuat tidak langsung memiliki daftar peserta sebelum ada pengguna yang benar-benar bergabung.
12. Memperbesar kolom jawaban agar lebih nyaman digunakan saat mengisi evaluasi.
13. Setelah Peserta menyelesaikan evaluasi pada akhir materi, tampilkan hasil jawaban yang telah dikerjakan sebelum melanjutkan ke materi berikutnya.
14. Khusus soal pilihan ganda, hasil nilai dapat langsung ditampilkan setelah sesi evaluasi selesai.

### 6. Pengelolaan Kelas dan Materi
1. Menghilangkan tulisan `"Sumber video dari Library"` pada proses unggah materi menggunakan Cloudinary. Informasi tersebut tidak perlu ditampilkan kepada Mentor.
2. Menghindari penyimpanan video secara duplikat agar penggunaan kapasitas Cloudinary lebih efisien.
3. Memperbaiki pemutaran audio pada materi agar tidak mengharuskan Peserta mengaktifkan suara secara manual setiap kali video diputar.
4. Memperbaiki kontrol video agar tombol *Pause* dapat digunakan dan pengguna dapat menggeser *timeline* untuk mengatur posisi pemutaran video saat pratinjau.
5. Memperbaiki progres pembelajaran agar sesuai dengan durasi video dan posisi pemutaran yang sebenarnya.
6. Memperbaiki tab **Aktivitas Peserta** pada halaman Detail Kelas karena susunan teks masih kurang rapi dan beberapa informasi saling bertabrakan.
7. Menyusun kembali informasi aktivitas Peserta agar lebih mudah dibaca dan tidak membingungkan.
8. Menambahkan menu titik tiga (`⋮`) pada pengelolaan bab yang berisi opsi:
   * Edit Bab
   * Hapus Bab
   * Duplicate Bab
9. Memastikan setiap aksi pengelolaan bab berjalan sesuai fungsinya.
10. Menambahkan fitur *Duplicate Soal* dan unggah gambar pada setiap soal di bagian Kelola Pemahaman.

### 7. Registrasi dan Verifikasi Mentor
1. Memisahkan daftar Mentor dan Peserta agar data pengguna lebih mudah dikelola.
2. Menambahkan kolom berikut pada formulir Registrasi Mentor:
   * Unggah CV
   * Alamat
   * Nomor telepon
   * Angkatan (opsional)
3. Setelah Mentor melakukan registrasi, akun tidak langsung aktif.
4. Akun Mentor harus menunggu persetujuan (*Approval*) dari Admin sebelum dapat digunakan untuk mengakses fitur Mentor.

---

## C. Role Peserta

### 1. Pengelolaan Akun dan Registrasi
1. Menambahkan kolom **Alamat** dan **Nomor Telepon** pada halaman Registrasi Peserta.
2. Menambahkan fitur pengambilan foto profil atau *Avatar* langsung dari perangkat pengguna, termasuk perangkat *mobile*.
3. Memastikan halaman Profil menampilkan informasi pengguna dengan benar, termasuk konten video yang telah diunggah oleh pengguna tersebut.
4. Menambahkan fitur pengelolaan video pada halaman Profil agar pengguna dapat melihat dan mengelola konten yang telah dibuatnya.
5. Menyediakan fitur **CRUD** (*Create, Read, Update, Delete*) untuk mengelola video milik pengguna sendiri.

### 2. Dashboard Peserta
1. Membersihkan tampilan halaman *Dashboard* Peserta dari data kelas cepat, kelas *Dummy*, atau data contoh lainnya.
2. Memastikan pengguna baru mendapatkan tampilan awal yang benar-benar bersih (*Fresh State*).
3. Untuk pengguna baru:
   * Belum memiliki kelas yang diikuti.
   * Nilai awal masih `0`.
   * IPK atau indikator nilai pembelajaran dimulai dari `0`.
   * Tidak menampilkan data aktivitas pembelajaran yang belum pernah dilakukan.
4. Memperbesar dan memperjelas tombol **Gabung Kelas** agar lebih mudah ditemukan dan digunakan.
5. Menghapus informasi atau label `"Akses Terbatas"` yang tidak diperlukan.

### 3. Pengembangan Fitur Reels dan Explore
1. Memperbaiki tampilan *Reels* agar lebih nyaman digunakan.
2. Menambahkan tombol *Play* dan *Pause* pada video.
3. Menambahkan *timeline* atau *progress bar* yang memungkinkan pengguna memajukan dan memundurkan video.
4. Menghilangkan tombol *Mute* yang mengganggu tampilan utama, dengan tetap menyediakan kontrol audio yang mudah digunakan.
5. Memastikan pengguna dapat membuka halaman profil kreator yang membuat konten *Reels*.
6. Memperbaiki sistem komentar dan *Like* pada konten *Reels*:
   * Video lama yang sudah tersedia dapat menggunakan data komentar dan *Like* yang sudah ada atau data contoh yang memang disediakan untuk keperluan demonstrasi.
   * Video baru harus dimulai dengan jumlah *Like* dan Komentar sebesar `0` karena belum memiliki interaksi.
7. Memastikan halaman *Explore* bersifat umum (*Public Explore*), sehingga seluruh *role* yang memiliki akses dapat melihat dan membuat konten video sesuai dengan hak akses masing-masing.
8. Memperbaiki proses pencarian video agar *thumbnail* dapat ditampilkan dengan benar dan tidak mengalami kondisi *loading* yang terlalu lama.
9. Memperbaiki tampilan *thumbnail* pada halaman pencarian agar konten video dapat dikenali sebelum dibuka.

### 4. Sistem Pembelajaran dan Checkpoint
1. Memastikan Peserta wajib menyelesaikan *Checkpoint* sebelum dapat melanjutkan ke bab berikutnya.
2. Peserta harus memenuhi kriteria minimum tontonan video yang telah ditentukan sebelum diperbolehkan mengisi *Checkpoint*.
3. Setelah *Checkpoint* selesai dikerjakan, tampilkan *pop-up* konfirmasi pemahaman materi dengan pertanyaan apakah Peserta sudah memahami materi pada bab tersebut.
4. Menyediakan tiga pilihan jawaban:
   * **Sudah Paham:** Peserta dapat melanjutkan ke bab berikutnya.
   * **Ragu-Ragu:** Peserta diminta memberikan alasan atau menjelaskan bagian yang belum dipahami, kemudian diarahkan untuk mengulang materi.
   * **Tidak Paham:** Peserta diarahkan untuk mengulang seluruh materi pada bab tersebut.
5. Memastikan hasil pengisian *Checkpoint* tersimpan sehingga sistem dapat mengetahui status pemahaman Peserta.
6. Memastikan Peserta tidak dapat melewati tahapan pembelajaran yang diwajibkan.

### 5. Penyelesaian Kelas dan Pengalaman Belajar
1. Menghapus *pop-up* kelulusan kelas yang sebelumnya digunakan.
2. Menggantinya dengan *pop-up* ucapan penutup seperti `"Sampai Jumpa di Pembelajaran Berikutnya"`.
3. Menambahkan kalimat penyemangat atau kutipan motivasi secara acak agar pengalaman belajar terasa lebih menyenangkan dan tidak monoton.
4. Menjaga bahasa yang digunakan tetap natural, ramah, dan tidak terlalu formal.

### 6. Grup Chat dan Komunikasi
1. Memperbaiki tampilan dan pengalaman penggunaan Grup Chat agar terasa seperti aplikasi percakapan pada umumnya.
2. Menghindari tampilan atau respons percakapan yang terlalu kaku dan terkesan dibuat oleh AI.
3. Menggunakan desain percakapan yang sederhana, natural, dan mudah dipahami pengguna.

### 7. Video, Unggahan, dan Progres Pembelajaran
1. Memperbaiki tampilan halaman *Upload* agar responsif dan menyesuaikan dengan ukuran serta format video yang diunggah.
2. Memperbaiki *Progress Bar* pemutaran video karena terkadang belum sesuai dengan durasi video yang sebenarnya.
3. Memastikan progres tontonan diperbarui berdasarkan durasi dan posisi pemutaran video.
4. Memperbaiki kecepatan pemuatan video agar tidak mengalami kondisi berhenti sementara (*Stuck*) sebelum *thumbnail* atau gambar video muncul.
5. Memastikan pemutaran video berjalan dengan baik pada perangkat *desktop* maupun *mobile*.

### 8. Notifikasi
1. Menambahkan halaman khusus **Notifikasi** karena saat ini tombol Notifikasi belum memiliki halaman tujuan.
2. Memastikan notifikasi menampilkan informasi aktivitas yang relevan dan mengarah ke konten atau pengguna terkait.
3. Memastikan setiap notifikasi dapat dibuka dan mengarahkan Peserta ke halaman yang sesuai.

### 9. Nilai dan Laporan Pembelajaran
1. Memperbaiki tampilan dan fungsi tab **Nilai Belajar** agar informasi hasil pembelajaran dapat dibaca dengan lebih jelas.
2. Memperbaiki tampilan **Raport Nilai** agar informasi penilaian tersusun lebih rapi, terstruktur, dan mudah dipahami.
3. Memastikan nilai yang ditampilkan sesuai dengan hasil evaluasi yang benar-benar telah dikerjakan oleh Peserta.
4. Menghindari munculnya nilai *Dummy* atau data penilaian yang tidak berasal dari aktivitas pembelajaran sebenarnya.

---

## D. Prinsip Pengembangan Aplikasi

Seluruh proses pengembangan dan revisi **Hilal Learning** harus mengikuti prinsip berikut:

1. **Sederhana dan mudah digunakan:** Setiap halaman harus memiliki fungsi yang jelas dan tidak membingungkan pengguna.
2. **Desain konsisten:** Seluruh halaman harus memiliki keseragaman warna, tipografi, ikon, navigasi, dan komponen antarmuka.
3. **Responsif:** Website harus dapat digunakan dengan nyaman melalui *desktop*, *tablet*, maupun perangkat *mobile*.
4. **Data akurat:** Hindari penggunaan data *Dummy* yang dapat menimbulkan kesalahan informasi, terutama pada kelas, peserta, nilai, dan aktivitas pembelajaran.
5. **Hak akses terstruktur:** Setiap *role* hanya dapat mengakses fitur sesuai tanggung jawabnya.
6. **Interaksi natural:** Hindari desain dan interaksi yang terlalu kaku atau terkesan dibuat secara otomatis oleh AI.
7. **Mudah dikembangkan:** Struktur kode harus terorganisasi agar penambahan fitur, perbaikan *bug*, dan pengembangan selanjutnya dapat dilakukan tanpa membuat aplikasi menjadi berantakan.

> **Tujuan Utama:** Membangun **Hilal Learning** sebagai platform pembelajaran digital yang profesional, responsif, mudah digunakan, memiliki sistem pengelolaan yang terstruktur, serta memberikan pengalaman belajar yang nyaman bagi Admin, Mentor, dan Peserta.

---

## E. Poin Klarifikasi Sebelum Dokumentasi Final

Beberapa bagian dari catatan asli yang maksudnya perlu dipastikan terlebih dahulu agar *developer* maupun *AI coding agent* tidak salah menerjemahkan kebutuhan:

| No. | Bagian | Hal yang Perlu Dipastikan |
| :--- | :--- | :--- |
| 1 | **Loading** | Apakah yang dimaksud *loading screen* saat membuka aplikasi atau indikator *loading* pada menu? |
| 2 | **Admin - Akses Cepat Login** | Apakah berupa tombol *login* cepat, pilihan akun demo, atau fitur lainnya? |
| 3 | **Admin - Akses Uji Coba** | Apakah Admin menyediakan akun demo untuk mencoba aplikasi? |
| 4 | **Keyboard** | Apakah maksudnya menggunakan *keyboard* bawaan perangkat tanpa *keyboard custom*? |
| 5 | **Komentar Dummy** | Apakah komentar lama memang ingin menggunakan data demonstrasi, atau hanya mempertahankan komentar yang sudah tersimpan? |
| 6 | **IPK Peserta** | Apakah IPK merupakan istilah yang memang digunakan dalam sistem penilaian Hilal Learning? |
| 7 | **Audio Otomatis** | Apakah audio harus otomatis aktif setelah pengguna menekan *Play*? *(Perlu memperhatikan kebijakan autoplay browser).* |

> **Catatan Teknis Penting:** Penggunaan **React + Vite** dan **Bootstrap** merupakan keputusan arsitektur *frontend*, sedangkan pemindahan seluruh halaman ke website merupakan pekerjaan tersendiri yang perlu dijadwalkan secara terpisah agar tidak tercampur.