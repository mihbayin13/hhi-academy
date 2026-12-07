/**
 * HHI ACADEMY - CLOUD SERVICE v3.0 (SUPABASE REALTIME & CLOUDINARY CDN)
 * Terhubung Penuh:
 * - Supabase Project: hhi_academy_imy
 * - URL: https://yqsdzobpntwxyhjlxcrh.supabase.co
 * - Key: sb_publishable_eULSdR8hp3wplh5u06elSQ_vC_Nf_Rj
 * - Cloudinary CDN: f8yfccb6 (Preset: hhi_academy_imy)
 */

// ================= SAKLAR ENVIRONMENT & TARGET APLIKASI =================
// Flag global didefinisikan secara aman di window tanpa memakai import.meta secara langsung
if (typeof window !== "undefined") {
    const _appConfig = window.__APP_CONFIG__ || {};
    const _envSource = window.__ENV__ || {};
    let _isDemoModeActive = false;
    try {
        _isDemoModeActive = localStorage.getItem("hhi_demo_mode") === "true";
    } catch (_) {}

    let _defaultZeroState = true;
    if (_appConfig.ZERO_STATE_MODE !== undefined) {
        _defaultZeroState = Boolean(_appConfig.ZERO_STATE_MODE);
    } else {
        const envZero = _envSource.VITE_ZERO_STATE_MODE;
        _defaultZeroState = envZero !== undefined
            ? (String(envZero).toLowerCase() === "true" || envZero === true)
            : true;
    }
    window.__HHI_DEFAULT_ZERO_STATE__ = _defaultZeroState;

    // Flag IS_ZERO_STATE (Bila hhi_demo_mode === 'true', otomatis nonaktifkan Zero State)
    if (_isDemoModeActive) {
        window.IS_ZERO_STATE = false;
    } else if (typeof window.IS_ZERO_STATE === "undefined") {
        window.IS_ZERO_STATE = _defaultZeroState;
    }

    // Flag APP_TARGET (Default: 'WEB', opsi: 'WEB' | 'CLIENT' | 'ADMIN')
    if (typeof window.APP_TARGET === "undefined") {
        const targetVal = _appConfig.APP_TARGET || _envSource.VITE_APP_TARGET;
        const upperTarget = targetVal ? String(targetVal).toUpperCase() : "WEB";
        window.APP_TARGET = (upperTarget === "ADMIN" || upperTarget === "CLIENT" || upperTarget === "WEB")
            ? upperTarget
            : "WEB";
    }
}

