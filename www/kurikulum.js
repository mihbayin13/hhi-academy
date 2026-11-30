/**
 * kurikulum.js - Modul Kelola Kurikulum, Kelas, dan Pemahaman Interaktif
 * Termasuk Kuis Pilihan Ganda, Flashcard 3D, Checkpoint Evaluasi & Tugas Studi Kasus
 * Serta Hub Kelola Kelas Lengkap (Materi Playlist Video & Aktivitas Peserta)
 * HHI Academy Mobile
 */

document.addEventListener("DOMContentLoaded", () => {
    // ================= STATE & DATA DEFAULT =================
    const STORAGE_KEY = "hhi_kurikulum_db_v4";

    const DEFAULT_DATA = {
        pemahaman: [
            {
                id: "quiz_1",
                type: "pilihan-ganda",
                typeLabel: "Pilihan Ganda",
                title: "Kuis Logika Demonstrasi & DPR",
                description: "Evaluasi pemahaman mengenai hak konstitusi dan fungsi legislatif.",
                totalQuestions: 3,
                questions: [
                    {
                        text: "Apa fungsi utama lembaga legislatif menurut UUD 1945?",
                        options: [
                            "Menjalankan roda pemerintahan sehari-hari",
                            "Membentuk undang-undang dan pengawasan",
                            "Mengadili pelanggaran hukum pidana",
                            "Mengelola cadangan devisa moneter"
                        ],
                        correctIndex: 1,
                        points: 35
                    },
                    {
                        text: "Dalam video demonstrasi, apa yang dimaksud dengan aksi damai?",
                        options: [
                            "Aksi unjuk rasa tanpa izin aparat kepolisian",
                            "Penyampaian pendapat di muka umum secara tertib tanpa kekerasan",
                            "Penutupan akses fasilitas umum secara sepihak",
                            "Aksi boikot belanja di pasar tradisional"
                        ],
                        correctIndex: 1,
                        points: 35
                    },
                    {
                        text: "Siapakah yang memegang kekuasaan yudikatif di Indonesia?",
                        options: [
                            "Presiden dan Wakil Presiden",
                            "Mahkamah Agung dan Mahkamah Konstitusi",
                            "Dewan Perwakilan Rakyat (DPR)",
                            "Badan Pemeriksa Keuangan (BPK)"
                        ],
                        correctIndex: 1,
                        points: 30
                    }
                ],
                respondents: [
                    { name: "Hilal Hilmawan", score: 100, time: "Hari ini 14:20" },
                    { name: "Ahmad Fauzi", score: 70, time: "Kemarin 19:10" },
                    { name: "Siti Rahma", score: 100, time: "2 hari lalu" },
                    { name: "Budi Santoso", score: 70, time: "3 hari lalu" }
                ]
            },
            {
                id: "flash_1",
                type: "flash-card",
                typeLabel: "Flash Card",
                title: "Istilah Kunci Hukum & Konstitusi",
                description: "Hafalan cepat definisi penting tata kelola negara dan advokasi.",
                cards: [
                    {
                        front: "Trias Politika",
                        back: "Pemisahan kekuasaan negara menjadi 3 cabang: Legislatif, Eksekutif, dan Yudikatif untuk mencegah konsentrasi kekuasaan."
                    },
                    {
                        front: "Judicial Review",
                        back: "Hak uji materi undang-undang terhadap UUD yang dilakukan oleh Mahkamah Konstitusi."
                    },
                    {
                        front: "Hak Interpelasi DPR",
                        back: "Hak DPR untuk meminta keterangan resmi kepada pemerintah mengenai kebijakan penting dan strategis."
                    },
                    {
                        front: "Akuntabilitas Publik",
                        back: "Kewajiban penyelenggara negara untuk mempertanggungjawabkan pengelolaan sumber daya kepada rakyat."
                    }
                ]
            },
            {
                id: "cp_1",
                type: "checkpoint",
                typeLabel: "Checkpoint",
                title: "Checkpoint Bab 1: Tata Kelola Negara",
                description: "Uji kilat pemahaman sebelum melanjutkan ke video bab selanjutnya.",
                videoRef: "vid_cloud_test_1",
                questions: [
                    {
                        text: "Sebutkan 2 pilar utama dalam menjaga transparansi kebijakan lembaga publik!",
                        guide: "Keterbukaan akses informasi publik dan pelibatan partisipasi masyarakat sipil."
                    },
                    {
                        text: "Mengapa check and balances penting antar cabang kekuasaan?",
                        guide: "Mencegah penyalahgunaan kekuasaan (abuse of power) oleh satu lembaga."
                    }
                ],
                submissions: [
                    {
                        studentName: "Hilal Hilmawan",
                        time: "Hari ini 15:40",
                        answer: "1. Keterbukaan dokumen anggaran dan rapat publik\n2. Ruang partisipasi masyarakat sipil untuk memberi masukan.",
                        score: 90,
                        comment: "Pemahaman sangat matang dan relevan dengan studi kasus video!",
                        status: "ontime"
                    },
                    {
                        studentName: "Nadhira Az-Zahra",
                        time: "Kemarin 20:15",
                        answer: "Transparansi data pemerintah dan pengawasan independen oleh BPK.",
                        score: 85,
                        comment: "Bagus! Jangan lupa tambahkan peran masyarakat ya.",
                        status: "ontime"
                    },
                    {
                        studentName: "Fajar Pratama",
                        time: "2 hari lalu",
                        answer: "Keterbukaan informasi dan kebebasan pers.",
                        score: 75,
                        comment: "Cukup baik, pertajam lagi argumentasinya.",
                        status: "late"
                    }
                ]
            },
            {
                id: "tugas_1",
                type: "tugas",
                typeLabel: "Tugas",
                title: "Analisis Studi Kasus Advokasi Publik",
                description: "Tulis kajian kritis mengenai aspirasi kebijakan publik melalui media digital.",
                deadline: "2026-11-20",
                format: "Teks Esai / Ringkasan",
                rubrik: "Kelengkapan data, ketajaman analisis dampak, dan saran solusi realistis.",
                submissions: [
                    {
                        studentName: "Hilal Hilmawan",
                        time: "Hari ini 11:20",
                        answer: "Studi kasus kampanye advokasi RUU di media sosial: Penggunaan visual infografis dan video pendek (Reels) meningkatkan atensi publik sebesar 400% dan memaksa parlemen menggelar audiensi publik secara transparan.",
                        link: "https://docs.google.com/document/d/kajian_kebijakan_hilal",
                        score: 95,
                        comment: "Luar biasa! Analisis berbasis data dan sangat komprehensif.",
                        status: "ontime"
                    },
                    {
                        studentName: "Dewi Lestari",
                        time: "Kemarin 18:30",
                        answer: "Ringkasan studi kasus: Peran media digital sebagai wadah petisi daring bagi komunitas lokal.",
                        link: "https://drive.google.com/file/d/dewi_advokasi",
                        score: 85,
                        comment: "Bagus, struktur penulisan sudah rapi dan mudah dipahami.",
                        status: "ontime"
                    },
                    {
                        studentName: "Reza Mahendra",
                        time: "Kemarin 22:50",
                        answer: "Analisis studi kasus: Komparasi respons pemerintah di era analog vs era media sosial.",
                        link: "",
                        score: 80,
                        comment: "Sudah baik, saran perbanyak referensi hukumnya ya.",
                        status: "ontime"
                    }
                ]
            }
        ],
        classes: [
            {
                id: "cls_1",
                name: "Kelas Advokasi & Kebijakan Publik",
                desc: "Mempelajari strategi penyusunan aspirasi dan pemahaman undang-undang.",
                code: "KLS-ADV-01",
                materi: [
                    {
                        id: "mat_1",
                        title: "Bab 1: Logika Demonstrasi & Partisipasi Sipil",
                        videoTitle: "Video Perdana Cloudinary",
                        videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/v1794139905/osaocjepqyfe5twed8zs.mp4",
                        linkedQuizId: "quiz_1",
                        linkedQuizTitle: "Kuis Logika Demonstrasi & DPR"
                    },
                    {
                        id: "mat_2",
                        title: "Bab 2: Desain Komunikasi Aspirasi",
                        videoTitle: "Desain UI Mobile Reels",
                        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
                        linkedQuizId: "cp_1",
                        linkedQuizTitle: "Checkpoint Bab 1: Tata Kelola Negara"
                    }
                ],
                students: [
                    {
                        name: "Hilal Hilmawan",
                        progress: "100%",
                        status: "Selesai",
                        quizScore: 98,
                        checkpointScore: 92,
                        tugasScore: 95,
                        avgScore: 95,
                        predicate: "Sangat Baik",
                        mentoringStatus: "Selesai Mentoring",
                        mentoringNotes: "Pemahaman materi tata kelola dan analisis kebijakan sangat mendalam. Siap menjadi koordinator advokasi."
                    },
                    {
                        name: "Nadhira Az-Zahra",
                        progress: "75%",
                        status: "Aktif",
                        quizScore: 85,
                        checkpointScore: 90,
                        tugasScore: 89,
                        avgScore: 88,
                        predicate: "Baik",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Analisis studi kasus sudah tajam, perlu penguatan referensi hukum pada bab 2."
                    },
                    {
                        name: "Fajar Pratama",
                        progress: "50%",
                        status: "Aktif",
                        quizScore: 75,
                        checkpointScore: 78,
                        tugasScore: 81,
                        avgScore: 78,
                        predicate: "Cukup",
                        mentoringStatus: "Perlu Konsultasi Ulang",
                        mentoringNotes: "Perlu pendalaman bab 1 mengenai logika demonstrasi sebelum melanjutkan ke checkpoint berikutnya."
                    },
                    {
                        name: "Dewi Lestari",
                        progress: "80%",
                        status: "Aktif",
                        quizScore: 88,
                        checkpointScore: 82,
                        tugasScore: 85,
                        avgScore: 85,
                        predicate: "Baik",
                        mentoringStatus: "Selesai Mentoring",
                        mentoringNotes: "Hasil pengerjaan flashcard dan tugas studi kasus rapi dan tepat waktu."
                    },
                    {
                        name: "Siti Nurhaliza",
                        progress: "75%",
                        status: "Aktif",
                        videoPresensiScore: 92,
                        quizScore: 88,
                        checkpointScore: 90,
                        tugasScore: 86,
                        avgScore: 88.7,
                        predicate: "Sangat Baik",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Analisis studi kasus advokasi terstruktur dan aktif dalam diskusi microlearning.",
                        completedVideos: ["mat_1_v1", "mat_2_v1"]
                    }
                ]
            },
            {
                id: "cls_2",
                name: "Kelas Komunikasi Politik & Media",
                desc: "Teknik kampanye digital dan pembuatan konten edukasi masyarakat.",
                code: "KLS-POL-02",
                materi: [
                    {
                        id: "mat_3",
                        title: "Bab 1: Algoritma Media & Resonansi Publik",
                        videoTitle: "Tips Animasi Like & Komentar",
                        videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                        linkedQuizId: "flash_1",
                        linkedQuizTitle: "Flash Card: Istilah Kunci"
                    }
                ],
                students: [
                    {
                        name: "Reza Mahendra",
                        progress: "60%",
                        status: "Aktif",
                        quizScore: 80,
                        checkpointScore: 78,
                        tugasScore: 82,
                        avgScore: 80,
                        predicate: "Baik",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Gaya penulisan konten edukasi sudah menarik, perlu review copywriting."
                    },
                    {
                        name: "Ahmad Fauzi",
                        progress: "90%",
                        status: "Aktif",
                        quizScore: 95,
                        checkpointScore: 90,
                        tugasScore: 91,
                        avgScore: 92,
                        predicate: "Sangat Baik",
                        mentoringStatus: "Selesai Mentoring",
                        mentoringNotes: "Strategi komunikasi digital sangat solutif dan aplikatif."
                    },
                    {
                        name: "Siti Nurhaliza",
                        progress: "50%",
                        status: "Aktif",
                        videoPresensiScore: 85,
                        quizScore: 80,
                        checkpointScore: 82,
                        tugasScore: 85,
                        avgScore: 82.8,
                        predicate: "Baik",
                        mentoringStatus: "Sedang Bimbingan",
                        mentoringNotes: "Pembuatan narasi konten komunikasi publik sudah bagus, terus tingkatkan.",
                        completedVideos: ["mat_3_v1"]
                    }
                ]
            }
        ]
    };

    function loadDatabase() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
                return DEFAULT_DATA;
            }
            const data = JSON.parse(raw);
            if (data.classes) {
                data.classes.forEach((c) => {
                    // Normalisasi Modul Bab & Bersihkan Nama File Mentah (tiktok_nwm_...)
                    if (c.materi) {
                        c.materi.forEach((m) => {
                            if (!m.videos || m.videos.length === 0) {
                                let cleanTitle = m.videoTitle || m.title || "Video Pembelajaran";
                                if (cleanTitle.includes("tiktok_") || cleanTitle.includes("_nwm_") || cleanTitle.endsWith(".mp4") || cleanTitle.endsWith(".webm")) {
                                    cleanTitle = `${m.title} (${m.part || 'Part 1'})`;
                                }
                                m.videos = [
                                    {
                                        id: (m.id || "mat") + "_v1",
                                        title: cleanTitle,
                                        part: m.part || "Part 1",
                                        videoUrl: m.videoUrl
                                    }
                                ];
                            } else {
                                m.videos.forEach((sv) => {
                                    if (sv.title && (sv.title.includes("tiktok_") || sv.title.includes("_nwm_") || sv.title.endsWith(".mp4") || sv.title.endsWith(".webm"))) {
                                        sv.title = `${m.title} (${sv.part || 'Video'})`;
                                    }
                                });
                            }
                        });
                    }

                    if (c.students) {
                        // Pastikan Siti Nurhaliza terdaftar di kelas untuk kelancaran demo multi-pengguna
                        const hasSiti = c.students.some((s) => s.name === "Siti Nurhaliza");
                        if (!hasSiti && c.id === "cls_1") {
                            c.students.push({
                                name: "Siti Nurhaliza",
                                progress: "75%",
                                status: "Aktif",
                                videoPresensiScore: 92,
                                quizScore: 88,
                                checkpointScore: 90,
                                tugasScore: 86,
                                avgScore: 88.7,
                                predicate: "Sangat Baik",
                                mentoringStatus: "Sedang Bimbingan",
                                mentoringNotes: "Analisis studi kasus advokasi terstruktur dan aktif dalam diskusi microlearning.",
                                completedVideos: ["mat_1_v1", "mat_2_v1"]
                            });
                        }
                        c.students.forEach((s) => {
                            if (s.quizScore === undefined) s.quizScore = s.avgScore || 85;
                            if (s.checkpointScore === undefined) s.checkpointScore = s.avgScore || 80;
                            if (s.tugasScore === undefined) s.tugasScore = s.avgScore || 88;
                            if (!s.mentoringStatus) s.mentoringStatus = "Sedang Bimbingan";
                            if (!s.mentoringNotes) s.mentoringNotes = "Belum ada catatan khusus.";
                            if (!s.predicate) s.predicate = (s.avgScore >= 90 ? "Sangat Baik" : (s.avgScore >= 75 ? "Baik" : "Cukup"));
                        });
                    }
                });
            }
            return data;
        } catch (e) {
            return DEFAULT_DATA;
        }
    }

    function saveDatabase(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    let db = loadDatabase();
    let currentFilter = "all";

    // Active Objects for Editing
    let activeQuizEditing = null;
    let activeFlashEditing = null;
    let activeCpEditing = null;
    let activeTugasEditing = null;
    let activeClassDetail = null;

    // Player Flashcard State
    let playerDeck = [];
    let playerIndex = 0;
    let playerFlipped = false;

    // Simulasi Quiz State
    let simCurrentQ = 0;
    let simAnswers = {};

    // ================= ELEMEN DOM =================
    const screenKurikulum = document.getElementById("screenKurikulum");
    const screenQuizEditor = document.getElementById("screenQuizEditor");
    const screenFlashcardEditor = document.getElementById("screenFlashcardEditor");
    const screenFlashcardPlayer = document.getElementById("screenFlashcardPlayer");
    const screenCheckpointEditor = document.getElementById("screenCheckpointEditor");
    const screenCheckpointView = document.getElementById("screenCheckpointView");
    const screenTugasEditor = document.getElementById("screenTugasEditor");
    const screenTugasView = document.getElementById("screenTugasView");
    const screenClassDetail = document.getElementById("screenClassDetail");
    const screenMateriVideoPlayer = document.getElementById("screenMateriVideoPlayer");

    // Drawer
    const sidebarDrawer = document.getElementById("sidebarDrawer");
    const btnOpenSidebar = document.getElementById("btnOpenSidebar");
    const btnCloseSidebar = document.getElementById("btnCloseSidebar");
    const backdropSidebar = document.getElementById("backdropSidebar");
    const navToReels = document.getElementById("navToReels");
    const navToCrudVideo = document.getElementById("navToCrudVideo");
    const navToUpload = document.getElementById("navToUpload");
    const navToNotif = document.getElementById("navToNotif");

    // Sub-Tabs
    const subTabBtns = document.querySelectorAll(".sub-tab-btn");
    const tabPanes = document.querySelectorAll(".tab-pane");
    const pageTitleText = document.getElementById("pageTitleText");

    // Pemahaman List & Filter
    const comprehensionList = document.getElementById("comprehensionList");
    const inputSearchPemahaman = document.getElementById("inputSearchPemahaman");
    const btnClearSearch = document.getElementById("btnClearSearch");
    const pillBtns = document.querySelectorAll(".pill-btn");
    const btnFabAdd = document.getElementById("btnFabAdd");

    // Modal Sheet Jenis Pemahaman
    const modalSelectType = document.getElementById("modalSelectType");
    const btnCloseSelectType = document.getElementById("btnCloseSelectType");
    const optCreateQuiz = document.getElementById("optCreateQuiz");
    const optCreateFlashcard = document.getElementById("optCreateFlashcard");
    const optCreateCheckpoint = document.getElementById("optCreateCheckpoint");
    const optCreateTugas = document.getElementById("optCreateTugas");

    // Quiz Editor DOM
    const btnBackFromQuizEditor = document.getElementById("btnBackFromQuizEditor");
    const btnCancelQuiz = document.getElementById("btnCancelQuiz");
    const btnPublishQuiz = document.getElementById("btnPublishQuiz");
    const btnSimpanDraftQuiz = document.getElementById("btnSimpanDraftQuiz");
    const inputQuizTitle = document.getElementById("inputQuizTitle");
    const inputQuizDesc = document.getElementById("inputQuizDesc");
    const questionsContainer = document.getElementById("questionsContainer");
    const btnAddQuestion = document.getElementById("btnAddQuestion");
    const quizQuestionsCount = document.getElementById("quizQuestionsCount");
    const tabQuizDraft = document.getElementById("tabQuizDraft");
    const tabQuizResponden = document.getElementById("tabQuizResponden");
    const tabQuizSimulasi = document.getElementById("tabQuizSimulasi");
    const quizDraftArea = document.getElementById("quizDraftArea");
    const quizRespondenArea = document.getElementById("quizRespondenArea");
    const quizSimulasiArea = document.getElementById("quizSimulasiArea");
    const respondenList = document.getElementById("respondenList");
    const simulasiQuizPlayView = document.getElementById("simulasiQuizPlayView");

    // Flashcard Editor DOM
    const btnBackFromFlashEditor = document.getElementById("btnBackFromFlashEditor");
    const btnCancelFlash = document.getElementById("btnCancelFlash");
    const btnSaveFlash = document.getElementById("btnSaveFlash");
    const btnPlayFlashcard = document.getElementById("btnPlayFlashcard");
    const inputFlashTitle = document.getElementById("inputFlashTitle");
    const inputFlashDesc = document.getElementById("inputFlashDesc");
    const flashCardsContainer = document.getElementById("flashCardsContainer");
    const btnAddFlashCard = document.getElementById("btnAddFlashCard");
    const flashCardsCount = document.getElementById("flashCardsCount");

    // 3D Player Flashcard DOM
    const btnCloseFlashPlayer = document.getElementById("btnCloseFlashPlayer");
    const flipCardInner = document.getElementById("flipCardInner");
    const flipCardTarget = document.getElementById("flipCardTarget");
    const cardFrontText = document.getElementById("cardFrontText");
    const cardBackText = document.getElementById("cardBackText");
    const btnPrevCard = document.getElementById("btnPrevCard");
    const btnNextCard = document.getElementById("btnNextCard");
    const btnFlipNow = document.getElementById("btnFlipNow");
    const btnShuffleCards = document.getElementById("btnShuffleCards");
    const playerCounterText = document.getElementById("playerCounterText");
    const playerProgressFill = document.getElementById("playerProgressFill");
    const playerDeckTitle = document.getElementById("playerDeckTitle");
    const modalFlashFinish = document.getElementById("modalFlashFinish");
    const btnRepeatFlash = document.getElementById("btnRepeatFlash");
    const btnExitFlash = document.getElementById("btnExitFlash");

    // Checkpoint DOM
    const btnBackFromCpEditor = document.getElementById("btnBackFromCpEditor");
    const btnPlayCpSimulasi = document.getElementById("btnPlayCpSimulasi");
    const tabCpSoal = document.getElementById("tabCpSoal");
    const tabCpNilai = document.getElementById("tabCpNilai");
    const areaCpSoal = document.getElementById("areaCpSoal");
    const areaCpNilai = document.getElementById("areaCpNilai");
    const inputCpTitle = document.getElementById("inputCpTitle");
    const selectCpVideoRef = document.getElementById("selectCpVideoRef");
    const cpQuestionsContainer = document.getElementById("cpQuestionsContainer");
    const btnAddCpQuestion = document.getElementById("btnAddCpQuestion");
    const cpQuestionsCount = document.getElementById("cpQuestionsCount");
    const btnCancelCp = document.getElementById("btnCancelCp");
    const btnPublishCp = document.getElementById("btnPublishCp");
    const cpGradingList = document.getElementById("cpGradingList");
    const badgeCpStudentCount = document.getElementById("badgeCpStudentCount");
    const btnCancelCpGrading = document.getElementById("btnCancelCpGrading");
    const btnSaveCpGrading = document.getElementById("btnSaveCpGrading");

    // Checkpoint View / Student DOM
    const btnBackFromCpView = document.getElementById("btnBackFromCpView");
    const viewCpTitle = document.getElementById("viewCpTitle");
    const viewCpBannerTitle = document.getElementById("viewCpBannerTitle");
    const viewCpBannerDesc = document.getElementById("viewCpBannerDesc");
    const viewCpQuestionsList = document.getElementById("viewCpQuestionsList");
    const btnCancelSubmitCp = document.getElementById("btnCancelSubmitCp");
    const btnSubmitCp = document.getElementById("btnSubmitCp");
    const modalCpSubmitted = document.getElementById("modalCpSubmitted");
    const btnCloseModalCpSuccess = document.getElementById("btnCloseModalCpSuccess");

    // Tugas DOM
    const btnBackFromTugasEditor = document.getElementById("btnBackFromTugasEditor");
    const btnPlayTugasSimulasi = document.getElementById("btnPlayTugasSimulasi");
    const tabTugasSoal = document.getElementById("tabTugasSoal");
    const tabTugasNilai = document.getElementById("tabTugasNilai");
    const areaTugasSoal = document.getElementById("areaTugasSoal");
    const areaTugasNilai = document.getElementById("areaTugasNilai");
    const inputTugasTitle = document.getElementById("inputTugasTitle");
    const inputTugasDesc = document.getElementById("inputTugasDesc");
    const inputTugasDeadline = document.getElementById("inputTugasDeadline");
    const selectTugasFormat = document.getElementById("selectTugasFormat");
    const inputTugasRubrik = document.getElementById("inputTugasRubrik");
    const btnCancelTugas = document.getElementById("btnCancelTugas");
    const btnPublishTugas = document.getElementById("btnPublishTugas");
    const tugasGradingList = document.getElementById("tugasGradingList");
    const badgeTugasStudentCount = document.getElementById("badgeTugasStudentCount");
    const btnCancelTugasGrading = document.getElementById("btnCancelTugasGrading");
    const btnSaveTugasGrading = document.getElementById("btnSaveTugasGrading");

    // Tugas View / Student DOM
    const btnBackFromTugasView = document.getElementById("btnBackFromTugasView");
    const viewTugasTitle = document.getElementById("viewTugasTitle");
    const viewTugasBannerTitle = document.getElementById("viewTugasBannerTitle");
    const viewTugasBannerDesc = document.getElementById("viewTugasBannerDesc");
    const viewTugasDeadlineBadge = document.getElementById("viewTugasDeadlineBadge");
    const inputUserTugasSubmission = document.getElementById("inputUserTugasSubmission");
    const inputUserTugasLink = document.getElementById("inputUserTugasLink");
    const btnCancelSubmitTugas = document.getElementById("btnCancelSubmitTugas");
    const btnSubmitTugas = document.getElementById("btnSubmitTugas");
    const modalTugasSubmitted = document.getElementById("modalTugasSubmitted");
    const btnCloseModalTugasSuccess = document.getElementById("btnCloseModalTugasSuccess");

    // Detail Kelas DOM (Foto 3)
    const btnBackFromClassDetail = document.getElementById("btnBackFromClassDetail");
    const classDetailHeaderTitle = document.getElementById("classDetailHeaderTitle");
    const classHeroName = document.getElementById("classHeroName");
    const classHeroDesc = document.getElementById("classHeroDesc");
    const classHeroCode = document.getElementById("classHeroCode");
    const btnShareClassCode = document.getElementById("btnShareClassCode");
    const tabClassMateri = document.getElementById("tabClassMateri");
    const tabClassPeserta = document.getElementById("tabClassPeserta");
    const areaClassMateri = document.getElementById("areaClassMateri");
    const areaClassPeserta = document.getElementById("areaClassPeserta");
    const materiListContainer = document.getElementById("materiListContainer");
    const btnTambahMateriBaru = document.getElementById("btnTambahMateriBaru");
    const classStudentsContainer = document.getElementById("classStudentsContainer");
    const classStatTotalStudents = document.getElementById("classStatTotalStudents");
    const classStatAvgScore = document.getElementById("classStatAvgScore");
    const classStatCompletion = document.getElementById("classStatCompletion");

    // Sub-Tab Navigasi Aktivitas: Tabel Analitik vs Leaderboard vs Bimbingan Mentoring
    const btnSubTabAnalitik = document.getElementById("btnSubTabAnalitik");
    const btnSubTabLeaderboard = document.getElementById("btnSubTabLeaderboard");
    const btnSubTabMentoring = document.getElementById("btnSubTabMentoring");
    const paneAnalitikTable = document.getElementById("paneAnalitikTable");
    const paneLeaderboard = document.getElementById("paneLeaderboard");
    const paneMentoring = document.getElementById("paneMentoring");
    const tbodyAnalyticMatrix = document.getElementById("tbodyAnalyticMatrix");
    const btnGradeMechanismInfo = document.getElementById("btnGradeMechanismInfo");

    // Leaderboard Kelas DOM
    const leaderboardClassTitle = document.getElementById("leaderboardClassTitle");
    const leaderboardListContainer = document.getElementById("leaderboardListContainer");
    const btnExportLeaderboardCSV = document.getElementById("btnExportLeaderboardCSV");
    const btnPrintLeaderboardPDF = document.getElementById("btnPrintLeaderboardPDF");

    // Modal Informasi Mekanisme Penilaian DOM
    const modalGradeMechanism = document.getElementById("modalGradeMechanism");
    const btnCloseGradeMechanism = document.getElementById("btnCloseGradeMechanism");
    const btnDismissGradeMechanism = document.getElementById("btnDismissGradeMechanism");

    // Modal Edit Nilai Siswa Langsung (CRUD) DOM
    const modalEditStudentScore = document.getElementById("modalEditStudentScore");
    const btnCloseEditScore = document.getElementById("btnCloseEditScore");
    const btnCancelEditScore = document.getElementById("btnCancelEditScore");
    const btnSaveEditScore = document.getElementById("btnSaveEditScore");
    const editScoreStudentIdx = document.getElementById("editScoreStudentIdx");
    const editScoreStudentName = document.getElementById("editScoreStudentName");
    const editScoreClassInfo = document.getElementById("editScoreClassInfo");
    const inputEditVideoScore = document.getElementById("inputEditVideoScore");
    const inputEditQuizScore = document.getElementById("inputEditQuizScore");
    const inputEditCpScore = document.getElementById("inputEditCpScore");
    const inputEditTugasScore = document.getElementById("inputEditTugasScore");
    const previewCalcAvgScore = document.getElementById("previewCalcAvgScore");
    const previewCalcPredicateBadge = document.getElementById("previewCalcPredicateBadge");

    // Modal Detail Jejak Nilai & Aktivitas Siswa DOM
    const modalStudentTranscript = document.getElementById("modalStudentTranscript");
    const transcriptModalBody = document.getElementById("transcriptModalBody");
    const btnCloseTranscriptModal = document.getElementById("btnCloseTranscriptModal");
    const btnDismissTranscriptModal = document.getElementById("btnDismissTranscriptModal");
    const btnPrintIndividualReport = document.getElementById("btnPrintIndividualReport");

    // Screen Rapor & Transkrip Peserta Resmi DOM
    const screenRaporPeserta = document.getElementById("screenRaporPeserta");
    const navToRapor = document.getElementById("navToRapor");
    const btnBackFromRapor = document.getElementById("btnBackFromRapor");
    const btnPrintFullRapor = document.getElementById("btnPrintFullRapor");
    const selectRaporClass = document.getElementById("selectRaporClass");
    const raporStatStudents = document.getElementById("raporStatStudents");
    const raporStatAvg = document.getElementById("raporStatAvg");
    const raporStatCompletion = document.getElementById("raporStatCompletion");
    const raporStudentListContainer = document.getElementById("raporStudentListContainer");

    // Group Chat Mentoring Kelas DOM
    const badgeMentoringMsgCount = document.getElementById("badgeMentoringMsgCount");
    const mentoringChatBox = document.getElementById("mentoringChatBox");
    const inputMentoringChat = document.getElementById("inputMentoringChat");
    const btnSendMentoringChat = document.getElementById("btnSendMentoringChat");
    const chipCmdTanya = document.getElementById("chipCmdTanya");
    const chipCmdJawab = document.getElementById("chipCmdJawab");

    // Modal Bimbingan Mentoring 1-on-1 DOM
    const modalMentoring = document.getElementById("modalMentoring");
    const btnCloseModalMentoring = document.getElementById("btnCloseModalMentoring");
    const btnBatalMentoring = document.getElementById("btnBatalMentoring");
    const btnSimpanMentoring = document.getElementById("btnSimpanMentoring");
    const mentorStudentIdx = document.getElementById("mentorStudentIdx");
    const mentorStudentName = document.getElementById("mentorStudentName");
    const mentorStudentMeta = document.getElementById("mentorStudentMeta");
    const selectMentoringStatus = document.getElementById("selectMentoringStatus");
    const inputMentoringNotes = document.getElementById("inputMentoringNotes");

    // Pemutar Video Vertikal Materi DOM
    const btnBackFromMateriPlayer = document.getElementById("btnBackFromMateriPlayer");
    const materiPlayerTitle = document.getElementById("materiPlayerTitle");
    const materiActiveVideo = document.getElementById("materiActiveVideo");

    // Modal Tambah Materi DOM & Upload Video Baru
    const modalAddMateri = document.getElementById("modalAddMateri");
    const modalMateriHeaderTitle = document.getElementById("modalMateriHeaderTitle");
    const inputMateriEditId = document.getElementById("inputMateriEditId");
    const inputMateriTargetBabId = document.getElementById("inputMateriTargetBabId");
    const inputMateriMode = document.getElementById("inputMateriMode");
    const boxTargetBabInfo = document.getElementById("boxTargetBabInfo");
    const targetBabNameLabel = document.getElementById("targetBabNameLabel");
    const rowBabTitle = document.getElementById("rowBabTitle");
    const rowVideoTitle = document.getElementById("rowVideoTitle");
    const lblMateriTitle = document.getElementById("lblMateriTitle");
    const btnCloseModalMateri = document.getElementById("btnCloseModalMateri");
    const btnBatalMateri = document.getElementById("btnBatalMateri");
    const btnSimpanMateri = document.getElementById("btnSimpanMateri");
    const inputMateriTitle = document.getElementById("inputMateriTitle");
    const inputMateriPart = document.getElementById("inputMateriPart");
    const inputMateriVideoCustomTitle = document.getElementById("inputMateriVideoCustomTitle");
    const inputMateriDesc = document.getElementById("inputMateriDesc");
    const selectMateriVideo = document.getElementById("selectMateriVideo");

    // Modal Opsi Bab (â€¢â€¢â€¢) DOM & Spotify Progress Header
    const modalChapterMenu = document.getElementById("modalChapterMenu");
    const chapterMenuTitle = document.getElementById("chapterMenuTitle");
    const chapterMenuSubtitle = document.getElementById("chapterMenuSubtitle");
    const btnCloseChapterMenu = document.getElementById("btnCloseChapterMenu");
    const btnMenuAddVideo = document.getElementById("btnMenuAddVideo");
    const btnMenuEditChapter = document.getElementById("btnMenuEditChapter");
    const btnMenuPlayChapter = document.getElementById("btnMenuPlayChapter");
    const btnMenuDeleteChapter = document.getElementById("btnMenuDeleteChapter");
    const classProgressSummaryText = document.getElementById("classProgressSummaryText");
    const classHeroProgressBar = document.getElementById("classHeroProgressBar");
    const classTotalModulesSub = document.getElementById("classTotalModulesSub");
    const selectMateriPemahaman = document.getElementById("selectMateriPemahaman");
    const btnSourceLibrary = document.getElementById("btnSourceLibrary");
    const btnSourceUpload = document.getElementById("btnSourceUpload");
    const boxSourceLibrary = document.getElementById("boxSourceLibrary");
    const boxSourceUpload = document.getElementById("boxSourceUpload");
    const dropzoneMateriVideo = document.getElementById("dropzoneMateriVideo");
    const inputMateriVideoFile = document.getElementById("inputMateriVideoFile");
    const materiFileBadge = document.getElementById("materiFileBadge");
    const materiFileNameText = document.getElementById("materiFileNameText");
    const materiFileSizeText = document.getElementById("materiFileSizeText");
    const materiUploadProgressContainer = document.getElementById("materiUploadProgressContainer");
    const materiUploadProgressBar = document.getElementById("materiUploadProgressBar");
    const materiUploadProgressText = document.getElementById("materiUploadProgressText");

    // Video Live Preview DOM
    const boxMateriVideoPreview = document.getElementById("boxMateriVideoPreview");
    const materiPreviewScreen = document.getElementById("materiPreviewScreen");
    const previewMateriVideoEl = document.getElementById("previewMateriVideoEl");
    const previewVideoDurationText = document.getElementById("previewVideoDurationText");
    const btnTogglePreviewExpand = document.getElementById("btnTogglePreviewExpand");

    // Pop-up Shortcut Kuis & Quick Preview DOM
    const boxPemahamanShortcut = document.getElementById("boxPemahamanShortcut");
    const shortcutTypeBadge = document.getElementById("shortcutTypeBadge");
    const shortcutTitleText = document.getElementById("shortcutTitleText");
    const shortcutDescText = document.getElementById("shortcutDescText");
    const btnQuickPreviewQuiz = document.getElementById("btnQuickPreviewQuiz");
    const btnEditQuizInEditor = document.getElementById("btnEditQuizInEditor");
    const btnQuickCreateQuiz = document.getElementById("btnQuickCreateQuiz");
    const btnQuickCreateOther = document.getElementById("btnQuickCreateOther");
    const modalQuickQuizPreview = document.getElementById("modalQuickQuizPreview");
    const quickPreviewHeading = document.getElementById("quickPreviewHeading");
    const quickPreviewBody = document.getElementById("quickPreviewBody");
    const btnCloseQuickPreview = document.getElementById("btnCloseQuickPreview");
    const btnDismissQuickPreview = document.getElementById("btnDismissQuickPreview");

    let currentVideoSourceMode = "library";
    let uploadedMateriVideoUrl = "";
    let uploadedMateriVideoTitle = "";
    let pendingUploadFile = null;
    let pendingLocalPreviewUrl = null;

    // Kelola Kelas List & Modal DOM
    const classListContainer = document.getElementById("classListContainer");
    const btnTambahKelas = document.getElementById("btnTambahKelas");
    const modalAddClass = document.getElementById("modalAddClass");
    const btnCloseModalClass = document.getElementById("btnCloseModalClass");
    const btnBatalClass = document.getElementById("btnBatalClass");
    const btnSimpanClass = document.getElementById("btnSimpanClass");
    const inputClassName = document.getElementById("inputClassName");
    const inputClassDesc = document.getElementById("inputClassDesc");
    const inputClassCode = document.getElementById("inputClassCode");
    const btnRandomClassCode = document.getElementById("btnRandomClassCode");

    // Modal Sukses Buat Kelas DOM
    const modalClassCreated = document.getElementById("modalClassCreated");
    const successClassDesc = document.getElementById("successClassDesc");
    const successClassCode = document.getElementById("successClassCode");
    const btnCopyClassCode = document.getElementById("btnCopyClassCode");
    const btnOpenClassDirect = document.getElementById("btnOpenClassDirect");

    // ================= 1. NAVIGASI SIDEBAR & KEMBALI KE INDEX =================
    if (btnOpenSidebar) btnOpenSidebar.addEventListener("click", () => sidebarDrawer.classList.remove("hide"));
    if (btnCloseSidebar) btnCloseSidebar.addEventListener("click", () => sidebarDrawer.classList.add("hide"));
    if (backdropSidebar) backdropSidebar.addEventListener("click", () => sidebarDrawer.classList.add("hide"));

    if (navToReels) navToReels.addEventListener("click", () => window.location.href = "Index.html");
    if (navToCrudVideo) {
        navToCrudVideo.addEventListener("click", () => {
            localStorage.setItem("hhi_nav_target", "kelola");
            window.location.href = "Index.html";
        });
    }
    if (navToUpload) {
        navToUpload.addEventListener("click", () => {
            localStorage.setItem("hhi_nav_target", "upload");
            window.location.href = "Index.html";
        });
    }
    if (navToNotif) {
        navToNotif.addEventListener("click", () => {
            localStorage.setItem("hhi_nav_target", "notifikasi");
            window.location.href = "Index.html";
        });
    }

    const navToPesertaApp = document.getElementById("navToPesertaApp");
    if (navToPesertaApp) {
        navToPesertaApp.addEventListener("click", () => {
            if (sidebarDrawer) sidebarDrawer.classList.add("hide");
            let opened = null;
            try {
                opened = window.open("Peserta/peserta.html", "_blank");
            } catch (err) {}

            // Jika diblokir oleh webview IDE / browser preview, navigasi langsung di jendela ini
            if (!opened || opened.closed || typeof opened.closed === "undefined") {
                window.location.href = "Peserta/peserta.html";
            }
        });
    }

    // ================= TOGGLE DEVICE MODE (HP vs WEB) =================
    const navToggleDeviceMode = document.getElementById("navToggleDeviceMode");
    const curriculumDeviceModeIcon = document.getElementById("curriculumDeviceModeIcon");
    const curriculumDeviceModeText = document.getElementById("curriculumDeviceModeText");

    function applyCurriculumDeviceMode(mode) {
        if (mode === "web") {
            document.body.classList.add("web-mode");
            if (curriculumDeviceModeIcon) curriculumDeviceModeIcon.textContent = "ðŸ“±";
            if (curriculumDeviceModeText) curriculumDeviceModeText.textContent = "Mode: HP Mobile";
        } else {
            document.body.classList.remove("web-mode");
            if (curriculumDeviceModeIcon) curriculumDeviceModeIcon.textContent = "ðŸ’»";
            if (curriculumDeviceModeText) curriculumDeviceModeText.textContent = "Mode: Web Desktop";
        }
        localStorage.setItem("hhi_device_mode_v2", mode);
    }

    const savedCurriculumDeviceMode = localStorage.getItem("hhi_device_mode_v2") || "web";
    applyCurriculumDeviceMode(savedCurriculumDeviceMode);

    if (navToggleDeviceMode) {
        navToggleDeviceMode.addEventListener("click", () => {
            const current = document.body.classList.contains("web-mode") ? "web" : "hp";
            const target = current === "web" ? "hp" : "web";
            applyCurriculumDeviceMode(target);
            if (sidebarDrawer) sidebarDrawer.classList.add("hide");
        });
    }

    // ================= MODAL KELOLA PENGGUNA KURIKULUM =================
    const navUserManagement = document.getElementById("navUserManagement");
    const modalKurikulumUsers = document.getElementById("modalKurikulumUsers");
    const btnCloseModalKurikulumUsers = document.getElementById("btnCloseModalKurikulumUsers");
    const btnCloseKurikulumUsersBottom = document.getElementById("btnCloseKurikulumUsersBottom");
    const btnTambahUserKurikulum = document.getElementById("btnTambahUserKurikulum");

    function renderKurikulumUsers() {
        const list = document.getElementById("kurikulumUsersList");
        if (!list) return;

        let users = [];
        try {
            const raw = localStorage.getItem("HHI_USERS_DATABASE");
            if (raw) users = JSON.parse(raw);
        } catch (e) {}

        if (users.length === 0) {
            users = [
                { id: "usr_1", name: "Hilal Hilmawan", email: "hilal@hhiacademy.id", role: "Peserta" },
                { id: "usr_2", name: "Mentor Advokasi HHI", email: "mentor@hhiacademy.id", role: "Mentor" },
                { id: "usr_3", name: "Rian Pratama", email: "rian@hhiacademy.id", role: "Peserta" }
            ];
        }

        list.innerHTML = "";
        users.forEach((u) => {
            const isMentor = u.role === "Mentor";
            const row = document.createElement("div");
            row.style.cssText = "display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:8px 10px; border-radius:8px;";
            row.innerHTML = `
                <div>
                    <div style="font-weight:700; font-size:11px; color:#ffffff;">${u.name}</div>
                    <div style="font-size:9px; color:#94a3b8;">${u.email}</div>
                </div>
                <span style="font-size:9px; font-weight:700; background:${isMentor ? 'rgba(16,185,129,0.25)' : 'rgba(37,99,235,0.25)'}; color:${isMentor ? '#6ee7b7' : '#93c5fd'}; padding:2px 6px; border-radius:4px;">
                    ${isMentor ? 'ðŸ‘¨â€ðŸ« Mentor' : 'ðŸ‘¨â€ðŸŽ“ Peserta'}
                </span>
            `;
            list.appendChild(row);
        });
    }

    if (navUserManagement && modalKurikulumUsers) {
        navUserManagement.addEventListener("click", () => {
            if (sidebarDrawer) sidebarDrawer.classList.add("hide");
            renderKurikulumUsers();
            modalKurikulumUsers.classList.remove("hide");
        });
    }
    if (btnCloseModalKurikulumUsers && modalKurikulumUsers) {
        btnCloseModalKurikulumUsers.addEventListener("click", () => modalKurikulumUsers.classList.add("hide"));
    }
    if (btnCloseKurikulumUsersBottom && modalKurikulumUsers) {
        btnCloseKurikulumUsersBottom.addEventListener("click", () => modalKurikulumUsers.classList.add("hide"));
    }
    if (btnTambahUserKurikulum) {
        btnTambahUserKurikulum.addEventListener("click", () => {
            const nama = prompt("Masukkan nama pengguna baru:");
            if (!nama) return;
            const email = prompt("Masukkan email pengguna:", `${nama.toLowerCase().replace(/\s+/g, '')}@hhiacademy.id`);
            if (!email) return;
            const role = confirm(`Jadikan ${nama} sebagai Mentor?\n(Klik OK untuk Mentor, Cancel untuk Peserta)`) ? "Mentor" : "Peserta";

            let users = [];
            try {
                const raw = localStorage.getItem("HHI_USERS_DATABASE");
                if (raw) users = JSON.parse(raw);
            } catch (e) {}

            users.unshift({
                id: "usr_" + Math.random().toString(36).substring(2, 9),
                name: nama,
                email: email,
                role: role,
                avatar: role === "Mentor" ? "ðŸ‘¨â€ðŸ«" : "ðŸ‘¨â€ðŸŽ“",
                status: "Aktif",
                classes: "KLS-ADV-01",
                joinedAt: new Date().toISOString().split("T")[0]
            });

            localStorage.setItem("HHI_USERS_DATABASE", JSON.stringify(users));
            renderKurikulumUsers();
            alert(`âœ… Pengguna "${nama}" berhasil didaftarkan sebagai ${role}!`);
        });
    }

    // ================= 2. SUB-TAB SWITCHING (Pemahaman | Kelas) =================
    subTabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetTab = btn.getAttribute("data-tab");
            if (!targetTab) return;

            subTabBtns.forEach((b) => b.classList.remove("active"));
            tabPanes.forEach((p) => p.classList.remove("active"));

            btn.classList.add("active");
            const activePane = document.getElementById(targetTab);
            if (activePane) activePane.classList.add("active");

            if (targetTab === "tabPemahaman") {
                pageTitleText.textContent = "Kelola Pemahaman";
            } else if (targetTab === "tabKelas") {
                pageTitleText.textContent = "Kelola Kelas";
                renderClassList();
            }
        });
    });

    // ================= 3. RENDER LIST PEMAHAMAN (Foto 1) =================
    function renderComprehensionList() {
        if (!comprehensionList) return;
        comprehensionList.innerHTML = "";

        // Update 4 Hero Metric Counters (Foto 1)
        const allPem = db.pemahaman || [];
        const statCountPg = document.getElementById("statCountPg");
        const statCountCp = document.getElementById("statCountCp");
        const statCountFc = document.getElementById("statCountFc");
        const statCountTugas = document.getElementById("statCountTugas");

        if (statCountPg) statCountPg.textContent = allPem.filter((p) => p.type === "pilihan-ganda").length;
        if (statCountCp) statCountCp.textContent = allPem.filter((p) => p.type === "checkpoint").length;
        if (statCountFc) statCountFc.textContent = allPem.filter((p) => p.type === "flash-card").length;
        if (statCountTugas) statCountTugas.textContent = allPem.filter((p) => p.type === "tugas").length;

        const query = (inputSearchPemahaman.value || "").trim().toLowerCase();
        let items = db.pemahaman;

        if (currentFilter !== "all") {
            items = items.filter((item) => item.type === currentFilter);
        }

        if (query) {
            items = items.filter((item) => {
                return item.title.toLowerCase().includes(query) ||
                    (item.description && item.description.toLowerCase().includes(query));
            });
        }

        if (items.length === 0) {
            comprehensionList.innerHTML = `
                <div style="text-align:center; padding: 40px 10px; color:#64748b;">
                    <div style="font-size:36px; margin-bottom:8px;">ðŸ”</div>
                    <div style="font-size:13px; font-weight:600; color:#cbd5e1;">Belum Ada Pemahaman</div>
                    <div style="font-size:11px; margin-top:4px;">Klik tombol (+) di bawah untuk membuat baru.</div>
                </div>
            `;
            return;
        }

        items.forEach((item) => {
            const cardBlock = document.createElement("div");
            cardBlock.className = "category-group-block";

            let tagClass = "tag-pilihan-ganda";
            let typeIcon = "ðŸ“";
            if (item.type === "flash-card") { tagClass = "tag-flash-card"; typeIcon = "ðŸŽ´"; }
            if (item.type === "checkpoint") { tagClass = "tag-checkpoint"; typeIcon = "ðŸ“‘"; }
            if (item.type === "tugas") { tagClass = "tag-tugas"; typeIcon = "ðŸ’¼"; }

            // Deteksi keterkaitan modul kelas
            let boundClassInfo = "Draf Bebas (Bank Soal)";
            let isBound = false;
            for (const cls of (db.classes || [])) {
                for (const m of (cls.materi || [])) {
                    if (m.linkedQuizId === item.id) {
                        boundClassInfo = `Terkait di ${cls.name} (${m.title})`;
                        isBound = true;
                        break;
                    }
                }
                if (isBound) break;
            }

            cardBlock.innerHTML = `
                <div class="category-tag-header" style="display:flex; justify-content:space-between; align-items:center;">
                    <span class="category-tag-title ${tagClass}">${typeIcon} ${escapeHtml(item.typeLabel || item.type)}</span>
                    <span style="font-size:10px; color:${isBound ? '#38bdf8' : '#94a3b8'}; font-weight:600;">
                        ${isBound ? 'ðŸ”— ' : 'ðŸ“„ '}${escapeHtml(boundClassInfo)}
                    </span>
                </div>
                <div class="inner-item-card" data-id="${item.id}" data-type="${item.type}">
                    <div class="item-info-text">
                        <div class="item-main-title">${escapeHtml(item.title)}</div>
                        <div class="item-sub-desc">${escapeHtml(item.description || "")}</div>
                    </div>
                    <div class="item-arrow-icon">â€º</div>
                </div>
                <div class="card-bottom-bar" style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; gap:6px;">
                        <button class="btn-buat-lagi btn-action-preview" data-id="${item.id}" title="Simulasi Tampilan Soal" style="color:#38bdf8; background:rgba(56,189,248,0.1); border:1px solid rgba(56,189,248,0.25); border-radius:6px; padding:3px 8px;">
                            <span>ðŸ‘ï¸ Preview</span>
                        </button>
                        <button class="btn-buat-lagi btn-action-open" data-id="${item.id}" data-type="${item.type}">
                            <span>âœï¸ Edit Soal</span>
                        </button>
                    </div>
                    <button class="btn-buat-lagi btn-action-delete" data-id="${item.id}" title="Hapus Pemahaman" style="color:#f87171; background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.25); border-radius:6px; padding:3px 8px;">
                        <span>ðŸ—‘ï¸ Hapus</span>
                    </button>
                </div>
            `;

            const innerCard = cardBlock.querySelector(".inner-item-card");
            innerCard.addEventListener("click", () => handleOpenItem(item.id, item.type));

            const btnOpen = cardBlock.querySelector(".btn-action-open");
            btnOpen.addEventListener("click", () => handleOpenItem(item.id, item.type));

            const btnPreview = cardBlock.querySelector(".btn-action-preview");
            btnPreview.addEventListener("click", (e) => {
                e.stopPropagation();
                if (typeof openQuickQuizPreview === "function") {
                    openQuickQuizPreview(item);
                } else {
                    handleOpenItem(item.id, item.type);
                }
            });

            const btnDelete = cardBlock.querySelector(".btn-action-delete");
            btnDelete.addEventListener("click", (e) => {
                e.stopPropagation();
                if (confirm(`Yakin ingin menghapus ${item.title}?`)) {
                    db.pemahaman = db.pemahaman.filter((p) => p.id !== item.id);
                    saveDatabase();
                    renderComprehensionList();
                }
            });

            comprehensionList.appendChild(cardBlock);
        });
    }

    function handleOpenItem(id, type) {
        const item = db.pemahaman.find((p) => p.id === id);
        if (!item) return;

        if (type === "pilihan-ganda") openQuizEditor(item);
        else if (type === "flash-card") openFlashcardEditor(item);
        else if (type === "checkpoint") openCheckpointEditor(item);
        else if (type === "tugas") openTugasEditor(item);
    }

    // Filter & Search Events
    pillBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            pillBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            currentFilter = btn.getAttribute("data-filter");
            renderComprehensionList();
        });
    });

    if (inputSearchPemahaman) {
        inputSearchPemahaman.addEventListener("input", () => {
            btnClearSearch.classList.toggle("hide", inputSearchPemahaman.value.trim().length === 0);
            renderComprehensionList();
        });
    }

    if (btnClearSearch) {
        btnClearSearch.addEventListener("click", () => {
            inputSearchPemahaman.value = "";
            btnClearSearch.classList.add("hide");
            renderComprehensionList();
        });
    }

    // FAB (+) Bottom Sheet
    if (btnFabAdd) btnFabAdd.addEventListener("click", () => modalSelectType.classList.remove("hide"));
    if (btnCloseSelectType) btnCloseSelectType.addEventListener("click", () => modalSelectType.classList.add("hide"));

    if (optCreateQuiz) {
        optCreateQuiz.addEventListener("click", () => {
            modalSelectType.classList.add("hide");
            handleCreateByType("pilihan-ganda");
        });
    }
    if (optCreateFlashcard) {
        optCreateFlashcard.addEventListener("click", () => {
            modalSelectType.classList.add("hide");
            handleCreateByType("flash-card");
        });
    }
    if (optCreateCheckpoint) {
        optCreateCheckpoint.addEventListener("click", () => {
            modalSelectType.classList.add("hide");
            handleCreateByType("checkpoint");
        });
    }
    if (optCreateTugas) {
        optCreateTugas.addEventListener("click", () => {
            modalSelectType.classList.add("hide");
            handleCreateByType("tugas");
        });
    }

    function handleCreateByType(type) {
        if (type === "pilihan-ganda") openQuizEditor(null);
        else if (type === "flash-card") openFlashcardEditor(null);
        else if (type === "checkpoint") openCheckpointEditor(null);
        else if (type === "tugas") openTugasEditor(null);
    }

    // ================= 4. EDITOR KUIS PILIHAN GANDA (Foto 4) =================
    let currentQuizQuestions = [];

    function openQuizEditor(quiz) {
        activeQuizEditing = quiz;
        hideAllScreens();
        screenQuizEditor.classList.remove("hide");
        switchQuizTab("draft");

        if (quiz) {
            inputQuizTitle.value = quiz.title;
            inputQuizDesc.value = quiz.description || "";
            currentQuizQuestions = JSON.parse(JSON.stringify(quiz.questions || []));
            renderRespondenList(quiz.respondents || []);
        } else {
            inputQuizTitle.value = "";
            inputQuizDesc.value = "";
            currentQuizQuestions = [
                {
                    text: "",
                    options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
                    correctIndex: 0,
                    points: 10
                }
            ];
            renderRespondenList([]);
        }
        renderQuestionsBuilder();
    }

    function renderQuestionsBuilder() {
        questionsContainer.innerHTML = "";
        quizQuestionsCount.textContent = `${currentQuizQuestions.length} Soal`;

        currentQuizQuestions.forEach((q, qIndex) => {
            const qCard = document.createElement("div");
            qCard.className = "question-item-card";

            qCard.innerHTML = `
                <div class="question-card-top">
                    <span class="question-num-tag">Soal ${qIndex + 1}</span>
                    <div class="question-top-actions">
                        <button class="btn-icon-tiny btn-dup-q" title="Duplikasi">ðŸ“‹</button>
                        <button class="btn-icon-tiny btn-del-q" title="Hapus">ðŸ—‘ï¸</button>
                    </div>
                </div>
                <div class="form-field">
                    <label class="field-label">Pertanyaan Soal</label>
                    <input type="text" class="form-input-text input-q-text" value="${escapeHtml(q.text)}" placeholder="Ketik pertanyaan...">
                </div>
                <div class="options-list">
                    <label class="field-label" style="margin-top:4px;">Pilihan Jawaban (Pilih radio untuk jawaban benar)</label>
                    ${q.options.map((opt, oIndex) => `
                        <div class="option-row ${q.correctIndex === oIndex ? "is-correct" : ""}">
                            <input type="radio" name="correct_q_${qIndex}" class="option-radio" value="${oIndex}" ${q.correctIndex === oIndex ? "checked" : ""}>
                            <input type="text" class="option-input input-opt-text" data-opt-idx="${oIndex}" value="${escapeHtml(opt)}" placeholder="Teks opsi...">
                        </div>
                    `).join("")}
                </div>
            `;

            qCard.querySelector(".input-q-text").addEventListener("input", (e) => {
                currentQuizQuestions[qIndex].text = e.target.value;
            });

            qCard.querySelectorAll(".input-opt-text").forEach((inp) => {
                inp.addEventListener("input", (e) => {
                    const oIdx = parseInt(e.target.getAttribute("data-opt-idx"), 10);
                    currentQuizQuestions[qIndex].options[oIdx] = e.target.value;
                });
            });

            qCard.querySelectorAll(".option-radio").forEach((r) => {
                r.addEventListener("change", (e) => {
                    currentQuizQuestions[qIndex].correctIndex = parseInt(e.target.value, 10);
                    renderQuestionsBuilder();
                });
            });

            qCard.querySelector(".btn-dup-q").addEventListener("click", () => {
                const clone = JSON.parse(JSON.stringify(currentQuizQuestions[qIndex]));
                currentQuizQuestions.splice(qIndex + 1, 0, clone);
                renderQuestionsBuilder();
            });

            qCard.querySelector(".btn-del-q").addEventListener("click", () => {
                if (currentQuizQuestions.length <= 1) return alert("Kuis minimal memiliki 1 soal.");
                currentQuizQuestions.splice(qIndex, 1);
                renderQuestionsBuilder();
            });

            questionsContainer.appendChild(qCard);
        });
    }

    if (btnAddQuestion) {
        btnAddQuestion.addEventListener("click", () => {
            currentQuizQuestions.push({
                text: "",
                options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
                correctIndex: 0,
                points: 10
            });
            renderQuestionsBuilder();
        });
    }

    function saveQuizData(isPublish = true) {
        const title = (inputQuizTitle.value || "").trim();
        if (!title) {
            alert("Harap isi judul kuis!");
            return inputQuizTitle.focus();
        }

        const newQuizItem = {
            id: activeQuizEditing ? activeQuizEditing.id : "quiz_" + Date.now(),
            type: "pilihan-ganda",
            typeLabel: "Pilihan Ganda",
            title: title,
            description: (inputQuizDesc.value || "").trim(),
            totalQuestions: currentQuizQuestions.length,
            questions: currentQuizQuestions,
            respondents: activeQuizEditing && activeQuizEditing.respondents ? activeQuizEditing.respondents : []
        };

        if (activeQuizEditing) {
            const idx = db.pemahaman.findIndex((p) => p.id === activeQuizEditing.id);
            if (idx !== -1) db.pemahaman[idx] = newQuizItem;
        } else {
            db.pemahaman.unshift(newQuizItem);
        }

        saveDatabase(db);
        alert(isPublish ? "ðŸŽ‰ Kuis Pilihan Ganda berhasil dipublikasikan!" : "ðŸ’¾ Draft kuis berhasil disimpan!");
        if (typeof returnToMateriModalIfDraft === "function" && returnToMateriModalIfDraft(newQuizItem.id)) return;
        closeToKurikulum();
        renderComprehensionList();
    }

    if (btnPublishQuiz) btnPublishQuiz.addEventListener("click", () => saveQuizData(true));
    if (btnSimpanDraftQuiz) btnSimpanDraftQuiz.addEventListener("click", () => saveQuizData(false));
    if (btnBackFromQuizEditor) btnBackFromQuizEditor.addEventListener("click", closeToKurikulum);
    if (btnCancelQuiz) btnCancelQuiz.addEventListener("click", closeToKurikulum);

    function switchQuizTab(tabName) {
        tabQuizDraft.classList.toggle("active", tabName === "draft");
        tabQuizResponden.classList.toggle("active", tabName === "responden");
        tabQuizSimulasi.classList.toggle("active", tabName === "simulasi");

        quizDraftArea.classList.toggle("hide", tabName !== "draft");
        quizRespondenArea.classList.toggle("hide", tabName !== "responden");
        quizSimulasiArea.classList.toggle("hide", tabName !== "simulasi");

        if (tabName === "simulasi") startQuizSimulation();
    }

    if (tabQuizDraft) tabQuizDraft.addEventListener("click", () => switchQuizTab("draft"));
    if (tabQuizResponden) tabQuizResponden.addEventListener("click", () => switchQuizTab("responden"));
    if (tabQuizSimulasi) tabQuizSimulasi.addEventListener("click", () => switchQuizTab("simulasi"));

    function renderRespondenList(respondents) {
        if (!respondenList) return;
        respondenList.innerHTML = "";
        if (!respondents || respondents.length === 0) {
            respondenList.innerHTML = `<div style="text-align:center; padding:20px; color:#64748b; font-size:12px;">Belum ada responden yang mengisi kuis ini.</div>`;
            return;
        }
        respondents.forEach((r) => {
            const row = document.createElement("div");
            row.className = "responden-row";
            const scoreClass = r.score >= 80 ? "score-high" : "score-mid";
            row.innerHTML = `
                <div>
                    <div class="responden-name">${escapeHtml(r.name)}</div>
                    <div class="responden-time">${escapeHtml(r.time)}</div>
                </div>
                <div class="responden-score-badge ${scoreClass}">Skor: ${r.score}</div>
            `;
            respondenList.appendChild(row);
        });
    }

    function startQuizSimulation() {
        simCurrentQ = 0;
        simAnswers = {};
        renderSimulasiQuestion();
    }

    function renderSimulasiQuestion() {
        if (!simulasiQuizPlayView) return;
        if (currentQuizQuestions.length === 0) {
            simulasiQuizPlayView.innerHTML = `<p style="text-align:center; color:#94a3b8; padding:30px;">Tambahkan pertanyaan terlebih dahulu untuk mencoba simulasi.</p>`;
            return;
        }
        const q = currentQuizQuestions[simCurrentQ];
        const isLast = simCurrentQ === currentQuizQuestions.length - 1;

        simulasiQuizPlayView.innerHTML = `
            <div style="background:#111827; border:1px solid #1f2937; border-radius:14px; padding:16px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
                    <span style="font-size:11px; font-weight:700; color:#60a5fa;">Pertanyaan ${simCurrentQ + 1} dari ${currentQuizQuestions.length}</span>
                    <span style="font-size:11px; color:#94a3b8;">Simulasi Peserta</span>
                </div>
                <h4 style="font-size:14px; color:#f8fafc; line-height:1.4; margin-bottom:14px;">${escapeHtml(q.text || "Pertanyaan belum diisi")}</h4>
                <div style="display:flex; flex-direction:column; gap:8px;">
                    ${q.options.map((opt, idx) => `
                        <button class="sheet-opt-btn btn-sim-opt" data-idx="${idx}" style="padding:10px 12px; ${simAnswers[simCurrentQ] === idx ? "border-color:#3b82f6; background:#1e3a8a;" : ""}">
                            <span style="font-weight:700; color:#93c5fd; width:20px;">${String.fromCharCode(65 + idx)}.</span>
                            <span style="font-size:12px; color:#f8fafc;">${escapeHtml(opt)}</span>
                        </button>
                    `).join("")}
                </div>
                <div style="display:flex; gap:8px; margin-top:16px;">
                    <button id="btnPrevSim" class="btn-secondary-action" ${simCurrentQ === 0 ? "disabled style='opacity:0.4;'" : ""}>Sebelumnya</button>
                    <button id="btnNextSim" class="btn-primary-action">${isLast ? "Selesaikan & Kirim" : "Lanjut Soal Berikutnya â–¶"}</button>
                </div>
            </div>
        `;

        simulasiQuizPlayView.querySelectorAll(".btn-sim-opt").forEach((b) => {
            b.addEventListener("click", () => {
                simAnswers[simCurrentQ] = parseInt(b.getAttribute("data-idx"), 10);
                renderSimulasiQuestion();
            });
        });

        const btnPrev = simulasiQuizPlayView.querySelector("#btnPrevSim");
        if (btnPrev) btnPrev.addEventListener("click", () => { if (simCurrentQ > 0) { simCurrentQ--; renderSimulasiQuestion(); } });

        const btnNext = simulasiQuizPlayView.querySelector("#btnNextSim");
        if (btnNext) btnNext.addEventListener("click", () => {
            if (isLast) calculateSimResult();
            else { simCurrentQ++; renderSimulasiQuestion(); }
        });
    }

    function calculateSimResult() {
        let correctCount = 0;
        currentQuizQuestions.forEach((q, idx) => {
            if (simAnswers[idx] === q.correctIndex) correctCount++;
        });
        const totalQ = currentQuizQuestions.length;
        const score = Math.round((correctCount / totalQ) * 100);

        simulasiQuizPlayView.innerHTML = `
            <div style="background:#111827; border:1px solid #1f2937; border-radius:14px; padding:24px; text-align:center;">
                <div style="font-size:48px; margin-bottom:8px;">${score >= 70 ? "ðŸ†" : "ðŸ“š"}</div>
                <h3 style="font-size:18px; color:#f8fafc; margin-bottom:6px;">Hasil Simulasi Kuis</h3>
                <p style="font-size:12px; color:#94a3b8; margin-bottom:14px;">Jawaban Benar: ${correctCount} dari ${totalQ} soal</p>
                <div style="font-size:32px; font-weight:800; color:${score >= 70 ? "#22c55e" : "#eab308"}; margin-bottom:16px;">
                    Skor: ${score} / 100
                </div>
                <div style="display:flex; flex-direction:column; gap:8px;">
                    <button id="btnRetrySim" class="btn-primary-action">Ulangi Simulasi ðŸ”</button>
                    <button id="btnBackToEditor" class="btn-secondary-action">Kembali ke Editor Soal</button>
                </div>
            </div>
        `;
        document.getElementById("btnRetrySim").addEventListener("click", startQuizSimulation);
        document.getElementById("btnBackToEditor").addEventListener("click", () => switchQuizTab("draft"));
    }

    // ================= 5. EDITOR FLASHCARD (Foto 5) =================
    let currentFlashCards = [];

    function openFlashcardEditor(deck) {
        activeFlashEditing = deck;
        hideAllScreens();
        screenFlashcardEditor.classList.remove("hide");

        if (deck) {
            inputFlashTitle.value = deck.title;
            inputFlashDesc.value = deck.description || "";
            currentFlashCards = JSON.parse(JSON.stringify(deck.cards || []));
        } else {
            inputFlashTitle.value = "";
            inputFlashDesc.value = "";
            currentFlashCards = [{ front: "Istilah / Konsep Depan", back: "Penjelasan / Definisi Belakang" }];
        }
        renderFlashCardsBuilder();
    }

    function renderFlashCardsBuilder() {
        flashCardsContainer.innerHTML = "";
        flashCardsCount.textContent = `${currentFlashCards.length} Kartu`;

        currentFlashCards.forEach((c, idx) => {
            const cardItem = document.createElement("div");
            cardItem.className = "flash-item-card";
            cardItem.innerHTML = `
                <div class="question-card-top">
                    <span class="question-num-tag" style="color:#f472b6;">Kartu ${idx + 1}</span>
                    <div class="question-top-actions">
                        <button class="btn-icon-tiny btn-dup-flash" title="Duplikasi">ðŸ“‹</button>
                        <button class="btn-icon-tiny btn-del-flash" title="Hapus">ðŸ—‘ï¸</button>
                    </div>
                </div>
                <div class="form-field" style="margin-bottom:8px;">
                    <label class="field-label">Sisi Depan (Pertanyaan / Konsep)</label>
                    <input type="text" class="form-input-text input-flash-front" value="${escapeHtml(c.front)}" placeholder="Contoh: Trias Politika">
                </div>
                <div class="form-field">
                    <label class="field-label">Sisi Belakang (Jawaban / Penjelasan)</label>
                    <textarea class="form-input-textarea input-flash-back" rows="2" placeholder="Definisi atau rangkuman konsep...">${escapeHtml(c.back)}</textarea>
                </div>
            `;
            cardItem.querySelector(".input-flash-front").addEventListener("input", (e) => currentFlashCards[idx].front = e.target.value);
            cardItem.querySelector(".input-flash-back").addEventListener("input", (e) => currentFlashCards[idx].back = e.target.value);
            cardItem.querySelector(".btn-dup-flash").addEventListener("click", () => {
                currentFlashCards.splice(idx + 1, 0, JSON.parse(JSON.stringify(currentFlashCards[idx])));
                renderFlashCardsBuilder();
            });
            cardItem.querySelector(".btn-del-flash").addEventListener("click", () => {
                if (currentFlashCards.length <= 1) return alert("Flashcard minimal harus ada 1 kartu.");
                currentFlashCards.splice(idx, 1);
                renderFlashCardsBuilder();
            });
            flashCardsContainer.appendChild(cardItem);
        });
    }

    if (btnAddFlashCard) btnAddFlashCard.addEventListener("click", () => {
        currentFlashCards.push({ front: "", back: "" });
        renderFlashCardsBuilder();
    });

    if (btnSaveFlash) {
        btnSaveFlash.addEventListener("click", () => {
            const title = (inputFlashTitle.value || "").trim();
            if (!title) return alert("Harap isi judul flashcard!");

            const newDeck = {
                id: activeFlashEditing ? activeFlashEditing.id : "flash_" + Date.now(),
                type: "flash-card",
                typeLabel: "Flash Card",
                title: title,
                description: (inputFlashDesc.value || "").trim(),
                cards: currentFlashCards
            };

            if (activeFlashEditing) {
                const idx = db.pemahaman.findIndex((p) => p.id === activeFlashEditing.id);
                if (idx !== -1) db.pemahaman[idx] = newDeck;
            } else {
                db.pemahaman.unshift(newDeck);
            }
            saveDatabase(db);
            alert("âœ¨ Seri Flashcard berhasil disimpan!");
            if (typeof returnToMateriModalIfDraft === "function" && returnToMateriModalIfDraft(newDeck.id)) return;
            closeToKurikulum();
            renderComprehensionList();
        });
    }

    if (btnBackFromFlashEditor) btnBackFromFlashEditor.addEventListener("click", closeToKurikulum);
    if (btnCancelFlash) btnCancelFlash.addEventListener("click", closeToKurikulum);

    // 3D Player Flashcard
    if (btnPlayFlashcard) {
        btnPlayFlashcard.addEventListener("click", () => {
            if (currentFlashCards.length === 0) return alert("Tambahkan kartu terlebih dahulu.");
            startFlashPlayer(inputFlashTitle.value || "Flashcard", currentFlashCards);
        });
    }

    function startFlashPlayer(title, cards) {
        playerDeck = JSON.parse(JSON.stringify(cards));
        playerIndex = 0;
        playerFlipped = false;
        hideAllScreens();
        screenFlashcardPlayer.classList.remove("hide");
        modalFlashFinish.classList.add("hide");
        playerDeckTitle.textContent = title;
        updatePlayerCardView();
    }

    function updatePlayerCardView() {
        if (!playerDeck || playerDeck.length === 0) return;
        playerFlipped = false;
        flipCardInner.classList.remove("flipped");

        const curCard = playerDeck[playerIndex];
        cardFrontText.textContent = curCard.front || "(Sisi depan kosong)";
        cardBackText.textContent = curCard.back || "(Penjelasan belakang kosong)";

        const total = playerDeck.length;
        const currentNum = playerIndex + 1;
        playerProgressFill.style.width = `${Math.round((currentNum / total) * 100)}%`;
        playerCounterText.textContent = `Kartu ${currentNum} dari ${total}`;
        btnPrevCard.disabled = playerIndex === 0;
        btnNextCard.textContent = playerIndex === total - 1 ? "Selesai ðŸŽ‰" : "Lanjut â–¶";
    }

    function toggleFlipCard() {
        playerFlipped = !playerFlipped;
        flipCardInner.classList.toggle("flipped", playerFlipped);
    }

    if (flipCardTarget) flipCardTarget.addEventListener("click", toggleFlipCard);
    if (btnFlipNow) btnFlipNow.addEventListener("click", toggleFlipCard);

    if (btnPrevCard) btnPrevCard.addEventListener("click", () => {
        if (playerIndex > 0) { playerIndex--; updatePlayerCardView(); }
    });
    if (btnNextCard) btnNextCard.addEventListener("click", () => {
        if (playerIndex < playerDeck.length - 1) { playerIndex++; updatePlayerCardView(); }
        else modalFlashFinish.classList.remove("hide");
    });
    if (btnShuffleCards) btnShuffleCards.addEventListener("click", () => {
        for (let i = playerDeck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [playerDeck[i], playerDeck[j]] = [playerDeck[j], playerDeck[i]];
        }
        playerIndex = 0;
        updatePlayerCardView();
        alert("ðŸ”€ Kartu berhasil diacak!");
    });
    if (btnCloseFlashPlayer) btnCloseFlashPlayer.addEventListener("click", closeToKurikulum);
    if (btnRepeatFlash) btnRepeatFlash.addEventListener("click", () => {
        modalFlashFinish.classList.add("hide");
        playerIndex = 0;
        updatePlayerCardView();
    });
    if (btnExitFlash) btnExitFlash.addEventListener("click", closeToKurikulum);

    // ================= 6. CHECKPOINT (Foto Checkpoint) =================
    let currentCpQuestions = [];

    function openCheckpointEditor(cp) {
        activeCpEditing = cp;
        hideAllScreens();
        screenCheckpointEditor.classList.remove("hide");

        switchCpTab("soal");

        if (cp) {
            inputCpTitle.value = cp.title;
            selectCpVideoRef.value = cp.videoRef || "all";
            currentCpQuestions = JSON.parse(JSON.stringify(cp.questions || []));
            renderCpGradingList(cp.submissions || []);
        } else {
            inputCpTitle.value = "";
            selectCpVideoRef.value = "all";
            currentCpQuestions = [
                {
                    text: "Sebutkan 2 hal penting yang kamu pelajari dari video tadi!",
                    guide: "Jawaban mencakup poin utama video pembelajaran."
                }
            ];
            renderCpGradingList([]);
        }
        renderCpQuestions();
    }

    function renderCpQuestions() {
        cpQuestionsContainer.innerHTML = "";
        cpQuestionsCount.textContent = `${currentCpQuestions.length} Pertanyaan`;

        currentCpQuestions.forEach((q, idx) => {
            const qCard = document.createElement("div");
            qCard.className = "question-item-card";
            qCard.innerHTML = `
                <div class="question-card-top">
                    <span class="question-num-tag" style="color:#facc15;">Pertanyaan Checkpoint ${idx + 1}</span>
                    <div class="question-top-actions">
                        <button class="btn-icon-tiny btn-dup-cp" title="Duplikasi">ðŸ“‹</button>
                        <button class="btn-icon-tiny btn-del-cp" title="Hapus">ðŸ—‘ï¸</button>
                    </div>
                </div>
                <div class="form-field" style="margin-bottom:8px;">
                    <label class="field-label">Pertanyaan Refleksi</label>
                    <input type="text" class="form-input-text input-cp-text" value="${escapeHtml(q.text)}" placeholder="Pertanyaan cepat...">
                </div>
                <div class="form-field">
                    <label class="field-label">Kunci / Panduan Jawaban Ideal</label>
                    <textarea class="form-input-textarea input-cp-guide" rows="2" placeholder="Panduan kriteria jawaban...">${escapeHtml(q.guide || "")}</textarea>
                </div>
            `;
            qCard.querySelector(".input-cp-text").addEventListener("input", (e) => currentCpQuestions[idx].text = e.target.value);
            qCard.querySelector(".input-cp-guide").addEventListener("input", (e) => currentCpQuestions[idx].guide = e.target.value);
            qCard.querySelector(".btn-dup-cp").addEventListener("click", () => {
                currentCpQuestions.splice(idx + 1, 0, JSON.parse(JSON.stringify(currentCpQuestions[idx])));
                renderCpQuestions();
            });
            qCard.querySelector(".btn-del-cp").addEventListener("click", () => {
                if (currentCpQuestions.length <= 1) return alert("Checkpoint minimal memiliki 1 pertanyaan.");
                currentCpQuestions.splice(idx, 1);
                renderCpQuestions();
            });
            cpQuestionsContainer.appendChild(qCard);
        });
    }

    if (btnAddCpQuestion) {
        btnAddCpQuestion.addEventListener("click", () => {
            currentCpQuestions.push({ text: "", guide: "" });
            renderCpQuestions();
        });
    }

    function switchCpTab(tabName) {
        tabCpSoal.classList.toggle("active", tabName === "soal");
        tabCpNilai.classList.toggle("active", tabName === "nilai");
        areaCpSoal.classList.toggle("hide", tabName !== "soal");
        areaCpNilai.classList.toggle("hide", tabName !== "nilai");
    }

    if (tabCpSoal) tabCpSoal.addEventListener("click", () => switchCpTab("soal"));
    if (tabCpNilai) tabCpNilai.addEventListener("click", () => switchCpTab("nilai"));

    // Render Nilai & Komentar Siswa Checkpoint (Foto Checkpoint Kanan)
    function renderCpGradingList(submissions) {
        if (!cpGradingList) return;
        cpGradingList.innerHTML = "";
        badgeCpStudentCount.textContent = `${submissions.length} Siswa Menjawab`;

        if (submissions.length === 0) {
            cpGradingList.innerHTML = `<div style="text-align:center; padding:25px; color:#64748b; font-size:12px;">Belum ada peserta yang mengumpulkan jawaban checkpoint ini.</div>`;
            return;
        }

        submissions.forEach((s, idx) => {
            const card = document.createElement("div");
            card.className = "grading-card";
            const statusBadge = s.status === "late" 
                ? `<span class="status-badge-late">Terlambat</span>` 
                : `<span class="status-badge-ontime">Tepat Waktu</span>`;

            card.innerHTML = `
                <div class="grading-header">
                    <div>
                        <span class="grading-student-name">${escapeHtml(s.studentName)}</span>
                        <span class="grading-submit-time">â€¢ ${escapeHtml(s.time)}</span>
                    </div>
                    ${statusBadge}
                </div>
                <div class="grading-submission-preview">
                    <b>Jawaban:</b><br>${escapeHtml(s.answer)}
                </div>
                <div class="grading-score-action">
                    <input type="number" class="grading-input-score input-score-cp" data-idx="${idx}" min="0" max="100" value="${s.score || 0}" placeholder="Nilai">
                    <input type="text" class="grading-comment-input input-comment-cp" data-idx="${idx}" value="${escapeHtml(s.comment || "")}" placeholder="Kasih nilai dan komentar...">
                </div>
            `;
            cpGradingList.appendChild(card);
        });
    }

    if (btnSaveCpGrading) {
        btnSaveCpGrading.addEventListener("click", () => {
            if (!activeCpEditing || !activeCpEditing.submissions) return;
            const scoreInputs = cpGradingList.querySelectorAll(".input-score-cp");
            const commentInputs = cpGradingList.querySelectorAll(".input-comment-cp");

            scoreInputs.forEach((inp) => {
                const idx = parseInt(inp.getAttribute("data-idx"), 10);
                const sub = activeCpEditing.submissions[idx];
                sub.score = parseInt(inp.value, 10) || 0;

                // Sinkronkan otomatis ke tabel analitik siswa di kelas
                if (db.classes) {
                    db.classes.forEach((c) => {
                        (c.students || []).forEach((st) => {
                            if (st.name === sub.studentName) {
                                st.checkpointScore = sub.score;
                                const q = st.quizScore || 0;
                                const cp = st.checkpointScore || 0;
                                const t = st.tugasScore || 0;
                                st.avgScore = Math.round((0.30 * q) + (0.30 * cp) + (0.40 * t));
                            }
                        });
                    });
                }
            });

            commentInputs.forEach((inp) => {
                const idx = parseInt(inp.getAttribute("data-idx"), 10);
                activeCpEditing.submissions[idx].comment = inp.value.trim();
            });

            const dbIdx = db.pemahaman.findIndex((p) => p.id === activeCpEditing.id);
            if (dbIdx !== -1) db.pemahaman[dbIdx] = activeCpEditing;
            saveDatabase(db);
            alert("âœ… Nilai dan komentar checkpoint berhasil diperbarui!");
        });
    }

    if (btnPublishCp) {
        btnPublishCp.addEventListener("click", () => {
            const title = (inputCpTitle.value || "").trim();
            if (!title) return alert("Harap isi judul checkpoint!");

            const newCp = {
                id: activeCpEditing ? activeCpEditing.id : "cp_" + Date.now(),
                type: "checkpoint",
                typeLabel: "Checkpoint",
                title: title,
                description: `Terkait video: ${selectCpVideoRef.options[selectCpVideoRef.selectedIndex].text}`,
                videoRef: selectCpVideoRef.value,
                questions: currentCpQuestions,
                submissions: activeCpEditing && activeCpEditing.submissions ? activeCpEditing.submissions : []
            };

            if (activeCpEditing) {
                const idx = db.pemahaman.findIndex((p) => p.id === activeCpEditing.id);
                if (idx !== -1) db.pemahaman[idx] = newCp;
            } else {
                db.pemahaman.unshift(newCp);
            }
            saveDatabase(db);
            alert("ðŸŽ¯ Checkpoint berhasil disimpan & diterbitkan!");
            if (typeof returnToMateriModalIfDraft === "function" && returnToMateriModalIfDraft(newCp.id)) return;
            closeToKurikulum();
            renderComprehensionList();
        });
    }

    if (btnBackFromCpEditor) btnBackFromCpEditor.addEventListener("click", closeToKurikulum);
    if (btnCancelCp) btnCancelCp.addEventListener("click", closeToKurikulum);
    if (btnCancelCpGrading) btnCancelCpGrading.addEventListener("click", closeToKurikulum);

    // Coba Kerjakan Checkpoint (Mode Siswa)
    if (btnPlayCpSimulasi) {
        btnPlayCpSimulasi.addEventListener("click", () => {
            openCheckpointView(activeCpEditing || {
                title: inputCpTitle.value || "Checkpoint Evaluasi",
                questions: currentCpQuestions
            });
        });
    }

    function openCheckpointView(cp) {
        hideAllScreens();
        screenCheckpointView.classList.remove("hide");
        modalCpSubmitted.classList.add("hide");

        viewCpTitle.textContent = cp.title || "Pengerjaan Checkpoint";
        viewCpBannerTitle.textContent = cp.title || "Checkpoint Evaluasi";
        viewCpQuestionsList.innerHTML = "";

        const questions = cp.questions || [];
        questions.forEach((q, idx) => {
            const box = document.createElement("div");
            box.className = "form-card-box";
            box.innerHTML = `
                <div style="font-size:11px; font-weight:700; color:#facc15; margin-bottom:4px;">Pertanyaan ${idx + 1}</div>
                <div style="font-size:13px; color:#f8fafc; margin-bottom:8px;">${escapeHtml(q.text)}</div>
                <textarea class="form-input-textarea cp-student-answer" rows="3" placeholder="Tulis jawaban pemahaman kamu di sini..."></textarea>
            `;
            viewCpQuestionsList.appendChild(box);
        });
    }

    if (btnSubmitCp) {
        btnSubmitCp.addEventListener("click", () => {
            modalCpSubmitted.classList.remove("hide");
        });
    }

    if (btnCloseModalCpSuccess) {
        btnCloseModalCpSuccess.addEventListener("click", () => {
            modalCpSubmitted.classList.add("hide");
            closeToKurikulum();
        });
    }

    if (btnBackFromCpView) btnBackFromCpView.addEventListener("click", closeToKurikulum);
    if (btnCancelSubmitCp) btnCancelSubmitCp.addEventListener("click", closeToKurikulum);

    // ================= 7. TUGAS / STUDI KASUS (Foto Buat Tugas) =================
    function openTugasEditor(tugas) {
        activeTugasEditing = tugas;
        hideAllScreens();
        screenTugasEditor.classList.remove("hide");

        switchTugasTab("soal");

        if (tugas) {
            inputTugasTitle.value = tugas.title;
            inputTugasDesc.value = tugas.description || "";
            inputTugasDeadline.value = tugas.deadline || "";
            selectTugasFormat.value = tugas.format || "Teks Esai / Ringkasan";
            inputTugasRubrik.value = tugas.rubrik || "Kelengkapan argumentasi dan analisis.";
            renderTugasGradingList(tugas.submissions || []);
        } else {
            inputTugasTitle.value = "";
            inputTugasDesc.value = "";
            inputTugasDeadline.value = "";
            selectTugasFormat.value = "Teks Esai / Ringkasan";
            inputTugasRubrik.value = "Kelengkapan argumentasi, ketajaman analisis, dan sistematika penulisan.";
            renderTugasGradingList([]);
        }
    }

    function switchTugasTab(tabName) {
        tabTugasSoal.classList.toggle("active", tabName === "soal");
        tabTugasNilai.classList.toggle("active", tabName === "nilai");
        areaTugasSoal.classList.toggle("hide", tabName !== "soal");
        areaTugasNilai.classList.toggle("hide", tabName !== "nilai");
    }

    if (tabTugasSoal) tabTugasSoal.addEventListener("click", () => switchTugasTab("soal"));
    if (tabTugasNilai) tabTugasNilai.addEventListener("click", () => switchTugasTab("nilai"));

    // Render Nilai Tugas Siswa (Foto Buat Tugas Kanan)
    function renderTugasGradingList(submissions) {
        if (!tugasGradingList) return;
        tugasGradingList.innerHTML = "";
        badgeTugasStudentCount.textContent = `${submissions.length} Siswa Mengumpulkan`;

        if (submissions.length === 0) {
            tugasGradingList.innerHTML = `<div style="text-align:center; padding:25px; color:#64748b; font-size:12px;">Belum ada tugas yang dikumpulkan siswa.</div>`;
            return;
        }

        submissions.forEach((s, idx) => {
            const card = document.createElement("div");
            card.className = "grading-card";
            const linkHtml = s.link ? `<div style="margin-top:4px;"><a href="${s.link}" target="_blank" style="color:#60a5fa; text-decoration:none; font-size:11px;">ðŸ”— Buka Lampiran Tugas Siswa</a></div>` : "";

            card.innerHTML = `
                <div class="grading-header">
                    <div>
                        <span class="grading-student-name">${escapeHtml(s.studentName)}</span>
                        <span class="grading-submit-time">â€¢ ${escapeHtml(s.time)}</span>
                    </div>
                    <span class="status-badge-ontime">Terkumpul</span>
                </div>
                <div class="grading-submission-preview">
                    <b>Ringkasan Jawaban:</b><br>${escapeHtml(s.answer)}
                    ${linkHtml}
                </div>
                <div class="grading-score-action">
                    <input type="number" class="grading-input-score input-score-tugas" data-idx="${idx}" min="0" max="100" value="${s.score || 0}" placeholder="Nilai">
                    <input type="text" class="grading-comment-input input-comment-tugas" data-idx="${idx}" value="${escapeHtml(s.comment || "")}" placeholder="Kasih nilai dan komentar umpan balik...">
                </div>
            `;
            tugasGradingList.appendChild(card);
        });
    }

    if (btnSaveTugasGrading) {
        btnSaveTugasGrading.addEventListener("click", () => {
            if (!activeTugasEditing || !activeTugasEditing.submissions) return;
            const scoreInputs = tugasGradingList.querySelectorAll(".input-score-tugas");
            const commentInputs = tugasGradingList.querySelectorAll(".input-comment-tugas");

            scoreInputs.forEach((inp) => {
                const idx = parseInt(inp.getAttribute("data-idx"), 10);
                const sub = activeTugasEditing.submissions[idx];
                sub.score = parseInt(inp.value, 10) || 0;

                // Sinkronkan otomatis ke tabel analitik siswa di kelas
                if (db.classes) {
                    db.classes.forEach((c) => {
                        (c.students || []).forEach((st) => {
                            if (st.name === sub.studentName) {
                                st.tugasScore = sub.score;
                                const q = st.quizScore || 0;
                                const cp = st.checkpointScore || 0;
                                const t = st.tugasScore || 0;
                                st.avgScore = Math.round((0.30 * q) + (0.30 * cp) + (0.40 * t));
                            }
                        });
                    });
                }
            });

            commentInputs.forEach((inp) => {
                const idx = parseInt(inp.getAttribute("data-idx"), 10);
                activeTugasEditing.submissions[idx].comment = inp.value.trim();
            });

            const dbIdx = db.pemahaman.findIndex((p) => p.id === activeTugasEditing.id);
            if (dbIdx !== -1) db.pemahaman[dbIdx] = activeTugasEditing;
            saveDatabase(db);
            alert("âœ… Nilai dan komentar umpan balik tugas berhasil disimpan!");
        });
    }

    if (btnPublishTugas) {
        btnPublishTugas.addEventListener("click", () => {
            const title = (inputTugasTitle.value || "").trim();
            if (!title) return alert("Harap isi judul tugas!");

            const newTugas = {
                id: activeTugasEditing ? activeTugasEditing.id : "tugas_" + Date.now(),
                type: "tugas",
                typeLabel: "Tugas",
                title: title,
                description: (inputTugasDesc.value || "").trim(),
                deadline: inputTugasDeadline.value || "2026-12-01",
                format: selectTugasFormat.value,
                rubrik: inputTugasRubrik.value.trim(),
                submissions: activeTugasEditing && activeTugasEditing.submissions ? activeTugasEditing.submissions : []
            };

            if (activeTugasEditing) {
                const idx = db.pemahaman.findIndex((p) => p.id === activeTugasEditing.id);
                if (idx !== -1) db.pemahaman[idx] = newTugas;
            } else {
                db.pemahaman.unshift(newTugas);
            }
            saveDatabase(db);
            alert("ðŸ“‹ Tugas baru berhasil diterbitkan!");
            if (typeof returnToMateriModalIfDraft === "function" && returnToMateriModalIfDraft(newTugas.id)) return;
            closeToKurikulum();
            renderComprehensionList();
        });
    }

    if (btnBackFromTugasEditor) btnBackFromTugasEditor.addEventListener("click", closeToKurikulum);
    if (btnCancelTugas) btnCancelTugas.addEventListener("click", closeToKurikulum);
    if (btnCancelTugasGrading) btnCancelTugasGrading.addEventListener("click", closeToKurikulum);

    // Buka View Pengumpulan Tugas Siswa
    if (btnPlayTugasSimulasi) {
        btnPlayTugasSimulasi.addEventListener("click", () => {
            openTugasView(activeTugasEditing || {
                title: inputTugasTitle.value || "Tugas Studi Kasus",
                description: inputTugasDesc.value || "Instruksi tugas...",
                deadline: inputTugasDeadline.value || "2026-11-30"
            });
        });
    }

    function openTugasView(tugas) {
        hideAllScreens();
        screenTugasView.classList.remove("hide");
        modalTugasSubmitted.classList.add("hide");

        viewTugasTitle.textContent = tugas.title || "Pengumpulan Tugas";
        viewTugasBannerTitle.textContent = tugas.title || "Tugas Studi Kasus";
        viewTugasBannerDesc.textContent = tugas.description || "Silakan kerjakan tugas sesuai arahan pengajar.";
        viewTugasDeadlineBadge.textContent = `â° Batas Waktu: ${tugas.deadline || "Segera"}`;
        inputUserTugasSubmission.value = "";
        inputUserTugasLink.value = "";
    }

    if (btnSubmitTugas) {
        btnSubmitTugas.addEventListener("click", () => {
            const ans = inputUserTugasSubmission.value.trim();
            if (!ans) return alert("Harap isi teks ringkasan/jawaban tugas kamu.");
            modalTugasSubmitted.classList.remove("hide");
        });
    }

    if (btnCloseModalTugasSuccess) {
        btnCloseModalTugasSuccess.addEventListener("click", () => {
            modalTugasSubmitted.classList.add("hide");
            closeToKurikulum();
        });
    }

    if (btnBackFromTugasView) btnBackFromTugasView.addEventListener("click", closeToKurikulum);
    if (btnCancelSubmitTugas) btnCancelSubmitTugas.addEventListener("click", closeToKurikulum);

    // ================= 8. HUB DETAIL KELAS & MATERI (Sesuai Foto 3) =================
    function renderClassList() {
        if (!classListContainer) return;
        classListContainer.innerHTML = "";
        const classes = db.classes || [];

        if (classes.length === 0) {
            classListContainer.innerHTML = `
                <div style="text-align:center; padding:40px 10px; color:#64748b;">
                    <div style="font-size:36px; margin-bottom:8px;">ðŸ«</div>
                    <div style="font-size:13px; font-weight:600; color:#cbd5e1;">Belum Ada Kelas Terdaftar</div>
                    <div style="font-size:11px; margin-top:4px;">Klik tombol "+ Tambah Kelas Baru" di atas untuk membuat kelas.</div>
                </div>
            `;
            return;
        }

        classes.forEach((cls) => {
            const card = document.createElement("div");
            card.className = "inner-item-card";
            card.style.marginBottom = "10px";

            const countMateri = (cls.materi || []).length;
            const countStudents = (cls.students || []).length;

            card.innerHTML = `
                <div class="item-info-text">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span class="item-main-title">${escapeHtml(cls.name)}</span>
                        <span style="font-size:9px; background:#1e3a8a; color:#93c5fd; padding:1px 6px; border-radius:4px; font-weight:700;">${escapeHtml(cls.code || "KLS")}</span>
                    </div>
                    <div class="item-sub-desc">${escapeHtml(cls.desc || "")}</div>
                    <div style="font-size:10px; color:#60a5fa; margin-top:4px; font-weight:600;">
                        ðŸ“– ${countMateri} Modul Materi â€¢ ðŸ‘¥ ${countStudents} Siswa Terdaftar
                    </div>
                </div>
                <div class="item-arrow-icon">â€º</div>
            `;

            card.addEventListener("click", () => openClassDetail(cls));
            classListContainer.appendChild(card);
        });
    }

    function openClassDetail(cls) {
        activeClassDetail = cls;
        hideAllScreens();
        screenClassDetail.classList.remove("hide");

        classHeroName.textContent = cls.name;
        classHeroDesc.textContent = cls.desc || "Kurikulum pembelajaran terpadu";
        classHeroCode.textContent = cls.code || "KLS-2026";

        switchClassTab("materi");
        updateClassProgressMetrics(cls);
        renderClassMateri(cls);
        renderClassStudents(cls);
    }

    function switchClassTab(tabName) {
        tabClassMateri.classList.toggle("active", tabName === "materi");
        tabClassPeserta.classList.toggle("active", tabName === "peserta");
        areaClassMateri.classList.toggle("hide", tabName !== "materi");
        areaClassPeserta.classList.toggle("hide", tabName !== "peserta");
    }

    if (tabClassMateri) tabClassMateri.addEventListener("click", () => switchClassTab("materi"));
    if (tabClassPeserta) tabClassPeserta.addEventListener("click", () => switchClassTab("peserta"));

    // DOM Tambahan untuk Edit Materi & Mulai Reels Materi
    const btnMulaiReelsMateri = document.getElementById("btnMulaiReelsMateri");

    // ================= PROGRESS BAR & METRIK KELAS =================
    function updateClassProgressMetrics(cls) {
        if (!cls) return;
        const materiList = cls.materi || [];
        let totalVideos = 0;
        const allVideoIds = [];

        materiList.forEach((m) => {
            const subVideos = (m.videos && m.videos.length > 0) ? m.videos : [
                {
                    id: (m.id || "mat") + "_v1",
                    title: (m.videoTitle && !m.videoTitle.includes("tiktok_") && !m.videoTitle.includes("_nwm_")) ? m.videoTitle : `${m.title} (${m.part || 'Part 1'})`,
                    videoUrl: m.videoUrl,
                    part: m.part || "Part 1"
                }
            ];
            totalVideos += subVideos.length;
            subVideos.forEach((sv, svIdx) => {
                allVideoIds.push({
                    id: sv.id || `${m.id}_v${svIdx + 1}`,
                    title: sv.title || `${m.title} (${sv.part || ('Part ' + (svIdx + 1))})`
                });
            });
        });

        const student = (cls.students && cls.students.find((s) => s.name === "Hilal Hilmawan")) || (cls.students && cls.students[0]) || null;
        let completedCount = 0;
        if (student && student.completedVideos && student.completedVideos.length > 0) {
            allVideoIds.forEach((vidObj) => {
                const isDone = student.completedVideos.some((cv) => cv.videoId === vidObj.id || cv.videoTitle === vidObj.title);
                if (isDone) completedCount++;
            });
        }

        const pct = totalVideos > 0 ? Math.min(100, Math.round((completedCount / totalVideos) * 100)) : 0;

        if (classProgressSummaryText) {
            classProgressSummaryText.textContent = `${completedCount}/${totalVideos} Video Selesai (${pct}%)`;
        }
        if (classHeroProgressBar) {
            classHeroProgressBar.style.width = `${pct}%`;
        }
        if (classTotalModulesSub) {
            classTotalModulesSub.textContent = `${materiList.length} Bab â€¢ ${totalVideos} Video`;
        }
    }

    // ================= ACTION SHEET MODAL MENU BAB (â€¢â€¢â€¢) =================
    let activeChapterMenuContext = null;

    function openChapterMenu(bab, babIdx) {
        activeChapterMenuContext = { bab, babIdx };
        if (chapterMenuTitle) chapterMenuTitle.textContent = `${babIdx + 1}. ${bab.title}`;
        const subCount = (bab.videos && bab.videos.length > 0) ? bab.videos.length : 1;
        if (chapterMenuSubtitle) chapterMenuSubtitle.textContent = `${subCount} Video Part â€¢ Kelola Konten Bab`;
        if (modalChapterMenu) modalChapterMenu.classList.remove("hide");
    }

    function closeChapterMenu() {
        if (modalChapterMenu) modalChapterMenu.classList.add("hide");
        activeChapterMenuContext = null;
    }

    if (btnCloseChapterMenu) btnCloseChapterMenu.addEventListener("click", closeChapterMenu);
    if (modalChapterMenu) {
        modalChapterMenu.addEventListener("click", (e) => {
            if (e.target === modalChapterMenu) closeChapterMenu();
        });
    }

    if (btnMenuAddVideo) {
        btnMenuAddVideo.addEventListener("click", () => {
            if (!activeChapterMenuContext) return;
            const { bab, babIdx } = activeChapterMenuContext;
            closeChapterMenu();
            triggerAddVideoToBab(bab, babIdx);
        });
    }

    if (btnMenuEditChapter) {
        btnMenuEditChapter.addEventListener("click", () => {
            if (!activeChapterMenuContext) return;
            const { bab, babIdx } = activeChapterMenuContext;
            closeChapterMenu();
            triggerEditChapter(bab, babIdx);
        });
    }

    if (btnMenuPlayChapter) {
        btnMenuPlayChapter.addEventListener("click", () => {
            if (!activeChapterMenuContext) return;
            const { bab } = activeChapterMenuContext;
            closeChapterMenu();
            playBabInReels(bab, 0);
        });
    }

    if (btnMenuDeleteChapter) {
        btnMenuDeleteChapter.addEventListener("click", () => {
            if (!activeChapterMenuContext) return;
            const { bab, babIdx } = activeChapterMenuContext;
            closeChapterMenu();
            if (confirm(`Hapus seluruh modul Bab "${bab.title}" beserta videonya?`)) {
                activeClassDetail.materi.splice(babIdx, 1);
                saveDatabase(db);
                updateClassProgressMetrics(activeClassDetail);
                renderClassMateri(activeClassDetail);
            }
        });
    }

    function playBabInReels(bab, svIndex = 0) {
        if (!activeClassDetail) return;
        localStorage.setItem("hhi_active_reels_course", JSON.stringify({
            classId: activeClassDetail.id,
            className: `${activeClassDetail.name} â€¢ ${bab.title}`,
            classCode: activeClassDetail.code,
            startIndex: svIndex,
            materi: [bab]
        }));
        window.location.href = "reels_kurikulum.html";
    }

    function triggerAddVideoToBab(m, idx) {
        const subVideos = (m.videos && m.videos.length > 0) ? m.videos : [
            {
                id: (m.id || "mat") + "_v1",
                title: (m.videoTitle && !m.videoTitle.includes("tiktok_") && !m.videoTitle.includes("_nwm_")) ? m.videoTitle : `${m.title} (${m.part || 'Part 1'})`,
                videoUrl: m.videoUrl,
                part: m.part || "Part 1"
            }
        ];

        if (modalMateriHeaderTitle) modalMateriHeaderTitle.textContent = `âž• Tambah Video ke: ${m.title}`;
        if (inputMateriEditId) inputMateriEditId.value = "";
        if (inputMateriTargetBabId) inputMateriTargetBabId.value = m.id;
        if (inputMateriMode) inputMateriMode.value = "add_subvideo";

        if (boxTargetBabInfo) boxTargetBabInfo.classList.remove("hide");
        if (targetBabNameLabel) targetBabNameLabel.textContent = `${idx + 1}. ${m.title}`;
        if (rowBabTitle) rowBabTitle.style.display = "none";
        if (rowVideoTitle) rowVideoTitle.style.display = "block";

        if (inputMateriTitle) inputMateriTitle.value = m.title;
        if (inputMateriPart) inputMateriPart.value = `Part ${subVideos.length + 1}`;
        if (inputMateriVideoCustomTitle) {
            inputMateriVideoCustomTitle.value = "";
            inputMateriVideoCustomTitle.placeholder = `Judul Video Part ${subVideos.length + 1} (contoh: Lanjutan Penjelasan & Simulasi)`;
        }
        if (inputMateriDesc) inputMateriDesc.value = "";

        resetMateriUploadForm();
        setVideoSourceMode("library");
        populateLibraryVideoSelect();
        populatePemahamanSelect();
        modalAddMateri.classList.remove("hide");
    }

    async function triggerEditChapter(m, idx) {
        const subVideos = (m.videos && m.videos.length > 0) ? m.videos : [
            {
                id: (m.id || "mat") + "_v1",
                title: (m.videoTitle && !m.videoTitle.includes("tiktok_") && !m.videoTitle.includes("_nwm_")) ? m.videoTitle : `${m.title} (${m.part || 'Part 1'})`,
                videoUrl: m.videoUrl,
                part: m.part || "Part 1"
            }
        ];

        if (modalMateriHeaderTitle) modalMateriHeaderTitle.textContent = "âœï¸ Edit Materi Playlist / Bab";
        if (inputMateriEditId) inputMateriEditId.value = m.id;
        if (inputMateriTargetBabId) inputMateriTargetBabId.value = "";
        if (inputMateriMode) inputMateriMode.value = "edit_bab";

        if (boxTargetBabInfo) boxTargetBabInfo.classList.add("hide");
        if (rowBabTitle) rowBabTitle.style.display = "grid";
        if (rowVideoTitle) rowVideoTitle.style.display = "block";

        if (inputMateriTitle) inputMateriTitle.value = m.title;
        if (inputMateriPart) inputMateriPart.value = m.part || `Part 1`;
        if (inputMateriVideoCustomTitle) {
            inputMateriVideoCustomTitle.value = (subVideos[0] && !subVideos[0].title.includes("tiktok_")) ? subVideos[0].title : "";
        }
        if (inputMateriDesc) inputMateriDesc.value = m.desc || "";

        resetMateriUploadForm();
        setVideoSourceMode("library");
        await populateLibraryVideoSelect(subVideos[0] ? subVideos[0].videoUrl : m.videoUrl);
        populatePemahamanSelect(m.linkedQuizId || "");
        updateMateriVideoPreview(subVideos[0] ? subVideos[0].videoUrl : m.videoUrl);

        modalAddMateri.classList.remove("hide");
    }

    // ================= RENDER MATERI MODUL SPOTIFY-STYLE =================
    function renderClassMateri(cls) {
        if (!materiListContainer) return;
        materiListContainer.innerHTML = "";

        const materiList = cls.materi || [];
        if (materiList.length === 0) {
            materiListContainer.innerHTML = `
                <div style="text-align:center; padding:36px 16px; color:#64748b; font-size:12px; background:#111827; border-radius:12px; border:1px dashed rgba(255,255,255,0.08);">
                    <div style="font-size:28px; margin-bottom:8px;">ðŸŽ¬</div>
                    <div style="font-weight:700; color:#f1f5f9; margin-bottom:4px;">Belum ada materi pembelajaran di kelas ini</div>
                    <div style="color:#94a3b8; font-size:11px;">Klik "+ Tambah Materi" di atas untuk menambahkan Bab & playlist video pembelajaran.</div>
                </div>
            `;
            updateClassProgressMetrics(cls);
            return;
        }

        const student = (cls.students && cls.students.find((s) => s.name === "Hilal Hilmawan")) || (cls.students && cls.students[0]) || null;
        const completedVideos = student && student.completedVideos ? student.completedVideos : [];

        materiList.forEach((m, idx) => {
            const card = document.createElement("div");
            card.className = "spotify-chapter-card";
            card.setAttribute("data-bab-idx", idx);

            const subVideos = (m.videos && m.videos.length > 0) ? m.videos : [
                {
                    id: (m.id || "mat") + "_v1",
                    title: (m.videoTitle && !m.videoTitle.includes("tiktok_") && !m.videoTitle.includes("_nwm_")) ? m.videoTitle : `${m.title} (${m.part || 'Part 1'})`,
                    videoUrl: m.videoUrl,
                    part: m.part || "Part 1"
                }
            ];

            let tracksHtml = "";
            subVideos.forEach((sv, svIdx) => {
                let cleanSvTitle = sv.title || `${m.title} (${sv.part || ('Part ' + (svIdx + 1))})`;
                if (cleanSvTitle.includes("tiktok_") || cleanSvTitle.includes("_nwm_") || cleanSvTitle.endsWith(".mp4") || cleanSvTitle.endsWith(".webm")) {
                    cleanSvTitle = `${m.title} (${sv.part || ('Part ' + (svIdx + 1))})`;
                }

                const svId = sv.id || `${m.id}_v${svIdx + 1}`;
                const isWatched = completedVideos.some((cv) => cv.videoId === svId || cv.videoTitle === cleanSvTitle || cv.videoTitle === sv.title);

                const delSvBtnHtml = subVideos.length > 1 ? `
                    <button class="btn-track-del-inline" data-bab-idx="${idx}" data-sv-idx="${svIdx}" title="Hapus Video Part Ini" type="button">ðŸ—‘ï¸</button>
                ` : "";

                const trackNumStr = String(svIdx + 1).padStart(2, '0');
                const partLabel = sv.part ? escapeHtml(sv.part) : `Part ${svIdx + 1}`;

                tracksHtml += `
                    <div class="spotify-track-row" data-bab-idx="${idx}" data-sv-idx="${svIdx}">
                        <div class="spotify-track-col-index">
                            <span class="track-number">${trackNumStr}</span>
                            <span class="track-play-hover">â–¶</span>
                        </div>
                        <div class="spotify-track-col-info">
                            <div class="spotify-track-title">${escapeHtml(cleanSvTitle)}</div>
                            <div class="spotify-track-sub">
                                <span>${partLabel}</span>
                                ${isWatched ? '<span style="color:#10b981; font-weight:700;">â€¢ Tuntas 95%</span>' : ''}
                            </div>
                        </div>
                        <div class="spotify-track-col-trailing">
                            ${isWatched ? '<span class="badge-track-done" title="Sudah ditonton â‰¥ 95%">âœ…</span>' : ''}
                            <span class="track-duration-text">1:17</span>
                            ${delSvBtnHtml}
                        </div>
                    </div>
                `;
            });

            let checkpointTrackHtml = "";
            if (m.linkedQuizId && m.linkedQuizTitle) {
                checkpointTrackHtml = `
                    <div class="spotify-track-row spotify-checkpoint-track-row btn-linked-quiz" data-quiz-id="${m.linkedQuizId}">
                        <div class="spotify-track-col-index">
                            <span style="font-size:12px;">ðŸ“</span>
                        </div>
                        <div class="spotify-track-col-info">
                            <div class="spotify-track-title" style="color:#93c5fd; font-weight:700;">Evaluasi: ${escapeHtml(m.linkedQuizTitle)}</div>
                            <div class="spotify-track-sub">
                                <span class="badge-checkpoint-tag">Uji Pemahaman</span>
                                <span>â€¢ Ketuk untuk buka kuis</span>
                            </div>
                        </div>
                        <div class="spotify-track-col-trailing">
                            <span style="font-size:12px; color:#60a5fa; font-weight:700;">â€º</span>
                        </div>
                    </div>
                `;
            }

            const descHtml = m.desc ? `<div class="spotify-chapter-desc">${escapeHtml(m.desc)}</div>` : "";

            card.innerHTML = `
                <div class="spotify-chapter-header">
                    <div class="spotify-chapter-meta">
                        <span class="spotify-chapter-kicker">BAB ${idx + 1}</span>
                        <h4 class="spotify-chapter-title">${escapeHtml(m.title)}</h4>
                        <div class="spotify-chapter-sub">
                            <span>${subVideos.length} Video Part</span>
                            <span>â€¢</span>
                            <span>${escapeHtml(m.part || ('Part ' + (idx + 1)))}</span>
                            ${m.linkedQuizTitle ? `<span>â€¢</span><span style="color:#60a5fa;">ðŸ“ Ada Checkpoint</span>` : ''}
                        </div>
                    </div>
                    <div class="spotify-chapter-actions">
                        <button class="btn-spotify-play-chapter" data-bab-idx="${idx}" title="Putar Bab ${idx + 1} di Reels" type="button">
                            <span style="margin-left:2px; font-size:12px;">â–¶</span>
                        </button>
                        <button class="btn-chapter-menu-trigger" data-bab-idx="${idx}" title="Opsi Bab Lainnya (â€¢â€¢â€¢)" type="button">
                            â€¢â€¢â€¢
                        </button>
                    </div>
                </div>

                ${descHtml}

                <div class="spotify-tracklist">
                    ${tracksHtml}
                    ${checkpointTrackHtml}
                </div>

                <div class="spotify-chapter-footer">
                    <button class="btn-spotify-add-track" data-bab-idx="${idx}" type="button">
                        <span style="font-size:12px; margin-right:4px;">âž•</span>
                        <span>Tambah Video Part ke Bab Ini</span>
                    </button>
                </div>
            `;

            // Row click: play video in reels starting at that specific part
            card.querySelectorAll(".spotify-track-row:not(.spotify-checkpoint-track-row)").forEach((rowEl) => {
                rowEl.addEventListener("click", (e) => {
                    if (e.target.closest(".btn-track-del-inline")) return;
                    const svIdx = parseInt(rowEl.getAttribute("data-sv-idx"), 10) || 0;
                    playBabInReels(m, svIdx);
                });
            });

            // Inline delete sub-video
            card.querySelectorAll(".btn-track-del-inline").forEach((delBtn) => {
                delBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const svIdx = parseInt(delBtn.getAttribute("data-sv-idx"), 10);
                    if (m.videos && m.videos[svIdx]) {
                        const vName = m.videos[svIdx].title || `Video Part ${svIdx + 1}`;
                        if (confirm(`Hapus ${vName} dari ${m.title}?`)) {
                            m.videos.splice(svIdx, 1);
                            saveDatabase(db);
                            updateClassProgressMetrics(cls);
                            renderClassMateri(cls);
                        }
                    }
                });
            });

            // Play Bab button
            card.querySelector(".btn-spotify-play-chapter").addEventListener("click", (e) => {
                e.stopPropagation();
                playBabInReels(m, 0);
            });

            // Menu (â€¢â€¢â€¢) trigger
            card.querySelector(".btn-chapter-menu-trigger").addEventListener("click", (e) => {
                e.stopPropagation();
                openChapterMenu(m, idx);
            });

            // Footer "+ Tambah Video Part ke Bab Ini"
            card.querySelector(".btn-spotify-add-track").addEventListener("click", (e) => {
                e.stopPropagation();
                triggerAddVideoToBab(m, idx);
            });

            // Checkpoint row click
            const btnQuiz = card.querySelector(".btn-linked-quiz");
            if (btnQuiz) {
                btnQuiz.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const quizId = btnQuiz.getAttribute("data-quiz-id");
                    const qObj = db.pemahaman.find((p) => p.id === quizId);
                    if (qObj) handleOpenItem(qObj.id, qObj.type);
                });
            }

            materiListContainer.appendChild(card);
        });

        // Always sync progress bar & indicators
        updateClassProgressMetrics(cls);
    }

    // Event Tombol Hero: Mulai Belajar Materi Reels
    if (btnMulaiReelsMateri) {
        btnMulaiReelsMateri.addEventListener("click", () => {
            if (!activeClassDetail || !activeClassDetail.materi || activeClassDetail.materi.length === 0) {
                return alert("Kelas ini belum memiliki materi video. Tambahkan materi terlebih dahulu!");
            }
            localStorage.setItem("hhi_active_reels_course", JSON.stringify({
                classId: activeClassDetail.id,
                className: activeClassDetail.name,
                classCode: activeClassDetail.code,
                startIndex: 0,
                materi: activeClassDetail.materi
            }));
            window.location.href = "reels_kurikulum.html";
        });
    }

    // ================= PUSTAKA VIDEO PUSAT & LIVE PREVIEW VIDEO =================
    async function populateLibraryVideoSelect(selectedUrl = "") {
        if (!selectMateriVideo) return;

        let videos = [];
        // 1. Ambil dari Supabase jika siap
        if (typeof CloudService !== "undefined" && CloudService.isSupabaseReady()) {
            try {
                const cloudVideos = await CloudService.fetchVideosFromSupabase();
                if (cloudVideos && cloudVideos.length > 0) {
                    videos = cloudVideos;
                }
            } catch (e) {
                console.warn("Gagal fetch Supabase videos di kurikulum:", e);
            }
        }

        // 2. Ambil dari LocalStorage utama CRUD (video_explorer_mvp_v4_videos)
        if (videos.length === 0) {
            try {
                const localVideosRaw = localStorage.getItem("video_explorer_mvp_v4_videos");
                if (localVideosRaw) {
                    const parsed = JSON.parse(localVideosRaw);
                    if (Array.isArray(parsed) && parsed.length > 0) videos = parsed;
                }
            } catch (e) {}
        }

        // 3. Fallback default video jika belum ada
        if (!videos || videos.length === 0) {
            videos = [
                { title: "Video Perdana Cloudinary", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/v1794139905/osaocjepqyfe5twed8zs.mp4" },
                { title: "Desain UI Mobile Reels", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
                { title: "Tips Animasi Like & Komentar", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" }
            ];
        }

        // 4. Sertakan juga video yang sudah dipakai di kurikulum agar konsisten
        if (db.classes) {
            db.classes.forEach((c) => {
                (c.materi || []).forEach((m) => {
                    if (m.videoUrl && !videos.some((v) => v.videoUrl === m.videoUrl)) {
                        videos.push({ title: m.videoTitle || m.title, videoUrl: m.videoUrl });
                    }
                });
            });
        }

        selectMateriVideo.innerHTML = "";
        videos.forEach((v) => {
            const opt = document.createElement("option");
            opt.value = v.videoUrl;
            opt.text = v.title || "Video Reels";
            selectMateriVideo.appendChild(opt);
        });

        if (selectedUrl) {
            selectMateriVideo.value = selectedUrl;
        }

        updateMateriVideoPreview();
    }

    function saveVideoToCentralLibrary(title, videoUrl) {
        if (!videoUrl) return;
        try {
            const raw = localStorage.getItem("video_explorer_mvp_v4_videos");
            let list = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(list)) list = [];
            if (!list.some((v) => v.videoUrl === videoUrl)) {
                list.unshift({
                    id: "vid_" + Date.now(),
                    title: title || "Video Reels",
                    description: "Diunggah melalui Modul Kurikulum & Kelas",
                    videoUrl: videoUrl,
                    likes: 0,
                    isLiked: false,
                    comments: [],
                    createdAt: "Baru saja"
                });
                localStorage.setItem("video_explorer_mvp_v4_videos", JSON.stringify(list));
            }
        } catch (e) {}

        // Sinkronisasi otomatis ke Supabase database jika terhubung
        if (typeof CloudService !== "undefined" && CloudService.isSupabaseReady()) {
            CloudService.saveVideoToSupabase(title || "Video Reels", "Diunggah melalui Modul Kurikulum", videoUrl).catch(() => {});
        }
    }

    function updateMateriVideoPreview(customUrl = null) {
        if (!previewMateriVideoEl || !boxMateriVideoPreview) return;

        let targetUrl = customUrl;
        if (!targetUrl) {
            if (currentVideoSourceMode === "upload") {
                targetUrl = pendingLocalPreviewUrl || uploadedMateriVideoUrl;
            } else {
                targetUrl = selectMateriVideo ? selectMateriVideo.value : "";
            }
        }

        if (targetUrl) {
            boxMateriVideoPreview.classList.remove("hide");
            if (previewMateriVideoEl.src !== targetUrl) {
                previewMateriVideoEl.src = targetUrl;
            }
            if (previewVideoDurationText) previewVideoDurationText.textContent = "Siap Diputar â–¶";

            previewMateriVideoEl.onloadedmetadata = () => {
                if (previewVideoDurationText && previewMateriVideoEl.duration) {
                    const m = Math.floor(previewMateriVideoEl.duration / 60);
                    const s = Math.floor(previewMateriVideoEl.duration % 60);
                    previewVideoDurationText.textContent = `â±ï¸ ${m}:${s < 10 ? "0" : ""}${s}`;
                }
            };
        } else {
            boxMateriVideoPreview.classList.add("hide");
            previewMateriVideoEl.pause();
        }
    }

    if (selectMateriVideo) {
        selectMateriVideo.addEventListener("change", () => {
            updateMateriVideoPreview();
        });
    }

    // ================= PENGELOLAAN SHORTCUT KUIS & JUMP TO EDITOR =================
    window.draftMateriSession = null;

    function saveDraftMateriBeforeJump() {
        window.draftMateriSession = {
            classId: activeClassDetail ? activeClassDetail.id : null,
            editId: inputMateriEditId ? inputMateriEditId.value : "",
            title: inputMateriTitle ? inputMateriTitle.value : "",
            part: inputMateriPart ? inputMateriPart.value : "Part 1",
            desc: inputMateriDesc ? inputMateriDesc.value : "",
            videoUrl: (currentVideoSourceMode === "upload" ? uploadedMateriVideoUrl : (selectMateriVideo ? selectMateriVideo.value : "")),
            videoTitle: (currentVideoSourceMode === "upload" ? uploadedMateriVideoTitle : (selectMateriVideo && selectMateriVideo.selectedIndex >= 0 ? selectMateriVideo.options[selectMateriVideo.selectedIndex].text : "")),
            sourceMode: currentVideoSourceMode,
            linkedQuizId: selectMateriPemahaman ? selectMateriPemahaman.value : ""
        };
    }

    async function restoreDraftMateriSession(autoSelectQuizId = null) {
        if (!window.draftMateriSession) return;
        const d = window.draftMateriSession;
        if (modalMateriHeaderTitle) modalMateriHeaderTitle.textContent = d.editId ? "âœï¸ Edit Materi Pembelajaran" : "ðŸ“– Tambah Materi Baru";
        if (inputMateriEditId) inputMateriEditId.value = d.editId;
        if (inputMateriTitle) inputMateriTitle.value = d.title;
        if (inputMateriPart) inputMateriPart.value = d.part || "Part 1";
        if (inputMateriDesc) inputMateriDesc.value = d.desc || "";

        setVideoSourceMode(d.sourceMode || "library");
        await populateLibraryVideoSelect(d.videoUrl);
        if (d.sourceMode === "upload" && d.videoUrl) {
            uploadedMateriVideoUrl = d.videoUrl;
            uploadedMateriVideoTitle = d.videoTitle;
            if (materiFileBadge) materiFileBadge.classList.remove("hide");
            if (materiFileNameText) materiFileNameText.textContent = d.videoTitle || "video_upload.mp4";
            if (materiFileSizeText) materiFileSizeText.textContent = "(Tersimpan)";
        }
        updateMateriVideoPreview(d.videoUrl);

        populatePemahamanSelect(autoSelectQuizId || d.linkedQuizId || "");
        modalAddMateri.classList.remove("hide");
        window.draftMateriSession = null;
    }

    function returnToMateriModalIfDraft(newQuizId = null) {
        if (window.draftMateriSession) {
            hideAllScreens();
            if (screenClassDetail) screenClassDetail.classList.remove("hide");
            restoreDraftMateriSession(newQuizId);
            return true;
        }
        return false;
    }

    function populatePemahamanSelect(selectedId = "") {
        if (!selectMateriPemahaman) return;
        selectMateriPemahaman.innerHTML = `
            <option value="">-- Tanpa Kuis Tambahan --</option>
            <optgroup label="âš¡ Buat Baru Langsung">
                <option value="__NEW_PG__">âž• Buat Kuis Pilihan Ganda Baru...</option>
                <option value="__NEW_FLASH__">ðŸƒ Buat Flash Card Baru...</option>
                <option value="__NEW_CP__">â±ï¸ Buat Checkpoint Baru...</option>
                <option value="__NEW_TUGAS__">ðŸ’¼ Buat Tugas Baru...</option>
            </optgroup>
            <optgroup label="ðŸ“š Bank Soal yang Tersedia">
            </optgroup>
        `;

        const optGroup = selectMateriPemahaman.querySelector('optgroup[label="ðŸ“š Bank Soal yang Tersedia"]');
        const items = db.pemahaman || [];
        items.forEach((p) => {
            const opt = document.createElement("option");
            opt.value = p.id;
            let icon = "ðŸ“";
            if (p.type === "flash-card") icon = "ðŸƒ";
            else if (p.type === "checkpoint") icon = "â±ï¸";
            else if (p.type === "tugas") icon = "ðŸ’¼";
            opt.text = `${icon} [${p.typeLabel}] ${p.title}`;
            if (optGroup) optGroup.appendChild(opt);
        });

        if (selectedId) {
            selectMateriPemahaman.value = selectedId;
        }

        updatePemahamanShortcut();
    }

    function updatePemahamanShortcut() {
        if (!boxPemahamanShortcut || !selectMateriPemahaman) return;
        const selectedId = selectMateriPemahaman.value;

        if (!selectedId || selectedId.startsWith("__NEW_")) {
            boxPemahamanShortcut.classList.add("hide");
            return;
        }

        const found = (db.pemahaman || []).find((p) => p.id === selectedId);
        if (!found) {
            boxPemahamanShortcut.classList.add("hide");
            return;
        }

        boxPemahamanShortcut.classList.remove("hide");
        if (shortcutTypeBadge) shortcutTypeBadge.textContent = found.typeLabel || "Evaluasi";
        if (shortcutTitleText) shortcutTitleText.textContent = found.title;
        if (shortcutDescText) shortcutDescText.textContent = found.description || "Soal pemahaman materi terkait.";
    }

    if (selectMateriPemahaman) {
        selectMateriPemahaman.addEventListener("change", () => {
            const val = selectMateriPemahaman.value;
            if (val === "__NEW_PG__") {
                selectMateriPemahaman.value = "";
                saveDraftMateriBeforeJump();
                if (previewMateriVideoEl) previewMateriVideoEl.pause();
                modalAddMateri.classList.add("hide");
                handleCreateByType("pilihan-ganda");
                return;
            }
            if (val === "__NEW_FLASH__") {
                selectMateriPemahaman.value = "";
                saveDraftMateriBeforeJump();
                if (previewMateriVideoEl) previewMateriVideoEl.pause();
                modalAddMateri.classList.add("hide");
                handleCreateByType("flash-card");
                return;
            }
            if (val === "__NEW_CP__") {
                selectMateriPemahaman.value = "";
                saveDraftMateriBeforeJump();
                if (previewMateriVideoEl) previewMateriVideoEl.pause();
                modalAddMateri.classList.add("hide");
                handleCreateByType("checkpoint");
                return;
            }
            if (val === "__NEW_TUGAS__") {
                selectMateriPemahaman.value = "";
                saveDraftMateriBeforeJump();
                if (previewMateriVideoEl) previewMateriVideoEl.pause();
                modalAddMateri.classList.add("hide");
                handleCreateByType("tugas");
                return;
            }
            updatePemahamanShortcut();
        });
    }

    if (btnQuickCreateQuiz) {
        btnQuickCreateQuiz.addEventListener("click", () => {
            saveDraftMateriBeforeJump();
            if (previewMateriVideoEl) previewMateriVideoEl.pause();
            modalAddMateri.classList.add("hide");
            handleCreateByType("pilihan-ganda");
        });
    }

    if (btnQuickCreateOther) {
        btnQuickCreateOther.addEventListener("click", () => {
            saveDraftMateriBeforeJump();
            if (previewMateriVideoEl) previewMateriVideoEl.pause();
            modalAddMateri.classList.add("hide");
            modalSelectType.classList.remove("hide");
        });
    }

    if (btnEditQuizInEditor) {
        btnEditQuizInEditor.addEventListener("click", () => {
            const selectedId = selectMateriPemahaman ? selectMateriPemahaman.value : "";
            if (!selectedId) return;
            const found = (db.pemahaman || []).find((p) => p.id === selectedId);
            if (found) {
                saveDraftMateriBeforeJump();
                if (previewMateriVideoEl) previewMateriVideoEl.pause();
                modalAddMateri.classList.add("hide");
                handleOpenItem(selectedId, found.type);
            }
        });
    }

    if (btnTogglePreviewExpand && materiPreviewScreen) {
        btnTogglePreviewExpand.addEventListener("click", () => {
            const isExp = materiPreviewScreen.classList.toggle("expanded");
            btnTogglePreviewExpand.textContent = isExp ? "ðŸ—— Perkecil" : "â›¶ Perbesar";
        });
    }

    if (btnQuickPreviewQuiz) {
        btnQuickPreviewQuiz.addEventListener("click", () => {
            const selectedId = selectMateriPemahaman ? selectMateriPemahaman.value : "";
            if (!selectedId) return;
            const found = (db.pemahaman || []).find((p) => p.id === selectedId);
            if (found) openQuickQuizPreview(found);
        });
    }

    function openQuickQuizPreview(item) {
        if (!modalQuickQuizPreview || !quickPreviewBody) return;
        quickPreviewHeading.textContent = `ðŸ‘ï¸ Pratinjau: ${item.typeLabel}`;
        quickPreviewBody.innerHTML = "";

        const headerBox = document.createElement("div");
        headerBox.style.marginBottom = "10px";
        headerBox.innerHTML = `
            <div style="font-size:13px; font-weight:800; color:#f8fafc;">${escapeHtml(item.title)}</div>
            <div style="font-size:11px; color:#94a3b8; margin-top:2px;">${escapeHtml(item.description || "")}</div>
        `;
        quickPreviewBody.appendChild(headerBox);

        if (item.type === "pilihan-ganda") {
            (item.questions || []).forEach((q, qIdx) => {
                const qCard = document.createElement("div");
                qCard.className = "quick-preview-q-card";
                let optsHtml = "";
                (q.options || []).forEach((opt, oIdx) => {
                    const isCorrect = oIdx === q.correctIndex;
                    optsHtml += `
                        <div class="quick-preview-option ${isCorrect ? "correct" : ""}">
                            ${isCorrect ? "âœ… " : "âšª "} ${escapeHtml(opt)}
                        </div>
                    `;
                });
                qCard.innerHTML = `
                    <div class="quick-preview-q-title">${qIdx + 1}. ${escapeHtml(q.text)}</div>
                    ${optsHtml}
                `;
                quickPreviewBody.appendChild(qCard);
            });
        } else if (item.type === "flash-card") {
            (item.cards || []).forEach((c, cIdx) => {
                const cCard = document.createElement("div");
                cCard.className = "quick-preview-q-card";
                cCard.innerHTML = `
                    <div style="font-size:11px; font-weight:700; color:#60a5fa;">ðŸƒ Kartu #${cIdx + 1} (Depan):</div>
                    <div style="font-size:12px; color:#f8fafc; font-weight:600; margin:3px 0 8px 0;">${escapeHtml(c.front)}</div>
                    <div style="font-size:10px; font-weight:700; color:#4ade80;">ðŸ’¡ Penjelasan (Belakang):</div>
                    <div style="font-size:11px; color:#cbd5e1; margin-top:2px;">${escapeHtml(c.back)}</div>
                `;
                quickPreviewBody.appendChild(cCard);
            });
        } else if (item.type === "checkpoint") {
            (item.questions || []).forEach((q, qIdx) => {
                const cpCard = document.createElement("div");
                cpCard.className = "quick-preview-q-card";
                cpCard.innerHTML = `
                    <div class="quick-preview-q-title">â±ï¸ Pertanyaan #${qIdx + 1}: ${escapeHtml(q.text)}</div>
                    <div style="font-size:10px; color:#facc15; margin-top:4px;">ðŸ”‘ Panduan Jawaban:</div>
                    <div style="font-size:11px; color:#cbd5e1;">${escapeHtml(q.guide || "-")}</div>
                `;
                quickPreviewBody.appendChild(cpCard);
            });
        } else if (item.type === "tugas") {
            const tCard = document.createElement("div");
            tCard.className = "quick-preview-q-card";
            tCard.innerHTML = `
                <div style="font-size:11px; font-weight:700; color:#f8fafc;">ðŸ“‹ Instruksi:</div>
                <div style="font-size:11px; color:#cbd5e1; margin-bottom:8px;">${escapeHtml(item.description || "-")}</div>
                <div style="display:flex; justify-content:space-between; font-size:10px; color:#94a3b8; border-top:1px solid #1e293b; padding-top:6px;">
                    <span>â° Deadline: ${escapeHtml(item.deadline || "-")}</span>
                    <span>ðŸ“ Format: ${escapeHtml(item.format || "-")}</span>
                </div>
                <div style="font-size:10px; color:#4ade80; margin-top:6px;">ðŸ“Œ Rubrik: ${escapeHtml(item.rubrik || "-")}</div>
            `;
            quickPreviewBody.appendChild(tCard);
        }

        modalQuickQuizPreview.classList.remove("hide");
    }

    if (btnCloseQuickPreview) btnCloseQuickPreview.addEventListener("click", () => modalQuickQuizPreview.classList.add("hide"));
    if (btnDismissQuickPreview) btnDismissQuickPreview.addEventListener("click", () => modalQuickQuizPreview.classList.add("hide"));

    // ================= PENGELOLAAN MODAL MATERI & UPLOAD VIDEO BARU =================
    function setVideoSourceMode(mode) {
        currentVideoSourceMode = mode;
        if (btnSourceLibrary && btnSourceUpload) {
            btnSourceLibrary.classList.toggle("active", mode === "library");
            btnSourceUpload.classList.toggle("active", mode === "upload");
        }
        if (boxSourceLibrary && boxSourceUpload) {
            boxSourceLibrary.classList.toggle("hide", mode !== "library");
            boxSourceUpload.classList.toggle("hide", mode !== "upload");
        }
        updateMateriVideoPreview();
    }

    if (btnSourceLibrary) btnSourceLibrary.addEventListener("click", () => setVideoSourceMode("library"));
    if (btnSourceUpload) btnSourceUpload.addEventListener("click", () => setVideoSourceMode("upload"));

    function optimizeCloudinaryVideoUrl(url) {
        if (!url || typeof url !== "string") return url;
        if (!url.includes("res.cloudinary.com") || url.includes("/q_auto")) return url;
        // Sisipkan q_auto,vc_auto untuk kompresi perseptual cerdas Cloudinary (hemat hingga 70% storage tanpa mengurangi ketajaman vertikal 9:16)
        return url.replace("/video/upload/", "/video/upload/q_auto,vc_auto/");
    }

    function resetMateriUploadForm() {
        uploadedMateriVideoUrl = "";
        uploadedMateriVideoTitle = "";
        pendingUploadFile = null;
        if (pendingLocalPreviewUrl) {
            try { URL.revokeObjectURL(pendingLocalPreviewUrl); } catch (e) {}
            pendingLocalPreviewUrl = null;
        }
        if (inputMateriVideoFile) inputMateriVideoFile.value = "";
        if (materiFileBadge) materiFileBadge.classList.add("hide");
        if (materiUploadProgressContainer) materiUploadProgressContainer.classList.add("hide");
        if (materiUploadProgressBar) materiUploadProgressBar.style.width = "0%";
        if (materiUploadProgressText) materiUploadProgressText.textContent = "Mengunggah ke Cloudinary 0%...";
        if (previewMateriVideoEl) previewMateriVideoEl.pause();
    }

    if (dropzoneMateriVideo && inputMateriVideoFile) {
        dropzoneMateriVideo.addEventListener("click", () => inputMateriVideoFile.click());

        dropzoneMateriVideo.addEventListener("dragover", (e) => {
            e.preventDefault();
            dropzoneMateriVideo.style.borderColor = "#3b82f6";
            dropzoneMateriVideo.style.background = "rgba(59, 130, 246, 0.08)";
        });

        dropzoneMateriVideo.addEventListener("dragleave", () => {
            dropzoneMateriVideo.style.borderColor = "#334155";
            dropzoneMateriVideo.style.background = "#0f172a";
        });

        dropzoneMateriVideo.addEventListener("drop", (e) => {
            e.preventDefault();
            dropzoneMateriVideo.style.borderColor = "#334155";
            dropzoneMateriVideo.style.background = "#0f172a";
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleMateriVideoUpload(e.dataTransfer.files[0]);
            }
        });

        inputMateriVideoFile.addEventListener("change", (e) => {
            if (e.target.files && e.target.files[0]) {
                handleMateriVideoUpload(e.target.files[0]);
            }
        });
    }

    function handleMateriVideoUpload(file) {
        if (!file) return;
        if (!file.type.startsWith("video/")) {
            return alert("Harap pilih file video yang valid (.mp4, .webm, .mov)!");
        }

        const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
        pendingUploadFile = file;
        uploadedMateriVideoTitle = ""; // Jangan gunakan nama file mentah

        if (materiFileBadge) materiFileBadge.classList.remove("hide");
        if (materiFileNameText) materiFileNameText.textContent = "âœ… Video Terpilih";
        if (materiFileSizeText) materiFileSizeText.textContent = `(${sizeMb} MB) â€¢ Siap ditayangkan`;

        // Tampilkan pratinjau lokal instan (0 detik, tanpa kuota internet!)
        if (pendingLocalPreviewUrl) {
            try { URL.revokeObjectURL(pendingLocalPreviewUrl); } catch (e) {}
        }
        pendingLocalPreviewUrl = URL.createObjectURL(file);
        updateMateriVideoPreview(pendingLocalPreviewUrl);

        // Beri tahu user bahwa video belum di-upload ke Cloudinary (hanya di-upload saat klik Simpan Materi)
        if (materiUploadProgressContainer) materiUploadProgressContainer.classList.remove("hide");
        if (materiUploadProgressBar) materiUploadProgressBar.style.width = "0%";
        if (materiUploadProgressText) materiUploadProgressText.textContent = "ðŸ“ File dipilih secara lokal. Video akan diunggah ke Cloudinary saat Anda klik 'Simpan Materi'.";
    }

    // Modal Tambah Materi Playlist / Bab Baru
    if (btnTambahMateriBaru) {
        btnTambahMateriBaru.addEventListener("click", async () => {
            if (modalMateriHeaderTitle) modalMateriHeaderTitle.textContent = "ðŸ“– Buat Materi Playlist / Bab Baru";
            if (inputMateriEditId) inputMateriEditId.value = "";
            if (inputMateriTargetBabId) inputMateriTargetBabId.value = "";
            if (inputMateriMode) inputMateriMode.value = "new_bab";

            if (boxTargetBabInfo) boxTargetBabInfo.classList.add("hide");
            if (rowBabTitle) rowBabTitle.style.display = "grid";
            if (rowVideoTitle) rowVideoTitle.style.display = "block";

            if (inputMateriTitle) {
                inputMateriTitle.value = "";
                const nextBabNum = (activeClassDetail && activeClassDetail.materi ? activeClassDetail.materi.length + 1 : 1);
                inputMateriTitle.placeholder = `Contoh: Bab ${nextBabNum}: Judul Pembahasan`;
            }
            if (inputMateriPart) inputMateriPart.value = "Part 1";
            if (inputMateriVideoCustomTitle) {
                inputMateriVideoCustomTitle.value = "";
                inputMateriVideoCustomTitle.placeholder = "Judul Video Part 1 (contoh: Pengantar & Konsep Dasar)";
            }
            if (inputMateriDesc) inputMateriDesc.value = "";

            resetMateriUploadForm();
            setVideoSourceMode("library");
            await populateLibraryVideoSelect("");
            populatePemahamanSelect("");
            modalAddMateri.classList.remove("hide");
        });
    }

    if (btnCloseModalMateri) {
        btnCloseModalMateri.addEventListener("click", () => {
            if (previewMateriVideoEl) previewMateriVideoEl.pause();
            resetMateriUploadForm();
            modalAddMateri.classList.add("hide");
        });
    }

    if (btnBatalMateri) {
        btnBatalMateri.addEventListener("click", () => {
            if (previewMateriVideoEl) previewMateriVideoEl.pause();
            resetMateriUploadForm();
            modalAddMateri.classList.add("hide");
        });
    }

    if (btnSimpanMateri) {
        btnSimpanMateri.addEventListener("click", async () => {
            const mode = inputMateriMode ? inputMateriMode.value : "new_bab";
            const targetBabId = inputMateriTargetBabId ? inputMateriTargetBabId.value : "";
            const editId = inputMateriEditId ? inputMateriEditId.value : "";

            let targetBab = null;
            if (mode === "add_subvideo" && targetBabId) {
                targetBab = (activeClassDetail.materi || []).find((b) => b.id === targetBabId);
                if (!targetBab) return alert("Bab target tidak ditemukan!");
            }

            const title = (inputMateriTitle.value || "").trim();
            if (mode !== "add_subvideo" && !title) return alert("Harap isi judul materi playlist / bab!");

            const part = (inputMateriPart && inputMateriPart.value ? inputMateriPart.value.trim() : "Part 1") || "Part 1";
            const desc = (inputMateriDesc && inputMateriDesc.value ? inputMateriDesc.value.trim() : "");

            // Judul video spesifik bersih (tidak akan pernah menampilkan tiktok_nwm_...)
            const customVideoInput = (inputMateriVideoCustomTitle && inputMateriVideoCustomTitle.value) ? inputMateriVideoCustomTitle.value.trim() : "";
            let finalVideoTitle = customVideoInput;
            if (!finalVideoTitle) {
                if (mode === "add_subvideo" && targetBab) {
                    finalVideoTitle = `${targetBab.title} (${part})`;
                } else {
                    finalVideoTitle = `${title} (${part})`;
                }
            }

            let finalVideoUrl = "";

            if (currentVideoSourceMode === "upload") {
                if (pendingUploadFile) {
                    // Upload ke Cloudinary HANYA ketika Publish / Simpan Materi
                    const origBtnText = btnSimpanMateri.textContent;
                    btnSimpanMateri.disabled = true;
                    btnSimpanMateri.textContent = "â³ Mengunggah ke Cloud...";
                    if (materiUploadProgressContainer) materiUploadProgressContainer.classList.remove("hide");
                    if (materiUploadProgressBar) materiUploadProgressBar.style.width = "5%";
                    if (materiUploadProgressText) materiUploadProgressText.textContent = "Menghubungkan ke Cloudinary CDN...";

                    try {
                        if (typeof CloudService !== "undefined" && CloudService.isCloudinaryReady()) {
                            const cdnUrl = await CloudService.uploadToCloudinary(pendingUploadFile, (percent) => {
                                if (materiUploadProgressBar) materiUploadProgressBar.style.width = `${percent}%`;
                                if (materiUploadProgressText) materiUploadProgressText.textContent = `Mengunggah ke Cloudinary ${percent}%...`;
                            });

                            if (cdnUrl) {
                                finalVideoUrl = optimizeCloudinaryVideoUrl(cdnUrl);
                                uploadedMateriVideoUrl = finalVideoUrl;
                                if (materiUploadProgressBar) materiUploadProgressBar.style.width = "100%";
                                if (materiUploadProgressText) materiUploadProgressText.textContent = "âœ… Video sukses terunggah ke Cloudinary!";
                            } else {
                                finalVideoUrl = pendingLocalPreviewUrl || "";
                            }
                        } else {
                            finalVideoUrl = pendingLocalPreviewUrl || "";
                        }
                    } catch (uploadErr) {
                        console.error("Gagal upload Cloudinary saat simpan:", uploadErr);
                        btnSimpanMateri.disabled = false;
                        btnSimpanMateri.textContent = origBtnText;
                        if (materiUploadProgressText) materiUploadProgressText.textContent = "âŒ Gagal mengunggah video ke Cloudinary.";
                        return alert("Gagal mengunggah video ke Cloudinary! Silakan periksa koneksi internet.");
                    } finally {
                        btnSimpanMateri.disabled = false;
                        btnSimpanMateri.textContent = origBtnText;
                    }
                } else if (uploadedMateriVideoUrl) {
                    finalVideoUrl = uploadedMateriVideoUrl;
                } else {
                    return alert("Harap pilih file video terlebih dahulu!");
                }
            } else {
                const selectedVideoOption = selectMateriVideo.options[selectMateriVideo.selectedIndex];
                finalVideoUrl = selectedVideoOption ? selectedVideoOption.value : "";
                if (!finalVideoUrl) return alert("Harap pilih video pembelajaran dari library!");
            }

            const selectedQuizId = selectMateriPemahaman ? selectMateriPemahaman.value : "";
            let selectedQuizTitle = "";
            if (selectedQuizId) {
                const foundQuiz = db.pemahaman.find((p) => p.id === selectedQuizId);
                if (foundQuiz) selectedQuizTitle = foundQuiz.title;
            }

            // CABANG 1: TAMBAH VIDEO KE DALAM BAB SPESIFIK (MASUK KE PLAYLIST BAB, TIDAK BIKIN BAB BARU DI BAWAH)
            if (mode === "add_subvideo" && targetBab) {
                if (!targetBab.videos) targetBab.videos = [];
                // Jika bab sebelumnya baru memiliki 1 video langsung
                if (targetBab.videos.length === 0 && targetBab.videoUrl) {
                    let firstCleanTitle = targetBab.videoTitle || `${targetBab.title} (Part 1)`;
                    if (firstCleanTitle.includes("tiktok_") || firstCleanTitle.includes("_nwm_")) {
                        firstCleanTitle = `${targetBab.title} (Part 1)`;
                    }
                    targetBab.videos.push({
                        id: (targetBab.id || "mat") + "_v1",
                        title: firstCleanTitle,
                        part: targetBab.part || "Part 1",
                        videoUrl: targetBab.videoUrl
                    });
                }

                targetBab.videos.push({
                    id: "vid_" + Date.now(),
                    title: finalVideoTitle,
                    part: part,
                    videoUrl: finalVideoUrl
                });

                if (selectedQuizId) {
                    targetBab.linkedQuizId = selectedQuizId;
                    targetBab.linkedQuizTitle = selectedQuizTitle;
                }

                alert(`ðŸŽ¬ Video "${finalVideoTitle}" (${part}) berhasil ditambahkan ke ${targetBab.title}!`);
            } else if (editId) {
                // CABANG 2: EDIT BAB YANG SUDAH ADA
                const existing = activeClassDetail.materi.find((m) => m.id === editId);
                if (existing) {
                    existing.title = title;
                    existing.part = part;
                    existing.desc = desc;
                    existing.videoTitle = finalVideoTitle;
                    existing.videoUrl = finalVideoUrl;
                    existing.linkedQuizId = selectedQuizId;
                    existing.linkedQuizTitle = selectedQuizTitle;

                    if (!existing.videos || existing.videos.length === 0) {
                        existing.videos = [{
                            id: existing.id + "_vid1",
                            title: finalVideoTitle,
                            part: part,
                            videoUrl: finalVideoUrl
                        }];
                    } else if (existing.videos[0]) {
                        existing.videos[0].videoUrl = finalVideoUrl;
                        existing.videos[0].title = finalVideoTitle;
                        existing.videos[0].part = part;
                    }
                }
                alert("âœï¸ Materi Playlist / Bab berhasil diperbarui!");
            } else {
                // CABANG 3: BIKIN MATERI PLAYLIST / BAB BARU (LEVEL 2)
                const newBab = {
                    id: "bab_" + Date.now(),
                    title: title,
                    part: part,
                    desc: desc,
                    videoTitle: finalVideoTitle,
                    videoUrl: finalVideoUrl,
                    linkedQuizId: selectedQuizId,
                    linkedQuizTitle: selectedQuizTitle,
                    videos: [
                        {
                            id: "vid_" + Date.now(),
                            title: finalVideoTitle,
                            part: part,
                            videoUrl: finalVideoUrl
                        }
                    ]
                };
                if (!activeClassDetail.materi) activeClassDetail.materi = [];
                activeClassDetail.materi.push(newBab);
                alert("ðŸ“– Materi Playlist / Bab baru berhasil ditambahkan!");
            }

            // Simpan juga ke Pustaka Video Pusat
            saveVideoToCentralLibrary(finalVideoTitle, finalVideoUrl);

            saveDatabase(db);
            if (previewMateriVideoEl) previewMateriVideoEl.pause();
            resetMateriUploadForm();
            modalAddMateri.classList.add("hide");
            renderClassMateri(activeClassDetail);
        });
    }

    // ================= SUB-TAB NAVIGASI AKTIVITAS (ANALITIK, LEADERBOARD & MENTORING) =================
    function switchSubActivityTab(tabName) {
        if (btnSubTabAnalitik) btnSubTabAnalitik.classList.toggle("active", tabName === "analitik");
        if (btnSubTabLeaderboard) btnSubTabLeaderboard.classList.toggle("active", tabName === "leaderboard");
        if (btnSubTabMentoring) btnSubTabMentoring.classList.toggle("active", tabName === "mentoring");

        if (paneAnalitikTable) {
            paneAnalitikTable.classList.toggle("active", tabName === "analitik");
            paneAnalitikTable.classList.toggle("hide", tabName !== "analitik");
        }
        if (paneLeaderboard) {
            paneLeaderboard.classList.toggle("active", tabName === "leaderboard");
            paneLeaderboard.classList.toggle("hide", tabName !== "leaderboard");
        }
        if (paneMentoring) {
            paneMentoring.classList.toggle("active", tabName === "mentoring");
            paneMentoring.classList.toggle("hide", tabName !== "mentoring");
        }

        if (tabName === "leaderboard" && activeClassDetail) {
            renderClassLeaderboard(activeClassDetail);
        }
    }

    if (btnSubTabAnalitik) btnSubTabAnalitik.addEventListener("click", () => switchSubActivityTab("analitik"));
    if (btnSubTabLeaderboard) btnSubTabLeaderboard.addEventListener("click", () => switchSubActivityTab("leaderboard"));
    if (btnSubTabMentoring) btnSubTabMentoring.addEventListener("click", () => switchSubActivityTab("mentoring"));

    // ================= MEKANISME PENILAIAN & CRUD NILAI SISWA =================
    if (btnGradeMechanismInfo) {
        btnGradeMechanismInfo.addEventListener("click", () => {
            if (modalGradeMechanism) modalGradeMechanism.classList.remove("hide");
        });
    }
    if (btnCloseGradeMechanism) btnCloseGradeMechanism.addEventListener("click", () => modalGradeMechanism.classList.add("hide"));
    if (btnDismissGradeMechanism) btnDismissGradeMechanism.addEventListener("click", () => modalGradeMechanism.classList.add("hide"));

    function openEditScoreModal(student, idx, cls) {
        if (!modalEditStudentScore) return;
        if (editScoreStudentIdx) editScoreStudentIdx.value = idx;
        if (editScoreStudentName) editScoreStudentName.textContent = student.name;
        if (editScoreClassInfo) editScoreClassInfo.textContent = `${cls.name} (${cls.code || "KLS"})`;

        const vVal = (student.videoPresensiScore !== undefined && student.videoPresensiScore !== null) ? student.videoPresensiScore : "";
        const qVal = (student.quizScore !== undefined && student.quizScore !== null) ? student.quizScore : "";
        const cpVal = (student.checkpointScore !== undefined && student.checkpointScore !== null) ? student.checkpointScore : "";
        const tVal = (student.tugasScore !== undefined && student.tugasScore !== null) ? student.tugasScore : "";

        if (inputEditVideoScore) inputEditVideoScore.value = vVal;
        if (inputEditQuizScore) inputEditQuizScore.value = qVal;
        if (inputEditCpScore) inputEditCpScore.value = cpVal;
        if (inputEditTugasScore) inputEditTugasScore.value = tVal;

        updateScorePreviewCalculation();
        modalEditStudentScore.classList.remove("hide");
    }

    function updateScorePreviewCalculation() {
        const v = parseFloat(inputEditVideoScore ? inputEditVideoScore.value : 0) || 0;
        const q = parseFloat(inputEditQuizScore ? inputEditQuizScore.value : 0) || 0;
        const cp = parseFloat(inputEditCpScore ? inputEditCpScore.value : 0) || 0;
        const t = parseFloat(inputEditTugasScore ? inputEditTugasScore.value : 0) || 0;

        // 4 Pilar Bobot Baru: Presensi 20% + Kuis 25% + CP 25% + Tugas 30%
        const finalScore = Math.round((0.20 * v) + (0.25 * q) + (0.25 * cp) + (0.30 * t));
        if (previewCalcAvgScore) previewCalcAvgScore.textContent = finalScore.toFixed(1);

        if (previewCalcPredicateBadge) {
            if (finalScore >= 90) {
                previewCalcPredicateBadge.textContent = "Sangat Baik ðŸŒŸ";
                previewCalcPredicateBadge.className = "score-cell-pill score-green";
            } else if (finalScore >= 75) {
                previewCalcPredicateBadge.textContent = "Kompeten âœ…";
                previewCalcPredicateBadge.className = "score-cell-pill score-green";
            } else if (finalScore >= 60) {
                previewCalcPredicateBadge.textContent = "Bimbingan âš ï¸";
                previewCalcPredicateBadge.className = "score-cell-pill score-yellow";
            } else {
                previewCalcPredicateBadge.textContent = "Remedial âŒ";
                previewCalcPredicateBadge.className = "score-cell-pill score-red";
            }
        }
    }

    [inputEditVideoScore, inputEditQuizScore, inputEditCpScore, inputEditTugasScore].forEach((inp) => {
        if (inp) inp.addEventListener("input", updateScorePreviewCalculation);
    });

    if (btnCloseEditScore) btnCloseEditScore.addEventListener("click", () => modalEditStudentScore.classList.add("hide"));
    if (btnCancelEditScore) btnCancelEditScore.addEventListener("click", () => modalEditStudentScore.classList.add("hide"));

    if (btnSaveEditScore) {
        btnSaveEditScore.addEventListener("click", () => {
            if (!activeClassDetail) return;
            const idx = parseInt(editScoreStudentIdx.value, 10);
            if (isNaN(idx) || !activeClassDetail.students || !activeClassDetail.students[idx]) return;

            const st = activeClassDetail.students[idx];
            const v = parseFloat(inputEditVideoScore ? inputEditVideoScore.value : 0);
            const q = parseFloat(inputEditQuizScore ? inputEditQuizScore.value : 0);
            const cp = parseFloat(inputEditCpScore ? inputEditCpScore.value : 0);
            const t = parseFloat(inputEditTugasScore ? inputEditTugasScore.value : 0);

            st.videoPresensiScore = isNaN(v) ? 0 : Math.min(100, Math.max(0, v));
            st.quizScore = isNaN(q) ? 0 : Math.min(100, Math.max(0, q));
            st.checkpointScore = isNaN(cp) ? 0 : Math.min(100, Math.max(0, cp));
            st.tugasScore = isNaN(t) ? 0 : Math.min(100, Math.max(0, t));

            // Formula 4 Pilar
            st.avgScore = Math.round((0.20 * st.videoPresensiScore) + (0.25 * st.quizScore) + (0.25 * st.checkpointScore) + (0.30 * st.tugasScore));
            if (st.avgScore >= 90) st.predicate = "Sangat Baik ðŸŒŸ";
            else if (st.avgScore >= 75) st.predicate = "Kompeten âœ…";
            else if (st.avgScore >= 60) st.predicate = "Bimbingan âš ï¸";
            else st.predicate = "Remedial âŒ";

            saveDatabase(db);
            modalEditStudentScore.classList.add("hide");
            renderClassStudents(activeClassDetail);
            if (paneLeaderboard && !paneLeaderboard.classList.contains("hide")) {
                renderClassLeaderboard(activeClassDetail);
            }
            alert(`âœ… Nilai siswa "${st.name}" berhasil disimpan!\nNilai Akhir: ${st.avgScore} (${st.predicate})`);
        });
    }

    // Render Tabel Analitik Matriks (Horizontally Scrollable / Swipeable)
    function renderAnalyticMatrix(cls) {
        if (!tbodyAnalyticMatrix) return;
        tbodyAnalyticMatrix.innerHTML = "";

        const students = cls.students || [];
        if (students.length === 0) {
            tbodyAnalyticMatrix.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:20px; color:#64748b;">Belum ada siswa terdaftar.</td></tr>`;
            return;
        }

        students.forEach((s, idx) => {
            const tr = document.createElement("tr");

            const getPillClass = (score) => {
                if (typeof score !== "number") return "";
                if (score >= 85) return "score-green";
                if (score >= 70) return "score-yellow";
                return "score-red";
            };

            const statusClass = s.status === "Selesai" ? "score-green" : "score-yellow";

            // Deteksi apakah siswa benar-benar sudah punya nilai
            const hasVideo = s.videoPresensiScore !== undefined && s.videoPresensiScore !== null;
            const hasQuiz = s.quizScore !== undefined && s.quizScore !== null;
            const hasCp = s.checkpointScore !== undefined && s.checkpointScore !== null;
            const hasTugas = s.tugasScore !== undefined && s.tugasScore !== null;
            const hasAny = hasVideo || hasQuiz || hasCp || hasTugas || (s.avgScore && s.avgScore > 0);

            const videoDisplay = hasVideo ? s.videoPresensiScore : (hasAny ? 0 : "-");
            const quizDisplay = hasQuiz ? s.quizScore : (hasAny ? 0 : "-");
            const cpDisplay = hasCp ? s.checkpointScore : (hasAny ? 0 : "-");
            const tugasDisplay = hasTugas ? s.tugasScore : (hasAny ? 0 : "-");

            const vVal = typeof videoDisplay === "number" ? videoDisplay : 0;
            const qVal = typeof quizDisplay === "number" ? quizDisplay : 0;
            const cpVal = typeof cpDisplay === "number" ? cpDisplay : 0;
            const tVal = typeof tugasDisplay === "number" ? tugasDisplay : 0;

            const finalScore = hasAny ? Math.round((0.20 * vVal) + (0.25 * qVal) + (0.25 * cpVal) + (0.30 * tVal)) : 0;
            s.avgScore = finalScore;

            let predicate = "Belum Ada Nilai";
            if (hasAny && finalScore > 0) {
                if (finalScore >= 90) predicate = "Sangat Baik ðŸŒŸ";
                else if (finalScore >= 75) predicate = "Kompeten âœ…";
                else if (finalScore >= 60) predicate = "Bimbingan âš ï¸";
                else predicate = "Remedial âŒ";
            }
            s.predicate = predicate;

            tr.innerHTML = `
                <td class="sticky-col">
                    <div class="table-student-name">
                        <span class="avatar-mini">ðŸ‘¤</span>
                        <span>${escapeHtml(s.name)}</span>
                    </div>
                </td>
                <td><span class="score-cell-pill ${statusClass}">${escapeHtml(s.status || "Aktif")}</span></td>
                <td><strong>${escapeHtml(s.progress || "0%")}</strong></td>
                <td><span class="score-cell-pill ${hasVideo ? getPillClass(vVal) : ''}">${videoDisplay}</span></td>
                <td><span class="score-cell-pill ${hasQuiz ? getPillClass(qVal) : ''}">${quizDisplay}</span></td>
                <td><span class="score-cell-pill ${hasCp ? getPillClass(cpVal) : ''}">${cpDisplay}</span></td>
                <td><span class="score-cell-pill ${hasTugas ? getPillClass(tVal) : ''}">${tugasDisplay}</span></td>
                <td><strong style="color:${finalScore > 0 ? '#60a5fa' : '#64748b'}; font-size:12px;">${finalScore > 0 ? finalScore : '-'}</strong></td>
                <td><span style="font-size:10px; font-weight:600; color:#cbd5e1;">${escapeHtml(predicate)}</span></td>
                <td style="white-space:nowrap;">
                    <button class="btn-edit-score-quick" data-student-idx="${idx}" type="button" title="CRUD Nilai Langsung">âœï¸ Nilai</button>
                    <button class="btn-table-transcript" data-student-idx="${idx}" type="button" style="background:#1e293b; border:1px solid #3b82f6; color:#93c5fd; padding:3px 7px; border-radius:6px; font-size:10px; font-weight:700; cursor:pointer;" title="Buka Detail Aktivitas & Rapor">ðŸ” Rincian</button>
                </td>
            `;

            tr.querySelector(".btn-edit-score-quick").addEventListener("click", () => {
                openEditScoreModal(s, idx, cls);
            });

            tr.querySelector(".btn-table-transcript").addEventListener("click", () => {
                openStudentTranscriptModal(s, idx, cls);
            });

            tbodyAnalyticMatrix.appendChild(tr);
        });
    }

    // ================= MODAL DETAIL JEJAK NILAI & AKTIVITAS SISWA =================
    let activeTranscriptStudent = null;
    let activeTranscriptClass = null;

    function openStudentTranscriptModal(student, idx, cls) {
        if (!modalStudentTranscript || !transcriptModalBody) return;
        activeTranscriptStudent = student;
        activeTranscriptClass = cls;

        const vScore = student.videoPresensiScore !== undefined ? student.videoPresensiScore : 0;
        const qScore = student.quizScore !== undefined ? student.quizScore : "-";
        const cpScore = student.checkpointScore !== undefined ? student.checkpointScore : "-";
        const tScore = student.tugasScore !== undefined ? student.tugasScore : "-";
        const finalScore = student.avgScore || 0;
        const completedVids = student.completedVideos || [];
        const classMateri = cls.materi || [];

        let videoListHtml = "";
        if (classMateri.length === 0) {
            videoListHtml = `<div style="font-size:11px; color:#64748b; padding:4px 0;">Belum ada video materi di kelas ini.</div>`;
        } else {
            videoListHtml = classMateri.map((m, mIdx) => {
                const isWatched = completedVids.some((cv) => cv.videoId === m.id || cv.videoTitle === m.title || cv.videoTitle === m.videoTitle);
                return `
                    <div class="transcript-card">
                        <div>
                            <div style="font-size:11px; font-weight:700; color:#f8fafc;">${mIdx + 1}. ${escapeHtml(m.title)} ${m.part ? `(${escapeHtml(m.part)})` : ''}</div>
                            <div style="font-size:9px; color:#94a3b8;">${escapeHtml(m.videoTitle || "Video Pembelajaran Vertikal")}</div>
                        </div>
                        <div>
                            ${isWatched ? `<span class="transcript-badge-done">âœ… Tuntas (â‰¥95%)</span>` : `<span class="transcript-badge-pending">â³ Belum Selesai</span>`}
                        </div>
                    </div>
                `;
            }).join("");
        }

        transcriptModalBody.innerHTML = `
            <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:10px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
                <div style="display:flex; align-items:center; gap:8px;">
                    <div style="font-size:24px;">ðŸ‘¤</div>
                    <div>
                        <div style="font-size:13px; font-weight:800; color:#f8fafc;">${escapeHtml(student.name)}</div>
                        <div style="font-size:10px; color:#94a3b8;">Kelas: ${escapeHtml(cls.name)}</div>
                    </div>
                </div>
                <div style="text-align:right;">
                    <div style="font-size:16px; font-weight:800; color:#60a5fa;">${finalScore}</div>
                    <div style="font-size:9px; color:#a7f3d0; font-weight:700;">${escapeHtml(student.predicate || "Aktif")}</div>
                </div>
            </div>

            <div style="font-size:11px; font-weight:800; color:#93c5fd; margin-bottom:6px;">ðŸŽ¬ Presensi Video Pembelajaran (Bobot 20%): ${vScore} Pts</div>
            <div style="font-size:10px; color:#cbd5e1; margin-bottom:8px;">Syarat absensi: Menonton video hingga â‰¥95% durasi.</div>
            <div style="margin-bottom:12px;">
                ${videoListHtml}
            </div>

            <div style="font-size:11px; font-weight:800; color:#93c5fd; margin-bottom:6px;">ðŸ“ Kuis Pilihan Ganda (Bobot 25%): ${qScore} Pts</div>
            <div class="transcript-card" style="margin-bottom:12px;">
                <div>
                    <div style="font-size:11px; font-weight:700; color:#f8fafc;">Evaluasi Pemahaman Kuis PG</div>
                    <div style="font-size:9px; color:#94a3b8;">Uji logika materi & regulasi</div>
                </div>
                <div style="font-size:12px; font-weight:800; color:#60a5fa;">${qScore} / 100</div>
            </div>

            <div style="font-size:11px; font-weight:800; color:#93c5fd; margin-bottom:6px;">ðŸ“‘ Checkpoint Pemahaman (Bobot 25%): ${cpScore} Pts</div>
            <div class="transcript-card" style="margin-bottom:12px;">
                <div>
                    <div style="font-size:11px; font-weight:700; color:#f8fafc;">Jawaban Esai Singkat Checkpoint</div>
                    <div style="font-size:9px; color:#94a3b8;">Dinilai langsung oleh mentor di Tab Checkpoint</div>
                </div>
                <div style="font-size:12px; font-weight:800; color:#60a5fa;">${cpScore} / 100</div>
            </div>

            <div style="font-size:11px; font-weight:800; color:#93c5fd; margin-bottom:6px;">ðŸ’¼ Tugas Studi Kasus Praktik (Bobot 30%): ${tScore} Pts</div>
            <div class="transcript-card">
                <div>
                    <div style="font-size:11px; font-weight:700; color:#f8fafc;">Portofolio Kasus & Aksi Advokasi</div>
                    <div style="font-size:9px; color:#94a3b8;">Uji praktik langsung lapangan</div>
                </div>
                <div style="font-size:12px; font-weight:800; color:#60a5fa;">${tScore} / 100</div>
            </div>
        `;

        modalStudentTranscript.classList.remove("hide");
    }

    if (btnCloseTranscriptModal) btnCloseTranscriptModal.addEventListener("click", () => modalStudentTranscript.classList.add("hide"));
    if (btnDismissTranscriptModal) btnDismissTranscriptModal.addEventListener("click", () => modalStudentTranscript.classList.add("hide"));

    if (btnPrintIndividualReport) {
        btnPrintIndividualReport.addEventListener("click", () => {
            window.print();
        });
    }

    // ================= LEADERBOARD KELAS & EXPORT =================
    function renderClassLeaderboard(cls) {
        if (!leaderboardListContainer) return;
        leaderboardListContainer.innerHTML = "";

        if (leaderboardClassTitle) {
            leaderboardClassTitle.textContent = `ðŸ† Peringkat Nilai Siswa - ${cls.name}`;
        }

        const students = [...(cls.students || [])];
        if (students.length === 0) {
            leaderboardListContainer.innerHTML = `
                <div style="text-align:center; padding:24px; color:#64748b; font-size:11px;">
                    Belum ada siswa terdaftar di kelas ini.
                </div>
            `;
            return;
        }

        // Urutkan nilai tertinggi ke terendah
        students.sort((a, b) => (b.avgScore || 0) - (a.avgScore || 0));

        students.forEach((s, rankIdx) => {
            const rank = rankIdx + 1;
            const itemEl = document.createElement("div");

            let rankClass = "";
            let rankBadgeContent = String(rank);

            if (rank === 1) {
                rankClass = "top-1";
                rankBadgeContent = "ðŸ¥‡";
            } else if (rank === 2) {
                rankClass = "top-2";
                rankBadgeContent = "ðŸ¥ˆ";
            } else if (rank === 3) {
                rankClass = "top-3";
                rankBadgeContent = "ðŸ¥‰";
            } else if (rank <= 10) {
                rankClass = "top-10-special";
            }

            const top10TagHtml = (rank >= 4 && rank <= 10) ? `<span class="top-10-badge-tag">TOP 10</span>` : "";

            const vVal = s.videoPresensiScore || 0;
            const qVal = s.quizScore !== undefined ? s.quizScore : "-";
            const cpVal = s.checkpointScore !== undefined ? s.checkpointScore : "-";
            const tVal = s.tugasScore !== undefined ? s.tugasScore : "-";

            itemEl.className = `leaderboard-item ${rankClass}`;
            itemEl.innerHTML = `
                <div class="leaderboard-rank-badge">${rankBadgeContent}</div>
                <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; gap:4px;">
                        <span style="font-size:12px; font-weight:700; color:#f8fafc; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(s.name)}</span>
                        ${top10TagHtml}
                    </div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; font-size:9px; color:#94a3b8; margin-top:2px;">
                        <span>ðŸŽ¬ Vid: <b>${vVal}</b></span>
                        <span>â€¢</span>
                        <span>ðŸ“ Kuis: <b>${qVal}</b></span>
                        <span>â€¢</span>
                        <span>ðŸ“‘ CP: <b>${cpVal}</b></span>
                        <span>â€¢</span>
                        <span>ðŸ’¼ Tugas: <b>${tVal}</b></span>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <div class="leaderboard-score-pill">
                        ${s.avgScore || 0} Pts
                    </div>
                    <button class="btn-item-transcript" type="button" style="background:#1e293b; border:1px solid #3b82f6; color:#93c5fd; padding:3px 6px; border-radius:6px; font-size:9px; font-weight:700; cursor:pointer;" title="Lihat Rincian Rapor">ðŸ”</button>
                </div>
            `;

            itemEl.querySelector(".btn-item-transcript").addEventListener("click", () => {
                const origIdx = (cls.students || []).findIndex((orig) => orig.name === s.name);
                openStudentTranscriptModal(s, origIdx >= 0 ? origIdx : rankIdx, cls);
            });

            leaderboardListContainer.appendChild(itemEl);
        });
    }

    function exportClassGradesToCSV(cls) {
        if (!cls || !cls.students || cls.students.length === 0) {
            return alert("Tidak ada data siswa untuk diekspor!");
        }
        const sorted = [...cls.students].sort((a, b) => (b.avgScore || 0) - (a.avgScore || 0));

        let csvContent = "\uFEFF"; // UTF-8 BOM
        csvContent += "Peringkat,Nama Siswa,Status,Presensi Video (20%),Kuis PG (25%),Checkpoint (25%),Tugas (30%),Nilai Akhir,Predikat\n";

        sorted.forEach((s, i) => {
            const v = s.videoPresensiScore || 0;
            const q = s.quizScore !== undefined ? s.quizScore : 0;
            const cp = s.checkpointScore !== undefined ? s.checkpointScore : 0;
            const t = s.tugasScore !== undefined ? s.tugasScore : 0;
            const finalScore = s.avgScore || 0;
            const pred = (s.predicate || "").replace(/,/g, " ");
            csvContent += `${i + 1},"${s.name}","${s.status || 'Aktif'}",${v},${q},${cp},${t},${finalScore},"${pred}"\n`;
        });

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        const sanitizedName = (cls.name || "Kelas").replace(/[^a-zA-Z0-9_-]/g, "_");
        link.setAttribute("download", `Leaderboard_Nilai_${sanitizedName}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    if (btnExportLeaderboardCSV) {
        btnExportLeaderboardCSV.addEventListener("click", () => {
            if (activeClassDetail) exportClassGradesToCSV(activeClassDetail);
        });
    }

    if (btnPrintLeaderboardPDF) {
        btnPrintLeaderboardPDF.addEventListener("click", () => {
            window.print();
        });
    }

    // ================= SCREEN RAPOR & TRANSKRIP PESERTA RESMI =================
    function renderRaporScreen() {
        if (!selectRaporClass || !raporStudentListContainer) return;
        selectRaporClass.innerHTML = "";

        const classes = db.classes || [];
        if (classes.length === 0) {
            selectRaporClass.innerHTML = `<option value="">Belum Ada Kelas</option>`;
            raporStudentListContainer.innerHTML = `<div style="text-align:center; padding:20px; color:#64748b;">Belum ada kelas terdaftar. Buat kelas terlebih dahulu.</div>`;
            return;
        }

        classes.forEach((c) => {
            const opt = document.createElement("option");
            opt.value = c.id;
            opt.textContent = `${c.name} (${c.code || "KLS"})`;
            selectRaporClass.appendChild(opt);
        });

        if (activeClassDetail) {
            selectRaporClass.value = activeClassDetail.id;
        }

        updateRaporDisplayForSelectedClass();
    }

    function updateRaporDisplayForSelectedClass() {
        if (!selectRaporClass || !raporStudentListContainer) return;
        const selectedId = selectRaporClass.value;
        const targetClass = (db.classes || []).find((c) => c.id === selectedId) || db.classes[0];
        if (!targetClass) return;

        const students = targetClass.students || [];
        if (raporStatStudents) raporStatStudents.textContent = students.length;

        if (students.length > 0) {
            const sum = students.reduce((acc, s) => acc + (Number(s.avgScore) || 0), 0);
            const avg = (sum / students.length).toFixed(1);
            if (raporStatAvg) raporStatAvg.textContent = avg;

            const passedCount = students.filter((s) => (s.avgScore || 0) >= 70).length;
            const passPct = Math.round((passedCount / students.length) * 100);
            if (raporStatCompletion) raporStatCompletion.textContent = `${passPct}%`;
        } else {
            if (raporStatAvg) raporStatAvg.textContent = "0";
            if (raporStatCompletion) raporStatCompletion.textContent = "0%";
        }

        raporStudentListContainer.innerHTML = "";
        if (students.length === 0) {
            raporStudentListContainer.innerHTML = `<div style="text-align:center; padding:20px; color:#64748b;">Tidak ada data siswa di kelas ini.</div>`;
            return;
        }

        students.forEach((s, idx) => {
            const card = document.createElement("div");
            card.className = "leaderboard-item";
            card.style.flexDirection = "column";
            card.style.alignItems = "stretch";
            card.style.gap = "8px";

            const vVal = s.videoPresensiScore || 0;
            const qVal = s.quizScore !== undefined ? s.quizScore : "-";
            const cpVal = s.checkpointScore !== undefined ? s.checkpointScore : "-";
            const tVal = s.tugasScore !== undefined ? s.tugasScore : "-";
            const finalScore = s.avgScore || 0;

            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span style="font-size:20px;">ðŸ‘¤</span>
                        <div>
                            <div style="font-size:12px; font-weight:800; color:#f8fafc;">${escapeHtml(s.name)}</div>
                            <div style="font-size:10px; color:#94a3b8;">Status: ${escapeHtml(s.status || "Aktif")}</div>
                        </div>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:14px; font-weight:800; color:#60a5fa;">${finalScore} Pts</div>
                        <div style="font-size:9px; color:#34d399; font-weight:700;">${escapeHtml(s.predicate || "Kompeten")}</div>
                    </div>
                </div>

                <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; background:#0b1120; padding:6px 8px; border-radius:6px; text-align:center; font-size:9px;">
                    <div><span style="color:#94a3b8;">Presensi Video</span><br><b style="color:#f8fafc;">${vVal}</b></div>
                    <div><span style="color:#94a3b8;">Kuis PG</span><br><b style="color:#f8fafc;">${qVal}</b></div>
                    <div><span style="color:#94a3b8;">Checkpoint</span><br><b style="color:#f8fafc;">${cpVal}</b></div>
                    <div><span style="color:#94a3b8;">Tugas Kasus</span><br><b style="color:#f8fafc;">${tVal}</b></div>
                </div>

                <div style="display:flex; gap:6px; justify-content:flex-end;">
                    <button class="btn-rapor-transcript" type="button" style="background:#1e293b; border:1px solid #3b82f6; color:#93c5fd; padding:4px 8px; border-radius:6px; font-size:10px; font-weight:700; cursor:pointer;">ðŸ” Rincian Jejak</button>
                    <button class="btn-rapor-print" type="button" style="background:#2563eb; border:none; color:#ffffff; padding:4px 10px; border-radius:6px; font-size:10px; font-weight:700; cursor:pointer;">ðŸ–¨ï¸ Cetak</button>
                </div>
            `;

            card.querySelector(".btn-rapor-transcript").addEventListener("click", () => {
                openStudentTranscriptModal(s, idx, targetClass);
            });

            card.querySelector(".btn-rapor-print").addEventListener("click", () => {
                openStudentTranscriptModal(s, idx, targetClass);
                setTimeout(() => window.print(), 300);
            });

            raporStudentListContainer.appendChild(card);
        });
    }

    if (selectRaporClass) {
        selectRaporClass.addEventListener("change", updateRaporDisplayForSelectedClass);
    }

    if (navToRapor) {
        navToRapor.addEventListener("click", () => {
            hideAllScreens();
            if (screenRaporPeserta) screenRaporPeserta.classList.remove("hide");
            renderRaporScreen();
            if (sidebarOverlay) sidebarOverlay.classList.remove("active");
        });
    }

    if (btnBackFromRapor) {
        btnBackFromRapor.addEventListener("click", closeToKurikulum);
    }

    if (btnPrintFullRapor) {
        btnPrintFullRapor.addEventListener("click", () => {
            window.print();
        });
    }

    // ================= GROUP CHAT MENTORING KELAS (/tanya & /jawab) =================
    let currentChatFilter = "all";

    function renderMentoringChat(cls) {
        if (!mentoringChatBox) return;
        mentoringChatBox.innerHTML = "";

        if (!cls.mentoringChats || cls.mentoringChats.length === 0) {
            cls.mentoringChats = [
                {
                    id: "msg_1",
                    sender: "Hilal Hilmawan",
                    role: "student",
                    text: "/tanya Halo mentor, untuk studi kasus Bab 2 apakah analisis dampaknya perlu menyertakan estimasi anggaran?",
                    time: "Hari ini 10:15",
                    type: "tanya"
                },
                {
                    id: "msg_2",
                    sender: "Mentor Pembimbing",
                    role: "mentor",
                    text: "/jawab Betul Hilal, cantumkan perkiraan alokasi anggaran advokasi agar rencana kebijakannya dinilai realistis dan komprehensif.",
                    time: "Hari ini 10:30",
                    type: "jawab"
                }
            ];
        }

        if (badgeMentoringMsgCount) badgeMentoringMsgCount.textContent = `${cls.mentoringChats.length} Pesan`;

        const filtered = cls.mentoringChats.filter((m) => {
            if (currentChatFilter === "all") return true;
            if (currentChatFilter === "tanya") return m.type === "tanya" || m.text.toLowerCase().includes("/tanya");
            if (currentChatFilter === "jawab") return m.type === "jawab" || m.text.toLowerCase().includes("/jawab");
            return true;
        });

        if (filtered.length === 0) {
            mentoringChatBox.innerHTML = `<div style="text-align:center; padding:30px 10px; color:#64748b; font-size:11px;">Belum ada pesan pada kategori ini. Tulis pesan di bawah untuk memulai diskusi kelas.</div>`;
            return;
        }

        filtered.forEach((m) => {
            const row = document.createElement("div");
            const isMentor = m.role === "mentor";
            row.className = `chat-msg-row ${isMentor ? "from-mentor" : "from-student"}`;

            const isTanya = m.type === "tanya" || m.text.toLowerCase().startsWith("/tanya") || m.text.toLowerCase().startsWith("/pertanyaan");
            const isJawab = m.type === "jawab" || m.text.toLowerCase().startsWith("/jawab") || m.text.toLowerCase().startsWith("/jawaban");

            let bubbleClass = "bubble-normal";
            let badgeHtml = "";
            let displayText = m.text;

            if (isTanya) {
                bubbleClass = "bubble-tanya";
                badgeHtml = `<span class="chat-badge-tanya">â“ PERTANYAAN SISWA</span><br>`;
                displayText = displayText.replace(/^(\/(tanya|pertanyaan)\s*)/i, "");
            } else if (isJawab) {
                bubbleClass = "bubble-jawab";
                badgeHtml = `<span class="chat-badge-jawab">ðŸ’¡ JAWABAN MENTOR</span><br>`;
                displayText = displayText.replace(/^(\/(jawab|jawaban)\s*)/i, "");
            }

            row.innerHTML = `
                <div class="chat-sender-info">
                    <span>${isMentor ? "ðŸ‘¨â€ðŸ«" : "ðŸ‘¤"} <b>${escapeHtml(m.sender)}</b></span>
                    <span>â€¢ ${escapeHtml(m.time || "Baru saja")}</span>
                </div>
                <div class="chat-bubble ${bubbleClass}">
                    ${badgeHtml}
                    <span>${escapeHtml(displayText)}</span>
                </div>
            `;
            mentoringChatBox.appendChild(row);
        });

        mentoringChatBox.scrollTop = mentoringChatBox.scrollHeight;
    }

    if (chipCmdTanya && inputMentoringChat) {
        chipCmdTanya.addEventListener("click", () => {
            inputMentoringChat.value = "/tanya ";
            inputMentoringChat.focus();
        });
    }
    if (chipCmdJawab && inputMentoringChat) {
        chipCmdJawab.addEventListener("click", () => {
            inputMentoringChat.value = "/jawab ";
            inputMentoringChat.focus();
        });
    }

    const chatFilterBtns = document.querySelectorAll(".chat-filter-btn");
    chatFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            chatFilterBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            currentChatFilter = btn.getAttribute("data-filter") || "all";
            if (activeClassDetail) renderMentoringChat(activeClassDetail);
        });
    });

    function sendMentoringMessage() {
        if (!inputMentoringChat || !activeClassDetail) return;
        const rawText = (inputMentoringChat.value || "").trim();
        if (!rawText) return;

        if (!activeClassDetail.mentoringChats) activeClassDetail.mentoringChats = [];

        const now = new Date();
        const timeStr = `Hari ini ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

        const isTanya = rawText.toLowerCase().startsWith("/tanya") || rawText.toLowerCase().startsWith("/pertanyaan");
        const isJawab = rawText.toLowerCase().startsWith("/jawab") || rawText.toLowerCase().startsWith("/jawaban");

        let type = "normal";
        let role = "mentor";
        let sender = "Mentor Pembimbing";

        if (isTanya) {
            type = "tanya";
            role = "student";
            sender = (activeClassDetail.students && activeClassDetail.students[0] ? activeClassDetail.students[0].name : "Siswa Kelas");
        } else if (isJawab) {
            type = "jawab";
            role = "mentor";
            sender = "Mentor Pembimbing";
        }

        activeClassDetail.mentoringChats.push({
            id: "msg_" + Date.now(),
            sender: sender,
            role: role,
            text: rawText,
            time: timeStr,
            type: type
        });

        saveDatabase(db);
        inputMentoringChat.value = "";
        renderMentoringChat(activeClassDetail);
    }

    if (btnSendMentoringChat) btnSendMentoringChat.addEventListener("click", sendMentoringMessage);
    if (inputMentoringChat) {
        inputMentoringChat.addEventListener("keydown", (e) => {
            if (e.key === "Enter") sendMentoringMessage();
        });
    }

    // Modal Bimbingan Mentoring 1-on-1
    function openMentoringModal(student, idx, cls) {
        if (!modalMentoring) return;
        if (mentorStudentIdx) mentorStudentIdx.value = idx;
        if (mentorStudentName) mentorStudentName.textContent = student.name;
        if (mentorStudentMeta) mentorStudentMeta.textContent = `Progres: ${student.progress || "0%"} â€¢ Rata-rata Skor: ${student.avgScore || 0} (${student.status || "Aktif"})`;
        if (selectMentoringStatus) selectMentoringStatus.value = student.mentoringStatus || "Sedang Bimbingan";
        if (inputMentoringNotes) inputMentoringNotes.value = student.mentoringNotes || "";
        modalMentoring.classList.remove("hide");
    }

    if (btnCloseModalMentoring) btnCloseModalMentoring.addEventListener("click", () => modalMentoring.classList.add("hide"));
    if (btnBatalMentoring) btnBatalMentoring.addEventListener("click", () => modalMentoring.classList.add("hide"));

    if (btnSimpanMentoring) {
        btnSimpanMentoring.addEventListener("click", () => {
            if (!activeClassDetail) return;
            const idx = parseInt(mentorStudentIdx.value, 10);
            if (isNaN(idx) || !activeClassDetail.students || !activeClassDetail.students[idx]) return;

            const student = activeClassDetail.students[idx];
            student.mentoringStatus = selectMentoringStatus.value;
            student.mentoringNotes = (inputMentoringNotes.value || "").trim();

            saveDatabase(db);
            modalMentoring.classList.add("hide");
            renderAnalyticMatrix(activeClassDetail);
            alert(`ðŸ’¬ Catatan bimbingan untuk ${student.name} berhasil disimpan!`);
        });
    }

    // Render Aktivitas Siswa di Kelas (Ringkasan Statistik + Tabel Analitik + Mentoring Chat)
    function renderClassStudents(cls) {
        const students = cls.students || [];
        if (classStatTotalStudents) classStatTotalStudents.textContent = students.length;

        // Hitung rata-rata nilai kelas
        if (students.length > 0) {
            const sum = students.reduce((acc, s) => acc + (Number(s.avgScore) || 0), 0);
            const avg = (sum / students.length).toFixed(1);
            if (classStatAvgScore) classStatAvgScore.textContent = avg;

            // Hitung progres kelas rata-rata
            const sumProgress = students.reduce((acc, s) => acc + (parseInt(s.progress, 10) || 0), 0);
            const avgProg = Math.round(sumProgress / students.length);
            if (classStatCompletion) classStatCompletion.textContent = `${avgProg}%`;
        } else {
            if (classStatAvgScore) classStatAvgScore.textContent = "0";
            if (classStatCompletion) classStatCompletion.textContent = "0%";
        }

        renderAnalyticMatrix(cls);
        renderMentoringChat(cls);
    }

    // Salin Kode Kelas
    function copyTextToClipboard(text, msg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => alert(msg)).catch(() => alert(msg));
        } else {
            alert(msg);
        }
    }

    if (btnShareClassCode) {
        btnShareClassCode.addEventListener("click", () => {
            if (!activeClassDetail) return;
            copyTextToClipboard(activeClassDetail.code || "KLS-2026", `Kode kelas "${activeClassDetail.code}" berhasil disalin!`);
        });
    }

    if (btnBackFromClassDetail) btnBackFromClassDetail.addEventListener("click", closeToKurikulum);

    // ================= 9. PEMUTAR VIDEO MATERI VERTIKAL (REELS PLAYER) =================
    function playMateriVideo(url, title) {
        hideAllScreens();
        screenMateriVideoPlayer.classList.remove("hide");
        materiPlayerTitle.textContent = title;
        materiActiveVideo.src = url;
        materiActiveVideo.currentTime = 0;
        materiActiveVideo.play().catch(() => {});
    }

    if (btnBackFromMateriPlayer) {
        btnBackFromMateriPlayer.addEventListener("click", () => {
            if (materiActiveVideo) materiActiveVideo.pause();
            hideAllScreens();
            if (activeClassDetail) {
                screenClassDetail.classList.remove("hide");
            } else {
                screenKurikulum.classList.remove("hide");
            }
        });
    }

    // ================= 10. MODAL BUAT KELAS BARU (Foto 3) =================
    if (btnTambahKelas) {
        btnTambahKelas.addEventListener("click", () => {
            inputClassName.value = "";
            inputClassDesc.value = "";
            generateRandomCode();
            modalAddClass.classList.remove("hide");
        });
    }

    function generateRandomCode() {
        const rand = Math.floor(1000 + Math.random() * 9000);
        if (inputClassCode) inputClassCode.value = `KLS-${rand}`;
    }

    if (btnRandomClassCode) btnRandomClassCode.addEventListener("click", generateRandomCode);
    if (btnCloseModalClass) btnCloseModalClass.addEventListener("click", () => modalAddClass.classList.add("hide"));
    if (btnBatalClass) btnBatalClass.addEventListener("click", () => modalAddClass.classList.add("hide"));

    if (btnSimpanClass) {
        btnSimpanClass.addEventListener("click", () => {
            const name = (inputClassName.value || "").trim();
            if (!name) return alert("Harap masukkan nama kelas!");

            const code = (inputClassCode.value || "").trim() || `KLS-${Math.floor(1000 + Math.random() * 9000)}`;

            const newClass = {
                id: "cls_" + Date.now(),
                name: name,
                desc: (inputClassDesc.value || "").trim(),
                code: code,
                materi: [],
                students: [
                    { name: "Hilal Hilmawan", progress: "0%", avgScore: 0, status: "Baru Bergabung" }
                ]
            };

            if (!db.classes) db.classes = [];
            db.classes.unshift(newClass);
            saveDatabase(db);

            modalAddClass.classList.add("hide");
            renderClassList();

            // Tampilkan Modal Sukses Buat Kelas (Foto 3)
            successClassDesc.textContent = `Kelas "${name}" berhasil dibuat. Bagikan kode kelas berikut kepada siswa:`;
            successClassCode.textContent = code;
            modalClassCreated.classList.remove("hide");

            btnCopyClassCode.onclick = () => {
                copyTextToClipboard(code, `Kode kelas "${code}" berhasil disalin!`);
            };

            btnOpenClassDirect.onclick = () => {
                modalClassCreated.classList.add("hide");
                openClassDetail(newClass);
            };
        });
    }

    // ================= UTILS & HELPER =================
    function hideAllScreens() {
        screenKurikulum.classList.add("hide");
        screenQuizEditor.classList.add("hide");
        screenFlashcardEditor.classList.add("hide");
        screenFlashcardPlayer.classList.add("hide");
        screenCheckpointEditor.classList.add("hide");
        screenCheckpointView.classList.add("hide");
        screenTugasEditor.classList.add("hide");
        screenTugasView.classList.add("hide");
        screenClassDetail.classList.add("hide");
        screenMateriVideoPlayer.classList.add("hide");
        if (screenRaporPeserta) screenRaporPeserta.classList.add("hide");
    }

    function closeToKurikulum() {
        hideAllScreens();
        screenKurikulum.classList.remove("hide");
        renderComprehensionList();
        renderClassList();
    }

    function escapeHtml(str) {
        if (!str) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Inisialisasi awal
    renderComprehensionList();
    renderClassList();
});

