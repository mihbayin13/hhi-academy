// ==========================================================================
// LOGIKA PORTAL MENTOR HILAL HILMAWAN INSTITUTE
// Pure Vanilla JavaScript (Tanpa Framework)
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "hhi_kurikulum_db_v4";
    const PEMAHAMAN_KEY = "hhi_pemahaman_db_v2";
    const VIDEOS_KEY = "hhi_videos_db_v3";
    const THEME_KEY = "hhi_theme_preference";

    // ================= 1. PENGELOLA TEMA (GELAP / TERANG) =================
    if (typeof AuthGuard !== "undefined" && typeof AuthGuard.applyTheme === "function") {
        AuthGuard.applyTheme();
    }

    // Auto-repair LocalStorage dari URL video usang (commondatastorage -> Cloudinary CDN)
    try {
        const cloudFallback = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
        ["hhi_kurikulum_db_v4", "hhi_videos_db_v3", "HHI_SHARED_VIDEOS"].forEach(k => {
            const raw = localStorage.getItem(k);
            if (raw && raw.includes("commondatastorage.googleapis.com")) {
                const repaired = raw.replace(/https:\/\/commondatastorage\.googleapis\.com\/gtv-videos-bucket\/sample\/[A-Za-z0-9_]+\.mp4/g, cloudFallback);
                localStorage.setItem(k, repaired);
            }
        });
    } catch (e) {}

    // ================= 1.1 FLOATING TOAST NOTIFICATION MENTOR =================
    let mentorToastTimer = null;
    window.showMentorToast = function(title, desc, type = "success") {
        const toast = document.getElementById("mentorToast");
        const icon = document.getElementById("mentorToastIconCircle");
        const titleEl = document.getElementById("mentorToastTitle");
        const descEl = document.getElementById("mentorToastDesc");

        if (!toast) return;

        // Support pemanggilan 2 argumen: showMentorToast("Pesan", "warning")
        if (arguments.length === 2 && (desc === "success" || desc === "error" || desc === "warning" || desc === "info")) {
            type = desc;
            desc = "";
        } else if (arguments.length === 1) {
            desc = "";
            type = "success";
        }

        if (titleEl) titleEl.textContent = title;
        if (descEl) {
            descEl.textContent = desc || "";
            descEl.style.display = desc ? "block" : "none";
        }

        if (icon) {
            if (type === "success") {
                icon.className = "mentor-toast-icon success";
                icon.textContent = "âœ”";
            } else if (type === "warning") {
                icon.className = "mentor-toast-icon warning";
                icon.textContent = "âš ï¸";
            } else {
                icon.className = "mentor-toast-icon error";
                icon.textContent = "âœ–";
            }
        }

        toast.style.display = "flex";
        if (typeof gsap !== "undefined") {
            gsap.fromTo(toast, { opacity: 0, y: 30, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.4)" });
        }

        if (mentorToastTimer) clearTimeout(mentorToastTimer);
        mentorToastTimer = setTimeout(() => {
            hideMentorToast();
        }, 4000);
    };

    window.hideMentorToast = function() {
        const toast = document.getElementById("mentorToast");
        if (!toast) return;
        if (typeof gsap !== "undefined") {
            gsap.to(toast, { opacity: 0, y: 20, duration: 0.2, ease: "power2.in", onComplete: () => { toast.style.display = "none"; } });
        } else {
            toast.style.display = "none";
        }
    };

    // ================= 1.2 MODAL KONFIRMASI TINDAKAN KUSTOM (ZERO confirm() BROWSER) =================
    window.confirmMentorAction = function(options) {
        // options: { title, message, okText, confirmText, cancelText, isDanger, type, icon, onConfirm, onCancel }
        const modal = document.getElementById("modalMentorConfirmAction");
        const titleEl = document.getElementById("mentorConfirmTitle");
        const msgEl = document.getElementById("mentorConfirmMessage");
        const btnOk = document.getElementById("btnMentorConfirmOk");
        const btnCancel = document.getElementById("btnMentorConfirmCancel");
        const iconCircle = document.getElementById("mentorConfirmIconCircle");

        if (!modal) {
            if (typeof options.onConfirm === "function") options.onConfirm();
            return;
        }

        const isDangerMode = options.type === "danger" || options.isDanger !== false;
        const okLabel = options.okText || options.confirmText || "Ya, Lanjutkan";

        if (titleEl) titleEl.textContent = options.title || "Konfirmasi Tindakan";
        if (msgEl) msgEl.textContent = options.message || "Apakah Anda yakin ingin melanjutkan tindakan ini?";
        if (btnOk) {
            btnOk.textContent = okLabel;
            btnOk.style.background = isDangerMode ? "#ef4444" : "var(--primary)";
        }
        if (btnCancel) btnCancel.textContent = options.cancelText || "Batal";
        if (iconCircle) {
            iconCircle.textContent = options.icon || (isDangerMode ? "âš ï¸" : "â„¹ï¸");
            iconCircle.style.background = isDangerMode ? "rgba(239,68,68,0.1)" : "rgba(37,99,235,0.1)";
            iconCircle.style.color = isDangerMode ? "#ef4444" : "#2563eb";
        }

        const cleanup = () => {
            modal.style.display = "none";
            btnOk.onclick = null;
            btnCancel.onclick = null;
        };

        btnOk.onclick = () => {
            cleanup();
            if (typeof options.onConfirm === "function") options.onConfirm();
        };

        btnCancel.onclick = () => {
            cleanup();
            if (typeof options.onCancel === "function") options.onCancel();
        };

        modal.style.display = "flex";
    };

    // ================= 1.3 SINKRONISASI IDENTITAS MENTOR DINAMIS =================
    let currentMentor = {
        name: "Mentor",
        username: "mentor",
        role: "Mentor",
        email: "",
        avatar: "../logo_hilal_yellow.png"
    };

    function syncCurrentMentorProfile() {
        let mentorUser = null;
        if (typeof AuthGuard !== "undefined" && typeof AuthGuard.getCurrentUser === "function") {
            mentorUser = AuthGuard.getCurrentUser();
        }
        if (!mentorUser) {
            try { mentorUser = JSON.parse(localStorage.getItem("hhi_auth_user") || "null"); } catch (_) {}
        }

        if (mentorUser) {
            currentMentor = {
                name: mentorUser.full_name || mentorUser.nama || mentorUser.namaLengkap || mentorUser.name || "Mentor",
                username: mentorUser.username || mentorUser.handle || "mentor",
                role: mentorUser.role || "Mentor",
                email: mentorUser.email || "",
                avatar: mentorUser.avatar || "../logo_hilal_yellow.png"
            };
        }

        const nameEl = document.getElementById("profMentorName");
        const emailEl = document.getElementById("profMentorEmail");
        if (nameEl) nameEl.textContent = currentMentor.name;
        if (emailEl) emailEl.textContent = currentMentor.email;
        const settingsName = document.getElementById("settingMentorName");
        const settingsEmail = document.getElementById("settingMentorEmail");
        if (settingsName) settingsName.value = currentMentor.name;
        if (settingsEmail) settingsEmail.value = currentMentor.email;
        const pdfName = document.getElementById("pdfRepMentorName");
        if (pdfName) pdfName.textContent = currentMentor.name;

        return currentMentor.name;
    }

    // ================= 1.4 MODAL TAMBAH / UBAH BAB SILABUS =================
    let currentEditingBabIdx = null;
    window.openModalMentorCrudBab = function(idx = null) {
        if (!selectedClass) {
            showMentorToast("Peringatan", "Pilih kelas bimbingan terlebih dahulu.", "warning");
            return;
        }
        const modal = document.getElementById("modalMentorCrudBab");
        const titleEl = document.getElementById("mentorCrudBabModalTitle");
        const inputTitle = document.getElementById("inputMentorBabTitle");
        const inputIdx = document.getElementById("inputMentorBabIdx");
        if (!modal) return;

        currentEditingBabIdx = idx;
        if (idx !== null && selectedClass.chapters && selectedClass.chapters[idx]) {
            if (titleEl) titleEl.textContent = "Ubah Judul Bab Silabus";
            if (inputTitle) inputTitle.value = selectedClass.chapters[idx].title;
            if (inputIdx) inputIdx.value = idx;
        } else {
            if (titleEl) titleEl.textContent = "Tambah Bab Silabus Baru";
            if (inputTitle) inputTitle.value = "";
            if (inputIdx) inputIdx.value = "";
        }

        modal.style.display = "flex";
        setTimeout(() => { if (inputTitle) inputTitle.focus(); }, 100);
    };

    window.closeModalMentorCrudBab = function() {
        const modal = document.getElementById("modalMentorCrudBab");
        if (modal) modal.style.display = "none";
        currentEditingBabIdx = null;
    };

    window.submitMentorCrudBab = async function() {
        if (!selectedClass) return;
        const inputTitle = document.getElementById("inputMentorBabTitle");
        const title = (inputTitle?.value || "").trim();
        if (!title) {
            showMentorToast("Validasi Formulir", "Judul bab silabus wajib diisi!", "warning");
            return;
        }

        const db = getKurikulumData();
        const cls = (db.classes || []).find(c => c.id === selectedClass.id);
        if (!cls) return;
        if (!cls.chapters) cls.chapters = [];

        if (currentEditingBabIdx !== null && cls.chapters[currentEditingBabIdx]) {
            cls.chapters[currentEditingBabIdx].title = title;
            saveKurikulumData(db);
            await CloudService?.syncClassModulesToSupabase?.(cls);
            selectedClass = cls;
            renderChaptersListWithLocks(cls);
            closeModalMentorCrudBab();
            showMentorToast("Bab Diperbarui!", `Judul bab berhasil diperbarui menjadi "${title}".`, "success");
        } else {
            const newBab = {
                id: "bab_" + Date.now(),
                title: title,
                parts: window.IS_ZERO_STATE ? [] : [
                    { id: "p_" + Date.now(), type: "video", title: "Part 1: Pengantar Materi", duration: "1:00", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" },
                    { id: "p_" + (Date.now() + 1), type: "checkpoint", title: "Checkpoint Pemahaman Kasus", duration: "0:45", linkedQuizId: "pm_1", linkedQuizTitle: "Checkpoint Evaluasi Bab 1: Logika Advokasi" }
                ]
            };
            cls.chapters.push(newBab);
            saveKurikulumData(db);
            await CloudService?.syncClassModulesToSupabase?.(cls);
            selectedClass = cls;
            renderChaptersListWithLocks(cls);
            closeModalMentorCrudBab();
            showMentorToast("Bab Ditambahkan!", `Bab baru "${title}" berhasil dibuat.`, "success");
        }
    };

    // ================= 2. STATE & DATA INITIALIZATION =================
    const defaultSeedClasses = [
        {
            id: "cls_tatakelola_00",
            name: "Tata Kelola Negara",
            desc: "Ya biar tau aja negara lagi apa",
            mentor: "Ir. H. Badra",
            mentorHandle: "@badra.dev",
            mentorAvatar: "../logo_hilal_yellow.png",
            code: "KLS-9495",
            icon: "ðŸ›ï¸",
            chaptersCount: 2,
            materialsCount: 2,
            studentsCount: 3,
            status: "Published",
            rating: "5.0",
            announcement: "Pengenalan sistem pemerintahan dan tata kelola bernegara.",
            chapters: [
                {
                    id: "bab_tk_1",
                    title: "BAB 1: Konstitusi & Lembaga Tinggi Negara",
                    desc: "Memahami peran legislatif, eksekutif, dan yudikatif.",
                    parts: [
                        { id: "p_tk1", title: "01 Pengantar Konstitusi Dasar", type: "video", duration: "1:20", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" },
                        { id: "p_tk2", title: "Evaluasi: Checkpoint Tata Negara", type: "quiz", duration: "Uji Pemahaman", videoUrl: "" }
                    ]
                }
            ]
        },
        {
            id: "cls_adv_01",
            name: "Kelas Advokasi & Kebijakan Publik",
            desc: "Mempelajari strategi penyusunan aspirasi dan pemahaman undang-undang.",
            mentor: "Ir. H. Badra",
            mentorHandle: "@badra.dev",
            mentorAvatar: "../logo_hilal_yellow.png",
            code: "KLS-ADV-01",
            icon: "ðŸ›ï¸",
            chaptersCount: 2,
            materialsCount: 2,
            studentsCount: 5,
            status: "Published",
            rating: "4.9",
            announcement: "Selamat datang peserta kelas Advokasi & Kebijakan Publik! Harap selesaikan materi bab 1.",
            chapters: [
                {
                    id: "bab_1",
                    title: "BAB 1: Logika Demonstrasi & Partisipasi Sipil",
                    desc: "Pengantar kerangka strategis advokasi dan tata kelola kebijakan publik.",
                    parts: [
                        { id: "p1", title: "01 Video Perdana Cloudinary", type: "video", duration: "1:17", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" },
                        { id: "p2", title: "Evaluasi: Kuis Logika Demonstrasi & DPR", type: "quiz", duration: "Uji Pemahaman", videoUrl: "" }
                    ]
                },
                {
                    id: "bab_2",
                    title: "BAB 2: Desain Komunikasi Aspirasi",
                    desc: "Tata cara menyusun draft rekomendasi kebijakan pemerintah.",
                    parts: [
                        { id: "p3", title: "01 Desain UI Mobile Reels", type: "video", duration: "1:17", locked: true, videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" },
                        { id: "p4", title: "Evaluasi: Checkpoint Bab 1: Tata Kelola Negara", type: "quiz", duration: "Uji Pemahaman", videoUrl: "" }
                    ]
                }
            ]
        },
        {
            id: "cls_pol_02",
            name: "Kelas Komunikasi Politik & Media",
            desc: "Teknik kampanye digital dan pembuatan konten edukasi masyarakat.",
            mentor: "Ir. H. Badra",
            mentorHandle: "@badra.dev",
            mentorAvatar: "../logo_hilal_yellow.png",
            code: "KLS-POL-02",
            icon: "ðŸ“¢",
            chaptersCount: 1,
            materialsCount: 1,
            studentsCount: 3,
            status: "Draft",
            rating: "4.8",
            announcement: "Workshop komunikasi publik akan dilaksanakan akhir pekan ini.",
            chapters: [
                {
                    id: "bab_pol_1",
                    title: "BAB 1: Narasi & Framing Publik",
                    desc: "Membangun pesan yang efektif bagi pemilih dan publik.",
                    parts: [
                        { id: "p_pol1", title: "Strategi Komunikasi Digital", type: "video", duration: "06:30", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" }
                    ]
                }
            ]
        },
        {
            id: "cls_kep_03",
            name: "Kepemimpinan Politik",
            desc: "Membangun kepemimpinan yang efektif.",
            mentor: "Dr. Siti Aminah",
            mentorHandle: "@sitiaminah",
            mentorAvatar: "../logo_hilal_yellow.png",
            code: "KLS-KEP-03",
            icon: "ðŸ‘¥",
            chaptersCount: 4,
            materialsCount: 14,
            studentsCount: 28,
            status: "Published",
            rating: "4.9",
            announcement: "Materi kepemimpinan bab 2 telah diunggah.",
            chapters: [
                {
                    id: "bab_kep_1",
                    title: "Materi 1 : Etika & Karakter Pemimpin",
                    desc: "Fondasi integritas dan pengambilan keputusan berbobot.",
                    parts: [
                        { id: "p_kep1", title: "Integritas dalam Kepemimpinan", type: "video", duration: "07:15", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" }
                    ]
                }
            ]
        },
        {
            id: "cls_dmk_04",
            name: "Demokrasi dan Partisipasi Publik",
            desc: "Partisipasi aktif untuk demokrasi yang sehat.",
            mentor: "Dr. Budi Santoso",
            mentorHandle: "@budisantoso",
            mentorAvatar: "../logo_hilal_yellow.png",
            code: "KLS-DMK-04",
            icon: "âš–ï¸",
            chaptersCount: 4,
            materialsCount: 10,
            studentsCount: 20,
            status: "Arsip",
            rating: "4.7",
            announcement: "Kelas ini telah diarsipkan untuk kurikulum semester lalu.",
            chapters: [
                {
                    id: "bab_dmk_1",
                    title: "Materi 1 : Sejarah Demokrasi & Partisipasi",
                    desc: "Menelusuri sejarah kebebasan berpendapat dan pemilu berkala.",
                    parts: [
                        { id: "p_dmk1", title: "Materi Ringkasan Demokrasi", type: "video", duration: "05:50", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" }
                    ]
                }
            ]
        }
    ];

    function getKurikulumData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.classes)) {
                    if (window.IS_ZERO_STATE) {
                        const seedIds = new Set(defaultSeedClasses.map(c => String(c.id)));
                        const clean = { ...parsed, classes: parsed.classes.filter(c => !seedIds.has(String(c.id))) };
                        if (clean.classes.length !== parsed.classes.length) saveKurikulumData(clean);
                        return clean;
                    }
                    if (parsed.classes.length > 0) {
                        // Smart merge: Pastikan 5 dummy classes resmi dari Admin selalu tersedia
                        let changed = false;
                        defaultSeedClasses.forEach(sc => {
                            const existing = parsed.classes.find(c => c.id === sc.id);
                            if (!existing) {
                                parsed.classes.push(sc);
                                changed = true;
                            } else {
                                // Ensure mentor field exists
                                if (!existing.mentor && sc.mentor) {
                                    existing.mentor = sc.mentor;
                                    changed = true;
                                }
                                if (!existing.status && sc.status) {
                                    existing.status = sc.status;
                                    changed = true;
                                }
                            }
                        });
                        if (changed) {
                            saveKurikulumData(parsed);
                        }
                        return parsed;
                    }
                }
            }
        } catch (e) {
            console.warn("Gagal parse kurikulum storage:", e);
        }

        const initial = { classes: window.IS_ZERO_STATE ? [] : defaultSeedClasses };
        if (!window.IS_ZERO_STATE) {
            saveKurikulumData(initial);
        }
        return initial;
    }
    function saveKurikulumData(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error("Gagal simpan kurikulum DB:", e);
        }
    }

    // ================= DATA BANK SOAL & PEMAHAMAN (SINKRON DENGAN ADMIN) =================
    const defaultSeedPemahaman = [
        {
            id: "pm_1",
            type: "Checkpoint",
            title: "Checkpoint Evaluasi Bab 1: Logika Advokasi",
            desc: "Pengujian checkpoint 3 pertanyaan kunci di akhir modul video reels bab 1 sebelum membuka video bab 2.",
            linkedClassId: "cls_adv_01",
            linkedClassName: "Kelas Advokasi & Kebijakan Publik",
            linkedBab: "Bab 1",
            date: "15 Okt 2026"
        },
        {
            id: "pm_2",
            type: "Pilihan Ganda",
            title: "Kuis PG: Konsep Dasar Kebijakan Publik",
            desc: "Soal interaktif multi-opsi dengan pembahasan instan mengenai siklus penetapan kebijakan publik daerah.",
            linkedClassId: "cls_adv_01",
            linkedClassName: "Kelas Advokasi & Kebijakan Publik",
            linkedBab: "Bab 2",
            options: [
                "Identifikasi Masalah & Agenda Setting",
                "Pembagian Anggaran Proyek",
                "Kampanye Politik Musiman",
                "Birokrasi Tertutup"
            ],
            correctIndex: 0,
            date: "12 Okt 2026"
        },
        {
            id: "pm_3",
            type: "Flash Card",
            title: "Flash Card 3D: Istilah Konstitusi & Tata Negara",
            desc: "Kartu interaktif 3D bolak-balik melatih daya ingat definisi Trias Politika dan hierarki peraturan perundangan.",
            linkedClassId: "cls_tatakelola_00",
            linkedClassName: "Tata Kelola Negara",
            linkedBab: "Bab 1",
            flashcardBack: "Trias Politika membagi kekuasaan menjadi Legislatif (pembuat UU), Eksekutif (pelaksana UU), dan Yudikatif (pengawas/kehakiman).",
            date: "10 Okt 2026"
        },
        {
            id: "pm_4",
            type: "Tugas",
            title: "Tugas Studi Kasus: Perancangan Draft Aspirasi Publik",
            desc: "Proyek mandiri menyusun naskah advokasi publik untuk isu lingkungan hidup dan transparansi anggaran daerah.",
            linkedClassId: "cls_pol_02",
            linkedClassName: "Kelas Komunikasi Politik & Media",
            linkedBab: "Bab 1",
            date: "08 Okt 2026"
        },
        {
            id: "pm_5",
            type: "Pilihan Ganda",
            title: "Kuis PG: Logika Demonstrasi & Partisipasi Sipil",
            desc: "Bank kuis interaktif siap dikaitkan ke modul video reels mana saja untuk menguji pemahaman aksi demonstrasi damai.",
            linkedClassId: "",
            linkedClassName: "",
            linkedBab: "",
            options: [
                "Menyampaikan aspirasi rakyat secara konstitusional",
                "Mengganggu stabilitas ekonomi",
                "Menciptakan kekacauan hukum",
                "Kepentingan kelompok tertentu"
            ],
            correctIndex: 0,
            date: "05 Okt 2026"
        },
        {
            id: "pm_6",
            type: "Pilihan Ganda",
            title: "Kuis PG: Etika Komunikasi dalam Kampanye Digital",
            desc: "Uji pemahaman tentang batasan kampanye di media sosial, pencegahan disinformasi, dan verifikasi fakta.",
            linkedClassId: "cls_pol_02",
            linkedClassName: "Kelas Komunikasi Politik & Media",
            linkedBab: "Bab 2",
            options: [
                "Transparansi data dan verifikasi fakta",
                "Penyebaran framing emosional tanpa bukti",
                "Penggunaan bot anonim",
                "Serangan personal lawan politik"
            ],
            correctIndex: 0,
            date: "04 Okt 2026"
        },
        {
            id: "pm_7",
            type: "Checkpoint",
            title: "Checkpoint Evaluasi Bab 2: Komunikasi Publik & Media",
            desc: "Pengujian checkpoint pemahaman narasi advokasi sebelum menyelesaikan modul komunikasi digital.",
            linkedClassId: "cls_pol_02",
            linkedClassName: "Kelas Komunikasi Politik & Media",
            linkedBab: "Bab 2",
            date: "03 Okt 2026"
        },
        {
            id: "pm_8",
            type: "Flash Card",
            title: "Flash Card 3D: Hierarki Peraturan Perundang-undangan",
            desc: "Kartu hafalan urutan perundangan di Indonesia menurut UU No. 12 Tahun 2011.",
            linkedClassId: "cls_tatakelola_00",
            linkedClassName: "Tata Kelola Negara",
            linkedBab: "Bab 1",
            flashcardBack: "1. UUD 1945\n2. Ketetapan MPR\n3. UU / Perppu\n4. PP\n5. Perpres\n6. Perda Provinsi\n7. Perda Kab/Kota",
            date: "01 Okt 2026"
        }
    ];

    function getPemahamanDB() {
        try {
            const raw = localStorage.getItem(PEMAHAMAN_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    if (window.IS_ZERO_STATE) return parsed.filter(item => !/^pm_\d+$/.test(String(item.id || "")));
                    if (parsed.length > 0) return parsed;
                }
            }
        } catch (e) {}
        if (window.IS_ZERO_STATE) return [];
        savePemahamanDB(defaultSeedPemahaman);
        return defaultSeedPemahaman;
    }

    function savePemahamanDB(list) {
        try {
            localStorage.setItem(PEMAHAMAN_KEY, JSON.stringify(list));
        } catch (e) {
            console.error("Gagal simpan pemahaman DB:", e);
        }
    }

    function getMentorVideosDB() {
        const defaultSeedReels = [
            {
                id: "vid_reels_1",
                title: "Tips Animasi Like & Komentar",
                description: "Eksplorasi ikon SVG modern, bottom sheet komentar, dan integrasi autoplay video di HTML.",
                mentor: "Hilal Institute",
                mentorName: "Hilal Institute",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 856,
                category: "Animasi & Interaktivitas",
                status: "approved"
            },
            {
                id: "vid_reels_2",
                title: "Video Perdana Cloudinary",
                description: "Microlearning vertikal format 9:16 pertama diunggah ke Cloudinary CDN.",
                mentor: "Hilal Institute",
                mentorName: "Hilal Institute",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 1240,
                category: "Pemrograman Web",
                status: "approved"
            },
            {
                id: "vid_reels_3",
                title: "Desain UI Mobile Reels",
                description: "Prinsip layout microlearning vertikal responsif pada perangkat smartphone.",
                mentor: "Ir. H. Badra",
                mentorName: "Ir. H. Badra",
                videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
                likes: 420,
                category: "UI/UX Design",
                status: "pending"
            },
            {
                id: "vid_reels_4",
                title: "Teknik Retorika & Debat Advokasi",
                description: "Strategi public speaking dan penyampaian argumen rasional di hadapan audiens publik.",
                mentor: "Ahmad Subari",
                mentorName: "Ahmad Subari",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 180,
                category: "Advokasi & Kebijakan",
                status: "pending"
            },
            {
                id: "vid_reels_5",
                title: "Kritik Kebijakan Moneter Kontroversial",
                description: "Ulasan kritis terhadap kebijakan fiskal dan suku bunga pinjaman daerah.",
                mentor: "Ir. H. Badra",
                mentorName: "Ir. H. Badra",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 45,
                category: "Microlearning",
                status: "rejected",
                rejectReason: "Materi memerlukan revisi sitasi data rujukan dan kaidah etika penyiaran."
            }
        ];

        try {
            const raw = localStorage.getItem(VIDEOS_KEY) || localStorage.getItem("HHI_SHARED_VIDEOS");
            if (!raw) {
                if (window.IS_ZERO_STATE) return [];
                localStorage.setItem(VIDEOS_KEY, JSON.stringify(defaultSeedReels));
                return defaultSeedReels;
            }
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed) || parsed.length === 0) {
                if (window.IS_ZERO_STATE) return [];
                localStorage.setItem(VIDEOS_KEY, JSON.stringify(defaultSeedReels));
                return defaultSeedReels;
            }
            return window.IS_ZERO_STATE ? parsed.filter(item => !/^vid_reels_\d+$/.test(String(item.id || ""))) : parsed;
        } catch (e) {
            return window.IS_ZERO_STATE ? [] : defaultSeedReels;
        }
    }

    let db = getKurikulumData();
    let selectedClass = db.classes[0] || null;

    // ================= 3.0 RESPONSIVE BURGER & DRAWER NAVIGATION =================
    window.toggleMentorMobileSidebar = function() {
        const sidebar = document.getElementById("mentorSidebar");
        const backdrop = document.getElementById("mentorSidebarBackdrop");
        if (!sidebar) return;
        const isOpen = sidebar.classList.toggle("mobile-open");
        if (backdrop) {
            backdrop.classList.toggle("active", isOpen);
        }
        document.body.style.overflow = isOpen ? "hidden" : "";
    };

    window.closeMentorMobileSidebar = function() {
        const sidebar = document.getElementById("mentorSidebar");
        const backdrop = document.getElementById("mentorSidebarBackdrop");
        if (sidebar) sidebar.classList.remove("mobile-open");
        if (backdrop) backdrop.classList.remove("active");
        document.body.style.overflow = "";
    };

    window.toggleMentorSidebarCollapse = function() {
        const sidebar = document.getElementById("mentorSidebar");
        if (!sidebar) return;
        sidebar.classList.toggle("collapsed");
    };

    const backdropEl = document.getElementById("mentorSidebarBackdrop");
    if (backdropEl) backdropEl.addEventListener("click", window.closeMentorMobileSidebar);
    const btnCloseMobile = document.getElementById("btnCloseMentorMobileSidebar");
    if (btnCloseMobile) btnCloseMobile.addEventListener("click", window.closeMentorMobileSidebar);

    // ================= 3. NAVIGASI TABS (REVISI GABUNG KURIKULUM & VIEW BARU) =================
    const navMentorKurikulum = document.getElementById("navMentorKurikulum");
    const navMentorExplore = document.getElementById("navMentorExplore");
    const navMentorTambah = document.getElementById("navMentorTambah");
    const navMentorSearch = document.getElementById("navMentorSearch");
    const navMentorProfil = document.getElementById("navMentorProfil");

    const viewDetailKelasSilabus = document.getElementById("viewDetailKelasSilabus");

    window.switchSubKurikulumTab = function (sub) {
        const subKelas = document.getElementById("viewKelas");
        const subBank = document.getElementById("viewBankSoal");

        document.querySelectorAll(".btn-kurikulum-sub").forEach(b => {
            if ((sub === "kelas" && b.textContent.includes("Kelas")) || (sub === "bankSoal" && b.textContent.includes("Bank Soal"))) {
                b.classList.add("active");
                b.style.background = "var(--primary)";
                b.style.color = "#ffffff";
            } else {
                b.classList.remove("active");
                b.style.background = "var(--bg-card)";
                b.style.color = "var(--text-main)";
            }
        });

        if (sub === "kelas") {
            if (subKelas) subKelas.style.display = "block";
            if (subBank) subBank.style.display = "none";
            renderMentorClasses();
        } else {
            if (subKelas) subKelas.style.display = "none";
            if (subBank) subBank.style.display = "block";
            renderMentorPemahamanCards();
        }
    };

    function switchMentorView(viewId) {
        if (window.innerWidth <= 1024 && typeof closeMentorMobileSidebar === "function") {
            closeMentorMobileSidebar();
        }
        const builderView = document.getElementById("viewDedicatedMentorBuilderSoal");
        if (builderView) builderView.style.display = "none";

        if (viewId === "viewKurikulum") viewId = "viewKelas";

        // Immersive TikTok stage body class toggle
        if (viewId === "viewExplore") {
            document.body.classList.add("in-explore-view");
        } else {
            document.body.classList.remove("in-explore-view");
            // Pause all playing reels videos when leaving explore
            document.querySelectorAll("#mentorTikTokFeed video").forEach(v => {
                if (!v.paused) v.pause();
            });
        }

        // Sinkronisasi status active pada nav sidebar dan bottom nav
        const viewNavMap = {
            "viewKelas": ["navMentorKurikulum", "btnBottomNavKurikulum"],
            "viewBankSoal": ["navMentorKurikulum", "btnBottomNavKurikulum"],
            "viewExplore": ["navMentorExplore", "btnBottomNavExplore"],
            "viewTambah": ["navMentorTambah", "btnBottomNavTambah"],
            "viewSearch": ["navMentorSearch", "btnBottomNavSearch"],
            "viewProfil": ["navMentorProfil", "btnBottomNavProfil"]
        };

        document.querySelectorAll(".mentor-nav-item, .mentor-bottom-item, .mentor-bottom-tambah-btn").forEach(el => {
            el.classList.remove("active");
        });

        const activeIds = viewNavMap[viewId] || [];
        activeIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add("active");
        });

        const allViews = ["viewKelas", "viewBankSoal", "viewExplore", "viewTambah", "viewSearch", "viewProfil", "viewDetailKelasSilabus"];
        allViews.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        });

        if (viewId === "viewKelas" || viewId === "viewBankSoal") {
            const targetEl = document.getElementById(viewId);
            if (targetEl) targetEl.style.display = "block";
            window.switchSubKurikulumTab(viewId === "viewBankSoal" ? "bankSoal" : "kelas");
        } else {
            const targetEl = document.getElementById(viewId);
            if (targetEl) targetEl.style.display = "block";

            if (viewId === "viewExplore") initMentorExplorePlayer();
            if (viewId === "viewTambah") initKreasiUploadForm();
            if (viewId === "viewSearch") renderSearchTerpadu();
            if (viewId === "viewProfil") {
                switchProfileTab("video");
                if (typeof renderProfileSaved === "function") renderProfileSaved();
                if (typeof renderProfileLikedVideos === "function") renderProfileLikedVideos();
            }
        }

        if (viewId !== "viewExplore") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }

    window.switchMentorView = switchMentorView;

    // Pasang listener pada seluruh elemen navigasi (Sidebar & Bottom Nav)
    const navTriggers = [
        { id: "navMentorKurikulum", view: "viewKelas" },
        { id: "navMentorExplore", view: "viewExplore" },
        { id: "navMentorTambah", view: "viewTambah" },
        { id: "navMentorSearch", view: "viewSearch" },
        { id: "navMentorProfil", view: "viewProfil" },
        { id: "btnBottomNavKurikulum", view: "viewKelas" },
        { id: "btnBottomNavExplore", view: "viewExplore" },
        { id: "btnBottomNavTambah", view: "viewTambah" },
        { id: "btnBottomNavSearch", view: "viewSearch" },
        { id: "btnBottomNavProfil", view: "viewProfil" }
    ];
    navTriggers.forEach(t => {
        const el = document.getElementById(t.id);
        if (el) el.addEventListener("click", () => switchMentorView(el.dataset.view || t.view));
    });

    // ================= 4. RENDER DAFTAR KELAS & RBAC (BIKIN MATERI) =================
    const mentorClassGridContainer = document.getElementById("mentorClassGridContainer");
    const statMentorKelasCount = document.getElementById("statMentorKelasCount");
    const statMentorSiswaCount = document.getElementById("statMentorSiswaCount");
    const inputSearchMentorKelas = document.getElementById("inputSearchMentorKelas");
    const filterMentorKelasScope = document.getElementById("filterMentorKelasScope");
    const filterMentorKelasStatus = document.getElementById("filterMentorKelasStatus");
    const sortMentorKelas = document.getElementById("sortMentorKelas");
    const badgeMentorKelasFilteredCount = document.getElementById("badgeMentorKelasFilteredCount");

    if (inputSearchMentorKelas) {
        inputSearchMentorKelas.addEventListener("input", () => renderMentorClasses());
    }
    if (filterMentorKelasScope) {
        filterMentorKelasScope.addEventListener("change", () => renderMentorClasses());
    }
    if (filterMentorKelasStatus) {
        filterMentorKelasStatus.addEventListener("change", () => renderMentorClasses());
    }
    if (sortMentorKelas) {
        sortMentorKelas.addEventListener("change", () => renderMentorClasses());
    }

    function renderMentorClasses() {
        syncCurrentMentorProfile();
        db = getKurikulumData();
        const allClasses = db.classes || [];

        const currentMentorName = (currentMentor.name || "Mentor").toLowerCase().replace(/\./g, "").trim();
        const scope = filterMentorKelasScope ? filterMentorKelasScope.value : "my";

        // Filter Kepemilikan (RBAC): Bimbingan Saya vs Semua Katalog
        let classesToRender = allClasses;
        if (scope === "my") {
            classesToRender = allClasses.filter(c => {
                if (!c.mentor) return true; // Default fallback
                const mName = c.mentor.toLowerCase().replace(/\./g, "").trim();
                return mName.includes(currentMentorName) || currentMentorName.includes(mName);
            });
            // Fallback jika belum ada kelas yang cocok
            if (classesToRender.length === 0) {
                classesToRender = allClasses;
            }
        }

        if (statMentorKelasCount) statMentorKelasCount.textContent = classesToRender.length;
        if (statMentorSiswaCount) {
            const total = classesToRender.reduce((acc, c) => acc + (c.studentsCount || 0), 0);
            statMentorSiswaCount.textContent = total;
        }

        // Update Dashboard Carousel Cards Sesuai Dokumen MD Poin 2
        try {
            const penilaianList = getMentorPenilaianDB();
            const unGraded = penilaianList.filter(r => r.tugas === null || r.tugas === undefined).length;
            const elBelumDinilai = document.getElementById("statMentorTugasBelumDinilai");
            if (elBelumDinilai) elBelumDinilai.textContent = `${unGraded} Menunggu`;

            const elTopComp = document.getElementById("statMentorTopComponent");
            if (elTopComp) {
                if (window.IS_ZERO_STATE && (!penilaianList || penilaianList.length === 0)) {
                    elTopComp.textContent = "-";
                } else if (penilaianList && penilaianList.length > 0) {
                    const validScores = penilaianList.filter(r => r.total && !isNaN(r.total));
                    if (validScores.length > 0) {
                        const avgScore = Math.round(validScores.reduce((acc, c) => acc + c.total, 0) / validScores.length);
                        elTopComp.textContent = `${avgScore}%`;
                    } else {
                        elTopComp.textContent = "-";
                    }
                } else {
                    elTopComp.textContent = window.IS_ZERO_STATE ? "-" : "88%";
                }
            }

            if (classesToRender.length > 0) {
                const sortedByRating = [...classesToRender].sort((a, b) => parseFloat(b.rating || 0) - parseFloat(a.rating || 0));
                const topFav = sortedByRating[0];
                const elFavTitle = document.getElementById("statMentorFavoritTitle");
                const elFavRating = document.getElementById("statMentorFavoritRating");
                if (elFavTitle && topFav) elFavTitle.textContent = topFav.name || "Tata Kelola Negara";
                if (elFavRating && topFav) elFavRating.textContent = `â­ ${topFav.rating || "4.9"} / 5.0 (${topFav.reviewsCount || 42} Feedback)`;
            }
        } catch (e) {
            console.warn("Update carousel stats error:", e);
        }

        // Filter Pencarian
        const query = (inputSearchMentorKelas?.value || "").toLowerCase().trim();
        if (query) {
            classesToRender = classesToRender.filter(c =>
                (c.name || "").toLowerCase().includes(query) ||
                (c.code || "").toLowerCase().includes(query) ||
                (c.desc || "").toLowerCase().includes(query) ||
                (c.mentor || "").toLowerCase().includes(query)
            );
        }

        // Filter Status
        const statusFilter = filterMentorKelasStatus?.value || "all";
        if (statusFilter !== "all") {
            classesToRender = classesToRender.filter(c => (c.status || "Published").toLowerCase() === statusFilter.toLowerCase());
        }

        // Sortir Kelas
        const sortBy = sortMentorKelas?.value || "students";
        if (sortBy === "students") {
            classesToRender.sort((a, b) => (b.studentsCount || 0) - (a.studentsCount || 0));
        } else if (sortBy === "rating") {
            classesToRender.sort((a, b) => parseFloat(b.rating || 0) - parseFloat(a.rating || 0));
        } else if (sortBy === "name") {
            classesToRender.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        }

        if (badgeMentorKelasFilteredCount) {
            badgeMentorKelasFilteredCount.textContent = classesToRender.length;
        }

        if (!mentorClassGridContainer) return;
        mentorClassGridContainer.innerHTML = "";

        if (classesToRender.length === 0) {
            mentorClassGridContainer.innerHTML = `
                <div style="grid-column: 1 / -1; background:var(--bg-card); border-radius:18px; border:1px solid var(--border-color); padding:40px; text-align:center;">
                    <div style="font-size:36px; margin-bottom:10px;">ðŸ“š</div>
                    <h3 style="font-size:16px; font-weight:800; color:var(--text-main);">Tidak Ada Kelas yang Cocok</h3>
                    <p style="font-size:12px; color:var(--text-muted); margin-top:4px;">Coba ubah filter status, cakupan bimbingan, atau kata kunci pencarian.</p>
                </div>
            `;
            return;
        }

        classesToRender.forEach((cls) => {
            const card = document.createElement("div");
            card.className = "mentor-course-card";
            const babCount = cls.chapters ? cls.chapters.length : 0;
            const isDraft = cls.status === "Draft";
            const isArsip = cls.status === "Arsip";
            let statusClass = "published";
            if (isDraft) statusClass = "draft";
            if (isArsip) statusClass = "status-pill";

            // Validasi kepemilikan mentor (RBAC)
            const clsMentor = (cls.mentor || "").toLowerCase().replace(/\./g, "").trim();
            const isMyClass = !cls.mentor || clsMentor.includes(currentMentorName) || currentMentorName.includes(clsMentor);

            card.innerHTML = `
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
                        <span class="mentor-course-badge" style="display:inline-flex; align-items:center; gap:6px;">
                            <span>KODE: ${escapeHtml(cls.code || "KLS")}</span>
                            <button type="button" class="btn-copy-card-code" title="Salin Kode Kelas" data-code="${cls.code || 'KLS'}"
                                style="background:none; border:none; color:inherit; cursor:pointer; font-size:11px; padding:0;">
                                ðŸ“‹
                            </button>
                        </span>
                        <div style="display:flex; align-items:center; gap:6px;">
                            ${!isMyClass ? `<span style="background:rgba(100,116,139,0.12); color:var(--text-muted); padding:3px 8px; border-radius:6px; font-size:10.5px; font-weight:800;">ðŸ‘¤ ${escapeHtml(cls.mentor || 'Mentor Lain')}</span>` : ''}
                            <span class="status-pill ${statusClass}">â— ${escapeHtml(cls.status || "Published")}</span>
                        </div>
                    </div>
                    <h3 class="mentor-course-name">${escapeHtml(cls.name)}</h3>
                    <p class="mentor-course-desc">${escapeHtml(cls.desc || "Materi kurikulum pembelajaran komprehensif.")}</p>
                    <div style="font-size:11.5px; font-weight:700; color:var(--text-muted); margin-top:10px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        ${cls.angkatan ? `<span style="background:var(--primary-soft); color:var(--primary); padding:2px 8px; border-radius:6px; font-size:10.5px; font-weight:800;">ðŸŽ“ ${escapeHtml(cls.angkatan)}</span>` : ''}
                        <span>ðŸ“– ${babCount} Bab Silabus</span>
                        <span>â€¢</span>
                        <span>â­ ${cls.rating || '5.0'}</span>
                        <span>â€¢</span>
                        <span>ðŸ‘¥ ${cls.studentsCount || 0} Mahasiswa</span>
                    </div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; padding-top:14px; border-top:1px solid var(--border-color); gap:8px; flex-wrap:wrap;">
                    <div style="display:flex; align-items:center; gap:6px;">
                        ${isMyClass ? `
                            <button type="button" class="btn-edit-course" data-id="${cls.id}"
                                style="padding:6px 12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-page); color:var(--text-main); font-size:11.5px; font-weight:800; cursor:pointer;"
                                title="Edit Info Kelas Bimbingan">
                                âœï¸ Edit
                            </button>
                            <button type="button" class="btn-delete-course" data-id="${cls.id}"
                                style="padding:6px 10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-page); color:#ef4444; font-size:11.5px; font-weight:800; cursor:pointer;"
                                title="Hapus Kelas Bimbingan">
                                ðŸ—‘ï¸
                            </button>
                        ` : `
                            <span style="font-size:11px; font-weight:700; color:var(--text-muted); padding:4px 8px; background:var(--bg-page); border-radius:6px; border:1px solid var(--border-color);">
                                ðŸ”’ Terkunci Pengampu
                            </span>
                        `}
                    </div>
                    <button type="button" class="mentor-btn-masuk btn-open-class" style="width:auto; padding:8px 16px; font-size:12px;" data-id="${cls.id}">
                        ${isMyClass ? 'Buka Silabus Bab â€º' : 'Lihat Silabus (Read-Only) â€º'}
                    </button>
                </div>
            `;

            // Copy button on card
            card.querySelector(".btn-copy-card-code")?.addEventListener("click", (e) => {
                e.stopPropagation();
                const code = cls.code || "KLS";
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(code).then(() => {
                        showMentorToast("Kode Berhasil Disalin", `Kode kelas "${code}" berhasil disalin ke clipboard!`, "success");
                    });
                } else {
                    showMentorToast("Kode Kelas", code, "info");
                }
            });

            // Edit button (Hanya jika kelas miliknya)
            if (isMyClass) {
                card.querySelector(".btn-edit-course")?.addEventListener("click", (e) => {
                    e.stopPropagation();
                    openModalMentorEditKelas(cls);
                });

                card.querySelector(".btn-delete-course")?.addEventListener("click", (e) => {
                    e.stopPropagation();
                    confirmMentorAction({
                        title: "Hapus Kelas Bimbingan?",
                        message: `Apakah Anda yakin ingin menghapus kelas "${cls.name}"? Seluruh data silabus di dalamnya akan dihapus permanen.`,
                        confirmText: "Ya, Hapus Kelas",
                        type: "danger",
                        onConfirm: async () => {
                            deleteMentorClass(cls.id);
                        }
                    });
                });
            }

            // Open class detail
            card.querySelector(".btn-open-class").addEventListener("click", () => {
                selectedClass = cls;
                openClassDetailSyllabus(cls);
            });

            mentorClassGridContainer.appendChild(card);
        });
    }

    // Hapus Kelas Bimbingan
    function deleteMentorClass(classId) {
        db = getKurikulumData();
        if (!db.classes) return;
        const targetCls = db.classes.find(c => c.id === classId);
        db.classes = db.classes.filter(c => c.id !== classId);
        saveKurikulumData(db);

        if (typeof CloudService !== "undefined" && typeof CloudService.isSupabaseReady === "function" && CloudService.isSupabaseReady()) {
            CloudService.deleteClassFromSupabase(classId).catch(err => {
                console.warn("Sync cloud delete class gagal:", err);
            });
        }

        renderMentorClasses();
        showMentorToast("Kelas Dihapus", `Kelas "${targetCls ? targetCls.name : ''}" berhasil dihapus dari kurikulum!`, "warning");
    }

    // ================= 5. DETAIL KELAS, AKTIVITAS & BAB BERGEMBOK (ðŸ”’ - BIKIN MATERI) =================
    const detailClassTitle = document.getElementById("detailClassTitle");
    const detailClassDesc = document.getElementById("detailClassDesc");
    const detailBreadcrumbCode = document.getElementById("detailBreadcrumbCode");
    const detailClassMetaBadges = document.getElementById("detailClassMetaBadges");
    const detailClassProgressText = document.getElementById("detailClassProgressText");
    const detailClassProgressBar = document.getElementById("detailClassProgressBar");
    const detailMentorClassSilabusMeta = document.getElementById("detailMentorClassSilabusMeta");
    const containerListBabBergembok = document.getElementById("containerListBabBergembok");
    const tabMentorSilabusBab = document.getElementById("tabMentorSilabusBab");
    const tabMentorAktivitasSiswa = document.getElementById("tabMentorAktivitasSiswa");
    const tabMentorRaporOBE = document.getElementById("tabMentorRaporOBE");
    const paneSilabusBabContainer = document.getElementById("paneSilabusBabContainer");
    const paneAktivitasMentorContainer = document.getElementById("paneAktivitasMentorContainer");
    const paneRaporOBEContainer = document.getElementById("paneRaporOBEContainer");
    const btnTambahBabBaruSilabus = document.getElementById("btnTambahBabBaruSilabus");
    const btnMentorCopyClassCode = document.getElementById("btnMentorCopyClassCode");
    const btnMentorEditKelasDetail = document.getElementById("btnMentorEditKelasDetail");
    const btnMentorDeleteKelasDetail = document.getElementById("btnMentorDeleteKelasDetail");

    if (btnMentorCopyClassCode) {
        btnMentorCopyClassCode.addEventListener("click", window.copyMentorClassCode);
    }
    if (btnMentorEditKelasDetail) {
        btnMentorEditKelasDetail.addEventListener("click", window.openModalMentorEditKelasCurrent);
    }
    if (btnTambahBabBaruSilabus) {
        btnTambahBabBaruSilabus.addEventListener("click", () => openModalMentorCrudBab(null));
    }
    if (btnMentorDeleteKelasDetail) {
        btnMentorDeleteKelasDetail.addEventListener("click", () => {
            if (!selectedClass) return;
            const targetId = selectedClass.id;
            const targetName = selectedClass.name || "Kelas";
            confirmMentorAction({
                title: "Hapus Kelas Bimbingan?",
                message: `Apakah Anda yakin ingin menghapus kelas "${targetName}"? Seluruh data silabus di dalamnya akan dihapus permanen.`,
                confirmText: "Ya, Hapus Kelas",
                type: "danger",
                onConfirm: () => {
                    deleteMentorClass(targetId);
                    selectedClass = null;
                    switchMentorView("viewKelas");
                }
            });
        });
    }

    // Salin Kode Kelas One-Click
    window.copyMentorClassCode = function() {
        const code = selectedClass?.code || "KLS-9495";
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).then(() => {
                showMentorToast("Kode Berhasil Disalin", `Kode kelas "${code}" telah disalin ke clipboard!`, "success");
            }).catch(() => {
                showMentorToast("Kode Kelas", code, "info");
            });
        } else {
            showMentorToast("Kode Kelas", code, "info");
        }
    };

    function updateMentorDetailClassProgress(cls) {
        if (!cls) return;
        const chapters = cls.chapters || [];
        let totalVideos = 0;
        let completedVideos = 0;

        chapters.forEach(bab => {
            (bab.parts || []).forEach(part => {
                if (part.type === "video") {
                    totalVideos++;
                    if (part.completed) completedVideos++;
                }
            });
        });

        const pct = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;
        if (detailClassProgressText) {
            detailClassProgressText.textContent = `${completedVideos}/${totalVideos} Video Selesai (${pct}%)`;
        }
        if (detailClassProgressBar) {
            detailClassProgressBar.style.width = `${pct}%`;
        }
        if (detailMentorClassSilabusMeta) {
            detailMentorClassSilabusMeta.textContent = `${chapters.length} Bab â€¢ ${totalVideos} Video`;
        }
    }

    function renderMentorDetailMetaBadges(cls, isMyClass) {
        if (!detailClassMetaBadges || !cls) return;
        const badges = [];
        if (cls.angkatan) {
            badges.push(`<span class="mentor-detail-meta-pill">ðŸŽ“ ${escapeHtml(cls.angkatan)}</span>`);
        }
        const cats = Array.isArray(cls.categories) && cls.categories.length > 0
            ? cls.categories
            : (cls.category ? [cls.category] : []);
        if (cats.length > 0) {
            badges.push(`<span class="mentor-detail-meta-pill">ðŸ·ï¸ ${escapeHtml(cats[0])}</span>`);
        }
        if (!isMyClass && cls.mentor) {
            badges.push(`<span class="mentor-detail-meta-pill">ðŸ‘¤ ${escapeHtml(cls.mentor)} (Read-Only)</span>`);
        }
        detailClassMetaBadges.innerHTML = badges.join("");
    }

    window.startMentorReelsSession = function() {
        if (!selectedClass) {
            showMentorToast("Info", "Pilih kelas terlebih dahulu untuk memutar Microlearning Vertikal.", "info");
            return;
        }
        const chapters = selectedClass.chapters || [];
        const compiledParts = [];
        chapters.forEach((bab, bIdx) => {
            (bab.parts || []).forEach(part => {
                if (part.type === "video" && part.videoUrl) {
                    compiledParts.push({
                        id: part.id,
                        title: part.title,
                        chapterTitle: bab.title || `Bab ${bIdx + 1}`,
                        videoUrl: part.videoUrl,
                        duration: part.duration || "1:00",
                        desc: selectedClass.desc || ""
                    });
                }
            });
        });

        if (compiledParts.length === 0) {
            showMentorToast("Belum Ada Video", "Tambahkan minimal 1 Video Part pada bab untuk memulai sesi Microlearning Vertikal.", "warning");
            return;
        }

        const activePayload = {
            classId: selectedClass.id,
            className: selectedClass.name,
            classTitle: selectedClass.name,
            classCode: selectedClass.code || "KLS",
            mentor: selectedClass.mentor || currentMentor.name,
            startIndex: 0,
            returnUrl: "Mentor/mentor.html",
            materi: compiledParts.map((p, idx) => ({
                id: p.id || `mat_${idx + 1}`,
                title: p.chapterTitle || p.title,
                videoTitle: p.title,
                videoUrl: p.videoUrl,
                desc: p.desc || ""
            })),
            parts: compiledParts
        };
        localStorage.setItem("HHI_ACTIVE_COURSE_REELS", JSON.stringify(activePayload));
        localStorage.setItem("hhi_active_reels_course", JSON.stringify(activePayload));
        showMentorToast("Membuka Reels Kurikulum", `Memuat ${compiledParts.length} video microlearning vertikal...`, "info");
        window.open("../reels_kurikulum.html", "_blank");
    };

    function openClassDetailSyllabus(cls) {
        if (!cls) return;
        selectedClass = cls;

        syncCurrentMentorProfile();
        const currentMentorName = (currentMentor.name || "Mentor").toLowerCase().replace(/\./g, "").trim();
        const clsMentor = (cls.mentor || "").toLowerCase().replace(/\./g, "").trim();
        const isMyClass = !cls.mentor || clsMentor.includes(currentMentorName) || currentMentorName.includes(clsMentor);

        if (detailClassTitle) detailClassTitle.textContent = cls.name;
        if (detailClassDesc) detailClassDesc.textContent = cls.desc || "Kurikulum pembelajaran komprehensif.";
        if (detailBreadcrumbCode) detailBreadcrumbCode.textContent = cls.code || "KLS-9495";
        renderMentorDetailMetaBadges(cls, isMyClass);
        updateMentorDetailClassProgress(cls);
        renderMentorClassDiscussions(cls.id);

        // RBAC: Sembunyikan tombol edit/hapus/tambah bab jika kelas milik mentor lain
        if (btnTambahBabBaruSilabus) {
            btnTambahBabBaruSilabus.style.display = isMyClass ? "inline-flex" : "none";
        }
        if (btnMentorEditKelasDetail) {
            btnMentorEditKelasDetail.style.display = isMyClass ? "inline-flex" : "none";
        }
        if (btnMentorDeleteKelasDetail) {
            btnMentorDeleteKelasDetail.style.display = isMyClass ? "inline-flex" : "none";
        }

        switchDetailClassTab("silabus");
        switchMentorView("viewDetailKelasSilabus");
    }

    async function renderMentorClassDiscussions(classId) {
        const list = document.getElementById("mentorClassDiscussionList");
        if (!list || !classId || !CloudService?.fetchClassDiscussions) return;
        const rows = await CloudService.fetchClassDiscussions(classId);
        if (selectedClass?.id !== classId) return;
        list.innerHTML = rows.length ? rows.map(row => `<article style="padding:9px 0; border-bottom:1px solid var(--border-color);"><strong>${escapeHtml(row.sender_name || "Peserta")} Â· ${escapeHtml(row.sender_role || "Peserta")}</strong><div style="margin-top:4px; white-space:pre-wrap;">${escapeHtml(row.message || "")}</div></article>`).join("") : '<p style="color:var(--text-muted);">Belum ada diskusi di kelas ini.</p>';
    }

    document.getElementById("mentorClassDiscussionForm")?.addEventListener("submit", async event => {
        event.preventDefault();
        const input = document.getElementById("mentorClassDiscussionInput");
        const message = input?.value.trim();
        if (!message || !selectedClass) return;
        const saved = await CloudService.saveClassDiscussion({ class_id: selectedClass.id, sender_name: currentMentor.name, sender_role: "mentor", type: "jawaban", message });
        if (saved) { input.value = ""; await renderMentorClassDiscussions(selectedClass.id); }
        else showMentorToast("Gagal Mengirim", "Balasan belum dapat disimpan ke forum Supabase.", "error");
    });

    function switchDetailClassTab(activeTab) {
        [tabMentorSilabusBab, tabMentorAktivitasSiswa, tabMentorRaporOBE].forEach(t => t?.classList.remove("active"));
        if (paneSilabusBabContainer) paneSilabusBabContainer.style.display = "none";
        if (paneAktivitasMentorContainer) paneAktivitasMentorContainer.style.display = "none";
        if (paneRaporOBEContainer) paneRaporOBEContainer.style.display = "none";

        if (activeTab === "silabus") {
            tabMentorSilabusBab?.classList.add("active");
            if (paneSilabusBabContainer) paneSilabusBabContainer.style.display = "block";
            renderChaptersListWithLocks(selectedClass);
        } else if (activeTab === "aktivitas") {
            tabMentorAktivitasSiswa?.classList.add("active");
            if (paneAktivitasMentorContainer) paneAktivitasMentorContainer.style.display = "block";
            renderMentorClassStudentsActivity(selectedClass);
        } else if (activeTab === "rapor") {
            tabMentorRaporOBE?.classList.add("active");
            if (paneRaporOBEContainer) paneRaporOBEContainer.style.display = "block";
            renderOBEStudentMatrix(selectedClass);
        }
    }

    if (tabMentorSilabusBab) {
        tabMentorSilabusBab.addEventListener("click", () => switchDetailClassTab("silabus"));
    }
    if (tabMentorAktivitasSiswa) {
        tabMentorAktivitasSiswa.addEventListener("click", () => switchDetailClassTab("aktivitas"));
    }
    if (tabMentorRaporOBE) {
        tabMentorRaporOBE.addEventListener("click", () => switchDetailClassTab("rapor"));
    }

    // Input Search & Filter Aktivitas Mahasiswa
    const inputSearchMentorAktivitas = document.getElementById("inputSearchMentorAktivitas");
    const filterMentorAktivitasStatus = document.getElementById("filterMentorAktivitasStatus");
    if (inputSearchMentorAktivitas) {
        inputSearchMentorAktivitas.addEventListener("input", () => {
            mentorAktivitasCurrentPage = 1;
            renderMentorClassStudentsActivity(selectedClass);
        });
    }
    if (filterMentorAktivitasStatus) {
        filterMentorAktivitasStatus.addEventListener("change", () => {
            mentorAktivitasCurrentPage = 1;
            renderMentorClassStudentsActivity(selectedClass);
        });
    }

    // Data Mahasiswa & Log Aktivitas (Sinkron Struktur Admin)
    const mockStudentsMentorAktivitas = [
        {
            id: "st_1",
            name: "Ahmad Subari",
            email: "ahmadsubari@email.com",
            phone: "+628123456789",
            progress: 80,
            progressText: "80% Selesai (16 dari 20 materi)",
            lastActive: "10 menit lalu",
            status: "Sangat Aktif",
            quizAvg: 92,
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
            logs: [
                { time: "Hari ini, 14:10", desc: "- Menyelesaikan Kuis Bab 1 (Skor 95)", muted: false },
                { time: "Hari ini, 13:40", desc: "- Menonton Video 1 Perdana", muted: false }
            ]
        },
        {
            id: "st_2",
            name: "Siti Aminah",
            email: "sitiaminah@email.com",
            phone: "+628987654321",
            progress: 15,
            progressText: "15% Selesai (3 dari 20 materi)",
            lastActive: "3 hari lalu",
            status: "Butuh Perhatian",
            quizAvg: 60,
            avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80",
            logs: [
                { time: "15 Okt 2026, 09:12", desc: "- Menyelesaikan Video Perdana Cloudinary", muted: false },
                { time: "15 Okt 2026, 09:30", desc: "- Membuka Materi Artikel Sejarah", muted: false },
                { time: "15 Okt 2026, 09:45", desc: "- Mengerjakan Kuis Logika Demonstrasi (Skor: 80).", muted: false },
                { time: "16 Okt 2026", desc: "- Tidak ada aktivitas yang terekam.", muted: true },
                { time: "17-18 Okt 2026", desc: "- Tidak ada aktivitas yang terekam.", muted: true }
            ]
        },
        {
            id: "st_3",
            name: "Rian Pratama",
            email: "rianpratama@email.com",
            phone: "+628198765432",
            progress: 95,
            progressText: "95% Selesai (19 dari 20 materi)",
            lastActive: "1 jam lalu",
            status: "Sangat Aktif",
            quizAvg: 90,
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",
            logs: [
                { time: "Hari ini, 12:00", desc: "- Menyelesaikan Kuis Evaluasi Pemahaman", muted: false }
            ]
        },
        {
            id: "st_4",
            name: "Dr. Budi Santoso",
            email: "dr.budisantoso@email.com",
            phone: "+628134567890",
            progress: 45,
            progressText: "45% Selesai (9 dari 20 materi)",
            lastActive: "Kemarin",
            status: "Cukup Aktif",
            quizAvg: 76,
            avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80",
            logs: [
                { time: "Kemarin, 16:30", desc: "- Membuka Materi Ringkasan Bab 2", muted: false }
            ]
        },
        {
            id: "st_5",
            name: "Ahmad Fauzi",
            email: "ahmad.fauzi@gmail.com",
            phone: "+6285211223344",
            progress: 60,
            progressText: "60% Selesai (12 dari 20 materi)",
            lastActive: "2 jam lalu",
            status: "Cukup Aktif",
            quizAvg: 78,
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
            logs: [
                { time: "Hari ini, 11:15", desc: "- Mengerjakan Tugas Studi Kasus", muted: false }
            ]
        },
        {
            id: "st_6",
            name: "Rina Wulandari",
            email: "rina.wulandari@gmail.com",
            phone: "+6287733445566",
            progress: 25,
            progressText: "25% Selesai (5 dari 20 materi)",
            lastActive: "2 hari lalu",
            status: "Butuh Perhatian",
            quizAvg: 68,
            avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&q=80",
            logs: [
                { time: "2 hari lalu", desc: "- Membaca Pendahuluan Materi", muted: false }
            ]
        },
        {
            id: "st_7",
            name: "Bambang Pamungkas",
            email: "bambang.p@gmail.com",
            phone: "+6281299887766",
            progress: 90,
            progressText: "90% Selesai (18 dari 20 materi)",
            lastActive: "30 menit lalu",
            status: "Sangat Aktif",
            quizAvg: 88,
            avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&q=80",
            logs: [
                { time: "Hari ini, 15:00", desc: "- Mengikuti Ujian Sertifikasi Modul", muted: false }
            ]
        },
        {
            id: "st_8",
            name: "Nurul Hidayati",
            email: "nurul.h@gmail.com",
            phone: "+6285677889900",
            progress: 70,
            progressText: "70% Selesai (14 dari 20 materi)",
            lastActive: "5 jam lalu",
            status: "Cukup Aktif",
            quizAvg: 82,
            avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&q=80",
            logs: [
                { time: "Hari ini, 09:40", desc: "- Menyelesaikan Video Pembelajaran Part 2", muted: false }
            ]
        }
    ];

    function getMentorActivities() {
        try {
            const raw = localStorage.getItem("hhi_mentor_realtime_activities_v1");
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return [
            { icon: "ðŸ“", bg: "rgba(37,99,235,0.1)", color: "#2563eb", title: "Rian Pratama menyelesaikan Kuis Checkpoint", time: "1-2 menit lalu" },
            { icon: "â–¶", bg: "rgba(16,185,129,0.1)", color: "#10b981", title: "Ahmad Subari menonton Materi Video 1", time: "5 menit lalu" },
            { icon: "â­", bg: "rgba(245,158,11,0.1)", color: "#f59e0b", title: "Siti Aminah memberikan rating 5.0 pada silabus", time: "15 menit lalu" },
            { icon: "ðŸ‘¤", bg: "rgba(100,116,139,0.1)", color: "#475569", title: "Peserta baru bergabung ke Kelas Bimbingan", time: "30 menit lalu" }
        ];
    }

    function saveMentorActivities(list) {
        try {
            localStorage.setItem("hhi_mentor_realtime_activities_v1", JSON.stringify(list.slice(0, 20)));
        } catch (e) {}
    }

    function addMentorLiveActivity(item) {
        const list = getMentorActivities();
        list.unshift(item);
        saveMentorActivities(list);
        renderMentorActivitySidePanel();
    }

    let mentorAktivitasCurrentPage = 1;
    const mentorAktivitasPageSize = 4;
    let currentMentorLogSelectedStudent = null;

    function renderMentorActivitySidePanel() {
        const feedEl = document.getElementById("mentorRecentActivityLogsFeed");
        if (feedEl) {
            const activities = getMentorActivities();
            feedEl.innerHTML = activities.slice(0, 4).map(item => `
                <div style="display:flex; align-items:flex-start; gap:10px; transition: all 0.25s ease;">
                    <div style="width:28px; height:28px; border-radius:8px; background:${item.bg || 'rgba(37,99,235,0.1)'}; color:${item.color || '#2563eb'}; display:flex; align-items:center; justify-content:center; font-size:13px; flex-shrink:0;">
                        ${item.icon || 'ðŸ“Œ'}
                    </div>
                    <div>
                        <div style="font-size:12px; font-weight:800; color:var(--text-main);">${escapeHtml(item.title)}</div>
                        <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(item.time || 'Baru saja')}</div>
                    </div>
                </div>
            `).join("");
        }

        // Hitung distribusi keaktifan dinamis dari data peserta
        const activeAktivitasList = window.IS_ZERO_STATE ? students : mockStudentsMentorAktivitas;
        const total = activeAktivitasList.length || 0;
        const cSangat = activeAktivitasList.filter(s => s.status === "Sangat Aktif").length;
        const cCukup = activeAktivitasList.filter(s => s.status === "Cukup Aktif").length;
        const cButuh = activeAktivitasList.filter(s => s.status === "Butuh Perhatian").length;

        const pctSangat = total > 0 ? Math.round((cSangat / total) * 100) : 0;
        const pctCukup = total > 0 ? Math.round((cCukup / total) * 100) : 0;
        const pctButuh = total > 0 ? Math.max(0, 100 - pctSangat - pctCukup) : 0;

        const elS = document.getElementById("legendPctSangatAktif");
        const elC = document.getElementById("legendPctCukupAktif");
        const elB = document.getElementById("legendPctButuhPerhatian");
        if (elS) elS.textContent = `${pctSangat}%`;
        if (elC) elC.textContent = `${pctCukup}%`;
        if (elB) elB.textContent = `${pctButuh}%`;

        // Update SVG Donut Arcs (Keliling r=54 => 2 * pi * 54 = 339.29)
        const circum = 339.29;
        const arcS = document.getElementById("donutArcSangatAktif");
        const arcC = document.getElementById("donutArcCukupAktif");
        const arcB = document.getElementById("donutArcButuhPerhatian");
        if (arcS && arcC && arcB) {
            const lenS = (pctSangat / 100) * circum;
            const lenC = (pctCukup / 100) * circum;
            const lenB = (pctButuh / 100) * circum;

            arcS.setAttribute("stroke-dasharray", `${lenS} ${circum}`);
            arcS.setAttribute("stroke-dashoffset", "0");
            arcS.setAttribute("transform", "rotate(-90 70 70)");

            const degC = -90 + (pctSangat / 100) * 360;
            arcC.setAttribute("stroke-dasharray", `${lenC} ${circum}`);
            arcC.setAttribute("stroke-dashoffset", "0");
            arcC.setAttribute("transform", `rotate(${degC} 70 70)`);

            const degB = degC + (pctCukup / 100) * 360;
            arcB.setAttribute("stroke-dasharray", `${lenB} ${circum}`);
            arcB.setAttribute("stroke-dashoffset", "0");
            arcB.setAttribute("transform", `rotate(${degB} 70 70)`);
        }
    }

    function renderMentorClassStudentsActivity(cls) {
        const tbody = document.getElementById("tbodyMentorAktivitasStudents");
        if (!tbody) return;
        tbody.innerHTML = "";
        renderMentorActivitySidePanel();

        const search = (inputSearchMentorAktivitas?.value || "").toLowerCase().trim();
        const status = filterMentorAktivitasStatus?.value || "all";

        // Gabungkan siswa aktual dari kelas (cls.students) + data aktivitas bimbingan
        let students = [];
        if (cls && Array.isArray(cls.students) && cls.students.length > 0) {
            cls.students.forEach((s, idx) => {
                const pct = parseInt(String(s.progress || "0").replace(/[^\d]/g, ""), 10) || 0;
                const doneVids = Array.isArray(s.completedVideos) ? s.completedVideos.length : 0;
                students.push({
                    id: s.id || `cls_st_${idx}`,
                    name: s.name || "Peserta",
                    email: s.email || `${(s.name || "peserta").toLowerCase().replace(/[^a-z0-9]/g, "")}@academy.id`,
                    phone: s.phone || "-",
                    progress: pct,
                    progressText: `${pct}% Selesai (${doneVids} video tuntas)`,
                    lastActive: doneVids > 0 ? "Baru saja" : "Baru bergabung",
                    status: pct >= 70 ? "Sangat Aktif" : (pct >= 30 ? "Cukup Aktif" : "Butuh Perhatian"),
                    quizAvg: Number(s.avgScore || s.quizScore || 0),
                    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
                    logs: [
                        { time: "Terbaru", desc: `- Progres kelas ${pct}% â€¢ Nilai rata-rata ${s.avgScore || 0}`, muted: false }
                    ]
                });
            });
        }
        if (!window.IS_ZERO_STATE) {
            mockStudentsMentorAktivitas.forEach((ms) => {
                if (!students.some(s => (s.name || "").toLowerCase() === (ms.name || "").toLowerCase())) {
                    students.push(ms);
                }
            });
        }
        if (search) {
            students = students.filter(s => s.name.toLowerCase().includes(search) || s.email.toLowerCase().includes(search));
        }
        if (status !== "all") {
            students = students.filter(s => s.status.toLowerCase() === status.toLowerCase());
        }

        // Sinkronkan metrik aktivitas mahasiswa (Zero-State aman)
        const elTotalSt = document.getElementById("statAktivitasTotalStudents");
        const elActiveSt = document.getElementById("statAktivitasActiveStudents");
        const elModerateSt = document.getElementById("statAktivitasModerateStudents");
        const elAttentionSt = document.getElementById("statAktivitasAttentionStudents");
        if (elTotalSt) elTotalSt.textContent = students.length;
        if (elActiveSt) elActiveSt.textContent = students.filter(s => (s.status || "").toLowerCase().includes("sangat")).length;
        if (elModerateSt) elModerateSt.textContent = students.filter(s => (s.status || "").toLowerCase().includes("cukup")).length;
        if (elAttentionSt) elAttentionSt.textContent = students.filter(s => (s.status || "").toLowerCase().includes("perhatian")).length;

        const totalItems = students.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / mentorAktivitasPageSize));
        if (mentorAktivitasCurrentPage > totalPages) mentorAktivitasCurrentPage = totalPages;
        if (mentorAktivitasCurrentPage < 1) mentorAktivitasCurrentPage = 1;

        const startIdx = (mentorAktivitasCurrentPage - 1) * mentorAktivitasPageSize;
        const endIdx = Math.min(startIdx + mentorAktivitasPageSize, totalItems);
        const pagedStudents = students.slice(startIdx, endIdx);

        const infoEl = document.getElementById("paginationMentorAktivitasInfo");
        if (infoEl) {
            infoEl.textContent = totalItems === 0
                ? "Menampilkan 0 peserta"
                : `Menampilkan ${startIdx + 1}-${endIdx} dari ${totalItems} peserta`;
        }

        const btnContainer = document.getElementById("paginationMentorAktivitasButtons");
        if (btnContainer) {
            btnContainer.innerHTML = "";
            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "btn-page-nav";
            prevBtn.innerHTML = "&lt;";
            prevBtn.disabled = mentorAktivitasCurrentPage <= 1;
            prevBtn.addEventListener("click", () => {
                if (mentorAktivitasCurrentPage > 1) {
                    mentorAktivitasCurrentPage--;
                    renderMentorClassStudentsActivity(cls);
                }
            });
            btnContainer.appendChild(prevBtn);

            for (let i = 1; i <= totalPages; i++) {
                const numBtn = document.createElement("button");
                numBtn.type = "button";
                numBtn.className = `btn-page-num ${i === mentorAktivitasCurrentPage ? "active" : ""}`;
                numBtn.textContent = i;
                numBtn.addEventListener("click", () => {
                    mentorAktivitasCurrentPage = i;
                    renderMentorClassStudentsActivity(cls);
                });
                btnContainer.appendChild(numBtn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn-page-nav";
            nextBtn.innerHTML = "&gt;";
            nextBtn.disabled = mentorAktivitasCurrentPage >= totalPages;
            nextBtn.addEventListener("click", () => {
                if (mentorAktivitasCurrentPage < totalPages) {
                    mentorAktivitasCurrentPage++;
                    renderMentorClassStudentsActivity(cls);
                }
            });
            btnContainer.appendChild(nextBtn);
        }

        if (pagedStudents.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center; padding:30px; color:var(--text-muted);">
                        Tidak ada data aktivitas peserta yang cocok.
                    </td>
                </tr>
            `;
            return;
        }

        pagedStudents.forEach(st => {
            const tr = document.createElement("tr");

            let statusPill = `<span class="status-pill published">â— ${escapeHtml(st.status)}</span>`;
            if (st.status === "Butuh Perhatian") {
                statusPill = `<span class="status-pill" style="background:rgba(239,68,68,0.12); color:#ef4444; font-weight:800;">â— Butuh Perhatian</span>`;
            } else if (st.status === "Cukup Aktif") {
                statusPill = `<span class="status-pill draft">â— Cukup Aktif</span>`;
            }

            const isLastActiveRed = st.status === "Butuh Perhatian";

            tr.innerHTML = `
                <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <img src="${st.avatar}" alt="${escapeHtml(st.name)}"
                            style="width:36px; height:36px; border-radius:50%; object-fit:cover; border:1.5px solid var(--border-color); flex-shrink:0;">
                        <div>
                            <div style="font-weight:800; color:var(--text-main); font-size:13px;">${escapeHtml(st.name)}</div>
                            <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(st.email)}</div>
                        </div>
                    </div>
                </td>
                <td style="min-width:96px;">
                    <div style="display:flex; align-items:center; gap:6px;">
                        <div style="flex:1; height:6px; background:var(--border-color); border-radius:999px; overflow:hidden;">
                            <div style="width:${st.progress}%; height:100%; background:#2563eb; border-radius:999px;"></div>
                        </div>
                        <span style="font-weight:800; font-size:11px;">${st.progress}%</span>
                    </div>
                </td>
                <td style="white-space:nowrap;">
                    <span style="font-weight:700; font-size:11.5px; ${isLastActiveRed ? 'color:#ef4444;' : 'color:var(--text-main);'}">
                        ${escapeHtml(st.lastActive)}
                    </span>
                </td>
                <td>${statusPill}</td>
                <td>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <button type="button" class="btn-open-detail-log"
                            style="background:var(--bg-card); border:1.5px solid var(--primary); color:var(--primary); font-weight:800; font-size:11px; padding:5px 9px; border-radius:8px; cursor:pointer; white-space:nowrap;">
                            Detail Log
                        </button>
                        <button type="button" class="btn-open-ingatkan"
                            style="background:var(--bg-card); border:1.5px solid #f59e0b; color:#d97706; font-weight:800; font-size:11px; padding:5px 9px; border-radius:8px; cursor:pointer; white-space:nowrap;">
                            Ingatkan
                        </button>
                    </div>
                </td>
            `;

            tr.querySelector(".btn-open-detail-log").addEventListener("click", () => openMentorModalDetailLog(st, cls));
            tr.querySelector(".btn-open-ingatkan").addEventListener("click", () => openMentorModalKirimPengingat(st, cls));

            tbody.appendChild(tr);
        });
    }

    function openMentorModalDetailLog(student, cls) {
        currentMentorLogSelectedStudent = { student, cls };
        const modal = document.getElementById("modalMentorDetailLogAktivitas");
        if (!modal) return;

        const nameHeader = document.getElementById("mentorLogStudentNameHeader");
        const nameEl = document.getElementById("mentorLogStudentName");
        const avatarEl = document.getElementById("imgMentorLogStudentAvatar");
        const statusBadge = document.getElementById("badgeMentorLogStudentStatus");
        const classEl = document.getElementById("mentorLogStudentClassName");
        const progressEl = document.getElementById("mentorLogStudentProgressText");
        const timelineWrap = document.getElementById("mentorLogTimelineContainer");

        if (nameHeader) nameHeader.textContent = student.name;
        if (nameEl) nameEl.textContent = student.name;
        if (avatarEl) avatarEl.src = student.avatar;
        if (statusBadge) {
            statusBadge.textContent = student.status === "Butuh Perhatian"
                ? "Butuh Perhatian (Tidak aktif)"
                : `${student.status} (Aktif ${student.lastActive})`;
            if (student.status === "Sangat Aktif") {
                statusBadge.style.background = "rgba(16,185,129,0.12)";
                statusBadge.style.color = "#10b981";
            } else if (student.status === "Cukup Aktif") {
                statusBadge.style.background = "rgba(245,158,11,0.14)";
                statusBadge.style.color = "#d97706";
            } else {
                statusBadge.style.background = "rgba(239,68,68,0.12)";
                statusBadge.style.color = "#ef4444";
            }
        }
        if (classEl) classEl.textContent = cls ? cls.name : "Tata Kelola Negara";
        if (progressEl) progressEl.textContent = student.progressText || `${student.progress}% Selesai`;

        if (timelineWrap) {
            timelineWrap.innerHTML = "";
            (student.logs || []).forEach(lg => {
                const item = document.createElement("div");
                item.className = `log-timeline-item ${lg.muted ? "muted" : ""}`;
                item.innerHTML = `
                    <div class="log-timeline-dot ${lg.muted ? "muted" : ""}"></div>
                    <div class="log-timeline-content">
                        <span class="log-time">${escapeHtml(lg.time)}</span>
                        <span class="log-desc">${escapeHtml(lg.desc)}</span>
                    </div>
                `;
                timelineWrap.appendChild(item);
            });
        }

        modal.style.display = "flex";
    }

    window.closeMentorModalDetailLog = function() {
        const modal = document.getElementById("modalMentorDetailLogAktivitas");
        if (modal) modal.style.display = "none";
    };

    const btnMentorLogHubungiPeserta = document.getElementById("btnMentorLogHubungiPeserta");
    if (btnMentorLogHubungiPeserta) {
        btnMentorLogHubungiPeserta.addEventListener("click", () => {
            if (currentMentorLogSelectedStudent) {
                closeMentorModalDetailLog();
                openMentorModalKirimPengingat(currentMentorLogSelectedStudent.student, currentMentorLogSelectedStudent.cls);
            }
        });
    }

    function openMentorModalKirimPengingat(student, cls) {
        currentMentorLogSelectedStudent = { student, cls };
        const modal = document.getElementById("modalMentorKirimPengingat");
        if (!modal) return;

        const headerName = document.getElementById("mentorIngatStudentNameHeader");
        const inputPenerima = document.getElementById("inputMentorIngatPenerima");
        const inputPesan = document.getElementById("inputMentorIngatPesanText");

        const studentName = student ? student.name : "Peserta";
        const studentPhone = student ? student.phone : "+628987654321";
        const className = cls ? cls.name : "Tata Kelola Negara";

        if (headerName) headerName.textContent = studentName;
        if (inputPenerima) inputPenerima.value = `${studentName} (${studentPhone})`;
        if (inputPesan) {
            inputPesan.value = `Halo ${studentName}, kami melihat Anda belum melanjutkan materi di kelas '${className}'. Yuk, lanjutkan belajarmu agar tidak tertinggal! Jika ada kendala, hubungi mentor ya.`;
        }

        modal.style.display = "flex";
    }

    window.closeMentorModalKirimPengingat = function() {
        const modal = document.getElementById("modalMentorKirimPengingat");
        if (modal) modal.style.display = "none";
    };

    const btnMentorKirimPengingatWA = document.getElementById("btnMentorKirimPengingatWA");
    if (btnMentorKirimPengingatWA) {
        btnMentorKirimPengingatWA.addEventListener("click", () => {
            const pesan = document.getElementById("inputMentorIngatPesanText")?.value || "";
            const rawPhone = currentMentorLogSelectedStudent?.student?.phone || "628987654321";
            const phone = rawPhone.replace(/[^0-9]/g, "");
            const waUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(pesan)}`;
            window.open(waUrl, "_blank");
            closeMentorModalKirimPengingat();
            showMentorToast("Pengingat Terkirim!", "Pesan pengingat belajar siap dikirim via WhatsApp.", "success");
        });
    }

    const btnMentorKirimPengingatApp = document.getElementById("btnMentorKirimPengingatApp");
    if (btnMentorKirimPengingatApp) {
        btnMentorKirimPengingatApp.addEventListener("click", () => {
            const studentName = currentMentorLogSelectedStudent?.student?.name || "Peserta";
            mentorRecentActivityFeed.unshift({
                icon: "ðŸ””",
                bg: "rgba(37,99,235,0.12)",
                color: "#2563eb",
                title: `Mentor mengirim pengingat ke ${studentName}`,
                time: "Baru saja"
            });
            closeMentorModalKirimPengingat();
            renderMentorActivitySidePanel();
            showMentorToast("Pengingat Terkirim!", `Notifikasi pengingat belajar dikirim ke aplikasi ${studentName}.`, "success");
        });
    }

    let mentorBabOutsideListenerAttached = false;
    function ensureMentorBabMenuCloseListener() {
        if (mentorBabOutsideListenerAttached) return;
        mentorBabOutsideListenerAttached = true;
        document.addEventListener("click", (e) => {
            if (!e.target.closest(".bab-more-wrapper")) {
                document.querySelectorAll(".bab-action-menu").forEach(m => {
                    m.style.display = "none";
                });
            }
        });
    }

    function openLinkedMentorQuizPreview(part) {
        if (!part) return;
        const pemahamanList = typeof getPemahamanDB === "function" ? getPemahamanDB() : [];
        let found = null;
        if (part.linkedQuizId) {
            found = pemahamanList.find(q => q.id === part.linkedQuizId);
        }
        if (!found && part.linkedQuizTitle) {
            const targetTitle = part.linkedQuizTitle.toLowerCase().trim();
            found = pemahamanList.find(q => (q.title || "").toLowerCase().trim() === targetTitle);
        }
        if (!found && part.title) {
            const cleanTitle = part.title.replace(/^Evaluasi:\s*/i, "").toLowerCase().trim();
            found = pemahamanList.find(q => (q.title || "").toLowerCase().includes(cleanTitle) || cleanTitle.includes((q.title || "").toLowerCase()));
        }
        if (found && typeof window.previewMentorPemahamanItem === "function") {
            window.previewMentorPemahamanItem(found.id);
        } else {
            showMentorToast("Pratinjau Evaluasi", `${part.title || "Uji Pemahaman"} â€” Ketuk Bank Soal untuk melihat atau menyunting butir soal terkait.`, "info");
        }
    }

    function renderChaptersListWithLocks(cls) {
        if (!containerListBabBergembok) return;
        ensureMentorBabMenuCloseListener();
        containerListBabBergembok.innerHTML = "";
        updateMentorDetailClassProgress(cls);

        syncCurrentMentorProfile();
        const currentMentorName = (currentMentor.name || "Mentor").toLowerCase().replace(/\./g, "").trim();
        const clsMentor = (cls.mentor || "").toLowerCase().replace(/\./g, "").trim();
        const isMyClass = !cls.mentor || clsMentor.includes(currentMentorName) || currentMentorName.includes(clsMentor);

        const chapters = cls.chapters || [];
        if (chapters.length === 0) {
            containerListBabBergembok.innerHTML = `
                <div class="silabus-bab-card" style="text-align:center; padding:42px 24px;">
                    <div style="font-size:36px; margin-bottom:10px;">ðŸ“–</div>
                    <h3 style="font-size:16px; font-weight:800; color:var(--text-main);">Silabus Masih Kosong</h3>
                    <p style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">Klik tombol "+ Buat Bab Baru" di kanan atas untuk menyusun silabus modul microlearning.</p>
                </div>
            `;
            return;
        }

        chapters.forEach((bab, bIdx) => {
            const babCard = document.createElement("div");
            babCard.className = "silabus-bab-card";

            const parts = bab.parts || [];
            const videoParts = parts.filter(p => p.type === "video");
            const quizParts = parts.filter(p => p.type === "quiz" || p.type === "checkpoint" || p.type === "tugas");
            const rawTitle = bab.title || `Bab ${bIdx + 1}`;
            const formattedBabTitle = /^bab\s+\d+\s*:/i.test(rawTitle) ? rawTitle : `Bab ${bIdx + 1}: ${rawTitle}`;

            let partsHtml = "";
            let videoCounter = 0;

            parts.forEach((part, pIdx) => {
                const isCheckpoint = part.type === "checkpoint" || part.type === "quiz" || part.type === "tugas";

                if (isCheckpoint) {
                    const badgeLabel = part.type === "tugas" ? "Tugas Praktik" : "Uji Pemahaman";
                    const cleanEvalTitle = /^evaluasi:/i.test(part.title || "")
                        ? part.title
                        : `Evaluasi: ${part.title || "Checkpoint Pemahaman"}`;

                    partsHtml += `
                        <div class="silabus-part-row btn-open-part-quiz" data-bidx="${bIdx}" data-pidx="${pIdx}" style="cursor:pointer;">
                            <div style="display:flex; align-items:center; gap:12px; min-width:0; flex:1;">
                                <div class="silabus-part-quiz-icon">ðŸ“</div>
                                <div style="min-width:0; flex:1;">
                                    <div style="font-size:13.5px; font-weight:800; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                                        ${escapeHtml(cleanEvalTitle)}
                                    </div>
                                    <div style="display:flex; align-items:center; gap:6px; margin-top:3px; flex-wrap:wrap;">
                                        <span class="silabus-part-eval-badge">${badgeLabel}</span>
                                        <span style="font-size:11.5px; color:var(--text-muted); font-weight:600;">â€¢ Ketuk untuk buka kuis</span>
                                    </div>
                                </div>
                            </div>
                            <div style="display:flex; align-items:center; gap:10px; flex-shrink:0;">
                                <span style="font-size:16px; color:var(--text-muted); font-weight:700;">â€º</span>
                                ${isMyClass ? `
                                    <button type="button" class="btn-hapus-part" data-bidx="${bIdx}" data-pidx="${pIdx}"
                                        style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:14px; font-weight:800; padding:4px 6px;"
                                        title="Hapus Part">âœ•</button>
                                ` : ''}
                            </div>
                        </div>
                    `;
                } else {
                    videoCounter++;
                    const numStr = videoCounter < 10 ? `0${videoCounter}` : `${videoCounter}`;
                    partsHtml += `
                        <div class="silabus-part-row">
                            <div style="display:flex; align-items:center; gap:12px; min-width:0; flex:1;">
                                <div class="silabus-part-index">${numStr}</div>
                                <div style="min-width:0; flex:1;">
                                    <div style="font-size:13.5px; font-weight:800; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                                        ${escapeHtml(part.title || (`Video Part ${videoCounter}`))}
                                    </div>
                                    <div style="font-size:11.5px; color:var(--text-muted); font-weight:600; margin-top:2px;">
                                        Part ${videoCounter}${part.linkedQuizTitle ? ` â€¢ Tautan: ${escapeHtml(part.linkedQuizTitle)}` : ''}
                                    </div>
                                </div>
                            </div>
                            <div style="display:flex; align-items:center; gap:10px; flex-shrink:0;">
                                <span style="font-size:11.5px; color:var(--text-muted); font-weight:700;">â± ${escapeHtml(part.duration || "1:00")}</span>
                                <button type="button" class="btn-part-mini-play btn-preview-part-video"
                                    data-url="${escapeHtml(part.videoUrl || '')}"
                                    data-title="${escapeHtml(part.title || ('Part ' + videoCounter))}"
                                    title="Putar Video Part">
                                    â–¶
                                </button>
                                ${isMyClass ? `
                                    <button type="button" class="btn-hapus-part" data-bidx="${bIdx}" data-pidx="${pIdx}"
                                        style="background:none; border:none; color:#ef4444; cursor:pointer; font-size:14px; font-weight:800; padding:4px 6px;"
                                        title="Hapus Video">âœ•</button>
                                ` : ''}
                            </div>
                        </div>
                    `;
                }
            });

            babCard.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:14px; margin-bottom:16px;">
                    <div style="flex:1; min-width:0;">
                        <span class="silabus-bab-pill">BAB ${bIdx + 1}</span>
                        <h4 style="margin:8px 0 4px; font-size:16px; font-weight:900; color:var(--text-main); line-height:1.35;">
                            ${escapeHtml(formattedBabTitle)}
                        </h4>
                        <div style="font-size:12px; color:var(--text-muted); font-weight:600;">
                            ${videoParts.length} Video Part â€¢ Part ${bIdx + 1} â€¢ ${quizParts.length > 0 ? '<span style="color:var(--text-muted);">ðŸ“ Ada Checkpoint</span>' : 'Uji Pemahaman'}
                        </div>
                    </div>

                    <div class="bab-more-wrapper" style="display:flex; align-items:center; gap:8px; flex-shrink:0; position:relative;">
                        <button type="button" class="btn-bab-play-round" title="Putar Video Bab Ini">â–¶</button>
                        ${isMyClass ? `
                            <button type="button" class="btn-bab-more-menu" title="Opsi Kelola Bab">â€¢â€¢â€¢</button>
                            <div class="bab-action-menu" style="display:none; top:44px; right:0;">
                                <button type="button" class="bab-action-menu-item btn-edit-bab">âœï¸ Edit Judul Bab</button>
                                <button type="button" class="bab-action-menu-item danger btn-hapus-bab">ðŸ—‘ï¸ Hapus Bab</button>
                            </div>
                        ` : `
                            <span style="font-size:11px; font-weight:700; color:var(--text-muted); padding:4px 9px; background:var(--bg-page); border-radius:8px; border:1px solid var(--border-color);">
                                ðŸ”’ Read-Only
                            </span>
                        `}
                    </div>
                </div>

                <div class="parts-list-container" style="display:flex; flex-direction:column; gap:10px;">
                    ${partsHtml || '<div style="font-size:12px; color:var(--text-muted); padding:8px 4px; font-style:italic;">Belum ada part materi di bab ini.</div>'}
                </div>

                ${isMyClass ? `
                    <div style="margin-top:14px;">
                        <button type="button" class="btn-open-add-part btn-tambah-part">
                            + Tambah Video Part ke Bab Ini
                        </button>
                    </div>
                ` : ''}
            `;

            // Play round button on Bab Header
            babCard.querySelector(".btn-bab-play-round")?.addEventListener("click", () => {
                const firstVideo = videoParts.find(v => v.videoUrl);
                if (firstVideo) {
                    previewReelVideoDirect({
                        title: firstVideo.title,
                        videoUrl: firstVideo.videoUrl,
                        author: cls.mentor || "Mentor",
                        status: "approved",
                        desc: bab.title || cls.desc || "Materi silabus modul pembelajaran kelas."
                    });
                } else {
                    showMentorToast("Belum Ada Video", "Bab ini belum memiliki video yang dapat diputar. Tambahkan video part terlebih dahulu.", "warning");
                }
            });

            // Dropdown menu toggle â€¢â€¢â€¢ + Edit/Hapus/Tambah Part
            if (isMyClass) {
                const moreBtn = babCard.querySelector(".btn-bab-more-menu");
                const dropdownMenu = babCard.querySelector(".bab-action-menu");
                moreBtn?.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const wasOpen = dropdownMenu.style.display === "block";
                    document.querySelectorAll(".bab-action-menu").forEach(m => { m.style.display = "none"; });
                    dropdownMenu.style.display = wasOpen ? "none" : "block";
                });

                babCard.querySelector(".btn-edit-bab")?.addEventListener("click", () => {
                    dropdownMenu.style.display = "none";
                    openModalMentorCrudBab(bIdx);
                });

                babCard.querySelector(".btn-hapus-bab")?.addEventListener("click", () => {
                    dropdownMenu.style.display = "none";
                    confirmMentorAction({
                        title: "Hapus Bab Silabus?",
                        message: `Hapus "${bab.title}" beserta seluruh part materi di dalamnya?`,
                        confirmText: "Ya, Hapus Bab",
                        type: "danger",
                        onConfirm: async () => {
                            const latestDb = getKurikulumData();
                            const target = (latestDb.classes || []).find(c => c.id === cls.id);
                            if (target && target.chapters) {
                                target.chapters.splice(bIdx, 1);
                                saveKurikulumData(latestDb);
                                selectedClass = target;
                                if (CloudService?.syncClassModulesToSupabase) await CloudService.syncClassModulesToSupabase(target);
                                renderChaptersListWithLocks(target);
                            }
                            showMentorToast("Bab Dihapus", `Bab "${bab.title}" berhasil dihapus.`, "warning");
                        }
                    });
                });

                babCard.querySelector(".btn-tambah-part")?.addEventListener("click", () => {
                    openModalMentorTambahPart(bab.id);
                });
            }

            // Preview Video Part
            babCard.querySelectorAll(".btn-preview-part-video").forEach(btn => {
                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const url = btn.getAttribute("data-url");
                    const title = btn.getAttribute("data-title");
                    if (!url) {
                        showMentorToast("URL Video Kosong", "Part video ini belum memiliki URL video.", "warning");
                        return;
                    }
                    previewReelVideoDirect({ title: title, videoUrl: url, author: cls.mentor || "Mentor", status: "approved", desc: "Materi silabus modul pembelajaran kelas." });
                });
            });

            // Open Linked Quiz / Checkpoint Row
            babCard.querySelectorAll(".btn-open-part-quiz").forEach(row => {
                row.addEventListener("click", (e) => {
                    if (e.target.closest(".btn-hapus-part")) return;
                    const pIdx = parseInt(row.getAttribute("data-pidx"));
                    openLinkedMentorQuizPreview(parts[pIdx]);
                });
            });

            // Hapus Part
            if (isMyClass) {
                babCard.querySelectorAll(".btn-hapus-part").forEach(btn => {
                    btn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        const delBIdx = parseInt(btn.getAttribute("data-bidx"));
                        const delPIdx = parseInt(btn.getAttribute("data-pidx"));
                        confirmMentorAction({
                            title: "Hapus Part Silabus?",
                            message: "Apakah Anda yakin ingin menghapus part materi ini?",
                            confirmText: "Ya, Hapus",
                            type: "danger",
                            onConfirm: async () => {
                                const latestDb = getKurikulumData();
                                const target = (latestDb.classes || []).find(c => c.id === cls.id);
                                if (target && target.chapters && target.chapters[delBIdx]) {
                                    target.chapters[delBIdx].parts.splice(delPIdx, 1);
                                    saveKurikulumData(latestDb);
                                    selectedClass = target;
                                    if (CloudService?.syncClassModulesToSupabase) await CloudService.syncClassModulesToSupabase(target);
                                    renderChaptersListWithLocks(target);
                                }
                                showMentorToast("Part Dihapus", "Part materi berhasil dihapus dari silabus.", "warning");
                            }
                        });
                    });
                });
            }

            containerListBabBergembok.appendChild(babCard);
        });
    }

    // Direct Video Preview Modal for Syllabus Part
    window.previewReelVideoDirect = function(vidObj) {
        const modal = document.getElementById("modalMentorPreviewVideoReel");
        const player = document.getElementById("mentorPreviewReelVideoPlayer");
        const titleEl = document.getElementById("mentorPreviewReelTitle");
        const authorEl = document.getElementById("mentorPreviewReelAuthor");
        const descEl = document.getElementById("mentorPreviewReelDesc");
        const badgeEl = document.getElementById("mentorPreviewReelStatusBadge");
        const rejectBox = document.getElementById("mentorPreviewReelRejectionBox");

        if (!modal || !vidObj) return;
        if (titleEl) titleEl.textContent = vidObj.title || "Pratinjau Video Materi";
        if (authorEl) authorEl.textContent = "Oleh: " + (vidObj.author || currentMentor.name || "Mentor HHI");
        if (descEl) descEl.textContent = vidObj.desc || "Materi pembelajaran microlearning.";
        if (badgeEl) {
            badgeEl.className = "reels-status-badge approved";
            badgeEl.textContent = "ðŸŽ¬ Video Silabus";
        }
        if (rejectBox) rejectBox.style.display = "none";
        if (player) {
            player.src = vidObj.videoUrl || "";
            player.currentTime = 0;
            player.play().catch(() => {});
        }
        modal.style.display = "flex";
    };

    // ================= PENILAIAN KELAS (SINKRON SHARED KEY hhi_penilaian_kelas_db_v2 DARI ADMIN) =================
    const MENTOR_PENILAIAN_STORAGE_KEY = "hhi_penilaian_kelas_db_v2";
    const DEFAULT_MENTOR_PENILAIAN_RECORDS = [
        {
            id: "pn_1",
            name: "Ahmad Subari",
            email: "ahmadsubari@email.com",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
            kuis1: 85,
            kuis2: 90,
            tugas: 88,
            feedback: "Analisis studi kasus sangat mendalam dan terstruktur. Pertahankan!"
        },
        {
            id: "pn_2",
            name: "Siti Rahma",
            email: "sitirahma@email.com",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
            kuis1: 95,
            kuis2: 92,
            tugas: 94,
            feedback: "Penguasaan konsep advokasi dan retorika publik luar biasa."
        },
        {
            id: "pn_3",
            name: "Budi Santoso",
            email: "budisantoso@email.com",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",
            kuis1: 72,
            kuis2: 78,
            tugas: 75,
            feedback: "Cukup baik, perlu pendalaman materi mengenai tata kelola regulasi."
        },
        {
            id: "pn_4",
            name: "Rian Pratama",
            email: "rianpratama@email.com",
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
            kuis1: 80,
            kuis2: 60,
            tugas: null,
            feedback: "Tugas studi kasus belum dikumpulkan. Segera selesaikan sebelum batas waktu."
        },
        {
            id: "pn_5",
            name: "Dewi Lestari",
            email: "dewilestari@email.com",
            avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
            kuis1: 90,
            kuis2: 85,
            tugas: null,
            feedback: "Tugas praktik Bab 1 dalam proses pengerjaan."
        }
    ];

    function getMentorPenilaianDB() {
        try {
            const raw = localStorage.getItem(MENTOR_PENILAIAN_STORAGE_KEY);
            if (!raw) {
                if (window.IS_ZERO_STATE) return [];
                localStorage.setItem(MENTOR_PENILAIAN_STORAGE_KEY, JSON.stringify(DEFAULT_MENTOR_PENILAIAN_RECORDS));
                return DEFAULT_MENTOR_PENILAIAN_RECORDS;
            }
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed) || parsed.length === 0) {
                if (window.IS_ZERO_STATE) return [];
                return DEFAULT_MENTOR_PENILAIAN_RECORDS;
            }
            return parsed;
        } catch (e) {
            return window.IS_ZERO_STATE ? [] : DEFAULT_MENTOR_PENILAIAN_RECORDS;
        }
    }

    function saveMentorPenilaianDB(data) {
        try {
            localStorage.setItem(MENTOR_PENILAIAN_STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error("Gagal menyimpan data penilaian:", e);
        }
    }

    let mentorPenilaianCurrentPage = 1;
    const mentorPenilaianPageSize = 5;
    let mentorPenilaianSearchQuery = "";
    let mentorPenilaianStatusFilter = "all";
    let mentorChapterAssessmentCache = [];
    let mentorChapterAssessmentRoster = null;
    let mentorChapterAssessmentLoadedClass = "";
    let mentorChapterAssessmentLoadingClass = "";

    const MENTOR_CHAPTER_ASSESSMENT_KEY = "hhi_chapter_assessments_v1";

    function loadLocalChapterAssessments(classId) {
        try {
            const raw = localStorage.getItem(MENTOR_CHAPTER_ASSESSMENT_KEY);
            const all = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(all)) return [];
            return classId ? all.filter(r => r.class_id === classId) : all;
        } catch (e) {
            return [];
        }
    }

    function saveLocalChapterAssessment(payload) {
        try {
            const raw = localStorage.getItem(MENTOR_CHAPTER_ASSESSMENT_KEY);
            const all = raw ? JSON.parse(raw) : [];
            const filtered = Array.isArray(all)
                ? all.filter(r => !(r.class_id === payload.class_id && r.student_email === payload.student_email && r.student_name === payload.student_name && r.chapter_id === payload.chapter_id))
                : [];
            filtered.push({ ...payload, updated_at: new Date().toISOString() });
            localStorage.setItem(MENTOR_CHAPTER_ASSESSMENT_KEY, JSON.stringify(filtered));
            return true;
        } catch (e) {
            return false;
        }
    }

    function getMentorAssessmentChapters(cls) {
        return (cls?.chapters || []).map((chapter, index) => ({ id: chapter.id || `bab_${index + 1}`, title: chapter.title || `Bab ${index + 1}` }));
    }

    function ensureMentorChapterAssessments(classId) {
        if (!classId || mentorChapterAssessmentLoadedClass === classId || mentorChapterAssessmentLoadingClass === classId) return;
        mentorChapterAssessmentCache = loadLocalChapterAssessments(classId);
        if (typeof CloudService === "undefined" || !CloudService.fetchChapterAssessments) {
            mentorChapterAssessmentLoadedClass = classId;
            return;
        }
        mentorChapterAssessmentLoadingClass = classId;
        Promise.all([CloudService.fetchChapterAssessments(classId), CloudService.fetchStudentEnrollments?.(classId)]).then(([rows, students]) => {
            if (Array.isArray(rows) && rows.length > 0) {
                mentorChapterAssessmentCache = rows;
            }
            if (Array.isArray(students) && students.length > 0) {
                mentorChapterAssessmentRoster = students.map((student, index) => ({
                    id: student.student_email || `enrolled_${index}`,
                    name: student.student_name,
                    email: student.student_email || "",
                    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80"
                }));
            } else {
                mentorChapterAssessmentRoster = null;
            }
            mentorChapterAssessmentLoadedClass = classId;
            renderOBEStudentMatrix(selectedClass);
        }).finally(() => { mentorChapterAssessmentLoadingClass = ""; });
    }

    function bindMentorChapterAssessmentInputs(classId, chapters) {
        document.querySelectorAll("#tbodyMentorOBEList [data-chapter-score]").forEach(input => {
            input.addEventListener("change", async () => {
                const chapter = chapters.find(item => item.id === input.dataset.chapterId);
                const studentName = input.dataset.studentName;
                const studentEmail = input.dataset.studentEmail;
                const score = input.value === "" ? null : Math.max(0, Math.min(100, Number(input.value)));
                input.value = score === null ? "" : score;
                const payload = { class_id: classId, student_name: studentName, student_email: studentEmail, chapter_id: chapter.id, chapter_title: chapter.title, score };

                // Catat Log Audit Penilaian (Grade Audit Log)
                const existingRec = mentorChapterAssessmentCache.find(row => row.student_email === studentEmail && row.chapter_id === chapter.id);
                const oldScore = existingRec ? existingRec.score : null;
                logMentorGradeAudit(studentEmail, studentName, chapter.id, oldScore, score, `Update nilai bab ${chapter.title}`);

                const localSaved = saveLocalChapterAssessment(payload);
                if (localSaved) {
                    mentorChapterAssessmentCache = mentorChapterAssessmentCache.filter(row => !(row.student_email === studentEmail && row.student_name === studentName && row.chapter_id === chapter.id));
                    mentorChapterAssessmentCache.push(payload);
                    renderOBEStudentMatrix(selectedClass);
                }
                const cloudSaved = (typeof CloudService !== "undefined" && typeof CloudService.saveChapterAssessment === "function")
                    ? await CloudService.saveChapterAssessment(payload)
                    : false;
                if (cloudSaved) {
                    showMentorToast("Nilai Bab Tersimpan (Cloud)", `${studentName} Â· ${chapter.title}: ${score ?? "belum dinilai"}`, "success");
                } else if (localSaved) {
                    showMentorToast("Nilai Bab Tersimpan (Lokal)", `${studentName} Â· ${chapter.title}: ${score ?? "belum dinilai"}`, "success");
                } else {
                    showMentorToast("Gagal Menyimpan", "Tidak dapat menyimpan nilai bab.", "error");
                }
            });
        });
    }

    function logMentorGradeAudit(studentEmail, studentName, chapterId, oldScore, newScore, feedback) {
        try {
            const key = "hhi_assessment_audit_logs";
            const logs = JSON.parse(localStorage.getItem(key) || "[]");
            logs.unshift({
                student_email: studentEmail,
                student_name: studentName,
                chapter_id: chapterId,
                old_score: oldScore,
                new_score: newScore,
                mentor_name: currentMentor?.name || "Mentor",
                feedback: feedback || "Penilaian berkala OBE",
                updated_at: new Date().toISOString()
            });
            localStorage.setItem(key, JSON.stringify(logs.slice(0, 100)));
        } catch (e) {}
    }

    function hitungNilaiDanStatusMentor(item) {
        const presensi = item.presensi !== null && item.presensi !== undefined ? Number(item.presensi) : (item.videoPresensiScore !== undefined ? Number(item.videoPresensiScore) : 100);
        const k1 = item.kuis1 !== null && item.kuis1 !== undefined ? Number(item.kuis1) : (item.quizScore !== undefined ? Number(item.quizScore) : null);
        const k2 = item.kuis2 !== null && item.kuis2 !== undefined ? Number(item.kuis2) : (item.checkpointScore !== undefined ? Number(item.checkpointScore) : null);
        const tg = item.tugas !== null && item.tugas !== undefined ? Number(item.tugas) : (item.tugasScore !== undefined ? Number(item.tugasScore) : null);

        let nilaiAkhir = null;
        let gradeLetter = "C";
        let status = "belum_lengkap";
        let statusText = "ðŸŸ¡ Belum Lengkap";
        let statusPill = "default";

        if (k1 !== null && k2 !== null && tg !== null) {
            // Formula 4-Instrumen: 20% Presensi Video/FC + 25% Kuis Bab + 25% Ujian Akhir + 30% Tugas Praktik
            nilaiAkhir = Math.round(((presensi * 0.20) + (k1 * 0.25) + (k2 * 0.25) + (tg * 0.30)) * 10) / 10;
            if (nilaiAkhir >= 85) {
                gradeLetter = "A";
                status = "lulus";
                statusText = "ðŸŸ¢ Grade A (Sangat Kompeten)";
                statusPill = "active";
            } else if (nilaiAkhir >= 75) {
                gradeLetter = "B";
                status = "lulus";
                statusText = "ðŸŸ¢ Grade B (Kompeten)";
                statusPill = "active";
            } else {
                gradeLetter = "C";
                status = "tidak_lulus";
                statusText = "ðŸ”´ Grade C (Remedial)";
                statusPill = "danger";
            }
        }

        return { nilaiAkhir, gradeLetter, status, statusText, statusPill };
    }

    function renderOBEStudentMatrix(cls) {
        const tbody = document.getElementById("tbodyMentorOBEList");
        if (!tbody) return;

        const chapters = getMentorAssessmentChapters(cls);
        if (mentorChapterAssessmentLoadedClass !== cls?.id) {
            mentorChapterAssessmentCache = loadLocalChapterAssessments(cls?.id);
            mentorChapterAssessmentRoster = null;
        }
        ensureMentorChapterAssessments(cls?.id);
        const headerRow = tbody.closest("table")?.querySelector("thead tr");
        if (headerRow && chapters.length) headerRow.innerHTML = `<th>Peserta</th>${chapters.map(ch => `<th>${escapeHtml(ch.title)}</th>`).join("")}<th>Nilai Akhir Bab</th><th style="text-align:right;">Aksi</th>`;

        let baseRecords = mentorChapterAssessmentRoster !== null ? [...mentorChapterAssessmentRoster] : [...getMentorPenilaianDB()];
        if (cls && Array.isArray(cls.students)) {
            cls.students.forEach((cs, idx) => {
                const exists = baseRecords.some(r =>
                    (cs.email && r.email && r.email.toLowerCase() === cs.email.toLowerCase()) ||
                    (r.name && cs.name && r.name.toLowerCase() === cs.name.toLowerCase())
                );
                if (!exists) {
                    baseRecords.push({
                        id: cs.id || `cls_st_${idx}`,
                        name: cs.name,
                        email: cs.email || `${(cs.name || "siswa").toLowerCase().replace(/[^a-z0-9]/g, "")}@academy.id`,
                        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
                        kuis1: cs.quizScore ?? null,
                        kuis2: cs.checkpointScore ?? null,
                        tugas: cs.tugasScore ?? null
                    });
                }
            });
        }
        let records = baseRecords;

        if (mentorPenilaianSearchQuery.trim()) {
            const q = mentorPenilaianSearchQuery.toLowerCase();
            records = records.filter(r =>
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.email && r.email.toLowerCase().includes(q))
            );
        }

        if (mentorPenilaianStatusFilter !== "all" && !chapters.length) {
            records = records.filter(r => {
                const info = hitungNilaiDanStatusMentor(r);
                if (mentorPenilaianStatusFilter === "lulus") return info.status === "lulus";
                if (mentorPenilaianStatusFilter === "belum_lengkap") return info.status === "belum_lengkap";
                if (mentorPenilaianStatusFilter === "perlu_koreksi") return r.tugas === null;
                return true;
            });
        }

        // Update KPI Cards secara realtime
        const allRecords = baseRecords;
        let totalNilai = 0;
        let countLengkap = 0;
        let countLulus = 0;
        let countPerluKoreksi = 0;

        allRecords.forEach(r => {
            const info = hitungNilaiDanStatusMentor(r);
            if (info.nilaiAkhir !== null) {
                totalNilai += info.nilaiAkhir;
                countLengkap++;
                if (info.status === "lulus") countLulus++;
            }
            if (r.tugas === null || r.tugas === undefined) countPerluKoreksi++;
        });

        let rataRata = countLengkap > 0 ? (totalNilai / countLengkap).toFixed(1) : "0.0";
        let pctLulus = countLengkap > 0 ? Math.round((countLulus / countLengkap) * 100) : 0;
        if (chapters.length) {
            const scores = mentorChapterAssessmentCache.map(row => row.score).filter(score => score !== null && score !== undefined && score !== "").map(Number);
            rataRata = scores.length ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1) : "0.0";
            const studentsPassed = allRecords.filter(student => {
                const values = chapters.map(ch => mentorChapterAssessmentCache.find(row => row.student_email === student.email && row.student_name === student.name && row.chapter_id === ch.id)?.score).filter(score => score !== null && score !== undefined && score !== "").map(Number);
                return values.length > 0 && values.reduce((sum, score) => sum + score, 0) / values.length >= 75;
            }).length;
            pctLulus = allRecords.length ? Math.round(studentsPassed / allRecords.length * 100) : 0;
            countPerluKoreksi = allRecords.filter(student => chapters.some(ch => !mentorChapterAssessmentCache.some(row => row.student_email === student.email && row.student_name === student.name && row.chapter_id === ch.id && row.score !== null && row.score !== undefined))).length;
            const statusFilterEl = document.getElementById("filterMentorStatusPenilaian");
            if (statusFilterEl) statusFilterEl.style.display = "none";
            document.querySelectorAll('button[onclick="openModalMentorTambahNilai()"]').forEach(button => { button.style.display = "none"; });
        } else {
            const statusFilterEl = document.getElementById("filterMentorStatusPenilaian");
            if (statusFilterEl) statusFilterEl.style.display = "";
            document.querySelectorAll('button[onclick="exportMentorPenilaianCSV()"], button[onclick="openModalMentorTambahNilai()"]').forEach(button => { button.style.display = ""; });
        }

        const statRataEl = document.getElementById("statMentorPenilaianRataRata");
        if (statRataEl) statRataEl.textContent = `${rataRata} / 100`;

        const statLulusEl = document.getElementById("statMentorPenilaianKelulusan");
        if (statLulusEl) statLulusEl.textContent = `${pctLulus}% Lulus`;

        const statKoreksiEl = document.getElementById("statMentorPenilaianPerluKoreksi");
        if (statKoreksiEl) statKoreksiEl.textContent = `${countPerluKoreksi} Belum Lengkap`;

        // Pagination
        const totalItems = records.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / mentorPenilaianPageSize));
        if (mentorPenilaianCurrentPage > totalPages) mentorPenilaianCurrentPage = totalPages;
        if (mentorPenilaianCurrentPage < 1) mentorPenilaianCurrentPage = 1;

        const startIdx = (mentorPenilaianCurrentPage - 1) * mentorPenilaianPageSize;
        const endIdx = Math.min(startIdx + mentorPenilaianPageSize, totalItems);
        const paged = records.slice(startIdx, endIdx);

        const infoEl = document.getElementById("paginationMentorPenilaianInfo");
        if (infoEl) {
            infoEl.textContent = totalItems === 0
                ? "Menampilkan 0 data nilai"
                : `Menampilkan ${startIdx + 1}-${endIdx} dari ${totalItems} peserta`;
        }

        const btnContainer = document.getElementById("paginationMentorPenilaianButtons");
        if (btnContainer) {
            btnContainer.innerHTML = "";
            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "btn-page-nav";
            prevBtn.innerHTML = "&lt;";
            prevBtn.disabled = mentorPenilaianCurrentPage <= 1;
            prevBtn.addEventListener("click", () => {
                if (mentorPenilaianCurrentPage > 1) {
                    mentorPenilaianCurrentPage--;
                    renderOBEStudentMatrix(cls);
                }
            });
            btnContainer.appendChild(prevBtn);

            for (let i = 1; i <= totalPages; i++) {
                const numBtn = document.createElement("button");
                numBtn.type = "button";
                numBtn.className = `btn-page-num ${i === mentorPenilaianCurrentPage ? "active" : ""}`;
                numBtn.textContent = i;
                numBtn.addEventListener("click", () => {
                    mentorPenilaianCurrentPage = i;
                    renderOBEStudentMatrix(cls);
                });
                btnContainer.appendChild(numBtn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn-page-nav";
            nextBtn.innerHTML = "&gt;";
            nextBtn.disabled = mentorPenilaianCurrentPage >= totalPages;
            nextBtn.addEventListener("click", () => {
                if (mentorPenilaianCurrentPage < totalPages) {
                    mentorPenilaianCurrentPage++;
                    renderOBEStudentMatrix(cls);
                }
            });
            btnContainer.appendChild(nextBtn);
        }

        if (totalItems === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center; padding:36px 16px; color:var(--text-muted); font-size:12.5px;">
                        ðŸ” Tidak ada data penilaian peserta yang cocok dengan filter atau pencarian.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = paged.map(item => {
            if (chapters.length) {
                const scores = chapters.map(ch => mentorChapterAssessmentCache.find(row => row.student_email === item.email && row.student_name === item.name && row.chapter_id === ch.id)?.score);
                const complete = scores.filter(score => score !== null && score !== undefined && score !== "");
                const average = complete.length ? (complete.reduce((sum, score) => sum + Number(score), 0) / complete.length).toFixed(1) : "-";
                return `<tr><td><strong>${escapeHtml(item.name)}</strong><br><small>${escapeHtml(item.email)}</small></td>${chapters.map(ch => {
                    const score = mentorChapterAssessmentCache.find(row => row.student_email === item.email && row.student_name === item.name && row.chapter_id === ch.id)?.score;
                    return `<td><input data-chapter-score data-chapter-id="${escapeHtml(ch.id)}" data-student-name="${escapeHtml(item.name)}" data-student-email="${escapeHtml(item.email)}" type="number" min="0" max="100" value="${score ?? ""}" placeholder="Belum" style="width:74px;padding:7px;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main);"></td>`;
                }).join("")}<td><strong>${average}</strong> <small>/100</small></td><td style="text-align:right;">Per bab</td></tr>`;
            }
            const info = hitungNilaiDanStatusMentor(item);
            const k1Display = item.kuis1 !== null && item.kuis1 !== undefined
                ? `<b style="color:var(--text-main); font-weight:800;">${item.kuis1}</b> <span style="font-size:10.5px; color:var(--text-muted);">/100</span>`
                : `<span style="color:var(--text-muted); font-style:italic;">Belum</span>`;
            const k2Display = item.kuis2 !== null && item.kuis2 !== undefined
                ? `<b style="color:var(--text-main); font-weight:800;">${item.kuis2}</b> <span style="font-size:10.5px; color:var(--text-muted);">/100</span>`
                : `<span style="color:var(--text-muted); font-style:italic;">Belum</span>`;
            const tgDisplay = item.tugas !== null && item.tugas !== undefined
                ? `<b style="color:#059669; font-weight:800;">${item.tugas}</b> <span style="font-size:10.5px; color:var(--text-muted);">/100</span>`
                : `<span style="background:rgba(245,158,11,0.12); color:#d97706; padding:3px 8px; border-radius:6px; font-size:10.5px; font-weight:800;">Belum Kumpul</span>`;
            const akhirDisplay = info.nilaiAkhir !== null
                ? `<span style="font-size:14px; font-weight:900; color:${info.nilaiAkhir >= 75 ? "#10b981" : "#ef4444"};">${info.nilaiAkhir}</span>`
                : `<span style="color:var(--text-muted);">-</span>`;

            return `
                <tr>
                    <td>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <img src="${escapeHtml(item.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80')}" alt="Avatar"
                                style="width:36px; height:36px; border-radius:50%; object-fit:cover; border:1px solid var(--border-color); flex-shrink:0;">
                            <div>
                                <div style="font-weight:800; color:var(--text-main); font-size:13px;">${escapeHtml(item.name)}</div>
                                <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(item.email)}</div>
                            </div>
                        </div>
                    </td>
                    <td>${k1Display}</td>
                    <td>${k2Display}</td>
                    <td>${tgDisplay}</td>
                    <td>${akhirDisplay}</td>
                    <td>
                        <span class="status-pill ${info.statusPill}" style="font-size:11px; padding:4px 10px;">${info.statusText}</span>
                    </td>
                    <td style="text-align:right;">
                        <div style="display:inline-flex; gap:6px;">
                            <button type="button" onclick="openModalMentorKoreksiNilai('${item.id}')" title="Koreksi nilai & feedback"
                                style="padding:5px 10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-page); color:var(--text-main); font-size:11.5px; font-weight:800; cursor:pointer;">
                                âœï¸ Koreksi
                            </button>
                            <button type="button" onclick="deleteMentorPenilaianPeserta('${item.id}')" title="Hapus catatan nilai"
                                style="padding:5px 9px; border-radius:8px; border:1px solid rgba(239,68,68,0.28); background:rgba(239,68,68,0.06); color:#ef4444; font-size:11.5px; font-weight:800; cursor:pointer;">
                                ðŸ—‘ï¸
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");
        if (chapters.length) bindMentorChapterAssessmentInputs(cls.id, chapters);
    }

    window.openModalMentorKoreksiNilai = function(studentId) {
        const records = getMentorPenilaianDB();
        const item = records.find(r => r.id === studentId);
        if (!item) return;

        const modal = document.getElementById("modalMentorKoreksiNilai");
        if (!modal) return;

        document.getElementById("inputMentorKoreksiStudentId").value = item.id;
        document.getElementById("mentorKoreksiStudentNameHeader").textContent = `âœï¸ Koreksi Nilai â€“ ${item.name}`;
        document.getElementById("textMentorKoreksiStudentName").textContent = item.name;
        document.getElementById("textMentorKoreksiStudentEmail").textContent = item.email;
        const avatarEl = document.getElementById("imgMentorKoreksiStudentAvatar");
        if (avatarEl) {
            avatarEl.src = item.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80";
        }
        document.getElementById("inputMentorKoreksiKuis1").value = item.kuis1 !== null && item.kuis1 !== undefined ? item.kuis1 : "";
        document.getElementById("inputMentorKoreksiKuis2").value = item.kuis2 !== null && item.kuis2 !== undefined ? item.kuis2 : "";
        document.getElementById("inputMentorKoreksiTugas").value = item.tugas !== null && item.tugas !== undefined ? item.tugas : "";
        document.getElementById("inputMentorKoreksiFeedback").value = item.feedback || "";

        modal.style.display = "flex";
    };

    window.closeModalMentorKoreksiNilai = function() {
        const modal = document.getElementById("modalMentorKoreksiNilai");
        if (modal) modal.style.display = "none";
    };

    window.submitMentorKoreksiNilai = function() {
        const studentId = document.getElementById("inputMentorKoreksiStudentId").value;
        const valK1 = document.getElementById("inputMentorKoreksiKuis1").value.trim();
        const valK2 = document.getElementById("inputMentorKoreksiKuis2").value.trim();
        const valTg = document.getElementById("inputMentorKoreksiTugas").value.trim();
        const valFb = document.getElementById("inputMentorKoreksiFeedback").value.trim();

        const records = getMentorPenilaianDB();
        const idx = records.findIndex(r => r.id === studentId);
        if (idx === -1) return;

        records[idx].kuis1 = valK1 !== "" ? Math.min(100, Math.max(0, Number(valK1))) : null;
        records[idx].kuis2 = valK2 !== "" ? Math.min(100, Math.max(0, Number(valK2))) : null;
        records[idx].tugas = valTg !== "" ? Math.min(100, Math.max(0, Number(valTg))) : null;
        records[idx].feedback = valFb;

        saveMentorPenilaianDB(records);
        closeModalMentorKoreksiNilai();
        renderOBEStudentMatrix(selectedClass);
        showMentorToast("Nilai Berhasil Disimpan!", `Data evaluasi untuk ${records[idx].name} telah diperbarui.`, "success");
    };

    window.openModalMentorTambahNilai = function() {
        const modal = document.getElementById("modalMentorTambahNilai");
        if (!modal) return;
        document.getElementById("inputMentorTambahNilaiNama").value = "";
        document.getElementById("inputMentorTambahNilaiEmail").value = "";
        document.getElementById("inputMentorTambahNilaiKuis1").value = "";
        document.getElementById("inputMentorTambahNilaiKuis2").value = "";
        document.getElementById("inputMentorTambahNilaiTugas").value = "";
        document.getElementById("inputMentorTambahNilaiFeedback").value = "";
        modal.style.display = "flex";
    };

    window.closeModalMentorTambahNilai = function() {
        const modal = document.getElementById("modalMentorTambahNilai");
        if (modal) modal.style.display = "none";
    };

    window.submitMentorTambahNilai = function() {
        const nama = (document.getElementById("inputMentorTambahNilaiNama").value || "").trim();
        const email = (document.getElementById("inputMentorTambahNilaiEmail").value || "").trim();
        const valK1 = document.getElementById("inputMentorTambahNilaiKuis1").value.trim();
        const valK2 = document.getElementById("inputMentorTambahNilaiKuis2").value.trim();
        const valTg = document.getElementById("inputMentorTambahNilaiTugas").value.trim();
        const valFb = document.getElementById("inputMentorTambahNilaiFeedback").value.trim();

        if (!nama || !email) {
            showMentorToast("Data Belum Lengkap", "Nama lengkap dan email peserta wajib diisi!", "warning");
            return;
        }

        const records = getMentorPenilaianDB();
        records.unshift({
            id: "pn_" + Date.now(),
            name: nama,
            email: email,
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
            kuis1: valK1 !== "" ? Math.min(100, Math.max(0, Number(valK1))) : null,
            kuis2: valK2 !== "" ? Math.min(100, Math.max(0, Number(valK2))) : null,
            tugas: valTg !== "" ? Math.min(100, Math.max(0, Number(valTg))) : null,
            feedback: valFb
        });

        saveMentorPenilaianDB(records);
        closeModalMentorTambahNilai();
        renderOBEStudentMatrix(selectedClass);
        showMentorToast("Peserta Ditambahkan!", `Data nilai untuk ${nama} berhasil disimpan ke rekap kelas.`, "success");
    };

    window.deleteMentorPenilaianPeserta = function(studentId) {
        const records = getMentorPenilaianDB();
        const target = records.find(r => r.id === studentId);
        confirmMentorAction({
            title: "Hapus Catatan Nilai?",
            message: `Apakah Anda yakin ingin menghapus catatan nilai "${target ? target.name : "peserta ini"}" dari rekap kelas?`,
            confirmText: "Ya, Hapus",
            type: "danger",
            onConfirm: () => {
                const updated = getMentorPenilaianDB().filter(r => r.id !== studentId);
                saveMentorPenilaianDB(updated);
                renderOBEStudentMatrix(selectedClass);
                showMentorToast("Nilai Dihapus", "Catatan nilai peserta telah dihapus dari rekap kelas.", "warning");
            }
        });
    };

    window.exportMentorPenilaianCSV = function() {
        const records = getMentorPenilaianDB();
        if (!records || records.length === 0) {
            showMentorToast("Data Kosong", "Belum ada catatan nilai untuk diexport.", "warning");
            return;
        }
        const headers = [
            "ID Siswa",
            "Nama Peserta",
            "Email",
            "Nilai Kuis 1",
            "Nilai Kuis 2",
            "Nilai Tugas Praktik",
            "Nilai Akhir",
            "Status Kelulusan",
            "Catatan Feedback Mentor"
        ];
        const csvRows = [headers.join(",")];
        records.forEach(r => {
            const info = hitungNilaiDanStatusMentor(r);
            const cleanStr = (val) => String(val !== null && val !== undefined ? val : "").replace(/"/g, '""').replace(/[\r\n]+/g, " ");
            csvRows.push([
                `"${cleanStr(r.id)}"`,
                `"${cleanStr(r.name)}"`,
                `"${cleanStr(r.email)}"`,
                `"${cleanStr(r.kuis1 !== null ? r.kuis1 : "-")}"`,
                `"${cleanStr(r.kuis2 !== null ? r.kuis2 : "-")}"`,
                `"${cleanStr(r.tugas !== null ? r.tugas : "-")}"`,
                `"${cleanStr(info.nilaiAkhir !== null ? info.nilaiAkhir : "-")}"`,
                `"${cleanStr(info.statusText.replace(/[ðŸŸ¢ðŸ”´ðŸŸ¡]/g, "").trim())}"`,
                `"${cleanStr(r.feedback || "-")}"`
            ].join(","));
        });
        const csvContent = "\uFEFF" + csvRows.join("\r\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `Rekap_Nilai_Kelas_${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showMentorToast("Unduh Berhasil!", `File CSV rekap nilai ${records.length} peserta siap dibuka di Excel.`, "success");
    };

    // ================= EXPORT EXCEL (.XLSX) & CETAK RAPOR PDF (DOKUMEN MD POIN 8) =================
    window.exportMentorPenilaianExcel = function() {
        const records = getMentorPenilaianDB();
        if (!records || records.length === 0) {
            showMentorToast("Data Kosong", "Belum ada catatan nilai untuk diexport ke Excel.", "warning");
            return;
        }

        // Buat file spreadsheet XML Excel format yang langsung dikenali Microsoft Excel (.xlsx / .xls)
        let excelXml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#2563EB" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="Default">
   <Alignment ss:Vertical="Center"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Rekap_Nilai">
  <Table>
   <Row ss:StyleID="Header">
    <Cell><Data ss:Type="String">ID Siswa</Data></Cell>
    <Cell><Data ss:Type="String">Nama Mahasiswa</Data></Cell>
    <Cell><Data ss:Type="String">Email</Data></Cell>
    <Cell><Data ss:Type="String">Kuis 1 (30%)</Data></Cell>
    <Cell><Data ss:Type="String">Kuis 2 (30%)</Data></Cell>
    <Cell><Data ss:Type="String">Tugas Praktik (40%)</Data></Cell>
    <Cell><Data ss:Type="String">Nilai Akhir</Data></Cell>
    <Cell><Data ss:Type="String">Status Kelulusan</Data></Cell>
    <Cell><Data ss:Type="String">Catatan Feedback Mentor</Data></Cell>
   </Row>`;

        records.forEach(r => {
            const info = hitungNilaiDanStatusMentor(r);
            excelXml += `
   <Row ss:StyleID="Default">
    <Cell><Data ss:Type="String">${escapeHtml(r.id || "")}</Data></Cell>
    <Cell><Data ss:Type="String">${escapeHtml(r.name || "")}</Data></Cell>
    <Cell><Data ss:Type="String">${escapeHtml(r.email || "")}</Data></Cell>
    <Cell><Data ss:Type="${r.kuis1 !== null ? "Number" : "String"}">${r.kuis1 !== null ? r.kuis1 : "-"}</Data></Cell>
    <Cell><Data ss:Type="${r.kuis2 !== null ? "Number" : "String"}">${r.kuis2 !== null ? r.kuis2 : "-"}</Data></Cell>
    <Cell><Data ss:Type="${r.tugas !== null ? "Number" : "String"}">${r.tugas !== null ? r.tugas : "-"}</Data></Cell>
    <Cell><Data ss:Type="${info.nilaiAkhir !== null ? "Number" : "String"}">${info.nilaiAkhir !== null ? info.nilaiAkhir : "-"}</Data></Cell>
    <Cell><Data ss:Type="String">${escapeHtml(info.statusText.replace(/[ðŸŸ¢ðŸ”´ðŸŸ¡]/g, "").trim())}</Data></Cell>
    <Cell><Data ss:Type="String">${escapeHtml(r.feedback || "-")}</Data></Cell>
   </Row>`;
        });

        excelXml += `
  </Table>
 </Worksheet>
</Workbook>`;

        const blob = new Blob([excelXml], { type: "application/vnd.ms-excel" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Rekap_Nilai_HHI_${(selectedClass?.name || "Kelas").replace(/[^a-zA-Z0-9]/g, "_")}_${new Date().toISOString().split("T")[0]}.xls`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showMentorToast("Export Excel Sukses!", "Berkas spreadsheet rekap nilai siap dibuka di Microsoft Excel.", "success");
    };

    window.printMentorRaporPDF = function() {
        const records = getMentorPenilaianDB();
        if (!records || records.length === 0) {
            showMentorToast("Data Kosong", "Belum ada catatan nilai untuk dicetak.", "warning");
            return;
        }

        const printWin = window.open("", "_blank");
        if (!printWin) {
            showMentorToast("Pop-up Terblokir", "Harap izinkan pop-up browser untuk mencetak rapor PDF.", "warning");
            return;
        }

        const className = selectedClass?.name || "Kelas Bimbingan Mentor";
        const classCode = selectedClass?.code || "KLS-HHI";
        const mentorName = currentMentor?.name || "Mentor";

        printWin.document.write(`
<!DOCTYPE html>
<html>
<head>
    <title>Rapor Nilai OBE - ${className}</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 40px; color: #1e293b; }
        .header { border-bottom: 3px double #2563eb; padding-bottom: 14px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
        .title { font-size: 22px; font-weight: 900; color: #1e3a8a; }
        .meta { font-size: 13px; color: #64748b; margin-top: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 12px; }
        th { background: #f1f5f9; padding: 10px 12px; border: 1px solid #cbd5e1; text-align: left; font-weight: 800; }
        td { padding: 9px 12px; border: 1px solid #e2e8f0; }
        tr:nth-child(even) { background: #f8fafc; }
        .lulus { color: #15803d; font-weight: bold; }
        .remedial { color: #b91c1c; font-weight: bold; }
        .belum { color: #b45309; font-weight: bold; }
        .footer { margin-top: 40px; display: flex; justify-content: flex-end; text-align: center; }
        .signature { width: 220px; border-top: 1px solid #000; padding-top: 6px; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <div class="title">HILAL HILMAWAN INSTITUTE</div>
            <div class="meta">Laporan Rekapitulasi Nilai & Evaluasi Capaian Pembelajaran</div>
            <div class="meta" style="font-weight: bold; color: #2563eb;">Kelas: ${className} (${classCode})</div>
        </div>
        <div style="text-align: right; font-size: 11px; color: #64748b;">
            Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br>
            Mentor Pengampu: ${mentorName}
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>Nama Peserta</th>
                <th>Email</th>
                <th>Kuis 1 (30%)</th>
                <th>Kuis 2 (30%)</th>
                <th>Tugas (40%)</th>
                <th>Nilai Akhir</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            ${records.map((r, i) => {
                const info = hitungNilaiDanStatusMentor(r);
                const statusCls = info.status === "lulus" ? "lulus" : (info.status === "tidak_lulus" ? "remedial" : "belum");
                return `
                <tr>
                    <td>${i + 1}</td>
                    <td><strong>${escapeHtml(r.name || "")}</strong></td>
                    <td>${escapeHtml(r.email || "")}</td>
                    <td>${r.kuis1 !== null ? r.kuis1 : "-"}</td>
                    <td>${r.kuis2 !== null ? r.kuis2 : "-"}</td>
                    <td>${r.tugas !== null ? r.tugas : "-"}</td>
                    <td><strong>${info.nilaiAkhir !== null ? info.nilaiAkhir : "-"}</strong></td>
                    <td class="${statusCls}">${escapeHtml(info.statusText.replace(/[ðŸŸ¢ðŸ”´ðŸŸ¡]/g, "").trim())}</td>
                </tr>`;
            }).join("")}
        </tbody>
    </table>

    <div class="footer">
        <div>
            <div style="margin-bottom: 50px; font-size: 12px;">Mengetahui,<br>Mentor Pengampu Kelas</div>
            <div class="signature"><strong>${mentorName}</strong><br>NIP/ID: MTR-HHI-2026</div>
        </div>
    </div>

    <script>
        window.onload = function() {
            setTimeout(function() { window.print(); }, 400);
        };
    </script>
</body>
</html>
        `);
        printWin.document.close();
    };

    // ================= SHORTCUT CAROUSEL DASHBOARD MENTOR (DOKUMEN MD POIN 2) =================
    window.shortcutMentorKelasDanSiswa = function() {
        const container = document.getElementById("containerMentorClassesList");
        if (container) {
            container.scrollIntoView({ behavior: "smooth", block: "start" });
            container.style.transition = "all 0.3s ease";
            container.style.boxShadow = "0 0 0 3px rgba(37,99,235,0.4)";
            setTimeout(() => { container.style.boxShadow = ""; }, 1400);
        }
        showMentorToast("Daftar Kelas Bimbingan", "Menampilkan seluruh kelas yang diampu beserta mahasiswa terdaftar.", "info");
    };

    let activeAntreanKategori = "tugas";
    window.shortcutMentorAntreanKoreksi = function() {
        const modal = document.getElementById("modalMentorAntreanKoreksi");
        if (modal) {
            modal.style.display = "flex";
            filterAntreanKoreksiKategori("tugas");
        }
    };

    window.closeModalMentorAntreanKoreksi = function() {
        const modal = document.getElementById("modalMentorAntreanKoreksi");
        if (modal) modal.style.display = "none";
    };

    window.filterAntreanKoreksiKategori = function(kategori) {
        activeAntreanKategori = kategori;
        const tabTugas = document.getElementById("tabAntreanKategoriTugas");
        const tabCheckpoint = document.getElementById("tabAntreanKategoriCheckpoint");
        const tabKuis = document.getElementById("tabAntreanKategoriKuis");
        const container = document.getElementById("containerListAntreanKoreksi");
        if (!container) return;

        [tabTugas, tabCheckpoint, tabKuis].forEach(t => t?.classList.remove("active"));
        if (kategori === "tugas") tabTugas?.classList.add("active");
        if (kategori === "checkpoint") tabCheckpoint?.classList.add("active");
        if (kategori === "kuis") tabKuis?.classList.add("active");

        const records = getMentorPenilaianDB();
        const unGradedTugas = records.filter(r => r.tugas === null || r.tugas === undefined || r.tugasSubmitted);

        const countTugasEl = document.getElementById("countAntreanTugas");
        if (countTugasEl) countTugasEl.textContent = unGradedTugas.length;

        if (kategori === "tugas") {
            if (unGradedTugas.length === 0) {
                container.innerHTML = `
                    <div style="text-align:center; padding:32px 16px; color:var(--text-muted);">
                        <span style="font-size:28px; display:block; margin-bottom:6px;">ðŸŽ‰</span>
                        <b>Semua tugas mandiri telah selesai dinilai!</b>
                        <p style="font-size:11.5px; margin:4px 0 0;">Tidak ada antrean tugas praktik yang tertunda saat ini.</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = unGradedTugas.map(item => `
                <div style="background:var(--bg-page); border:1px solid var(--border-color); border-radius:16px; padding:16px; display:flex; flex-direction:column; gap:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <img src="${item.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80'}" style="width:38px; height:38px; border-radius:50%; object-fit:cover;">
                            <div>
                                <strong style="font-size:13.5px; color:var(--text-main); display:block;">${escapeHtml(item.name)}</strong>
                                <span style="font-size:11px; color:var(--text-muted);">${escapeHtml(item.email)}</span>
                            </div>
                        </div>
                        <span style="font-size:10px; font-weight:800; padding:3px 10px; border-radius:8px; background:rgba(245,158,11,0.15); color:#f59e0b;">
                            â³ Menunggu Penilaian
                        </span>
                    </div>

                    <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:12px; font-size:12px;">
                        <div style="font-weight:800; color:var(--text-main); margin-bottom:4px;">
                            ðŸŽ“ Tugas Praktik: ${escapeHtml(item.tugasTitle || "Analisis Advokasi Regulasi Daerah")}
                        </div>
                        <div style="font-size:11px; color:var(--text-muted); line-height:1.4;">
                            Status pengumpulan: Berkas video mandiri 9:16 tersimpan di Cloudinary CDN.
                        </div>
                        ${item.tugasVideoUrl ? `
                        <div style="margin-top:8px;">
                            <a href="${item.tugasVideoUrl}" target="_blank" style="font-size:11px; color:var(--primary); font-weight:bold; text-decoration:none;">
                                ðŸŽ¬ Tonton Video Tugas Siswa â†—
                            </a>
                        </div>` : ''}
                    </div>

                    <!-- Input Nilai & Feedback Langsung -->
                    <div style="display:flex; gap:10px; align-items:flex-end;">
                        <div style="width:110px;">
                            <label style="font-size:10px; font-weight:800; color:var(--text-muted); text-transform:uppercase; display:block; margin-bottom:4px;">NILAI (0-100)</label>
                            <input type="number" min="0" max="100" id="quickGradeScore_${item.id}" placeholder="85" value="${item.tugas || 85}"
                                style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid var(--border-color); background:var(--input-bg); color:var(--text-main); font-size:13px; font-weight:800; outline:none;">
                        </div>
                        <div style="flex:1;">
                            <label style="font-size:10px; font-weight:800; color:var(--text-muted); text-transform:uppercase; display:block; margin-bottom:4px;">CATATAN FEEDBACK MENTOR</label>
                            <input type="text" id="quickGradeFeedback_${item.id}" placeholder="Beri catatan evaluasi untuk siswa..." value="${escapeHtml(item.feedback || 'Analisis cukup mendalam dan memenuhi standar kompetensi.')}"
                                style="width:100%; padding:8px 12px; border-radius:8px; border:1px solid var(--border-color); background:var(--input-bg); color:var(--text-main); font-size:12px; outline:none;">
                        </div>
                        <button type="button" onclick="submitKoreksiCepat('${item.id}')"
                            style="padding:9px 16px; border-radius:8px; border:none; background:var(--primary); color:#ffffff; font-size:12px; font-weight:800; cursor:pointer; white-space:nowrap;">
                            Simpan Nilai âœ“
                        </button>
                    </div>
                </div>
            `).join("");
        } else if (kategori === "checkpoint") {
            container.innerHTML = `
                <div style="background:var(--bg-page); border:1px solid var(--border-color); border-radius:16px; padding:16px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                        <strong style="font-size:13px; color:var(--text-main);">Checkpoint Bab 1: Tata Kelola Negara</strong>
                        <span style="font-size:10px; font-weight:bold; color:#10b981; background:rgba(16,185,129,0.1); padding:2px 8px; border-radius:6px;">1 Esai Menunggu</span>
                    </div>
                    <p style="font-size:11.5px; color:var(--text-muted); margin-bottom:12px;">Jawaban refleksi esai mahasiswa telah diperiksa 80% dan tersinkronisasi otomatis dengan rubrik evaluasi.</p>
                    <button type="button" onclick="showMentorToast('Checkpoint Terkoreksi', 'Seluruh refleksi checkpoint telah tersinkron dengan rubrik.', 'success')"
                        style="padding:8px 14px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-main); font-size:11.5px; font-weight:bold; cursor:pointer;">
                        Buka Detail Rubrik Jawaban
                    </button>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div style="text-align:center; padding:32px 16px; color:var(--text-muted);">
                    <span style="font-size:28px; display:block; margin-bottom:6px;">ðŸ¤–</span>
                    <b>Kuis Pilihan Ganda Dinilai Otomatis oleh Sistem</b>
                    <p style="font-size:11.5px; margin:4px 0 0;">Nilai langsung tercatat otomatis ke lembar rekap sesaat setelah siswa menyelesaikan kuis.</p>
                </div>
            `;
        }
    };

    window.submitKoreksiCepat = function(studentId) {
        const scoreInput = document.getElementById(`quickGradeScore_${studentId}`);
        const feedbackInput = document.getElementById(`quickGradeFeedback_${studentId}`);
        if (!scoreInput) return;

        const score = parseFloat(scoreInput.value);
        if (isNaN(score) || score < 0 || score > 100) {
            showMentorToast("Nilai Tidak Valid", "Nilai harus berada di rentang 0 - 100.", "warning");
            return;
        }

        const feedback = (feedbackInput?.value || "").trim();
        const records = getMentorPenilaianDB();
        const target = records.find(r => r.id === studentId);
        if (target) {
            target.tugas = score;
            target.feedback = feedback || "Telah dikoreksi dan dinilai oleh mentor.";
            delete target.tugasSubmitted;
            saveMentorPenilaianDB(records);

            showMentorToast("Nilai Berhasil Disimpan!", `Nilai ${score} untuk ${target.name} telah dicatat.`, "success");
            filterAntreanKoreksiKategori(activeAntreanKategori);
            renderOBEStudentMatrix(selectedClass);
            renderMentorClasses();
        }
    };

    window.shortcutMentorAnalisisPemahaman = function() {
        const modal = document.getElementById("modalMentorAnalitikPemahaman");
        if (modal) modal.style.display = "flex";
    };

    window.closeModalMentorAnalitikPemahaman = function() {
        const modal = document.getElementById("modalMentorAnalitikPemahaman");
        if (modal) modal.style.display = "none";
    };

    window.shortcutMentorKelasFavorit = function() {
        const dbData = getKurikulumData();
        const classes = dbData.classes || [];
        if (classes.length > 0) {
            const sorted = [...classes].sort((a, b) => parseFloat(b.rating || 0) - parseFloat(a.rating || 0));
            const topFav = sorted[0];
            openDetailClass(topFav.id);
            showMentorToast("Kelas Terfavorit", `Membuka detail kelas "${topFav.name}" (${topFav.rating || '4.9'} â­).`, "info");
        }
    };

    // Helper Audit Logger Lintas Role (Poin 8 Dokumen MD)
    function logMentorActivity(action) {
        try {
            const currentName = currentMentor?.name || "Mentor";
            const logsKey = "hhi_user_activity_logs";
            let logs = [];
            const raw = localStorage.getItem(logsKey);
            if (raw) logs = JSON.parse(raw);
            logs.unshift({
                id: "act_" + Date.now(),
                user: currentName,
                role: "Mentor",
                action: action,
                time: "Baru saja",
                timestamp: new Date().toISOString()
            });
            localStorage.setItem(logsKey, JSON.stringify(logs.slice(0, 50)));
        } catch (e) {
            console.warn("Log activity error:", e);
        }
    }

    const inputSearchMentorPenilaian = document.getElementById("inputSearchMentorPenilaian");
    if (inputSearchMentorPenilaian) {
        inputSearchMentorPenilaian.addEventListener("input", (e) => {
            mentorPenilaianCurrentPage = 1;
            mentorPenilaianSearchQuery = e.target.value;
            renderOBEStudentMatrix(selectedClass);
        });
    }

    const filterMentorStatusPenilaian = document.getElementById("filterMentorStatusPenilaian");
    if (filterMentorStatusPenilaian) {
        filterMentorStatusPenilaian.addEventListener("change", (e) => {
            mentorPenilaianCurrentPage = 1;
            mentorPenilaianStatusFilter = e.target.value;
            renderOBEStudentMatrix(selectedClass);
        });
    }

    // ================= 6. BUAT & EDIT KELAS FORMAT ADMIN (ANGKATAN MANUAL) =================
    const DEFAULT_MENTOR_CLASS_THUMB = "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&q=80";
    const presetMentorClassThumbnails = [
        { name: "Tata Negara", url: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80" },
        { name: "Galaksi Visi", url: DEFAULT_MENTOR_CLASS_THUMB },
        { name: "Parlemen & Hukum", url: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=600&q=80" },
        { name: "Kepemimpinan", url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=80" },
        { name: "Kebijakan Publik", url: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&q=80" },
        { name: "Komunikasi Politik", url: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&q=80" },
        { name: "Ekonomi Daerah", url: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=600&q=80" },
        { name: "Gedung Konstitusi", url: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=600&q=80" }
    ];

    const CATEGORY_STORAGE_KEY = "hhi_master_categories_v1";
    let availableMentorCategories = (() => {
        try {
            const saved = JSON.parse(localStorage.getItem(CATEGORY_STORAGE_KEY));
            if (Array.isArray(saved) && saved.length > 0) return saved;
        } catch (e) {}
        return ["Politik & Hukum", "Sosial", "Kepemimpinan", "Ekonomi Publik"];
    })();

    let selectedCreateCategories = ["Politik & Hukum"];
    let selectedEditCategories = ["Politik & Hukum"];
    let currentMentorThumbnailPickerTarget = "create";

    function saveMentorMasterCategories() {
        localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(availableMentorCategories));
    }

    function renderMentorCategoryChips(mode) {
        const containerId = mode === "create" ? "createMentorClassCategoryChips" : "editMentorClassCategoryChips";
        const container = document.getElementById(containerId);
        if (!container) return;

        const selectedList = mode === "create" ? selectedCreateCategories : selectedEditCategories;
        container.innerHTML = "";

        availableMentorCategories.forEach(cat => {
            const isSelected = selectedList.includes(cat);
            const chip = document.createElement("div");
            chip.className = `category-tag-chip ${isSelected ? "active" : ""}`;
            chip.innerHTML = `
                <span>${escapeHtml(cat)}</span>
                <button type="button" class="btn-remove-tag" title="Hapus kategori">&times;</button>
            `;

            chip.addEventListener("click", (e) => {
                if (e.target.closest(".btn-remove-tag")) {
                    e.stopPropagation();
                    deleteMentorCategoryMaster(cat, mode);
                    return;
                }
                const idx = selectedList.indexOf(cat);
                if (idx >= 0) {
                    if (selectedList.length > 1) {
                        selectedList.splice(idx, 1);
                    } else {
                        showMentorToast("Info Kategori", "Pilih minimal 1 kategori kelas.", "info");
                        return;
                    }
                } else {
                    selectedList.push(cat);
                }
                renderMentorCategoryChips(mode);
            });

            container.appendChild(chip);
        });
    }

    function deleteMentorCategoryMaster(catName, mode) {
        if (availableMentorCategories.length <= 1) {
            showMentorToast("Peringatan", "Minimal harus ada 1 kategori tersedia.", "warning");
            return;
        }
        availableMentorCategories = availableMentorCategories.filter(c => c !== catName);
        saveMentorMasterCategories();

        selectedCreateCategories = selectedCreateCategories.filter(c => c !== catName);
        if (selectedCreateCategories.length === 0) selectedCreateCategories = [availableMentorCategories[0]];

        selectedEditCategories = selectedEditCategories.filter(c => c !== catName);
        if (selectedEditCategories.length === 0) selectedEditCategories = [availableMentorCategories[0]];

        renderMentorCategoryChips(mode);
        showMentorToast("Kategori Dihapus", `Kategori "${catName}" telah dihapus.`, "info");
    }

    window.promptTambahMentorKategori = function(mode) {
        const containerId = mode === "create" ? "createMentorClassCategoryChips" : "editMentorClassCategoryChips";
        const container = document.getElementById(containerId);
        if (!container) return;

        const existingInputBox = container.parentElement.querySelector(".inline-quick-add-cat");
        if (existingInputBox) {
            existingInputBox.querySelector("input")?.focus();
            return;
        }

        const box = document.createElement("div");
        box.className = "inline-quick-add-cat";
        box.style.cssText = "display:flex; gap:6px; margin-top:8px; align-items:center;";
        box.innerHTML = `
            <input type="text" class="mentor-form-control quick-cat-input" placeholder="Nama kategori baru..." style="padding:6px 10px; font-size:12px;">
            <button type="button" class="btn-save-quick-cat" style="padding:7px 12px; border-radius:9px; border:none; background:var(--primary); color:#fff; font-weight:800; font-size:11.5px; cursor:pointer;">Simpan</button>
            <button type="button" class="btn-cancel-quick-cat" style="padding:7px 10px; border-radius:9px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-muted); font-weight:800; font-size:11.5px; cursor:pointer;">âœ•</button>
        `;
        container.parentElement.appendChild(box);
        const inputEl = box.querySelector(".quick-cat-input");
        inputEl.focus();

        const commitAdd = () => {
            const val = (inputEl.value || "").trim();
            if (!val) {
                box.remove();
                return;
            }
            if (!availableMentorCategories.includes(val)) {
                availableMentorCategories.push(val);
                saveMentorMasterCategories();
            }
            const targetList = mode === "create" ? selectedCreateCategories : selectedEditCategories;
            if (!targetList.includes(val)) targetList.push(val);
            box.remove();
            renderMentorCategoryChips(mode);
            showMentorToast("Kategori Ditambahkan", `Kategori "${val}" berhasil dipilih.`, "success");
        };

        box.querySelector(".btn-save-quick-cat").addEventListener("click", commitAdd);
        box.querySelector(".btn-cancel-quick-cat").addEventListener("click", () => box.remove());
        inputEl.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { e.preventDefault(); commitAdd(); }
            if (e.key === "Escape") box.remove();
        });
    };

    window.promptTambahMentorDropdownManual = function(selectId) {
        const selectEl = document.getElementById(selectId);
        if (!selectEl) return;
        const parent = selectEl.parentElement;
        const existingBox = parent.querySelector(".inline-quick-add-mentor");
        if (existingBox) {
            existingBox.querySelector("input")?.focus();
            return;
        }

        const box = document.createElement("div");
        box.className = "inline-quick-add-mentor";
        box.style.cssText = "display:flex; gap:6px; margin-top:8px; align-items:center;";
        box.innerHTML = `
            <input type="text" class="mentor-form-control quick-mentor-input" placeholder="Nama lengkap mentor & gelar..." style="padding:6px 10px; font-size:12px;">
            <button type="button" class="btn-save-quick-mentor" style="padding:7px 12px; border-radius:9px; border:none; background:var(--primary); color:#fff; font-weight:800; font-size:11.5px; cursor:pointer;">Pilih</button>
            <button type="button" class="btn-cancel-quick-mentor" style="padding:7px 10px; border-radius:9px; border:1px solid var(--border-color); background:var(--bg-card); color:var(--text-muted); font-weight:800; font-size:11.5px; cursor:pointer;">âœ•</button>
        `;
        parent.appendChild(box);
        const inputEl = box.querySelector(".quick-mentor-input");
        inputEl.focus();

        const commitMentor = () => {
            const val = (inputEl.value || "").trim();
            if (!val) {
                box.remove();
                return;
            }
            const exists = Array.from(selectEl.options).some(opt => opt.value === val);
            if (!exists) {
                const newOpt = document.createElement("option");
                newOpt.value = val;
                newOpt.textContent = `ðŸ‘¤ ${val}`;
                selectEl.appendChild(newOpt);
            }
            selectEl.value = val;
            box.remove();
            showMentorToast("Mentor Ditambahkan", `Mentor "${val}" berhasil dipilih.`, "success");
        };

        box.querySelector(".btn-save-quick-mentor").addEventListener("click", commitMentor);
        box.querySelector(".btn-cancel-quick-mentor").addEventListener("click", () => box.remove());
        inputEl.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { e.preventDefault(); commitMentor(); }
            if (e.key === "Escape") box.remove();
        });
    };

    window.generateRandomMentorClassCode = function(inputId) {
        const inputEl = document.getElementById(inputId);
        if (!inputEl) return;
        const rnd = Math.floor(1000 + Math.random() * 9000);
        inputEl.value = `KLS-${rnd}`;
    };

    function ensureMentorSelectOption(selectEl, mentorName) {
        if (!selectEl || !mentorName) return;
        Array.from(selectEl.options).forEach(opt => { if (opt.value && opt.value !== mentorName) opt.remove(); });
        const exists = Array.from(selectEl.options).some(opt => opt.value === mentorName);
        if (!exists) {
            const opt = document.createElement("option");
            opt.value = mentorName;
            opt.textContent = `ðŸ‘¤ ${mentorName}`;
            selectEl.prepend(opt);
        }
        selectEl.value = mentorName;
    }

    function applyMentorThumbnailSelection(url) {
        if (!url) return;
        if (currentMentorThumbnailPickerTarget === "create") {
            const img = document.getElementById("createMentorClassThumbPreview");
            const hidden = document.getElementById("inputMentorBuatKelasThumbUrl");
            if (img) img.src = url;
            if (hidden) hidden.value = url;
        } else {
            const img = document.getElementById("editMentorClassThumbPreview");
            const hidden = document.getElementById("inputMentorEditKelasThumbUrl");
            if (img) img.src = url;
            if (hidden) hidden.value = url;
        }
        closeMentorThumbnailPickerModal();
        showMentorToast("Sampul Diperbarui", "Gambar sampul kelas berhasil diterapkan!", "success");
    }

    window.openMentorThumbnailPickerModal = function(mode) {
        currentMentorThumbnailPickerTarget = mode || "create";
        const modal = document.getElementById("modalMentorThumbnailPicker");
        const grid = document.getElementById("presetMentorThumbGrid");
        const customUrlInput = document.getElementById("inputCustomMentorThumbUrl");
        if (customUrlInput) customUrlInput.value = "";

        if (grid) {
            grid.innerHTML = "";
            presetMentorClassThumbnails.forEach(item => {
                const card = document.createElement("div");
                card.className = "preset-thumb-card";
                card.innerHTML = `
                    <img src="${item.url}" alt="${escapeHtml(item.name)}">
                    <div class="preset-thumb-label">${escapeHtml(item.name)}</div>
                `;
                card.addEventListener("click", () => applyMentorThumbnailSelection(item.url));
                grid.appendChild(card);
            });
        }
        if (modal) modal.style.display = "flex";
    };

    window.closeMentorThumbnailPickerModal = function() {
        const modal = document.getElementById("modalMentorThumbnailPicker");
        if (modal) modal.style.display = "none";
    };

    const inputUploadMentorThumbLocal = document.getElementById("inputUploadMentorThumbLocal");
    if (inputUploadMentorThumbLocal) {
        inputUploadMentorThumbLocal.addEventListener("change", (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (ev.target?.result) {
                    applyMentorThumbnailSelection(ev.target.result);
                }
            };
            reader.readAsDataURL(file);
        });
    }

    const btnApplyCustomMentorThumbUrl = document.getElementById("btnApplyCustomMentorThumbUrl");
    if (btnApplyCustomMentorThumbUrl) {
        btnApplyCustomMentorThumbUrl.addEventListener("click", () => {
            const url = (document.getElementById("inputCustomMentorThumbUrl")?.value || "").trim();
            if (!url) {
                showMentorToast("Validasi URL", "Masukkan tautan URL gambar terlebih dahulu.", "warning");
                return;
            }
            applyMentorThumbnailSelection(url);
        });
    }

    const btnModalBuatKelas = document.getElementById("btnModalBuatKelas");
    const modalMentorBuatKelas = document.getElementById("modalMentorBuatKelas");
    const inputMentorBuatKelasName = document.getElementById("inputMentorBuatKelasName");
    const inputMentorBuatKelasDesc = document.getElementById("inputMentorBuatKelasDesc");
    const inputMentorBuatKelasCode = document.getElementById("inputMentorBuatKelasCode");
    const inputMentorBuatKelasAngkatan = document.getElementById("inputMentorBuatKelasAngkatan");
    const selectMentorBuatKelasPengampu = document.getElementById("selectMentorBuatKelasPengampu");
    const inputMentorBuatKelasBabCount = document.getElementById("inputMentorBuatKelasBabCount");
    const inputMentorBuatKelasMateriCount = document.getElementById("inputMentorBuatKelasMateriCount");
    const inputMentorBuatKelasThumbUrl = document.getElementById("inputMentorBuatKelasThumbUrl");
    const createMentorClassThumbPreview = document.getElementById("createMentorClassThumbPreview");
    const toggleMentorBuatKelasPublished = document.getElementById("toggleMentorBuatKelasPublished");
    const createMentorClassStatusLabel = document.getElementById("createMentorClassStatusLabel");
    const btnSubmitMentorBuatKelas = document.getElementById("btnSubmitMentorBuatKelas");

    if (toggleMentorBuatKelasPublished) {
        toggleMentorBuatKelasPublished.addEventListener("change", () => {
            if (!createMentorClassStatusLabel) return;
            const isPub = toggleMentorBuatKelasPublished.checked;
            createMentorClassStatusLabel.textContent = isPub ? "Published" : "Draft";
            createMentorClassStatusLabel.style.color = isPub ? "#10b981" : "#f59e0b";
        });
    }

    window.closeModalMentorBuatKelas = function() {
        if (modalMentorBuatKelas) modalMentorBuatKelas.style.display = "none";
    };

    window.openModalMentorBuatKelas = function() {
        syncCurrentMentorProfile();
        if (selectMentorBuatKelasPengampu) {
            ensureMentorSelectOption(selectMentorBuatKelasPengampu, currentMentor.name || "Mentor");
        }
        if (inputMentorBuatKelasName) inputMentorBuatKelasName.value = "";
        if (inputMentorBuatKelasDesc) inputMentorBuatKelasDesc.value = "";
        generateRandomMentorClassCode("inputMentorBuatKelasCode");
        if (inputMentorBuatKelasAngkatan) inputMentorBuatKelasAngkatan.value = "Angkatan 5";
        if (inputMentorBuatKelasBabCount) inputMentorBuatKelasBabCount.value = window.IS_ZERO_STATE ? "0 Bab" : "2 Bab";
        if (inputMentorBuatKelasMateriCount) inputMentorBuatKelasMateriCount.value = window.IS_ZERO_STATE ? "0 Materi" : "2 Materi";
        if (inputMentorBuatKelasThumbUrl) inputMentorBuatKelasThumbUrl.value = DEFAULT_MENTOR_CLASS_THUMB;
        if (createMentorClassThumbPreview) createMentorClassThumbPreview.src = DEFAULT_MENTOR_CLASS_THUMB;

        if (toggleMentorBuatKelasPublished) toggleMentorBuatKelasPublished.checked = true;
        if (createMentorClassStatusLabel) {
            createMentorClassStatusLabel.textContent = "Published";
            createMentorClassStatusLabel.style.color = "#10b981";
        }

        selectedCreateCategories = [availableMentorCategories[0] || "Politik & Hukum"];
        renderMentorCategoryChips("create");

        if (modalMentorBuatKelas) {
            modalMentorBuatKelas.style.display = "flex";
            modalMentorBuatKelas.style.zIndex = "10050";
        }
    };

    if (btnModalBuatKelas) {
        btnModalBuatKelas.addEventListener("click", window.openModalMentorBuatKelas);
    }

    if (btnSubmitMentorBuatKelas) {
        btnSubmitMentorBuatKelas.addEventListener("click", () => {
            const name = (inputMentorBuatKelasName ? inputMentorBuatKelasName.value : "").trim();
            if (!name) {
                showMentorToast("Validasi Formulir", "Nama kelas wajib diisi!", "warning");
                return;
            }
            const desc = (inputMentorBuatKelasDesc ? inputMentorBuatKelasDesc.value : "").trim();
            const code = (inputMentorBuatKelasCode ? inputMentorBuatKelasCode.value : "").trim() || ("KLS-" + Math.floor(1000 + Math.random() * 9000));
            const angkatan = (inputMentorBuatKelasAngkatan ? inputMentorBuatKelasAngkatan.value : "").trim() || "Angkatan 5";
            const mentorName = currentMentor.name || (selectMentorBuatKelasPengampu ? selectMentorBuatKelasPengampu.value : "") || "Mentor";
            const parsedBabCount = window.IS_ZERO_STATE ? 0 : (parseInt((inputMentorBuatKelasBabCount?.value || "2").replace(/[^\d]/g, ""), 10) || 1);
            const parsedMateriCount = window.IS_ZERO_STATE ? 0 : (parseInt((inputMentorBuatKelasMateriCount?.value || "2").replace(/[^\d]/g, ""), 10) || 1);
            const thumbUrl = (inputMentorBuatKelasThumbUrl ? inputMentorBuatKelasThumbUrl.value : "").trim() || DEFAULT_MENTOR_CLASS_THUMB;
            const isPub = toggleMentorBuatKelasPublished ? toggleMentorBuatKelasPublished.checked : true;
            const status = isPub ? "Published" : "Draft";
            const cats = selectedCreateCategories.length > 0 ? [...selectedCreateCategories] : ["Politik & Hukum"];

            db = getKurikulumData();
            if (!db.classes) db.classes = [];

            const newClass = {
                id: "cls_" + Date.now(),
                name: name,
                desc: desc || "Materi kurikulum pembelajaran komprehensif.",
                code: code,
                angkatan: angkatan,
                mentor: mentorName,
                mentorHandle: "@" + (currentMentor.username || "mentor"),
                mentorAvatar: currentMentor.avatar || "../logo_hilal_yellow.png",
                thumbnail: typeof CloudService !== "undefined" ? CloudService.optimizeCloudinaryUrl(thumbUrl, "image") : thumbUrl,
                categories: cats,
                category: cats[0],
                studentsCount: 0,
                rating: "5.0",
                status: status,
                chaptersCount: parsedBabCount,
                materialsCount: parsedMateriCount,
                chapters: window.IS_ZERO_STATE ? [] : [
                    {
                        id: "bab_" + Date.now(),
                        title: "Pengantar & Dasar Konsep",
                        parts: [
                            { id: "p_" + Date.now(), type: "video", title: "Part 1: Pengenalan Silabus", duration: "1:00", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" },
                            { id: "p_" + (Date.now() + 1), type: "checkpoint", title: "Checkpoint Pemahaman Awal", duration: "0:45", linkedQuizId: "pm_1", linkedQuizTitle: "Checkpoint Evaluasi Bab 1: Logika Pembahasan" }
                        ]
                    }
                ]
            };

            db.classes.unshift(newClass);
            saveKurikulumData(db);

            if (typeof CloudService !== "undefined" && typeof CloudService.isSupabaseReady === "function" && CloudService.isSupabaseReady()) {
                CloudService.saveClassToSupabase(newClass).then(() => CloudService.syncClassModulesToSupabase?.(newClass)).catch(err => console.warn("Sync cloud class baru:", err));
            }

            closeModalMentorBuatKelas();
            renderMentorClasses();
            showMentorToast("Kelas Berhasil Dibuat!", `Kelas "${name}" (${angkatan}) berhasil dibuat dengan Kode: ${code}!`, "success");
        });
    }

    // Modal Edit Kelas Bimbingan (Format Admin + Angkatan Manual)
    const modalMentorEditKelas = document.getElementById("modalMentorEditKelas");
    const inputMentorEditKelasId = document.getElementById("inputMentorEditKelasId");
    const selectMentorEditKelasPengampu = document.getElementById("selectMentorEditKelasPengampu");
    const inputMentorEditKelasName = document.getElementById("inputMentorEditKelasName");
    const inputMentorEditKelasDesc = document.getElementById("inputMentorEditKelasDesc");
    const inputMentorEditKelasCode = document.getElementById("inputMentorEditKelasCode");
    const inputMentorEditKelasAngkatan = document.getElementById("inputMentorEditKelasAngkatan");
    const inputMentorEditKelasBabCount = document.getElementById("inputMentorEditKelasBabCount");
    const inputMentorEditKelasMateriCount = document.getElementById("inputMentorEditKelasMateriCount");
    const inputMentorEditKelasThumbUrl = document.getElementById("inputMentorEditKelasThumbUrl");
    const editMentorClassThumbPreview = document.getElementById("editMentorClassThumbPreview");
    const toggleMentorEditKelasPublished = document.getElementById("toggleMentorEditKelasPublished");
    const editMentorClassStatusLabel = document.getElementById("editMentorClassStatusLabel");
    const btnMentorEditModalHapusKelas = document.getElementById("btnMentorEditModalHapusKelas");
    const btnSubmitMentorEditKelas = document.getElementById("btnSubmitMentorEditKelas");

    if (toggleMentorEditKelasPublished) {
        toggleMentorEditKelasPublished.addEventListener("change", () => {
            if (!editMentorClassStatusLabel) return;
            const isPub = toggleMentorEditKelasPublished.checked;
            editMentorClassStatusLabel.textContent = isPub ? "Published" : "Draft";
            editMentorClassStatusLabel.style.color = isPub ? "#10b981" : "#f59e0b";
        });
    }

    window.openModalMentorEditKelasCurrent = function() {
        if (selectedClass) openModalMentorEditKelas(selectedClass);
    };

    function openModalMentorEditKelas(cls) {
        if (!cls) return;
        syncCurrentMentorProfile();
        if (inputMentorEditKelasId) inputMentorEditKelasId.value = cls.id;
        if (selectMentorEditKelasPengampu) {
            ensureMentorSelectOption(selectMentorEditKelasPengampu, currentMentor.name || cls.mentor || "Mentor");
        }
        if (inputMentorEditKelasName) inputMentorEditKelasName.value = cls.name || "";
        if (inputMentorEditKelasDesc) inputMentorEditKelasDesc.value = cls.desc || "";
        if (inputMentorEditKelasCode) inputMentorEditKelasCode.value = cls.code || "";
        if (inputMentorEditKelasAngkatan) inputMentorEditKelasAngkatan.value = cls.angkatan || "Angkatan 5";

        const babNum = cls.chaptersCount || (cls.chapters ? cls.chapters.length : 1);
        const materiNum = cls.materialsCount || 2;
        if (inputMentorEditKelasBabCount) inputMentorEditKelasBabCount.value = `${babNum} Bab`;
        if (inputMentorEditKelasMateriCount) inputMentorEditKelasMateriCount.value = `${materiNum} Materi`;

        const thumb = cls.thumbnail || DEFAULT_MENTOR_CLASS_THUMB;
        if (inputMentorEditKelasThumbUrl) inputMentorEditKelasThumbUrl.value = thumb;
        if (editMentorClassThumbPreview) editMentorClassThumbPreview.src = thumb;

        const isPub = (cls.status || "Published").toLowerCase() === "published";
        if (toggleMentorEditKelasPublished) toggleMentorEditKelasPublished.checked = isPub;
        if (editMentorClassStatusLabel) {
            editMentorClassStatusLabel.textContent = isPub ? "Published" : "Draft";
            editMentorClassStatusLabel.style.color = isPub ? "#10b981" : "#f59e0b";
        }

        if (Array.isArray(cls.categories) && cls.categories.length > 0) {
            selectedEditCategories = [...cls.categories];
        } else if (cls.category) {
            selectedEditCategories = [cls.category];
        } else {
            selectedEditCategories = [availableMentorCategories[0] || "Politik & Hukum"];
        }
        renderMentorCategoryChips("edit");

        if (btnMentorEditModalHapusKelas) {
            btnMentorEditModalHapusKelas.onclick = () => {
                closeModalMentorEditKelas();
                confirmMentorAction({
                    title: "Hapus Kelas Bimbingan?",
                    message: `Apakah Anda yakin ingin menghapus kelas "${cls.name}"? Seluruh data silabus di dalamnya akan dihapus permanen.`,
                    confirmText: "Ya, Hapus Kelas",
                    type: "danger",
                    onConfirm: () => {
                        deleteMentorClass(cls.id);
                        if (selectedClass && selectedClass.id === cls.id) {
                            selectedClass = null;
                            switchMentorView("viewKelas");
                        }
                    }
                });
            };
        }

        if (modalMentorEditKelas) modalMentorEditKelas.style.display = "flex";
    }

    window.closeModalMentorEditKelas = function() {
        if (modalMentorEditKelas) modalMentorEditKelas.style.display = "none";
    };

    if (btnSubmitMentorEditKelas) {
        btnSubmitMentorEditKelas.addEventListener("click", () => {
            const id = inputMentorEditKelasId ? inputMentorEditKelasId.value : "";
            const name = (inputMentorEditKelasName ? inputMentorEditKelasName.value : "").trim();
            if (!name) {
                showMentorToast("Validasi Formulir", "Nama kelas bimbingan tidak boleh kosong!", "warning");
                return;
            }
            const desc = (inputMentorEditKelasDesc ? inputMentorEditKelasDesc.value : "").trim();
            const code = (inputMentorEditKelasCode ? inputMentorEditKelasCode.value : "").trim();
            const angkatan = (inputMentorEditKelasAngkatan ? inputMentorEditKelasAngkatan.value : "").trim() || "Angkatan 5";
            const mentorName = (selectMentorEditKelasPengampu ? selectMentorEditKelasPengampu.value : "") || currentMentor.name || "Mentor";
            const parsedBabCount = parseInt((inputMentorEditKelasBabCount?.value || "1").replace(/[^\d]/g, ""), 10) || 1;
            const parsedMateriCount = parseInt((inputMentorEditKelasMateriCount?.value || "2").replace(/[^\d]/g, ""), 10) || 1;
            const thumbUrl = (inputMentorEditKelasThumbUrl ? inputMentorEditKelasThumbUrl.value : "").trim() || DEFAULT_MENTOR_CLASS_THUMB;
            const isPub = toggleMentorEditKelasPublished ? toggleMentorEditKelasPublished.checked : true;
            const status = isPub ? "Published" : "Draft";
            const cats = selectedEditCategories.length > 0 ? [...selectedEditCategories] : ["Politik & Hukum"];

            db = getKurikulumData();
            if (!db.classes) return;
            const targetCls = db.classes.find(c => c.id === id);
            if (targetCls) {
                targetCls.name = name;
                targetCls.desc = desc;
                if (code) targetCls.code = code;
                targetCls.angkatan = angkatan;
                targetCls.mentor = mentorName;
                targetCls.chaptersCount = parsedBabCount;
                targetCls.materialsCount = parsedMateriCount;
                targetCls.thumbnail = thumbUrl;
                targetCls.categories = cats;
                targetCls.category = cats[0];
                targetCls.status = status;
                saveKurikulumData(db);

                if (selectedClass && selectedClass.id === id) {
                    selectedClass = targetCls;
                    if (detailClassTitle) detailClassTitle.textContent = name;
                    if (detailClassDesc) detailClassDesc.textContent = desc;
                    if (detailBreadcrumbCode) detailBreadcrumbCode.textContent = targetCls.code || "KLS-9495";
                    renderMentorDetailMetaBadges(targetCls, true);
                    updateMentorDetailClassProgress(targetCls);
                }

                if (typeof CloudService !== "undefined" && typeof CloudService.isSupabaseReady === "function" && CloudService.isSupabaseReady()) {
                    CloudService.updateClassInSupabase(id, { name, description: desc, code }).catch(err => {
                        console.warn("Sync cloud update class:", err);
                    });
                }

                closeModalMentorEditKelas();
                renderMentorClasses();
                showMentorToast("Perubahan Disimpan", `Informasi kelas "${name}" (${angkatan}) berhasil diperbarui!`, "success");
            }
        });
    }

    // ================= 7. MODAL TAMBAH VIDEO PART KE BAB (BIKIN MATERI - PORTRAIT 9:16 + BANK SOAL) =================
    const modalMentorTambahPart = document.getElementById("modalMentorTambahPart");
    const inputMentorTargetBabId = document.getElementById("inputMentorTargetBabId");
    const inputMentorPartTitle = document.getElementById("inputMentorPartTitle");
    const inputMentorPartDesc = document.getElementById("inputMentorPartDesc");
    const selectMentorPartLibraryVideo = document.getElementById("selectMentorPartLibraryVideo");
    const inputMentorPartVideoUrl = document.getElementById("inputMentorPartVideoUrl");
    const previewMentorPartModalVideo = document.getElementById("previewMentorPartModalVideo");
    const btnPreviewMentorPartBigPlay = document.getElementById("btnPreviewMentorPartBigPlay");
    const previewMentorPartDurationText = document.getElementById("previewMentorPartDurationText");
    const previewMentorPartCurrentTime = document.getElementById("previewMentorPartCurrentTime");
    const previewMentorPartMuteBtn = document.getElementById("previewMentorPartMuteBtn");
    const selectMentorPartLinkedQuiz = document.getElementById("selectMentorPartLinkedQuiz");
    const btnSubmitMentorPart = document.getElementById("btnSubmitMentorPart");

    let currentMentorVideoSource = "library";
    let pendingMentorPartFile = null;
    let pendingMentorReelsFile = null;

    window.openModalMentorTambahPart = function(babId) {
        if (!modalMentorTambahPart) return;
        if (inputMentorTargetBabId) inputMentorTargetBabId.value = babId || "";
        if (inputMentorPartTitle) inputMentorPartTitle.value = "";
        if (inputMentorPartDesc) inputMentorPartDesc.value = "";
        if (inputMentorPartVideoUrl) inputMentorPartVideoUrl.value = "";

        // Reset video source toggle
        switchMentorPartVideoSource("library");

        // Populate Library video dropdown
        if (selectMentorPartLibraryVideo) {
            selectMentorPartLibraryVideo.innerHTML = `<option value="">-- Pilih Video dari Library Cloudinary --</option>`;
            const reels = getMentorVideosDB();
            reels.forEach(v => {
                const opt = document.createElement("option");
                opt.value = v.videoUrl || "";
                opt.textContent = `${v.title} (${v.mentor || 'Hilal Institute'})`;
                opt.setAttribute("data-duration", v.duration || "1:15");
                selectMentorPartLibraryVideo.appendChild(opt);
            });

            // Default fallback sample
            if (reels.length === 0) {
                const optSample = document.createElement("option");
                optSample.value = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
                optSample.textContent = "Tips Animasi Like & Komentar (Sample Vertical)";
                optSample.setAttribute("data-duration", "1:17");
                optSample.selected = true;
                selectMentorPartLibraryVideo.appendChild(optSample);
            }
        }

        // Populate Bank Soal dropdown
        populateMentorPartBankSoalDropdown();

        // Load preview
        onSelectMentorLibraryVideoChange();

        modalMentorTambahPart.style.display = "flex";
    };

    window.closeModalMentorTambahPart = function() {
        if (modalMentorTambahPart) modalMentorTambahPart.style.display = "none";
        if (previewMentorPartModalVideo) {
            previewMentorPartModalVideo.pause();
        }
    };

    function populateMentorPartBankSoalDropdown() {
        if (!selectMentorPartLinkedQuiz) return;
        selectMentorPartLinkedQuiz.innerHTML = `<option value="">-- Tanpa Soal Evaluasi (Hanya Materi Video) --</option>`;
        const pemahamanList = getPemahamanDB();
        pemahamanList.forEach(item => {
            const opt = document.createElement("option");
            opt.value = item.id;
            let ico = "ðŸ“";
            if (item.type === "Checkpoint") ico = "ðŸ“";
            else if (item.type === "Flash Card") ico = "ðŸŽ´";
            else if (item.type === "Tugas") ico = "ðŸ“‹";
            opt.textContent = `${ico} [${item.type}] ${item.title}`;
            opt.setAttribute("data-title", item.title);
            selectMentorPartLinkedQuiz.appendChild(opt);
        });
    }

    window.switchMentorPartVideoSource = function(src) {
        currentMentorVideoSource = src;
        const tabLib = document.getElementById("tabMentorPartSourceLibrary");
        const tabUp = document.getElementById("tabMentorPartSourceUpload");
        const conLib = document.getElementById("containerMentorPartSourceLibrary");
        const conUp = document.getElementById("containerMentorPartSourceUpload");

        if (src === "library") {
            if (tabLib) { tabLib.style.background = "var(--primary)"; tabLib.style.color = "#ffffff"; }
            if (tabUp) { tabUp.style.background = "transparent"; tabUp.style.color = "var(--text-muted)"; }
            if (conLib) conLib.style.display = "block";
            if (conUp) conUp.style.display = "none";
            onSelectMentorLibraryVideoChange();
        } else {
            if (tabUp) { tabUp.style.background = "var(--primary)"; tabUp.style.color = "#ffffff"; }
            if (tabLib) { tabLib.style.background = "transparent"; tabLib.style.color = "var(--text-muted)"; }
            if (conLib) conLib.style.display = "none";
            if (conUp) conUp.style.display = "block";
        }
    };

    window.onSelectMentorLibraryVideoChange = function() {
        if (!selectMentorPartLibraryVideo || !previewMentorPartModalVideo) return;
        const selOpt = selectMentorPartLibraryVideo.options[selectMentorPartLibraryVideo.selectedIndex];
        const url = selOpt ? selOpt.value : "";
        if (url) {
            previewMentorPartModalVideo.src = url;
            if (previewMentorPartDurationText) {
                previewMentorPartDurationText.textContent = `â± ${selOpt.getAttribute('data-duration') || '1:17'}`;
            }
            if (btnPreviewMentorPartBigPlay) btnPreviewMentorPartBigPlay.style.display = "flex";
        }
    };

    window.onCustomMentorVideoUrlChange = function() {
        if (!inputMentorPartVideoUrl || !previewMentorPartModalVideo) return;
        const url = inputMentorPartVideoUrl.value.trim();
        if (url) {
            previewMentorPartModalVideo.src = url;
            if (btnPreviewMentorPartBigPlay) btnPreviewMentorPartBigPlay.style.display = "flex";
        }
    };

    window.handleMentorPartVideoFileUpload = function(input) {
        if (!input || !input.files || input.files.length === 0) return;
        const file = input.files[0];
        if (file.size > 50 * 1024 * 1024) {
            showMentorToast("Ukuran Video Terlalu Besar", "Maksimal ukuran video materi kurikulum adalah 50MB.", "warning");
            input.value = "";
            return;
        }
        pendingMentorPartFile = file;
        const blobUrl = URL.createObjectURL(file);
        if (previewMentorPartModalVideo) {
            previewMentorPartModalVideo.src = blobUrl;
            if (btnPreviewMentorPartBigPlay) btnPreviewMentorPartBigPlay.style.display = "flex";
        }
        if (inputMentorPartTitle && !inputMentorPartTitle.value) {
            inputMentorPartTitle.value = file.name.replace(/\.[^/.]+$/, "");
        }
        showMentorToast("File Video Siap", `"${file.name}" akan diunggah ke Cloudinary saat disimpan.`, "info");
    };

    window.togglePlayMentorPartModalVideo = function() {
        if (!previewMentorPartModalVideo) return;
        if (previewMentorPartModalVideo.paused) {
            previewMentorPartModalVideo.play();
            if (btnPreviewMentorPartBigPlay) btnPreviewMentorPartBigPlay.style.display = "none";
        } else {
            previewMentorPartModalVideo.pause();
            if (btnPreviewMentorPartBigPlay) btnPreviewMentorPartBigPlay.style.display = "flex";
        }
    };

    if (previewMentorPartModalVideo) {
        previewMentorPartModalVideo.addEventListener("timeupdate", () => {
            if (previewMentorPartCurrentTime) {
                const cur = Math.floor(previewMentorPartModalVideo.currentTime);
                const m = Math.floor(cur / 60);
                const s = cur % 60;
                previewMentorPartCurrentTime.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
            }
        });
        previewMentorPartModalVideo.addEventListener("ended", () => {
            if (btnPreviewMentorPartBigPlay) btnPreviewMentorPartBigPlay.style.display = "flex";
        });
    }

    window.toggleMuteMentorPartModalVideo = function() {
        if (!previewMentorPartModalVideo) return;
        previewMentorPartModalVideo.muted = !previewMentorPartModalVideo.muted;
        if (previewMentorPartMuteBtn) {
            previewMentorPartMuteBtn.textContent = previewMentorPartModalVideo.muted ? "ðŸ”‡" : "ðŸ”Š";
        }
    };

    let mentorReturnToPartBabId = null;

    window.quickMentorAddQuizType = function(type) {
        if (modalMentorTambahPart && modalMentorTambahPart.style.display === "flex") {
            mentorReturnToPartBabId = inputMentorTargetBabId ? inputMentorTargetBabId.value : (selectedClass?.chapters?.[0]?.id || "bab_1");
            closeModalMentorTambahPart();
        }
        openDedicatedMentorBuilderSoal(type === "PG" ? "Pilihan Ganda" : type);
    };

    if (btnSubmitMentorPart) {
        btnSubmitMentorPart.addEventListener("click", async () => {
            const title = (inputMentorPartTitle ? inputMentorPartTitle.value : "").trim();
            if (!title) {
                showMentorToast("Validasi Formulir", "Judul materi video wajib diisi!", "warning");
                return;
            }

            const babId = inputMentorTargetBabId ? inputMentorTargetBabId.value : "";
            if (!selectedClass || !selectedClass.chapters) {
                showMentorToast("Kesalahan", "Kelas aktif tidak ditemukan!", "error");
                return;
            }

            const chap = selectedClass.chapters.find(c => c.id === babId) || selectedClass.chapters[0];
            if (!chap) {
                showMentorToast("Kesalahan", "Bab tujuan tidak ditemukan!", "error");
                return;
            }

            let videoUrl = "";
            let duration = "1:15";

            if (currentMentorVideoSource === "library") {
                const sel = selectMentorPartLibraryVideo ? selectMentorPartLibraryVideo.options[selectMentorPartLibraryVideo.selectedIndex] : null;
                videoUrl = sel ? sel.value : "";
                duration = sel ? (sel.getAttribute("data-duration") || "1:15") : "1:15";
            } else {
                videoUrl = inputMentorPartVideoUrl ? inputMentorPartVideoUrl.value.trim() : "";
                if (pendingMentorPartFile) {
                    btnSubmitMentorPart.disabled = true;
                    btnSubmitMentorPart.textContent = "â³ Mengunggah ke Cloudinary...";
                    try {
                        if (typeof CloudService !== "undefined" && typeof CloudService.uploadToCloudinary === "function") {
                            videoUrl = await CloudService.uploadToCloudinary(pendingMentorPartFile);
                            pendingMentorPartFile = null;
                        } else {
                            throw new Error("CloudService Cloudinary belum aktif.");
                        }
                    } catch (err) {
                        btnSubmitMentorPart.disabled = false;
                        btnSubmitMentorPart.textContent = "Simpan Materi Part";
                        showMentorToast("Gagal Upload Cloudinary", err.message || "Video gagal diunggah ke Cloudinary CDN.", "error");
                        return;
                    }
                    btnSubmitMentorPart.disabled = false;
                    btnSubmitMentorPart.textContent = "Simpan Materi Part";
                }
            }

            if (videoUrl && videoUrl.startsWith("blob:")) {
                showMentorToast("URL Sementara Ditolak", "Gunakan berkas video Cloudinary atau URL MP4 yang valid.", "warning");
                return;
            }

            if (!videoUrl && window.IS_ZERO_STATE) {
                showMentorToast("Video Wajib Diunggah", "Pilih video dari library atau unggah ke Cloudinary terlebih dahulu.", "warning");
                return;
            }
            if (!videoUrl) {
                videoUrl = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
            }
            videoUrl = CloudService?.optimizeCloudinaryUrl ? CloudService.optimizeCloudinaryUrl(videoUrl, "video") : videoUrl;

            // Linked quiz jika dipilih dari Bank Soal
            let linkedQuizId = "";
            let linkedQuizTitle = "";
            let partType = "video";

            if (selectMentorPartLinkedQuiz && selectMentorPartLinkedQuiz.value) {
                linkedQuizId = selectMentorPartLinkedQuiz.value;
                const selOpt = selectMentorPartLinkedQuiz.options[selectMentorPartLinkedQuiz.selectedIndex];
                linkedQuizTitle = selOpt ? selOpt.getAttribute("data-title") : "";
            }

            if (!chap.parts) chap.parts = [];
            chap.parts.push({
                id: "p_" + Date.now(),
                type: partType,
                title: title,
                desc: (inputMentorPartDesc ? inputMentorPartDesc.value : "").trim(),
                videoUrl: videoUrl,
                duration: duration,
                linkedQuizId: linkedQuizId,
                linkedQuizTitle: linkedQuizTitle
            });

            saveKurikulumData(db);
            const saved = typeof CloudService !== "undefined" && CloudService.syncClassModulesToSupabase ? await CloudService.syncClassModulesToSupabase(selectedClass) : true;
            closeModalMentorTambahPart();
            renderChaptersListWithLocks(selectedClass);
            showMentorToast(saved ? "Materi Part Ditambahkan!" : "Materi Tersimpan Lokal", saved ? `Video Part "${title}" tersimpan ke Supabase di ${chap.title}.` : "Perubahan tersimpan lokal, tetapi sinkronisasi Supabase gagal.", saved ? "success" : "warning");
        });
    }

    // ================= 8. BANK SOAL & PEMAHAMAN PENGAMPU (BIKIN SOAL) =================
    let currentMentorPemahamanFilter = "all";
    let currentMentorPemahamanSearchQuery = "";

    function renderMentorPemahamanCards() {
        const container = document.getElementById("containerMentorPemahamanList");
        if (!container) return;
        const allItems = getPemahamanDB();

        // Hitung 4 Metric Pills Sesuai APK
        const countPG = allItems.filter(i => i.type === "Pilihan Ganda").length;
        const countCP = allItems.filter(i => i.type === "Checkpoint").length;
        const countFC = allItems.filter(i => i.type === "Flash Card").length;
        const countTG = allItems.filter(i => i.type === "Tugas").length;

        const elPG = document.getElementById("mentorMetricKuisPG");
        const elCP = document.getElementById("mentorMetricCheckpoint");
        const elFC = document.getElementById("mentorMetricFlashcard");
        const elTG = document.getElementById("mentorMetricTugas");
        if (elPG) elPG.textContent = countPG;
        if (elCP) elCP.textContent = countCP;
        if (elFC) elFC.textContent = countFC;
        if (elTG) elTG.textContent = countTG;

        // Filter tipe
        let filtered = allItems;
        if (currentMentorPemahamanFilter !== "all") {
            filtered = filtered.filter(i => i.type === currentMentorPemahamanFilter);
        }

        // Filter search query
        if (currentMentorPemahamanSearchQuery.trim()) {
            const q = currentMentorPemahamanSearchQuery.toLowerCase();
            filtered = filtered.filter(i => 
                (i.title && i.title.toLowerCase().includes(q)) ||
                (i.desc && i.desc.toLowerCase().includes(q)) ||
                (i.linkedClassName && i.linkedClassName.toLowerCase().includes(q))
            );
        }

        if (filtered.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:40px 20px; color:var(--text-muted); font-size:13px; font-weight:700;">
                    ðŸ” Tidak ada butir soal yang cocok dengan filter atau pencarian Anda.
                </div>
            `;
            return;
        }

        container.innerHTML = "";
        filtered.forEach(item => {
            const card = document.createElement("div");
            card.className = "pemahaman-card-item";

            let typeClass = "pg";
            let typeLabel = "KUIS PILIHAN GANDA";
            let typeIcon = "ðŸ“";
            if (item.type === "Checkpoint") {
                typeClass = "checkpoint";
                typeLabel = "CHECKPOINT EVALUASI";
                typeIcon = "ðŸ“";
            } else if (item.type === "Flash Card") {
                typeClass = "flashcard";
                typeLabel = "FLASH CARD 3D";
                typeIcon = "ðŸŽ´";
            } else if (item.type === "Tugas") {
                typeClass = "tugas";
                typeLabel = "TUGAS & STUDI KASUS";
                typeIcon = "ðŸ“‹";
            }

            const isLinked = item.linkedClassName && item.linkedClassName.trim() !== "";
            const tagHtml = isLinked 
                ? `<span class="pemahaman-card-tag">ðŸ”— Terkait di ${escapeHtml(item.linkedClassName)} ${item.linkedBab ? '(' + escapeHtml(item.linkedBab) + ')' : ''}</span>`
                : `<span class="pemahaman-card-tag draft">ðŸ“„ Draf Bebas (Belum Tertaut)</span>`;

            card.innerHTML = `
                <div class="pemahaman-card-top-row">
                    <div class="pemahaman-card-title-group">
                        <span style="font-size:18px;">${typeIcon}</span>
                        <h4 class="pemahaman-card-title">${escapeHtml(item.title)}</h4>
                        <span class="pemahaman-type-badge ${typeClass}">${typeLabel}</span>
                    </div>
                </div>
                ${tagHtml}
                <p class="pemahaman-card-desc">${escapeHtml(item.desc)}</p>
                <div class="pemahaman-card-footer">
                    <span style="font-size:11px; color:var(--text-muted); font-weight:700;">Dibuat: ${escapeHtml(item.date || 'Terbaru')}</span>
                    <div class="pemahaman-card-actions">
                        <button type="button" class="btn-pemahaman-action" onclick="previewMentorPemahamanItem('${item.id}')">
                            <span>ðŸ‘ï¸</span> Pratinjau
                        </button>
                        <button type="button" class="btn-pemahaman-action" onclick="editMentorPemahamanItem('${item.id}')">
                            <span>âœï¸</span> Edit
                        </button>
                        <button type="button" class="btn-pemahaman-action danger" onclick="deleteMentorPemahamanItem('${item.id}')">
                            <span>ðŸ—‘ï¸</span> Hapus
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    window.filterMentorPemahamanType = function(type) {
        currentMentorPemahamanFilter = type;
        const tags = document.querySelectorAll(".pemahaman-filter-tag");
        tags.forEach(t => {
            if (t.getAttribute("data-filter") === type) t.classList.add("active");
            else t.classList.remove("active");
        });
        renderMentorPemahamanCards();
    };

    window.onMentorPemahamanSearchChange = function() {
        const input = document.getElementById("inputSearchMentorPemahaman");
        currentMentorPemahamanSearchQuery = input ? input.value : "";
        renderMentorPemahamanCards();
    };

    // Tombol + Tambah Soal Baru
    const btnMentorTambahPemahaman = document.getElementById("btnMentorTambahPemahaman");
    if (btnMentorTambahPemahaman) {
        btnMentorTambahPemahaman.addEventListener("click", () => {
            openModalMentorPilihJenisPemahaman();
        });
    }

    // Modal Pilih Jenis Soal (4 Cards APK)
    const modalMentorPilihJenisPemahaman = document.getElementById("modalMentorPilihJenisPemahaman");
    window.openModalMentorPilihJenisPemahaman = function() {
        if (modalMentorTambahPart && modalMentorTambahPart.style.display === "flex") {
            mentorReturnToPartBabId = inputMentorTargetBabId ? inputMentorTargetBabId.value : (selectedClass?.chapters?.[0]?.id || "bab_1");
            closeModalMentorTambahPart();
        }
        if (modalMentorPilihJenisPemahaman) modalMentorPilihJenisPemahaman.style.display = "flex";
    };

    window.closeModalMentorPilihJenisPemahaman = function() {
        if (modalMentorPilihJenisPemahaman) modalMentorPilihJenisPemahaman.style.display = "none";
    };

    window.pilihJenisDanBuatMentorPemahaman = function(type) {
        closeModalMentorPilihJenisPemahaman();
        openDedicatedMentorBuilderSoal(type);
    };

    // ================= DEDICATED FULL-PAGE BUILDER SOAL MENTOR (MULTI-BUTIR + LIVE PREVIEW) =================
    let currentMentorBuilderDifficulty = "Sedang";
    let currentMentorBuilderPGOptions = [
        { text: "Harus mendapatkan izin tertulis dari Kepolisian 14 hari sebelumnya.", isCorrect: false },
        { text: "Memberitahukan secara tertulis kepada Kepolisian setempat selambat-lambatnya 3x24 jam sebelum kegiatan.", isCorrect: true },
        { text: "Memiliki minimal 100 orang peserta dan didampingi kuasa hukum.", isCorrect: false },
        { text: "Tidak memerlukan pemberitahuan apa pun jika di akhir pekan.", isCorrect: false }
    ];
    let mentorBuilderItems = [];
    let mentorBuilderActiveIdx = 0;

    function createDefaultMentorBuilderItem(pType, seed = null) {
        if (pType === "Pilihan Ganda") {
            const opts = (seed && Array.isArray(seed.options) && seed.options.length > 0)
                ? seed.options.map((t, i) => ({ text: typeof t === "string" ? t : (t.text || ""), isCorrect: typeof t === "string" ? (i === (seed.correctIndex || 0)) : !!t.isCorrect }))
                : [
                    { text: "Harus mendapatkan izin tertulis dari Kepolisian 14 hari sebelumnya.", isCorrect: false },
                    { text: "Memberitahukan secara tertulis kepada Kepolisian setempat selambat-lambatnya 3x24 jam sebelum kegiatan.", isCorrect: true },
                    { text: "Memiliki minimal 100 orang peserta dan didampingi kuasa hukum.", isCorrect: false },
                    { text: "Tidak memerlukan pemberitahuan apa pun jika di akhir pekan.", isCorrect: false }
                ];
            return {
                question: seed ? (seed.question || seed.desc || "") : "Apa syarat utama penyampaian aspirasi di muka umum menurut UU No. 9 Tahun 1998?",
                nilai: seed ? (seed.nilai || 50) : 50,
                options: opts,
                explanation: seed ? (seed.explanation || "") : "",
                mediaUrl: seed ? (seed.mediaUrl || "") : "",
                mediaName: seed ? (seed.mediaName || "") : ""
            };
        } else if (pType === "Checkpoint") {
            return {
                question: seed ? (seed.question || seed.desc || "") : "Jelaskan prinsip transparansi dan akuntabilitas dalam advokasi kebijakan daerah!",
                nilai: seed ? (seed.nilai || 50) : 50,
                rubrik: seed ? (seed.rubrik || "") : "Siswa harus menyebutkan minimal 2 aspek keterbukaan informasi dan 1 bentuk tanggung jawab hukum/moral.",
                minChars: seed ? (seed.minChars || "150 Karakter") : "150 Karakter",
                mediaUrl: seed ? (seed.mediaUrl || "") : "",
                mediaName: seed ? (seed.mediaName || "") : ""
            };
        } else if (pType === "Flash Card") {
            return {
                front: seed ? (seed.front || seed.desc || "") : "Trias Politika",
                back: seed ? (seed.back || seed.flashcardBack || "") : "Trias Politika membagi kekuasaan menjadi: Legislatif (Pembuat UU), Eksekutif (Pelaksana UU), dan Yudikatif (Pengawas Kehakiman).",
                mediaUrl: seed ? (seed.mediaUrl || "") : "",
                mediaName: seed ? (seed.mediaName || "") : ""
            };
        }
        return {
            petunjuk: seed ? (seed.petunjuk || seed.desc || "") : "Susun naskah advokasi publik untuk isu lingkungan hidup dan transparansi anggaran daerah berdasarkan peraturan perundangan terkait.",
            rubrik: seed ? (seed.rubrik || "") : "Kriteria 1: Pemahaman Teori (40%), Kriteria 2: Analisis Kritis Solusi (40%), Kriteria 3: Kerapihan Laporan (20%)",
            formatPDF: seed ? (seed.formatPDF !== false) : true,
            formatLink: seed ? (seed.formatLink !== false) : true,
            formatEsai: seed ? !!seed.formatEsai : false,
            mediaUrl: seed ? (seed.mediaUrl || "") : "",
            mediaName: seed ? (seed.mediaName || "") : ""
        };
    }

    function syncFormToActiveMentorItem() {
        const pType = document.getElementById("mentorBuilderCurrentType")?.value || "Pilihan Ganda";
        const item = mentorBuilderItems[mentorBuilderActiveIdx];
        if (!item) return;

        if (pType === "Pilihan Ganda") {
            item.question = document.getElementById("inputMentorPGPertanyaan")?.value || "";
            item.nilai = parseInt(document.getElementById("inputMentorPGNilai")?.value || "50", 10) || 50;
            item.options = currentMentorBuilderPGOptions.map(o => ({ text: o.text, isCorrect: o.isCorrect }));
            item.explanation = document.getElementById("inputMentorPGPembahasan")?.value || "";
        } else if (pType === "Checkpoint") {
            item.question = document.getElementById("inputMentorCPPertanyaan")?.value || "";
            item.nilai = parseInt(document.getElementById("inputMentorCPNilai")?.value || "50", 10) || 50;
            item.rubrik = document.getElementById("inputMentorCPRubrik")?.value || "";
            item.minChars = document.getElementById("inputMentorCPMinChars")?.value || "150 Karakter";
        } else if (pType === "Flash Card") {
            item.front = document.getElementById("inputMentorFCFront")?.value || "";
            item.back = document.getElementById("inputMentorFCBack")?.value || "";
        } else if (pType === "Tugas") {
            item.petunjuk = document.getElementById("inputMentorTGPetunjuk")?.value || "";
            item.rubrik = document.getElementById("inputMentorTGRubrik")?.value || "";
            item.formatPDF = !!document.getElementById("chkMentorFormatPDF")?.checked;
            item.formatLink = !!document.getElementById("chkMentorFormatLink")?.checked;
            item.formatEsai = !!document.getElementById("chkMentorFormatEsai")?.checked;
        }
    }

    function updateMentorBuilderMediaUI(item) {
        const previewBox = document.getElementById("mentorBuilderMediaPreviewBox");
        const thumbImg = document.getElementById("mentorBuilderMediaThumbImg");
        const thumbName = document.getElementById("mentorBuilderMediaThumbName");
        const lbl = document.getElementById("mentorBuilderMediaFileLabel");

        if (item && item.mediaUrl) {
            if (previewBox) previewBox.style.display = "flex";
            if (thumbImg) thumbImg.src = item.mediaUrl;
            if (thumbName) thumbName.textContent = item.mediaName || "Lampiran Gambar";
            if (lbl) lbl.textContent = `ðŸ“Ž ${item.mediaName || "Lampiran Tersimpan"}`;
        } else {
            if (previewBox) previewBox.style.display = "none";
            if (thumbImg) thumbImg.src = "";
            if (lbl) lbl.textContent = "Format JPG/PNG (Maks. 2MB)";
        }
    }

    function renderMentorBuilderItemsBar(pType) {
        const bar = document.getElementById("mentorBuilderItemsBar");
        if (!bar) return;

        const unitName = pType === "Flash Card" ? "Kartu" : (pType === "Tugas" ? "Kriteria" : "Butir");
        if (mentorBuilderItems.length <= 1 && !mentorBuilderItems[0]?.isExtra) {
            bar.style.display = "flex";
        } else {
            bar.style.display = "flex";
        }

        let html = `<span style="font-size:10.5px; font-weight:800; color:var(--text-muted); text-transform:uppercase; margin-right:4px;">Daftar ${unitName} (${mentorBuilderItems.length}):</span>`;
        mentorBuilderItems.forEach((_, idx) => {
            html += `<button type="button" class="builder-item-pill ${idx === mentorBuilderActiveIdx ? 'active' : ''}" onclick="switchMentorBuilderItem(${idx})">${unitName} #${idx + 1}</button>`;
        });
        bar.innerHTML = html;
    }

    window.switchMentorBuilderItem = function(targetIdx) {
        if (targetIdx < 0 || targetIdx >= mentorBuilderItems.length) return;
        syncFormToActiveMentorItem();
        mentorBuilderActiveIdx = targetIdx;
        loadActiveMentorItemToForm();
    };

    function loadActiveMentorItemToForm() {
        const pType = document.getElementById("mentorBuilderCurrentType")?.value || "Pilihan Ganda";
        const item = mentorBuilderItems[mentorBuilderActiveIdx];
        if (!item) return;

        if (pType === "Pilihan Ganda") {
            const inpQ = document.getElementById("inputMentorPGPertanyaan");
            const inpN = document.getElementById("inputMentorPGNilai");
            const inpExp = document.getElementById("inputMentorPGPembahasan");
            if (inpQ) inpQ.value = item.question || "";
            if (inpN) inpN.value = item.nilai || 50;
            if (inpExp) inpExp.value = item.explanation || "";
            currentMentorBuilderPGOptions = (item.options || []).map(o => ({ text: o.text, isCorrect: o.isCorrect }));
            renderMentorPGOpsiList();
        } else if (pType === "Checkpoint") {
            const inpQ = document.getElementById("inputMentorCPPertanyaan");
            const inpN = document.getElementById("inputMentorCPNilai");
            const inpRubrik = document.getElementById("inputMentorCPRubrik");
            const inpMin = document.getElementById("inputMentorCPMinChars");
            if (inpQ) inpQ.value = item.question || "";
            if (inpN) inpN.value = item.nilai || 50;
            if (inpRubrik) inpRubrik.value = item.rubrik || "";
            if (inpMin) inpMin.value = item.minChars || "150 Karakter";
        } else if (pType === "Flash Card") {
            const inpFront = document.getElementById("inputMentorFCFront");
            const inpBack = document.getElementById("inputMentorFCBack");
            if (inpFront) inpFront.value = item.front || "";
            if (inpBack) inpBack.value = item.back || "";
        } else if (pType === "Tugas") {
            const inpPetunjuk = document.getElementById("inputMentorTGPetunjuk");
            const inpRubrik = document.getElementById("inputMentorTGRubrik");
            const chkPDF = document.getElementById("chkMentorFormatPDF");
            const chkLink = document.getElementById("chkMentorFormatLink");
            const chkEsai = document.getElementById("chkMentorFormatEsai");
            if (inpPetunjuk) inpPetunjuk.value = item.petunjuk || "";
            if (inpRubrik) inpRubrik.value = item.rubrik || "";
            if (chkPDF) chkPDF.checked = item.formatPDF !== false;
            if (chkLink) chkLink.checked = item.formatLink !== false;
            if (chkEsai) chkEsai.checked = !!item.formatEsai;
        }

        const itemNum = mentorBuilderActiveIdx + 1;
        const pgLbl = document.getElementById("mentorBuilderPGItemLabel");
        const cpLbl = document.getElementById("mentorBuilderCPItemLabel");
        const fcLbl = document.getElementById("mentorBuilderFCItemLabel");
        if (pgLbl) pgLbl.textContent = `Pertanyaan (Butir #${itemNum})`;
        if (cpLbl) cpLbl.textContent = `Butir #${itemNum}`;
        if (fcLbl) fcLbl.textContent = `Kartu #${itemNum} (Bolak-Balik)`;

        updateMentorBuilderMediaUI(item);
        renderMentorBuilderItemsBar(pType);
        updateLiveMentorPhonePreview();
    }

    window.openDedicatedMentorBuilderSoal = function(type, editItem = null) {
        closeModalMentorPilihJenisPemahaman();
        const builderView = document.getElementById("viewDedicatedMentorBuilderSoal");
        if (!builderView) return;

        navButtons.forEach(item => {
            if (item.view) item.view.style.display = "none";
        });
        if (viewDetailKelasSilabus) viewDetailKelasSilabus.style.display = "none";
        builderView.style.display = "block";
        window.scrollTo({ top: 0, behavior: "smooth" });

        const pType = type || (editItem ? editItem.type : "Pilihan Ganda");
        const typeInput = document.getElementById("mentorBuilderCurrentType");
        const editIdInput = document.getElementById("mentorBuilderEditId");
        const breadcrumbType = document.getElementById("mentorBuilderBreadcrumbType");
        const pageTitle = document.getElementById("mentorBuilderPageTitle");
        const titleInput = document.getElementById("inputMentorBuilderTitle");
        const labelTitle = document.getElementById("labelMentorBuilderTitle");
        const categorySelect = document.getElementById("selectMentorBuilderCategory");
        const selectClass = document.getElementById("selectMentorBuilderTautanKelas");

        if (typeInput) typeInput.value = pType;
        if (editIdInput) editIdInput.value = editItem ? editItem.id : "";
        if (breadcrumbType) breadcrumbType.textContent = pType;

        const isEdit = !!editItem;
        if (pageTitle) {
            pageTitle.textContent = isEdit ? `Edit ${pType}` : `Buat ${pType} Baru`;
        }

        if (categorySelect && editItem && editItem.category) {
            categorySelect.value = editItem.category;
        }

        // Populate kelas dropdown
        if (selectClass) {
            selectClass.innerHTML = `<option value="">-- Draf Bebas (Belum Tertaut ke Kelas) --</option>`;
            const kData = getKurikulumData();
            (kData.classes || []).forEach(c => {
                const opt = document.createElement("option");
                opt.value = c.id;
                opt.textContent = `${c.name} (${c.code || 'KLS'})`;
                if (editItem && editItem.linkedClassId === c.id) opt.selected = true;
                else if (!editItem && mentorReturnToPartBabId && selectedClass && selectedClass.id === c.id) opt.selected = true;
                selectClass.appendChild(opt);
            });
        }

        // Toggle form sections
        const secPG = document.getElementById("sectionMentorBuilderFormPG");
        const secCP = document.getElementById("sectionMentorBuilderFormCP");
        const secFC = document.getElementById("sectionMentorBuilderFormFC");
        const secTG = document.getElementById("sectionMentorBuilderFormTG");

        const setPG = document.getElementById("settingsMentorBoxPG");
        const setCP = document.getElementById("settingsMentorBoxCP");
        const setFC = document.getElementById("settingsMentorBoxFC");
        const setTG = document.getElementById("settingsMentorBoxTG");

        const btnBottomTambah = document.getElementById("btnMentorBuilderBottomTambah");

        if (secPG) secPG.style.display = (pType === "Pilihan Ganda") ? "block" : "none";
        if (secCP) secCP.style.display = (pType === "Checkpoint") ? "block" : "none";
        if (secFC) secFC.style.display = (pType === "Flash Card") ? "block" : "none";
        if (secTG) secTG.style.display = (pType === "Tugas") ? "block" : "none";

        if (setPG) setPG.style.display = (pType === "Pilihan Ganda") ? "block" : "none";
        if (setCP) setCP.style.display = (pType === "Checkpoint") ? "block" : "none";
        if (setFC) setFC.style.display = (pType === "Flash Card") ? "block" : "none";
        if (setTG) setTG.style.display = (pType === "Tugas") ? "block" : "none";

        if (btnBottomTambah) {
            btnBottomTambah.textContent = (pType === "Flash Card") ? "+ Tambah Kartu" : (pType === "Tugas" ? "+ Tambah Kriteria" : "+ Tambah Soal");
        }

        if (pType === "Pilihan Ganda") {
            if (labelTitle) labelTitle.innerHTML = `JUDUL KUIS <span style="color:#ef4444;">*</span>`;
            if (titleInput) titleInput.value = isEdit ? editItem.title : "Kuis Logika Demonstrasi & DPR";
        } else if (pType === "Checkpoint") {
            if (labelTitle) labelTitle.innerHTML = `JUDUL CHECKPOINT <span style="color:#ef4444;">*</span>`;
            if (titleInput) titleInput.value = isEdit ? editItem.title : "Checkpoint 1 - Bab 1";
        } else if (pType === "Flash Card") {
            if (labelTitle) labelTitle.innerHTML = `JUDUL DECK FLASHCARD <span style="color:#ef4444;">*</span>`;
            if (titleInput) titleInput.value = isEdit ? editItem.title : "Flash Card 3D: Istilah Konstitusi & Tata Negara";
        } else if (pType === "Tugas") {
            if (labelTitle) labelTitle.innerHTML = `JUDUL TUGAS & STUDI KASUS <span style="color:#ef4444;">*</span>`;
            if (titleInput) titleInput.value = isEdit ? editItem.title : "Tugas Studi Kasus: Perancangan Draft Aspirasi Publik";
        }

        if (isEdit && Array.isArray(editItem.items) && editItem.items.length > 0) {
            mentorBuilderItems = editItem.items.map(it => createDefaultMentorBuilderItem(pType, it));
        } else {
            mentorBuilderItems = [createDefaultMentorBuilderItem(pType, editItem)];
        }
        mentorBuilderActiveIdx = 0;
        mentorBuilderCardFlipped = false;

        setMentorBuilderDifficulty((editItem && editItem.difficulty) ? editItem.difficulty : "Sedang");
        loadActiveMentorItemToForm();
    };

    window.closeDedicatedMentorBuilderSoal = function(createdQuizId = null) {
        const builderView = document.getElementById("viewDedicatedMentorBuilderSoal");
        if (builderView) builderView.style.display = "none";

        if (mentorReturnToPartBabId && selectedClass) {
            const targetBabId = mentorReturnToPartBabId;
            mentorReturnToPartBabId = null;
            openClassDetailSyllabus(selectedClass);
            openModalMentorTambahPart(targetBabId);
            if (createdQuizId && selectMentorPartLinkedQuiz) {
                selectMentorPartLinkedQuiz.value = createdQuizId;
            }
        } else {
            window.switchMentorView("viewBankSoal");
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    window.setMentorBuilderDifficulty = function(level) {
        currentMentorBuilderDifficulty = level;
        const chips = document.querySelectorAll("#viewDedicatedMentorBuilderSoal .diff-chip");
        chips.forEach(c => {
            if (c.textContent.trim().toLowerCase() === level.toLowerCase()) {
                c.classList.add("active");
            } else {
                c.classList.remove("active");
            }
        });
    };

    function renderMentorPGOpsiList() {
        const container = document.getElementById("containerMentorPGOpsiList");
        if (!container) return;
        container.innerHTML = "";

        currentMentorBuilderPGOptions.forEach((opt, idx) => {
            const row = document.createElement("div");
            row.className = `pg-option-row ${opt.isCorrect ? 'is-correct' : ''}`;
            const char = String.fromCharCode(65 + idx);

            row.innerHTML = `
                <input type="radio" name="mentorRadioKunciPG" value="${idx}" ${opt.isCorrect ? 'checked' : ''} onchange="setMentorBuilderPGKunci(${idx})">
                <span style="font-weight:800; font-size:12px; width:18px;">${char}</span>
                <input type="text" value="${escapeHtml(opt.text)}" placeholder="Ketik pilihan jawaban ${char}..." oninput="onMentorBuilderPGOptionTextChange(${idx}, this.value)">
                ${opt.isCorrect ? '<span class="badge-kunci-jawaban">âœ“ Kunci Jawaban</span>' : ''}
                <button type="button" class="btn-remove-option" onclick="hapusMentorPGOpsi(${idx})" title="Hapus opsi">âœ•</button>
            `;
            container.appendChild(row);
        });
        updateLiveMentorPhonePreview();
    }

    window.setMentorBuilderPGKunci = function(targetIdx) {
        currentMentorBuilderPGOptions.forEach((opt, idx) => {
            opt.isCorrect = (idx === targetIdx);
        });
        renderMentorPGOpsiList();
    };

    window.onMentorBuilderPGOptionTextChange = function(idx, newText) {
        if (currentMentorBuilderPGOptions[idx]) {
            currentMentorBuilderPGOptions[idx].text = newText;
            updateLiveMentorPhonePreview();
        }
    };

    window.tambahMentorPGOpsiBaru = function() {
        if (currentMentorBuilderPGOptions.length >= 6) {
            showMentorToast("Batas Maksimal", "Maksimal 6 pilihan opsi jawaban.", "warning");
            return;
        }
        currentMentorBuilderPGOptions.push({ text: "Pilihan baru", isCorrect: false });
        renderMentorPGOpsiList();
    };

    window.hapusMentorPGOpsi = function(idx) {
        if (currentMentorBuilderPGOptions.length <= 2) {
            showMentorToast("Batas Minimal", "Minimal harus ada 2 opsi pilihan jawaban.", "warning");
            return;
        }
        const wasCorrect = currentMentorBuilderPGOptions[idx].isCorrect;
        currentMentorBuilderPGOptions.splice(idx, 1);
        if (wasCorrect && currentMentorBuilderPGOptions.length > 0) {
            currentMentorBuilderPGOptions[0].isCorrect = true;
        }
        renderMentorPGOpsiList();
    };

    let mentorBuilderCardFlipped = false;
    window.testFlipMentorBuilderCard = function() {
        mentorBuilderCardFlipped = !mentorBuilderCardFlipped;
        const cardBox = document.querySelector("#phoneLiveMentorScreenBody .flashcard-3d-box");
        if (cardBox) cardBox.classList.toggle("flipped", mentorBuilderCardFlipped);
    };

    function updateLiveMentorPhonePreview() {
        const screen = document.getElementById("phoneLiveMentorScreenBody");
        if (!screen) return;

        const type = document.getElementById("mentorBuilderCurrentType")?.value || "Pilihan Ganda";
        const title = document.getElementById("inputMentorBuilderTitle")?.value || "Judul Soal";
        const activeItem = mentorBuilderItems[mentorBuilderActiveIdx] || {};
        const itemNum = mentorBuilderActiveIdx + 1;
        const totalItems = mentorBuilderItems.length || 1;
        const mediaImgHtml = activeItem.mediaUrl
            ? `<div style="margin-bottom:8px; border-radius:8px; overflow:hidden; border:1px solid var(--border-color);"><img src="${activeItem.mediaUrl}" alt="Lampiran" style="width:100%; max-height:95px; object-fit:cover; display:block;"></div>`
            : "";

        if (type === "Pilihan Ganda") {
            const question = document.getElementById("inputMentorPGPertanyaan")?.value || "Pertanyaan kuis...";
            let optsHtml = "";
            currentMentorBuilderPGOptions.forEach((opt, i) => {
                const char = String.fromCharCode(65 + i);
                optsHtml += `
                    <div style="padding:7px 9px; border-radius:8px; border:1px solid ${opt.isCorrect ? '#10b981' : 'var(--border-color)'}; background:${opt.isCorrect ? 'rgba(16,185,129,0.1)' : 'var(--bg-card)'}; font-size:10px; font-weight:600; display:flex; align-items:center; gap:6px; margin-bottom:5px;">
                        <span style="width:16px; height:16px; border-radius:50%; background:var(--bg-page); display:flex; align-items:center; justify-content:center; font-size:9px; border:1px solid var(--border-color); font-weight:800;">${char}</span>
                        <span style="flex:1;">${escapeHtml(opt.text)}</span>
                    </div>
                `;
            });

            screen.innerHTML = `
                <div style="font-size:9.5px; font-weight:800; color:#2563eb; text-transform:uppercase; margin-bottom:3px;">ðŸ“ Butir #${itemNum} dari ${totalItems} â€¢ Kuis PG</div>
                ${mediaImgHtml}
                <div style="font-size:11.5px; font-weight:900; color:var(--text-main); margin-bottom:8px; line-height:1.4;">${escapeHtml(question)}</div>
                <div style="display:flex; flex-direction:column;">
                    ${optsHtml}
                </div>
                <button type="button" style="margin-top:auto; padding:8px; border-radius:8px; background:#2563eb; color:#ffffff; font-size:10.5px; font-weight:800; border:none; cursor:pointer;">
                    Kirim Jawaban
                </button>
            `;
        } else if (type === "Checkpoint") {
            const question = document.getElementById("inputMentorCPPertanyaan")?.value || "Jelaskan prinsip refleksi...";
            const timerTxt = document.getElementById("inputMentorCPTimerReels")?.value || "30 Detik";
            screen.innerHTML = `
                <div style="font-size:9.5px; font-weight:800; color:#d97706; text-transform:uppercase; margin-bottom:3px;">ðŸ“ Checkpoint #${itemNum}/${totalItems}</div>
                ${mediaImgHtml}
                <div style="font-size:11.5px; font-weight:900; color:var(--text-main); margin-bottom:8px; line-height:1.4;">${escapeHtml(question)}</div>
                <div style="font-size:9.5px; color:var(--text-muted); margin-bottom:8px;">Jawab pertanyaan refleksi di bawah ini sebelum melanjutkan bab berikutnya.</div>
                <textarea rows="4" placeholder="Ketik jawaban refleksi Anda di sini..." style="width:100%; padding:8px; border:1px solid var(--border-color); border-radius:8px; font-size:10px; font-family:inherit; background:var(--bg-page); color:var(--text-main); margin-bottom:8px; outline:none; resize:none;"></textarea>
                <button type="button" style="margin-top:auto; padding:8px; border-radius:8px; background:#2563eb; color:#ffffff; font-size:10.5px; font-weight:800; border:none; cursor:pointer;">
                    Kirim Jawaban (Tunggu ${escapeHtml(timerTxt)})
                </button>
            `;
        } else if (type === "Flash Card") {
            const front = document.getElementById("inputMentorFCFront")?.value || "Istilah Kunci";
            const back = document.getElementById("inputMentorFCBack")?.value || "Definisi konsep penting.";
            const fcMode = document.getElementById("selectMentorFCMode")?.value || "Acak";
            screen.innerHTML = `
                <div style="font-size:9.5px; font-weight:800; color:#7c3aed; text-transform:uppercase; margin-bottom:6px;">ðŸŽ´ Flash Card 3D (${itemNum}/${totalItems})</div>
                ${mediaImgHtml}
                <div class="flashcard-3d-scene" style="height:${activeItem.mediaUrl ? '155px' : '210px'}; margin:0;" onclick="this.querySelector('.flashcard-3d-box').classList.toggle('flipped')">
                    <div class="flashcard-3d-box ${mentorBuilderCardFlipped ? 'flipped' : ''}">
                        <div class="flashcard-face front" style="padding:16px;">
                            <span style="font-size:24px; margin-bottom:6px;">ðŸ’¡</span>
                            <div style="font-size:13px; font-weight:900; line-height:1.3;">${escapeHtml(front)}</div>
                            <span style="margin-top:10px; font-size:9px; opacity:0.85; background:rgba(255,255,255,0.2); padding:2px 8px; border-radius:999px;">ðŸ”„ Ketuk untuk membalik</span>
                        </div>
                        <div class="flashcard-face back" style="padding:16px;">
                            <span style="font-size:22px; margin-bottom:4px;">ðŸŽ¯</span>
                            <div style="font-size:10.5px; line-height:1.4; color:var(--text-main); font-weight:600;">${escapeHtml(back)}</div>
                            <span style="margin-top:8px; font-size:9px; color:var(--text-muted);">ðŸ”„ Ketuk lagi untuk balik muka</span>
                        </div>
                    </div>
                </div>
                <div style="font-size:9px; color:var(--text-muted); text-align:center; margin-top:auto;">Mode: ${escapeHtml(fcMode)} â€¢ ${totalItems} Kartu</div>
            `;
        } else if (type === "Tugas") {
            const petunjuk = document.getElementById("inputMentorTGPetunjuk")?.value || "Petunjuk tugas mandiri...";
            const allowPDF = document.getElementById("chkMentorFormatPDF")?.checked;
            const allowLink = document.getElementById("chkMentorFormatLink")?.checked;
            const formatLabel = [allowPDF ? "PDF" : "", allowLink ? "Link" : ""].filter(Boolean).join(" / ") || "Teks Esai";
            screen.innerHTML = `
                <div style="font-size:9.5px; font-weight:800; color:#059669; text-transform:uppercase; margin-bottom:3px;">ðŸ“‹ Tugas Studi Kasus (${itemNum}/${totalItems})</div>
                ${mediaImgHtml}
                <div style="font-size:11.5px; font-weight:900; color:var(--text-main); margin-bottom:6px;">${escapeHtml(title)}</div>
                <div style="font-size:9.5px; color:var(--text-muted); line-height:1.4; margin-bottom:10px; max-height:80px; overflow-y:auto;">${escapeHtml(petunjuk)}</div>
                <div style="border:1.5px dashed var(--border-color); border-radius:8px; padding:12px; text-align:center; background:var(--bg-page); margin-bottom:8px;">
                    <span style="font-size:20px;">ðŸ“¤</span>
                    <div style="font-size:10px; font-weight:800; color:var(--primary); margin-top:2px;">Upload Tugas (${escapeHtml(formatLabel)})</div>
                    <div style="font-size:8.5px; color:var(--text-muted);">Maks. 15MB</div>
                </div>
                <button type="button" style="margin-top:auto; padding:8px; border-radius:8px; background:#10b981; color:#ffffff; font-size:10.5px; font-weight:800; border:none; cursor:pointer;">
                    Kirim Tugas Mahasiswa
                </button>
            `;
        }
    }

    window.saveDedicatedMentorBuilderSoal = function(isDraft = false) {
        syncFormToActiveMentorItem();

        const type = document.getElementById("mentorBuilderCurrentType")?.value || "Pilihan Ganda";
        const editId = document.getElementById("mentorBuilderEditId")?.value || "";
        const title = (document.getElementById("inputMentorBuilderTitle")?.value || "").trim();
        const category = document.getElementById("selectMentorBuilderCategory")?.value || "Advokasi & Kebijakan";
        const selectClass = document.getElementById("selectMentorBuilderTautanKelas");

        if (!title) {
            showMentorToast("Validasi Formulir", "Judul butir evaluasi wajib diisi!", "warning");
            return;
        }

        const primaryItem = mentorBuilderItems[0] || {};
        let desc = "";
        let options = [];
        let correctIndex = 0;
        let flashcardBack = "";

        if (type === "Pilihan Ganda") {
            desc = (primaryItem.question || "").trim();
            if (!desc) {
                showMentorToast("Validasi Formulir", "Pertanyaan kuis wajib diisi!", "warning");
                return;
            }
            const opts = primaryItem.options || currentMentorBuilderPGOptions;
            options = opts.map(o => o.text);
            const foundIdx = opts.findIndex(o => o.isCorrect);
            correctIndex = foundIdx !== -1 ? foundIdx : 0;
        } else if (type === "Checkpoint") {
            desc = (primaryItem.question || "").trim();
            if (!desc) {
                showMentorToast("Validasi Formulir", "Pertanyaan checkpoint refleksi wajib diisi!", "warning");
                return;
            }
        } else if (type === "Flash Card") {
            desc = (primaryItem.front || "").trim();
            flashcardBack = (primaryItem.back || "").trim();
            if (!desc || !flashcardBack) {
                showMentorToast("Validasi Formulir", "Sisi muka dan sisi belakang flashcard wajib diisi!", "warning");
                return;
            }
        } else if (type === "Tugas") {
            desc = (primaryItem.petunjuk || "").trim();
            if (!desc) {
                showMentorToast("Validasi Formulir", "Petunjuk pengerjaan tugas wajib diisi!", "warning");
                return;
            }
        }

        let linkedClassId = "";
        let linkedClassName = "";
        let linkedBab = "";
        if (selectClass && selectClass.value) {
            linkedClassId = selectClass.value;
            const kData = getKurikulumData();
            const foundCls = (kData.classes || []).find(c => c.id === linkedClassId);
            if (foundCls) {
                linkedClassName = foundCls.name;
                linkedBab = "Bab 1";
            }
        }

        const pemDB = getPemahamanDB();
        let savedId = editId;

        if (editId) {
            const idx = pemDB.findIndex(i => i.id === editId);
            if (idx !== -1) {
                pemDB[idx].title = title;
                pemDB[idx].desc = desc;
                pemDB[idx].category = category;
                pemDB[idx].linkedClassId = linkedClassId;
                pemDB[idx].linkedClassName = linkedClassName;
                pemDB[idx].linkedBab = linkedBab;
                if (options.length > 0) pemDB[idx].options = options;
                pemDB[idx].correctIndex = correctIndex;
                if (flashcardBack) pemDB[idx].flashcardBack = flashcardBack;
                pemDB[idx].difficulty = currentMentorBuilderDifficulty;
                pemDB[idx].isDraft = isDraft;
                pemDB[idx].items = mentorBuilderItems.map(it => ({ ...it }));
                pemDB[idx].mediaUrl = primaryItem.mediaUrl || "";
            }
            showMentorToast("Perubahan Disimpan!", `Perubahan butir soal '${type}' (${mentorBuilderItems.length} item) berhasil disimpan.`, "success");
        } else {
            savedId = "pm_" + Date.now();
            const newObj = {
                id: savedId,
                type: type,
                title: title,
                desc: desc,
                category: category,
                linkedClassId: linkedClassId,
                linkedClassName: linkedClassName,
                linkedBab: linkedBab,
                options: options,
                correctIndex: correctIndex,
                flashcardBack: flashcardBack,
                difficulty: currentMentorBuilderDifficulty,
                isDraft: isDraft,
                items: mentorBuilderItems.map(it => ({ ...it })),
                mediaUrl: primaryItem.mediaUrl || "",
                date: "Hari ini"
            };
            pemDB.unshift(newObj);
            showMentorToast("Soal Ditambahkan!", `Butir soal '${type}' (${mentorBuilderItems.length} item) berhasil ditambahkan ke Bank Soal.`, "success");
        }

        savePemahamanDB(pemDB);
        closeDedicatedMentorBuilderSoal(savedId);
        renderMentorPemahamanCards();
    };

    window.handleMentorBuilderTambahItem = function() {
        syncFormToActiveMentorItem();
        const pType = document.getElementById("mentorBuilderCurrentType")?.value || "Pilihan Ganda";
        const newItem = createDefaultMentorBuilderItem(pType, null);
        // Clear sample text on newly appended items so user gets a clean new item
        if (pType === "Pilihan Ganda") newItem.question = `Pertanyaan Butir #${mentorBuilderItems.length + 1}`;
        else if (pType === "Checkpoint") newItem.question = `Pertanyaan Refleksi #${mentorBuilderItems.length + 1}`;
        else if (pType === "Flash Card") { newItem.front = `Istilah #${mentorBuilderItems.length + 1}`; newItem.back = "Penjelasan definisi istilah..."; }
        else if (pType === "Tugas") newItem.petunjuk = `Kriteria / Tahapan #${mentorBuilderItems.length + 1}: Uraikan langkah analisis...`;

        mentorBuilderItems.push(newItem);
        mentorBuilderActiveIdx = mentorBuilderItems.length - 1;
        loadActiveMentorItemToForm();
        const unitLabel = pType === "Flash Card" ? "Kartu" : (pType === "Tugas" ? "Kriteria" : "Butir");
        showMentorToast(`${unitLabel} #${mentorBuilderItems.length} Ditambahkan`, `Anda sekarang mengedit ${unitLabel} #${mentorBuilderItems.length}.`, "success");
    };

    window.handleMentorBuilderDuplicate = function() {
        syncFormToActiveMentorItem();
        const pType = document.getElementById("mentorBuilderCurrentType")?.value || "Pilihan Ganda";
        const current = mentorBuilderItems[mentorBuilderActiveIdx];
        if (!current) return;

        const cloned = JSON.parse(JSON.stringify(current));
        if (pType === "Pilihan Ganda" || pType === "Checkpoint") cloned.question = (cloned.question || "") + " (Salinan)";
        else if (pType === "Flash Card") cloned.front = (cloned.front || "") + " (Salinan)";
        else if (pType === "Tugas") cloned.petunjuk = (cloned.petunjuk || "") + " (Salinan)";

        mentorBuilderItems.splice(mentorBuilderActiveIdx + 1, 0, cloned);
        mentorBuilderActiveIdx = mentorBuilderActiveIdx + 1;
        loadActiveMentorItemToForm();
        showMentorToast("Butir Diduplikasi", `Salinan berhasil dibuat pada posisi #${mentorBuilderActiveIdx + 1}.`, "success");
    };

    window.handleMentorBuilderHapus = function() {
        const pType = document.getElementById("mentorBuilderCurrentType")?.value || "Pilihan Ganda";
        if (mentorBuilderItems.length > 1) {
            confirmMentorAction({
                title: `Hapus Item #${mentorBuilderActiveIdx + 1}?`,
                message: `Item ini akan dihapus dari daftar ${pType} (sisa ${mentorBuilderItems.length - 1} item).`,
                okText: "Ya, Hapus Item",
                isDanger: true,
                onConfirm: () => {
                    mentorBuilderItems.splice(mentorBuilderActiveIdx, 1);
                    if (mentorBuilderActiveIdx >= mentorBuilderItems.length) {
                        mentorBuilderActiveIdx = mentorBuilderItems.length - 1;
                    }
                    loadActiveMentorItemToForm();
                    showMentorToast("Item Dihapus", "Item berhasil dihapus dari builder.", "warning");
                }
            });
            return;
        }

        confirmMentorAction({
            title: "Reset Builder Soal?",
            message: "Apakah Anda yakin ingin mengosongkan seluruh isian & lampiran gambar pada builder ini?",
            okText: "Ya, Reset Isian",
            isDanger: true,
            onConfirm: () => {
                const titleInput = document.getElementById("inputMentorBuilderTitle");
                if (titleInput) titleInput.value = "";
                const blank = createDefaultMentorBuilderItem(pType, { question: "", front: "", back: "", petunjuk: "", rubrik: "", explanation: "", mediaUrl: "", mediaName: "" });
                if (pType === "Pilihan Ganda") {
                    blank.question = "";
                    blank.options = [
                        { text: "", isCorrect: true },
                        { text: "", isCorrect: false },
                        { text: "", isCorrect: false },
                        { text: "", isCorrect: false }
                    ];
                }
                mentorBuilderItems = [blank];
                mentorBuilderActiveIdx = 0;
                loadActiveMentorItemToForm();
                showMentorToast("Builder Direset", "Seluruh isian soal & gambar telah dikosongkan.", "info");
            }
        });
    };

    window.clearMentorBuilderMedia = function() {
        const activeItem = mentorBuilderItems[mentorBuilderActiveIdx];
        if (activeItem) {
            activeItem.mediaUrl = "";
            activeItem.mediaName = "";
        }
        const fileInp = document.getElementById("inputMentorBuilderMediaFile");
        if (fileInp) fileInp.value = "";
        updateMentorBuilderMediaUI(activeItem);
        updateLiveMentorPhonePreview();
        showMentorToast("Lampiran Dihapus", "Gambar lampiran telah dihapus dari butir ini.", "info");
    };

    window.handleMentorBuilderMediaUpload = function(input) {
        if (!input || !input.files || input.files.length === 0) return;
        const file = input.files[0];
        if (file.size > 2 * 1024 * 1024) {
            showMentorToast("Ukuran Terlalu Besar", "Maksimal ukuran gambar/lampiran adalah 2MB.", "warning");
            return;
        }
        const activeItem = mentorBuilderItems[mentorBuilderActiveIdx];
        const reader = new FileReader();
        reader.onload = (ev) => {
            if (activeItem) {
                activeItem.mediaUrl = ev.target.result;
                activeItem.mediaName = file.name;
            }
            updateMentorBuilderMediaUI(activeItem);
            updateLiveMentorPhonePreview();
            showMentorToast("Gambar Ditambahkan", `Lampiran '${file.name}' tampil di pratinjau peserta.`, "success");
        };
        reader.readAsDataURL(file);
    };

    // Compatibility alias agar caller lama tetap menuju dedicated builder
    window.openModalMentorFormPemahaman = function(data) {
        openDedicatedMentorBuilderSoal(data && data.type ? data.type : "Pilihan Ganda", data && data.id ? data : null);
    };

    window.editMentorPemahamanItem = function(id) {
        const pemDB = getPemahamanDB();
        const item = pemDB.find(i => i.id === id);
        if (item) openDedicatedMentorBuilderSoal(item.type, item);
    };

    window.deleteMentorPemahamanItem = function(id) {
        confirmMentorAction({
            title: "Hapus Butir Soal?",
            message: "Apakah Anda yakin ingin menghapus butir soal ini dari Bank Soal?",
            okText: "Ya, Hapus Soal",
            isDanger: true,
            onConfirm: () => {
                let pemDB = getPemahamanDB();
                pemDB = pemDB.filter(i => i.id !== id);
                savePemahamanDB(pemDB);
                showMentorToast("Soal Dihapus", "Butir soal berhasil dihapus dari Bank Soal.", "success");
                renderMentorPemahamanCards();
            }
        });
    };

    // Modal Preview Pemahaman Interaktif
    const modalMentorPreviewPemahaman = document.getElementById("modalMentorPreviewPemahaman");
    window.previewMentorPemahamanItem = function(id) {
        const pemDB = getPemahamanDB();
        const item = pemDB.find(i => i.id === id);
        if (!item || !modalMentorPreviewPemahaman) return;

        const titleEl = document.getElementById("previewMentorPemahamanTitle");
        const iconEl = document.getElementById("previewMentorPemahamanIcon");
        const tagEl = document.getElementById("previewMentorPemahamanTag");
        const bodyEl = document.getElementById("previewMentorPemahamanBody");
        if (!bodyEl) return;

        titleEl.textContent = item.title;
        tagEl.textContent = item.linkedClassName ? `ðŸ”— Terkait di ${item.linkedClassName}` : `ðŸ“„ Draf Bebas (Belum Tertaut)`;

        if (item.type === "Flash Card") {
            iconEl.textContent = "ðŸŽ´";
            bodyEl.innerHTML = `
                <div class="flashcard-3d-scene" onclick="this.querySelector('.flashcard-3d-box').classList.toggle('flipped')">
                    <div class="flashcard-3d-box">
                        <div class="flashcard-face front">
                            <span style="font-size:32px; margin-bottom:8px;">ðŸ’¡</span>
                            <h3 style="font-size:16px; font-weight:900; margin:0 0 6px 0;">${escapeHtml(item.title)}</h3>
                            <p style="font-size:12.5px; opacity:0.9; margin:0;">${escapeHtml(item.desc)}</p>
                            <span style="margin-top:14px; font-size:10.5px; font-weight:800; background:rgba(255,255,255,0.2); padding:3px 10px; border-radius:999px;">ðŸ”„ Ketuk Kartu Untuk Membalik</span>
                        </div>
                        <div class="flashcard-face back">
                            <span style="font-size:32px; margin-bottom:8px;">ðŸŽ¯</span>
                            <h4 style="font-size:14px; font-weight:900; margin:0 0 6px 0; color:var(--primary);">Penjelasan &amp; Definisi:</h4>
                            <p style="font-size:12.5px; line-height:1.5; margin:0; white-space:pre-line;">${escapeHtml(item.flashcardBack || 'Definisi konsep penting.')}</p>
                            <span style="margin-top:14px; font-size:10.5px; font-weight:800; color:var(--text-muted);">ðŸ”„ Ketuk Lagi Untuk Membalik Sisi Muka</span>
                        </div>
                    </div>
                </div>
            `;
        } else if (item.type === "Pilihan Ganda") {
            iconEl.textContent = "ðŸ“";
            const options = item.options || ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"];
            let optHtml = "";
            options.forEach((opt, idx) => {
                const isCorrect = (idx === (item.correctIndex || 0));
                optHtml += `
                    <div class="quiz-preview-option" onclick="this.parentElement.querySelectorAll('.quiz-preview-option').forEach(el=>el.style.borderColor='var(--border-color)'); this.style.borderColor='${isCorrect ? '#10b981' : '#ef4444'}'; showMentorToast('${isCorrect ? 'Jawaban Benar! âœ”' : 'Kurang Tepat âœ–'}', '${isCorrect ? 'Pilihan Anda sudah tepat sesuai kunci jawaban.' : 'Opsi ini bukan jawaban yang benar, silakan tinjau kembali.'}', '${isCorrect ? 'success' : 'error'}')" style="display:flex; align-items:center; gap:10px; padding:10px 14px; border:1.5px solid var(--border-color); border-radius:10px; background:var(--bg-page); cursor:pointer; font-size:12.5px; font-weight:700; transition:all 0.15s ease; margin-bottom:8px;">
                        <span style="width:22px; height:22px; border-radius:50%; background:var(--bg-card); display:flex; align-items:center; justify-content:center; font-size:11px; border:1px solid var(--border-color);">${String.fromCharCode(65 + idx)}</span>
                        <span>${escapeHtml(opt)}</span>
                    </div>
                `;
            });
            bodyEl.innerHTML = `
                <div style="font-size:13px; font-weight:800; color:var(--text-main); margin-bottom:12px; line-height:1.5;">${escapeHtml(item.desc)}</div>
                <div style="display:flex; flex-direction:column;">${optHtml}</div>
                <div style="font-size:11px; color:var(--text-muted); margin-top:6px; font-style:italic;">ðŸ’¡ Simulasi kuis interaktif: Klik salah satu opsi di atas untuk menguji penilaian langsung.</div>
            `;
        } else if (item.type === "Checkpoint") {
            iconEl.textContent = "ðŸ“";
            bodyEl.innerHTML = `
                <div style="background:var(--bg-page); border:1.5px solid rgba(245, 158, 11, 0.3); border-radius:14px; padding:18px;">
                    <span style="font-size:11px; font-weight:800; color:#d97706; text-transform:uppercase;">ðŸ“ Checkpoint Evaluasi Syarat Kelulusan Bab</span>
                    <h4 style="font-size:15px; font-weight:900; color:var(--text-main); margin:6px 0 10px 0;">${escapeHtml(item.title)}</h4>
                    <p style="font-size:12.5px; color:var(--text-muted); line-height:1.5;">${escapeHtml(item.desc)}</p>
                    <div style="margin-top:14px; padding:10px; border-radius:8px; background:rgba(245, 158, 11, 0.08); font-size:11.5px; font-weight:700; color:#b45309;">
                        Mahasiswa wajib menyelesaikan dan mencapai nilai ambang batas pada checkpoint ini sebelum gembok bab berikutnya terbuka.
                    </div>
                </div>
            `;
        } else {
            iconEl.textContent = "ðŸ“‹";
            bodyEl.innerHTML = `
                <div style="background:var(--bg-page); border:1.5px solid rgba(16, 185, 129, 0.3); border-radius:14px; padding:18px;">
                    <span style="font-size:11px; font-weight:800; color:#059669; text-transform:uppercase;">ðŸ“‹ Tugas Praktik &amp; Analisis Kasus</span>
                    <h4 style="font-size:15px; font-weight:900; color:var(--text-main); margin:6px 0 10px 0;">${escapeHtml(item.title)}</h4>
                    <p style="font-size:12.5px; color:var(--text-muted); line-height:1.5;">${escapeHtml(item.desc)}</p>
                    <div style="margin-top:14px; padding:10px; border-radius:8px; background:rgba(16, 185, 129, 0.08); font-size:11.5px; font-weight:700; color:#047857;">
                        Mahasiswa mengumpulkan dokumen PDF atau tautan analisis mandiri untuk dinilai langsung oleh mentor pengampu (Bobot: 30% OBE).
                    </div>
                </div>
            `;
        }

        modalMentorPreviewPemahaman.style.display = "flex";
    };

    window.closeModalMentorPreviewPemahaman = function() {
        if (modalMentorPreviewPemahaman) modalMentorPreviewPemahaman.style.display = "none";
    };

    // ================= 9. TAMBAH MATERI UNGGAHAN =================
    const selectMentorTargetKelas = document.getElementById("selectMentorTargetKelas");
    const inputMentorVideoTitle = document.getElementById("inputMentorVideoTitle");
    const inputMentorVideoDesc = document.getElementById("inputMentorVideoDesc");
    const btnMentorUploadVideo = document.getElementById("btnMentorUploadVideo");

    function populateClassSelectDropdown() {
        if (!selectMentorTargetKelas) return;
        selectMentorTargetKelas.innerHTML = "";
        db = getKurikulumData();
        (db.classes || []).forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.id;
            opt.textContent = `${c.name} (Kode: ${c.code || 'KLS'})`;
            selectMentorTargetKelas.appendChild(opt);
        });
    }

    if (btnMentorUploadVideo) {
        btnMentorUploadVideo.addEventListener("click", async () => {
            const title = (inputMentorVideoTitle ? inputMentorVideoTitle.value : "").trim();
            if (!title) {
                showMentorToast("Validasi Formulir", "Mohon masukkan judul video materi.", "warning");
                return;
            }

            const targetClassId = selectMentorTargetKelas.value;
            db = getKurikulumData();
            const targetClass = (db.classes || []).find(c => c.id === targetClassId);
            if (!targetClass) return;

            if (!targetClass.chapters || targetClass.chapters.length === 0) {
                targetClass.chapters = [{ id: "bab_1", title: "Bab 1: Materi Awal", parts: [] }];
            }

            const fileInput = document.getElementById("inputMentorFileVideo");
            let fileUrl = "";
            if (fileInput && fileInput.files && fileInput.files[0]) {
                btnMentorUploadVideo.disabled = true;
                btnMentorUploadVideo.textContent = "â³ Mengunggah ke Cloudinary...";
                try {
                    if (typeof CloudService !== "undefined" && typeof CloudService.uploadToCloudinary === "function") {
                        fileUrl = await CloudService.uploadToCloudinary(fileInput.files[0]);
                    } else {
                        throw new Error("CloudService Cloudinary belum aktif.");
                    }
                } catch (err) {
                    btnMentorUploadVideo.disabled = false;
                    btnMentorUploadVideo.textContent = "Unggah & Simpan ke Kelas";
                    showMentorToast("Upload Gagal", err.message || "Gagal mengunggah video ke Cloudinary CDN.", "error");
                    return;
                }
                btnMentorUploadVideo.disabled = false;
                btnMentorUploadVideo.textContent = "Unggah & Simpan ke Kelas";
            }

            if (!fileUrl && window.IS_ZERO_STATE) {
                showMentorToast("Video Wajib Diunggah", "Pilih berkas materi untuk diunggah ke Cloudinary.", "warning");
                return;
            }
            if (!fileUrl) fileUrl = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
            fileUrl = CloudService?.optimizeCloudinaryUrl ? CloudService.optimizeCloudinaryUrl(fileUrl, "video") : fileUrl;

            targetClass.chapters[0].parts.push({
                id: "p_" + Date.now(),
                type: "video",
                title: title,
                desc: (inputMentorVideoDesc ? inputMentorVideoDesc.value : "").trim(),
                duration: "1:15",
                videoUrl: fileUrl
            });

            saveKurikulumData(db);
            const synced = CloudService?.syncClassModulesToSupabase ? await CloudService.syncClassModulesToSupabase(targetClass) : true;
            if (!synced) showMentorToast("Sinkronisasi Gagal", "Video tersimpan lokal, tetapi belum berhasil dikirim ke Supabase.", "warning");
            showMentorToast("Video Berhasil Diunggah!", `Video "${title}" berhasil diunggah ke kelas "${targetClass.name}"!`, "success");
            inputMentorVideoTitle.value = "";
            inputMentorVideoDesc.value = "";
            if (fileInput) fileInput.value = "";
            selectedClass = targetClass;
            openClassDetailSyllabus(targetClass);
        });
    }

    // ================= 10. EXPLORE & MODERASI REELS MICROLEARNING (FASE 4) =================
    let currentMentorReelsFilter = "all_approved";
    let currentMentorReelsSearchQuery = "";

    window.switchMentorUploadMode = function(mode) {
        const tabReels = document.getElementById("tabModeUnggahReels");
        const tabKurikulum = document.getElementById("tabModeUnggahKurikulum");
        const paneReels = document.getElementById("paneUploadReelsContainer");
        const paneKurikulum = document.getElementById("paneUploadKurikulumContainer");

        if (mode === "reels") {
            if (tabReels) tabReels.classList.add("active");
            if (tabKurikulum) tabKurikulum.classList.remove("active");
            if (paneReels) paneReels.style.display = "block";
            if (paneKurikulum) paneKurikulum.style.display = "none";
        } else {
            if (tabKurikulum) tabKurikulum.classList.add("active");
            if (tabReels) tabReels.classList.remove("active");
            if (paneKurikulum) paneKurikulum.style.display = "block";
            if (paneReels) paneReels.style.display = "none";
            populateClassSelectDropdown();
        }
    };

    window.filterMentorReelsCategory = function(cat) {
        currentMentorReelsFilter = cat;
        const chipsContainer = document.getElementById("containerFilterReelsChips");
        if (chipsContainer) {
            chipsContainer.querySelectorAll(".pemahaman-filter-tag").forEach(b => {
                if (b.getAttribute("data-filter") === cat) b.classList.add("active");
                else b.classList.remove("active");
            });
        }
        renderMentorExplore();
    };

    window.onMentorReelsSearchChange = function() {
        const input = document.getElementById("inputSearchMentorReels");
        currentMentorReelsSearchQuery = input ? input.value.trim().toLowerCase() : "";
        renderMentorExplore();
    };

    window.handleMentorReelsFileUpload = function(input) {
        if (!input || !input.files || input.files.length === 0) return;
        const file = input.files[0];

        // Validasi Ketat Format & Ukuran Maksimal 50MB
        const MAX_BYTES = 50 * 1024 * 1024; // 50MB
        const validTypes = ["video/mp4", "video/webm", "video/quicktime"];
        const validExtensions = [".mp4", ".webm", ".mov"];
        const hasValidExt = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

        if (!validTypes.includes(file.type) && !hasValidExt) {
            showMentorToast("Format Ditolak", "Format video harus berupa MP4, WebM, atau MOV.", "error");
            input.value = "";
            pendingMentorReelsFile = null;
            return;
        }

        if (file.size > MAX_BYTES) {
            const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
            showMentorToast("Ukuran Terlalu Besar", `Ukuran berkas (${sizeMB} MB) melebihi batas maksimal 50 MB.`, "error");
            input.value = "";
            pendingMentorReelsFile = null;
            return;
        }

        pendingMentorReelsFile = file;
        const urlInput = document.getElementById("inputReelsVideoUrl");
        if (urlInput) {
            urlInput.value = "";
            urlInput.placeholder = `File dipilih: ${escapeHTML(file.name)} (siap diunggah)`;
        }
        showMentorToast("Berkas Valid", `File '${escapeHTML(file.name)}' siap diunggah ke Cloudinary CDN.`, "info");
    };

    window.submitMentorReelsVideo = async function() {
        const titleInput = document.getElementById("inputReelsTitle");
        const catSelect = document.getElementById("selectReelsCategory");
        const descInput = document.getElementById("inputReelsDesc");
        const tagInput = document.getElementById("inputReelsHashtag");
        const urlInput = document.getElementById("inputReelsVideoUrl");

        const title = (titleInput?.value || "").trim();
        if (!title) {
            showMentorToast("Validasi Formulir", "Judul konten reels wajib diisi!", "warning");
            return;
        }

        const category = catSelect?.value || "Advokasi & Kebijakan";
        const desc = (descInput?.value || "").trim();
        const hashtag = (tagInput?.value || "").trim() || "#hhiacademy #edukasi";
        let videoUrl = (urlInput?.value || "").trim();

        if (pendingMentorReelsFile) {
            showMentorToast("Mengunggah...", "Mengirim video ke Cloudinary CDN...", "info");
            try {
                if (typeof CloudService !== "undefined" && typeof CloudService.uploadToCloudinary === "function") {
                    videoUrl = await CloudService.uploadToCloudinary(pendingMentorReelsFile, (pct) => {
                        showMentorToast("Mengunggah Video...", `Progres unggah: ${pct}%`, "info");
                    });
                    pendingMentorReelsFile = null;
                } else {
                    throw new Error("CloudService Cloudinary belum siap.");
                }
            } catch (err) {
                showMentorToast("Gagal Upload Cloudinary", err.message || "Video gagal diunggah ke Cloudinary CDN.", "error");
                return;
            }
        }

        if (videoUrl && videoUrl.startsWith("blob:")) {
            showMentorToast("URL Sementara Ditolak", "Harap unggah file atau gunakan URL video Cloudinary valid.", "warning");
            return;
        }

        if (!videoUrl && window.IS_ZERO_STATE) {
            showMentorToast("Video Wajib Diunggah", "Unggah file video ke Cloudinary sebelum menyimpan materi.", "warning");
            return;
        }
        if (!videoUrl) videoUrl = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
        videoUrl = CloudService?.optimizeCloudinaryUrl ? CloudService.optimizeCloudinaryUrl(videoUrl, "video") : videoUrl;

        const mentorName = syncCurrentMentorProfile();

        const rawReels = JSON.parse(localStorage.getItem(VIDEOS_KEY) || localStorage.getItem("HHI_SHARED_VIDEOS") || "[]");
        const newReel = {
            id: "vid_" + Date.now(),
            title: title,
            description: desc || "Konten video pembelajaran microlearning format 9:16 Hilal Hilmawan Institute.",
            category: category,
            hashtag: hashtag,
            videoUrl: videoUrl,
            mentor: mentorName,
            mentorName: mentorName,
            mentorHandle: "@" + mentorName.toLowerCase().replace(/[^a-z0-9]/g, "_"),
            status: "pending", // Masuk antrean moderasi Super Admin!
            alasanTolak: "",
            likes: 0,
            comments: [],
            created_at: new Date().toISOString()
        };

        rawReels.unshift(newReel);
        localStorage.setItem(VIDEOS_KEY, JSON.stringify(rawReels));
        localStorage.setItem("HHI_SHARED_VIDEOS", JSON.stringify(rawReels));
        if (typeof CloudService !== "undefined" && typeof CloudService.saveVideoToSupabase === "function") {
            await CloudService.saveVideoToSupabase(newReel);
        }

        // Reset form
        if (titleInput) titleInput.value = "";
        if (descInput) descInput.value = "";
        if (tagInput) tagInput.value = "";
        if (urlInput) urlInput.value = "";

        showMentorToast("Reels Dikirim ke Moderasi!", "Video berhasil dikirim ke Super Admin untuk proses kurasi dan verifikasi.", "success");

        // Alihkan tampilan ke viewExplore tab mine_pending
        switchMentorView("viewExplore");
        filterMentorReelsCategory("mine_pending");
    };

    // ================= CONTROLLER EKSPLORASI TIKTOK FEED (TRUE NATIVE SNAP-SCROLL) =================
    function formatReelsTime(sec) {
        if (isNaN(sec) || sec < 0) sec = 0;
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
    }

    const mentorReelsSeedList = [
        {
            id: "reel_1",
            title: "Desain UI Mobile Reels - Cara layout microlearning vertikal responsif #uiux #design",
            pov: "POV:\nBelajar\nUI Mobile Reels",
            authorHandle: "@hilal_institute",
            authorName: "Hilal Hilmawan Institute",
            likes: "155K",
            likesCount: 155000,
            comments: "5.7K",
            shares: "11K",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
            liked: false,
            bookmarked: false,
            following: false
        },
        {
            id: "reel_2",
            title: "01 Pengantar Konstitusi Dasar - Fondasi Tata Kelola Negara Republik Indonesia #tatakelola #hhiacademy",
            pov: "POV:\nMemahami\nKonstitusi RI",
            authorHandle: "@badra_tatakelola",
            authorName: "Ir. H. Badra",
            likes: "89.4K",
            likesCount: 89400,
            comments: "2.1K",
            shares: "4.3K",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
            liked: false,
            bookmarked: false,
            following: false
        },
        {
            id: "reel_3",
            title: "Tips Animasi Like & Komentar Interaktif di HTML5, CSS Grid, & Web Animations API #frontend #css",
            pov: "POV:\nBikin Animasi\nMicro-Interactions",
            authorHandle: "@frontend_master",
            authorName: "Frontend Master HHI",
            likes: "112K",
            likesCount: 112000,
            comments: "3.4K",
            shares: "8.2K",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
            liked: false,
            bookmarked: false,
            following: false
        },
        {
            id: "reel_4",
            title: "Studi Kasus Advokasi Publik di Daerah - Pelajaran Praktik Nyata Kebijakan Publik #kebijakan #pemda",
            pov: "POV:\nStudi Kasus\nAdvokasi Daerah",
            authorHandle: "@badra_tatakelola",
            authorName: "Ir. H. Badra",
            likes: "46.2K",
            likesCount: 46200,
            comments: "1.4K",
            shares: "2.8K",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
            liked: false,
            bookmarked: false,
            following: false
        }
    ];

    function getCombinedReelsList() {
        const likedKeys = JSON.parse(localStorage.getItem("HHI_LIKED_REELS") || "{}");
        const savedKeys = JSON.parse(localStorage.getItem("HHI_SAVED_REELS") || "{}");
        const followKeys = JSON.parse(localStorage.getItem("HHI_FOLLOWED_MENTORS") || "{}");
        const dbVideos = getMentorVideosDB();

        const customReels = dbVideos.map(v => ({
            id: v.id,
            title: v.title + " " + (v.hashtag || "#hhiacademy"),
            pov: "POV:\nMateri Kelas\n" + (v.title.length > 18 ? v.title.substring(0, 16) + '...' : v.title),
            authorHandle: v.mentorHandle || "@mentor_hhi",
            authorName: v.mentor || v.mentorName || "Mentor",
            likes: (v.likes || 12) + " Suka",
            likesCount: v.likes || 12,
            comments: "320",
            shares: "58",
            videoUrl: v.videoUrl,
            liked: !!likedKeys[v.id],
            bookmarked: !!savedKeys[v.id],
            following: !!followKeys[v.mentorHandle || "@mentor_hhi"]
        }));

        const seeds = window.IS_ZERO_STATE ? [] : mentorReelsSeedList.map(s => ({
            ...s,
            liked: !!likedKeys[s.id] || s.liked,
            bookmarked: !!savedKeys[s.id] || s.bookmarked,
            following: !!followKeys[s.authorHandle] || s.following
        }));

        return [...customReels, ...seeds];
    }

    let activeTikTokObserver = null;
    let globalActiveReelId = null;

    window.renderTikTokReelsFeed = function() {
        const feedContainer = document.getElementById("mentorTikTokFeed");
        if (!feedContainer) return;

        const allReels = getCombinedReelsList();
        feedContainer.innerHTML = allReels.map((r, idx) => `
            <div class="tiktok-slide" data-id="${r.id}" data-index="${idx}" id="slideReel_${r.id}">
                <div class="reels-viewport-box ${r.orientation === 'landscape' ? 'is-landscape' : ''}" id="viewport_${r.id}">
                    <!-- Video Utama Adaptif (object-contain dengan background hitam & Lazy Buffer Recycling) -->
                    <video id="video_${r.id}" class="reels-video-element" data-src="${r.videoUrl}" ${idx <= 1 ? `src="${r.videoUrl}"` : ''} preload="${idx <= 1 ? 'metadata' : 'none'}" playsinline loop ${idx === 0 ? '' : 'muted'} onclick="togglePlayPauseReelById('${r.id}')" ondblclick="onReelDoubleTapById('${r.id}', event)"></video>

                    <!-- Big Pop Heart saat Double Click -->
                    <div id="popHeart_${r.id}" class="big-pop-heart" style="display:none;">â¤ï¸</div>

                    <!-- Big Play Icon Overlay saat Pause -->
                    <div id="centerPlay_${r.id}" onclick="togglePlayPauseReelById('${r.id}')" style="position:absolute; width:68px; height:68px; border-radius:50%; background:rgba(0,0,0,0.55); backdrop-filter:blur(6px); color:#ffffff; display:none; align-items:center; justify-content:center; font-size:26px; cursor:pointer; z-index:8; border:1.5px solid rgba(255,255,255,0.3);">
                        â–¶
                    </div>

                    <!-- Floating Action Column di Kanan -->
                    <div class="reels-floating-actions">
                        <!-- Like Button -->
                        <div style="display:flex; flex-direction:column; align-items:center;">
                            <button type="button" class="reels-action-circle" id="btnLike_${r.id}" onclick="toggleLikeReelById('${r.id}')" style="${r.liked ? 'transform:scale(1.15); filter:drop-shadow(0 0 8px #ef4444); color:#ef4444;' : ''}" title="Sukai Video">â¤ï¸</button>
                            <span class="reels-action-label" id="lblLikes_${r.id}">${r.likes}</span>
                        </div>
                        <!-- Comment Button -->
                        <div style="display:flex; flex-direction:column; align-items:center;">
                            <button type="button" class="reels-action-circle" onclick="openMentorReelComments('${r.id}')" title="Komentar">ðŸ’¬</button>
                            <span class="reels-action-label">${r.comments}</span>
                        </div>
                        <!-- Bookmark / Share Button -->
                        <div style="display:flex; flex-direction:column; align-items:center;">
                            <button type="button" class="reels-action-circle" id="btnBookmark_${r.id}" onclick="toggleBookmarkReelById('${r.id}')" style="${r.bookmarked ? 'background:#f59e0b; color:#ffffff;' : ''}" title="Simpan / Bookmark Video">ðŸ”–</button>
                            <span class="reels-action-label">${r.shares}</span>
                        </div>
                    </div>

                    <!-- Sisi Kiri Bawah: Kreator, Follow, & Deskripsi (Foto 2) -->
                    <div class="reels-bottom-info">
                        <div class="reels-author-row">
                            <div style="width:34px; height:34px; border-radius:50%; background:#ffffff; overflow:hidden; border:1.5px solid #ffffff; display:flex; align-items:center; justify-content:center;">
                                <img src="../logo_hilal_yellow.png" alt="Avatar" style="width:100%; height:100%; object-fit:cover;">
                            </div>
                            <span class="reels-author-handle">${escapeHtml(r.authorHandle)}</span>
                            <button type="button" class="btn-reels-follow" id="btnFollow_${r.id}" onclick="toggleFollowAuthorByHandle('${r.authorHandle}')" style="${r.following ? 'background:#334155;' : 'background:#ef4444;'}">${r.following ? 'âœ“ Mengikuti' : 'Ikuti'}</button>
                        </div>
                        <div class="reels-caption-text">${escapeHtml(r.title)}</div>
                    </div>

                    <!-- Scrubber Timeline & Player Controls Bawah (Foto 2) -->
                    <div class="reels-timeline-bar-wrap">
                        <input type="range" class="reels-scrub-input" id="scrub_${r.id}" min="0" max="100" value="0" step="0.1" oninput="onScrubReelById('${r.id}', this.value)">
                        <div class="reels-controls-row">
                            <div style="display:flex; align-items:center; gap:8px;">
                                <button type="button" onclick="togglePlayPauseReelById('${r.id}')" id="btnPlayPause_${r.id}" style="background:none; border:none; color:#ffffff; font-size:13px; cursor:pointer;">âšâš</button>
                                <span id="timeLbl_${r.id}">00:00 / 01:17</span>
                            </div>
                            <div style="display:flex; align-items:center; gap:12px;">
                                <label style="display:flex; align-items:center; gap:6px; cursor:pointer; font-size:11px;">
                                    <span>Gulir otomatis</span>
                                    <input type="checkbox" id="chkAutoScroll_${r.id}" checked style="accent-color:#10b981; cursor:pointer;">
                                </label>
                                <button type="button" onclick="cycleSpeedReelById('${r.id}')" id="btnSpeed_${r.id}" style="background:none; border:none; color:#ffffff; font-weight:800; cursor:pointer; font-size:11px;">1.0x</button>
                                <button type="button" onclick="showMentorToast('Subtitle (CC)', 'Subtitle otomatis bahasa Indonesia aktif.', 'info')" style="background:none; border:1px solid rgba(255,255,255,0.4); border-radius:4px; padding:1px 5px; color:#ffffff; font-size:10px; cursor:pointer;">CC</button>
                                <button type="button" onclick="toggleMuteReelById('${r.id}')" id="btnMute_${r.id}" style="background:none; border:none; color:#ffffff; font-size:13px; cursor:pointer;">ðŸ”Š</button>
                                <button type="button" onclick="showMentorToast('Opsi Video', 'Format 9:16 Cloudinary siap pakai.', 'info')" style="background:none; border:none; color:#ffffff; font-size:13px; cursor:pointer;">â€¢â€¢â€¢</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join("");

        // Inisialisasi IntersectionObserver dengan DOM Video Recycling / Lazy Buffer
        if (activeTikTokObserver) activeTikTokObserver.disconnect();

        activeTikTokObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                    const activeSlide = entry.target;
                    const reelId = activeSlide.dataset.id;
                    const currentIdx = parseInt(activeSlide.dataset.index, 10) || 0;
                    globalActiveReelId = reelId;

                    // Lakukan Lazy Buffer Recycling ke seluruh slide
                    const allSlides = document.querySelectorAll(".tiktok-slide");
                    allSlides.forEach(slide => {
                        const sIdx = parseInt(slide.dataset.index, 10) || 0;
                        const sId = slide.dataset.id;
                        const sVid = document.getElementById("video_" + sId);
                        const sPlayBtn = document.getElementById("btnPlayPause_" + sId);
                        const sCenter = document.getElementById("centerPlay_" + sId);
                        if (!sVid) return;

                        const distance = Math.abs(sIdx - currentIdx);
                        if (distance <= 1) {
                            // Jarak dekat (slide saat ini, 1 sebelum, 1 sesudah): Pasang src jika belum ada
                            const targetSrc = sVid.getAttribute("data-src");
                            if (targetSrc && (!sVid.getAttribute("src") || sVid.src === "")) {
                                sVid.src = targetSrc;
                                sVid.load();
                            }
                            if (distance === 0) {
                                // Slide aktif: Putar video
                                sVid.play().catch(e => console.log("Play interrupted:", e));
                                if (sPlayBtn) sPlayBtn.textContent = "âšâš";
                                if (sCenter) sCenter.style.display = "none";
                            } else {
                                // Buffer tetangga: Pause agar tidak bersuara bersamaan
                                if (!sVid.paused) sVid.pause();
                            }
                        } else {
                            // Jarak jauh (> 1 slide): Bersihkan buffer RAM video secara agresif
                            if (!sVid.paused) sVid.pause();
                            if (sVid.getAttribute("src") || sVid.src) {
                                sVid.removeAttribute("src");
                                sVid.load(); // Membebaskan memori RAM/buffer hardware
                            }
                            if (sPlayBtn) sPlayBtn.textContent = "â–¶";
                            if (sCenter) sCenter.style.display = "flex";
                        }
                    });

                    // Infinite Scroll: Bila mendekati 2 slide terakhir dari feed, muat batch video selanjutnya secara otomatis
                    if (currentIdx >= allSlides.length - 2 && typeof loadMoreMentorReelsBatch === "function") {
                        loadMoreMentorReelsBatch();
                    }
                }
            });
        }, {
            root: feedContainer,
            threshold: 0.5
        });

        document.querySelectorAll(".tiktok-slide").forEach(slide => {
            activeTikTokObserver.observe(slide);
        });

        // Event listener timeupdate, loadedmetadata & ended untuk setiap video
        allReels.forEach(r => {
            const vid = document.getElementById("video_" + r.id);
            if (!vid) return;

            vid.addEventListener("loadedmetadata", () => {
                const isLandscape = vid.videoWidth > vid.videoHeight;
                const box = document.getElementById("viewport_" + r.id);
                if (box) {
                    box.classList.toggle("is-landscape", isLandscape);
                }
            });

            vid.addEventListener("timeupdate", () => {
                if (!vid.duration) return;
                const scrub = document.getElementById("scrub_" + r.id);
                const timeLbl = document.getElementById("timeLbl_" + r.id);
                if (scrub) scrub.value = (vid.currentTime / vid.duration) * 100;
                if (timeLbl) timeLbl.textContent = formatReelsTime(vid.currentTime) + " / " + formatReelsTime(vid.duration);
            });

            vid.addEventListener("ended", () => {
                const autoScrollChk = document.getElementById("chkAutoScroll_" + r.id);
                if (autoScrollChk && autoScrollChk.checked) {
                    scrollTikTokFeed(1);
                }
            });
        });

        // ================= WHEEL, SWIPE & KEYBOARD SCROLL ALA TIKTOK =================
        let isFeedWheelThrottled = false;
        if (!feedContainer._hasTikTokWheelAttached) {
            feedContainer._hasTikTokWheelAttached = true;

            // 1. Mouse Wheel Gestures (Snap ke video berikutnya / sebelumnya)
            feedContainer.addEventListener("wheel", (e) => {
                e.preventDefault();
                if (isFeedWheelThrottled) return;
                if (Math.abs(e.deltaY) > 20) {
                    isFeedWheelThrottled = true;
                    const dir = e.deltaY > 0 ? 1 : -1;
                    scrollTikTokFeed(dir);
                    setTimeout(() => { isFeedWheelThrottled = false; }, 420);
                }
            }, { passive: false });

            // 2. Touch Swipe Gestures (Mobile / Capacitor)
            let touchStartY = 0;
            feedContainer.addEventListener("touchstart", (e) => {
                if (e.touches && e.touches[0]) touchStartY = e.touches[0].clientY;
            }, { passive: true });

            feedContainer.addEventListener("touchend", (e) => {
                if (isFeedWheelThrottled || !e.changedTouches || !e.changedTouches[0]) return;
                const touchEndY = e.changedTouches[0].clientY;
                const diff = touchStartY - touchEndY;
                if (Math.abs(diff) > 40) {
                    isFeedWheelThrottled = true;
                    const dir = diff > 0 ? 1 : -1;
                    scrollTikTokFeed(dir);
                    setTimeout(() => { isFeedWheelThrottled = false; }, 420);
                }
            }, { passive: true });
        }
    };

    // ================= INFINITE SCROLL & REALTIME SYNC (PAGINATION) =================
    let isFetchingMoreReels = false;
    let reelsPaginationOffset = 8;

    async function loadMoreMentorReelsBatch() {
        if (isFetchingMoreReels) return;
        isFetchingMoreReels = true;

        if (typeof CloudService !== "undefined" && typeof CloudService.fetchVideosFromSupabase === "function") {
            try {
                const newVideos = await CloudService.fetchVideosFromSupabase(6, reelsPaginationOffset);
                if (newVideos && newVideos.length > 0) {
                    reelsPaginationOffset += newVideos.length;
                    const feedContainer = document.getElementById("mentorTikTokFeed");
                    if (feedContainer) {
                        const currentCount = feedContainer.querySelectorAll(".tiktok-slide").length;
                        newVideos.filter(r => !document.getElementById(`slideReel_${r.id}`)).forEach((r, idx) => {
                            const newIdx = currentCount + idx;
                            const slideEl = document.createElement("div");
                            slideEl.className = "tiktok-slide";
                            slideEl.dataset.id = r.id;
                            slideEl.dataset.index = newIdx;
                            slideEl.id = "slideReel_" + r.id;
                            slideEl.innerHTML = `
                                <div class="reels-viewport-box ${r.orientation === 'landscape' ? 'is-landscape' : ''}" id="viewport_${r.id}">
                                    <video id="video_${r.id}" class="reels-video-element" data-src="${r.videoUrl}" preload="none" playsinline loop muted onclick="togglePlayPauseReelById('${r.id}')" ondblclick="onReelDoubleTapById('${r.id}', event)"></video>
                                    <div id="popHeart_${r.id}" class="big-pop-heart" style="display:none;">â¤ï¸</div>
                                    <div id="centerPlay_${r.id}" onclick="togglePlayPauseReelById('${r.id}')" style="position:absolute; width:68px; height:68px; border-radius:50%; background:rgba(0,0,0,0.55); backdrop-filter:blur(6px); color:#ffffff; display:flex; align-items:center; justify-content:center; font-size:26px; cursor:pointer; z-index:8; border:1.5px solid rgba(255,255,255,0.3);">â–¶</div>
                                    <div class="reels-floating-actions">
                                        <div style="display:flex; flex-direction:column; align-items:center;">
                                            <button type="button" class="reels-action-circle" id="btnLike_${r.id}" onclick="toggleLikeReelById('${r.id}')">â¤ï¸</button>
                                            <span class="reels-action-label" id="lblLikes_${r.id}">${r.likes || 0}</span>
                                        </div>
                                        <div style="display:flex; flex-direction:column; align-items:center;">
                                            <button type="button" class="reels-action-circle" onclick="openMentorReelComments('${r.id}')">ðŸ’¬</button>
                                            <span class="reels-action-label">0</span>
                                        </div>
                                        <div style="display:flex; flex-direction:column; align-items:center;">
                                            <button type="button" class="reels-action-circle" id="btnBookmark_${r.id}" onclick="toggleBookmarkReelById('${r.id}')">ðŸ”–</button>
                                            <span class="reels-action-label">0</span>
                                        </div>
                                    </div>
                                    <div class="reels-bottom-info">
                                        <div class="reels-author-row">
                                            <div style="width:34px; height:34px; border-radius:50%; background:#ffffff; overflow:hidden; border:1.5px solid #ffffff; display:flex; align-items:center; justify-content:center;">
                                                <img src="../logo_hilal_yellow.png" alt="Avatar" style="width:100%; height:100%; object-fit:cover;">
                                            </div>
                                            <span class="reels-author-handle">${escapeHTML(r.author || '@mentor_hhi')}</span>
                                        </div>
                                        <div class="reels-caption-text">${escapeHTML(r.title)}</div>
                                    </div>
                                </div>
                            `;
                            feedContainer.appendChild(slideEl);
                            if (activeTikTokObserver) activeTikTokObserver.observe(slideEl);
                        });
                    }
                }
            } catch (err) {
                console.log("[MentorReels] Gagal load more video:", err);
            }
        }
        setTimeout(() => { isFetchingMoreReels = false; }, 800);
    }

    // Inisialisasi Realtime Notification & Live Interaction
    if (typeof CloudService !== "undefined" && typeof CloudService.initRealtimeNotificationListener === "function") {
        CloudService.initRealtimeNotificationListener((notif) => {
            showMentorToast(notif.title || "Notifikasi Baru", notif.message, notif.type || "info");
            if (CloudService.addRoleNotification) {
                CloudService.addRoleNotification("mentor", {
                    type: notif.type || "system",
                    title: notif.title || "Notifikasi Baru",
                    message: notif.message || notif.text || "Pembaruan aktivitas kelas diterima."
                });
            }
        });
    }
    window.addEventListener("hhi_realtime_like", () => {
        showMentorToast("Suka Baru â¤ï¸", "Seseorang baru saja menyukai video reels edukasi Anda!", "info");
    });
    window.addEventListener("hhi_realtime_comment", () => {
        showMentorToast("Komentar Baru ðŸ’¬", "Terdapat komentar baru pada video microlearning Anda.", "info");
    });

    // Navigasi Keyboard TikTok (ArrowUp / ArrowDown / Spasi)
    if (!window._hasTikTokKeyboardAttached) {
        window._hasTikTokKeyboardAttached = true;
        window.addEventListener("keydown", (e) => {
            const exp = document.getElementById("viewExplore");
            if (!exp || exp.style.display === "none") return;
            if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

            if (e.key === "ArrowDown" || e.key === "PageDown") {
                e.preventDefault();
                scrollTikTokFeed(1);
            } else if (e.key === "ArrowUp" || e.key === "PageUp") {
                e.preventDefault();
                scrollTikTokFeed(-1);
            } else if (e.key === " ") {
                e.preventDefault();
                if (globalActiveReelId) togglePlayPauseReelById(globalActiveReelId);
            }
        });
    }

    window.scrollTikTokFeed = function(direction) {
        const feed = document.getElementById("mentorTikTokFeed");
        if (!feed) return;
        const slides = Array.from(feed.querySelectorAll(".tiktok-slide"));
        if (!slides.length) return;

        let currentIndex = -1;
        if (globalActiveReelId) {
            currentIndex = slides.findIndex(s => s.dataset.id === globalActiveReelId);
        }
        if (currentIndex === -1) {
            const currentScroll = feed.scrollTop;
            const slideHeight = slides[0].offsetHeight || feed.clientHeight || window.innerHeight;
            currentIndex = Math.round(currentScroll / slideHeight);
        }

        let targetIndex = currentIndex + direction;
        if (targetIndex < 0) targetIndex = 0;
        if (targetIndex >= slides.length) targetIndex = slides.length - 1;

        const targetSlide = slides[targetIndex];
        if (targetSlide) {
            targetSlide.scrollIntoView({ behavior: "smooth", block: "start" });
            const targetReelId = targetSlide.dataset.id;
            globalActiveReelId = targetReelId;
            const vid = document.getElementById("video_" + targetReelId);
            if (vid) {
                vid.play().catch(() => {});
            }
        }
    };

    window.togglePlayPauseReelById = function(reelId) {
        const vid = document.getElementById("video_" + reelId);
        const playBtn = document.getElementById("btnPlayPause_" + reelId);
        const centerPlay = document.getElementById("centerPlay_" + reelId);
        if (!vid) return;

        if (vid.paused) {
            vid.play().catch(() => {});
            if (playBtn) playBtn.textContent = "âšâš";
            if (centerPlay) centerPlay.style.display = "none";
        } else {
            vid.pause();
            if (playBtn) playBtn.textContent = "â–¶";
            if (centerPlay) centerPlay.style.display = "flex";
        }
    };

    window.onReelDoubleTapById = function(reelId, event) {
        const popHeart = document.getElementById("popHeart_" + reelId);
        if (popHeart) {
            popHeart.style.display = "block";
            popHeart.style.animation = "none";
            void popHeart.offsetWidth;
            popHeart.style.animation = "popHeartAnim 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards";
            setTimeout(() => { popHeart.style.display = "none"; }, 700);
        }
        toggleLikeReelById(reelId, true);
    };

    window.toggleLikeReelById = function(reelId, forceLike = false) {
        const likedKeys = JSON.parse(localStorage.getItem("HHI_LIKED_REELS") || "{}");
        const btn = document.getElementById("btnLike_" + reelId);

        if (forceLike) {
            likedKeys[reelId] = true;
        } else {
            if (likedKeys[reelId]) delete likedKeys[reelId];
            else likedKeys[reelId] = true;
        }
        localStorage.setItem("HHI_LIKED_REELS", JSON.stringify(likedKeys));

        const isLiked = !!likedKeys[reelId];
        if (btn) {
            btn.style.transform = isLiked ? "scale(1.2)" : "scale(1)";
            btn.style.filter = isLiked ? "drop-shadow(0 0 8px #ef4444)" : "none";
            btn.style.color = isLiked ? "#ef4444" : "#ffffff";
        }

        // Sinkronisasi Persisten ke Supabase (Optimistic UI)
        const currentUser = (typeof CloudService !== "undefined" && CloudService.getCurrentUser) ? CloudService.getCurrentUser() : null;
        if (currentUser && typeof CloudService.toggleReelLike === "function") {
            CloudService.toggleReelLike(reelId, currentUser.id, isLiked);
        }

        showMentorToast(isLiked ? "Disukai â¤ï¸" : "Batal Suka", isLiked ? "Video ditambahkan ke daftar Disukai pada profil Anda." : "Video dihapus dari favorit.", "success");
        if (typeof renderProfileLikedVideos === "function") renderProfileLikedVideos();
    };

    window.toggleBookmarkReelById = function(reelId) {
        const savedKeys = JSON.parse(localStorage.getItem("HHI_SAVED_REELS") || "{}");
        const btn = document.getElementById("btnBookmark_" + reelId);

        if (savedKeys[reelId]) delete savedKeys[reelId];
        else savedKeys[reelId] = true;
        localStorage.setItem("HHI_SAVED_REELS", JSON.stringify(savedKeys));

        const isSaved = !!savedKeys[reelId];
        if (btn) {
            btn.style.background = isSaved ? "#f59e0b" : "rgba(0,0,0,0.55)";
            btn.style.color = "#ffffff";
        }

        // Sinkronisasi Persisten ke Supabase (Optimistic UI)
        const currentUser = (typeof CloudService !== "undefined" && CloudService.getCurrentUser) ? CloudService.getCurrentUser() : null;
        if (currentUser && typeof CloudService.toggleReelSave === "function") {
            CloudService.toggleReelSave(reelId, currentUser.id, isSaved);
        }

        showMentorToast(isSaved ? "Tersimpan ðŸ”–" : "Dihapus dari Simpanan", isSaved ? "Video berhasil disimpan ke tab Tersimpan di profil." : "Bookmark video dihapus.", "info");
        if (typeof renderProfileSaved === "function") renderProfileSaved();
    };

    window.toggleFollowAuthorByHandle = function(handle) {
        const followKeys = JSON.parse(localStorage.getItem("HHI_FOLLOWED_MENTORS") || "{}");
        if (followKeys[handle]) delete followKeys[handle];
        else followKeys[handle] = true;
        localStorage.setItem("HHI_FOLLOWED_MENTORS", JSON.stringify(followKeys));

        const isFollowing = !!followKeys[handle];
        document.querySelectorAll(".tiktok-slide").forEach(slide => {
            const author = slide.querySelector(".reels-author-handle")?.textContent.trim();
            if (author === handle) {
                const btn = slide.querySelector(".btn-reels-follow");
                if (btn) {
                    btn.textContent = isFollowing ? "âœ“ Mengikuti" : "Ikuti";
                    btn.style.background = isFollowing ? "#334155" : "#ef4444";
                }
            }
        });

        const profFollowers = document.getElementById("profMentorFollowers");
        if (profFollowers) {
            profFollowers.textContent = isFollowing
                ? (window.IS_ZERO_STATE ? "1" : "14.3K")
                : (window.IS_ZERO_STATE ? "0" : "14.2K");
        }

        // Sinkronisasi Persisten ke Supabase (Optimistic UI)
        const currentUser = (typeof CloudService !== "undefined" && CloudService.getCurrentUser) ? CloudService.getCurrentUser() : null;
        if (currentUser && typeof CloudService.toggleMentorFollow === "function") {
            CloudService.toggleMentorFollow(handle, currentUser.id, isFollowing);
        }

        showMentorToast(
            isFollowing ? "Mengikuti Pengampu âœ¨" : "Batal Mengikuti",
            isFollowing ? `Anda kini mengikuti ${handle}. Konten terbaru akan tampil di feed.` : `Berhenti mengikuti ${handle}.`,
            "info"
        );
    };

    window.cycleSpeedReelById = function(reelId) {
        const vid = document.getElementById("video_" + reelId);
        const btn = document.getElementById("btnSpeed_" + reelId);
        if (!vid) return;

        const speeds = [1.0, 1.25, 1.5, 2.0, 0.75];
        let cur = vid.playbackRate || 1.0;
        let nextIdx = (speeds.indexOf(cur) + 1) % speeds.length;
        let newSpeed = speeds[nextIdx];
        vid.playbackRate = newSpeed;
        if (btn) btn.textContent = newSpeed + "x";
        showMentorToast("Kecepatan Putar", `Kecepatan video diatur ke ${newSpeed}x`, "info");
    };

    window.toggleMuteReelById = function(reelId) {
        const vid = document.getElementById("video_" + reelId);
        const btn = document.getElementById("btnMute_" + reelId);
        if (!vid) return;
        vid.muted = !vid.muted;
        if (btn) btn.textContent = vid.muted ? "ðŸ”‡" : "ðŸ”Š";
        showMentorToast(vid.muted ? "Video Dibisukan" : "Audio Aktif", vid.muted ? "Audio dimatikan." : "Audio video diaktifkan.", "info");
    };

    window.onScrubReelById = function(reelId, val) {
        const vid = document.getElementById("video_" + reelId);
        if (!vid || !vid.duration) return;
        vid.currentTime = (val / 100) * vid.duration;
    };

    // Komentar Drawer Interaktif (TikTok Style)
    const defaultReelsComments = [
        { name: "Hilal Hilmawan", handle: "@hilal", text: "Materi ini wajib dipahami oleh seluruh peserta angkatan 7! Mantap mentor Badra.", time: "2 jam lalu", likes: 142 },
        { name: "Rifqy Yusuf", handle: "@rifqy_yusuf", text: "Penjelasan tentang hak dan kewajiban konstitusi sangat mudah dicerna untuk siswa SMK/SMA.", time: "4 jam lalu", likes: 58 },
        { name: "Siti Nurhaliza", handle: "@siti_n", text: "Slide materi & kuis pemahaman sudah bisa dikerjakan di tab Kurikulum.", time: "6 jam lalu", likes: 24 },
        { name: "Ahmad Subari", handle: "@subari", text: "Keren cara penyampaiannya, ditunggu part kurikulum berikutnya!", time: "1 hari lalu", likes: 19 }
    ];

    window.openMentorReelComments = function(reelId) {
        globalActiveReelId = reelId || globalActiveReelId;
        const drawer = document.getElementById("reelsCommentDrawer");
        if (!drawer) return;
        renderMentorReelsCommentsList();
        drawer.classList.add("open");
    };

    window.closeMentorReelComments = function() {
        const drawer = document.getElementById("reelsCommentDrawer");
        if (drawer) drawer.classList.remove("open");
    };

    window.renderMentorReelsCommentsList = function() {
        const list = document.getElementById("reelsCommentList");
        const countHeader = document.getElementById("lblReelsCommentsCountHeader");
        const totalCount = defaultReelsComments.length + 5700;
        if (countHeader) countHeader.textContent = `(${totalCount})`;
        if (!list) return;

        list.innerHTML = defaultReelsComments.map(c => `
            <div class="reels-comment-item">
                <div class="reels-comment-avatar">${c.name.charAt(0)}</div>
                <div class="reels-comment-body">
                    <div class="reels-comment-author">
                        <span>${escapeHtml(c.name)}</span>
                        <span style="font-size:10px; color:rgba(255,255,255,0.5); font-weight:normal;">${escapeHtml(c.handle)}</span>
                    </div>
                    <div class="reels-comment-text">${escapeHtml(c.text)}</div>
                    <div class="reels-comment-footer">
                        <span>${c.time}</span>
                        <span style="cursor:pointer;" onclick="showMentorToast('Balas Komentar', 'Fitur balas komentar siswa aktif.', 'info')">Balas</span>
                        <span style="cursor:pointer; margin-left:auto;">ðŸ¤ ${c.likes}</span>
                    </div>
                </div>
            </div>
        `).join("");
    };

    window.submitMentorReelComment = function() {
        const input = document.getElementById("inputReelsNewComment");
        const text = input ? input.value.trim() : "";
        if (!text) return;

        const mentorName = syncCurrentMentorProfile() || "Mentor";
        defaultReelsComments.unshift({
            name: mentorName,
            handle: "@" + mentorName.toLowerCase().replace(/[^a-z0-9]/g, "_"),
            text: text,
            time: "Baru saja",
            likes: 1
        });

        if (input) input.value = "";
        renderMentorReelsCommentsList();

        // Sinkronkan ke tabel comments di Supabase
        if (typeof CloudService !== "undefined" && typeof CloudService.addCommentToSupabase === "function" && globalActiveReelId) {
            CloudService.addCommentToSupabase(globalActiveReelId, mentorName, text);
        }

        showMentorToast("Komentar Terkirim", "Komentar Anda berhasil dipublikasikan pada video reels ini.", "success");
    };

    window.initMentorExplorePlayer = function() {
        renderTikTokReelsFeed();
    };

    // ================= CONTROLLER TAMBAH KREASI (FOTO 4) =================
    window.updateKreasiMockupPreview = function() {
        const j = document.getElementById("inputKreasiJudul")?.value.trim() || "Judul Video";
        const d = document.getElementById("inputKreasiDeskripsi")?.value.trim() || "Deskripsi video kreasi...";
        const elJ = document.getElementById("mockupKreasiJudul");
        const elD = document.getElementById("mockupKreasiDesc");
        if (elJ) elJ.textContent = j;
        if (elD) elD.textContent = d;
    };

    window.handleKreasiVideoSelected = function(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validasi Format & Batas 50MB
        const MAX_BYTES = 50 * 1024 * 1024; // 50MB
        const validTypes = ["video/mp4", "video/webm", "video/quicktime"];
        const validExtensions = [".mp4", ".webm", ".mov"];
        const hasValidExt = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

        if (!validTypes.includes(file.type) && !hasValidExt) {
            showMentorToast("Format Ditolak", "Format video harus berupa MP4, WebM, atau MOV.", "error");
            e.target.value = "";
            pendingKreasiVideoFile = null;
            return;
        }

        if (file.size > MAX_BYTES) {
            const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
            showMentorToast("Ukuran Terlalu Besar", `Ukuran berkas (${sizeMB} MB) melebihi batas maksimal 50 MB.`, "error");
            e.target.value = "";
            pendingKreasiVideoFile = null;
            return;
        }

        pendingKreasiVideoFile = file;
        const dropText = document.getElementById("lblKreasiDropzoneText");
        if (dropText) dropText.textContent = file.name.length > 18 ? file.name.substring(0, 16) + '...' : file.name;
        const mockVid = document.getElementById("mockupKreasiVideo");
        if (mockVid) {
            mockVid.src = URL.createObjectURL(file);
            mockVid.onloadedmetadata = function() {
                const isLandscape = mockVid.videoWidth > mockVid.videoHeight;
                const frame = document.getElementById("mockupKreasiFrame") || document.querySelector(".phone-mockup-frame");
                const badge = document.getElementById("kreasiFormatBadge");
                if (frame) {
                    frame.classList.toggle("is-landscape", isLandscape);
                }
                if (badge) {
                    badge.textContent = isLandscape 
                        ? `ðŸ–¥ï¸ Landscape (${mockVid.videoWidth}x${mockVid.videoHeight})` 
                        : `ðŸ“± Portrait (${mockVid.videoWidth}x${mockVid.videoHeight})`;
                }
            };
            mockVid.play().catch(() => {});
        }
        showMentorToast("Video Dipilih", `Berkas '${escapeHTML(file.name)}' siap dipratinjau & diterbitkan.`, "info");
    };

    window.initKreasiUploadForm = function() {
        updateKreasiMockupPreview();
        const mockVid = document.getElementById("mockupKreasiVideo");
        if (mockVid && !mockVid.src) {
            mockVid.src = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
            mockVid.play().catch(() => {});
        }
    };

    window.submitKreasiVideo = async function() {
        const judul = (document.getElementById("inputKreasiJudul")?.value || "").trim();
        const deskripsi = (document.getElementById("inputKreasiDeskripsi")?.value || "").trim();

        if (!judul) {
            showMentorToast("Validasi Form", "Judul video kreasi wajib diisi!", "warning");
            return;
        }
        if (!deskripsi) {
            showMentorToast("Validasi Form", "Deskripsi video kreasi wajib diisi!", "warning");
            return;
        }

        let videoUrl = "";
        if (pendingKreasiVideoFile) {
            showMentorToast("Mengunggah...", "Mengirim video kreasi ke Cloudinary CDN...", "info");
            try {
                if (typeof CloudService !== "undefined" && typeof CloudService.uploadToCloudinary === "function") {
                    videoUrl = await CloudService.uploadToCloudinary(pendingKreasiVideoFile, (pct) => {
                        showMentorToast("Mengunggah Video Kreasi...", `Progres unggah: ${pct}%`, "info");
                    });
                    pendingKreasiVideoFile = null;
                }
            } catch (err) {
                console.warn("Upload fallback Cloudinary error:", err);
                showMentorToast("Upload Gagal", err.message || "Video kreasi tidak berhasil diunggah.", "error");
                return;
            }
        }

        if (!videoUrl && window.IS_ZERO_STATE) {
            showMentorToast("Video Wajib Diunggah", "Pilih berkas video kreasi untuk diunggah ke Cloudinary.", "warning");
            return;
        }
        if (!videoUrl) videoUrl = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
        videoUrl = CloudService?.optimizeCloudinaryUrl ? CloudService.optimizeCloudinaryUrl(videoUrl, "video") : videoUrl;

        const mockVid = document.getElementById("mockupKreasiVideo");
        const isLandscape = mockVid && mockVid.videoWidth ? (mockVid.videoWidth > mockVid.videoHeight) : false;
        const orientation = isLandscape ? "landscape" : "portrait";
        const aspectRatio = isLandscape ? "16:9" : "9:16";

        const mentorName = syncCurrentMentorProfile();
        const rawReels = JSON.parse(localStorage.getItem(VIDEOS_KEY) || localStorage.getItem("HHI_SHARED_VIDEOS") || "[]");
        const newReel = {
            id: "vid_" + Date.now(),
            title: judul,
            description: deskripsi,
            category: "Kreasi Mentor",
            hashtag: "#kreasi #microlearning #hhiacademy",
            videoUrl: videoUrl,
            orientation: orientation,
            aspectRatio: aspectRatio,
            videoWidth: mockVid?.videoWidth || (isLandscape ? 1920 : 1080),
            videoHeight: mockVid?.videoHeight || (isLandscape ? 1080 : 1920),
            mentor: mentorName,
            mentorName: mentorName,
            mentorHandle: "@" + mentorName.toLowerCase().replace(/[^a-z0-9]/g, "_"),
            status: "approved",
            likes: 0,
            comments: [],
            created_at: new Date().toISOString()
        };

        rawReels.unshift(newReel);
        localStorage.setItem(VIDEOS_KEY, JSON.stringify(rawReels));
        localStorage.setItem("HHI_SHARED_VIDEOS", JSON.stringify(rawReels));
        if (typeof CloudService !== "undefined" && typeof CloudService.saveVideoToSupabase === "function") {
            await CloudService.saveVideoToSupabase(newReel);
        }

        showMentorToast("Kreasi Diterbitkan!", `Video kreasi Anda (${orientation}) berhasil diterbitkan dan siap ditonton di Eksplorasi Video.`, "success");

        // Reset form
        const jInput = document.getElementById("inputKreasiJudul");
        const dInput = document.getElementById("inputKreasiDeskripsi");
        if (jInput) jInput.value = "";
        if (dInput) dInput.value = "";
        updateKreasiMockupPreview();

        currentReelIndex = 0;
        switchMentorView("viewExplore");
    };

    // ================= CONTROLLER PENCARIAN TERPADU (FOTO 6) =================
    const searchTerpaduSeedList = [
        {
            id: "st_1",
            title: "Macam-macam tema yang bikin we...",
            badge: "MACAM2 DESAIN WEBSITE",
            likes: "633",
            author: "sunsites",
            authorBadge: "â˜…",
            authorBadgeBg: "#a855f7",
            date: "2024-5-2",
            bg: "linear-gradient(135deg, #09090b 0%, #1e1b4b 50%, #312e81 100%)",
            centerText: "<div style='color:#ffffff; text-align:center;'><div style='font-size:11px; opacity:0.8;'>MACAM2</div><div style='font-size:18px; font-weight:900; letter-spacing:0.5px;'>DESAINWEBSITE</div></div>",
            textColor: "#ffffff",
            category: "Teratas",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"
        },
        {
            id: "st_2",
            title: "gue share gimana cara nemuin refer...",
            badge: "REFERENSI BIKIN WEBSITE 100 JT",
            likes: "7882",
            author: "Rifqy Yusuf",
            authorBadge: "â—",
            authorBadgeBg: "#10b981",
            date: "8-24",
            bg: "linear-gradient(135deg, #18181b 0%, #27272a 100%)",
            centerText: "<div style='font-size:10px; font-weight:900; background:rgba(255,255,255,0.92); color:#000; padding:6px 8px; border-radius:6px;'>REFERENSI TEMPAT<br>BIKIN WEBSITE SEHARGA<br>100 JT DIBANTU CLAUDE AI</div>",
            textColor: "#ffffff",
            category: "Video",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"
        },
        {
            id: "st_3",
            title: "Macam-macam style desain websitun...",
            badge: "6 STYLE DESIGN WEBSITE",
            likes: "832",
            author: "Jasa website",
            authorBadge: "H",
            authorBadgeBg: "#f59e0b",
            date: "2025-11-15",
            bg: "linear-gradient(135deg, #ea580c 0%, #c2410c 100%)",
            centerText: "<div style='color:#ffffff; text-align:left; padding-left:10px;'><span style='font-size:32px; font-weight:900; line-height:1; display:block;'>6</span><span style='font-size:14px; font-weight:900; line-height:1.2; display:block;'>STYLE<br>DESIGN<br>WEBSITE</span></div>",
            textColor: "#ffffff",
            category: "Materi",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"
        },
        {
            id: "st_4",
            title: "Scroll âž” kamera ikut terbang kelilin...",
            badge: "Banyak disukai",
            likes: "14.9K",
            author: "Reed Code",
            authorBadge: "ðŸ‘¤",
            authorBadgeBg: "#64748b",
            date: "10-24",
            bg: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
            centerText: "<div style='background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:10px; box-shadow:0 4px 10px rgba(0,0,0,0.06); text-align:left; color:#0f172a;'><div style='font-size:9px; font-weight:800; color:#dc2626;'>nadi.</div><div style='font-size:13px; font-weight:900; margin-top:2px;'>r Terbaik.<br>Antre.</div><div style='font-size:8px; color:#64748b; margin-top:4px;'>24/7 Support</div></div>",
            textColor: "#0f172a",
            category: "Teratas",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"
        },
        {
            id: "st_5",
            title: "Website kamu kaku? Desain terasa...",
            badge: "Desain yang hidup",
            likes: "1.2K",
            author: "Studio UX",
            authorBadge: "UI",
            authorBadgeBg: "#3b82f6",
            date: "2024-9-10",
            bg: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)",
            centerText: "<div style='color:#0f172a; text-align:center;'><div style='font-size:11px; font-weight:800;'>Website kamu<br><span style='border:1px solid #94a3b8; padding:1px 5px; border-radius:4px;'>kaku?</span></div><div style='font-size:9.5px; font-weight:800; color:#2563eb; margin-top:6px;'>Desain yang<br>terasa hidup.</div></div>",
            textColor: "#0f172a",
            category: "Materi",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"
        },
        {
            id: "st_6",
            title: "SELAMAT DATANG DI WEBSITE RESMI...",
            badge: "Desa Sukamaju",
            likes: "4.5K",
            author: "GovTech ID",
            authorBadge: "ID",
            authorBadgeBg: "#059669",
            date: "2024-8-12",
            bg: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
            centerText: "<div style='text-align:center; color:#ffffff;'><div style='font-size:8px; font-weight:800; background:rgba(255,255,255,0.2); padding:2px 6px; border-radius:10px; display:inline-block; margin-bottom:4px;'>DESA DIGITAL</div><div style='font-size:11px; font-weight:900;'>SELAMAT DATANG DI<br>WEBSITE RESMI<br>DESA SUKAMAJU</div></div>",
            textColor: "#ffffff",
            category: "Video",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"
        },
        {
            id: "st_7",
            title: "GIMANA BUAT INI? Tutorial Website...",
            badge: "TUTORIAL",
            likes: "9.8K",
            author: "DevPro",
            authorBadge: "DP",
            authorBadgeBg: "#ef4444",
            date: "2024-10-01",
            bg: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            centerText: "<div style='text-align:center;'><div style='background:#ef4444; color:#fff; font-size:10px; font-weight:900; padding:4px 8px; border-radius:4px; display:inline-block;'>GIMANA BUAT INI?</div><div style='font-size:9px; color:#cbd5e1; margin-top:6px;'>Coding live demo</div></div>",
            textColor: "#ffffff",
            category: "Video",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"
        },
        {
            id: "st_8",
            title: "50 ide website buat tugas akhir SMA...",
            badge: "TUGAS AKHIR",
            likes: "32K",
            author: "Kampus Tech",
            authorBadge: "KT",
            authorBadgeBg: "#d97706",
            date: "2024-7-18",
            bg: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
            centerText: "<div style='text-align:center; color:#92400e;'><div style='font-size:8px; font-weight:900; background:#f59e0b; color:#fff; padding:2px 6px; border-radius:4px; display:inline-block; margin-bottom:4px;'>TUGAS AKHIR / SKRIPSI</div><div style='font-size:13px; font-weight:900;'>50 ide website<br>buat tugas akhir</div></div>",
            textColor: "#92400e",
            category: "Soal",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4"
        }
    ];

    let activeSearchCategory = "Teratas";
    let activeSearchQuery = "tema tema website";

    window.switchSearchCategoryTab = function(category, btnEl) {
        activeSearchCategory = category;
        document.querySelectorAll(".search-tab-pill").forEach(b => b.classList.remove("active"));
        if (btnEl) btnEl.classList.add("active");
        renderSearchTerpadu();
    };

    window.filterSearchTerpadu = function(val) {
        activeSearchQuery = (val || "").trim().toLowerCase();
        renderSearchTerpadu();
    };

    window.renderSearchTerpadu = function() {
        const container = document.getElementById("mentorSearchResultsContainer");
        if (!container) return;

        let items = searchTerpaduSeedList;
        if (activeSearchCategory !== "Teratas" && activeSearchCategory !== "Lainnya") {
            items = items.filter(i => i.category.toLowerCase() === activeSearchCategory.toLowerCase());
        }

        if (activeSearchQuery && activeSearchQuery !== "tema tema website") {
            items = items.filter(i => 
                i.title.toLowerCase().includes(activeSearchQuery) || 
                i.author.toLowerCase().includes(activeSearchQuery) ||
                i.badge.toLowerCase().includes(activeSearchQuery)
            );
        }

        if (items.length === 0) {
            container.innerHTML = `
                <div style="grid-column:1/-1; background:var(--bg-card); border:1px solid var(--border-color); border-radius:18px; padding:36px; text-align:center; color:var(--text-muted);">
                    ðŸ” Tidak ada hasil pencarian untuk kategori "<b>${escapeHtml(activeSearchCategory)}</b>".
                </div>
            `;
            return;
        }

        container.innerHTML = items.map(item => `
            <div class="search-explore-card" onclick="openSearchCardVideo('${item.id}')">
                <div class="search-card-thumb-wrap" style="background:${item.bg};">
                    <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding:16px;">
                        ${item.centerText}
                    </div>
                    <div style="position:absolute; bottom:8px; left:8px; display:flex; align-items:center; gap:4px; color:#ffffff; font-size:10.5px; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.8); z-index:3;">
                        <span>ðŸ¤</span>
                        <span>${item.likes}</span>
                    </div>
                </div>
                <div class="search-card-body">
                    <div class="search-card-title">${escapeHtml(item.title)}</div>
                    <div class="search-card-meta">
                        <div class="search-card-author">
                            <span style="display:inline-block; width:16px; height:16px; border-radius:50%; background:${item.authorBadgeBg}; color:#ffffff; font-size:9px; text-align:center; line-height:16px; font-weight:900;">${item.authorBadge}</span>
                            <span>${escapeHtml(item.author)}</span>
                        </div>
                        <div>${item.date}</div>
                    </div>
                </div>
            </div>
        `).join("");
    };

    window.openSearchCardVideo = function(itemId) {
        const it = searchTerpaduSeedList.find(x => x.id === itemId);
        if (!it) return;
        mentorReelsSeedList.unshift({
            id: it.id,
            title: it.title,
            pov: "POV:\n" + (it.badge || 'Eksplorasi Video'),
            authorHandle: "@" + it.author.toLowerCase().replace(/[^a-z0-9]/g, "_"),
            authorName: it.author,
            likes: it.likes,
            likesCount: parseInt(it.likes) || 500,
            comments: "1.2K",
            shares: "3.4K",
            videoUrl: it.videoUrl,
            liked: false,
            following: false
        });
        currentReelIndex = 0;
        switchMentorView("viewExplore");
    };

    function renderMentorExplore() {
        if (document.getElementById("viewExplore")?.style.display !== "none") {
            initMentorExplorePlayer();
        }
    }
    window.renderMentorExplore = renderMentorExplore;

    window.reviseMentorReel = function(vidId) {
        const allReels = getMentorVideosDB();
        const vid = allReels.find(v => v.id === vidId);
        if (!vid) return;
        switchMentorUploadMode("reels");
        const tEl = document.getElementById("inputReelsTitle");
        const dEl = document.getElementById("inputReelsDesc");
        const uEl = document.getElementById("inputReelsVideoUrl");
        if (tEl) tEl.value = vid.title || "";
        if (dEl) dEl.value = vid.description || "";
        if (uEl) uEl.value = vid.videoUrl || "";
        switchMentorView("viewTambah");
        showMentorToast("Mode Revisi", "Silakan perbaiki data dan unggah kembali video yang direvisi.", "info");
    };

    // Modal Pratinjau Video Reels
    window.openModalMentorPreviewVideoReel = function(vidId) {
        const modal = document.getElementById("modalMentorPreviewVideoReel");
        const player = document.getElementById("mentorPreviewReelVideoPlayer");
        const titleEl = document.getElementById("mentorPreviewReelTitle");
        const authorEl = document.getElementById("mentorPreviewReelAuthor");
        const descEl = document.getElementById("mentorPreviewReelDesc");
        const badgeEl = document.getElementById("mentorPreviewReelStatusBadge");
        const rejectBox = document.getElementById("mentorPreviewReelRejectionBox");
        const rejectMsg = document.getElementById("mentorPreviewReelRejectionMsg");

        if (!modal) return;
        const allReels = getMentorVideosDB();
        const vid = allReels.find(v => v.id === vidId);
        if (!vid) return;

        if (titleEl) titleEl.textContent = vid.title;
        if (authorEl) authorEl.textContent = "Oleh: " + (vid.mentor || vid.mentorName || 'Mentor HHI') + " (" + (vid.category || 'Umum') + ")";
        if (descEl) descEl.textContent = vid.description || '-';

        const status = vid.status || "approved";
        if (badgeEl) {
            badgeEl.className = "reels-status-badge " + status;
            badgeEl.textContent = status === "approved" ? "ðŸŸ¢ Tayang Publik" : status === "pending" ? "ðŸŸ¡ Menunggu Review" : "ðŸ”´ Ditolak Admin";
        }

        const reasonTxt = vid.alasanTolak || vid.rejectReason || "";
        if (rejectBox && rejectMsg) {
            if (status === "rejected" && reasonTxt) {
                rejectBox.style.display = "block";
                rejectMsg.textContent = reasonTxt;
            } else {
                rejectBox.style.display = "none";
            }
        }

        if (player) {
            const fallbackCdn = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
            player.onerror = () => {
                console.warn("[MentorPreview] Video gagal dimuat, beralih ke Cloudinary CDN fallback.");
                if (player.src !== fallbackCdn) {
                    player.src = fallbackCdn;
                    player.load();
                    player.play().catch(() => {});
                }
            };
            let targetUrl = vid.videoUrl;
            if (!targetUrl || targetUrl.includes("commondatastorage.googleapis.com")) {
                targetUrl = fallbackCdn;
            }
            player.src = targetUrl;
            player.currentTime = 0;
            player.load();
            player.play().catch(() => {});
        }

        modal.style.display = "flex";
    };

    window.closeModalMentorPreviewVideoReel = function() {
        const modal = document.getElementById("modalMentorPreviewVideoReel");
        const player = document.getElementById("mentorPreviewReelVideoPlayer");
        if (player) {
            player.pause();
            player.src = "";
        }
        if (modal) modal.style.display = "none";
    };

    const inputMentorSearchGlobal = document.getElementById("inputMentorSearchGlobal");
    const mentorSearchResultsContainer = document.getElementById("mentorSearchResultsContainer");

    if (inputMentorSearchGlobal && mentorSearchResultsContainer) {
        inputMentorSearchGlobal.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase().trim();
            mentorSearchResultsContainer.innerHTML = "";
            if (!query) return;

            db = getKurikulumData();
            const pemDB = getPemahamanDB();
            const reelsDB = getMentorVideosDB();
            let totalFound = 0;

            // 1. Cari di Kelas Bimbingan
            (db.classes || []).filter(c =>
                (c.name || "").toLowerCase().includes(query) ||
                (c.code || "").toLowerCase().includes(query) ||
                (c.desc || "").toLowerCase().includes(query)
            ).forEach(c => {
                totalFound++;
                const item = document.createElement("div");
                item.className = "mentor-course-card";
                item.style.cursor = "pointer";
                item.innerHTML = `
                    <div>
                        <span class="mentor-course-badge">ðŸ“š KELAS â€¢ ${escapeHtml(c.code || 'KLS')}</span>
                        <h3 class="mentor-course-name">${escapeHtml(c.name)}</h3>
                        <p class="mentor-course-desc">${escapeHtml(c.desc || '-')}</p>
                    </div>
                    <button type="button" class="mentor-btn-masuk" style="margin-top:8px;">Buka Silabus Bab â€º</button>
                `;
                item.addEventListener("click", () => {
                    selectedClass = c;
                    openClassDetailSyllabus(c);
                });
                mentorSearchResultsContainer.appendChild(item);
            });

            // 2. Cari di Bank Soal & Pemahaman
            pemDB.filter(p =>
                (p.title || "").toLowerCase().includes(query) ||
                (p.desc || "").toLowerCase().includes(query) ||
                (p.type || "").toLowerCase().includes(query)
            ).forEach(p => {
                totalFound++;
                const item = document.createElement("div");
                item.className = "mentor-course-card";
                item.style.cursor = "pointer";
                item.innerHTML = `
                    <div>
                        <span class="mentor-course-badge" style="background:rgba(245,158,11,0.14); color:#d97706;">ðŸ“ ${escapeHtml(p.type || 'Soal')}</span>
                        <h3 class="mentor-course-name">${escapeHtml(p.title)}</h3>
                        <p class="mentor-course-desc">${escapeHtml(p.desc || '-')}</p>
                    </div>
                    <button type="button" class="mentor-btn-masuk" style="margin-top:8px;">Pratinjau Soal â€º</button>
                `;
                item.addEventListener("click", () => previewMentorPemahamanItem(p.id));
                mentorSearchResultsContainer.appendChild(item);
            });

            // 3. Cari di Reels Microlearning
            reelsDB.filter(v =>
                (v.title || "").toLowerCase().includes(query) ||
                (v.description || "").toLowerCase().includes(query) ||
                (v.category || "").toLowerCase().includes(query)
            ).forEach(v => {
                totalFound++;
                const item = document.createElement("div");
                item.className = "mentor-course-card";
                item.style.cursor = "pointer";
                item.innerHTML = `
                    <div>
                        <span class="mentor-course-badge">ðŸŽ¬ REELS â€¢ ${escapeHtml(v.category || 'Umum')}</span>
                        <h3 class="mentor-course-name">${escapeHtml(v.title)}</h3>
                        <p class="mentor-course-desc">${escapeHtml(v.description || '-')}</p>
                    </div>
                    <button type="button" class="mentor-btn-masuk" style="margin-top:8px;">â–¶ Putar Video</button>
                `;
                item.addEventListener("click", () => openModalMentorPreviewVideoReel(v.id));
                mentorSearchResultsContainer.appendChild(item);
            });

            if (totalFound === 0) {
                mentorSearchResultsContainer.innerHTML = `
                    <div style="grid-column:1/-1; background:var(--bg-card); border:1px solid var(--border-color); border-radius:18px; padding:36px; text-align:center; color:var(--text-muted);">
                        ðŸ” Tidak ada kelas, soal, atau video yang cocok dengan "<b>${escapeHtml(query)}</b>".
                    </div>
                `;
            }
        });
    }

    // ================= CONTROLLER PROFIL & PENGATURAN =================
    window.switchProfileTab = function(tabName = "video") {
        if (!tabName || tabName === "dashboard") tabName = "video";
        const tabs = ["video", "saved", "liked", "pengaturan"];
        tabs.forEach(t => {
            const pane = document.getElementById("paneProfile" + t.charAt(0).toUpperCase() + t.slice(1));
            const btn = document.getElementById("btnProfTab" + t.charAt(0).toUpperCase() + t.slice(1));
            if (pane) pane.style.display = (t === tabName) ? "block" : "none";
            if (btn) {
                if (t === tabName) btn.classList.add("active");
                else btn.classList.remove("active");
            }
        });

        if (tabName === "video") renderProfileMyVideos();
        if (tabName === "saved") renderProfileSaved();
        if (tabName === "liked") renderProfileLikedVideos();
    };

    window.renderProfileMyVideos = function() {
        const container = document.getElementById("profileMyVideosGrid");
        if (!container) return;
        const videos = getMentorVideosDB();
        if (videos.length === 0) {
            container.innerHTML = `
                <div style="grid-column:1/-1; background:var(--bg-card); border:1px solid var(--border-color); border-radius:18px; padding:36px; text-align:center; color:var(--text-muted);">
                    ðŸŽ¬ Anda belum menerbitkan video microlearning. Klik "Unggah Video Baru" untuk memulai.
                </div>
            `;
            return;
        }
        container.innerHTML = videos.map(v => `
            <div class="search-explore-card" onclick="openModalMentorPreviewVideoReel('${v.id}')">
                <div class="search-card-thumb-wrap" style="background:#0f172a;">
                    <video src="${v.videoUrl}" style="width:100%; height:100%; object-fit:cover;" muted></video>
                    <div style="position:absolute; bottom:8px; left:8px; display:flex; align-items:center; gap:4px; color:#ffffff; font-size:10.5px; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.8); z-index:3;">
                        <span>ðŸ¤</span>
                        <span>${v.likes || 12}</span>
                    </div>
                </div>
                <div class="search-card-body">
                    <div class="search-card-title">${escapeHtml(v.title)}</div>
                    <div class="search-card-meta" style="font-size:11px; color:var(--text-muted); display:flex; justify-content:space-between; margin-top:auto;">
                        <span>${escapeHtml(v.category || 'Materi')}</span>
                        <span>ðŸŸ¢ Tayang</span>
                    </div>
                </div>
            </div>
        `).join("");
    };

    window.deleteMyVideo = function(vidId) {
        if (!confirm("Apakah Anda yakin ingin menghapus video microlearning ini dari antrean/kurikulum?")) return;
        let videos = JSON.parse(localStorage.getItem(VIDEOS_KEY) || localStorage.getItem("HHI_SHARED_VIDEOS") || "[]");
        videos = videos.filter(v => v.id !== vidId);
        localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos));
        localStorage.setItem("HHI_SHARED_VIDEOS", JSON.stringify(videos));
        showMentorToast("Video Dihapus", "Video berhasil dihapus dari kurikulum & eksplorasi.", "info");
        renderProfileMyVideos();
        if (typeof renderTikTokReelsFeed === "function") renderTikTokReelsFeed();
    };

    window.renderProfileSaved = function() {
        const pane = document.getElementById("paneProfileSaved");
        if (!pane) return;
        const savedKeys = JSON.parse(localStorage.getItem("HHI_SAVED_REELS") || "{}");
        const allReels = getCombinedReelsList();
        const savedList = allReels.filter(r => !!savedKeys[r.id]);

        if (savedList.length === 0) {
            pane.innerHTML = `
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:18px; padding:36px; text-align:center; color:var(--text-muted);">
                    <span style="font-size:36px; display:block; margin-bottom:10px;">ðŸ”–</span>
                    <b style="font-size:15px; color:var(--text-main); display:block; margin-bottom:6px;">Belum Ada Video Tersimpan</b>
                    <span style="font-size:12px;">Tekan tombol bookmark pada video di halaman Eksplorasi untuk menyimpannya di sini.</span>
                </div>
            `;
            return;
        }

        pane.innerHTML = `
            <div class="search-cards-grid">
                ${savedList.map(item => `
                    <div class="search-explore-card" onclick="openModalMentorPreviewVideoReel('${item.id}')">
                        <div class="search-card-thumb-wrap" style="background:#0f172a;">
                            <video src="${item.videoUrl}" style="width:100%; height:100%; object-fit:cover;" muted></video>
                            <div style="position:absolute; bottom:8px; left:8px; display:flex; align-items:center; gap:4px; color:#ffffff; font-size:10.5px; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.8); z-index:3;">
                                <span>ðŸ”–</span>
                                <span>Tersimpan</span>
                            </div>
                        </div>
                        <div class="search-card-body">
                            <div class="search-card-title">${escapeHtml(item.title)}</div>
                            <div class="search-card-meta" style="font-size:11px; color:var(--text-muted); display:flex; justify-content:space-between; margin-top:auto;">
                                <span>${escapeHtml(item.authorName || item.authorHandle)}</span>
                                <span style="color:#ef4444; font-weight:800; cursor:pointer;" onclick="event.stopPropagation(); toggleBookmarkReelById('${item.id}'); renderProfileSaved();">Hapus âœ•</span>
                            </div>
                        </div>
                    </div>
                `).join("")}
            </div>
        `;
    };

    window.renderProfileLikedVideos = function() {
        const container = document.getElementById("profileLikedVideosGrid");
        if (!container) return;
        const likedKeys = JSON.parse(localStorage.getItem("HHI_LIKED_REELS") || "{}");
        const allReels = getCombinedReelsList();
        const likedList = allReels.filter(r => !!likedKeys[r.id]);

        if (likedList.length === 0) {
            container.innerHTML = `
                <div style="grid-column:1/-1; background:var(--bg-card); border:1px solid var(--border-color); border-radius:18px; padding:36px; text-align:center; color:var(--text-muted);">
                    <span style="font-size:36px; display:block; margin-bottom:10px;">â¤ï¸</span>
                    <b style="font-size:15px; color:var(--text-main); display:block; margin-bottom:6px;">Belum Ada Video yang Disukai</b>
                    <span style="font-size:12px;">Sukai video pembelajaran di halaman Eksplorasi (tekan â¤ï¸ atau double click) untuk melihatnya di sini.</span>
                </div>
            `;
            return;
        }

        container.innerHTML = likedList.map(item => `
            <div class="search-explore-card" onclick="openModalMentorPreviewVideoReel('${item.id}')">
                <div class="search-card-thumb-wrap" style="background:#0f172a;">
                    <video src="${item.videoUrl}" style="width:100%; height:100%; object-fit:cover;" muted></video>
                    <div style="position:absolute; bottom:8px; left:8px; display:flex; align-items:center; gap:4px; color:#ffffff; font-size:10.5px; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,0.8); z-index:3;">
                        <span>â¤ï¸</span>
                        <span>${item.likes}</span>
                    </div>
                </div>
                <div class="search-card-body">
                    <div class="search-card-title">${escapeHtml(item.title)}</div>
                    <div class="search-card-meta" style="font-size:11px; color:var(--text-muted); display:flex; justify-content:space-between; margin-top:auto;">
                        <span>${escapeHtml(item.authorName || item.authorHandle)}</span>
                        <span>Disukai</span>
                    </div>
                </div>
            </div>
        `).join("");
    };

    window.openModalLaporanPdf = function() {
        const modal = document.getElementById("modalLaporanMentorPdf");
        const nameEl = document.getElementById("pdfRepMentorName");
        const roleEl = document.getElementById("pdfRepMentorRole");
        const dateEl = document.getElementById("pdfRepDate");

        const curProf = JSON.parse(localStorage.getItem("HHI_CURRENT_MENTOR_PROFILE") || "{}");
        if (nameEl) nameEl.textContent = curProf.name || currentMentor.name;
        if (roleEl) roleEl.textContent = curProf.role || "Tata Kelola Negara & Advokasi";
        if (dateEl) dateEl.textContent = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

        if (window.IS_ZERO_STATE) {
            const tbody = modal?.querySelector("table tbody");
            if (tbody) {
                const curCls = mentorClassesDB || [];
                const totalStudents = curCls.reduce((acc, c) => acc + (c.studentsCount || (Array.isArray(c.students) ? c.students.length : 0)), 0);
                tbody.innerHTML = `
                    <tr>
                        <td style="padding:10px 12px; border:1px solid var(--border-color);">Total Siswa Terbimbing</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color);">-</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color); font-weight:800;">${totalStudents} Siswa</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color); color:${totalStudents > 0 ? '#10b981' : 'var(--text-muted)'}; font-weight:800;">${totalStudents > 0 ? 'Aktif' : 'Belum Ada'}</td>
                    </tr>
                    <tr>
                        <td style="padding:10px 12px; border:1px solid var(--border-color);">Jam Tayang Microlearning</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color);">-</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color); font-weight:800;">0 Jam</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color); color:var(--text-muted); font-weight:800;">Belum Ada</td>
                    </tr>
                    <tr>
                        <td style="padding:10px 12px; border:1px solid var(--border-color);">Tingkat Kelulusan Evaluasi Bab</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color);">-</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color); font-weight:800;">0.0%</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color); color:var(--text-muted); font-weight:800;">Belum Ada</td>
                    </tr>
                    <tr>
                        <td style="padding:10px 12px; border:1px solid var(--border-color);">Skor Kepuasan Pembelajaran</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color);">-</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color); font-weight:800;">0.0 / 5.0</td>
                        <td style="padding:10px 12px; border:1px solid var(--border-color); color:var(--text-muted); font-weight:800;">Belum Ada</td>
                    </tr>
                `;
            }
        }

        if (modal) modal.style.display = "flex";
    };

    window.closeModalLaporanPdf = function() {
        const modal = document.getElementById("modalLaporanMentorPdf");
        if (modal) modal.style.display = "none";
    };

    window.downloadMentorReportPdf = function() {
        showMentorToast("Mempersiapkan Dokumen...", "Menghubungkan data OBE kelas bimbingan untuk pencetakan PDF...", "info");
        setTimeout(() => {
            openModalLaporanPdf();
        }, 350);
    };

    window.showDayChartDetail = function(dayName, hours, students) {
        showMentorToast(`Statistik Hari ${dayName}`, `${hours} Jam Tayang â€¢ ${students} Siswa Aktif Mengikuti Materi`, "info");
    };

    window.saveMentorProfileSettings = function() {
        const name = document.getElementById("settingMentorName")?.value.trim() || currentMentor.name;
        const role = document.getElementById("settingMentorRole")?.value.trim();
        const email = document.getElementById("settingMentorEmail")?.value.trim();
        const phone = document.getElementById("settingMentorPhone")?.value.trim();
        const address = document.getElementById("settingMentorAddress")?.value.trim();
        const bio = document.getElementById("settingMentorBio")?.value.trim();

        const prof = { name, role, email, phone, address, bio, updated_at: new Date().toISOString() };
        localStorage.setItem("HHI_CURRENT_MENTOR_PROFILE", JSON.stringify(prof));

        const nameEl = document.getElementById("profMentorName");
        if (nameEl) nameEl.textContent = name;
        const roleEl = document.querySelector(".profile-badge-mentor");
        if (roleEl && role) roleEl.textContent = role;

        showMentorToast("Pengaturan Disimpan! ðŸ’¾", "Informasi profil dan preferensi akun Anda berhasil diperbarui.", "success");
        switchProfileTab("video");
    };

    function loadStoredMentorProfile() {
        const raw = localStorage.getItem("HHI_CURRENT_MENTOR_PROFILE");
        if (!raw) return;
        try {
            const p = JSON.parse(raw);
            if (p.name) {
                const nameEl = document.getElementById("profMentorName");
                if (nameEl) nameEl.textContent = p.name;
                const inputName = document.getElementById("settingMentorName");
                if (inputName) inputName.value = p.name;
            }
            if (p.role) {
                const roleEl = document.querySelector(".profile-badge-mentor");
                if (roleEl) roleEl.textContent = p.role;
                const inputRole = document.getElementById("settingMentorRole");
                if (inputRole) inputRole.value = p.role;
            }
            if (p.email) {
                const inputEmail = document.getElementById("settingMentorEmail");
                if (inputEmail) inputEmail.value = p.email;
            }
            if (p.phone) {
                const inputPhone = document.getElementById("settingMentorPhone");
                if (inputPhone) inputPhone.value = p.phone;
            }
            if (p.address) {
                const inputAddress = document.getElementById("settingMentorAddress");
                if (inputAddress) inputAddress.value = p.address;
            }
            if (p.bio) {
                const inputBio = document.getElementById("settingMentorBio");
                if (inputBio) inputBio.value = p.bio;
            }
        } catch(e) {}
    }
    loadStoredMentorProfile();
    syncCurrentMentorProfile();

    function syncMentorZeroStateUI() {
        if (!window.IS_ZERO_STATE) return;
        const elFollowers = document.getElementById("profMentorFollowers");
        const elLikes = document.getElementById("profMentorLikes");
        const elViews = document.getElementById("profMentorViews");
        if (elFollowers) elFollowers.textContent = "0";
        if (elLikes) elLikes.textContent = "0";
        if (elViews) elViews.textContent = "0";

        const elBelumDinilai = document.getElementById("statMentorTugasBelumDinilai");
        if (elBelumDinilai && elBelumDinilai.textContent.includes("12")) {
            elBelumDinilai.textContent = "0 Menunggu";
        }
    }
    syncMentorZeroStateUI();

    // Helper escape HTML
    function escapeHtml(str) {
        if (!str) return "";
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    // ================= 11. SUPABASE REALTIME SUBSCRIPTIONS =================
    if (typeof CloudService !== "undefined" && typeof CloudService.subscribeToTable === "function") {
        CloudService.subscribeToTable("chapter_assessments", () => {
            mentorChapterAssessmentLoadedClass = "";
            if (selectedClass?.id) {
                mentorChapterAssessmentLoadingClass = "";
                ensureMentorChapterAssessments(selectedClass.id);
            }
        });
        CloudService.subscribeToTable("student_enrollments", () => {
            mentorChapterAssessmentLoadedClass = "";
            mentorChapterAssessmentLoadingClass = "";
            if (selectedClass?.id) ensureMentorChapterAssessments(selectedClass.id);
        });
        CloudService.subscribeToTable("classes", () => {
            console.log("âš¡ Realtime: Perubahan kelas terdeteksi di Supabase!");
            renderMentorClasses();
        });
        CloudService.subscribeToTable("curriculum_modules", () => {
            console.log("âš¡ Realtime: Perubahan silabus modul terdeteksi di Supabase!");
            if (selectedClass) renderChaptersListWithLocks(selectedClass);
        });
        CloudService.subscribeToTable("class_discussions", (payload) => {
            if (selectedClass && payload?.new?.class_id === selectedClass.id) renderMentorClassDiscussions(selectedClass.id);
        });
    }

    // ================= SINKRONISASI REALTIME ANTAR-TAB BROWSER =================
    window.addEventListener("storage", (e) => {
        if (e.key === "hhi_pemahaman_db_v2") {
            console.log("âš¡ Mentor Realtime Inter-Tab: Terdeteksi perubahan pada Bank Soal & Evaluasi!");
            if (typeof renderMentorPemahamanCards === "function") renderMentorPemahamanCards();
        }
        if (e.key === "hhi_kurikulum_db_v4") {
            console.log("âš¡ Mentor Realtime Inter-Tab: Terdeteksi perubahan pada Kurikulum / Kelas!");
            if (typeof renderMentorClasses === "function") renderMentorClasses();
            if (selectedClass && typeof renderChaptersListWithLocks === "function") renderChaptersListWithLocks(selectedClass);
        }
        if (e.key === "hhi_videos_db_v3" || e.key === "HHI_SHARED_VIDEOS") {
            console.log("âš¡ Mentor Realtime Inter-Tab: Terdeteksi perubahan status Moderasi Video Reels!");
            if (typeof renderMentorExplore === "function") renderMentorExplore();
        }
    });

    // ================= PUSAT NOTIFIKASI MENTOR CONTROLLER =================
    let mentorNotifFilter = "all";

    window.toggleMentorNotifDrawer = function(forceState) {
        const drawer = document.getElementById("drawerMentorNotifikasi");
        const backdrop = document.getElementById("mentorNotifBackdrop");
        if (!drawer) return;

        const isCurrentlyOpen = drawer.style.display !== "none";
        const willOpen = typeof forceState === "boolean" ? forceState : !isCurrentlyOpen;

        if (willOpen) {
            drawer.style.display = "flex";
            if (backdrop) backdrop.style.display = "block";
            renderMentorNotifications();
        } else {
            drawer.style.display = "none";
            if (backdrop) backdrop.style.display = "none";
        }
    };

    window.filterMentorNotifs = function(filter, btn) {
        mentorNotifFilter = filter;
        document.querySelectorAll("#drawerMentorNotifikasi .notif-filter-chip").forEach(b => b.classList.remove("active"));
        if (btn) btn.classList.add("active");
        renderMentorNotifications();
    };

    window.markAllMentorNotifsRead = function() {
        if (typeof CloudService !== "undefined" && CloudService.markRoleNotificationsAsRead) {
            CloudService.markRoleNotificationsAsRead("mentor");
        }
        renderMentorNotifications();
        showMentorToast("Notifikasi Dibaca âœ“", "Seluruh notifikasi telah ditandai sebagai dibaca.", "success");
    };

    async function renderMentorNotifications() {
        const container = document.getElementById("mentorNotifListContainer");
        const unreadBadge = document.getElementById("mentorNotifUnreadCountBadge");
        const badgeDesktop = document.getElementById("badgeMentorNotifDesktop");
        const badgeMobile = document.getElementById("badgeMentorNotifMobile");
        if (!container) return;

        let notifs = [];
        if (typeof CloudService !== "undefined" && CloudService.getRoleNotifications) {
            notifs = await CloudService.getRoleNotifications("mentor");
        }

        const unreadCount = notifs.filter(n => !n.isRead).length;

        // Update badge counts
        if (unreadBadge) {
            unreadBadge.textContent = `${unreadCount} Baru`;
            unreadBadge.style.display = unreadCount > 0 ? "inline-block" : "none";
        }
        [badgeDesktop, badgeMobile].forEach(b => {
            if (b) {
                b.textContent = unreadCount > 9 ? "9+" : unreadCount;
                b.style.display = unreadCount > 0 ? "flex" : "none";
            }
        });

        // Filter data
        let filtered = notifs;
        if (mentorNotifFilter === "student") {
            filtered = notifs.filter(n => n.type === "student" || n.type === "task");
        } else if (mentorNotifFilter === "comment") {
            filtered = notifs.filter(n => n.type === "comment");
        } else if (mentorNotifFilter === "system") {
            filtered = notifs.filter(n => n.type === "system");
        }

        if (filtered.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:36px 16px; color:var(--text-muted);">
                    <div style="font-size:32px; margin-bottom:8px;">ðŸ”•</div>
                    <div style="font-size:12.5px; font-weight:700; color:var(--text-main);">Tidak ada notifikasi</div>
                    <div style="font-size:11px; margin-top:2px;">Semua aktivitas bimbingan telah diperbarui.</div>
                </div>
            `;
            return;
        }

        container.innerHTML = filtered.map(item => `
            <div class="notif-card-item ${item.isRead ? '' : 'unread'}" onclick="handleMentorNotifClick('${item.id}')">
                <div class="notif-icon-circle">
                    ${item.icon || 'ðŸ””'}
                </div>
                <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                        <h4 style="font-size:12px; font-weight:800; color:var(--text-main); margin:0;">${CloudService?.escapeHTML ? CloudService.escapeHTML(item.title) : item.title}</h4>
                        <span style="font-size:9.5px; font-weight:700; color:var(--text-muted);">${item.time || 'Baru saja'}</span>
                    </div>
                    <p style="font-size:11px; color:var(--text-muted); margin:3px 0 0; line-height:1.4;">${CloudService?.escapeHTML ? CloudService.escapeHTML(item.message) : item.message}</p>
                </div>
                ${!item.isRead ? '<div class="notif-unread-dot"></div>' : ''}
            </div>
        `).join("");
    }

    window.handleMentorNotifClick = function(notifId) {
        try {
            const raw = localStorage.getItem("hhi_notifs_mentor");
            if (raw) {
                const list = JSON.parse(raw);
                const target = list.find(n => n.id === notifId);
                if (target) {
                    target.isRead = true;
                    localStorage.setItem("hhi_notifs_mentor", JSON.stringify(list));
                    renderMentorNotifications();
                }
            }
        } catch (e) {}
    };

    // Listeners for realtime notification updates & live activities
    window.addEventListener("hhi_notif_changed", (e) => {
        if (e.detail && e.detail.role === "mentor") {
            renderMentorNotifications();
        }
    });

    window.addEventListener("hhi_realtime_notif", (e) => {
        const notif = e.detail || {};
        if (typeof CloudService !== "undefined" && CloudService.addRoleNotification) {
            CloudService.addRoleNotification("mentor", {
                type: notif.type || "system",
                title: notif.title || "Notifikasi Realtime",
                message: notif.text || notif.message || "Ada aktivitas baru di kelas bimbingan."
            });
        }
        addMentorLiveActivity({
            icon: notif.type === "tugas" ? "ðŸ“" : "ðŸ””",
            bg: "rgba(37,99,235,0.1)",
            color: "#2563eb",
            title: notif.title || "Aktivitas baru diterima",
            time: "Baru saja"
        });
    });

    window.addEventListener("hhi_realtime_comment", (e) => {
        const c = e.detail || {};
        addMentorLiveActivity({
            icon: "ðŸ’¬",
            bg: "rgba(245,158,11,0.1)",
            color: "#f59e0b",
            title: `Komentar baru dari ${c.author_name || c.username || 'Peserta'}`,
            time: "Baru saja"
        });
    });

    window.addEventListener("hhi_realtime_like", () => {
        addMentorLiveActivity({
            icon: "â¤ï¸",
            bg: "rgba(239,68,68,0.1)",
            color: "#ef4444",
            title: "Peserta menyukai materi kreasi video Anda",
            time: "Baru saja"
        });
    });

    if (typeof CloudService !== "undefined" && CloudService.initRealtimeNotificationListener) {
        CloudService.initRealtimeNotificationListener();
    }
    if (typeof CloudService !== "undefined" && CloudService.subscribeToTable) {
        CloudService.subscribeToTable("classes", (payload) => {
            if (payload.eventType === "UPDATE") {
                addMentorLiveActivity({
                    icon: "ðŸ“š",
                    bg: "rgba(16,185,129,0.1)",
                    color: "#10b981",
                    title: "Kurikulum & silabus kelas berhasil disinkronkan",
                    time: "Baru saja"
                });
            }
        });
    }

    // Inisialisasi awal badge count notifikasi & panel aktivitas
    setTimeout(() => {
        renderMentorNotifications();
        renderMentorActivitySidePanel();
    }, 400);

    // Inisialisasi awal
    switchMentorView("viewKelas");
});