var CloudService = window.CloudService || (() => {
    const CLOUD_CONFIG_KEY = "hhi_reels_cloud_cfg";

    // Dukungan pembacaan variabel lingkungan dari window.__ENV__ dengan fallback konfigurasi aman
    const envSource = (typeof window !== "undefined" && window.__ENV__) || {};

    const DEFAULT_CONFIG = {
        supabaseUrl: envSource.VITE_SUPABASE_URL || "https://yqsdzobpntwxyhjlxcrh.supabase.co",
        supabaseKey: envSource.VITE_SUPABASE_ANON_KEY || "sb_publishable_eULSdR8hp3wplh5u06elSQ_vC_Nf_Rj",
        cloudinaryName: envSource.VITE_CLOUDINARY_CLOUD_NAME || "f8yfccb6",
        cloudinaryPreset: envSource.VITE_CLOUDINARY_UPLOAD_PRESET || "hhi_academy_imy",
        useCloud: true
    };

    function getConfig() {
        try {
            const data = localStorage.getItem(CLOUD_CONFIG_KEY);
            if (!data) {
                localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(DEFAULT_CONFIG));
                return DEFAULT_CONFIG;
            }
            const parsed = JSON.parse(data);
            return {
                ...DEFAULT_CONFIG,
                ...parsed,
                supabaseUrl: parsed.supabaseUrl || DEFAULT_CONFIG.supabaseUrl,
                supabaseKey: parsed.supabaseKey || DEFAULT_CONFIG.supabaseKey,
                cloudinaryName: parsed.cloudinaryName || DEFAULT_CONFIG.cloudinaryName,
                cloudinaryPreset: parsed.cloudinaryPreset || DEFAULT_CONFIG.cloudinaryPreset
            };
        } catch (e) {
            return DEFAULT_CONFIG;
        }
    }

    function saveConfig(cfg) {
        localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(cfg));
    }

    // ================= 0. MODE SIMULASI / SEEDER DATA AKADEMIK (SANDBOX OFFLINE-FIRST) =================
    const DEMO_MODE_KEY = "hhi_demo_mode";
    const DEMO_STORAGE_KEYS = {
        USERS: "HHI_USERS_DATABASE",
        USERS_ALT: "hhi_users_db_v1",
        KURIKULUM: "hhi_kurikulum_db_v4",
        PEMAHAMAN: "hhi_pemahaman_db_v2",
        VIDEOS: "hhi_videos_db_v3",
        CHAPTER_ASSESSMENTS: "hhi_chapter_assessments_db",
        CHAPTER_ASSESSMENTS_ALT: "hhi_chapter_assessments_v1",
        NOTIFICATIONS: "hhi_notifications_db_v2",
        NOTIFS_MENTOR: "hhi_notifs_mentor",
        NOTIFS_PESERTA: "hhi_notifs_peserta",
        ADMIN_NOTIFS_ALT: "hhi_admin_notifications_v1",
        BROADCASTS: "hhi_broadcast_announcements_v1",
        STUDENT_NOTIFS_ALT: "hhi_student_notifs_db",
        DISCUSSIONS: "hhi_demo_discussions_db",
        SUBMISSIONS: "hhi_demo_submissions_db",
        INTERACTIONS: "hhi_demo_interactions_db"
    };

    function isDemoMode() {
        try {
            return localStorage.getItem(DEMO_MODE_KEY) === "true";
        } catch (_) {
            return false;
        }
    }

    function readJsonLS(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return parsed ?? fallback;
        } catch (_) {
            return fallback;
        }
    }

    function writeJsonLS(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (_) {
            return false;
        }
    }

    function buildDemoSeedBundle() {
        const nowIso = new Date().toISOString();
        const users = [
            {
                id: "usr_admin",
                full_name: "Super Admin HHI",
                nama: "Super Admin HHI",
                username: "admin",
                password: "admin123",
                password_hash: "admin123",
                email: "admin@hilal.institute",
                phone: "0811-2233-4455",
                role: "admin",
                status: "Aktif",
                angkatan: "Master Operator",
                avatar: "👑",
                bio: "Super Admin Kendali Penuh Ekosistem HHI Academy",
                portfolio_url: "",
                created_at: "2026-01-10T08:00:00.000Z"
            },
            {
                id: "usr_mentor_1",
                full_name: "Ir. H. Badra",
                nama: "Ir. H. Badra",
                username: "mentor",
                password: "mentor123",
                password_hash: "mentor123",
                email: "mentor@hilal.institute",
                phone: "0812-3456-7890",
                role: "mentor",
                status: "Aktif",
                angkatan: "Pengajar Tetap",
                avatar: "👨‍🏫",
                bio: "Pengampu Utama Advokasi Publik & Tata Kelola Pemerintahan",
                portfolio_url: "https://drive.google.com/portofolio-badra",
                created_at: "2026-02-05T09:00:00.000Z"
            },
            {
                id: "usr_mentor_2",
                full_name: "Dr. Ratna Sari Dewi, M.Si",
                nama: "Dr. Ratna Sari Dewi, M.Si",
                username: "ratna_mentor",
                password: "mentor123",
                password_hash: "mentor123",
                email: "ratna@hilal.institute",
                phone: "0812-8899-7766",
                role: "mentor",
                status: "Aktif",
                angkatan: "Pengajar Tetap",
                avatar: "👩‍🏫",
                bio: "Dosen & Praktisi Komunikasi Politik dan Media Digital",
                portfolio_url: "https://drive.google.com/cv-ratna-sari",
                created_at: "2026-02-12T10:30:00.000Z"
            },
            {
                id: "usr_mentor_pending_1",
                full_name: "Ustadz Ahmad Fauzan, M.Pd",
                nama: "Ustadz Ahmad Fauzan, M.Pd",
                username: "fauzan_calon",
                password: "mentor123",
                password_hash: "mentor123",
                email: "fauzan@hilal.institute",
                phone: "0813-4455-6677",
                role: "mentor",
                status: "Pending",
                angkatan: "Calon Pengampu",
                avatar: "🧑‍🏫",
                bio: "Praktisi Pendidikan Karakter & Kepemimpinan Pemuda Indramayu",
                portfolio_url: "https://drive.google.com/cv-ahmad-fauzan",
                created_at: "2026-11-28T09:15:00.000Z"
            },
            {
                id: "usr_mentor_pending_2",
                full_name: "Nadia Kusuma, S.H., M.H.",
                nama: "Nadia Kusuma, S.H., M.H.",
                username: "nadia_calon",
                password: "mentor123",
                password_hash: "mentor123",
                email: "nadia@hilal.institute",
                phone: "0856-1122-3344",
                role: "mentor",
                status: "Pending",
                angkatan: "Calon Pengampu",
                avatar: "👩‍⚖️",
                bio: "Advokat & Peneliti Kebijakan Hukum Tata Negara",
                portfolio_url: "https://drive.google.com/cv-nadia-kusuma",
                created_at: "2026-12-01T14:20:00.000Z"
            },
            {
                id: "usr_peserta_1",
                full_name: "Hilal Hilmawan",
                nama: "Hilal Hilmawan",
                username: "peserta",
                password: "peserta123",
                password_hash: "peserta123",
                email: "peserta@hilal.institute",
                phone: "0813-9876-5432",
                role: "peserta",
                status: "Aktif",
                angkatan: "Angkatan 7",
                avatar: "👨‍🎓",
                bio: "Mahasiswa Semester 7 • Program Studi Advokasi & Komunikasi Digital",
                portfolio_url: "",
                created_at: "2026-03-01T08:00:00.000Z"
            },
            {
                id: "usr_peserta_2",
                full_name: "Nadhira Az-Zahra",
                nama: "Nadhira Az-Zahra",
                username: "nadhira",
                password: "peserta123",
                password_hash: "peserta123",
                email: "nadhira@student.hilal.institute",
                phone: "0812-3344-5566",
                role: "peserta",
                status: "Aktif",
                angkatan: "Angkatan 7",
                avatar: "👩‍🎓",
                bio: "Peserta Aktif Kelas Advokasi & Kebijakan Publik",
                portfolio_url: "",
                created_at: "2026-03-04T09:30:00.000Z"
            },
            {
                id: "usr_peserta_3",
                full_name: "Fajar Pratama",
                nama: "Fajar Pratama",
                username: "fajar",
                password: "peserta123",
                password_hash: "peserta123",
                email: "fajar@student.hilal.institute",
                phone: "0815-7788-9900",
                role: "peserta",
                status: "Aktif",
                angkatan: "Angkatan 7",
                avatar: "🧑‍🎓",
                bio: "Aktivis Mahasiswa & Penggerak Literasi Kebijakan Daerah",
                portfolio_url: "",
                created_at: "2026-03-08T11:00:00.000Z"
            },
            {
                id: "usr_peserta_4",
                full_name: "Dewi Lestari",
                nama: "Dewi Lestari",
                username: "dewi",
                password: "peserta123",
                password_hash: "peserta123",
                email: "dewi@student.hilal.institute",
                phone: "0817-6655-4433",
                role: "peserta",
                status: "Aktif",
                angkatan: "Angkatan 6",
                avatar: "👩‍💻",
                bio: "Kreator Konten Edukasi Sosial & Media Sipil",
                portfolio_url: "",
                created_at: "2026-03-10T13:45:00.000Z"
            },
            {
                id: "usr_peserta_5",
                full_name: "Reza Mahendra",
                nama: "Reza Mahendra",
                username: "reza",
                password: "peserta123",
                password_hash: "peserta123",
                email: "reza@student.hilal.institute",
                phone: "0819-2233-4455",
                role: "peserta",
                status: "Aktif",
                angkatan: "Angkatan 7",
                avatar: "🧑‍💼",
                bio: "Peserta Riset Kebijakan Publik & Komunikasi Strategis",
                portfolio_url: "",
                created_at: "2026-03-15T16:10:00.000Z"
            },
            {
                id: "usr_peserta_6",
                full_name: "Siti Nurhaliza",
                nama: "Siti Nurhaliza",
                username: "siti",
                password: "peserta123",
                password_hash: "peserta123",
                email: "siti@student.hilal.institute",
                phone: "0821-9988-7766",
                role: "peserta",
                status: "Nonaktif",
                angkatan: "Angkatan 6",
                avatar: "👩‍🎨",
                bio: "Peserta Alumni Angkatan 6",
                portfolio_url: "",
                created_at: "2026-02-20T07:45:00.000Z"
            }
        ];

        const pemahaman = [
            {
                id: "quiz_demo_1",
                type: "Pilihan Ganda",
                typeLabel: "Pilihan Ganda",
                title: "Kuis Logika Demonstrasi & Konstitusi",
                desc: "Evaluasi pemahaman mengenai hak konstitusi, mekanisme aspirasi damai, dan fungsi lembaga legislatif.",
                question: "Apa fungsi utama lembaga legislatif menurut UUD 1945?",
                options: [
                    "Menjalankan roda pemerintahan sehari-hari",
                    "Membentuk undang-undang, anggaran, dan pengawasan",
                    "Mengadili pelanggaran hukum pidana",
                    "Mengelola cadangan devisa moneter"
                ],
                correctIndex: 1,
                questions: [
                    {
                        text: "Apa fungsi utama lembaga legislatif menurut UUD 1945?",
                        options: [
                            "Menjalankan roda pemerintahan sehari-hari",
                            "Membentuk undang-undang, anggaran, dan pengawasan",
                            "Mengadili pelanggaran hukum pidana",
                            "Mengelola cadangan devisa moneter"
                        ],
                        correctIndex: 1,
                        points: 35
                    },
                    {
                        text: "Dalam etika advokasi, apa yang dimaksud dengan penyampaian aspirasi damai?",
                        options: [
                            "Aksi tanpa pemberitahuan dan koordinasi",
                            "Penyampaian pendapat di muka umum secara tertib, berbasis data, dan tanpa kekerasan",
                            "Penutupan fasilitas umum secara sepihak",
                            "Boikot layanan publik tanpa dialog"
                        ],
                        correctIndex: 1,
                        points: 35
                    },
                    {
                        text: "Lembaga mana yang memegang kewenangan uji materi (judicial review) undang-undang terhadap UUD 1945?",
                        options: [
                            "Komisi Pemberantasan Korupsi (KPK)",
                            "Mahkamah Konstitusi (MK)",
                            "Dewan Perwakilan Daerah (DPD)",
                            "Badan Pemeriksa Keuangan (BPK)"
                        ],
                        correctIndex: 1,
                        points: 30
                    }
                ],
                linkedBab: "Bab 1: Logika Demonstrasi & Partisipasi Sipil",
                submissions: [
                    { studentName: "Hilal Hilmawan", score: 100, time: "Hari ini 14:20", status: "ontime" },
                    { studentName: "Nadhira Az-Zahra", score: 90, time: "Kemarin 19:10", status: "ontime" },
                    { studentName: "Dewi Lestari", score: 85, time: "2 hari lalu", status: "ontime" }
                ],
                created_at: "2026-11-10T08:00:00.000Z"
            },
            {
                id: "flash_demo_1",
                type: "Flash Card",
                typeLabel: "Flash Card",
                title: "Istilah Kunci Hukum & Tata Kelola",
                desc: "Hafalan cepat definisi penting tata kelola negara, legislasi, dan advokasi publik.",
                question: "Trias Politika",
                flashcardBack: "Pemisahan kekuasaan negara menjadi Legislatif, Eksekutif, dan Yudikatif agar tercipta mekanisme saling mengawasi (checks and balances).",
                cards: [
                    {
                        front: "Trias Politika",
                        back: "Pemisahan kekuasaan negara menjadi Legislatif, Eksekutif, dan Yudikatif agar tercipta checks and balances."
                    },
                    {
                        front: "Judicial Review",
                        back: "Hak uji materi undang-undang terhadap UUD 1945 yang dilakukan oleh Mahkamah Konstitusi."
                    },
                    {
                        front: "Policy Brief",
                        back: "Dokumen ringkas berbasis riset yang menyajikan analisis masalah dan rekomendasi kebijakan kepada pengambil keputusan."
                    },
                    {
                        front: "Akuntabilitas Publik",
                        back: "Kewajiban penyelenggara negara untuk mempertanggungjawabkan kebijakan dan anggaran kepada masyarakat."
                    }
                ],
                linkedBab: "Bab 1: Algoritma Media & Resonansi Publik",
                submissions: [],
                created_at: "2026-11-11T09:00:00.000Z"
            },
            {
                id: "cp_demo_1",
                type: "Checkpoint",
                typeLabel: "Checkpoint",
                title: "Checkpoint Bab 2: Transparansi Anggaran Publik",
                desc: "Uji kilat pemahaman sebelum membuka modul studi kasus lapangan.",
                question: "Sebutkan 2 pilar utama dalam menjaga transparansi kebijakan dan anggaran lembaga publik!",
                questions: [
                    {
                        text: "Sebutkan 2 pilar utama dalam menjaga transparansi kebijakan dan anggaran lembaga publik!",
                        guide: "Keterbukaan akses dokumen publik (UU KIP) dan partisipasi pengawasan masyarakat sipil."
                    },
                    {
                        text: "Mengapa prinsip checks and balances krusial dalam pengambilan keputusan daerah?",
                        guide: "Mencegah monopoli kewenangan dan memastikan kebijakan berpihak pada kepentingan publik."
                    }
                ],
                linkedBab: "Bab 2: Desain Komunikasi Aspirasi",
                submissions: [
                    {
                        studentName: "Hilal Hilmawan",
                        time: "Hari ini 15:40",
                        answer: "1. Keterbukaan dokumen APBD dan rapat dengar pendapat.\n2. Pelibatan masyarakat sipil serta media lokal dalam audit sosial.",
                        score: 92,
                        comment: "Analisis sangat matang dan langsung terhubung dengan UU KIP.",
                        status: "ontime"
                    },
                    {
                        studentName: "Nadhira Az-Zahra",
                        time: "Kemarin 20:15",
                        answer: "Transparansi data terbuka pemerintah daerah dan pengawasan independen.",
                        score: 88,
                        comment: "Bagus! Bisa ditambahkan mekanisme pengaduan publik.",
                        status: "ontime"
                    }
                ],
                created_at: "2026-11-12T10:00:00.000Z"
            },
            {
                id: "tugas_demo_1",
                type: "Tugas",
                typeLabel: "Tugas",
                title: "Analisis Studi Kasus Advokasi Digital",
                desc: "Susun ringkasan analisis dampak kampanye advokasi kebijakan publik menggunakan video pendek (microlearning).",
                question: "Susun Policy Brief singkat (150-300 kata) mengenai strategi komunikasi advokasi kebijakan lokal.",
                deadline: "2026-12-20",
                format: "Teks Esai / Tautan Dokumen",
                rubrik: "Ketajaman analisis data (40%), kejelasan argumen hukum (30%), solusi praktis (30%).",
                linkedBab: "Bab 3: Evaluasi Dampak & Policy Brief",
                submissions: [
                    {
                        studentName: "Hilal Hilmawan",
                        time: "Hari ini 11:20",
                        answer: "Kampanye visual berbasis data tentang akses air bersih pesisir Indramayu meningkatkan atensi publik 4x lipat dan mendorong audiensi resmi dengan komisi terkait.",
                        link: "https://docs.google.com/document/d/policy_brief_hilal",
                        score: 95,
                        comment: "Luar biasa! Berbasis data lapangan dan solutif.",
                        status: "ontime"
                    },
                    {
                        studentName: "Dewi Lestari",
                        time: "Kemarin 18:30",
                        answer: "Ringkasan studi kasus pemanfaatan microlearning reels untuk sosialisasi layanan pengaduan warga.",
                        link: "https://drive.google.com/file/d/dewi_advokasi",
                        score: 86,
                        comment: "Struktur penulisan sangat rapi dan mudah dicerna.",
                        status: "ontime"
                    },
                    {
                        studentName: "Fajar Pratama",
                        time: "Kemarin 21:05",
                        answer: "Kajian awal mengenai partisipasi pemuda dalam musrenbang digital tingkat kecamatan.",
                        link: "",
                        score: null,
                        comment: "",
                        status: "ontime"
                    }
                ],
                created_at: "2026-11-14T11:00:00.000Z"
            },
            {
                id: "quiz_demo_2",
                type: "Pilihan Ganda",
                typeLabel: "Pilihan Ganda",
                title: "Kuis Strategi Komunikasi Media Publik",
                desc: "Uji pemahaman narasi digital, fact-checking, dan resonansi pesan publik.",
                question: "Apa langkah pertama sebelum mempublikasikan konten advokasi berbasis data?",
                options: [
                    "Langsung mengunggah tanpa verifikasi sumber",
                    "Melakukan verifikasi silang sumber resmi & data primer",
                    "Menggunakan judul sensasional tanpa konteks",
                    "Menghapus referensi data agar ringkas"
                ],
                correctIndex: 1,
                questions: [
                    {
                        text: "Apa langkah pertama sebelum mempublikasikan konten advokasi berbasis data?",
                        options: [
                            "Langsung mengunggah tanpa verifikasi sumber",
                            "Melakukan verifikasi silang sumber resmi & data primer",
                            "Menggunakan judul sensasional tanpa konteks",
                            "Menghapus referensi data agar ringkas"
                        ],
                        correctIndex: 1,
                        points: 50
                    },
                    {
                        text: "Mengapa format video vertikal 9:16 berdurasi 60 detik efektif untuk microlearning?",
                        options: [
                            "Karena membatasi informasi penting",
                            "Karena selaras dengan kebiasaan konsumsi mobile dan menjaga fokus pada 1 konsep inti",
                            "Karena hanya bisa diputar di desktop",
                            "Karena tidak memerlukan struktur materi"
                        ],
                        correctIndex: 1,
                        points: 50
                    }
                ],
                linkedBab: "Bab 2: Produksi Konten Microlearning",
                submissions: [],
                created_at: "2026-11-16T08:30:00.000Z"
            }
        ];

        const classes = [
            {
                id: "cls_demo_1",
                name: "Kelas Advokasi & Kebijakan Publik",
                desc: "Mempelajari strategi penyusunan aspirasi berbasis data, pemahaman konstitusi, dan tata kelola kebijakan daerah.",
                description: "Mempelajari strategi penyusunan aspirasi berbasis data, pemahaman konstitusi, dan tata kelola kebijakan daerah.",
                code: "KLS-ADV-01",
                category: "Politik & Hukum",
                categories: ["Politik & Hukum", "Advokasi Publik"],
                thumbnail: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80",
                mentor: "Ir. H. Badra",
                angkatan: "Angkatan 7",
                status: "Published",
                rating: "4.9",
                reviewsCount: 42,
                chaptersCount: 3,
                materialsCount: 5,
                studentsCount: 5,
                created_at: "2026-11-01T08:00:00.000Z",
                chapters: [
                    {
                        id: "bab_demo_1_1",
                        title: "Bab 1: Logika Demonstrasi & Partisipasi Sipil",
                        desc: "Memahami landasan konstitusi dan etika penyampaian aspirasi publik.",
                        part: "Part 1",
                        linkedQuizId: "quiz_demo_1",
                        linkedQuizTitle: "Kuis Logika Demonstrasi & Konstitusi",
                        parts: [
                            {
                                id: "part_demo_1_1_v1",
                                type: "video",
                                title: "Video Pengantar: Hak Konstitusi & Aspirasi Damai",
                                desc: "Penjelasan ringkas mengenai pasal kebebasan berpendapat dan etika dialog publik.",
                                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                                duration: "1:18",
                                part: "Part 1",
                                linkedQuizId: "quiz_demo_1",
                                linkedQuizTitle: "Kuis Logika Demonstrasi & Konstitusi"
                            },
                            {
                                id: "part_demo_1_1_q1",
                                type: "quiz",
                                title: "Kuis Logika Demonstrasi & Konstitusi",
                                desc: "Evaluasi 3 butir soal pemahaman Bab 1.",
                                part: "Part 2",
                                linkedQuizId: "quiz_demo_1",
                                linkedQuizTitle: "Kuis Logika Demonstrasi & Konstitusi"
                            }
                        ]
                    },
                    {
                        id: "bab_demo_1_2",
                        title: "Bab 2: Desain Komunikasi Aspirasi & Transparansi",
                        desc: "Mengolah data lapangan menjadi narasi advokasi yang mudah dipahami publik.",
                        part: "Part 1",
                        linkedQuizId: "cp_demo_1",
                        linkedQuizTitle: "Checkpoint Bab 2: Transparansi Anggaran Publik",
                        parts: [
                            {
                                id: "part_demo_1_2_v1",
                                type: "video",
                                title: "Teknik Menyusun Narasi Advokasi Berbasis Fakta",
                                desc: "Cara menyaring data anggaran publik agar berdampak tinggi.",
                                videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                                duration: "1:05",
                                part: "Part 1",
                                linkedQuizId: "cp_demo_1",
                                linkedQuizTitle: "Checkpoint Bab 2: Transparansi Anggaran Publik"
                            },
                            {
                                id: "part_demo_1_2_cp1",
                                type: "checkpoint",
                                title: "Checkpoint Bab 2: Transparansi Anggaran Publik",
                                desc: "Pertanyaan reflektif sebelum menyusun Policy Brief.",
                                part: "Part 2",
                                linkedQuizId: "cp_demo_1",
                                linkedQuizTitle: "Checkpoint Bab 2: Transparansi Anggaran Publik"
                            }
                        ]
                    },
                    {
                        id: "bab_demo_1_3",
                        title: "Bab 3: Evaluasi Dampak & Policy Brief",
                        desc: "Menyusun dokumen rekomendasi kebijakan untuk pemangku kepentingan.",
                        part: "Part 1",
                        linkedQuizId: "tugas_demo_1",
                        linkedQuizTitle: "Analisis Studi Kasus Advokasi Digital",
                        parts: [
                            {
                                id: "part_demo_1_3_t1",
                                type: "tugas",
                                title: "Tugas Akhir: Analisis Studi Kasus Advokasi Digital",
                                desc: "Susun Policy Brief 150-300 kata berdasarkan isu daerah pilihan Anda.",
                                part: "Part 1",
                                linkedQuizId: "tugas_demo_1",
                                linkedQuizTitle: "Analisis Studi Kasus Advokasi Digital"
                            }
                        ]
                    }
                ],
                students: [
                    {
                        id: "enr_demo_1",
                        name: "Hilal Hilmawan",
                        email: "peserta@hilal.institute",
                        videoPresensiScore: 96,
                        quizScore: 100,
                        checkpointScore: 92,
                        tugasScore: 95,
                        avgScore: 95.8,
                        progress: "100%",
                        progress_percent: 100,
                        status: "Selesai",
                        mentoringStatus: "Selesai Mentoring",
                        mentoringNotes: "Pemahaman materi tata kelola dan analisis kebijakan sangat mendalam. Siap menjadi koordinator advokasi.",
                        completedVideos: [
                            { videoId: "part_demo_1_1_v1", videoTitle: "Video Pengantar: Hak Konstitusi & Aspirasi Damai", watchedAt: "2026-11-18T10:00:00.000Z" },
                            { videoId: "part_demo_1_2_v1", videoTitle: "Teknik Menyusun Narasi Advokasi Berbasis Fakta", watchedAt: "2026-11-19T14:20:00.000Z" }
                        ],
                        completedEvaluations: [
                            { quizId: "quiz_demo_1", title: "Kuis Logika Demonstrasi & Konstitusi", type: "kuis", score: 100, submittedAt: "2026-11-18T11:00:00.000Z" },
                            { quizId: "cp_demo_1", title: "Checkpoint Bab 2: Transparansi Anggaran Publik", type: "checkpoint", score: 92, submittedAt: "2026-11-19T15:40:00.000Z" },
                            { quizId: "tugas_demo_1", title: "Analisis Studi Kasus Advokasi Digital", type: "tugas", score: 95, submittedAt: "2026-11-20T11:20:00.000Z" }
                        ]
                    },
                    {
                        id: "enr_demo_2",
                        name: "Nadhira Az-Zahra",
                        email: "nadhira@student.hilal.institute",
                        videoPresensiScore: 90,
                        quizScore: 90,
                        checkpointScore: 88,
                        tugasScore: 86,
                        avgScore: 88.3,
                        progress: "85%",
                        progress_percent: 85,
                        status: "Aktif",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Analisis studi kasus sudah tajam, perlu penguatan referensi peraturan daerah pada Bab 3.",
                        completedVideos: [
                            { videoId: "part_demo_1_1_v1", videoTitle: "Video Pengantar: Hak Konstitusi & Aspirasi Damai", watchedAt: "2026-11-18T12:15:00.000Z" }
                        ],
                        completedEvaluations: [
                            { quizId: "quiz_demo_1", title: "Kuis Logika Demonstrasi & Konstitusi", type: "kuis", score: 90, submittedAt: "2026-11-18T13:00:00.000Z" }
                        ]
                    },
                    {
                        id: "enr_demo_3",
                        name: "Fajar Pratama",
                        email: "fajar@student.hilal.institute",
                        videoPresensiScore: 80,
                        quizScore: 75,
                        checkpointScore: 78,
                        tugasScore: 0,
                        avgScore: 54.3,
                        progress: "60%",
                        progress_percent: 60,
                        status: "Aktif",
                        mentoringStatus: "Perlu Konsultasi Ulang",
                        mentoringNotes: "Menunggu koreksi tugas akhir analisis studi kasus.",
                        completedVideos: [
                            { videoId: "part_demo_1_1_v1", videoTitle: "Video Pengantar: Hak Konstitusi & Aspirasi Damai", watchedAt: "2026-11-19T09:10:00.000Z" }
                        ],
                        completedEvaluations: [
                            { quizId: "quiz_demo_1", title: "Kuis Logika Demonstrasi & Konstitusi", type: "kuis", score: 75, submittedAt: "2026-11-19T09:45:00.000Z" }
                        ]
                    },
                    {
                        id: "enr_demo_4",
                        name: "Dewi Lestari",
                        email: "dewi@student.hilal.institute",
                        videoPresensiScore: 92,
                        quizScore: 85,
                        checkpointScore: 84,
                        tugasScore: 86,
                        avgScore: 86.5,
                        progress: "90%",
                        progress_percent: 90,
                        status: "Aktif",
                        mentoringStatus: "Selesai Mentoring",
                        mentoringNotes: "Hasil pengerjaan tugas studi kasus rapi dan tepat waktu.",
                        completedVideos: [
                            { videoId: "part_demo_1_1_v1", videoTitle: "Video Pengantar: Hak Konstitusi & Aspirasi Damai", watchedAt: "2026-11-18T15:00:00.000Z" }
                        ],
                        completedEvaluations: []
                    },
                    {
                        id: "enr_demo_5",
                        name: "Reza Mahendra",
                        email: "reza@student.hilal.institute",
                        videoPresensiScore: 84,
                        quizScore: 80,
                        checkpointScore: 79,
                        tugasScore: 82,
                        avgScore: 81.2,
                        progress: "75%",
                        progress_percent: 75,
                        status: "Aktif",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Aktif dalam forum diskusi mentoring.",
                        completedVideos: [],
                        completedEvaluations: []
                    }
                ]
            },
            {
                id: "cls_demo_2",
                name: "Kelas Komunikasi Politik & Media Digital",
                desc: "Teknik kampanye digital, literasi media, dan pembuatan konten microlearning edukatif untuk masyarakat.",
                description: "Teknik kampanye digital, literasi media, dan pembuatan konten microlearning edukatif untuk masyarakat.",
                code: "KLS-KOM-02",
                category: "Komunikasi & Media",
                categories: ["Komunikasi & Media", "Digital"],
                thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80",
                mentor: "Dr. Ratna Sari Dewi, M.Si",
                angkatan: "Angkatan 7",
                status: "Published",
                rating: "4.8",
                reviewsCount: 28,
                chaptersCount: 2,
                materialsCount: 3,
                studentsCount: 3,
                created_at: "2026-11-05T10:00:00.000Z",
                chapters: [
                    {
                        id: "bab_demo_2_1",
                        title: "Bab 1: Algoritma Media & Resonansi Publik",
                        desc: "Memahami pola distribusi informasi publik di platform video pendek.",
                        part: "Part 1",
                        linkedQuizId: "flash_demo_1",
                        linkedQuizTitle: "Istilah Kunci Hukum & Tata Kelola",
                        parts: [
                            {
                                id: "part_demo_2_1_v1",
                                type: "video",
                                title: "Membedah Algoritma & Retensi Penonton Edukasi",
                                desc: "Strategi hook 3 detik pertama untuk materi kebijakan.",
                                videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
                                duration: "1:12",
                                part: "Part 1",
                                linkedQuizId: "flash_demo_1",
                                linkedQuizTitle: "Istilah Kunci Hukum & Tata Kelola"
                            },
                            {
                                id: "part_demo_2_1_fc1",
                                type: "flash-card",
                                title: "Istilah Kunci Hukum & Tata Kelola",
                                desc: "Kartu hafalan istilah strategis komunikasi kebijakan.",
                                part: "Part 2",
                                linkedQuizId: "flash_demo_1",
                                linkedQuizTitle: "Istilah Kunci Hukum & Tata Kelola"
                            }
                        ]
                    },
                    {
                        id: "bab_demo_2_2",
                        title: "Bab 2: Produksi Konten Microlearning 9:16",
                        desc: "Standar produksi video vertikal yang informatif dan terverifikasi fakta.",
                        part: "Part 1",
                        linkedQuizId: "quiz_demo_2",
                        linkedQuizTitle: "Kuis Strategi Komunikasi Media Publik",
                        parts: [
                            {
                                id: "part_demo_2_2_q1",
                                type: "quiz",
                                title: "Kuis Strategi Komunikasi Media Publik",
                                desc: "Evaluasi kelayakan konten publik.",
                                part: "Part 1",
                                linkedQuizId: "quiz_demo_2",
                                linkedQuizTitle: "Kuis Strategi Komunikasi Media Publik"
                            }
                        ]
                    }
                ],
                students: [
                    {
                        id: "enr_demo_2_1",
                        name: "Hilal Hilmawan",
                        email: "peserta@hilal.institute",
                        videoPresensiScore: 95,
                        quizScore: 90,
                        checkpointScore: 88,
                        tugasScore: 92,
                        avgScore: 91.1,
                        progress: "90%",
                        progress_percent: 90,
                        status: "Aktif",
                        mentoringStatus: "Selesai Mentoring",
                        mentoringNotes: "Konten video vertikal sangat informatif dan terstruktur.",
                        completedVideos: [
                            { videoId: "part_demo_2_1_v1", videoTitle: "Membedah Algoritma & Retensi Penonton Edukasi", watchedAt: "2026-11-22T08:40:00.000Z" }
                        ],
                        completedEvaluations: []
                    },
                    {
                        id: "enr_demo_2_2",
                        name: "Nadhira Az-Zahra",
                        email: "nadhira@student.hilal.institute",
                        videoPresensiScore: 88,
                        quizScore: 85,
                        checkpointScore: 86,
                        tugasScore: 84,
                        avgScore: 85.6,
                        progress: "75%",
                        progress_percent: 75,
                        status: "Aktif",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Bagus dalam menyusun copywriting tagar edukasi.",
                        completedVideos: [],
                        completedEvaluations: []
                    },
                    {
                        id: "enr_demo_2_3",
                        name: "Reza Mahendra",
                        email: "reza@student.hilal.institute",
                        videoPresensiScore: 82,
                        quizScore: 80,
                        checkpointScore: 82,
                        tugasScore: 80,
                        avgScore: 80.9,
                        progress: "65%",
                        progress_percent: 65,
                        status: "Aktif",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Terus latih intonasi penyampaian materi.",
                        completedVideos: [],
                        completedEvaluations: []
                    }
                ]
            },
            {
                id: "cls_demo_3",
                name: "Kelas Kepemimpinan & Etika Organisasi",
                desc: "Penguatan karakter kepemimpinan muda, negosiasi kolaboratif, dan manajemen tim penggerak komunitas.",
                description: "Penguatan karakter kepemimpinan muda, negosiasi kolaboratif, dan manajemen tim penggerak komunitas.",
                code: "KLS-KEP-03",
                category: "Kepemimpinan",
                categories: ["Kepemimpinan", "Pengembangan Diri"],
                thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80",
                mentor: "Ir. H. Badra",
                angkatan: "Angkatan 7",
                status: "Published",
                rating: "4.7",
                reviewsCount: 19,
                chaptersCount: 2,
                materialsCount: 2,
                studentsCount: 2,
                created_at: "2026-11-10T09:00:00.000Z",
                chapters: [
                    {
                        id: "bab_demo_3_1",
                        title: "Bab 1: Kepemimpinan Pelayan & Integritas",
                        desc: "Nilai dasar pemimpin muda yang akuntabel dan berorientasi solusi.",
                        part: "Part 1",
                        linkedQuizId: "",
                        linkedQuizTitle: "",
                        parts: [
                            {
                                id: "part_demo_3_1_v1",
                                type: "video",
                                title: "Integritas Pemimpin di Tengah Tantangan Digital",
                                desc: "Studi nilai kepemimpinan organisasi modern.",
                                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                                duration: "1:15",
                                part: "Part 1",
                                linkedQuizId: "",
                                linkedQuizTitle: ""
                            }
                        ]
                    },
                    {
                        id: "bab_demo_3_2",
                        title: "Bab 2: Negosiasi & Konsensus Komunitas",
                        desc: "Teknik musyawarah efektif dan manajemen konflik organisasi.",
                        part: "Part 1",
                        linkedQuizId: "",
                        linkedQuizTitle: "",
                        parts: [
                            {
                                id: "part_demo_3_2_v1",
                                type: "video",
                                title: "Membangun Konsensus Lintas Pemangku Kepentingan",
                                desc: "Simulasi mediasi konflik komunitas.",
                                videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
                                duration: "1:00",
                                part: "Part 1",
                                linkedQuizId: "",
                                linkedQuizTitle: ""
                            }
                        ]
                    }
                ],
                students: [
                    {
                        id: "enr_demo_3_1",
                        name: "Dewi Lestari",
                        email: "dewi@student.hilal.institute",
                        videoPresensiScore: 90,
                        quizScore: 88,
                        checkpointScore: 86,
                        tugasScore: 90,
                        avgScore: 88.5,
                        progress: "80%",
                        progress_percent: 80,
                        status: "Aktif",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Sangat aktif memfasilitasi diskusi kelompok.",
                        completedVideos: [],
                        completedEvaluations: []
                    },
                    {
                        id: "enr_demo_3_2",
                        name: "Fajar Pratama",
                        email: "fajar@student.hilal.institute",
                        videoPresensiScore: 85,
                        quizScore: 82,
                        checkpointScore: 80,
                        tugasScore: 84,
                        avgScore: 82.7,
                        progress: "70%",
                        progress_percent: 70,
                        status: "Aktif",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Progres konsisten setiap pekan.",
                        completedVideos: [],
                        completedEvaluations: []
                    }
                ]
            }
        ];

        const videos = [
            {
                id: "vid_demo_1",
                title: "Strategi Audiensi Publik di Era Digital",
                description: "Panduan praktis menyiapkan naskah akademik dan data sebelum audiensi dengan DPRD. #AdvokasiPublik #HHIAcademy",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                user_id: "usr_mentor_1",
                author: "Ir. H. Badra",
                mentor: "Ir. H. Badra",
                authorHandle: "@ir_h_badra",
                mentorHandle: "@ir_h_badra",
                authorRole: "mentor",
                isStudentUpload: false,
                status: "approved",
                category: "Advokasi & Kebijakan",
                hashtag: "#AdvokasiPublik",
                orientation: "portrait",
                likes: 128,
                views: 1420,
                commentsCount: 2,
                isLiked: false,
                comments: [
                    { id: "cmt_demo_1", user: "Hilal Hilmawan", text: "Sangat jelas Pak! Langsung kami praktikkan untuk simulasi minggu ini.", time: "09:15" },
                    { id: "cmt_demo_2", user: "Nadhira Az-Zahra", text: "Poin riset data primernya sangat membantu.", time: "10:02" }
                ],
                created_at: "2026-11-25T08:00:00.000Z",
                createdAt: "25 Nov 2026"
            },
            {
                id: "vid_demo_2",
                title: "Memahami Alur Legislasi & Aspirasi Daerah",
                description: "Ringkasan 60 detik tahapan pembentukan Perda dan ruang partisipasi masyarakat. #HukumKonstitusi #Edukasi",
                videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                user_id: "usr_mentor_2",
                author: "Dr. Ratna Sari Dewi, M.Si",
                mentor: "Dr. Ratna Sari Dewi, M.Si",
                authorHandle: "@ratna_mentor",
                mentorHandle: "@ratna_mentor",
                authorRole: "mentor",
                isStudentUpload: false,
                status: "approved",
                category: "Komunikasi & Media",
                hashtag: "#HukumKonstitusi",
                orientation: "portrait",
                likes: 94,
                views: 980,
                commentsCount: 1,
                isLiked: false,
                comments: [
                    { id: "cmt_demo_3", user: "Dewi Lestari", text: "Visual alurnya gampang diingat Bu Dokter!", time: "13:40" }
                ],
                created_at: "2026-11-27T11:30:00.000Z",
                createdAt: "27 Nov 2026"
            },
            {
                id: "vid_demo_3",
                title: "Simulasi Orasi Damai & Etika Penyampaian Pendapat",
                description: "Tugas praktik microlearning Bab 1: menyampaikan aspirasi secara santun dan solutif. #TugasPraktik #Angkatan7",
                videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
                user_id: "usr_peserta_1",
                author: "Hilal Hilmawan",
                mentor: "Hilal Hilmawan",
                authorHandle: "@peserta",
                mentorHandle: "@peserta",
                authorRole: "peserta",
                isStudentUpload: true,
                status: "approved",
                category: "Advokasi & Kebijakan",
                hashtag: "#TugasPraktik",
                orientation: "portrait",
                likes: 76,
                views: 615,
                commentsCount: 1,
                isLiked: false,
                comments: [
                    { id: "cmt_demo_4", user: "Ir. H. Badra", text: "Artikulasi mantap dan argumen sangat terstruktur!", time: "16:25" }
                ],
                created_at: "2026-11-29T15:00:00.000Z",
                createdAt: "29 Nov 2026"
            },
            {
                id: "vid_demo_4",
                title: "Bedah Kasus Kebijakan Tata Ruang Indramayu",
                description: "Video pengayaan studi kasus tata ruang pesisir utara untuk kelas Angkatan 7. #StudiKasus #Indramayu",
                videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
                user_id: "usr_mentor_1",
                author: "Ir. H. Badra",
                mentor: "Ir. H. Badra",
                authorHandle: "@ir_h_badra",
                mentorHandle: "@ir_h_badra",
                authorRole: "mentor",
                isStudentUpload: false,
                status: "pending",
                category: "Advokasi & Kebijakan",
                hashtag: "#StudiKasus",
                orientation: "portrait",
                likes: 0,
                views: 12,
                commentsCount: 0,
                isLiked: false,
                comments: [],
                created_at: "2026-12-03T09:00:00.000Z",
                createdAt: "3 Des 2026"
            },
            {
                id: "vid_demo_5",
                title: "Infografis Ringkas Hak Konstitusional Warga",
                description: "Rangkuman visual pasal 28E UUD 1945 dalam format reels edukasi. #LiterasiHukum #TugasPraktik",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                user_id: "usr_peserta_2",
                author: "Nadhira Az-Zahra",
                mentor: "Nadhira Az-Zahra",
                authorHandle: "@nadhira",
                mentorHandle: "@nadhira",
                authorRole: "peserta",
                isStudentUpload: true,
                status: "pending",
                category: "Politik & Hukum",
                hashtag: "#LiterasiHukum",
                orientation: "portrait",
                likes: 5,
                views: 34,
                commentsCount: 0,
                isLiked: false,
                comments: [],
                created_at: "2026-12-05T10:15:00.000Z",
                createdAt: "5 Des 2026"
            },
            {
                id: "vid_demo_6",
                title: "Draft Rekaman Uji Coba Studio Mini",
                description: "Uji pencahayaan kamera sebelum perekaman modul utama. #InternalDraft",
                videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                user_id: "usr_mentor_1",
                author: "Ir. H. Badra",
                mentor: "Ir. H. Badra",
                authorHandle: "@ir_h_badra",
                mentorHandle: "@ir_h_badra",
                authorRole: "mentor",
                isStudentUpload: false,
                status: "rejected",
                category: "Umum",
                hashtag: "#InternalDraft",
                orientation: "portrait",
                likes: 0,
                views: 4,
                commentsCount: 0,
                isLiked: false,
                comments: [],
                created_at: "2026-11-20T07:00:00.000Z",
                createdAt: "20 Nov 2026"
            }
        ];

        const chapterAssessments = [
            { class_id: "cls_demo_1", student_name: "Hilal Hilmawan", student_email: "peserta@hilal.institute", chapter_id: "bab_demo_1_1", chapter_title: "Bab 1: Logika Demonstrasi & Partisipasi Sipil", score: 96, feedback: "Sangat baik", updated_at: nowIso },
            { class_id: "cls_demo_1", student_name: "Hilal Hilmawan", student_email: "peserta@hilal.institute", chapter_id: "bab_demo_1_2", chapter_title: "Bab 2: Desain Komunikasi Aspirasi & Transparansi", score: 92, feedback: "Analisis tajam", updated_at: nowIso },
            { class_id: "cls_demo_1", student_name: "Hilal Hilmawan", student_email: "peserta@hilal.institute", chapter_id: "bab_demo_1_3", chapter_title: "Bab 3: Evaluasi Dampak & Policy Brief", score: 95, feedback: "Policy brief lengkap", updated_at: nowIso },
            { class_id: "cls_demo_1", student_name: "Nadhira Az-Zahra", student_email: "nadhira@student.hilal.institute", chapter_id: "bab_demo_1_1", chapter_title: "Bab 1: Logika Demonstrasi & Partisipasi Sipil", score: 90, feedback: "Kompeten", updated_at: nowIso },
            { class_id: "cls_demo_1", student_name: "Nadhira Az-Zahra", student_email: "nadhira@student.hilal.institute", chapter_id: "bab_demo_1_2", chapter_title: "Bab 2: Desain Komunikasi Aspirasi & Transparansi", score: 88, feedback: "Baik", updated_at: nowIso },
            { class_id: "cls_demo_1", student_name: "Fajar Pratama", student_email: "fajar@student.hilal.institute", chapter_id: "bab_demo_1_1", chapter_title: "Bab 1: Logika Demonstrasi & Partisipasi Sipil", score: 78, feedback: "Cukup baik", updated_at: nowIso },
            { class_id: "cls_demo_1", student_name: "Dewi Lestari", student_email: "dewi@student.hilal.institute", chapter_id: "bab_demo_1_1", chapter_title: "Bab 1: Logika Demonstrasi & Partisipasi Sipil", score: 88, feedback: "Rapi", updated_at: nowIso },
            { class_id: "cls_demo_1", student_name: "Dewi Lestari", student_email: "dewi@student.hilal.institute", chapter_id: "bab_demo_1_2", chapter_title: "Bab 2: Desain Komunikasi Aspirasi & Transparansi", score: 85, feedback: "Baik", updated_at: nowIso },
            { class_id: "cls_demo_2", student_name: "Hilal Hilmawan", student_email: "peserta@hilal.institute", chapter_id: "bab_demo_2_1", chapter_title: "Bab 1: Algoritma Media & Resonansi Publik", score: 94, feedback: "Kreatif", updated_at: nowIso },
            { class_id: "cls_demo_2", student_name: "Nadhira Az-Zahra", student_email: "nadhira@student.hilal.institute", chapter_id: "bab_demo_2_1", chapter_title: "Bab 1: Algoritma Media & Resonansi Publik", score: 86, feedback: "Baik", updated_at: nowIso }
        ];

        const notifications = [
            {
                id: "notif_demo_1",
                type: "mentor",
                badgeText: "Approval Mentor",
                badgeColor: "#f59e0b",
                badgeBg: "rgba(245,158,11,0.12)",
                title: "2 Pendaftar Calon Mentor Menunggu Verifikasi",
                desc: "Ustadz Ahmad Fauzan, M.Pd dan Nadia Kusuma, S.H., M.H. telah melampirkan CV untuk ditinjau.",
                text: "2 Pendaftar Calon Mentor Menunggu Verifikasi",
                time: "10 menit lalu",
                read: false
            },
            {
                id: "notif_demo_2",
                type: "tugas",
                badgeText: "Tugas Masuk",
                badgeColor: "#2563eb",
                badgeBg: "rgba(37,99,235,0.1)",
                title: "Fajar Pratama Mengumpulkan Policy Brief",
                desc: "Submisi Tugas Akhir pada Kelas Advokasi & Kebijakan Publik siap dinilai oleh pengampu.",
                text: "Fajar Pratama Mengumpulkan Policy Brief",
                time: "35 menit lalu",
                read: false
            },
            {
                id: "notif_demo_3",
                type: "siswa",
                badgeText: "Pendaftaran",
                badgeColor: "#10b981",
                badgeBg: "rgba(16,185,129,0.1)",
                title: "Hilal Hilmawan Menuntaskan 100% Kelas Advokasi",
                desc: "Seluruh video materi, kuis pilihan ganda, checkpoint, dan tugas studi kasus telah diselesaikan (Skor 95.8).",
                text: "Hilal Hilmawan Menuntaskan 100% Kelas Advokasi",
                time: "2 jam lalu",
                read: false
            },
            {
                id: "notif_demo_4",
                type: "sistem",
                badgeText: "Moderasi Reels",
                badgeColor: "#8b5cf6",
                badgeBg: "rgba(139,92,246,0.1)",
                title: "2 Video Microlearning Menunggu Kurasi",
                desc: "Video baru dari Ir. H. Badra dan Nadhira Az-Zahra menunggu persetujuan tayang di Explore.",
                text: "2 Video Microlearning Menunggu Kurasi",
                time: "Hari ini",
                read: true
            }
        ];

        const broadcasts = [
            {
                id: "bc_demo_1",
                title: "Pembekalan Sidang & Presentasi Proyek Advokasi Angkatan 7",
                target: "Semua Pengguna",
                type: "Agenda Akademik",
                message: "Seluruh peserta Angkatan 7 dan mentor pengampu diharapkan menuntaskan evaluasi Bab 1-3 sebelum sesi simulasi pleno akhir pekan ini.",
                banner: true,
                time: "Hari ini 08:30",
                status: "Aktif",
                author: "Super Admin HHI",
                created_at: nowIso
            },
            {
                id: "bc_demo_2",
                title: "Pembaruan Rubrik Penilaian OBE & Policy Brief",
                target: "Mentor",
                type: "Info Pengampu",
                message: "Komponen nilai akhir kini mencakup Presensi Video (20%), Kuis (25%), Checkpoint (25%), dan Tugas Studi Kasus (30%).",
                banner: false,
                time: "Kemarin 16:00",
                status: "Aktif",
                author: "Super Admin HHI",
                created_at: nowIso
            }
        ];

        const mentorNotifs = [
            {
                id: "mn_demo_1",
                role: "mentor",
                type: "task",
                icon: "📑",
                title: "Tugas Policy Brief Baru Masuk",
                message: "Fajar Pratama baru saja mengunggah kajian pada Kelas Advokasi & Kebijakan Publik.",
                time: "15 menit lalu",
                timestamp: Date.now() - 900000,
                isRead: false
            },
            {
                id: "mn_demo_2",
                role: "mentor",
                type: "comment",
                icon: "💬",
                title: "Komentar Peserta di Reels Anda",
                message: "Hilal Hilmawan mengomentari video 'Strategi Audiensi Publik di Era Digital'.",
                time: "1 jam lalu",
                timestamp: Date.now() - 3600000,
                isRead: false
            },
            {
                id: "mn_demo_3",
                role: "mentor",
                type: "system",
                icon: "📢",
                title: "Pembekalan Sidang & Presentasi Angkatan 7",
                message: "Pastikan penilaian OBE seluruh peserta telah terisi lengkap minggu ini.",
                time: "Hari ini",
                timestamp: Date.now() - 7200000,
                isRead: true
            }
        ];

        const pesertaNotifs = [
            {
                id: "pn_demo_1",
                role: "peserta",
                type: "announcement",
                icon: "📢",
                title: "Pembekalan Sidang & Presentasi Proyek Advokasi",
                message: "Seluruh peserta Angkatan 7 diharapkan menuntaskan evaluasi Bab 1-3 sebelum simulasi pleno.",
                time: "20 menit lalu",
                timestamp: Date.now() - 1200000,
                isRead: false
            },
            {
                id: "pn_demo_2",
                role: "peserta",
                type: "task",
                icon: "✅",
                title: "Nilai Tugas Studi Kasus Diterbitkan",
                message: "Ir. H. Badra memberikan nilai 95 untuk tugas Policy Brief Anda.",
                time: "2 jam lalu",
                timestamp: Date.now() - 7200000,
                isRead: false
            }
        ];

        const discussions = {
            cls_demo_1: [
                {
                    id: "disc_demo_1",
                    class_id: "cls_demo_1",
                    sender_name: "Ir. H. Badra",
                    sender_role: "mentor",
                    type: "biasa",
                    message: "Selamat datang di ruang diskusi Kelas Advokasi! Silakan ajukan pertanyaan seputar naskah kebijakan di sini.",
                    created_at: "2026-12-01T08:00:00.000Z"
                },
                {
                    id: "disc_demo_2",
                    class_id: "cls_demo_1",
                    sender_name: "Hilal Hilmawan",
                    sender_role: "siswa",
                    type: "tanya",
                    message: "/tanya Pak, untuk Policy Brief Bab 3 apakah boleh memakai data studi kasus tata kelola pesisir Indramayu?",
                    created_at: "2026-12-01T08:15:00.000Z"
                },
                {
                    id: "disc_demo_3",
                    class_id: "cls_demo_1",
                    sender_name: "Ir. H. Badra",
                    sender_role: "mentor",
                    type: "biasa",
                    message: "Sangat boleh Hilal! Justru studi kasus lokal Indramayu sangat relevan dan punya data primer kuat.",
                    created_at: "2026-12-01T08:22:00.000Z"
                }
            ],
            cls_demo_2: [
                {
                    id: "disc_demo_4",
                    class_id: "cls_demo_2",
                    sender_name: "Dr. Ratna Sari Dewi, M.Si",
                    sender_role: "mentor",
                    type: "biasa",
                    message: "Jangan lupa cantumkan sumber resmi pada caption setiap video microlearning 9:16 yang kalian unggah ya!",
                    created_at: "2026-12-02T09:10:00.000Z"
                }
            ]
        };

        const submissions = [
            {
                id: "sub_demo_1",
                class_id: "cls_demo_1",
                student_name: "Hilal Hilmawan",
                item_id: "part_demo_1_1_v1",
                item_type: "video_watch",
                item_title: "Video Pengantar: Hak Konstitusi & Aspirasi Damai",
                score: 100,
                submission_data: {},
                mentor_feedback: "",
                created_at: "2026-11-18T10:00:00.000Z"
            },
            {
                id: "sub_demo_2",
                class_id: "cls_demo_1",
                student_name: "Hilal Hilmawan",
                item_id: "quiz_demo_1",
                item_type: "kuis",
                item_title: "Kuis Logika Demonstrasi & Konstitusi",
                score: 100,
                submission_data: {},
                mentor_feedback: "",
                created_at: "2026-11-18T11:00:00.000Z"
            },
            {
                id: "sub_demo_3",
                class_id: "cls_demo_1",
                student_name: "Hilal Hilmawan",
                item_id: "tugas_demo_1",
                item_type: "tugas",
                item_title: "Analisis Studi Kasus Advokasi Digital",
                score: 95,
                submission_data: { answer: "Policy Brief Pesisir Indramayu" },
                mentor_feedback: "Luar biasa! Berbasis data lapangan dan solutif.",
                created_at: "2026-11-20T11:20:00.000Z"
            }
        ];

        return {
            users,
            pemahaman,
            kurikulum: { classes, pemahaman },
            videos,
            chapterAssessments,
            notifications,
            broadcasts,
            mentorNotifs,
            pesertaNotifs,
            discussions,
            submissions
        };
    }

    function seedDemoDataToLocalStorage(forceOverwrite = true) {
        const bundle = buildDemoSeedBundle();
        const setIfNeeded = (key, val) => {
            if (forceOverwrite || !localStorage.getItem(key)) {
                writeJsonLS(key, val);
            }
        };
        setIfNeeded(DEMO_STORAGE_KEYS.USERS, bundle.users);
        setIfNeeded(DEMO_STORAGE_KEYS.USERS_ALT, bundle.users);
        setIfNeeded(DEMO_STORAGE_KEYS.PEMAHAMAN, bundle.pemahaman);
        setIfNeeded(DEMO_STORAGE_KEYS.KURIKULUM, bundle.kurikulum);
        setIfNeeded(DEMO_STORAGE_KEYS.VIDEOS, bundle.videos);
        setIfNeeded(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS, bundle.chapterAssessments);
        setIfNeeded(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS_ALT, bundle.chapterAssessments);
        setIfNeeded(DEMO_STORAGE_KEYS.NOTIFICATIONS, bundle.notifications);
        setIfNeeded(DEMO_STORAGE_KEYS.ADMIN_NOTIFS_ALT, bundle.notifications);
        setIfNeeded(DEMO_STORAGE_KEYS.BROADCASTS, bundle.broadcasts);
        setIfNeeded(DEMO_STORAGE_KEYS.NOTIFS_MENTOR, bundle.mentorNotifs);
        setIfNeeded(DEMO_STORAGE_KEYS.NOTIFS_PESERTA, bundle.pesertaNotifs);
        setIfNeeded(DEMO_STORAGE_KEYS.DISCUSSIONS, bundle.discussions);
        setIfNeeded(DEMO_STORAGE_KEYS.SUBMISSIONS, bundle.submissions);
        return bundle;
    }

    function clearDemoDataFromLocalStorage() {
        Object.values(DEMO_STORAGE_KEYS).forEach((key) => {
            try { localStorage.removeItem(key); } catch (_) {}
        });
    }

    function syncSandboxModeBadges() {
        if (typeof document === "undefined") return;
        const active = isDemoMode();

        // Update semua badge yang sudah ada di DOM
        document.querySelectorAll(".sandbox-mode-badge").forEach((el) => {
            el.style.display = active ? "inline-flex" : "none";
        });

        // Auto-sisipkan badge tipis 'Sandbox Mode' di header portal Mentor/Peserta/Mobile bila belum ada
        if (active) {
            const ensureHeaderBadge = (container, idAttr) => {
                if (!container || container.querySelector(`#${idAttr}`)) return;
                const badge = document.createElement("span");
                badge.id = idAttr;
                badge.className = "sandbox-mode-badge";
                badge.textContent = "Sandbox Mode";
                badge.title = "Mode Simulasi Data Akademik Lokal Aktif (Tidak mengirim data tulis ke Supabase)";
                badge.style.cssText = "display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:10px;font-weight:700;letter-spacing:0.2px;background:rgba(245,158,11,0.12);color:#d97706;border:1px solid rgba(245,158,11,0.35);white-space:nowrap;line-height:1.2;";
                container.appendChild(badge);
            };

            // Mentor headers
            document.querySelectorAll(".mentor-header").forEach((hdr, idx) => {
                ensureHeaderBadge(hdr, `mentorSandboxBadge_${idx}`);
            });
            const mentorMob = document.getElementById("mentorMobileTopbar");
            if (mentorMob) ensureHeaderBadge(mentorMob.children[1] || mentorMob, "mentorMobileSandboxBadge");

            // Peserta header
            const pesertaHdr = document.getElementById("pesertaMainHeader");
            if (pesertaHdr) {
                const titleRow = pesertaHdr.querySelector(".flex.items-center.gap-1\\.5") || pesertaHdr.children[0];
                ensureHeaderBadge(titleRow, "pesertaSandboxBadge");
            }
        }
    }

    function setDemoMode(enabled) {
        const nextVal = Boolean(enabled);
        try {
            localStorage.setItem(DEMO_MODE_KEY, nextVal ? "true" : "false");
        } catch (_) {}

        if (nextVal) {
            if (typeof window !== "undefined") window.IS_ZERO_STATE = false;
            seedDemoDataToLocalStorage(true);
        } else {
            clearDemoDataFromLocalStorage();
            if (typeof window !== "undefined") {
                window.IS_ZERO_STATE = window.__HHI_DEFAULT_ZERO_STATE__ !== undefined
                    ? Boolean(window.__HHI_DEFAULT_ZERO_STATE__)
                    : true;
            }
        }

        if (typeof window !== "undefined") {
            if (typeof window.applyZeroStateVisibility === "function") {
                try { window.applyZeroStateVisibility(); } catch (_) {}
            }
            syncSandboxModeBadges();
            window.dispatchEvent(new CustomEvent("hhi_demo_mode_changed", { detail: { enabled: nextVal } }));
        }
        return nextVal;
    }

    // Pastikan bila halaman dimuat ulang dengan hhi_demo_mode === 'true', paket data tersedia lengkap
    if (isDemoMode()) {
        seedDemoDataToLocalStorage(false);
    }
    if (typeof document !== "undefined") {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", syncSandboxModeBadges);
        } else {
            syncSandboxModeBadges();
        }
    }

    /**
     * Helper Sanitasi Input & Konten Teks untuk Mencegah Serangan DOM-based XSS
     */
    function escapeHTML(str) {
        if (str === null || str === undefined) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
    if (typeof window !== "undefined") {
        window.escapeHTML = escapeHTML;
        window.escapeHtml = escapeHTML;
    }

    function isCloudinaryReady() {
        const cfg = getConfig();
        return Boolean(cfg.cloudinaryName && cfg.cloudinaryPreset);
    }

    function optimizeCloudinaryUrl(url, resourceType = "video") {
        if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com/") || !url.includes("/upload/")) return url;
        const transform = String(resourceType).toLowerCase() === "video" ? "q_auto:good,vc_auto" : "q_auto,f_auto";
        const marker = "/upload/";
        const start = url.indexOf(marker) + marker.length;
        const end = url.indexOf("/", start);
        const segment = url.slice(start, end < 0 ? url.length : end);
        if (segment.includes(",") || /^(q_|f_|vc_|w_|h_)/.test(segment)) {
            return url.slice(0, start) + transform + url.slice(end < 0 ? url.length : end);
        }
        return url.slice(0, start) + transform + "/" + url.slice(start);
    }

    function isSupabaseReady() {
        const cfg = getConfig();
        return Boolean(cfg.supabaseUrl && cfg.supabaseKey);
    }

    function getSupabaseHeaders() {
        const cfg = getConfig();
        return {
            "apikey": cfg.supabaseKey,
            "Authorization": `Bearer ${cfg.supabaseKey}`,
            "Content-Type": "application/json",
            "Prefer": "return=representation"
        };
    }

    // ================= 1. SUPABASE REALTIME CLIENT INITIALIZATION =================
    let _supabaseClientInstance = null;

    function getSupabaseClient() {
        if (_supabaseClientInstance) return _supabaseClientInstance;
        const cfg = getConfig();
        if (typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function") {
            try {
                _supabaseClientInstance = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
                return _supabaseClientInstance;
            } catch (err) {
                console.warn("[CloudService] Gagal init Supabase client:", err);
            }
        }
        return null;
    }

    /**
     * Berlangganan event perubahan data tabel secara REALTIME (WebSocket)
     * Mendukung: INSERT, UPDATE, DELETE
     */
    function subscribeToTable(tableName, onEventCallback) {
        if (isDemoMode()) {
            console.log(`[CloudService] Sandbox Mode aktif: Realtime WebSocket dilewati untuk tabel ${tableName}`);
            return null;
        }
        const sb = getSupabaseClient();
        if (!sb) {
            console.log(`[CloudService] Mode Realtime WebSocket belum aktif untuk tabel: ${tableName} (menunggu lib supabase-js)`);
            return null;
        }

        const channelId = `realtime_${tableName}_${Math.random().toString(36).substring(2, 7)}`;
        const channel = sb.channel(channelId)
            .on('postgres_changes', { event: '*', schema: 'public', table: tableName }, (payload) => {
                console.log(`⚡ [REALTIME SUPABASE] ${tableName}:`, payload);
                if (typeof onEventCallback === "function") {
                    onEventCallback(payload);
                }
            })
            .subscribe((status) => {
                console.log(`📡 [REALTIME STATUS] ${tableName} ->`, status);
            });

        return channel;
    }

    // ================= 2. CLOUDINARY MEDIA CDN UPLOAD (VIDEO, GAMBAR & CV) =================
    /**
     * Upload File (Video, Gambar Profil, atau Berkas CV PDF) Langsung ke Cloudinary CDN
     */
    async function uploadToCloudinary(file, onProgress) {
        if (isDemoMode()) {
            if (onProgress) {
                try { onProgress(35); } catch (_) {}
                setTimeout(() => { try { onProgress(100); } catch (_) {} }, 120);
            }
            if (file && file.type && !file.type.startsWith("video/") && file.size <= 2 * 1024 * 1024 && typeof FileReader !== "undefined") {
                return await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(reader.result || "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80");
                    reader.onerror = () => resolve("https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80");
                    reader.readAsDataURL(file);
                });
            }
            return "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
        }
        const cfg = getConfig();
        if (!cfg.cloudinaryName || !cfg.cloudinaryPreset) {
            throw new Error("Kredensial Cloudinary belum lengkap!");
        }

        // Gunakan 'auto' agar otomatis mengenali mp4, png/jpg, mau pun pdf berkas
        const url = `https://api.cloudinary.com/v1_1/${cfg.cloudinaryName}/auto/upload`;
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", cfg.cloudinaryPreset);

        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open("POST", url, true);

            if (xhr.upload && onProgress) {
                xhr.upload.onprogress = (e) => {
                    if (e.lengthComputable) {
                        const percent = Math.round((e.loaded / e.total) * 100);
                        onProgress(percent);
                    }
                };
            }

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const res = JSON.parse(xhr.responseText);
                        const finalUrl = optimizeCloudinaryUrl(res.secure_url || res.url, file.type && file.type.startsWith("video/") ? "video" : "image");
                        resolve(finalUrl);
                    } catch (err) {
                        reject(err);
                    }
                } else {
                    reject(new Error(`Gagal upload Cloudinary: ${xhr.statusText}`));
                }
            };

            xhr.onerror = () => reject(new Error("Koneksi jaringan terputus saat upload ke Cloudinary CDN"));
            xhr.send(formData);
        });
    }

    // ================= 3. HELPER SCHEMA-SAFE SUPABASE & OPERASI KELAS/KURIKULUM =================
    const _missingColumnsByTable = {};

    function stripCachedMissingColumns(table, obj) {
        if (!obj || typeof obj !== "object") return obj;
        const missing = _missingColumnsByTable[table];
        if (!missing || missing.size === 0) return { ...obj };
        const copy = { ...obj };
        missing.forEach(col => { delete copy[col]; });
        return copy;
    }

    async function supabaseWrite(table, method, pathSuffix = "", payload = null, extraHeaders = {}) {
        if (isDemoMode()) {
            return { ok: true, status: 200, data: payload ? [payload] : [], error: null, demoMode: true };
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return { ok: false, status: 0, data: null, error: "Supabase belum terkonfigurasi" };

        let bodyObj = payload ? stripCachedMissingColumns(table, payload) : null;
        for (let attempt = 0; attempt < 6; attempt++) {
            try {
                const url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/${table}${pathSuffix}`;
                const headers = { ...getSupabaseHeaders(), ...extraHeaders };
                const res = await fetch(url, {
                    method,
                    headers,
                    body: bodyObj !== null ? JSON.stringify(bodyObj) : undefined
                });
                if (res.ok) {
                    const text = await res.text();
                    let parsed = null;
                    try { parsed = text ? JSON.parse(text) : null; } catch (_) {}
                    return { ok: true, status: res.status, data: parsed, error: null };
                }
                const errText = await res.text();
                let errJson = null;
                try { errJson = JSON.parse(errText); } catch (_) {}
                const msg = (errJson && errJson.message) || errText || res.statusText;
                // Auto-strip kolom yang belum tersedia pada schema cache (PGRST204)
                const colMatch = res.status === 400 && msg && msg.match(/Could not find the '([^']+)' column/);
                if (colMatch && bodyObj && Object.prototype.hasOwnProperty.call(bodyObj, colMatch[1])) {
                    const missingCol = colMatch[1];
                    if (!_missingColumnsByTable[table]) _missingColumnsByTable[table] = new Set();
                    _missingColumnsByTable[table].add(missingCol);
                    delete bodyObj[missingCol];
                    continue;
                }
                console.warn(`[CloudService] ${method} ${table} gagal (${res.status}):`, msg);
                return { ok: false, status: res.status, data: null, error: msg };
            } catch (e) {
                console.warn(`[CloudService] ${method} ${table} exception:`, e);
                return { ok: false, status: 0, data: null, error: e.message || "Network error" };
            }
        }
        return { ok: false, status: 400, data: null, error: "Schema mismatch" };
    }

    async function fetchClassesFromSupabase() {
        if (isDemoMode()) {
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [] });
            return (kur.classes || []).map(c => ({
                id: c.id,
                name: c.name,
                description: c.description || c.desc || "",
                code: c.code || "KLS",
                category: c.category || "Umum",
                thumbnail: c.thumbnail || "",
                instructor_name: c.mentor || "Mentor HHI",
                created_at: c.created_at || new Date().toISOString()
            }));
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/classes?select=*&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function saveClassToSupabase(classData) {
        if (isDemoMode()) {
            if (!classData) return false;
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            const classes = Array.isArray(kur.classes) ? kur.classes : [];
            const id = String(classData.id || `cls_${Date.now()}`);
            const entry = {
                ...classData,
                id,
                name: classData.name || "Kelas Tanpa Nama",
                desc: classData.desc || classData.description || "",
                description: classData.description || classData.desc || "",
                code: classData.code || `KLS-${Date.now().toString(36).toUpperCase()}`,
                category: classData.category || (Array.isArray(classData.categories) ? classData.categories[0] : "") || "Umum",
                categories: Array.isArray(classData.categories) ? classData.categories : [classData.category || "Umum"],
                thumbnail: classData.thumbnail || "",
                mentor: classData.mentor || classData.instructor_name || "Mentor HHI",
                status: classData.status || "Published",
                chapters: Array.isArray(classData.chapters) ? classData.chapters : [],
                students: Array.isArray(classData.students) ? classData.students : [],
                created_at: classData.created_at || new Date().toISOString()
            };
            const idx = classes.findIndex(c => String(c.id) === id);
            if (idx >= 0) classes[idx] = { ...classes[idx], ...entry };
            else classes.unshift(entry);
            kur.classes = classes;
            writeJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, kur);
            return true;
        }
        if (!isSupabaseReady() || !classData) return false;
        const payload = {
            id: String(classData.id || `cls_${Date.now()}`),
            name: classData.name || "Kelas Tanpa Nama",
            description: classData.description || classData.desc || "",
            code: classData.code || `KLS-${Date.now().toString(36).toUpperCase()}`,
            category: classData.category || (Array.isArray(classData.categories) ? classData.categories[0] : "") || "Umum",
            thumbnail: classData.thumbnail ? optimizeCloudinaryUrl(classData.thumbnail, "image") : "",
            instructor_name: classData.mentor || classData.instructor_name || "Mentor",
            created_at: classData.created_at || new Date().toISOString()
        };
        const res = await supabaseWrite("classes", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateClassInSupabase(id, updateData) {
        if (isDemoMode()) {
            if (!id) return false;
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            const classes = Array.isArray(kur.classes) ? kur.classes : [];
            const idx = classes.findIndex(c => String(c.id) === String(id));
            if (idx >= 0) {
                classes[idx] = {
                    ...classes[idx],
                    ...updateData,
                    ...(updateData.description !== undefined ? { desc: updateData.description } : {}),
                    ...(updateData.desc !== undefined ? { description: updateData.desc } : {}),
                    ...(updateData.instructor_name !== undefined ? { mentor: updateData.instructor_name } : {})
                };
                kur.classes = classes;
                writeJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, kur);
            }
            return true;
        }
        if (!isSupabaseReady() || !id) return false;
        const payload = {
            ...updateData,
            ...(updateData.desc !== undefined && updateData.description === undefined ? { description: updateData.desc } : {}),
            ...(updateData.thumbnail ? { thumbnail: optimizeCloudinaryUrl(updateData.thumbnail, "image") } : {})
        };
        delete payload.desc;
        delete payload.chapters;
        delete payload.materi;
        delete payload.students;
        delete payload.categories;
        const res = await supabaseWrite("classes", "PATCH", `?id=eq.${encodeURIComponent(id)}`, payload);
        return res.ok;
    }

    async function deleteClassFromSupabase(id) {
        if (isDemoMode()) {
            if (!id) return false;
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            kur.classes = (kur.classes || []).filter(c => String(c.id) !== String(id));
            writeJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, kur);
            return true;
        }
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("classes", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return res.ok;
    }

    async function fetchModulesFromSupabase(classId = null) {
        if (isDemoMode()) {
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [] });
            const out = [];
            (kur.classes || []).forEach(c => {
                if (classId && String(c.id) !== String(classId)) return;
                (c.chapters || []).forEach((ch, idx) => {
                    const parts = Array.isArray(ch.parts) ? ch.parts : [];
                    const firstVid = parts.find(p => p.videoUrl || p.video_url);
                    out.push({
                        id: ch.id,
                        class_id: c.id,
                        title: ch.title || `Bab ${idx + 1}`,
                        part: ch.part || "Part 1",
                        description: ch.desc || ch.description || "",
                        video_url: firstVid ? (firstVid.videoUrl || firstVid.video_url || "") : "",
                        video_title: (firstVid && firstVid.title) || ch.title || `Bab ${idx + 1}`,
                        videos_json: parts,
                        linked_quiz_id: ch.linkedQuizId || null,
                        sort_order: idx + 1
                    });
                });
            });
            return out;
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            let url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/curriculum_modules?select=*&order=sort_order.asc`;
            if (classId) url += `&class_id=eq.${encodeURIComponent(classId)}`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function syncClassModulesToSupabase(classData) {
        if (isDemoMode()) {
            if (!classData || !classData.id) return false;
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            const classes = Array.isArray(kur.classes) ? kur.classes : [];
            const idx = classes.findIndex(c => String(c.id) === String(classData.id));
            const chapters = Array.isArray(classData.chapters) ? classData.chapters : [];
            const materialsCount = chapters.reduce((acc, ch) => acc + (Array.isArray(ch.parts) ? ch.parts.length : 0), 0);
            if (idx >= 0) {
                classes[idx] = {
                    ...classes[idx],
                    ...classData,
                    chapters,
                    chaptersCount: chapters.length,
                    materialsCount
                };
            } else {
                classes.unshift({
                    ...classData,
                    chapters,
                    chaptersCount: chapters.length,
                    materialsCount
                });
            }
            kur.classes = classes;
            writeJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, kur);
            return true;
        }
        if (!isSupabaseReady() || !classData || !classData.id) return false;
        // 1. Pastikan parent class terdaftar di public.classes agar FK curriculum_modules tidak gagal
        const existingClasses = await fetchClassesFromSupabase();
        const classExists = Array.isArray(existingClasses) && existingClasses.some(c => String(c.id) === String(classData.id));
        if (!classExists) {
            const clsSaved = await saveClassToSupabase(classData);
            if (!clsSaved) return false;
        }

        const chapters = Array.isArray(classData.chapters) ? classData.chapters : [];
        const existing = (await fetchModulesFromSupabase(classData.id)) || [];
        const keepIds = new Set();
        let ok = true;

        for (let i = 0; i < chapters.length; i++) {
            const chapter = chapters[i];
            if (!chapter.id || chapter.id === "bab_1") {
                chapter.id = `bab_${classData.id}_${Date.now()}_${i}`;
            }
            keepIds.add(String(chapter.id));

            const parts = Array.isArray(chapter.parts) ? chapter.parts : [];
            const normalizedParts = parts.map(p => ({
                ...p,
                ...(p.videoUrl || p.video_url ? {
                    videoUrl: optimizeCloudinaryUrl(p.videoUrl || p.video_url, "video"),
                    video_url: optimizeCloudinaryUrl(p.video_url || p.videoUrl, "video")
                } : {})
            }));
            const firstVideo = normalizedParts.find(p => p.videoUrl || p.video_url);
            const linkedPart = normalizedParts.find(p => p.linkedQuizId);

            const payload = {
                id: String(chapter.id),
                class_id: String(classData.id),
                title: chapter.title || `Bab ${i + 1}`,
                part: chapter.part || "Part 1",
                description: chapter.desc || chapter.description || "",
                video_url: firstVideo ? (firstVideo.videoUrl || firstVideo.video_url || "") : "",
                video_title: (firstVideo && firstVideo.title) || chapter.title || `Bab ${i + 1}`,
                videos_json: normalizedParts,
                linked_quiz_id: chapter.linkedQuizId || (linkedPart && linkedPart.linkedQuizId) || null,
                sort_order: i + 1
            };
            const saved = existing.some(row => String(row.id) === String(chapter.id))
                ? await updateModuleInSupabase(chapter.id, payload)
                : await saveModuleToSupabase(payload);
            if (!saved) ok = false;
        }

        for (const row of existing) {
            if (!keepIds.has(String(row.id))) {
                await deleteModuleFromSupabase(row.id);
            }
        }
        return ok;
    }

    async function fetchAllEnrollmentsFromSupabase(classId = null) {
        if (isDemoMode()) {
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [] });
            const rows = [];
            (kur.classes || []).forEach(c => {
                if (classId && String(c.id) !== String(classId)) return;
                (c.students || []).forEach((s, idx) => {
                    rows.push({
                        id: s.id || `enr_${c.id}_${idx}`,
                        class_id: c.id,
                        student_name: s.name,
                        student_email: s.email || "",
                        video_score: Number(s.videoPresensiScore || 0),
                        quiz_score: Number(s.quizScore || 0),
                        checkpoint_score: Number(s.checkpointScore || 0),
                        tugas_score: Number(s.tugasScore || 0),
                        final_score: Number(s.avgScore || 0),
                        progress_percent: Number(s.progress_percent ?? parseInt(String(s.progress || 0), 10)) || 0,
                        status: s.status || "Aktif",
                        mentoring_status: s.mentoringStatus || "",
                        mentoring_notes: s.mentoringNotes || ""
                    });
                });
            });
            return rows;
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return [];
        try {
            let url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/student_enrollments?select=*&order=enrolled_at.desc`;
            if (classId) url += `&class_id=eq.${encodeURIComponent(classId)}`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            return res.ok ? await res.json() : [];
        } catch (_) {
            return [];
        }
    }

    async function enrollStudentInSupabase(classId, student) {
        if (isDemoMode()) {
            if (!classId || !student?.name) return false;
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            const cls = (kur.classes || []).find(c => String(c.id) === String(classId));
            if (!cls) return false;
            if (!Array.isArray(cls.students)) cls.students = [];
            const idx = cls.students.findIndex(s =>
                (student.email && s.email && s.email.toLowerCase() === student.email.toLowerCase()) ||
                (s.name && s.name.toLowerCase() === student.name.toLowerCase())
            );
            const record = {
                id: student.id || `enr_${classId}_${Date.now()}`,
                name: student.name,
                email: student.email || "",
                videoPresensiScore: Number(student.videoPresensiScore || student.video_score || 0),
                quizScore: Number(student.quizScore || student.quiz_score || 0),
                checkpointScore: Number(student.checkpointScore || student.checkpoint_score || 0),
                tugasScore: Number(student.tugasScore || student.tugas_score || 0),
                avgScore: Number(student.avgScore || student.final_score || 0),
                progress: student.progress || `${student.progress_percent || 0}%`,
                progress_percent: Number(student.progress_percent ?? parseInt(String(student.progress || 0), 10)) || 0,
                status: student.status || "Aktif",
                mentoringStatus: student.mentoringStatus || student.mentoring_status || "",
                mentoringNotes: student.mentoringNotes || student.mentoring_notes || "",
                completedVideos: Array.isArray(student.completedVideos) ? student.completedVideos : [],
                completedEvaluations: Array.isArray(student.completedEvaluations) ? student.completedEvaluations : []
            };
            if (idx >= 0) cls.students[idx] = { ...cls.students[idx], ...record };
            else cls.students.push(record);
            cls.studentsCount = cls.students.length;
            writeJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, kur);
            return true;
        }
        if (!isSupabaseReady() || !classId || !student?.name) return false;
        const payload = {
            class_id: String(classId),
            student_name: String(student.name),
            student_email: String(student.email || ""),
            video_score: Number(student.videoPresensiScore || student.video_score || 0),
            quiz_score: Number(student.quizScore || student.quiz_score || 0),
            checkpoint_score: Number(student.checkpointScore || student.checkpoint_score || 0),
            tugas_score: Number(student.tugasScore || student.tugas_score || 0),
            final_score: Number(student.avgScore || student.final_score || 0),
            progress_percent: parseInt(String(student.progress_percent ?? student.progress ?? 0).replace(/[^\d]/g, ""), 10) || 0,
            status: student.status || "Aktif",
            mentoring_status: student.mentoringStatus || student.mentoring_status || "",
            mentoring_notes: student.mentoringNotes || student.mentoring_notes || ""
        };
        const res = await supabaseWrite("student_enrollments", "POST", "?on_conflict=class_id,student_name", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateEnrollmentInSupabase(classId, studentName, patch) {
        if (isDemoMode()) {
            if (!classId || !studentName) return false;
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            const cls = (kur.classes || []).find(c => String(c.id) === String(classId));
            if (!cls || !Array.isArray(cls.students)) return true;
            const targetKey = String(studentName).toLowerCase();
            const std = cls.students.find(s =>
                (s.name && s.name.toLowerCase() === targetKey) ||
                (s.email && s.email.toLowerCase() === targetKey)
            );
            if (std) {
                Object.assign(std, patch);
                if (patch.video_score !== undefined) std.videoPresensiScore = Number(patch.video_score);
                if (patch.quiz_score !== undefined) std.quizScore = Number(patch.quiz_score);
                if (patch.checkpoint_score !== undefined) std.checkpointScore = Number(patch.checkpoint_score);
                if (patch.tugas_score !== undefined) std.tugasScore = Number(patch.tugas_score);
                if (patch.final_score !== undefined) std.avgScore = Number(patch.final_score);
                if (patch.progress_percent !== undefined) {
                    std.progress_percent = Number(patch.progress_percent);
                    std.progress = `${std.progress_percent}%`;
                }
                if (patch.mentoring_status !== undefined) std.mentoringStatus = patch.mentoring_status;
                if (patch.mentoring_notes !== undefined) std.mentoringNotes = patch.mentoring_notes;
                writeJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, kur);
            }
            return true;
        }
        if (!isSupabaseReady() || !classId || !studentName) return false;
        const res = await supabaseWrite(
            "student_enrollments",
            "PATCH",
            `?class_id=eq.${encodeURIComponent(classId)}&student_name=eq.${encodeURIComponent(studentName)}`,
            patch
        );
        return res.ok;
    }

    async function fetchStudentSubmissions(classId = null, studentName = null) {
        if (isDemoMode()) {
            const subs = readJsonLS(DEMO_STORAGE_KEYS.SUBMISSIONS, []);
            return (Array.isArray(subs) ? subs : []).filter(s => {
                if (classId && String(s.class_id) !== String(classId)) return false;
                if (studentName && String(s.student_name || "").toLowerCase() !== String(studentName).toLowerCase()) return false;
                return true;
            });
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return [];
        try {
            let url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/student_submissions?select=*&order=created_at.desc`;
            if (classId) url += `&class_id=eq.${encodeURIComponent(classId)}`;
            if (studentName) url += `&student_name=eq.${encodeURIComponent(studentName)}`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            return res.ok ? await res.json() : [];
        } catch (_) {
            return [];
        }
    }

    async function saveStudentSubmission(sub) {
        if (isDemoMode()) {
            if (!sub?.class_id || !sub?.student_name || !sub?.item_id) return false;
            const subs = readJsonLS(DEMO_STORAGE_KEYS.SUBMISSIONS, []);
            const newSub = {
                id: `sub_${Date.now()}`,
                class_id: String(sub.class_id),
                student_name: String(sub.student_name),
                item_id: String(sub.item_id),
                item_type: String(sub.item_type || "checkpoint"),
                item_title: String(sub.item_title || ""),
                score: sub.score === null || sub.score === undefined ? 0 : Number(sub.score),
                submission_data: sub.submission_data || {},
                mentor_feedback: sub.mentor_feedback || "",
                created_at: new Date().toISOString()
            };
            subs.unshift(newSub);
            writeJsonLS(DEMO_STORAGE_KEYS.SUBMISSIONS, subs);
            return true;
        }
        if (!isSupabaseReady() || !sub?.class_id || !sub?.student_name || !sub?.item_id) return false;
        const payload = {
            class_id: String(sub.class_id),
            student_name: String(sub.student_name),
            item_id: String(sub.item_id),
            item_type: String(sub.item_type || "checkpoint"),
            item_title: String(sub.item_title || ""),
            score: sub.score === null || sub.score === undefined ? 0 : Number(sub.score),
            submission_data: sub.submission_data || {},
            mentor_feedback: sub.mentor_feedback || ""
        };
        const res = await supabaseWrite("student_submissions", "POST", "", payload);
        return res.ok;
    }

    async function fetchComprehensionsFromSupabase() {
        if (isDemoMode()) {
            const list = readJsonLS(DEMO_STORAGE_KEYS.PEMAHAMAN, null);
            if (Array.isArray(list)) return list;
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { pemahaman: [] });
            return Array.isArray(kur.pemahaman) ? kur.pemahaman : [];
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return [];
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/comprehensions?select=*&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return [];
            const rows = await res.json();
            return rows.map(r => {
                const cj = r.content_json || {};
                return {
                    id: r.id,
                    type: r.type,
                    typeLabel: r.type_label || r.type,
                    title: r.title,
                    desc: r.description || "",
                    question: cj.question || (cj.questions && cj.questions[0] && cj.questions[0].text) || r.description || "",
                    options: cj.options || (cj.questions && cj.questions[0] && cj.questions[0].options) || undefined,
                    correctIndex: cj.correctIndex ?? (cj.questions && cj.questions[0] && cj.questions[0].correctIndex) ?? 0,
                    questions: cj.questions || undefined,
                    cards: cj.cards || undefined,
                    flashcardBack: cj.flashcardBack || (cj.cards && cj.cards[0] && cj.cards[0].back) || "",
                    rubrik: cj.rubrik || "",
                    deadline: cj.deadline || "",
                    format: cj.format || "",
                    linkedBab: cj.linkedBab || "",
                    submissions: cj.submissions || [],
                    created_at: r.created_at
                };
            });
        } catch (_) {
            return [];
        }
    }

    async function saveComprehensionToSupabase(item) {
        if (isDemoMode()) {
            if (!item?.id) return false;
            const list = readJsonLS(DEMO_STORAGE_KEYS.PEMAHAMAN, []);
            const idx = list.findIndex(x => String(x.id) === String(item.id));
            if (idx >= 0) list[idx] = { ...list[idx], ...item };
            else list.unshift(item);
            writeJsonLS(DEMO_STORAGE_KEYS.PEMAHAMAN, list);
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            kur.pemahaman = list;
            writeJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, kur);
            return true;
        }
        if (!isSupabaseReady() || !item?.id) return false;
        const contentJson = {
            question: item.question || item.desc || "",
            options: item.options || undefined,
            correctIndex: item.correctIndex ?? 0,
            questions: item.questions || undefined,
            cards: item.cards || undefined,
            flashcardBack: item.flashcardBack || undefined,
            rubrik: item.rubrik || undefined,
            deadline: item.deadline || undefined,
            format: item.format || undefined,
            linkedBab: item.linkedBab || undefined,
            submissions: item.submissions || []
        };
        const payload = {
            id: String(item.id),
            type: String(item.type || "Checkpoint"),
            type_label: String(item.typeLabel || item.type || "Checkpoint"),
            title: String(item.title || "Evaluasi"),
            description: String(item.desc || item.description || ""),
            content_json: contentJson
        };
        const res = await supabaseWrite("comprehensions", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function deleteComprehensionFromSupabase(id) {
        if (isDemoMode()) {
            if (!id) return false;
            const list = readJsonLS(DEMO_STORAGE_KEYS.PEMAHAMAN, []).filter(x => String(x.id) !== String(id));
            writeJsonLS(DEMO_STORAGE_KEYS.PEMAHAMAN, list);
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            kur.pemahaman = list;
            writeJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, kur);
            return true;
        }
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("comprehensions", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return res.ok;
    }

    async function fetchClassesWithModulesFromSupabase() {
        if (isDemoMode()) {
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [], pemahaman: [] });
            const pem = readJsonLS(DEMO_STORAGE_KEYS.PEMAHAMAN, null);
            const classes = Array.isArray(kur.classes) ? kur.classes : [];
            const pemahaman = Array.isArray(pem) ? pem : (Array.isArray(kur.pemahaman) ? kur.pemahaman : []);
            return { classes, pemahaman };
        }
        const [rawClasses, rawModules, rawEnrollments, rawComprehensions, rawSubmissions] = await Promise.all([
            fetchClassesFromSupabase(),
            fetchModulesFromSupabase(),
            fetchAllEnrollmentsFromSupabase(),
            fetchComprehensionsFromSupabase(),
            fetchStudentSubmissions()
        ]);
        const classesList = Array.isArray(rawClasses) ? rawClasses : [];
        const modulesList = Array.isArray(rawModules) ? rawModules : [];
        const enrollList = Array.isArray(rawEnrollments) ? rawEnrollments : [];
        const compList = Array.isArray(rawComprehensions) ? rawComprehensions : [];
        const subsList = Array.isArray(rawSubmissions) ? rawSubmissions : [];
        const compMap = new Map(compList.map(c => [String(c.id), c]));

        const assembled = classesList.map(c => {
            const clsModules = modulesList
                .filter(m => String(m.class_id) === String(c.id))
                .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

            const chapters = clsModules.map((m, idx) => {
                let parts = Array.isArray(m.videos_json) ? m.videos_json : [];
                if (parts.length === 0 && m.video_url) {
                    parts = [{
                        id: `${m.id}_v1`,
                        type: "video",
                        title: m.video_title || m.title || `Bab ${idx + 1}`,
                        videoUrl: m.video_url,
                        duration: "1:15",
                        part: m.part || "Part 1",
                        linkedQuizId: m.linked_quiz_id || "",
                        linkedQuizTitle: (m.linked_quiz_id && compMap.get(String(m.linked_quiz_id))?.title) || ""
                    }];
                }
                const linkedPart = parts.find(p => p.linkedQuizId);
                const resolvedQuizId = m.linked_quiz_id || (linkedPart && linkedPart.linkedQuizId) || "";
                const resolvedQuizTitle = (resolvedQuizId && compMap.get(String(resolvedQuizId))?.title) || (linkedPart && linkedPart.linkedQuizTitle) || "";

                return {
                    id: m.id,
                    title: m.title || `Bab ${idx + 1}`,
                    desc: m.description || "",
                    part: m.part || "Part 1",
                    linkedQuizId: resolvedQuizId,
                    linkedQuizTitle: resolvedQuizTitle,
                    parts: parts.map((p, pIdx) => ({
                        id: p.id || `${m.id}_p${pIdx + 1}`,
                        type: p.type || (p.videoUrl || p.video_url ? "video" : "checkpoint"),
                        title: p.title || `${m.title} (Part ${pIdx + 1})`,
                        desc: p.desc || "",
                        videoUrl: p.videoUrl || p.video_url || "",
                        duration: p.duration || "1:15",
                        part: p.part || `Part ${pIdx + 1}`,
                        linkedQuizId: p.linkedQuizId || (pIdx === 0 ? resolvedQuizId : ""),
                        linkedQuizTitle: p.linkedQuizTitle || (pIdx === 0 ? resolvedQuizTitle : "")
                    }))
                };
            });

            const clsEnrolls = enrollList.filter(e => String(e.class_id) === String(c.id));
            const students = clsEnrolls.map(e => {
                const stdSubs = subsList.filter(s => String(s.class_id) === String(c.id) && (s.student_name || "").toLowerCase() === (e.student_name || "").toLowerCase());
                const completedVideos = stdSubs.filter(s => s.item_type === "video_watch").map(s => ({
                    videoId: s.item_id,
                    videoTitle: s.item_title,
                    watchedAt: s.created_at
                }));
                const completedEvaluations = stdSubs.filter(s => s.item_type !== "video_watch").map(s => ({
                    quizId: s.item_id,
                    title: s.item_title,
                    type: s.item_type,
                    score: s.score,
                    submittedAt: s.created_at
                }));
                return {
                    id: e.id,
                    name: e.student_name,
                    email: e.student_email || "",
                    videoPresensiScore: Number(e.video_score || 0),
                    quizScore: Number(e.quiz_score || 0),
                    checkpointScore: Number(e.checkpoint_score || 0),
                    tugasScore: Number(e.tugas_score || 0),
                    avgScore: Number(e.final_score || 0),
                    progress: `${e.progress_percent || 0}%`,
                    progress_percent: Number(e.progress_percent || 0),
                    status: e.status || "Aktif",
                    mentoringStatus: e.mentoring_status || "",
                    mentoringNotes: e.mentoring_notes || "",
                    completedVideos,
                    completedEvaluations
                };
            });

            const totalPartsCount = chapters.reduce((acc, ch) => acc + (ch.parts ? ch.parts.length : 0), 0);
            return {
                id: c.id,
                name: c.name,
                desc: c.description || "",
                description: c.description || "",
                code: c.code || "KLS",
                category: c.category || "Umum",
                categories: c.category ? [c.category] : ["Umum"],
                thumbnail: c.thumbnail || "",
                mentor: c.instructor_name || "Mentor HHI",
                status: "Published",
                chaptersCount: chapters.length,
                materialsCount: totalPartsCount,
                studentsCount: students.length,
                chapters,
                students,
                created_at: c.created_at
            };
        });

        return { classes: assembled, pemahaman: compList };
    }

    async function fetchClassDiscussions(classId) {
        if (isDemoMode()) {
            if (!classId) return [];
            const map = readJsonLS(DEMO_STORAGE_KEYS.DISCUSSIONS, {});
            return Array.isArray(map[classId]) ? map[classId] : [];
        }
        const cfg = getConfig();
        if (!isSupabaseReady() || !classId) return [];
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/class_discussions?select=*&class_id=eq.${encodeURIComponent(classId)}&order=created_at.asc`, {
                headers: getSupabaseHeaders()
            });
            return res.ok ? await res.json() : [];
        } catch (_) {
            return [];
        }
    }

    async function saveClassDiscussion(item) {
        if (isDemoMode()) {
            if (!item?.class_id || !item?.message) return false;
            const map = readJsonLS(DEMO_STORAGE_KEYS.DISCUSSIONS, {});
            const list = Array.isArray(map[item.class_id]) ? map[item.class_id] : [];
            list.push({
                id: `disc_${Date.now()}`,
                class_id: String(item.class_id),
                sender_name: String(item.sender_name || "Pengguna"),
                sender_role: String(item.sender_role || "siswa"),
                type: String(item.type || "biasa"),
                message: String(item.message),
                created_at: new Date().toISOString()
            });
            map[item.class_id] = list;
            writeJsonLS(DEMO_STORAGE_KEYS.DISCUSSIONS, map);
            return true;
        }
        if (!isSupabaseReady() || !item?.class_id || !item?.message) return false;
        const payload = {
            class_id: String(item.class_id),
            sender_name: String(item.sender_name || "Pengguna"),
            sender_role: String(item.sender_role || "siswa"),
            type: String(item.type || "biasa"),
            message: String(item.message)
        };
        const res = await supabaseWrite("class_discussions", "POST", "", payload);
        return res.ok;
    }

    // ================= NILAI PER BAB & ENROLLMENT =================
    async function fetchChapterAssessments(classId) {
        if (isDemoMode()) {
            if (!classId) return [];
            const list = readJsonLS(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS, []);
            return (Array.isArray(list) ? list : []).filter(r => String(r.class_id) === String(classId));
        }
        const cfg = getConfig();
        if (!isSupabaseReady() || !classId) return null;
        try {
            const url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/chapter_assessments?select=*&class_id=eq.${encodeURIComponent(classId)}&order=updated_at.desc`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function fetchStudentEnrollments(classId) {
        if (isDemoMode()) {
            if (!classId) return [];
            const kur = readJsonLS(DEMO_STORAGE_KEYS.KURIKULUM, { classes: [] });
            const cls = (kur.classes || []).find(c => String(c.id) === String(classId));
            return (cls?.students || []).map(s => ({
                student_name: s.name,
                student_email: s.email || ""
            }));
        }
        const cfg = getConfig();
        if (!isSupabaseReady() || !classId) return null;
        try {
            const url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/student_enrollments?select=student_name,student_email&class_id=eq.${encodeURIComponent(classId)}&order=student_name.asc`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function saveChapterAssessment(assessment) {
        if (isDemoMode()) {
            if (!assessment?.class_id || !assessment?.chapter_id) return false;
            const list = readJsonLS(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS, []);
            const filtered = (Array.isArray(list) ? list : []).filter(r => !(
                String(r.class_id) === String(assessment.class_id) &&
                String(r.student_email || "") === String(assessment.student_email || "") &&
                String(r.student_name || "") === String(assessment.student_name || "") &&
                String(r.chapter_id) === String(assessment.chapter_id)
            ));
            filtered.push({
                class_id: assessment.class_id,
                student_name: assessment.student_name,
                student_email: assessment.student_email || "",
                chapter_id: assessment.chapter_id,
                chapter_title: assessment.chapter_title || "",
                score: assessment.score === "" || assessment.score === null ? null : Number(assessment.score),
                feedback: assessment.feedback || "",
                updated_at: new Date().toISOString()
            });
            writeJsonLS(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS, filtered);
            writeJsonLS(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS_ALT, filtered);
            return true;
        }
        if (!isSupabaseReady()) return false;
        const payload = {
            class_id: assessment.class_id,
            student_name: assessment.student_name,
            student_email: assessment.student_email || "",
            chapter_id: assessment.chapter_id,
            chapter_title: assessment.chapter_title || "",
            score: assessment.score === "" || assessment.score === null ? null : Number(assessment.score),
            feedback: assessment.feedback || "",
            updated_at: new Date().toISOString()
        };
        const res = await supabaseWrite("chapter_assessments", "POST", "?on_conflict=class_id,student_name,student_email,chapter_id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function deleteChapterAssessment(classId, studentEmail, chapterId) {
        if (isDemoMode()) {
            const list = readJsonLS(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS, []);
            const filtered = (Array.isArray(list) ? list : []).filter(r => !(
                String(r.class_id) === String(classId) &&
                String(r.student_email || "") === String(studentEmail || "") &&
                String(r.chapter_id) === String(chapterId)
            ));
            writeJsonLS(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS, filtered);
            writeJsonLS(DEMO_STORAGE_KEYS.CHAPTER_ASSESSMENTS_ALT, filtered);
            return true;
        }
        if (!isSupabaseReady()) return false;
        const query = `?class_id=eq.${encodeURIComponent(classId)}&student_email=eq.${encodeURIComponent(studentEmail || "")}&chapter_id=eq.${encodeURIComponent(chapterId)}`;
        const res = await supabaseWrite("chapter_assessments", "DELETE", query);
        return res.ok;
    }

    async function saveModuleToSupabase(moduleData) {
        if (isDemoMode()) return true;
        if (!isSupabaseReady()) return false;
        const payload = {
            ...moduleData,
            video_url: moduleData.video_url ? optimizeCloudinaryUrl(moduleData.video_url, "video") : "",
            videos_json: (moduleData.videos_json || []).map(v => ({
                ...v,
                ...(v.videoUrl || v.video_url ? {
                    videoUrl: optimizeCloudinaryUrl(v.videoUrl || v.video_url, "video"),
                    video_url: optimizeCloudinaryUrl(v.video_url || v.videoUrl, "video")
                } : {})
            }))
        };
        const res = await supabaseWrite("curriculum_modules", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateModuleInSupabase(id, updateData) {
        if (isDemoMode()) return true;
        if (!isSupabaseReady()) return false;
        const payload = {
            ...updateData,
            ...(updateData.video_url !== undefined ? { video_url: updateData.video_url ? optimizeCloudinaryUrl(updateData.video_url, "video") : "" } : {}),
            ...(Array.isArray(updateData.videos_json) ? {
                videos_json: updateData.videos_json.map(v => ({
                    ...v,
                    ...(v.videoUrl || v.video_url ? {
                        videoUrl: optimizeCloudinaryUrl(v.videoUrl || v.video_url, "video"),
                        video_url: optimizeCloudinaryUrl(v.video_url || v.videoUrl, "video")
                    } : {})
                }))
            } : {})
        };
        const res = await supabaseWrite("curriculum_modules", "PATCH", `?id=eq.${encodeURIComponent(id)}`, payload);
        return res.ok;
    }

    async function deleteModuleFromSupabase(id) {
        if (isDemoMode()) return true;
        if (!isSupabaseReady()) return false;
        const res = await supabaseWrite("curriculum_modules", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return res.ok;
    }

    // ================= 4. OPERASI TABEL VIDEO REELS & KOMENTAR (SUPABASE) =================
    function extractUserIdFromVideoId(vidId) {
        const str = String(vidId || "");
        const m = str.match(/^vid_u_([^_]+)_/);
        return m ? m[1] : "";
    }

    async function fetchCommentCountsMap() {
        if (isDemoMode()) {
            const vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []);
            const map = {};
            (Array.isArray(vids) ? vids : []).forEach(v => {
                map[String(v.id)] = Array.isArray(v.comments) ? v.comments.length : Number(v.commentsCount || 0);
            });
            return map;
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return {};
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/comments?select=video_id`, {
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return {};
            const rows = await res.json();
            const map = {};
            rows.forEach(r => {
                const k = String(r.video_id || "");
                if (k) map[k] = (map[k] || 0) + 1;
            });
            return map;
        } catch (_) {
            return {};
        }
    }

    async function fetchVideosFromSupabase(limit = 50, offset = 0, options = {}) {
        if (isDemoMode()) {
            let vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []);
            if (!Array.isArray(vids)) vids = [];
            if (options.publicOnly) {
                vids = vids.filter(v => {
                    const st = String(v.status || "approved").toLowerCase();
                    return st === "approved" || st === "published";
                });
            }
            return vids.slice(offset, offset + limit).map(v => ({
                ...v,
                commentsCount: Array.isArray(v.comments) ? v.comments.length : Number(v.commentsCount || 0)
            }));
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            let filterStr = "";
            if (options.publicOnly) {
                filterStr = "&or=(status.eq.approved,status.eq.published,status.is.null)";
            }
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/videos?select=*${filterStr}&order=created_at.desc&limit=${limit}&offset=${offset}`;
            const [res, commentCounts, usersRows] = await Promise.all([
                fetch(endpoint, { method: "GET", headers: getSupabaseHeaders() }),
                options.withCommentCounts ? fetchCommentCountsMap() : Promise.resolve({}),
                options.resolveAuthors ? fetchUsersFromSupabase({ localFallback: false }) : Promise.resolve(null)
            ]);
            if (!res.ok) return null;
            const data = await res.json();
            const usersById = new Map();
            if (Array.isArray(usersRows)) {
                usersRows.forEach(u => usersById.set(String(u.id), u));
            }
            return data.map((v) => {
                const embeddedUid = v.user_id || extractUserIdFromVideoId(v.id);
                const owner = embeddedUid ? usersById.get(String(embeddedUid)) : null;
                const fallbackRole = v.author_role || (owner && owner.role) || (String(v.id || "").includes("_std_") ? "peserta" : "mentor");
                const rawAuthor = v.author || (owner && (owner.full_name || owner.username)) || (fallbackRole === "peserta" ? "Peserta HHI" : "Mentor HHI");
                const rawHandle = (owner && owner.username)
                    ? `@${owner.username}`
                    : (rawAuthor.startsWith("@") ? rawAuthor : `@${rawAuthor.toLowerCase().replace(/[^a-z0-9]/g, "_")}`);

                return {
                    id: v.id,
                    title: v.title || "Video Pembelajaran",
                    description: v.description || "",
                    videoUrl: v.video_url,
                    user_id: embeddedUid || "",
                    author: rawAuthor,
                    authorHandle: rawHandle,
                    authorRole: String(fallbackRole).toLowerCase(),
                    isStudentUpload: Boolean(v.is_student_upload || String(fallbackRole).toLowerCase() === "peserta" || String(v.id || "").includes("_std_")),
                    status: v.status || "approved",
                    takedown_expires_at: v.takedown_expires_at || null,
                    category: v.category || "Umum",
                    hashtag: v.hashtag || "#hhiacademy",
                    orientation: v.orientation || "portrait",
                    likes: Number(v.likes || 0),
                    views: Number(v.views || 0),
                    commentsCount: commentCounts[String(v.id)] || 0,
                    isLiked: false,
                    comments: [],
                    created_at: v.created_at,
                    createdAt: v.created_at ? new Date(v.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "Baru saja"
                };
            });
        } catch (e) {
            return null;
        }
    }

    async function fetchCommentsForVideo(videoId, limit = 50) {
        if (isDemoMode()) {
            if (!videoId) return [];
            const vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []);
            const target = (Array.isArray(vids) ? vids : []).find(v => String(v.id) === String(videoId));
            return (target && Array.isArray(target.comments)) ? target.comments.slice(0, limit) : [];
        }
        const cfg = getConfig();
        if (!isSupabaseReady() || !videoId) return [];
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/comments?video_id=eq.${encodeURIComponent(videoId)}&order=created_at.desc&limit=${limit}`;
            const res = await fetch(endpoint, {
                method: "GET",
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return [];
            const data = await res.json();
            return data.map((c) => ({
                id: c.id,
                user: c.user_name || "Pengguna",
                text: c.comment_text,
                time: new Date(c.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
            }));
        } catch (e) {
            return [];
        }
    }

    async function saveVideoToSupabase(videoData) {
        if (isDemoMode()) {
            if (!videoData) return false;
            const vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []);
            const id = String(videoData.id || `vid_${Date.now()}`);
            const entry = {
                ...videoData,
                id,
                title: String(videoData.title || "Video Pembelajaran"),
                description: String(videoData.description || ""),
                videoUrl: videoData.videoUrl || videoData.video_url || "",
                author: String(videoData.author || videoData.mentor || "Kreator HHI"),
                mentor: String(videoData.mentor || videoData.author || "Kreator HHI"),
                authorHandle: videoData.authorHandle || `@${String(videoData.author || "kreator").toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
                authorRole: String(videoData.author_role || videoData.authorRole || "peserta").toLowerCase(),
                isStudentUpload: Boolean(videoData.is_student_upload ?? videoData.isStudentUpload),
                status: String(videoData.status || "approved"),
                category: String(videoData.category || "Umum"),
                hashtag: String(videoData.hashtag || "#hhiacademy"),
                orientation: String(videoData.orientation || "portrait"),
                likes: Number(videoData.likes || 0),
                views: Number(videoData.views || 0),
                comments: Array.isArray(videoData.comments) ? videoData.comments : [],
                commentsCount: Array.isArray(videoData.comments) ? videoData.comments.length : Number(videoData.commentsCount || 0),
                created_at: videoData.created_at || new Date().toISOString(),
                createdAt: videoData.createdAt || "Baru saja"
            };
            const idx = vids.findIndex(v => String(v.id) === id);
            if (idx >= 0) vids[idx] = { ...vids[idx], ...entry };
            else vids.unshift(entry);
            writeJsonLS(DEMO_STORAGE_KEYS.VIDEOS, vids);
            return true;
        }
        if (!isSupabaseReady() || !videoData) return false;
        const payload = {
            id: String(videoData.id),
            title: String(videoData.title || "Video Pembelajaran"),
            description: String(videoData.description || ""),
            video_url: optimizeCloudinaryUrl(videoData.videoUrl || videoData.video_url, "video"),
            user_id: String(videoData.user_id || ""),
            author: String(videoData.author || ""),
            author_role: String(videoData.author_role || videoData.authorRole || "peserta"),
            is_student_upload: Boolean(videoData.is_student_upload ?? videoData.isStudentUpload),
            status: String(videoData.status || "approved"),
            category: String(videoData.category || "Umum"),
            hashtag: String(videoData.hashtag || "#hhiacademy"),
            orientation: String(videoData.orientation || "portrait"),
            likes: Number(videoData.likes || 0),
            views: Number(videoData.views || 0)
        };
        const res = await supabaseWrite("videos", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateVideoInSupabase(id, titleOrPatch, description = null, videoUrl = null) {
        if (isDemoMode()) {
            if (!id) return false;
            const vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []);
            const idx = vids.findIndex(v => String(v.id) === String(id));
            if (idx >= 0) {
                if (titleOrPatch && typeof titleOrPatch === "object") {
                    Object.assign(vids[idx], titleOrPatch);
                    if (titleOrPatch.video_url && !titleOrPatch.videoUrl) vids[idx].videoUrl = titleOrPatch.video_url;
                } else {
                    if (titleOrPatch !== null && titleOrPatch !== undefined) vids[idx].title = titleOrPatch;
                    if (description !== null && description !== undefined) vids[idx].description = description;
                    if (videoUrl) vids[idx].videoUrl = videoUrl;
                }
                writeJsonLS(DEMO_STORAGE_KEYS.VIDEOS, vids);
            }
            return true;
        }
        if (!isSupabaseReady() || !id) return false;
        let payload = {};
        if (titleOrPatch && typeof titleOrPatch === "object") {
            payload = { ...titleOrPatch };
            if (payload.videoUrl && !payload.video_url) {
                payload.video_url = optimizeCloudinaryUrl(payload.videoUrl, "video");
                delete payload.videoUrl;
            }
        } else {
            if (titleOrPatch !== null && titleOrPatch !== undefined) payload.title = titleOrPatch;
            if (description !== null && description !== undefined) payload.description = description;
            if (videoUrl) payload.video_url = optimizeCloudinaryUrl(videoUrl, "video");
        }
        const res = await supabaseWrite("videos", "PATCH", `?id=eq.${encodeURIComponent(id)}`, payload);
        return res.ok;
    }

    async function deleteVideoFromSupabase(id) {
        if (isDemoMode()) {
            if (!id) return false;
            const vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []).filter(v => String(v.id) !== String(id));
            writeJsonLS(DEMO_STORAGE_KEYS.VIDEOS, vids);
            return true;
        }
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("videos", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return res.ok;
    }

    async function updateLikesInSupabase(id, likesCount) {
        if (isDemoMode()) {
            if (!id) return false;
            const vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []);
            const target = vids.find(v => String(v.id) === String(id));
            if (target) {
                target.likes = Number(likesCount || 0);
                writeJsonLS(DEMO_STORAGE_KEYS.VIDEOS, vids);
            }
            return true;
        }
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("videos", "PATCH", `?id=eq.${encodeURIComponent(id)}`, { likes: Number(likesCount || 0) });
        return res.ok;
    }

    async function incrementVideoViewsInSupabase(id, nextViews) {
        if (isDemoMode()) {
            if (!id) return false;
            const vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []);
            const target = vids.find(v => String(v.id) === String(id));
            if (target) {
                target.views = Number(nextViews || (Number(target.views || 0) + 1));
                writeJsonLS(DEMO_STORAGE_KEYS.VIDEOS, vids);
            }
            return true;
        }
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("videos", "PATCH", `?id=eq.${encodeURIComponent(id)}`, { views: Number(nextViews || 1) });
        return res.ok;
    }

    async function addCommentToSupabase(videoId, userName, commentText) {
        if (isDemoMode()) {
            if (!videoId || !commentText) return false;
            const vids = readJsonLS(DEMO_STORAGE_KEYS.VIDEOS, []);
            const target = vids.find(v => String(v.id) === String(videoId));
            if (target) {
                if (!Array.isArray(target.comments)) target.comments = [];
                target.comments.unshift({
                    id: `cmt_${Date.now()}`,
                    user: String(userName || "Pengguna"),
                    text: String(commentText),
                    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                });
                target.commentsCount = target.comments.length;
                writeJsonLS(DEMO_STORAGE_KEYS.VIDEOS, vids);
            }
            return true;
        }
        if (!isSupabaseReady() || !videoId || !commentText) return false;
        const res = await supabaseWrite("comments", "POST", "", {
            video_id: String(videoId),
            user_name: String(userName || "Pengguna"),
            comment_text: String(commentText)
        });
        return res.ok;
    }

    // ================= PENGUMUMAN REALTIME (ANNOUNCEMENTS + NOTIFICATIONS FALLBACK) =================
    async function fetchAnnouncementsFromSupabase() {
        if (isDemoMode()) {
            const list = readJsonLS(DEMO_STORAGE_KEYS.BROADCASTS, []);
            return Array.isArray(list) ? list : [];
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return [];
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/announcements?select=*&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (res.ok) {
                const rows = await res.json();
                return rows.map(r => ({
                    id: r.id,
                    title: r.title,
                    message: r.message,
                    target: r.target || "Semua Pengguna",
                    type: r.category || "Info Umum",
                    banner: Boolean(r.banner),
                    status: r.status || "Aktif",
                    author: r.author || "Super Admin",
                    time: r.created_at ? new Date(r.created_at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Baru saja",
                    created_at: r.created_at
                }));
            }
        } catch (_) {}

        // Fallback ke public.notifications (type = 'announcement') bila tabel announcements belum dibuat
        try {
            const res2 = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/notifications?type=eq.announcement&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (!res2.ok) return [];
            const rows2 = await res2.json();
            return rows2.map(n => {
                let parsed = null;
                try { parsed = JSON.parse(n.text); } catch (_) {}
                return {
                    id: n.id,
                    title: parsed?.title || "Pengumuman Sistem",
                    message: parsed?.message || n.text || "",
                    target: parsed?.target || "Semua Pengguna",
                    type: parsed?.category || "Info Umum",
                    banner: Boolean(parsed?.banner),
                    status: parsed?.status || "Aktif",
                    author: parsed?.author || "Super Admin",
                    time: n.created_at ? new Date(n.created_at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Baru saja",
                    created_at: n.created_at
                };
            });
        } catch (_) {
            return [];
        }
    }

    async function saveAnnouncementToSupabase(ann) {
        if (isDemoMode()) {
            if (!ann?.title || !ann?.message) return false;
            const list = readJsonLS(DEMO_STORAGE_KEYS.BROADCASTS, []);
            const id = String(ann.id || `ann_${Date.now()}`);
            const entry = {
                id,
                title: String(ann.title),
                message: String(ann.message),
                target: String(ann.target || "Semua Pengguna"),
                type: String(ann.type || ann.category || "Info Umum"),
                banner: Boolean(ann.banner),
                status: String(ann.status || "Aktif"),
                author: String(ann.author || "Super Admin"),
                time: ann.time || "Baru saja",
                created_at: ann.created_at || new Date().toISOString()
            };
            const idx = list.findIndex(b => String(b.id) === id);
            if (idx >= 0) list[idx] = { ...list[idx], ...entry };
            else list.unshift(entry);
            writeJsonLS(DEMO_STORAGE_KEYS.BROADCASTS, list);
            return true;
        }
        if (!isSupabaseReady() || !ann?.title || !ann?.message) return false;
        const id = String(ann.id || `ann_${Date.now()}`);
        const annPayload = {
            id,
            title: String(ann.title),
            message: String(ann.message),
            target: String(ann.target || "Semua Pengguna"),
            category: String(ann.type || ann.category || "Info Umum"),
            banner: Boolean(ann.banner),
            status: String(ann.status || "Aktif"),
            author: String(ann.author || "Super Admin")
        };
        const res = await supabaseWrite("announcements", "POST", "?on_conflict=id", annPayload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        // Selalu siarkan ke tabel public.notifications juga agar realtime listener di semua portal langsung menerima!
        const notifPayload = {
            id: id,
            type: "announcement",
            text: JSON.stringify({
                title: annPayload.title,
                message: annPayload.message,
                target: annPayload.target,
                category: annPayload.category,
                banner: annPayload.banner,
                status: annPayload.status,
                author: annPayload.author
            })
        };
        const resNotif = await supabaseWrite("notifications", "POST", "?on_conflict=id", notifPayload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok || resNotif.ok;
    }

    async function deleteAnnouncementFromSupabase(id) {
        if (isDemoMode()) {
            if (!id) return false;
            const list = readJsonLS(DEMO_STORAGE_KEYS.BROADCASTS, []).filter(b => String(b.id) !== String(id));
            writeJsonLS(DEMO_STORAGE_KEYS.BROADCASTS, list);
            return true;
        }
        if (!isSupabaseReady() || !id) return false;
        const r1 = await supabaseWrite("announcements", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        const r2 = await supabaseWrite("notifications", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return r1.ok || r2.ok;
    }

    async function fetchNotifsFromSupabase() {
        if (isDemoMode()) {
            const list = readJsonLS(DEMO_STORAGE_KEYS.NOTIFICATIONS, []);
            return Array.isArray(list) ? list : [];
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/notifications?order=created_at.desc`;
            const res = await fetch(endpoint, {
                method: "GET",
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return null;
            const data = await res.json();
            return data.map((n) => {
                let parsed = null;
                if (n.type === "announcement") {
                    try { parsed = JSON.parse(n.text); } catch (_) {}
                }
                return {
                    id: n.id,
                    type: n.type,
                    title: parsed?.title || (n.type === "announcement" ? "Pengumuman Super Admin" : undefined),
                    text: parsed?.message || n.text,
                    target: parsed?.target || "Semua Pengguna",
                    banner: Boolean(parsed?.banner),
                    status: parsed?.status || "Aktif",
                    time: new Date(n.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                };
            });
        } catch (e) {
            return null;
        }
    }

    // ================= PUSAT NOTIFIKASI TERPADU (MENTOR & PESERTA) =================
    async function getRoleNotifications(role) {
        const key = `hhi_notifs_${role}`;
        let localData = [];
        try {
            const raw = localStorage.getItem(key);
            if (raw) localData = JSON.parse(raw);
            if (!Array.isArray(localData)) localData = [];
        } catch (e) {
            localData = [];
        }

        // Bersihkan seed notif lama yang statis
        localData = localData.filter(n => !/^notif(?:_[mp])?_[1-7]$/.test(String(n.id || "")));

        if (isDemoMode()) {
            return localData;
        }

        try {
            const sbNotifs = await fetchNotifsFromSupabase();
            if (sbNotifs && Array.isArray(sbNotifs) && sbNotifs.length > 0) {
                const existingIds = new Set(localData.map(n => n.id));
                sbNotifs.filter(n => !/^notif(?:_[mp])?_[1-7]$/.test(String(n.id || ""))).forEach(n => {
                    if (!existingIds.has(n.id)) {
                        localData.unshift({
                            id: n.id,
                            role: role,
                            type: n.type || "system",
                            icon: n.type === "comment" ? "💬" : (n.type === "task" ? "📑" : (n.type === "announcement" ? "📢" : "🔔")),
                            title: n.title || (n.type === "announcement" ? "Pengumuman Resmi" : "Notifikasi Baru"),
                            message: n.text || n.message || "",
                            time: n.time || "Baru saja",
                            timestamp: Date.now(),
                            isRead: false
                        });
                        existingIds.add(n.id);
                    }
                });
                try { localStorage.setItem(key, JSON.stringify(localData.slice(0, 60))); } catch (e) {}
            }
        } catch (e) {}

        return localData;
    }

    function markRoleNotificationsAsRead(role) {
        const key = `hhi_notifs_${role}`;
        try {
            const raw = localStorage.getItem(key);
            if (raw) {
                const list = JSON.parse(raw);
                list.forEach(n => n.isRead = true);
                localStorage.setItem(key, JSON.stringify(list));
                window.dispatchEvent(new CustomEvent("hhi_notif_changed", { detail: { role, unreadCount: 0 } }));
                return list;
            }
        } catch (e) {}
        return [];
    }

    function addRoleNotification(role, notifItem) {
        const key = `hhi_notifs_${role}`;
        let list = [];
        try {
            const raw = localStorage.getItem(key);
            if (raw) list = JSON.parse(raw);
        } catch (e) {}

        const newItem = {
            id: notifItem.id || "notif_" + Date.now(),
            role: role,
            type: notifItem.type || "system",
            icon: notifItem.icon || (notifItem.type === "comment" ? "💬" : (notifItem.type === "like" ? "❤️" : "🔔")),
            title: notifItem.title || "Notifikasi Baru",
            message: notifItem.message || notifItem.text || "",
            time: "Baru saja",
            timestamp: Date.now(),
            isRead: false
        };

        list.unshift(newItem);
        try {
            localStorage.setItem(key, JSON.stringify(list));
        } catch (e) {}

        const unreadCount = list.filter(n => !n.isRead).length;
        window.dispatchEvent(new CustomEvent("hhi_notif_changed", { detail: { role, unreadCount, newItem } }));
        return newItem;
    }

    // ================= 4B. PERSISTENSI INTERAKSI: LIKES, SAVES & FOLLOWS (SUPABASE) =================
    async function fetchUserInteractions(userId) {
        const result = {
            likedReelIds: new Set(),
            savedReelIds: new Set(),
            followedHandles: new Set()
        };
        if (!userId) return result;

        if (isDemoMode()) {
            const store = readJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, {});
            const userStore = store[String(userId)] || {};
            (userStore.liked || []).forEach(id => result.likedReelIds.add(id));
            (userStore.saved || []).forEach(id => result.savedReelIds.add(id));
            (userStore.followed || []).forEach(h => result.followedHandles.add(h));
            return result;
        }

        const cfg = getConfig();
        if (!isSupabaseReady()) return result;

        try {
            const headers = getSupabaseHeaders();
            const [likesRes, savesRes, followsRes] = await Promise.all([
                fetch(`${cfg.supabaseUrl}/rest/v1/reel_likes?user_id=eq.${encodeURIComponent(userId)}&select=reel_id`, { headers }),
                fetch(`${cfg.supabaseUrl}/rest/v1/reel_saves?user_id=eq.${encodeURIComponent(userId)}&select=reel_id`, { headers }),
                fetch(`${cfg.supabaseUrl}/rest/v1/mentor_follows?user_id=eq.${encodeURIComponent(userId)}&select=mentor_handle`, { headers })
            ]);

            if (likesRes.ok) {
                const data = await likesRes.json();
                data.forEach(r => result.likedReelIds.add(r.reel_id));
            }
            if (savesRes.ok) {
                const data = await savesRes.json();
                data.forEach(r => result.savedReelIds.add(r.reel_id));
            }
            if (followsRes.ok) {
                const data = await followsRes.json();
                data.forEach(r => result.followedHandles.add(r.mentor_handle));
            }
        } catch (e) {
            console.warn("[CloudService] Gagal fetch user interactions:", e);
        }
        return result;
    }

    async function fetchUserFollows(userId) {
        if (isDemoMode()) {
            if (!userId) return [];
            const store = readJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, {});
            return Array.isArray(store[String(userId)]?.userFollows) ? store[String(userId)].userFollows : [];
        }
        const cfg = getConfig();
        if (!isSupabaseReady() || !userId) return [];
        try { const res = await fetch(`${cfg.supabaseUrl}/rest/v1/user_follows?follower_id=eq.${encodeURIComponent(userId)}&select=followed_id`, { headers: getSupabaseHeaders() }); return res.ok ? (await res.json()).map(r => r.followed_id) : []; } catch (_) { return []; }
    }

    async function toggleUserFollow(followerId, followedId, isFollowing) {
        if (isDemoMode()) {
            if (!followerId || !followedId || followerId === followedId) return false;
            const store = readJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, {});
            const u = store[String(followerId)] || {};
            const set = new Set(u.userFollows || []);
            if (isFollowing) set.add(followedId);
            else set.delete(followedId);
            u.userFollows = Array.from(set);
            store[String(followerId)] = u;
            writeJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, store);
            return true;
        }
        const cfg = getConfig();
        if (!isSupabaseReady() || !followerId || !followedId || followerId === followedId) return false;
        try {
            const query = `follower_id=eq.${encodeURIComponent(followerId)}&followed_id=eq.${encodeURIComponent(followedId)}`;
            const res = isFollowing ? await fetch(`${cfg.supabaseUrl}/rest/v1/user_follows`, { method: "POST", headers: getSupabaseHeaders(), body: JSON.stringify({ follower_id: followerId, followed_id: followedId }) }) : await fetch(`${cfg.supabaseUrl}/rest/v1/user_follows?${query}`, { method: "DELETE", headers: getSupabaseHeaders() });
            return res.ok;
        } catch (_) { return false; }
    }

    async function toggleReelLike(reelId, userId, isLiked) {
        if (!reelId || !userId) return false;
        if (isDemoMode()) {
            const store = readJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, {});
            const u = store[String(userId)] || {};
            const set = new Set(u.liked || []);
            if (isLiked) set.add(reelId);
            else set.delete(reelId);
            u.liked = Array.from(set);
            store[String(userId)] = u;
            writeJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, store);
            return true;
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return true;

        try {
            const headers = getSupabaseHeaders();
            if (isLiked) {
                await fetch(`${cfg.supabaseUrl}/rest/v1/reel_likes`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ user_id: userId, reel_id: reelId })
                });
            } else {
                await fetch(`${cfg.supabaseUrl}/rest/v1/reel_likes?user_id=eq.${encodeURIComponent(userId)}&reel_id=eq.${encodeURIComponent(reelId)}`, {
                    method: "DELETE",
                    headers
                });
            }
            return true;
        } catch (e) {
            console.warn("[CloudService] toggleReelLike error:", e);
            return false;
        }
    }

    async function toggleReelSave(reelId, userId, isSaved) {
        if (!reelId || !userId) return false;
        if (isDemoMode()) {
            const store = readJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, {});
            const u = store[String(userId)] || {};
            const set = new Set(u.saved || []);
            if (isSaved) set.add(reelId);
            else set.delete(reelId);
            u.saved = Array.from(set);
            store[String(userId)] = u;
            writeJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, store);
            return true;
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return true;

        try {
            const headers = getSupabaseHeaders();
            if (isSaved) {
                await fetch(`${cfg.supabaseUrl}/rest/v1/reel_saves`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ user_id: userId, reel_id: reelId })
                });
            } else {
                await fetch(`${cfg.supabaseUrl}/rest/v1/reel_saves?user_id=eq.${encodeURIComponent(userId)}&reel_id=eq.${encodeURIComponent(reelId)}`, {
                    method: "DELETE",
                    headers
                });
            }
            return true;
        } catch (e) {
            console.warn("[CloudService] toggleReelSave error:", e);
            return false;
        }
    }

    async function toggleMentorFollow(mentorHandle, userId, isFollowing) {
        if (!mentorHandle || !userId) return false;
        if (isDemoMode()) {
            const store = readJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, {});
            const u = store[String(userId)] || {};
            const set = new Set(u.followed || []);
            if (isFollowing) set.add(mentorHandle);
            else set.delete(mentorHandle);
            u.followed = Array.from(set);
            store[String(userId)] = u;
            writeJsonLS(DEMO_STORAGE_KEYS.INTERACTIONS, store);
            return true;
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return true;

        try {
            const headers = getSupabaseHeaders();
            if (isFollowing) {
                await fetch(`${cfg.supabaseUrl}/rest/v1/mentor_follows`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ user_id: userId, mentor_handle: mentorHandle })
                });
            } else {
                await fetch(`${cfg.supabaseUrl}/rest/v1/mentor_follows?user_id=eq.${encodeURIComponent(userId)}&mentor_handle=eq.${encodeURIComponent(mentorHandle)}`, {
                    method: "DELETE",
                    headers
                });
            }
            return true;
        } catch (e) {
            console.warn("[CloudService] toggleMentorFollow error:", e);
            return false;
        }
    }

    // ================= REALTIME NOTIFICATION & LIVE INTERACTION LISTENER =================
    function subscribeToTables(tableHandlersMap) {
        if (isDemoMode()) {
            console.log("[CloudService] Sandbox Mode aktif: Langganan multi-tabel Supabase dilewati.");
            return null;
        }
        const sb = getSupabaseClient();
        if (!sb || !tableHandlersMap || typeof tableHandlersMap !== "object") return null;
        try {
            const channelName = `realtime_multi_${Math.random().toString(36).substring(2, 8)}`;
            let ch = sb.channel(channelName);
            Object.entries(tableHandlersMap).forEach(([table, cb]) => {
                if (typeof cb === "function") {
                    ch = ch.on("postgres_changes", { event: "*", schema: "public", table }, (payload) => {
                        if (isDemoMode()) return;
                        cb(payload);
                    });
                }
            });
            ch.subscribe();
            return ch;
        } catch (err) {
            console.warn("[CloudService] subscribeToTables error:", err);
            return null;
        }
    }

    function initRealtimeNotificationListener(onNotifCallback) {
        if (isDemoMode()) {
            console.log("[CloudService] Sandbox Mode aktif: Realtime notification listener dilewati.");
            return null;
        }
        const sb = getSupabaseClient();
        if (!sb) {
            console.log("[CloudService] Menunggu inisialisasi Supabase client untuk WebSocket Realtime...");
            return null;
        }

        try {
            const channelName = `realtime_hhi_${Math.random().toString(36).substring(2, 7)}`;
            const channel = sb.channel(channelName)
                .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications" }, (payload) => {
                    if (isDemoMode()) return;
                    const notif = payload.new || {};
                    let parsedTitle = notif.title || "Notifikasi Baru";
                    let parsedMsg = notif.text || notif.message || "Aktivitas baru tercatat di platform.";
                    if (notif.type === "announcement" && notif.text) {
                        try {
                            const parsed = JSON.parse(notif.text);
                            parsedTitle = parsed.title || "Pengumuman Super Admin";
                            parsedMsg = parsed.message || parsedMsg;
                        } catch (_) {}
                    }
                    if (typeof onNotifCallback === "function") {
                        onNotifCallback({
                            id: notif.id,
                            type: notif.type || "info",
                            title: parsedTitle,
                            message: parsedMsg,
                            timestamp: new Date()
                        });
                    }
                    window.dispatchEvent(new CustomEvent("hhi_realtime_notif", {
                        detail: { ...notif, title: parsedTitle, message: parsedMsg }
                    }));
                })
                .on("postgres_changes", { event: "INSERT", schema: "public", table: "reel_likes" }, (payload) => {
                    window.dispatchEvent(new CustomEvent("hhi_realtime_like", { detail: payload.new }));
                })
                .on("postgres_changes", { event: "INSERT", schema: "public", table: "comments" }, (payload) => {
                    window.dispatchEvent(new CustomEvent("hhi_realtime_comment", { detail: payload.new }));
                })
                .subscribe();

            return channel;
        } catch (err) {
            console.warn("[CloudService] Realtime subscription error:", err);
            return null;
        }
    }

    // ================= 5. OPERASI TABEL PENGGUNA & AUTENTIKASI (3 ROLE) =================
    const AUTH_SESSION_KEY = "hhi_auth_user";
    const USERS_LOCAL_KEY = "hhi_users_db_v1";

    const DEFAULT_USERS = [
        {
            id: "usr_admin",
            full_name: "Super Admin HHI",
            username: "admin",
            email: "admin@hilal.institute",
            password_hash: "admin123",
            role: "admin",
            status: "Aktif",
            avatar: "👑",
            bio: "Super Admin Kendali Penuh Sistem HHI Academy"
        },
        {
            id: "usr_mentor_01",
            full_name: "Kreator Reels (Mentor)",
            username: "mentor",
            email: "mentor@hilal.institute",
            password_hash: "mentor123",
            role: "mentor",
            status: "Aktif",
            avatar: "👨‍🏫",
            bio: "Pengampu Kurikulum Advokasi & Kebijakan Publik HHI Academy"
        },
        {
            id: "usr_peserta",
            full_name: "Hilal Hilmawan (Siswa)",
            username: "peserta",
            email: "peserta@hilal.institute",
            password_hash: "peserta123",
            role: "peserta",
            status: "Aktif",
            avatar: "👨‍🎓",
            bio: "Mahasiswa Semester 7 • Program Studi Advokasi & Komunikasi Digital"
        }
    ];

    function getLocalUsers() {
        try {
            if (isDemoMode()) {
                const demoRaw = localStorage.getItem(DEMO_STORAGE_KEYS.USERS);
                if (demoRaw) return JSON.parse(demoRaw);
            }
            const raw = localStorage.getItem(USERS_LOCAL_KEY);
            if (!raw) {
                localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(DEFAULT_USERS));
                return DEFAULT_USERS;
            }
            return JSON.parse(raw);
        } catch (e) {
            return DEFAULT_USERS;
        }
    }

    function saveLocalUsers(users) {
        localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(users));
        if (isDemoMode()) {
            writeJsonLS(DEMO_STORAGE_KEYS.USERS, users);
        }
    }

    function getCurrentUser() {
        try {
            const raw = localStorage.getItem(AUTH_SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function setCurrentUser(user) {
        if (!user) {
            localStorage.removeItem(AUTH_SESSION_KEY);
            localStorage.removeItem("hhi_student_profile");
        } else {
            localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
        }
    }

    async function logoutUser() {
        // Hapus sesi lokal sebelum meminta Supabase signOut agar navigasi login tidak
        // mengulang sesi lama jika permintaan jaringan lambat atau gagal.
        localStorage.removeItem(AUTH_SESSION_KEY);
        try {
            const sb = getSupabaseClient();
            if (sb && sb.auth && typeof sb.auth.signOut === "function") {
                Promise.resolve(sb.auth.signOut()).catch((e) => {
                    console.warn("[CloudService] Supabase signOut error:", e);
                });
            }
        } catch (e) {
            console.warn("[CloudService] Supabase signOut error:", e);
        }
    }

    async function verifyCurrentSession() {
        const user = getCurrentUser();
        if (!user) return false;
        if (isDemoMode()) return true;

        // Jika user login via Supabase Auth resmi, verifikasi integritas session token
        if (user.auth_source === "supabase_auth" || user.auth_token) {
            const sb = getSupabaseClient();
            if (sb && sb.auth && typeof sb.auth.getSession === "function") {
                try {
                    const { data, error } = await sb.auth.getSession();
                    if (error || !data || !data.session) {
                        console.warn("[CloudService] Token sesi Supabase Auth telah kadaluwarsa.");
                        return false;
                    }
                    if (data.session.user.id !== user.id) {
                        console.warn("[CloudService] ID Sesi tidak cocok dengan pengguna aktif (potensi spoofing).");
                        return false;
                    }
                    return true;
                } catch (e) {
                    return false;
                }
            }
        }
        // Fallback untuk sesi demo lokal
        return true;
    }

    async function fetchUsersFromSupabase(options = {}) {
        if (isDemoMode()) {
            const users = readJsonLS(DEMO_STORAGE_KEYS.USERS, []);
            return Array.isArray(users) ? users : [];
        }
        const useLocalFallback = options.localFallback !== false;
        const cfg = getConfig();
        if (isSupabaseReady()) {
            try {
                const res = await fetch(`${cfg.supabaseUrl}/rest/v1/users?select=id,full_name,username,email,phone,role,angkatan,avatar,bio,status,portfolio_url,created_at&order=created_at.asc`, {
                    headers: getSupabaseHeaders()
                });
                if (res.ok) {
                    return await res.json();
                }
                console.warn("[CloudService] Gagal mengambil pengguna Supabase:", res.status, await res.text());
            } catch (e) {
                console.warn("[CloudService] Gagal mengambil pengguna Supabase:", e);
            }
        }
        return useLocalFallback ? getLocalUsers() : null;
    }

    async function loginUser(usernameOrEmail, password) {
        const cleanInput = (usernameOrEmail || "").trim().toLowerCase();
        const cleanPass = (password || "").trim();

        if (isDemoMode()) {
            const demoUsers = getLocalUsers();
            const foundDemo = demoUsers.find((u) =>
                ((u.username || "").toLowerCase() === cleanInput || (u.email || "").toLowerCase() === cleanInput) &&
                (u.password_hash === cleanPass || u.password === cleanPass)
            );
            if (foundDemo) {
                const roleLower = (foundDemo.role || "peserta").toLowerCase();
                const demoSession = {
                    id: foundDemo.id,
                    full_name: foundDemo.full_name || foundDemo.nama || foundDemo.username,
                    username: foundDemo.username,
                    email: foundDemo.email,
                    role: roleLower,
                    status: foundDemo.status || "Aktif",
                    avatar: foundDemo.avatar || (roleLower === "admin" ? "👑" : roleLower === "mentor" ? "👨‍🏫" : "👨‍🎓"),
                    angkatan: foundDemo.angkatan || "Angkatan 7",
                    bio: foundDemo.bio || "",
                    auth_source: "demo_sandbox"
                };
                setCurrentUser(demoSession);
                return { success: true, user: demoSession, source: "demo_sandbox" };
            }
            return { success: false, message: "Email/Username atau Kata Sandi tidak cocok pada Mode Simulasi." };
        }

        // Pemetaan email resmi akun demo bila user memasukkan username
        let targetEmail = cleanInput;
        if (!cleanInput.includes("@")) {
            if (cleanInput === "admin") targetEmail = "admin@hilal.institute";
            else if (cleanInput === "mentor") targetEmail = "mentor@hilal.institute";
            else if (cleanInput === "peserta") targetEmail = "peserta@hilal.institute";
            else {
                // Cari email berdasarkan username di Supabase users
                try {
                    const cfg = getConfig();
                    const checkRes = await fetch(`${cfg.supabaseUrl}/rest/v1/users?username=ilike.${encodeURIComponent(cleanInput)}&select=email`, {
                        headers: getSupabaseHeaders()
                    });
                    if (checkRes.ok) {
                        const checkData = await checkRes.json();
                        if (checkData && checkData.length > 0 && checkData[0].email) {
                            targetEmail = checkData[0].email;
                        }
                    }
                } catch (e) {}
            }
        }

        // 1. Coba Autentikasi Menggunakan Supabase Auth Resmi (Encrypted Session & JWT)
        const sb = getSupabaseClient();
        if (sb && sb.auth && typeof sb.auth.signInWithPassword === "function") {
            try {
                const { data: authData, error: authErr } = await sb.auth.signInWithPassword({
                    email: targetEmail,
                    password: cleanPass
                });

                if (!authErr && authData && authData.user) {
                    // Ambil detail profil pengguna dari public.users
                    let profile = null;
                    try {
                        const { data: pData } = await sb.from("users").select("*").eq("id", authData.user.id).maybeSingle();
                        profile = pData;
                    } catch (pErr) {}

                    const meta = authData.user.user_metadata || {};
                    const role = (profile?.role || meta.role || "peserta").toLowerCase();
                    const status = profile?.status || meta.status || "Aktif";

                    const sessionUser = {
                        id: authData.user.id,
                        full_name: profile?.full_name || meta.full_name || targetEmail.split("@")[0],
                        username: profile?.username || meta.username || targetEmail.split("@")[0],
                        email: authData.user.email,
                        role: role,
                        status: status,
                        avatar: profile?.avatar || meta.avatar || (role === "admin" ? "👑" : role === "mentor" ? "👨‍🏫" : "👨‍🎓"),
                        angkatan: profile?.angkatan || meta.angkatan || "2026",
                        auth_token: authData.session?.access_token || null,
                        auth_source: "supabase_auth"
                    };

                    setCurrentUser(sessionUser);
                    return { success: true, user: sessionUser, source: "supabase_auth" };
                } else if (authErr) {
                    console.log("[CloudService] Supabase Auth signIn info:", authErr.message);
                }
            } catch (authException) {
                console.warn("[CloudService] Supabase Auth exception:", authException);
            }
        }

        // 2. Coba Autentikasi Menggunakan Database Cloud Supabase (public.users)
        if (isSupabaseReady()) {
            try {
                const cfg = getConfig();
                const q = `or=(username.ilike.${encodeURIComponent(cleanInput)},email.ilike.${encodeURIComponent(cleanInput)},email.ilike.${encodeURIComponent(targetEmail)})`;
                const dbRes = await fetch(`${cfg.supabaseUrl}/rest/v1/users?${q}&select=*`, {
                    headers: getSupabaseHeaders()
                });
                if (dbRes.ok) {
                    const dbUsers = await dbRes.json();
                    if (dbUsers && Array.isArray(dbUsers) && dbUsers.length > 0) {
                        const hashedPass = await hashPasswordSHA256(cleanPass);
                        const matched = dbUsers.find((u) =>
                            (u.password_hash === cleanPass || u.password === cleanPass || (u.password_hash && u.password_hash === hashedPass))
                        );
                        if (matched) {
                            const role = (matched.role || "peserta").toLowerCase();
                            const sessionUser = {
                                id: matched.id,
                                full_name: matched.full_name || matched.nama || matched.username,
                                username: matched.username,
                                email: matched.email,
                                role: role,
                                status: matched.status || "Aktif",
                                avatar: matched.avatar || (role === "admin" ? "👑" : role === "mentor" ? "👨‍🏫" : "👨‍🎓"),
                                angkatan: matched.angkatan || "2026",
                                auth_source: "supabase_db"
                            };
                            setCurrentUser(sessionUser);
                            return { success: true, user: sessionUser, source: "supabase_db" };
                        }
                    }
                }
            } catch (dbErr) {
                console.warn("[CloudService] Supabase users table query error:", dbErr);
            }
        }

        // 3. Fallback Autentikasi Pengguna Demo Lokal (Offline Resilience)
        const localUsers = getLocalUsers();
        const found = localUsers.find((u) =>
            (u.username.toLowerCase() === cleanInput || u.email.toLowerCase() === cleanInput || (u.email && u.email.toLowerCase() === targetEmail)) &&
            (u.password_hash === cleanPass || u.password === cleanPass)
        );

        if (found) {
            const demoUser = {
                id: found.id,
                full_name: found.full_name || found.nama || found.username,
                username: found.username,
                email: found.email,
                role: (found.role || "peserta").toLowerCase(),
                status: found.status || "Aktif",
                avatar: found.avatar || (found.role === "admin" ? "👑" : found.role === "mentor" ? "👨‍🏫" : "👨‍🎓"),
                angkatan: found.angkatan || "2026",
                auth_source: "local_demo"
            };
            setCurrentUser(demoUser);
            return { success: true, user: demoUser, source: "local_demo" };
        }

        return { success: false, message: "Email/Username atau Kata Sandi salah." };
    }

    // Helper Hashing Password SHA-256 (Kriptografis Standar Web Crypto)
    async function hashPasswordSHA256(password) {
        if (!password) return "sha256_empty";
        try {
            if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
                const encoder = new TextEncoder();
                const data = encoder.encode(password);
                const hashBuffer = await crypto.subtle.digest("SHA-256", data);
                const hashArray = Array.from(new Uint8Array(hashBuffer));
                return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
            }
        } catch (e) {
            console.warn("[CloudService] WebCrypto SHA-256 fallback:", e);
        }
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        for (let i = 0; i < password.length; i++) {
            const ch = password.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
        h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
        h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
        return "sha256_" + hex.padStart(16, "0");
    }

    async function registerUser(userData) {
        const cleanUsername = (userData.username || "").trim().toLowerCase();
        const cleanEmail = (userData.email || "").trim().toLowerCase();
        const cleanPass = (userData.password || "123456").trim();
        const roleClean = (userData.role || "peserta").toLowerCase();
        const statusInitial = roleClean === "mentor" ? "Pending" : "Aktif";
        const passwordHash = await hashPasswordSHA256(cleanPass);

        const now = new Date();
        const chronologicalId = `usr_${now.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)}_${Math.random().toString(36).slice(2, 6).padEnd(4, "0").toUpperCase()}`;
        const newUser = {
            id: chronologicalId,
            full_name: userData.full_name || "Pengguna Baru",
            username: cleanUsername,
            email: cleanEmail,
            password: cleanPass,
            password_hash: passwordHash,
            phone: userData.phone || "",
            role: roleClean,
            angkatan: userData.angkatan || "2026",
            avatar: userData.avatar || (roleClean === "mentor" ? "👨‍🏫" : "👨‍🎓"),
            bio: userData.bio || `Pengguna HHI Academy Angkatan ${userData.angkatan || '2026'}`,
            status: statusInitial,
            portfolio_url: userData.portfolio_url || "",
            created_at: now.toISOString(),
            updated_at: now.toISOString()
        };

        // 1. Registrasi Akun ke Supabase Auth Resmi (Password terenkripsi kriptografis)
        if (isDemoMode()) {
            const demoUsers = getLocalUsers();
            demoUsers.push({
                ...newUser,
                nama: newUser.full_name,
                password_hash: cleanPass
            });
            saveLocalUsers(demoUsers);
            return { success: true, user: newUser, source: "demo_sandbox" };
        }
        const sb = getSupabaseClient();
        if (sb && sb.auth && typeof sb.auth.signUp === "function") {
            try {
                const { data: regAuth, error: regErr } = await sb.auth.signUp({
                    email: cleanEmail,
                    password: cleanPass,
                    options: {
                        data: {
                            full_name: newUser.full_name,
                            username: cleanUsername,
                            role: roleClean,
                            status: statusInitial,
                            angkatan: newUser.angkatan,
                            avatar: newUser.avatar,
                            portfolio_url: newUser.portfolio_url
                        }
                    }
                });

                if (regErr) {
                    let errMsg = regErr.message || "Supabase menolak pendaftaran.";
                    if (errMsg.toLowerCase().includes("after 15 seconds") || errMsg.toLowerCase().includes("rate limit") || errMsg.toLowerCase().includes("over_email_send_rate_limit") || errMsg.toLowerCase().includes("too many requests")) {
                        errMsg = "Terlalu banyak percobaan, silakan tunggu 15 detik lalu coba lagi.";
                    }
                    return { success: false, message: errMsg };
                }
                if (!regAuth || !regAuth.user) {
                    return { success: false, message: "Supabase tidak mengembalikan data akun baru." };
                }
                if (regAuth.user.identities && regAuth.user.identities.length === 0) {
                    return { success: false, message: "Email tersebut sudah terdaftar." };
                }
                if (regAuth && regAuth.user) {
                    // Simpan profil ke public.users (password_hash selalu terisi, jangan pernah null)
                    const { error: profileError } = await sb.from("users").upsert({
                            id: newUser.id,
                            full_name: newUser.full_name,
                            username: cleanUsername,
                            email: cleanEmail,
                            password_hash: passwordHash,
                            phone: newUser.phone,
                            role: roleClean,
                            angkatan: newUser.angkatan,
                            avatar: newUser.avatar,
                            bio: newUser.bio,
                            status: statusInitial,
                            portfolio_url: optimizeCloudinaryUrl(newUser.portfolio_url, "image"),
                            created_at: newUser.created_at,
                            updated_at: newUser.updated_at
                        });
                    if (profileError) {
                        console.warn("[CloudService] Upsert profile error:", profileError);
                        return { success: false, message: profileError.message || "Profil gagal disimpan ke Supabase." };
                    }
                } else {
                    return { success: false, message: "Pendaftaran Supabase gagal." };
                }
            } catch (authRegErr) {
                console.warn("[CloudService] Supabase signUp exception:", authRegErr);
                let catchMsg = authRegErr.message || "Koneksi pendaftaran Supabase gagal.";
                if (catchMsg.toLowerCase().includes("after 15 seconds") || catchMsg.toLowerCase().includes("rate limit") || catchMsg.toLowerCase().includes("over_email_send_rate_limit") || catchMsg.toLowerCase().includes("too many requests")) {
                    catchMsg = "Terlalu banyak percobaan, silakan tunggu 15 detik lalu coba lagi.";
                }
                return { success: false, message: catchMsg };
            }
        } else {
            return { success: false, message: "Layanan Supabase tidak tersedia. Periksa koneksi dan konfigurasi." };
        }

        return { success: true, user: newUser };
    }

    async function createUserInSupabase(userData) {
        if (isDemoMode()) {
            if (!userData) return false;
            const users = readJsonLS(DEMO_STORAGE_KEYS.USERS, []);
            const now = new Date().toISOString();
            const roleLower = String(userData.role || "peserta").toLowerCase();
            const entry = {
                id: String(userData.id || `usr_${Date.now()}`),
                full_name: String(userData.full_name || userData.nama || "Pengguna"),
                nama: String(userData.full_name || userData.nama || "Pengguna"),
                username: String(userData.username || "").trim().toLowerCase(),
                email: String(userData.email || "").trim().toLowerCase(),
                password: String(userData.password || "123456"),
                password_hash: String(userData.password || "123456"),
                phone: String(userData.phone || userData.noTlp || ""),
                role: roleLower,
                angkatan: String(userData.angkatan || "Angkatan 7"),
                avatar: String(userData.avatar || (roleLower === "mentor" ? "👨‍🏫" : "👨‍🎓")),
                bio: String(userData.bio || ""),
                status: String(userData.status || "Aktif"),
                portfolio_url: String(userData.portfolio_url || userData.cvLink || ""),
                created_at: now,
                updated_at: now
            };
            const idx = users.findIndex(u => String(u.id) === entry.id);
            if (idx >= 0) users[idx] = { ...users[idx], ...entry };
            else users.push(entry);
            writeJsonLS(DEMO_STORAGE_KEYS.USERS, users);
            writeJsonLS(DEMO_STORAGE_KEYS.USERS_ALT, users);
            return true;
        }
        if (!isSupabaseReady() || !userData) return false;
        const cleanPass = String(userData.password || "123456").trim();
        const passwordHash = await hashPasswordSHA256(cleanPass);
        const now = new Date().toISOString();
        const payload = {
            id: String(userData.id || `usr_${Date.now()}`),
            full_name: String(userData.full_name || userData.nama || "Pengguna"),
            username: String(userData.username || "").trim().toLowerCase(),
            email: String(userData.email || "").trim().toLowerCase(),
            password_hash: passwordHash,
            phone: String(userData.phone || userData.noTlp || ""),
            role: String(userData.role || "peserta").toLowerCase(),
            angkatan: String(userData.angkatan || "2026"),
            avatar: String(userData.avatar || "👤"),
            bio: String(userData.bio || ""),
            status: String(userData.status || "Aktif"),
            portfolio_url: String(userData.portfolio_url || userData.cvLink || ""),
            created_at: now,
            updated_at: now
        };
        const res = await supabaseWrite("users", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateUserInSupabase(id, updateData) {
        if (isDemoMode()) {
            if (!id) return false;
            const users = readJsonLS(DEMO_STORAGE_KEYS.USERS, []);
            const idx = users.findIndex(u => String(u.id) === String(id));
            if (idx >= 0) {
                const patched = { ...users[idx], ...updateData, updated_at: new Date().toISOString() };
                if (updateData.nama && !updateData.full_name) patched.full_name = updateData.nama;
                if (updateData.full_name && !updateData.nama) patched.nama = updateData.full_name;
                if (updateData.role) patched.role = String(updateData.role).toLowerCase();
                users[idx] = patched;
                writeJsonLS(DEMO_STORAGE_KEYS.USERS, users);
                writeJsonLS(DEMO_STORAGE_KEYS.USERS_ALT, users);
            }
            return true;
        }
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const headers = getSupabaseHeaders();
            const sb = getSupabaseClient();
            if (sb && sb.auth && typeof sb.auth.getSession === "function") {
                const { data } = await sb.auth.getSession();
                if (data && data.session && data.session.access_token) {
                    headers.Authorization = `Bearer ${data.session.access_token}`;
                }
            }
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/users?id=eq.${encodeURIComponent(id)}`, {
                method: "PATCH",
                headers,
                body: JSON.stringify(updateData)
            });
            if (!res.ok) {
                console.warn("[CloudService] Gagal memperbarui pengguna Supabase:", res.status, await res.text());
                return false;
            }
            const updatedRows = await res.json();
            if (Array.isArray(updatedRows) && updatedRows.length === 0) return false;
        } catch (e) {
            console.warn("[CloudService] Gagal memperbarui pengguna Supabase:", e);
            return false;
        }
        return true;
    }

    async function updateUserProfile(id, updateData) {
        return updateUserInSupabase(id, updateData);
    }

    return {
        getConfig,
        saveConfig,
        isCloudinaryReady,
        isSupabaseReady,
        getSupabaseClient,
        subscribeToTable,
        subscribeToTables,
        uploadToCloudinary,
        optimizeCloudinaryUrl,
        // Kurikulum & Kelas
        fetchClassesFromSupabase,
        fetchClassesWithModulesFromSupabase,
        saveClassToSupabase,
        updateClassInSupabase,
        deleteClassFromSupabase,
        fetchModulesFromSupabase,
        syncClassModulesToSupabase,
        fetchClassDiscussions,
        saveClassDiscussion,
        fetchChapterAssessments,
        fetchStudentEnrollments,
        fetchAllEnrollmentsFromSupabase,
        enrollStudentInSupabase,
        updateEnrollmentInSupabase,
        fetchStudentSubmissions,
        saveStudentSubmission,
        fetchComprehensionsFromSupabase,
        saveComprehensionToSupabase,
        deleteComprehensionFromSupabase,
        saveChapterAssessment,
        deleteChapterAssessment,
        saveModuleToSupabase,
        updateModuleInSupabase,
        deleteModuleFromSupabase,
        // Pengumuman Realtime
        fetchAnnouncementsFromSupabase,
        saveAnnouncementToSupabase,
        deleteAnnouncementFromSupabase,
        // Reels & Komentar
        fetchVideosFromSupabase,
        fetchCommentCountsMap,
        fetchCommentsForVideo,
        saveVideoToSupabase,
        updateVideoInSupabase,
        deleteVideoFromSupabase,
        updateLikesInSupabase,
        incrementVideoViewsInSupabase,
        addCommentToSupabase,
        fetchNotifsFromSupabase,
        initRealtimeNotificationListener,
        getRoleNotifications,
        markRoleNotificationsAsRead,
        addRoleNotification,
        // Persistensi Interaksi (Like, Save, Follow)
        fetchUserInteractions,
        fetchUserFollows,
        toggleUserFollow,
        toggleReelLike,
        toggleReelSave,
        toggleMentorFollow,
        escapeHTML,
        // Pengguna & Role
        getCurrentUser,
        setCurrentUser,
        logoutUser,
        loginUser,
        registerUser,
        verifyCurrentSession,
        fetchUsersFromSupabase,
        createUserInSupabase,
        updateUserInSupabase,
        updateUserProfile,
        isDemoMode,
        setDemoMode,
        seedDemoDataToLocalStorage,
        clearDemoDataFromLocalStorage,
        syncSandboxModeBadges,
        DEMO_STORAGE_KEYS,
        isZeroState: () => isDemoMode() ? false : Boolean(window.IS_ZERO_STATE),
        getAppTarget: () => window.APP_TARGET || "WEB"
    };
})();

if (typeof window !== "undefined") {
    window.CloudService = CloudService;
}
