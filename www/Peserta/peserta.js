/**
 * HHI ACADEMY - LOGIKA APLIKASI PESERTA (PORTAL SISWA) v2.5
 * Fitur: 
 * 1. Materi Dashboard (Mini Course, Kurikulum Spotify Role Peserta)
 * 2. Explore (Sesi Scrolling Video Reels Vertikal Persis Index)
 * 3. Tombol + (Upload Video dari Peserta ke Cloudinary & Supabase)
 * 4. Cari (Pencarian Video & Tagar # Populer)
 * 5. Profile (Avatar Picker, Pengaturan, Aktivitasku Swipeable, & Mode HP/Web)
 */

document.addEventListener("DOMContentLoaded", async () => {
    // ================= 1. STATE & IDENTITAS SISWA =================
    const DEFAULT_STUDENT = {
        id: "std_hilal_01",
        name: "Hilal Hilmawan",
        email: "hilal@hhiacademy.id",
        bio: "hilal@hhiacademy.id • Semester 7",
        avatar: "👨‍🎓",
        role: "siswa"
    };

    function getStudentProfile() {
        try {
            const raw = localStorage.getItem("hhi_student_profile");
            if (!raw) return DEFAULT_STUDENT;
            return { ...DEFAULT_STUDENT, ...JSON.parse(raw) };
        } catch (e) {
            return DEFAULT_STUDENT;
        }
    }

    function saveStudentProfile(prof) {
        localStorage.setItem("hhi_student_profile", JSON.stringify(prof));
    }

    let currentStudent = getStudentProfile();

    // Sinkronisasi dengan pengguna aktif dari AuthGuard / Sistem Satpam
    try {
        const activeAuth = typeof AuthGuard !== "undefined" ? AuthGuard.getCurrentUser() : null;
        if (activeAuth) {
            currentStudent.id = activeAuth.id || currentStudent.id;
            currentStudent.name = activeAuth.full_name || currentStudent.name;
            currentStudent.email = activeAuth.email || currentStudent.email;
            currentStudent.avatar = activeAuth.avatar || currentStudent.avatar;
            if (activeAuth.bio) currentStudent.bio = activeAuth.bio;
        }
    } catch (e) {}

    // Auto-repair LocalStorage dari URL video usang (commondatastorage -> Cloudinary CDN)
    try {
        const cloudFallback = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
        ["hhi_kurikulum_db_v4", "hhi_videos_db_v3", "HHI_SHARED_VIDEOS"].forEach(k => {
            const raw = localStorage.getItem(k);
            if (raw && raw.includes("commondatastorage.googleapis.com")) {
                const repaired = raw.replace(/https:\/\/commondatastorage\.googleapis\.com\/gtv-videos-bucket\/sample\/[A-Za-z0-9_]+\.mp4/g, cloudFallback);
                localStorage.setItem(k, repaired);
            }
        });
    } catch (e) {}

    // ================= FLOATING TOAST NOTIFICATION PESERTA =================
    let pesertaToastTimer = null;
    window.showPesertaToast = function(title, desc = "", type = "success") {
        const toast = document.getElementById("pesertaToast");
        const icon = document.getElementById("pesertaToastIcon");
        const titleEl = document.getElementById("pesertaToastTitle");
        const descEl = document.getElementById("pesertaToastDesc");

        if (!toast) return;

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
                icon.className = "peserta-toast-icon success";
                icon.textContent = "✔";
            } else if (type === "warning") {
                icon.className = "peserta-toast-icon warning";
                icon.textContent = "⚠️";
            } else if (type === "info") {
                icon.className = "peserta-toast-icon info";
                icon.textContent = "ℹ️";
            } else {
                icon.className = "peserta-toast-icon error";
                icon.textContent = "✖";
            }
        }

        toast.style.display = "flex";
        if (typeof gsap !== "undefined") {
            gsap.fromTo(toast, { opacity: 0, y: 30, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.4)" });
        } else {
            toast.style.display = "flex";
        }

        if (pesertaToastTimer) clearTimeout(pesertaToastTimer);
        pesertaToastTimer = setTimeout(() => {
            hidePesertaToast();
        }, 3800);
    };

    window.hidePesertaToast = function() {
        const toast = document.getElementById("pesertaToast");
        if (!toast) return;
        if (typeof gsap !== "undefined") {
            gsap.to(toast, { opacity: 0, y: 20, duration: 0.2, ease: "power2.in", onComplete: () => { toast.style.display = "none"; } });
        } else {
            toast.style.display = "none";
        }
    };

    const DB_STORAGE_KEY = "hhi_kurikulum_db_v4";
    const VIDEO_FEED_KEY = "video_explorer_mvp_v4_videos";
    let activeStudentClass = null;
    let globalIsMuted = false;
    let activeCommentsVideoId = null;

    // ================= 2. DOM ELEMENTS =================
    const pesertaAppContainer = document.getElementById("pesertaAppContainer");
    const bottomNavItems = document.querySelectorAll(".bottom-nav-item");
    const appScreens = document.querySelectorAll(".app-screen");

    // Header & Greeting
    const headerAvatarText = document.getElementById("headerAvatarText");
    const headerAvatarBtn = document.getElementById("headerAvatarBtn");
    const studentGreeting = document.getElementById("studentGreeting");
    const welcomeStudentName = document.getElementById("welcomeStudentName");
    const btnTopDeviceSwitch = document.getElementById("btnTopDeviceSwitch");
    const topDeviceIcon = document.getElementById("topDeviceIcon");
    const topDeviceText = document.getElementById("topDeviceText");
    const btnTopThemeSwitch = document.getElementById("btnTopThemeSwitch");
    const btnPesertaLogout = document.getElementById("btnPesertaLogout");

    function applyPesertaTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        document.body.setAttribute("data-theme", theme);
        document.documentElement.classList.toggle("theme-dark", theme === "dark");
        document.documentElement.classList.toggle("theme-light", theme === "light");
        document.documentElement.classList.toggle("dark", theme === "dark");
        document.body.classList.toggle("theme-dark", theme === "dark");
        document.body.classList.toggle("theme-light", theme === "light");

        const iconEl = btnTopThemeSwitch?.querySelector(".theme-icon");
        if (iconEl) {
            iconEl.textContent = theme === "dark" ? "☀️" : "🌙";
        }
    }

    const savedTheme = localStorage.getItem("hhi_theme_preference") || localStorage.getItem("theme") || "light";
    applyPesertaTheme(savedTheme);

    if (btnTopThemeSwitch) {
        btnTopThemeSwitch.addEventListener("click", () => {
            const current = document.documentElement.getAttribute("data-theme") || "light";
            const nextTheme = current === "dark" ? "light" : "dark";
            applyPesertaTheme(nextTheme);
            localStorage.setItem("hhi_theme_preference", nextTheme);
            localStorage.setItem("theme", nextTheme);
        });
    }

    if (btnPesertaLogout) {
        btnPesertaLogout.addEventListener("click", () => {
            if (typeof AuthGuard !== "undefined") AuthGuard.logout(true);
            else {
                localStorage.removeItem("hhi_auth_user");
                window.location.href = "../login.html";
            }
        });
    }
    document.querySelectorAll(".btn-action-logout").forEach((btn) => {
        btn.addEventListener("click", () => {
            if (typeof AuthGuard !== "undefined") AuthGuard.logout(true);
            else {
                localStorage.removeItem("hhi_auth_user");
                window.location.href = "../login.html";
            }
        });
    });

    // Materi Screen
    const metricClassCount = document.getElementById("metricClassCount");
    const metricVideoCount = document.getElementById("metricVideoCount");
    const metricTuntasCount = document.getElementById("metricTuntasCount");
    const metricIpkValue = document.getElementById("metricIpkValue");
    const classCountBadge = document.getElementById("classCountBadge");
    const enrolledClassesContainer = document.getElementById("enrolledClassesContainer");
    const btnMateriJoinClass = document.getElementById("btnMateriJoinClass");

    // Class Detail
    const screenClassDetailStudent = document.getElementById("screenClassDetailStudent");
    const btnBackToMateri = document.getElementById("btnBackToMateri");
    const detailClassCode = document.getElementById("detailClassCode");
    const detailClassName = document.getElementById("detailClassName");
    const detailClassDesc = document.getElementById("detailClassDesc");
    const detailStudentProgressText = document.getElementById("detailStudentProgressText");
    const detailStudentProgressBar = document.getElementById("detailStudentProgressBar");
    const btnStudentStartReels = document.getElementById("btnStudentStartReels");
    const studentChapterList = document.getElementById("studentChapterList");
    const classSubTabButtons = document.querySelectorAll(".class-subtab-btn");

    // Explore Reels Feed
    const exploreReelsFeed = document.getElementById("exploreReelsFeed");
    const drawerCommentsExplore = document.getElementById("drawerCommentsExplore");
    const btnCloseCommentsExplore = document.getElementById("btnCloseCommentsExplore");
    const reelsCommentsList = document.getElementById("reelsCommentsList");
    const reelsCommentsTitle = document.getElementById("reelsCommentsTitle");
    const inputReelsComment = document.getElementById("inputReelsComment");
    const btnSendReelsComment = document.getElementById("btnSendReelsComment");

    // Upload Video Peserta (Tombol +)
    const btnBottomUploadVideo = document.getElementById("btnBottomUploadVideo");
    const modalUploadVideoPeserta = document.getElementById("modalUploadVideoPeserta");
    const btnCloseUploadModal = document.getElementById("btnCloseUploadModal");
    const btnCancelUploadVideo = document.getElementById("btnCancelUploadVideo");
    const btnSubmitUploadVideo = document.getElementById("btnSubmitUploadVideo");
    const dropzoneStudentVideo = document.getElementById("dropzoneStudentVideo");
    const inputStudentVideoFile = document.getElementById("inputStudentVideoFile");
    const studentVideoFileName = document.getElementById("studentVideoFileName");
    const studentVideoPreviewBox = document.getElementById("studentVideoPreviewBox");
    const studentVideoPreviewEl = document.getElementById("studentVideoPreviewEl");
    const inputStudentVideoTitle = document.getElementById("inputStudentVideoTitle");
    const inputStudentVideoTags = document.getElementById("inputStudentVideoTags");
    const inputStudentVideoDesc = document.getElementById("inputStudentVideoDesc");
    const uploadProgressContainer = document.getElementById("uploadProgressContainer");
    const uploadProgressLabel = document.getElementById("uploadProgressLabel");
    const uploadProgressPct = document.getElementById("uploadProgressPct");
    const uploadProgressBar = document.getElementById("uploadProgressBar");
    let pendingUploadStudentFile = null;

    // Search Screen
    const inputSearchQuery = document.getElementById("inputSearchQuery");
    const searchResultsGrid = document.getElementById("searchResultsGrid");
    const hashtagChipsContainer = document.getElementById("hashtagChipsContainer");
    let activeSearchTag = "semua";

    // Profile Screen
    const profileAvatarBadge = document.getElementById("profileAvatarBadge");
    const currentAvatarEmoji = document.getElementById("currentAvatarEmoji");
    const profileStudentName = document.getElementById("profileStudentName");
    const profileStudentBio = document.getElementById("profileStudentBio");
    const btnOpenEditProfile = document.getElementById("btnOpenEditProfile");
    const studentActivityTableBody = document.getElementById("studentActivityTableBody");
    const profileAvgScore = document.getElementById("profileAvgScore");
    const profScoreVideo = document.getElementById("profScoreVideo");
    const profScoreQuiz = document.getElementById("profScoreQuiz");
    const profScoreCheckpoint = document.getElementById("profScoreCheckpoint");
    const profScoreTugas = document.getElementById("profScoreTugas");
    const btnPrintTranscript = document.getElementById("btnPrintTranscript");

    // Modal Avatar & Edit Profile
    const modalAvatarPicker = document.getElementById("modalAvatarPicker");
    const btnCloseAvatarPicker = document.getElementById("btnCloseAvatarPicker");
    const btnCancelAvatarPicker = document.getElementById("btnCancelAvatarPicker");
    const modalEditProfile = document.getElementById("modalEditProfile");
    const btnCloseEditProfile = document.getElementById("btnCloseEditProfile");
    const btnCancelEditProfile = document.getElementById("btnCancelEditProfile");
    const btnSaveEditProfile = document.getElementById("btnSaveEditProfile");
    const inputEditProfileName = document.getElementById("inputEditProfileName");
    const inputEditProfileBio = document.getElementById("inputEditProfileBio");

    // Modal Join Class
    const modalJoinClass = document.getElementById("modalJoinClass");
    const btnCloseJoinModal = document.getElementById("btnCloseJoinModal");
    const btnCancelJoin = document.getElementById("btnCancelJoin");
    const btnSubmitJoinClass = document.getElementById("btnSubmitJoinClass");
    const inputClassCode = document.getElementById("inputClassCode");
    const joinErrorMessage = document.getElementById("joinErrorMessage");

    // Modal Evaluation
    const modalEvaluationPlay = document.getElementById("modalEvaluationPlay");
    const btnCloseEvalModal = document.getElementById("btnCloseEvalModal");
    const btnCancelEval = document.getElementById("btnCancelEval");
    const btnSubmitEvalAnswers = document.getElementById("btnSubmitEvalAnswers");
    const evalModalTypeBadge = document.getElementById("evalModalTypeBadge");
    const evalModalTitle = document.getElementById("evalModalTitle");
    const evalModalQuestionArea = document.getElementById("evalModalQuestionArea");
    let activeEvaluationContext = null;

    // Chat Mentoring
    const mentoringChatList = document.getElementById("mentoringChatList");
    const mentoringChatCount = document.getElementById("mentoringChatCount");
    const inputStudentChat = document.getElementById("inputStudentChat");
    const btnSendStudentChat = document.getElementById("btnSendStudentChat");
    const chipStudentTanya = document.getElementById("chipStudentTanya");

    // ================= 3. RENDER HEADER & PROFIL DATA =================
    function updateProfileUI() {
        if (headerAvatarText) headerAvatarText.textContent = currentStudent.avatar || "👨‍🎓";
        if (currentAvatarEmoji) currentAvatarEmoji.textContent = currentStudent.avatar || "👨‍🎓";
        const currentSettingsAvatarEmoji = document.getElementById("currentSettingsAvatarEmoji");
        if (currentSettingsAvatarEmoji) currentSettingsAvatarEmoji.textContent = currentStudent.avatar || "👨‍🎓";
        if (studentGreeting) studentGreeting.textContent = `${currentStudent.name} (Siswa)`;
        if (welcomeStudentName) welcomeStudentName.textContent = currentStudent.name.split(" ")[0];
        if (profileStudentName) profileStudentName.textContent = currentStudent.name;
        if (profileStudentBio) profileStudentBio.textContent = currentStudent.bio || `${currentStudent.email} • Semester 7`;
        if (inputEditProfileName) inputEditProfileName.value = currentStudent.name;
        if (inputEditProfileBio) inputEditProfileBio.value = currentStudent.bio || "";
        renderProfileXPAndLevel();
        renderObeRaporUI();
    }

    // ================= 4. PENGATURAN MODE TAMPILAN 100% NATIVE RESPONSIVE =================
    if (pesertaAppContainer) {
        pesertaAppContainer.classList.remove("mode-hp");
        pesertaAppContainer.classList.add("mode-web");
    }

    // ================= 5. NAVIGASI BOTTOM BAR =================
    function switchBottomTab(screenId) {
        appScreens.forEach((sc) => sc.classList.add("hidden"));
        const target = document.getElementById(screenId);
        if (target) target.classList.remove("hidden");

        // Toggle Mode TikTok Immersive (Header transparan tanpa border kotak)
        if (pesertaAppContainer) {
            if (screenId === "screenExplore") {
                pesertaAppContainer.classList.add("is-explore-active");
            } else {
                pesertaAppContainer.classList.remove("is-explore-active");
            }
        }

        bottomNavItems.forEach((btn) => {
            const isActive = btn.getAttribute("data-nav") === screenId;
            btn.classList.toggle("active", isActive);
            btn.classList.toggle("text-blue-400", isActive);
            btn.classList.toggle("text-slate-400", !isActive);
        });

        // Pause semua video reels jika pindah tab dari Explore
        if (screenId !== "screenExplore" && exploreReelsFeed) {
            exploreReelsFeed.querySelectorAll("video").forEach((v) => v.pause());
        }
        if (typeof searchPlayerVideo !== "undefined" && searchPlayerVideo) searchPlayerVideo.pause();
        if (typeof tikTokPlayerVideo !== "undefined" && tikTokPlayerVideo) tikTokPlayerVideo.pause();

        if (screenId === "screenMateri") renderMateriClasses();
        if (screenId === "screenExplore") renderExploreReels();
        if (screenId === "screenSearch") renderSearchGrid();
        if (screenId === "screenProfile") {
            renderProfileScores();
            renderStudentMyVideos();
        }
    }

    bottomNavItems.forEach((btn) => {
        btn.addEventListener("click", () => {
            const screenId = btn.getAttribute("data-nav");
            if (screenId) switchBottomTab(screenId);
        });
    });

    if (btnBackToMateri) {
        btnBackToMateri.addEventListener("click", () => switchBottomTab("screenMateri"));
    }

    // ================= 6. DATA LOCAL & SYNC =================
    function getLocalDatabase() {
        try {
            let raw = localStorage.getItem(DB_STORAGE_KEY);
            let data = null;
            if (raw) {
                data = JSON.parse(raw);
            }
            if (!data || !data.classes || data.classes.length === 0) {
                if (window.IS_ZERO_STATE) {
                    return { classes: [], pemahaman: [] };
                }
                data = {
                    classes: [
                        {
                            id: "cls_1",
                            name: "Advokasi & Kebijakan Publik",
                            desc: "Pelajari analisis kebijakan, logika advokasi, dan tata kelola pemerintahan.",
                            code: "KLS-ADV-01",
                            materi: [
                                {
                                    id: "mat_1",
                                    title: "Bab 1: Logika Demonstrasi & Partisipasi Sipil",
                                    part: "Part 1",
                                    videoTitle: "Logika Demonstrasi & Partisipasi Sipil",
                                    videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                                    linkedQuizId: "quiz_1",
                                    linkedQuizTitle: "Kuis Pilihan Ganda: Hak Konstitusi & DPR"
                                },
                                {
                                    id: "mat_2",
                                    title: "Bab 2: Mekanisme Perancangan Undang-Undang",
                                    part: "Part 2",
                                    videoTitle: "Mekanisme Perancangan UU & Kebijakan",
                                    videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                                    linkedQuizId: "cp_1",
                                    linkedQuizTitle: "Checkpoint: Refleksi Kasus Advokasi"
                                }
                            ],
                            students: [
                                { name: "Hilal Hilmawan", progress: "100%", status: "Selesai", videoPresensiScore: 100, quizScore: 98, checkpointScore: 92, tugasScore: 95, avgScore: 95, completedVideos: ["mat_1_v1", "mat_2_v1"] },
                                { name: "Siti Nurhaliza", progress: "75%", status: "Aktif", videoPresensiScore: 92, quizScore: 88, checkpointScore: 90, tugasScore: 86, avgScore: 88.7, completedVideos: ["mat_1_v1", "mat_2_v1"] }
                            ]
                        },
                        {
                            id: "cls_2",
                            name: "Komunikasi Politik & Media Digital",
                            desc: "Teknik kampanye digital dan pembuatan konten edukasi masyarakat.",
                            code: "KLS-POL-02",
                            materi: [
                                {
                                    id: "mat_3",
                                    title: "Bab 1: Algoritma Media & Resonansi Publik",
                                    part: "Part 1",
                                    videoTitle: "Algoritma Media & Resonansi Publik",
                                    videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                                    linkedQuizId: "flash_1",
                                    linkedQuizTitle: "Flash Card: Istilah Kunci"
                                }
                            ],
                            students: [
                                { name: "Ahmad Fauzi", progress: "90%", status: "Aktif", videoPresensiScore: 95, quizScore: 95, checkpointScore: 90, tugasScore: 91, avgScore: 92 },
                                { name: "Siti Nurhaliza", progress: "50%", status: "Aktif", videoPresensiScore: 85, quizScore: 80, checkpointScore: 82, tugasScore: 85, avgScore: 82.8, completedVideos: ["mat_3_v1"] }
                            ]
                        }
                    ],
                    pemahaman: []
                };
                localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(data));
            } else if (!window.IS_ZERO_STATE) {
                // Pastikan Siti Nurhaliza ada di data yang sudah tersimpan
                let modified = false;
                data.classes.forEach(c => {
                    if (c.students) {
                        const hasSiti = c.students.some(s => s.name === "Siti Nurhaliza");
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
                                completedVideos: ["mat_1_v1", "mat_2_v1"]
                            });
                            modified = true;
                        }
                    }
                });
                if (modified) {
                    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(data));
                }
            }
            return data;
        } catch (e) {
            return { classes: [], pemahaman: [] };
        }
    }

    function saveLocalDatabase(db) {
        localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    }

    function normalizeName(str) {
        return (str || "").toLowerCase().replace(/\./g, "").trim();
    }

    function findStudentRecord(cls) {
        if (!cls || !Array.isArray(cls.students)) return null;
        const myEmail = (currentStudent.email || "").toLowerCase().trim();
        const myName = normalizeName(currentStudent.name);
        return cls.students.find((s) =>
            (myEmail && s.email && s.email.toLowerCase().trim() === myEmail) ||
            (myName && normalizeName(s.name) === myName)
        ) || null;
    }

    function isVideoDoneEntry(completedVideos, svId, cleanSvTitle, rawTitle) {
        if (!Array.isArray(completedVideos)) return false;
        return completedVideos.some((cv) => {
            if (typeof cv === "string") return cv === svId || cv === cleanSvTitle || cv === rawTitle;
            return cv && (cv.videoId === svId || cv.videoTitle === cleanSvTitle || cv.videoTitle === rawTitle);
        });
    }

    function getNormalizedClassMateri(cls) {
        if (!cls) return [];
        if (Array.isArray(cls.materi) && cls.materi.length > 0) {
            return cls.materi;
        }
        if (Array.isArray(cls.chapters) && cls.chapters.length > 0) {
            return cls.chapters.map((ch, idx) => {
                const parts = Array.isArray(ch.parts) ? ch.parts : [];
                const videoParts = parts.filter((p) => p.type === "video" || (p.videoUrl && p.type !== "quiz" && p.type !== "checkpoint"));
                const evalPart = parts.find((p) => p.type === "quiz" || p.type === "checkpoint" || p.type === "tugas" || p.linkedQuizId);
                const firstVid = videoParts[0] || {};
                const cleanFallbackId = evalPart?.linkedQuizId || (evalPart ? evalPart.id : "");
                const cleanFallbackTitle = evalPart?.linkedQuizTitle || (evalPart ? evalPart.title : "");
                return {
                    id: ch.id || `mat_${cls.id}_${idx + 1}`,
                    title: ch.title || `Bab ${idx + 1}`,
                    desc: ch.desc || "",
                    part: firstVid.part || `Part 1`,
                    videoTitle: firstVid.title || ch.title || `Bab ${idx + 1}`,
                    videoUrl: firstVid.videoUrl || "",
                    videos: videoParts.map((vp, vpIdx) => ({
                        id: vp.id || `${ch.id || "bab"}_v${vpIdx + 1}`,
                        title: vp.title || `${ch.title || "Bab"} (Part ${vpIdx + 1})`,
                        videoUrl: vp.videoUrl || "",
                        part: vp.part || `Part ${vpIdx + 1}`,
                        duration: vp.duration || "1:15"
                    })),
                    linkedQuizId: cleanFallbackId || (videoParts[0] && videoParts[0].linkedQuizId) || "",
                    linkedQuizTitle: cleanFallbackTitle || (videoParts[0] && videoParts[0].linkedQuizTitle) || ""
                };
            }).filter((m) => (m.videos && m.videos.length > 0) || m.videoUrl || m.linkedQuizId);
        }
        return [];
    }

    async function loadSharedVideos() {
        let localVideos = [];
        try {
            const sharedRaw = localStorage.getItem("HHI_SHARED_VIDEOS") || localStorage.getItem("hhi_videos_db_v3") || localStorage.getItem(VIDEO_FEED_KEY);
            if (sharedRaw) localVideos = JSON.parse(sharedRaw) || [];
        } catch (e) {}

        let videos = [];
        // 1. Ambil dari Supabase jika online, lalu gabung metadata lokal (status moderasi, hashtag, author)
        if (typeof CloudService !== "undefined" && CloudService.isSupabaseReady()) {
            try {
                const cloudVideos = await CloudService.fetchVideosFromSupabase();
                if (cloudVideos && cloudVideos.length > 0) {
                    const localMap = new Map(localVideos.map(lv => [lv.id, lv]));
                    videos = cloudVideos.map(cv => {
                        const loc = localMap.get(cv.id);
                        return loc ? { ...cv, status: loc.status || "approved", author: loc.author || loc.mentor || "@mentor.hhi", category: loc.category || "", hashtag: loc.hashtag || "", type: loc.type || "" } : { ...cv, status: "approved" };
                    });
                    localVideos.forEach(lv => {
                        if (!videos.some(v => v.id === lv.id)) {
                            videos.push(lv);
                        }
                    });
                }
            } catch (e) {}
        }
        // 2. Fallback ke localStorage terpadu lintas role (Admin, Mentor, Peserta)
        if (videos.length === 0 && localVideos.length > 0) {
            videos = localVideos;
        }
        // 3. Fallback dummy jika kosong (hanya aktif jika bukan Zero State)
        if (videos.length === 0 && !window.IS_ZERO_STATE) {
            videos = [
                {
                    id: "vid_1",
                    title: "Desain UI Mobile Reels & Advokasi Publik",
                    description: "Belajar membuat video reels edukatif untuk aspirasi masyarakat #Advokasi #KebijakanPublik",
                    videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                    author: "Ir. H. Badra",
                    category: "Advokasi & Kebijakan",
                    hashtag: "#Advokasi #KebijakanPublik",
                    status: "approved",
                    likes: 124,
                    comments: [{ user: "Mentor HHI", text: "Struktur penyampaiannya sangat jelas!" }]
                },
                {
                    id: "vid_2",
                    title: "Strategi Komunikasi Massa & Media Digital",
                    description: "Teknik kampanye positif dan resonansi isu publik #Komunikasi #Media",
                    videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                    author: "Hilal Institute",
                    category: "Komunikasi Publik",
                    hashtag: "#Komunikasi #Media",
                    status: "approved",
                    likes: 89,
                    comments: []
                }
            ];
            localStorage.setItem(VIDEO_FEED_KEY, JSON.stringify(videos));
            localStorage.setItem("HHI_SHARED_VIDEOS", JSON.stringify(videos));
        }
        return videos;
    }

    function getVisiblePesertaVideos(allVideos) {
        const myNorm = normalizeName(currentStudent.name);
        return (allVideos || []).filter((v) => {
            const st = (v.status || "approved").toLowerCase();
            if (st === "rejected") return false;
            if (st === "pending") {
                return Boolean(myNorm && normalizeName(v.author) === myNorm);
            }
            return true;
        });
    }

    function saveSharedVideos(videos) {
        localStorage.setItem(VIDEO_FEED_KEY, JSON.stringify(videos));
        localStorage.setItem("HHI_SHARED_VIDEOS", JSON.stringify(videos));
        localStorage.setItem("hhi_videos_db_v3", JSON.stringify(videos));
    }

    // ================= 7. TAB 1: MATERI & MINI COURSE =================
    function renderMateriClasses() {
        const db = getLocalDatabase();
        const allClasses = (db.classes || []).filter((cls) => {
            const st = (cls.status || "Published").toLowerCase();
            if (st === "published") return true;
            return Boolean(findStudentRecord(cls));
        });
        enrolledClassesContainer.innerHTML = "";

        const myClasses = allClasses.filter((cls) => {
            if (!cls.students || cls.students.length === 0) return true;
            return Boolean(findStudentRecord(cls));
        });

        let totalVidsOverall = 0;
        let totalCompletedVids = 0;

        myClasses.forEach((cls) => {
            const studentData = findStudentRecord(cls) || {};
            const materiList = getNormalizedClassMateri(cls);
            materiList.forEach((m) => {
                totalVidsOverall += (m.videos && m.videos.length > 0) ? m.videos.length : 1;
            });
            totalCompletedVids += (studentData.completedVideos || []).length;
        });

        // Update Metrik Welcome
        if (metricClassCount) metricClassCount.textContent = myClasses.length;
        if (metricVideoCount) metricVideoCount.textContent = totalVidsOverall;
        const totalPct = totalVidsOverall > 0 ? Math.min(100, Math.round((totalCompletedVids / totalVidsOverall) * 100)) : 0;
        if (metricTuntasCount) metricTuntasCount.textContent = `${totalPct}%`;
        if (classCountBadge) classCountBadge.textContent = `${myClasses.length} Kelas`;

        if (myClasses.length === 0) {
            let availableCards = "";
            allClasses.forEach((cls) => {
                availableCards += `
                    <div class="p-3.5 rounded-2xl bg-darkCard border border-blue-500/30 flex flex-col gap-2.5 shadow-md">
                        <div class="flex items-start justify-between gap-2">
                            <div class="flex-1 min-w-0">
                                <span class="text-[9px] font-black uppercase tracking-wider text-blue-400 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">${escapeHtml(cls.code || 'KLS')}</span>
                                <h4 class="text-xs font-bold text-white mt-1">${escapeHtml(cls.name)}</h4>
                                <p class="text-[11px] text-slate-400 line-clamp-1">${escapeHtml(cls.desc || 'Kurikulum Pembelajaran Terpadu')}</p>
                            </div>
                        </div>
                        <button type="button" class="btn-quick-join-cls w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition shadow-lg shadow-blue-600/30" data-cls-id="${cls.id}">
                            <span>➕ Ikuti Kelas Ini (1-Klik)</span>
                        </button>
                    </div>
                `;
            });

            enrolledClassesContainer.innerHTML = `
                <div class="p-4 text-center bg-darkCard rounded-2xl border border-darkBorder flex flex-col items-center gap-2">
                    <span class="text-3xl">🎓</span>
                    <h4 class="text-xs font-bold text-white">Selamat Datang, ${escapeHtml(currentStudent.name)}!</h4>
                    <p class="text-[11px] text-slate-400 max-w-xs">Anda belum terdaftar di kelas manapun. Pilih kelas terbuka di bawah untuk langsung mulai belajar:</p>
                </div>
                <div class="space-y-2.5 mt-2">
                    ${availableCards || '<p class="text-xs text-slate-500 text-center py-4">Belum ada kelas yang dibuka oleh mentor.</p>'}
                </div>
            `;

            enrolledClassesContainer.querySelectorAll(".btn-quick-join-cls").forEach((b) => {
                b.addEventListener("click", () => {
                    const cid = b.getAttribute("data-cls-id");
                    quickEnrollStudent(cid);
                });
            });
            return;
        }

        myClasses.forEach((cls) => {
            const card = document.createElement("div");
            card.className = "p-3.5 rounded-2xl bg-darkCard border border-darkBorder hover:border-blue-500/40 transition flex flex-col gap-2.5 shadow-lg";

            const studentData = findStudentRecord(cls) || {};
            const materiList = getNormalizedClassMateri(cls);
            let totalVideos = 0;
            materiList.forEach((m) => {
                totalVideos += (m.videos && m.videos.length > 0) ? m.videos.length : 1;
            });

            const completedVids = (studentData.completedVideos || []).length;
            const pct = totalVideos > 0 ? Math.min(100, Math.round((completedVids / totalVideos) * 100)) : 0;

            card.innerHTML = `
                <div class="flex items-start justify-between gap-2">
                    <div class="flex-1 min-w-0">
                        <span class="text-[9px] font-black uppercase tracking-wider text-blue-400 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">${escapeHtml(cls.code || 'KLS')}</span>
                        <h3 class="text-xs font-extrabold text-white mt-1 leading-snug line-clamp-1">${escapeHtml(cls.name)}</h3>
                        <p class="text-[11px] text-slate-400 line-clamp-1 mt-0.5">${escapeHtml(cls.desc || 'Kurikulum Pembelajaran Terpadu')}</p>
                    </div>
                </div>

                <div class="bg-black/25 p-2 rounded-xl flex items-center justify-between text-[10px] text-slate-400">
                    <span>${materiList.length} Bab • ${totalVideos} Video</span>
                    <span class="text-emerald-400 font-extrabold">Progres: ${pct}%</span>
                </div>

                <div class="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full" style="width:${pct}%;"></div>
                </div>

                <button type="button" class="btn-open-class w-full py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 font-bold text-xs flex items-center justify-center gap-1.5 border border-blue-500/30 transition">
                    <span>Buka Playlist Bab</span>
                    <span>▶</span>
                </button>
            `;

            card.querySelector(".btn-open-class").addEventListener("click", () => openStudentClassDetail(cls));
            enrolledClassesContainer.appendChild(card);
        });
    }

    // Detail Kelas Spotify Tracklist
    function openStudentClassDetail(cls) {
        activeStudentClass = cls;
        appScreens.forEach((sc) => sc.classList.add("hidden"));
        screenClassDetailStudent.classList.remove("hidden");

        if (detailClassCode) detailClassCode.textContent = cls.code || "KLS-2026";
        if (detailClassName) detailClassName.textContent = cls.name;
        if (detailClassDesc) detailClassDesc.textContent = cls.desc || "Kurikulum pembelajaran mikro terpadu.";

        switchClassSubTab("paneModules");
        renderStudentChapterSyllabus(cls);
        renderClassMentoringChat(cls);
        updateStudentDetailProgress(cls);
    }

    function switchClassSubTab(paneId) {
        document.querySelectorAll(".class-tab-pane").forEach((p) => p.classList.add("hidden"));
        const target = document.getElementById(paneId);
        if (target) target.classList.remove("hidden");

        classSubTabButtons.forEach((btn) => {
            const isActive = btn.getAttribute("data-subtab") === paneId;
            btn.classList.toggle("active", isActive);
            btn.classList.toggle("text-slate-400", !isActive);
        });
    }

    classSubTabButtons.forEach((btn) => {
        btn.addEventListener("click", () => switchClassSubTab(btn.getAttribute("data-subtab")));
    });

    function updateStudentDetailProgress(cls) {
        const student = findStudentRecord(cls) || {};
        const completedVideos = student.completedVideos || [];
        const materiList = getNormalizedClassMateri(cls);

        let totalVideos = 0;
        materiList.forEach((m) => {
            totalVideos += (m.videos && m.videos.length > 0) ? m.videos.length : 1;
        });

        const pct = totalVideos > 0 ? Math.min(100, Math.round((completedVideos.length / totalVideos) * 100)) : 0;
        if (detailStudentProgressText) detailStudentProgressText.textContent = `${completedVideos.length}/${totalVideos} Video Selesai (${pct}%)`;
        if (detailStudentProgressBar) detailStudentProgressBar.style.width = `${pct}%`;
    }

    function renderStudentChapterSyllabus(cls) {
        studentChapterList.innerHTML = "";
        const materiList = getNormalizedClassMateri(cls);

        if (materiList.length === 0) {
            studentChapterList.innerHTML = `
                <div class="p-6 text-center bg-darkCard rounded-2xl border border-darkBorder text-slate-500 text-xs">
                    Materi di kelas ini sedang disusun oleh mentor.
                </div>
            `;
            return;
        }

        const student = findStudentRecord(cls) || {};
        const completedVideos = student.completedVideos || [];

        materiList.forEach((m, idx) => {
            const card = document.createElement("div");
            card.className = "student-chapter-card flex flex-col gap-2";

            // Evaluasi Sequential Mastery Gating: Bab N+1 terkunci sampai Bab N tuntas 3 pilar:
            // 1. Video tuntas (≥80%)
            // 2. Flashcard dipelajari
            // 3. Kuis pemahaman lulus (KKM 75)
            let isBabLocked = false;
            let lockReason = "";

            if (idx > 0) {
                const prevM = materiList[idx - 1];
                const prevSubVideos = (prevM.videos && prevM.videos.length > 0) ? prevM.videos : [{ id: (prevM.id || "mat") + "_v1", title: prevM.title }];
                const prevVidDone = prevSubVideos.every(sv => isVideoDoneEntry(completedVideos, sv.id, sv.title, prevM.title));
                const prevFcKey = `hhi_fc_done_${currentStudent.email || 'st'}_${cls.id}_${prevM.id || (idx - 1)}`;
                const prevFcDone = localStorage.getItem(prevFcKey) === "true";
                const prevQuizKey = `hhi_quiz_passed_${currentStudent.email || 'st'}_${prevM.linkedQuizId || prevM.id || (idx - 1)}`;
                const prevQuizDone = (localStorage.getItem(prevQuizKey) === "true") || (student.quizScore >= 75);

                if (!prevVidDone) {
                    isBabLocked = true;
                    lockReason = `Selesaikan video Bab ${idx} terlebih dahulu`;
                } else if (!prevFcDone) {
                    isBabLocked = true;
                    lockReason = `Pelajari flashcard ringkasan Bab ${idx} terlebih dahulu`;
                } else if (prevM.linkedQuizId && !prevQuizDone) {
                    isBabLocked = true;
                    lockReason = `Lulus kuis pemahaman Bab ${idx} (KKM 75) terlebih dahulu`;
                }
            }

            if (isBabLocked) {
                card.style.opacity = "0.7";
            }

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
                const isDone = isVideoDoneEntry(completedVideos, svId, cleanSvTitle, sv.title);
                const trackNumStr = String(svIdx + 1).padStart(2, '0');

                tracksHtml += `
                    <div class="student-track-row ${isBabLocked ? 'cursor-not-allowed' : ''}" data-bab-idx="${idx}" data-sv-idx="${svIdx}">
                        <div class="student-track-index">
                            <span class="student-track-num">${isBabLocked ? '🔒' : trackNumStr}</span>
                            <span class="student-track-play-hover">${isBabLocked ? '🔒' : '▶'}</span>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="text-xs font-bold text-white truncate">${escapeHtml(cleanSvTitle)}</div>
                            <div class="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                                <span>${escapeHtml(sv.part || ('Part ' + (svIdx + 1)))}</span>
                                ${isDone ? '<span class="text-emerald-400 font-extrabold">• Tuntas 80% (Presensi ✅)</span>' : (isBabLocked ? '<span class="text-amber-400 font-bold">• Terkunci</span>' : '<span class="text-slate-400">• Anti-Skip Aktif</span>')}
                            </div>
                        </div>
                        <div class="flex items-center gap-2 flex-shrink-0">
                            ${isDone ? '<span class="text-emerald-400 text-xs font-bold">✅</span>' : ''}
                            <span class="text-[10px] text-slate-500 font-semibold">1:17</span>
                        </div>
                    </div>
                `;
            });

            // Flashcard Row Bab Ini
            const fcKey = `hhi_fc_done_${currentStudent.email || 'st'}_${cls.id}_${m.id || idx}`;
            const isFcDone = localStorage.getItem(fcKey) === "true";
            const flashcardHtml = `
                <div class="student-checkpoint-row flex items-center justify-between student-flashcard-row ${isBabLocked ? 'cursor-not-allowed opacity-60' : ''}" data-bab-idx="${idx}" data-bab-title="${escapeHtml(m.title)}" style="background:rgba(59,130,246,0.08); border-color:rgba(59,130,246,0.25);">
                    <div class="flex items-center gap-2 flex-1 min-w-0">
                        <span class="text-sm">🗂️</span>
                        <div class="flex-1 min-w-0">
                            <div class="text-xs font-extrabold text-blue-300 truncate">Flashcard Konsep Bab ${idx + 1}</div>
                            <div class="text-[9px] text-slate-400">${isFcDone ? '<span class="text-emerald-400 font-bold">✓ Tuntas Dipelajari (+15 XP)</span>' : 'Pelajari ringkasan terminologi & konsep inti'}</div>
                        </div>
                    </div>
                    <span class="text-xs ${isFcDone ? 'text-emerald-400' : 'text-blue-400'} font-bold">${isFcDone ? 'Tuntas ✅' : 'Pelajari ›'}</span>
                </div>
            `;

            let checkpointHtml = "";
            if (m.linkedQuizId && m.linkedQuizTitle) {
                const quizPassedKey = `hhi_quiz_passed_${currentStudent.email || 'st'}_${m.linkedQuizId}`;
                const isQuizPassed = localStorage.getItem(quizPassedKey) === "true";
                checkpointHtml = `
                    <div class="student-checkpoint-row flex items-center justify-between ${isBabLocked ? 'cursor-not-allowed opacity-60' : ''}" data-quiz-id="${m.linkedQuizId}">
                        <div class="flex items-center gap-2 flex-1 min-w-0">
                            <span class="text-sm">📝</span>
                            <div class="flex-1 min-w-0">
                                <div class="text-xs font-extrabold text-blue-300 truncate">${escapeHtml(m.linkedQuizTitle)}</div>
                                <div class="text-[9px] text-slate-400">${isQuizPassed ? '<span class="text-emerald-400 font-bold">✓ Lulus KKM 75 (+30 XP)</span>' : 'Uji Pemahaman Checkpoint Bab (KKM 75)'}</div>
                            </div>
                        </div>
                        <span class="text-xs ${isQuizPassed ? 'text-emerald-400' : 'text-blue-400'} font-bold">${isQuizPassed ? 'Lulus ✅' : 'Mulai Kuis ›'}</span>
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="flex items-start justify-between border-b border-darkBorder pb-2">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-[9px] font-black uppercase text-blue-400 tracking-wider">BAB ${idx + 1}</span>
                            ${isBabLocked ? `<span class="text-[9px] font-black uppercase text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30">🔒 Terkunci</span>` : '<span class="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30">Aktif</span>'}
                        </div>
                        <h4 class="text-xs font-extrabold text-white leading-snug mt-0.5">${escapeHtml(m.title)}</h4>
                        <div class="text-[10px] text-slate-400 mt-0.5">${subVideos.length} Video Part • ${escapeHtml(m.part || 'Part 1')}</div>
                        ${isBabLocked ? `<div class="text-[10px] text-amber-400 mt-1 font-semibold">⚠️ ${escapeHtml(lockReason)}</div>` : ''}
                    </div>
                    <button type="button" class="btn-play-bab w-8 h-8 rounded-full ${isBabLocked ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/30 active:scale-95'} flex items-center justify-center text-xs transition" data-bab-idx="${idx}" title="${isBabLocked ? lockReason : 'Putar Bab Ini'}">
                        <span class="ml-0.5">${isBabLocked ? '🔒' : '▶'}</span>
                    </button>
                </div>

                ${m.desc ? `<p class="text-[11px] text-slate-300 py-1">${escapeHtml(m.desc)}</p>` : ''}

                <div class="flex flex-col">
                    ${tracksHtml}
                </div>

                ${flashcardHtml}
                ${checkpointHtml}
            `;

            card.querySelectorAll(".student-track-row").forEach((row) => {
                row.addEventListener("click", () => {
                    if (isBabLocked) {
                        return showPesertaToast("Bab Masih Terkunci 🔒", `Urutan wajib: ${lockReason}. Tuntaskan Bab ${idx} terlebih dahulu.`, "warning");
                    }
                    const svIdx = parseInt(row.getAttribute("data-sv-idx"), 10) || 0;
                    startReelsPlayer(cls, m, svIdx);
                });
            });

            card.querySelector(".btn-play-bab").addEventListener("click", () => {
                if (isBabLocked) {
                    return showPesertaToast("Bab Masih Terkunci 🔒", `Urutan wajib: ${lockReason}. Tuntaskan Bab ${idx} terlebih dahulu.`, "warning");
                }
                startReelsPlayer(cls, m, 0);
            });

            const fcRow = card.querySelector(".student-flashcard-row");
            if (fcRow) {
                fcRow.addEventListener("click", () => {
                    if (isBabLocked) {
                        return showPesertaToast("Bab Masih Terkunci 🔒", `Urutan wajib: ${lockReason}. Tuntaskan Bab ${idx} terlebih dahulu.`, "warning");
                    }
                    openFlashcardModal(cls, m, idx);
                });
            }

            const cpRow = card.querySelector(".student-checkpoint-row:not(.student-flashcard-row)");
            if (cpRow) {
                cpRow.addEventListener("click", () => {
                    if (isBabLocked) {
                        return showPesertaToast("Bab Masih Terkunci 🔒", `Urutan wajib: ${lockReason}. Tuntaskan Bab ${idx} terlebih dahulu.`, "warning");
                    }
                    const quizId = cpRow.getAttribute("data-quiz-id");
                    openEvaluationModal(quizId, m.title);
                });
            }

            studentChapterList.appendChild(card);
        });
    }

    if (btnStudentStartReels) {
        btnStudentStartReels.addEventListener("click", () => {
            const materiList = getNormalizedClassMateri(activeStudentClass);
            if (!activeStudentClass || materiList.length === 0) {
                return showPesertaToast("Materi Belum Tersedia", "Kelas ini belum memiliki materi pembelajaran.", "warning");
            }
            startReelsPlayer(activeStudentClass, null, 0);
        });
    }

    function startReelsPlayer(cls, specificBab, startIndex = 0) {
        const materiList = specificBab ? [specificBab] : getNormalizedClassMateri(cls);
        localStorage.setItem("hhi_active_reels_course", JSON.stringify({
            classId: cls.id,
            className: specificBab ? `${cls.name} • ${specificBab.title}` : cls.name,
            classCode: cls.code,
            startIndex: startIndex,
            returnUrl: "Peserta/peserta.html",
            materi: materiList
        }));
        window.location.href = "../reels_kurikulum.html";
    }

    // ================= 8. TAB 2: EXPLORE (DUAL VIEW: REELS IMERSIF & KATALOG GRID) =================
    let currentExploreSubView = "reels";
    let activeKatalogFilter = "all";

    const tabExploreReels = document.getElementById("tabExploreReels");
    const tabExploreKatalog = document.getElementById("tabExploreKatalog");
    const exploreKatalogContainer = document.getElementById("exploreKatalogContainer");
    const katalogVideoGrid = document.getElementById("katalogVideoGrid");
    const katalogFilterChips = document.getElementById("katalogFilterChips");

    function switchExploreSubView(subView) {
        currentExploreSubView = subView;
        if (subView === "reels") {
            if (tabExploreReels) {
                tabExploreReels.className = "px-3 py-1 rounded-full text-xs font-extrabold transition text-white bg-blue-600 shadow-sm active:scale-95";
            }
            if (tabExploreKatalog) {
                tabExploreKatalog.className = "px-3 py-1 rounded-full text-xs font-bold transition text-slate-300 hover:text-white active:scale-95";
            }
            if (exploreReelsFeed) exploreReelsFeed.classList.remove("hidden");
            if (exploreKatalogContainer) exploreKatalogContainer.classList.add("hidden");
            setupReelsFeedObserver();
        } else {
            if (tabExploreKatalog) {
                tabExploreKatalog.className = "px-3 py-1 rounded-full text-xs font-extrabold transition text-white bg-blue-600 shadow-sm active:scale-95";
            }
            if (tabExploreReels) {
                tabExploreReels.className = "px-3 py-1 rounded-full text-xs font-bold transition text-slate-300 hover:text-white active:scale-95";
            }
            if (exploreReelsFeed) {
                exploreReelsFeed.classList.add("hidden");
                exploreReelsFeed.querySelectorAll("video").forEach(v => v.pause());
            }
            if (exploreKatalogContainer) exploreKatalogContainer.classList.remove("hidden");
            renderExploreKatalog(activeKatalogFilter);
        }
    }

    if (tabExploreReels) tabExploreReels.addEventListener("click", () => switchExploreSubView("reels"));
    if (tabExploreKatalog) tabExploreKatalog.addEventListener("click", () => switchExploreSubView("katalog"));

    if (katalogFilterChips) {
        katalogFilterChips.addEventListener("click", (e) => {
            const btn = e.target.closest(".katalog-chip");
            if (!btn) return;
            katalogFilterChips.querySelectorAll(".katalog-chip").forEach(b => {
                b.className = "katalog-chip px-3 py-1 rounded-full text-[11px] font-medium bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition";
            });
            btn.className = "katalog-chip active px-3 py-1 rounded-full text-[11px] font-bold bg-blue-600 text-white border border-blue-500 transition";
            activeKatalogFilter = btn.getAttribute("data-filter") || "all";
            renderExploreKatalog(activeKatalogFilter);
        });
    }

    async function renderExploreKatalog(filter = "all") {
        if (!katalogVideoGrid) return;
        katalogVideoGrid.innerHTML = "";

        const rawVideos = getVisiblePesertaVideos(await loadSharedVideos());
        // Anti-duplicate deduplication
        const seenSearchKeys = new Set();
        const allVideos = [];
        rawVideos.forEach((v) => {
            const key = v.id || `${v.title}|${v.videoUrl || ""}`;
            if (!seenSearchKeys.has(key)) {
                seenSearchKeys.add(key);
                allVideos.push(v);
            }
        });
        let filtered = allVideos;
        if (filter === "tugas") {
            filtered = allVideos.filter(v => v.type === "tugas" || (v.hashtag || "").toLowerCase().includes("tugas") || v.isStudentUpload);
        } else if (filter === "advokasi") {
            filtered = allVideos.filter(v => (v.category || "").toLowerCase().includes("advokasi") || (v.hashtag || "").toLowerCase().includes("advokasi"));
        } else if (filter === "kebijakan") {
            filtered = allVideos.filter(v => (v.category || "").toLowerCase().includes("kebijakan") || (v.hashtag || "").toLowerCase().includes("kebijakan"));
        } else if (filter === "komunikasi") {
            filtered = allVideos.filter(v => (v.category || "").toLowerCase().includes("komunikasi") || (v.hashtag || "").toLowerCase().includes("komunikasi"));
        }

        if (filtered.length === 0) {
            katalogVideoGrid.innerHTML = `
                <div class="col-span-2 py-10 flex flex-col items-center justify-center text-slate-400 text-center">
                    <span class="text-3xl mb-1">🔍</span>
                    <b class="text-xs text-white">Tidak ada materi pada kategori ini</b>
                    <p class="text-[10px]">Coba pilih tagar filter lainnya di atas.</p>
                </div>
            `;
            return;
        }

        filtered.forEach(vid => {
            const card = document.createElement("div");
            card.className = "search-video-card bg-darkCard border border-darkBorder rounded-xl overflow-hidden cursor-pointer hover:border-blue-500 transition group flex flex-col";
            const isTugas = vid.type === "tugas" || (vid.hashtag || "").toLowerCase().includes("tugas");

            card.innerHTML = `
                <div class="search-video-thumb-container relative aspect-[9/13] bg-black overflow-hidden">
                    <video class="search-video-thumb w-full h-full object-cover group-hover:scale-105 transition duration-300" src="${vid.videoUrl}" preload="metadata" muted></video>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none"></div>
                    
                    <!-- Duration & Tag Badge -->
                    <span class="absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-sm border border-white/10">0:45</span>
                    <span class="absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full ${isTugas ? 'bg-amber-500/80 text-white' : 'bg-blue-600/80 text-white'} backdrop-blur-sm shadow-sm">
                        ${isTugas ? '🎓 Tugas' : '📚 Materi'}
                    </span>

                    <!-- Bottom Overlay on Thumb -->
                    <div class="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[10px] text-white">
                        <span class="font-bold flex items-center gap-1">❤️ ${vid.likes || 0}</span>
                        <span class="text-slate-300 text-[9.5px]">💬 ${(vid.comments || []).length}</span>
                    </div>
                </div>

                <div class="p-2.5 flex flex-col gap-1 flex-1 justify-between">
                    <h4 class="text-[11px] font-bold text-white line-clamp-2 group-hover:text-blue-400 transition leading-snug">
                        ${escapeHtml(vid.title)}
                    </h4>
                    <div class="flex items-center gap-1 text-[9.5px] text-slate-400 mt-1">
                        <span class="w-3.5 h-3.5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-[8px] font-bold">✓</span>
                        <span class="truncate">${escapeHtml(vid.author || '@mentor.hhi')}</span>
                    </div>
                </div>
            `;

            // On click card: Switch to Reels view and scroll directly to that video
            card.addEventListener("click", () => {
                switchExploreSubView("reels");
                setTimeout(() => {
                    const targetSlide = exploreReelsFeed.querySelector(`[data-id="${vid.id}"]`);
                    if (targetSlide) {
                        targetSlide.scrollIntoView({ behavior: "smooth" });
                        const targetVid = targetSlide.querySelector("video");
                        if (targetVid) {
                            targetVid.currentTime = 0;
                            targetVid.play().catch(() => {});
                        }
                    }
                }, 100);
            });

            katalogVideoGrid.appendChild(card);
        });
    }

    async function renderExploreReels() {
        if (!exploreReelsFeed) return;
        exploreReelsFeed.innerHTML = "";

        const videos = getVisiblePesertaVideos(await loadSharedVideos());
        if (videos.length === 0) {
            exploreReelsFeed.innerHTML = `
                <div class="h-full flex flex-col items-center justify-center text-slate-400 gap-2 p-6 text-center">
                    <span class="text-4xl">📭</span>
                    <b class="text-sm text-white">Belum Ada Video Reels</b>
                    <p class="text-xs">Klik tombol + di navigasi bawah untuk mengunggah video pertama dari peserta!</p>
                </div>
            `;
            return;
        }

        const userInteractions = (typeof CloudService !== "undefined" && CloudService.fetchUserInteractions)
            ? await CloudService.fetchUserInteractions(currentStudent?.id)
            : { followedHandles: new Set(), likedReelIds: new Set(), savedReelIds: new Set() };

        videos.forEach((vid, idx) => {
            const slide = document.createElement("div");
            slide.className = "reels-slide-item";
            slide.setAttribute("data-id", vid.id);
            slide.setAttribute("data-index", idx);

            const isLiked = (vid.isLiked || userInteractions.likedReelIds.has(vid.id)) ? "liked" : "";
            const commentsCount = (vid.comments || []).length;
            const isTugas = vid.type === "tugas" || (vid.hashtag || "").toLowerCase().includes("tugas");
            const isPending = vid.status === "pending";

            const rawAuthor = vid.author || vid.creator || vid.mentor || "peserta.hhi";
            const authorHandle = rawAuthor.startsWith("@") ? rawAuthor : `@${rawAuthor.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
            const isFollowed = userInteractions.followedHandles.has(authorHandle) || userInteractions.followedHandles.has(rawAuthor);

            slide.innerHTML = `
                <video class="reels-slide-video" data-src="${vid.videoUrl}" ${idx <= 1 ? `src="${vid.videoUrl}"` : ''} loop playsinline preload="${idx <= 1 ? 'metadata' : 'none'}"></video>
                <div class="reels-bottom-gradient"></div>

                <!-- Slim Progress Bar Track (TikTok Style) -->
                <div class="reels-progress-track" title="Ketuk untuk memajukan durasi">
                    <div class="reels-progress-fill" style="width: 0%;"></div>
                </div>

                <!-- Overlay Info -->
                <div class="reels-overlay-info">
                    <div class="reels-creator-pill flex items-center gap-1.5 flex-wrap">
                        <span class="font-extrabold text-white text-xs">${escapeHtml(authorHandle)}</span>
                        <span class="text-blue-400 font-bold text-xs">✓</span>
                        <button type="button" class="btn-follow-creator text-[10px] px-2 py-0.5 rounded-full font-bold transition ${isFollowed ? 'bg-slate-700/90 text-slate-300 border border-slate-600' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'}" data-author="${escapeHtml(authorHandle)}">
                            ${isFollowed ? 'Mengikuti' : '+ Ikuti'}
                        </button>
                        <span class="text-[9px] px-1.5 py-0.5 rounded font-bold ${isTugas ? 'bg-amber-500/30 text-amber-200 border border-amber-400/30' : 'bg-blue-500/30 text-blue-200 border border-blue-400/30'}">
                            ${isTugas ? '🎓 Tugas Praktik' : '💡 Materi Edukasi'}
                        </span>
                        ${isPending ? '<span class="text-[8.5px] px-1.5 py-0.5 rounded bg-yellow-500/30 text-yellow-300 border border-yellow-400/30 font-bold">⏳ Menunggu Moderasi</span>' : ''}
                    </div>
                    <div class="reels-title-text">${escapeHtml(vid.title)}</div>
                    <div class="reels-desc-text">${escapeHtml(vid.description || '')}</div>
                </div>

                <!-- Right Action Sidebar -->
                <div class="reels-actions-bar">
                    <button type="button" class="reels-action-btn btn-like-reels ${isLiked}" data-id="${vid.id}" title="Sukai Video">
                        <div class="reels-icon-circle">❤️</div>
                        <span class="like-counter-val">${vid.likes || 0}</span>
                    </button>

                    <button type="button" class="reels-action-btn btn-comment-reels" data-id="${vid.id}" title="Lihat Komentar">
                        <div class="reels-icon-circle">💬</div>
                        <span class="comment-counter-val">${commentsCount}</span>
                    </button>

                    <button type="button" class="reels-action-btn btn-sound-reels" title="Pengaturan Audio">
                        <div class="reels-icon-circle sound-icon-el">${globalIsMuted ? "🔇" : "🔊"}</div>
                        <span class="sound-label-el">${globalIsMuted ? "Mute" : "Audio"}</span>
                    </button>

                    <button type="button" class="reels-action-btn btn-share-reels" data-id="${vid.id}" title="Bagikan Video">
                        <div class="reels-icon-circle">↗️</div>
                        <span>Bagi</span>
                    </button>
                </div>
            `;

            const videoEl = slide.querySelector("video");
            const progressFill = slide.querySelector(".reels-progress-fill");
            const progressTrack = slide.querySelector(".reels-progress-track");

            if (videoEl) {
                const fallbackCdn = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
                videoEl.onerror = () => {
                    console.warn("[PesertaReels] Video gagal dimuat, beralih ke Cloudinary CDN...");
                    if (videoEl.src !== fallbackCdn) {
                        videoEl.src = fallbackCdn;
                        videoEl.load();
                        videoEl.play().catch(() => {});
                    }
                };
                videoEl.addEventListener("timeupdate", () => {
                    if (!videoEl.duration) return;
                    const pct = (videoEl.currentTime / videoEl.duration) * 100;
                    if (progressFill) progressFill.style.width = `${pct}%`;
                });

                // Tap-to-pause pada video reels
                videoEl.addEventListener("click", (e) => {
                    e.stopPropagation();
                    let anim = slide.querySelector(".reels-play-indicator");
                    if (!anim) {
                        anim = document.createElement("div");
                        anim.className = "reels-play-indicator";
                        slide.appendChild(anim);
                    }
                    if (videoEl.paused) {
                        videoEl.play().catch(() => {});
                        anim.textContent = "▶";
                    } else {
                        videoEl.pause();
                        anim.textContent = "⏸";
                    }
                    anim.classList.remove("fade-out");
                    void anim.offsetWidth;
                    anim.classList.add("fade-out");
                });

                // Scrubbing durasi via click pada progress track
                if (progressTrack) {
                    progressTrack.addEventListener("click", (e) => {
                        e.stopPropagation();
                        const rect = progressTrack.getBoundingClientRect();
                        const clickX = e.clientX - rect.left;
                        const fraction = Math.max(0, Math.min(1, clickX / rect.width));
                        if (videoEl.duration) {
                            videoEl.currentTime = fraction * videoEl.duration;
                        }
                    });
                }
            }

            // Follow Creator Trigger
            const btnFollow = slide.querySelector(".btn-follow-creator");
            if (btnFollow) {
                btnFollow.addEventListener("click", async (e) => {
                    e.stopPropagation();
                    const currentlyFollowing = btnFollow.textContent.trim() === "Mengikuti";
                    const newFollowingState = !currentlyFollowing;

                    btnFollow.textContent = newFollowingState ? "Mengikuti" : "+ Ikuti";
                    btnFollow.className = `btn-follow-creator text-[10px] px-2 py-0.5 rounded-full font-bold transition ${newFollowingState ? 'bg-slate-700/90 text-slate-300 border border-slate-600' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'}`;

                    const userId = currentStudent?.id || "usr_peserta";
                    if (typeof CloudService !== "undefined") {
                        if (typeof CloudService.toggleMentorFollow === "function") {
                            await CloudService.toggleMentorFollow(authorHandle, userId, newFollowingState);
                        }
                        if (typeof CloudService.toggleUserFollow === "function" && vid.author_id) {
                            await CloudService.toggleUserFollow(userId, vid.author_id, newFollowingState);
                        }
                    }
                    showPesertaToast(newFollowingState ? "Mengikuti Kreator ✓" : "Batal Mengikuti", `Anda ${newFollowingState ? 'sekarang mengikuti' : 'berhenti mengikuti'} ${authorHandle}.`, "info");
                });
            }

            // Like Toggle dengan Sinkronisasi Supabase Realtime (Optimistic UI)
            const likeBtn = slide.querySelector(".btn-like-reels");
            likeBtn.addEventListener("click", () => {
                vid.isLiked = !vid.isLiked;
                vid.likes = vid.isLiked ? (vid.likes || 0) + 1 : Math.max(0, (vid.likes || 1) - 1);
                saveSharedVideos(videos);
                likeBtn.classList.toggle("liked", vid.isLiked);
                const counter = likeBtn.querySelector(".like-counter-val");
                if (counter) counter.textContent = vid.likes;

                // Sinkronkan ke Supabase
                const user = (typeof CloudService !== "undefined" && CloudService.getCurrentUser) ? CloudService.getCurrentUser() : null;
                const userId = user?.id || currentStudent?.id || "usr_peserta";
                if (typeof CloudService !== "undefined" && typeof CloudService.toggleReelLike === "function") {
                    CloudService.toggleReelLike(vid.id, userId, vid.isLiked);
                }
            });

            // Comment Sheet Trigger with background scroll lock
            slide.querySelector(".btn-comment-reels").addEventListener("click", () => {
                openReelsComments(vid);
            });

            // Sound Toggle
            const soundBtn = slide.querySelector(".btn-sound-reels");
            soundBtn.addEventListener("click", () => {
                globalIsMuted = !globalIsMuted;
                exploreReelsFeed.querySelectorAll("video").forEach((v) => v.muted = globalIsMuted);
                exploreReelsFeed.querySelectorAll(".sound-icon-el").forEach((ic) => ic.textContent = globalIsMuted ? "🔇" : "🔊");
                exploreReelsFeed.querySelectorAll(".sound-label-el").forEach((lb) => lb.textContent = globalIsMuted ? "Mute" : "Audio");
            });

            // Share Trigger (Native Share + Fallback Clipboard)
            const btnShare = slide.querySelector(".btn-share-reels");
            if (btnShare) {
                btnShare.addEventListener("click", async (e) => {
                    e.stopPropagation();
                    const shareData = {
                        title: vid.title || "Video Pembelajaran HHI Academy",
                        text: `Tonton materi video "${vid.title || 'HHI Academy'}" oleh ${authorHandle} di HHI Academy!`,
                        url: window.location.href
                    };
                    if (navigator.share) {
                        try {
                            await navigator.share(shareData);
                            showPesertaToast("Berhasil Dibagikan ✓", "Menu berbagi berhasil dibuka!", "success");
                            return;
                        } catch (err) {
                            if (err.name === "AbortError") return;
                        }
                    }
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(window.location.href);
                        showPesertaToast("Tautan Disalin ✓", "Tautan video berhasil disalin ke clipboard!", "success");
                    }
                });
            }

            exploreReelsFeed.appendChild(slide);
        });

        setupReelsFeedObserver();
    }

    function recordAttendanceWatch(vid) {
        const db = getLocalDatabase();
        if (db.classes && db.classes.length > 0) {
            db.classes.forEach((cls) => {
                if (cls.students) {
                    const std = cls.students.find((s) => s.name === currentStudent.name);
                    if (std) {
                        if (!std.completedVideos) std.completedVideos = [];
                        if (!std.completedVideos.includes(vid.id)) {
                            std.completedVideos.push(vid.id);
                            std.videoPresensiScore = Math.min(100, (std.videoPresensiScore || 80) + 5);
                        }
                    }
                }
            });
            saveLocalDatabase(db);
        }
    }

    // IntersectionObserver dengan DOM Video Recycling / Lazy Buffer Memory Management
    function setupReelsFeedObserver() {
        const slides = exploreReelsFeed.querySelectorAll(".reels-slide-item");
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
                    const currentIdx = parseInt(entry.target.getAttribute("data-index"), 10) || 0;

                    slides.forEach((sl) => {
                        const sIdx = parseInt(sl.getAttribute("data-index"), 10) || 0;
                        const sVid = sl.querySelector("video");
                        if (!sVid) return;

                        const distance = Math.abs(sIdx - currentIdx);
                        if (distance <= 1) {
                            // Jarak dekat (slide aktif atau tetangga): pasang src
                            const targetSrc = sVid.getAttribute("data-src");
                            if (targetSrc && (!sVid.getAttribute("src") || sVid.src === "")) {
                                sVid.src = targetSrc;
                                sVid.load();
                            }
                            if (distance === 0) {
                                sVid.muted = globalIsMuted;
                                sVid.play().catch(() => {});
                            } else {
                                if (!sVid.paused) sVid.pause();
                            }
                        } else {
                            // Jarak jauh (> 1 slide): bersihkan buffer RAM dan dettach src
                            if (!sVid.paused) sVid.pause();
                            if (sVid.getAttribute("src") || sVid.src) {
                                sVid.removeAttribute("src");
                                sVid.load(); // Flush memory
                            }
                        }
                    });

                    // Infinite Scroll: Otomatis muat batch berikutnya saat mendekati 2 slide terakhir
                    if (currentIdx >= slides.length - 2 && typeof loadMorePesertaReelsBatch === "function") {
                        loadMorePesertaReelsBatch();
                    }
                }
            });
        }, { threshold: 0.5 });

        slides.forEach((sl) => observer.observe(sl));
    }

    let isFetchingPesertaReels = false;
    let pesertaPaginationOffset = 8;
    async function loadMorePesertaReelsBatch() {
        if (isFetchingPesertaReels) return;
        isFetchingPesertaReels = true;
        if (typeof CloudService !== "undefined" && typeof CloudService.fetchVideosFromSupabase === "function") {
            try {
                const moreVids = await CloudService.fetchVideosFromSupabase(6, pesertaPaginationOffset);
                if (moreVids && moreVids.length > 0) {
                    pesertaPaginationOffset += moreVids.length;
                    const currentTotal = exploreReelsFeed.querySelectorAll(".reels-slide-item").length;
                    moreVids.forEach((vid, idx) => {
                        const newIndex = currentTotal + idx;
                        const slide = document.createElement("div");
                        slide.className = "reels-slide-item";
                        slide.setAttribute("data-id", vid.id);
                        slide.setAttribute("data-index", newIndex);
                        slide.innerHTML = `
                            <video class="reels-slide-video" data-src="${vid.videoUrl}" loop playsinline preload="none"></video>
                            <div class="reels-bottom-gradient"></div>
                            <div class="reels-progress-track"><div class="reels-progress-fill" style="width: 0%;"></div></div>
                            <div class="reels-overlay-info">
                                <div class="reels-creator-pill flex items-center gap-1.5 flex-wrap">
                                    <span>${escapeHTML(vid.author || '@peserta.hhi')}</span>
                                    <span class="text-blue-400 font-bold">✓</span>
                                </div>
                                <div class="reels-title-text">${escapeHTML(vid.title)}</div>
                                <div class="reels-desc-text">${escapeHTML(vid.description || '')}</div>
                            </div>
                            <div class="reels-actions-bar">
                                <button type="button" class="reels-action-btn btn-like-reels" data-id="${vid.id}"><div class="reels-icon-circle">❤️</div><span class="like-counter-val">${vid.likes || 0}</span></button>
                                <button type="button" class="reels-action-btn btn-comment-reels" data-id="${vid.id}"><div class="reels-icon-circle">💬</div><span class="comment-counter-val">0</span></button>
                            </div>
                        `;
                        exploreReelsFeed.appendChild(slide);
                    });
                    setupReelsFeedObserver();
                }
            } catch (err) {
                console.log("[PesertaReels] Gagal load more video:", err);
            }
        }
        setTimeout(() => { isFetchingPesertaReels = false; }, 800);
    }

    // Realtime Notification Listener Peserta
    if (typeof CloudService !== "undefined" && typeof CloudService.initRealtimeNotificationListener === "function") {
        CloudService.initRealtimeNotificationListener((notif) => {
            showPesertaToast(notif.title || "Notifikasi Baru", notif.message, notif.type || "info");
            if (CloudService.addRoleNotification) {
                CloudService.addRoleNotification("peserta", {
                    type: notif.type || "system",
                    title: notif.title || "Notifikasi Baru",
                    message: notif.message || notif.text || "Pembaruan materi baru diterima."
                });
            }
        });
    }

    // Bottom Sheet Komentar Reels
    function openReelsComments(vid) {
        activeCommentsVideoId = vid.id;
        if (reelsCommentsTitle) reelsCommentsTitle.textContent = `Komentar (${(vid.comments || []).length})`;
        renderReelsComments(vid);
        if (drawerCommentsExplore) drawerCommentsExplore.classList.remove("hidden");
    }

    function renderReelsComments(vid) {
        if (!reelsCommentsList) return;
        reelsCommentsList.innerHTML = "";

        const comments = vid.comments || [];
        if (comments.length === 0) {
            reelsCommentsList.innerHTML = `
                <div class="py-6 text-center text-slate-500 text-xs">
                    Belum ada komentar. Jadilah yang pertama berkomentar!
                </div>
            `;
            return;
        }

        comments.forEach((c) => {
            const row = document.createElement("div");
            row.className = "p-2.5 rounded-xl bg-slate-900 border border-slate-700/60 flex flex-col gap-1 text-[11px] shadow-sm";
            row.innerHTML = `
                <div class="flex items-center justify-between">
                    <span class="font-extrabold text-sky-400 text-xs">${escapeHtml(c.user || 'Peserta')}</span>
                    <span class="text-[9.5px] text-slate-400 font-medium">${escapeHtml(c.time || 'Baru saja')}</span>
                </div>
                <div class="text-white text-xs font-medium leading-relaxed">${escapeHtml(c.text)}</div>
            `;
            reelsCommentsList.appendChild(row);
        });
    }

    if (btnCloseCommentsExplore && drawerCommentsExplore) {
        btnCloseCommentsExplore.addEventListener("click", () => drawerCommentsExplore.classList.add("hidden"));
    }

    if (btnSendReelsComment) {
        btnSendReelsComment.addEventListener("click", async () => {
            const text = (inputReelsComment.value || "").trim();
            if (!text || !activeCommentsVideoId) return;

            const videos = await loadSharedVideos();
            const targetVid = videos.find((v) => v.id === activeCommentsVideoId);
            if (targetVid) {
                if (!targetVid.comments) targetVid.comments = [];
                targetVid.comments.push({
                    user: currentStudent.name,
                    text: text,
                    time: "Baru saja"
                });
                saveSharedVideos(videos);
                renderReelsComments(targetVid);
                inputReelsComment.value = "";

                // Sinkronkan ke Supabase Realtime
                if (typeof CloudService !== "undefined" && typeof CloudService.addCommentToSupabase === "function") {
                    CloudService.addCommentToSupabase(activeCommentsVideoId, currentStudent.name, text);
                }

                // Update counter di tombol slide
                const slide = exploreReelsFeed.querySelector(`[data-id="${activeCommentsVideoId}"]`);
                if (slide) {
                    const btnC = slide.querySelector(".btn-comment-reels span");
                    if (btnC) btnC.textContent = targetVid.comments.length;
                }
            }
        });
    }

    // ================= 9. TAB 3: UPLOAD VIDEO DARI PESERTA (TOMBOL +: DUA LANGKAH & MODERASI) =================
    let isUploadCancelled = false;
    let selectedStudentUploadType = "tugas"; // "tugas" | "publik"

    const uploadStepForm = document.getElementById("uploadStepForm");
    const uploadStepPreview = document.getElementById("uploadStepPreview");
    const labelTypeTugas = document.getElementById("labelTypeTugas");
    const labelTypePublik = document.getElementById("labelTypePublik");
    const containerSelectClassAssignment = document.getElementById("containerSelectClassAssignment");
    const selectStudentEnrolledClass = document.getElementById("selectStudentEnrolledClass");
    const btnGoToPreviewStep = document.getElementById("btnGoToPreviewStep");
    const btnBackToFormStep = document.getElementById("btnBackToFormStep");
    const btnClosePreviewModal = document.getElementById("btnClosePreviewModal");

    const previewPlayerVideoEl = document.getElementById("previewPlayerVideoEl");
    const previewCreatorHandle = document.getElementById("previewCreatorHandle");
    const previewBadgeType = document.getElementById("previewBadgeType");
    const previewTitleText = document.getElementById("previewTitleText");
    const previewDescText = document.getElementById("previewDescText");

    // Handle Type Selection: Tugas vs Publik
    if (labelTypeTugas && labelTypePublik) {
        labelTypeTugas.addEventListener("click", () => {
            selectedStudentUploadType = "tugas";
            labelTypeTugas.className = "flex flex-col items-center p-2 rounded-xl border border-blue-500/80 bg-blue-900/30 text-center cursor-pointer transition";
            labelTypePublik.className = "flex flex-col items-center p-2 rounded-xl border border-slate-700 bg-slate-900/50 text-center cursor-pointer transition hover:bg-slate-800";
            if (containerSelectClassAssignment) containerSelectClassAssignment.classList.remove("hidden");
            if (inputStudentVideoTags) inputStudentVideoTags.value = "#TugasPraktik #Advokasi #HHI";
        });

        labelTypePublik.addEventListener("click", () => {
            selectedStudentUploadType = "publik";
            labelTypePublik.className = "flex flex-col items-center p-2 rounded-xl border border-blue-500/80 bg-blue-900/30 text-center cursor-pointer transition";
            labelTypeTugas.className = "flex flex-col items-center p-2 rounded-xl border border-slate-700 bg-slate-900/50 text-center cursor-pointer transition hover:bg-slate-800";
            if (containerSelectClassAssignment) containerSelectClassAssignment.classList.add("hidden");
            if (inputStudentVideoTags) inputStudentVideoTags.value = "#AspirasiPublik #Edukasi #Reels";
        });
    }

    if (btnBottomUploadVideo) {
        btnBottomUploadVideo.addEventListener("click", () => {
            resetStudentUploadForm();
            if (modalUploadVideoPeserta) {
                modalUploadVideoPeserta.classList.remove("hidden");
                document.body.classList.add("overflow-hidden");
            }
        });
    }

    function resetStudentUploadForm() {
        isUploadCancelled = false;
        selectedStudentUploadType = "tugas";
        if (uploadStepForm) uploadStepForm.classList.remove("hidden");
        if (uploadStepPreview) uploadStepPreview.classList.add("hidden");
        if (previewPlayerVideoEl) {
            previewPlayerVideoEl.pause();
            previewPlayerVideoEl.src = "";
        }
        if (inputStudentVideoFile) inputStudentVideoFile.value = "";
        if (inputStudentVideoTitle) inputStudentVideoTitle.value = "";
        if (inputStudentVideoTags) inputStudentVideoTags.value = "#TugasPraktik #Advokasi #HHI";
        if (inputStudentVideoDesc) inputStudentVideoDesc.value = "";
        if (studentVideoFileName) studentVideoFileName.classList.add("hidden");
        if (uploadProgressContainer) uploadProgressContainer.classList.add("hidden");
        if (btnSubmitUploadVideo) {
            btnSubmitUploadVideo.disabled = false;
            btnSubmitUploadVideo.innerHTML = `<span>Upload Sekarang</span><span>🚀</span>`;
        }
        pendingUploadStudentFile = null;
    }

    function closeUploadModalWithReset() {
        isUploadCancelled = true;
        resetStudentUploadForm();
        if (modalUploadVideoPeserta) modalUploadVideoPeserta.classList.add("hidden");
        document.body.classList.remove("overflow-hidden");
    }

    if (btnCloseUploadModal) btnCloseUploadModal.addEventListener("click", closeUploadModalWithReset);
    if (btnCancelUploadVideo) btnCancelUploadVideo.addEventListener("click", closeUploadModalWithReset);
    if (btnClosePreviewModal) btnClosePreviewModal.addEventListener("click", closeUploadModalWithReset);

    // Dropzone File Picker
    if (dropzoneStudentVideo && inputStudentVideoFile) {
        dropzoneStudentVideo.addEventListener("click", () => inputStudentVideoFile.click());
        inputStudentVideoFile.addEventListener("change", (e) => {
            if (e.target.files && e.target.files[0]) {
                const file = e.target.files[0];
                if (!file.type.startsWith("video/")) {
                    showPesertaToast("Format Tidak Didukung", "Harap pilih file video (.mp4, .webm).", "warning");
                    e.target.value = "";
                    return;
                }
                if (file.size > 50 * 1024 * 1024) {
                    showPesertaToast("Ukuran Video Terlalu Besar", "Maksimal ukuran file video adalah 50MB.", "warning");
                    e.target.value = "";
                    return;
                }

                pendingUploadStudentFile = file;
                const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
                if (studentVideoFileName) {
                    studentVideoFileName.textContent = `✅ File dipilih: ${file.name} (${sizeMb} MB)`;
                    studentVideoFileName.classList.remove("hidden");
                }
            }
        });
    }

    // Step 1 -> Step 2: Beralih ke Pratinjau (Preview)
    if (btnGoToPreviewStep) {
        btnGoToPreviewStep.addEventListener("click", () => {
            if (!pendingUploadStudentFile) {
                showPesertaToast("Video Belum Dipilih", "Harap pilih file video terlebih dahulu melalui dropzone!", "warning");
                return;
            }
            const title = (inputStudentVideoTitle?.value || "").trim();
            if (!title) {
                showPesertaToast("Judul Wajib Diisi", "Harap isi judul video pembelajaran terlebih dahulu!", "warning");
                inputStudentVideoTitle?.focus();
                return;
            }

            const tags = (inputStudentVideoTags?.value || "").trim();
            const desc = (inputStudentVideoDesc?.value || "").trim();
            const isTugas = selectedStudentUploadType === "tugas";

            // Pasang data ke Step 2 (Pratinjau)
            if (previewCreatorHandle) {
                previewCreatorHandle.textContent = `@${(currentStudent?.name || "peserta").toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
            }
            if (previewBadgeType) {
                previewBadgeType.textContent = isTugas ? "🎓 Tugas Praktik" : "💡 Aspirasi Publik";
                previewBadgeType.className = `ml-1 text-[9px] px-1.5 py-0.5 rounded font-bold ${isTugas ? 'bg-amber-500/30 text-amber-200 border border-amber-400/30' : 'bg-blue-500/30 text-blue-200 border border-blue-400/30'}`;
            }
            if (previewTitleText) previewTitleText.textContent = title;
            if (previewDescText) previewDescText.textContent = `${desc} ${tags}`.trim();

            if (previewPlayerVideoEl) {
                previewPlayerVideoEl.src = URL.createObjectURL(pendingUploadStudentFile);
                previewPlayerVideoEl.play().catch(() => {});
            }

            if (uploadStepForm) uploadStepForm.classList.add("hidden");
            if (uploadStepPreview) uploadStepPreview.classList.remove("hidden");
        });
    }

    // Step 2 -> Step 1: Kembali ke Form Edit
    if (btnBackToFormStep) {
        btnBackToFormStep.addEventListener("click", () => {
            if (previewPlayerVideoEl) previewPlayerVideoEl.pause();
            if (uploadStepPreview) uploadStepPreview.classList.add("hidden");
            if (uploadStepForm) uploadStepForm.classList.remove("hidden");
        });
    }

    // Step 2: Final Submit Upload ke Cloudinary & Moderasi
    if (btnSubmitUploadVideo) {
        btnSubmitUploadVideo.addEventListener("click", async () => {
            if (!pendingUploadStudentFile) return;

            const title = (inputStudentVideoTitle?.value || "").trim();
            const tags = (inputStudentVideoTags?.value || "").trim();
            const desc = (inputStudentVideoDesc?.value || "").trim();
            const fullDesc = `${desc} ${tags}`.trim();
            const isTugas = selectedStudentUploadType === "tugas";
            const classCode = selectStudentEnrolledClass?.value || "KLS-9495";

            isUploadCancelled = false;
            btnSubmitUploadVideo.disabled = true;
            btnSubmitUploadVideo.innerHTML = `<span>⏳ Mengunggah ke CDN...</span>`;
            if (uploadProgressContainer) uploadProgressContainer.classList.remove("hidden");

            let finalUrl = "";
            try {
                if (typeof CloudService !== "undefined" && CloudService.isCloudinaryReady()) {
                    finalUrl = await CloudService.uploadToCloudinary(pendingUploadStudentFile, (pct) => {
                        if (isUploadCancelled) return;
                        if (uploadProgressBar) uploadProgressBar.style.width = `${pct}%`;
                        if (uploadProgressPct) uploadProgressPct.textContent = `${pct}%`;
                        if (uploadProgressLabel) uploadProgressLabel.textContent = `Sedang mengunggah ke Cloudinary CDN... (${pct}%)`;
                    });
                }
            } catch (err) {
                console.warn("Upload Cloudinary CDN fallback:", err);
            }

            if (isUploadCancelled) return;

            if (!finalUrl || finalUrl.startsWith("blob:")) {
                btnSubmitUploadVideo.disabled = false;
                btnSubmitUploadVideo.innerHTML = `<span>Upload Sekarang</span><span>🚀</span>`;
                if (uploadProgressContainer) uploadProgressContainer.classList.add("hidden");
                showPesertaToast("Upload Video Gagal", "Gagal mengunggah ke Cloudinary CDN. Periksa koneksi internet Anda lalu coba lagi.", "error");
                return;
            }

            if (typeof CloudService !== "undefined" && typeof CloudService.optimizeCloudinaryUrl === "function") {
                finalUrl = CloudService.optimizeCloudinaryUrl(finalUrl);
            }

            const newVideoItem = {
                id: "vid_std_" + Date.now(),
                title: title,
                description: fullDesc,
                videoUrl: finalUrl,
                author: currentStudent?.name || "Peserta HHI",
                mentor: "Ir. H. Badra",
                category: isTugas ? "Advokasi & Kebijakan" : "Aspirasi Publik",
                hashtag: tags || "#TugasPraktik",
                status: "pending", // Masuk ke antrean moderasi Super Admin & review mentor!
                type: selectedStudentUploadType,
                classId: classCode,
                isStudentUpload: true,
                likes: 0,
                comments: [],
                created_at: new Date().toISOString()
            };

            const sharedVideos = await loadSharedVideos();
            sharedVideos.unshift(newVideoItem);
            saveSharedVideos(sharedVideos);

            // JIKA TUGAS PRAKTIK: Hubungkan ke Tab Penilaian Kelas Mentor (hhi_penilaian_kelas_db_v2) tanpa skor palsu
            if (isTugas) {
                try {
                    const rawPenilaian = localStorage.getItem("hhi_penilaian_kelas_db_v2");
                    let penilaianList = rawPenilaian ? JSON.parse(rawPenilaian) : [];
                    const stdEmail = (currentStudent?.email || "").toLowerCase().trim();
                    const stdName = normalizeName(currentStudent?.name);
                    let record = penilaianList.find(r =>
                        (stdEmail && r.email && r.email.toLowerCase().trim() === stdEmail) ||
                        (stdName && normalizeName(r.name) === stdName)
                    );
                    if (record) {
                        record.tugasSubmitted = true;
                        record.tugasVideoUrl = finalUrl;
                        record.tugasTitle = title;
                        record.feedback = `Tugas video "${title}" telah dikumpulkan. Menunggu penilaian mentor.`;
                    } else {
                        penilaianList.push({
                            id: "pn_" + Date.now(),
                            name: currentStudent?.name || "Peserta HHI",
                            email: currentStudent?.email || `${(currentStudent?.name || "peserta").toLowerCase().replace(/[^a-z0-9]/g, "")}@email.com`,
                            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
                            kuis1: null,
                            kuis2: null,
                            tugas: null,
                            tugasSubmitted: true,
                            tugasVideoUrl: finalUrl,
                            tugasTitle: title,
                            feedback: `Tugas praktik "${title}" telah berhasil dikumpulkan dan siap dikoreksi mentor.`
                        });
                    }
                    localStorage.setItem("hhi_penilaian_kelas_db_v2", JSON.stringify(penilaianList));
                } catch (e) {
                    console.warn("Gagal sinkron penilaian kelas:", e);
                }
            }

            // Simpan ke Supabase jika aktif
            let cloudSaved = false;
            if (!isUploadCancelled && typeof CloudService !== "undefined" && CloudService.isSupabaseReady()) {
                cloudSaved = await CloudService.saveVideoToSupabase(newVideoItem);
            }

            btnSubmitUploadVideo.disabled = false;
            btnSubmitUploadVideo.innerHTML = `<span>Upload Sekarang</span><span>🚀</span>`;
            closeUploadModalWithReset();

            // Notifikasi Sukses Ramah Pengguna
            showPesertaToast(
                "Video Berhasil Diunggah! 🎉",
                isTugas ? `"${title}" tersimpan (${cloudSaved ? "Cloud" : "Lokal"}) & masuk antrean Moderasi / Penilaian.` : `"${title}" masuk antrean Moderasi Super Admin.`,
                "success"
            );

            // Refresh tampilan
            renderStudentMyVideos();
            renderExploreReels();
            switchBottomTab("screenExplore");
        });
    }

    // ================= 10. TAB 4: CARI (VIDEO & TAGAR #) =================
    // Direct Search Video Player (Tetap di Menu Pencarian)
    const modalSearchPlayer = document.getElementById("modalSearchPlayer");
    const btnCloseSearchPlayer = document.getElementById("btnCloseSearchPlayer");
    const searchPlayerVideo = document.getElementById("searchPlayerVideo");
    const searchPlayerTitle = document.getElementById("searchPlayerTitle");
    const searchPlayerAuthor = document.getElementById("searchPlayerAuthor");
    const searchPlayerDesc = document.getElementById("searchPlayerDesc");
    const searchPlayerTagBadge = document.getElementById("searchPlayerTagBadge");
    const searchPlayerLikes = document.getElementById("searchPlayerLikes");
    const btnSearchPlayerLike = document.getElementById("btnSearchPlayerLike");
    const btnSearchPlayerSound = document.getElementById("btnSearchPlayerSound");
    const searchPlayerSoundIcon = document.getElementById("searchPlayerSoundIcon");
    const searchPlayerSoundLabel = document.getElementById("searchPlayerSoundLabel");
    const searchPlayerProgressTrack = document.getElementById("searchPlayerProgressTrack");
    const searchPlayerProgressFill = document.getElementById("searchPlayerProgressFill");
    const searchPlayerCurTime = document.getElementById("searchPlayerCurTime");
    const searchPlayerDuration = document.getElementById("searchPlayerDuration");
    let currentSearchVideoData = null;

    function openSearchPlayer(vid) {
        if (!modalSearchPlayer || !searchPlayerVideo) return;
        currentSearchVideoData = vid;
        searchPlayerVideo.src = vid.videoUrl;
        searchPlayerVideo.muted = globalIsMuted;
        if (searchPlayerTitle) searchPlayerTitle.textContent = vid.title;
        if (searchPlayerAuthor) searchPlayerAuthor.textContent = vid.author || "@peserta.hhi";
        if (searchPlayerDesc) searchPlayerDesc.textContent = vid.description || "";

        const tagMatch = (vid.description || "").match(/#\w+/);
        if (searchPlayerTagBadge) searchPlayerTagBadge.textContent = tagMatch ? tagMatch[0] : "#Video";
        if (searchPlayerLikes) searchPlayerLikes.textContent = vid.likes || 0;

        modalSearchPlayer.classList.remove("hidden");
        searchPlayerVideo.play().catch(() => {});
    }

    if (btnCloseSearchPlayer) {
        btnCloseSearchPlayer.addEventListener("click", () => {
            if (searchPlayerVideo) searchPlayerVideo.pause();
            if (modalSearchPlayer) modalSearchPlayer.classList.add("hidden");
            // Tetap di menu pencarian!
        });
    }

    if (searchPlayerVideo) {
        function formatSec(sec) {
            if (!sec || isNaN(sec)) return "0:00";
            const m = Math.floor(sec / 60);
            const s = Math.floor(sec % 60);
            return `${m}:${s < 10 ? "0" : ""}${s}`;
        }

        searchPlayerVideo.addEventListener("loadedmetadata", () => {
            if (searchPlayerDuration && searchPlayerVideo.duration) {
                searchPlayerDuration.textContent = formatSec(searchPlayerVideo.duration);
            }
        });

        searchPlayerVideo.addEventListener("timeupdate", () => {
            if (!searchPlayerVideo.duration) return;
            const pct = (searchPlayerVideo.currentTime / searchPlayerVideo.duration) * 100;
            if (searchPlayerProgressFill) searchPlayerProgressFill.style.width = `${pct}%`;
            if (searchPlayerCurTime) searchPlayerCurTime.textContent = formatSec(searchPlayerVideo.currentTime);
        });

        if (searchPlayerProgressTrack) {
            searchPlayerProgressTrack.addEventListener("click", (e) => {
                const rect = searchPlayerProgressTrack.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const frac = Math.max(0, Math.min(1, clickX / rect.width));
                if (searchPlayerVideo.duration) {
                    searchPlayerVideo.currentTime = frac * searchPlayerVideo.duration;
                }
            });
        }
    }

    if (btnSearchPlayerLike) {
        btnSearchPlayerLike.addEventListener("click", async () => {
            if (!currentSearchVideoData) return;
            currentSearchVideoData.isLiked = !currentSearchVideoData.isLiked;
            currentSearchVideoData.likes = currentSearchVideoData.isLiked ? (currentSearchVideoData.likes || 0) + 1 : Math.max(0, (currentSearchVideoData.likes || 1) - 1);
            if (searchPlayerLikes) searchPlayerLikes.textContent = currentSearchVideoData.likes;
            btnSearchPlayerLike.classList.toggle("liked", currentSearchVideoData.isLiked);
            const allVideos = await loadSharedVideos();
            const target = allVideos.find((v) => v.id === currentSearchVideoData.id);
            if (target) {
                target.isLiked = currentSearchVideoData.isLiked;
                target.likes = currentSearchVideoData.likes;
                saveSharedVideos(allVideos);
                renderSearchGrid();
            }
        });
    }

    if (btnSearchPlayerSound) {
        btnSearchPlayerSound.addEventListener("click", () => {
            globalIsMuted = !globalIsMuted;
            if (searchPlayerVideo) searchPlayerVideo.muted = globalIsMuted;
            if (searchPlayerSoundIcon) searchPlayerSoundIcon.textContent = globalIsMuted ? "🔇" : "🔊";
            if (searchPlayerSoundLabel) searchPlayerSoundLabel.textContent = globalIsMuted ? "Mute" : "Audio";
        });
    }

    if (inputSearchQuery) {
        inputSearchQuery.addEventListener("input", renderSearchGrid);
    }

    if (hashtagChipsContainer) {
        hashtagChipsContainer.querySelectorAll(".tag-chip").forEach((chip) => {
            chip.addEventListener("click", () => {
                hashtagChipsContainer.querySelectorAll(".tag-chip").forEach((c) => {
                    c.className = "tag-chip px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 hover:text-white font-medium transition";
                });
                chip.className = "tag-chip px-2.5 py-1 rounded-full bg-blue-600/30 text-blue-300 border border-blue-500/40 font-bold transition";
                activeSearchTag = chip.getAttribute("data-tag");
                renderSearchGrid();
            });
        });
    }

    async function renderSearchGrid() {
        if (!searchResultsGrid) return;
        searchResultsGrid.innerHTML = "";

        const query = (inputSearchQuery ? inputSearchQuery.value : "").trim().toLowerCase();
        const rawVideos = getVisiblePesertaVideos(await loadSharedVideos());
        // Anti-duplicate deduplication
        const seenSearchKeys = new Set();
        const allVideos = [];
        rawVideos.forEach((v) => {
            const key = v.id || `${v.title}|${v.videoUrl || ""}`;
            if (!seenSearchKeys.has(key)) {
                seenSearchKeys.add(key);
                allVideos.push(v);
            }
        });

        const filtered = allVideos.filter((v) => {
            const matchesQuery = !query || v.title.toLowerCase().includes(query) || (v.description || "").toLowerCase().includes(query);
            let matchesTag = true;
            if (activeSearchTag !== "semua") {
                matchesTag = (v.description || "").toLowerCase().includes(activeSearchTag.toLowerCase()) || v.title.toLowerCase().includes(activeSearchTag.toLowerCase());
            }
            return matchesQuery && matchesTag;
        });

        if (filtered.length === 0) {
            searchResultsGrid.innerHTML = `
                <div class="col-span-2 py-10 text-center text-slate-500 text-xs">
                    Tidak ditemukan video untuk kata kunci atau tagar yang dipilih.
                </div>
            `;
            return;
        }

        filtered.forEach((vid) => {
            const card = document.createElement("div");
            card.className = "search-video-card p-2 flex flex-col gap-1.5 shadow-md";
            card.innerHTML = `
                <div class="search-video-thumb-container">
                    <video src="${vid.videoUrl}" class="search-video-thumb" preload="metadata"></video>
                    <div class="absolute inset-0 bg-black/25 flex items-center justify-center pointer-events-none">
                        <span class="text-white text-sm bg-black/50 backdrop-blur-sm w-8 h-8 rounded-full flex items-center justify-center border border-white/20">▶</span>
                    </div>
                    <span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-black/70 backdrop-blur-sm text-[8px] font-bold text-white flex items-center gap-1 border border-white/10">
                        ❤️ ${vid.likes || 0}
                    </span>
                    <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-blue-600/80 backdrop-blur-sm text-[8px] font-extrabold text-white uppercase tracking-wider">
                        Reels
                    </span>
                </div>
                <div class="text-[11px] font-extrabold text-white line-clamp-1 leading-tight mt-0.5">${escapeHtml(vid.title)}</div>
                <div class="text-[9px] text-slate-400 line-clamp-1">${escapeHtml(vid.description || '')}</div>
                <div class="flex items-center justify-between text-[9px] text-slate-500 pt-1 border-t border-white/5">
                    <span class="text-blue-400 font-bold flex items-center gap-1">Tonton Video ➔</span>
                    <span>${(vid.comments || []).length} 💬</span>
                </div>
            `;

            // Buka langsung video player modal tanpa pindah ke Explore tab!
            card.addEventListener("click", () => {
                openSearchPlayer(vid);
            });

            searchResultsGrid.appendChild(card);
        });
    }

    // Floating Clean Top Bar di Explore
    const btnExploreSideMenu = document.getElementById("btnExploreSideMenu");
    const btnExploreNotif = document.getElementById("btnExploreNotif");

    if (btnExploreSideMenu) {
        btnExploreSideMenu.addEventListener("click", () => switchBottomTab("screenMateri"));
    }

    // ================= PUSAT NOTIFIKASI PESERTA CONTROLLER =================
    const btnHeaderNotif = document.getElementById("btnHeaderNotif");
    const drawerPesertaNotifikasi = document.getElementById("drawerPesertaNotifikasi");
    const pesertaNotifBackdrop = document.getElementById("pesertaNotifBackdrop");
    const btnClosePesertaNotif = document.getElementById("btnClosePesertaNotif");
    const btnMarkAllPesertaNotifsRead = document.getElementById("btnMarkAllPesertaNotifsRead");
    const pesertaNotifListContainer = document.getElementById("pesertaNotifListContainer");
    const pesertaNotifUnreadBadge = document.getElementById("pesertaNotifUnreadBadge");
    const badgeHeaderNotifCount = document.getElementById("badgeHeaderNotifCount");
    const badgeExploreNotifCount = document.getElementById("badgeExploreNotifCount");
    let pesertaNotifFilter = "all";

    function togglePesertaNotifDrawer(forceState) {
        if (!drawerPesertaNotifikasi) return;
        const isCurrentlyOpen = drawerPesertaNotifikasi.style.display !== "none";
        const willOpen = typeof forceState === "boolean" ? forceState : !isCurrentlyOpen;

        if (willOpen) {
            drawerPesertaNotifikasi.style.display = "flex";
            if (pesertaNotifBackdrop) pesertaNotifBackdrop.style.display = "block";
            renderPesertaNotifications();
        } else {
            drawerPesertaNotifikasi.style.display = "none";
            if (pesertaNotifBackdrop) pesertaNotifBackdrop.style.display = "none";
        }
    }

    async function renderPesertaNotifications() {
        if (!pesertaNotifListContainer) return;

        let notifs = [];
        if (typeof CloudService !== "undefined" && CloudService.getRoleNotifications) {
            notifs = await CloudService.getRoleNotifications("peserta");
        }

        const unreadCount = notifs.filter(n => !n.isRead).length;

        // Update badges
        if (pesertaNotifUnreadBadge) {
            pesertaNotifUnreadBadge.textContent = `${unreadCount} Baru`;
            pesertaNotifUnreadBadge.style.display = unreadCount > 0 ? "inline-block" : "none";
        }
        [badgeHeaderNotifCount, badgeExploreNotifCount].forEach(b => {
            if (b) {
                b.textContent = unreadCount > 9 ? "9+" : unreadCount;
                b.style.display = unreadCount > 0 ? "flex" : "none";
            }
        });

        // Filter data
        let filtered = notifs;
        if (pesertaNotifFilter === "course") {
            filtered = notifs.filter(n => n.type === "course" || n.type === "grade");
        } else if (pesertaNotifFilter === "approval") {
            filtered = notifs.filter(n => n.type === "approval");
        } else if (pesertaNotifFilter === "like") {
            filtered = notifs.filter(n => n.type === "like" || n.type === "comment");
        }

        if (filtered.length === 0) {
            pesertaNotifListContainer.innerHTML = `
                <div class="text-center py-10 px-4 text-slate-400">
                    <div class="text-3xl mb-2">🔕</div>
                    <div class="text-xs font-bold text-slate-700">Tidak ada notifikasi</div>
                    <div class="text-[11px] text-slate-500 mt-1">Belum ada pembaruan pada filter ini.</div>
                </div>
            `;
            return;
        }

        pesertaNotifListContainer.innerHTML = filtered.map(item => `
            <div class="notif-card-item ${item.isRead ? '' : 'unread'}" onclick="handlePesertaNotifClick('${item.id}')">
                <div class="notif-icon-circle">
                    ${item.icon || '🔔'}
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-1.5">
                        <h4 class="text-xs font-bold text-slate-900 truncate">${CloudService?.escapeHTML ? CloudService.escapeHTML(item.title) : item.title}</h4>
                        <span class="text-[9.5px] font-semibold text-slate-400 flex-shrink-0">${item.time || 'Baru saja'}</span>
                    </div>
                    <p class="text-[11px] text-slate-600 mt-0.5 leading-snug">${CloudService?.escapeHTML ? CloudService.escapeHTML(item.message) : item.message}</p>
                </div>
                ${!item.isRead ? '<div class="notif-unread-dot"></div>' : ''}
            </div>
        `).join("");
    }

    window.handlePesertaNotifClick = function(notifId) {
        try {
            const raw = localStorage.getItem("hhi_notifs_peserta");
            if (raw) {
                const list = JSON.parse(raw);
                const target = list.find(n => n.id === notifId);
                if (target) {
                    target.isRead = true;
                    localStorage.setItem("hhi_notifs_peserta", JSON.stringify(list));
                    renderPesertaNotifications();
                }
            }
        } catch (e) {}
    };

    if (btnHeaderNotif) btnHeaderNotif.addEventListener("click", () => togglePesertaNotifDrawer(true));
    if (btnExploreNotif) btnExploreNotif.addEventListener("click", () => togglePesertaNotifDrawer(true));
    if (btnClosePesertaNotif) btnClosePesertaNotif.addEventListener("click", () => togglePesertaNotifDrawer(false));
    if (pesertaNotifBackdrop) pesertaNotifBackdrop.addEventListener("click", () => togglePesertaNotifDrawer(false));

    if (btnMarkAllPesertaNotifsRead) {
        btnMarkAllPesertaNotifsRead.addEventListener("click", () => {
            if (typeof CloudService !== "undefined" && CloudService.markRoleNotificationsAsRead) {
                CloudService.markRoleNotificationsAsRead("peserta");
            }
            renderPesertaNotifications();
            showPesertaToast("Notifikasi Dibaca ✓", "Semua notifikasi telah ditandai sudah dibaca.", "success");
        });
    }

    document.querySelectorAll("#pesertaNotifFilterBar .notif-filter-chip").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#pesertaNotifFilterBar .notif-filter-chip").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            pesertaNotifFilter = btn.getAttribute("data-filter") || "all";
            renderPesertaNotifications();
        });
    });

    window.addEventListener("hhi_notif_changed", (e) => {
        if (e.detail && e.detail.role === "peserta") {
            renderPesertaNotifications();
        }
    });

    window.addEventListener("hhi_realtime_notif", (e) => {
        if (typeof CloudService !== "undefined" && CloudService.addRoleNotification) {
            CloudService.addRoleNotification("peserta", {
                type: e.detail?.type || "system",
                title: e.detail?.title || "Pembaruan Belajar",
                message: e.detail?.text || e.detail?.message || "Ada aktivitas materi pembelajaran baru."
            });
        }
    });

    setTimeout(() => {
        renderPesertaNotifications();
    }, 400);

    // Profile Subtabs Navigation (Video Saya, Tersimpan, Disukai, Rapor OBE, Pengaturan)
    document.querySelectorAll(".prof-subtab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetPane = btn.getAttribute("data-proftab");
            document.querySelectorAll(".prof-subtab-btn").forEach((b) => {
                b.classList.remove("active");
                b.classList.add("text-slate-400");
            });
            document.querySelectorAll(".prof-tab-pane").forEach((p) => p.classList.add("hidden"));

            btn.classList.add("active");
            btn.classList.remove("text-slate-400");
            const activePane = document.getElementById(targetPane);
            if (activePane) activePane.classList.remove("hidden");

            if (targetPane === "paneProfVideos") {
                renderStudentMyVideos();
            } else if (targetPane === "paneProfSaved") {
                renderStudentSavedVideos();
            } else if (targetPane === "paneProfLiked") {
                renderStudentLikedVideos();
            } else if (targetPane === "paneProfScores") {
                renderProfileScores();
            } else if (targetPane === "paneProfSettings") {
                initSettingsPane();
            }
        });
    });

    // ================= 11. TAB 5: PROFILE, AVATAR PICKER, AKTIVITASKU =================
    // Modal Avatar Picker
    if (profileAvatarBadge) {
        profileAvatarBadge.addEventListener("click", () => modalAvatarPicker.classList.remove("hidden"));
    }
    if (headerAvatarBtn) {
        headerAvatarBtn.addEventListener("click", () => modalAvatarPicker.classList.remove("hidden"));
    }
    if (btnCloseAvatarPicker) btnCloseAvatarPicker.addEventListener("click", () => modalAvatarPicker.classList.add("hidden"));
    if (btnCancelAvatarPicker) btnCancelAvatarPicker.addEventListener("click", () => modalAvatarPicker.classList.add("hidden"));

    document.querySelectorAll(".avatar-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const chosen = btn.getAttribute("data-avatar");
            currentStudent.avatar = chosen;
            saveStudentProfile(currentStudent);
            updateProfileUI();
            modalAvatarPicker.classList.add("hidden");
        });
    });

    // Modal Edit Profile
    if (btnOpenEditProfile) {
        btnOpenEditProfile.addEventListener("click", () => modalEditProfile.classList.remove("hidden"));
    }
    if (btnCloseEditProfile) btnCloseEditProfile.addEventListener("click", () => modalEditProfile.classList.add("hidden"));
    if (btnCancelEditProfile) btnCancelEditProfile.addEventListener("click", () => modalEditProfile.classList.add("hidden"));

    if (btnSaveEditProfile) {
        btnSaveEditProfile.addEventListener("click", () => {
            const name = (inputEditProfileName.value || "").trim();
            const bio = (inputEditProfileBio.value || "").trim();
            if (name) currentStudent.name = name;
            currentStudent.bio = bio;
            saveStudentProfile(currentStudent);
            updateProfileUI();
            modalEditProfile.classList.add("hidden");
            showPesertaToast("Profil Diperbarui", "Data profil Anda berhasil disimpan.", "success");
        });
    }

    function getPemahamanListAll() {
        let list = [];
        try {
            const rawV2 = localStorage.getItem("hhi_pemahaman_db_v2");
            if (rawV2) {
                const parsed = JSON.parse(rawV2);
                if (Array.isArray(parsed)) list = parsed;
            }
        } catch (e) {}
        if (list.length === 0) {
            const db = getLocalDatabase();
            if (Array.isArray(db.pemahaman)) list = db.pemahaman;
        }
        return list;
    }

    function savePemahamanSubmissionToStorage(quizId, quizObj, submission, autoScore) {
        try {
            const rawV2 = localStorage.getItem("hhi_pemahaman_db_v2");
            const pemList = rawV2 ? JSON.parse(rawV2) : [];
            if (Array.isArray(pemList)) {
                let targetPem = pemList.find((p) => p.id === quizId);
                if (!targetPem && quizObj && quizObj.title) {
                    targetPem = pemList.find((p) => (p.title || "").toLowerCase() === quizObj.title.toLowerCase());
                }
                if (!targetPem) {
                    targetPem = {
                        id: quizId || ("eval_" + Date.now()),
                        type: quizObj?.type || "Checkpoint",
                        title: quizObj?.title || "Evaluasi Pemahaman",
                        desc: quizObj?.desc || "",
                        submissions: []
                    };
                    pemList.unshift(targetPem);
                }
                if (!Array.isArray(targetPem.submissions)) targetPem.submissions = [];
                targetPem.submissions.unshift(submission);
                localStorage.setItem("hhi_pemahaman_db_v2", JSON.stringify(pemList));
            }
        } catch (e) { console.warn("Gagal simpan ke hhi_pemahaman_db_v2:", e); }

        // Sinkronkan skor & status siswa di hhi_kurikulum_db_v4
        try {
            const db = getLocalDatabase();
            const targetCls = activeStudentClass
                ? (db.classes || []).find((c) => c.id === activeStudentClass.id)
                : (db.classes || [])[0];
            if (targetCls) {
                if (!Array.isArray(targetCls.students)) targetCls.students = [];
                let std = findStudentRecord(targetCls);
                if (!std) {
                    std = {
                        name: currentStudent.name,
                        email: currentStudent.email,
                        progress: "0%",
                        videoPresensiScore: 0,
                        quizScore: 0,
                        checkpointScore: 0,
                        tugasScore: 0,
                        avgScore: 0,
                        completedVideos: [],
                        completedEvaluations: []
                    };
                    targetCls.students.push(std);
                }
                if (!Array.isArray(std.completedEvaluations)) std.completedEvaluations = [];
                std.completedEvaluations.unshift({
                    quizId: quizId,
                    title: quizObj?.title || "Evaluasi Bab",
                    type: quizObj?.type || "Checkpoint",
                    score: autoScore,
                    submittedAt: new Date().toISOString()
                });
                const isPG = quizObj && (quizObj.type === "Pilihan Ganda" || Array.isArray(quizObj.options));
                if (autoScore !== null && autoScore !== undefined) {
                    if (isPG) std.quizScore = autoScore;
                    else std.checkpointScore = autoScore;
                }
                const vScore = Number(std.videoPresensiScore || 0);
                const qScore = Number(std.quizScore || 0);
                const cpScore = Number(std.checkpointScore || 0);
                const tScore = Number(std.tugasScore || 0);
                std.avgScore = Math.round((0.20 * vScore) + (0.25 * qScore) + (0.25 * cpScore) + (0.30 * tScore));
                saveLocalDatabase(db);
                if (activeStudentClass && activeStudentClass.id === targetCls.id) {
                    activeStudentClass = targetCls;
                }
            }
        } catch (e) { console.warn("Gagal update student score:", e); }

        // Sinkronkan ke hhi_penilaian_kelas_db_v2 agar terlihat di Mentor
        try {
            const rawPen = localStorage.getItem("hhi_penilaian_kelas_db_v2");
            const penList = rawPen ? JSON.parse(rawPen) : [];
            const myEmail = (currentStudent.email || "").toLowerCase().trim();
            const myName = normalizeName(currentStudent.name);
            let rec = penList.find((r) =>
                (myEmail && r.email && r.email.toLowerCase().trim() === myEmail) ||
                normalizeName(r.name) === myName
            );
            const isPG = quizObj && (quizObj.type === "Pilihan Ganda" || Array.isArray(quizObj.options));
            if (!rec) {
                rec = {
                    id: "pn_" + Date.now(),
                    name: currentStudent.name,
                    email: currentStudent.email || `${myName.replace(/[^a-z0-9]/g, "")}@email.com`,
                    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
                    kuis1: isPG && autoScore !== null ? autoScore : null,
                    kuis2: null,
                    tugas: null,
                    feedback: `Mengumpulkan ${quizObj?.title || "Evaluasi Bab"}`
                };
                penList.unshift(rec);
            } else {
                if (isPG && autoScore !== null) rec.kuis1 = autoScore;
                else if (autoScore !== null) rec.kuis2 = autoScore;
                rec.feedback = `Mengumpulkan ${quizObj?.title || "Evaluasi Bab"} (${submission.time})`;
            }
            localStorage.setItem("hhi_penilaian_kelas_db_v2", JSON.stringify(penList));
        } catch (e) {}
    }

    // Render Aktivitasku (Tabel Swipeable Horizontal)
    function renderProfileScores() {
        const db = getLocalDatabase();
        // Cari kelas yang benar-benar diikuti siswa saat ini
        const enrolledClasses = (db.classes || []).filter((cls) => Boolean(findStudentRecord(cls)));

        let targetClass = activeStudentClass || (enrolledClasses.length > 0 ? enrolledClasses[0] : null);
        let student = targetClass ? findStudentRecord(targetClass) : null;

        const isEnrolled = !!student;
        const vScore = isEnrolled && student.videoPresensiScore !== undefined ? Number(student.videoPresensiScore) : 0;
        const qScore = isEnrolled && student.quizScore !== undefined ? Number(student.quizScore) : 0;
        const cpScore = isEnrolled && student.checkpointScore !== undefined ? Number(student.checkpointScore) : 0;
        const tScore = isEnrolled && student.tugasScore !== undefined ? Number(student.tugasScore) : 0;

        let finalScoreVal = "0.00";
        let ipk = "0.00";
        let gradeLetter = "-";
        let statusBadgeText = "BELUM LENGKAP";
        let statusBadgeClass = "bg-slate-700/30 text-slate-400 border-slate-600/30";

        if (isEnrolled) {
            finalScoreVal = ((vScore * 0.2) + (qScore * 0.25) + (cpScore * 0.25) + (tScore * 0.3)).toFixed(2);
            ipk = (finalScoreVal / 25).toFixed(2);

            const numFinal = Number(finalScoreVal);
            if (numFinal >= 85) {
                gradeLetter = "Grade A (Sangat Kompeten)";
                statusBadgeText = "LULUS SANGAT KOMPETEN";
                statusBadgeClass = "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
            } else if (numFinal >= 75) {
                gradeLetter = "Grade B (Kompeten)";
                statusBadgeText = "LULUS KOMPETEN";
                statusBadgeClass = "bg-blue-500/20 text-blue-400 border-blue-500/30";
            } else {
                gradeLetter = "Grade C (Remedial)";
                statusBadgeText = "BELUM LULUS (REMEDIAL)";
                statusBadgeClass = "bg-rose-500/20 text-rose-400 border-rose-500/30";
            }
        }

        if (profileAvgScore) profileAvgScore.textContent = isEnrolled ? `${ipk}` : "0.00";
        if (metricIpkValue) metricIpkValue.textContent = isEnrolled ? ipk : "0.00";
        const elPresensi = document.getElementById("profStatPresensi");
        if (elPresensi) elPresensi.textContent = isEnrolled ? `${vScore}%` : "0%";
        if (profScoreVideo) profScoreVideo.textContent = isEnrolled ? `${vScore} / 100` : "-";
        if (profScoreQuiz) profScoreQuiz.textContent = isEnrolled ? `${qScore} / 100` : "-";
        if (profScoreCheckpoint) profScoreCheckpoint.textContent = isEnrolled ? `${cpScore} / 100` : "-";
        if (profScoreTugas) profScoreTugas.textContent = isEnrolled ? `${tScore} / 100` : "-";

        const elGrade = document.getElementById("raporGradeLetter");
        if (elGrade) elGrade.textContent = `Huruf Mutu: ${gradeLetter}`;

        const elBadge = document.getElementById("raporStatusBadge");
        if (elBadge) {
            elBadge.textContent = statusBadgeText;
            elBadge.className = `text-[10px] font-black px-2 py-0.5 rounded border ${statusBadgeClass}`;
        }

        const elRaporFinal = document.getElementById("raporFinalScoreVal");
        if (elRaporFinal) elRaporFinal.innerHTML = `${finalScoreVal} <span class="text-xs text-blue-300 font-semibold">(Skala 100)</span>`;

        // Render Baris Tabel Aktivitasku dari data aktual siswa
        if (studentActivityTableBody) {
            const rowsHtml = [];
            if (student && Array.isArray(student.completedVideos)) {
                student.completedVideos.forEach((cv) => {
                    const title = typeof cv === "string" ? cv : (cv.videoTitle || cv.videoId || "Video Materi");
                    const when = (typeof cv === "object" && cv.watchedAt) ? new Date(cv.watchedAt).toLocaleDateString("id-ID") : "Tercatat";
                    rowsHtml.push(`
                        <tr class="hover:bg-white/5 transition">
                            <td class="py-2 px-3 font-bold text-white flex items-center gap-1.5">🎬 Tonton Reels</td>
                            <td class="py-2 px-3">${escapeHtml(title)}</td>
                            <td class="py-2 px-3"><span class="text-[9px] bg-emerald-500/20 text-emerald-400 font-bold px-1.5 py-0.5 rounded">Tuntas 95%</span></td>
                            <td class="py-2 px-3 font-extrabold text-blue-400">${vScore}</td>
                            <td class="py-2 px-3 text-slate-500">${escapeHtml(when)}</td>
                        </tr>
                    `);
                });
            }
            if (student && Array.isArray(student.completedEvaluations)) {
                student.completedEvaluations.forEach((ev) => {
                    const scoreTxt = (ev.score !== null && ev.score !== undefined) ? ev.score : "Menunggu";
                    const badgeTxt = (ev.score !== null && ev.score !== undefined) ? "Selesai" : "Menunggu Mentor";
                    const when = ev.submittedAt ? new Date(ev.submittedAt).toLocaleDateString("id-ID") : "Baru saja";
                    rowsHtml.push(`
                        <tr class="hover:bg-white/5 transition">
                            <td class="py-2 px-3 font-bold text-white flex items-center gap-1.5">📝 ${escapeHtml(ev.type || "Evaluasi")}</td>
                            <td class="py-2 px-3">${escapeHtml(ev.title || "Uji Pemahaman")}</td>
                            <td class="py-2 px-3"><span class="text-[9px] bg-blue-500/20 text-blue-400 font-bold px-1.5 py-0.5 rounded">${badgeTxt}</span></td>
                            <td class="py-2 px-3 font-extrabold text-indigo-400">${scoreTxt}</td>
                            <td class="py-2 px-3 text-slate-500">${escapeHtml(when)}</td>
                        </tr>
                    `);
                });
            }
            if (!isEnrolled || rowsHtml.length === 0) {
                studentActivityTableBody.innerHTML = `
                    <tr>
                        <td colspan="5" class="py-6 text-center text-slate-500 text-xs">
                            ${!isEnrolled ? "Belum ada riwayat aktivitas belajar. Ikuti kelas untuk mulai mengerjakan kuis & tugas." : "Anda sudah bergabung di kelas. Tonton video atau kerjakan checkpoint untuk mencatat progres."}
                        </td>
                    </tr>
                `;
            } else {
                studentActivityTableBody.innerHTML = rowsHtml.join("");
            }
        }
    }

    if (btnPrintTranscript) {
        btnPrintTranscript.addEventListener("click", () => window.print());
    }

    // ================= 12. GABUNG KELAS & ENROLLMENT MULTI-USER =================
    function quickEnrollStudent(clsId) {
        const db = getLocalDatabase();
        const target = (db.classes || []).find((c) => c.id === clsId);
        if (!target) return showPesertaToast("Kelas Tidak Ditemukan", "Data kelas yang dipilih tidak valid.", "error");

        if (!target.students) target.students = [];
        if (!findStudentRecord(target)) {
            target.students.push({
                name: currentStudent.name,
                email: currentStudent.email,
                progress: "0%",
                avgScore: 0,
                videoPresensiScore: 0,
                quizScore: 0,
                checkpointScore: 0,
                tugasScore: 0,
                status: "Aktif",
                mentoringStatus: "Baru Bergabung",
                mentoringNotes: "Baru bergabung, silakan tonton video bab 1 untuk memulai penilaian.",
                completedVideos: [],
                completedEvaluations: []
            });
            saveLocalDatabase(db);
        }

        showPesertaToast("Berhasil Bergabung", `Selamat! Anda berhasil bergabung ke "${target.name}".`, "success");
        renderMateriClasses();
        openStudentClassDetail(target);
    }

    if (btnMateriJoinClass) btnMateriJoinClass.addEventListener("click", () => modalJoinClass.classList.remove("hidden"));
    if (btnCloseJoinModal) btnCloseJoinModal.addEventListener("click", () => modalJoinClass.classList.add("hidden"));
    if (btnCancelJoin) btnCancelJoin.addEventListener("click", () => modalJoinClass.classList.add("hidden"));

    // Quick chip selectors di modal gabung kelas
    document.querySelectorAll(".btn-chip-code").forEach((chip) => {
        chip.addEventListener("click", () => {
            if (inputClassCode) {
                inputClassCode.value = chip.getAttribute("data-code") || "";
            }
        });
    });

    if (btnSubmitJoinClass) {
        btnSubmitJoinClass.addEventListener("click", () => {
            const code = (inputClassCode.value || "").trim().toUpperCase();
            if (!code) return showPesertaToast("Kode Kelas Kosong", "Harap masukkan kode kelas terlebih dahulu!", "warning");

            const db = getLocalDatabase();
            const target = (db.classes || []).find((c) => (c.code || "").toUpperCase() === code);
            if (!target) return showPesertaToast("Kode Tidak Valid", `Kode kelas "${code}" tidak ditemukan.`, "error");

            if (!target.students) target.students = [];
            if (!findStudentRecord(target)) {
                target.students.push({
                    name: currentStudent.name,
                    email: currentStudent.email,
                    progress: "0%",
                    avgScore: 0,
                    videoPresensiScore: 0,
                    quizScore: 0,
                    checkpointScore: 0,
                    tugasScore: 0,
                    status: "Aktif",
                    mentoringStatus: "Baru Bergabung",
                    mentoringNotes: "Baru bergabung, silakan tonton video bab 1 untuk memulai penilaian.",
                    completedVideos: [],
                    completedEvaluations: []
                });
                saveLocalDatabase(db);
            }

            modalJoinClass.classList.add("hidden");
            showPesertaToast("Berhasil Bergabung", `Selamat! Anda berhasil bergabung ke "${target.name}".`, "success");
            renderMateriClasses();
            openStudentClassDetail(target);
        });
    }

    // ================= 13. EVALUATION & FLASHCARD MODAL =================
    function openFlashcardModal(cls, m, idx) {
        const fcKey = `hhi_fc_done_${currentStudent.email || 'st'}_${cls.id}_${m.id || idx}`;
        const isAlreadyDone = localStorage.getItem(fcKey) === "true";

        if (evalModalTitle) evalModalTitle.textContent = `Flashcard Konsep Bab ${idx + 1}: ${m.title}`;
        if (evalModalTypeBadge) evalModalTypeBadge.textContent = "FLASH CARD";

        const conceptTitle = m.title || `Bab ${idx + 1}`;
        const conceptDesc = m.desc || "Konsep inti dan terminologi penting dalam bab kurikulum ini.";
        const concepts = [
            { term: "Prinsip Utama", def: conceptDesc },
            { term: "Landasan Pembelajaran", def: "Penguasaan mikro konsep, pemahaman kontekstual advokasi, dan penanaman integritas publik." },
            { term: "Indikator Capaian", def: "Mampu menjelaskan esensi materi, lulus kuis pemahaman (KKM 75), dan menyusun argumen kebijakan." }
        ];

        evalModalQuestionArea.innerHTML = `
            <div class="flex flex-col gap-3">
                <div class="p-3 bg-blue-950/40 rounded-xl border border-blue-500/30 text-xs text-blue-200">
                    💡 Pelajari dan pahami rangkuman kartu konsep berikut sebelum mengerjakan kuis evaluasi pemahaman bab.
                </div>
                <div class="flex flex-col gap-2">
                    ${concepts.map((c) => `
                        <div class="p-3 bg-slate-900 rounded-xl border border-slate-700 flex flex-col gap-1">
                            <span class="text-[10px] font-extrabold text-blue-400 uppercase tracking-wider">${c.term}</span>
                            <p class="text-xs text-slate-200 leading-relaxed">${escapeHtml(c.def)}</p>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;

        if (btnSubmitEvalAnswers) {
            btnSubmitEvalAnswers.style.display = "";
            btnSubmitEvalAnswers.textContent = isAlreadyDone ? "Tutup Flashcard ✓" : "Selesai Membaca & Ambil +15 XP 🚀";
        }

        activeEvaluationContext = {
            evalType: "Flash Card",
            isFlashcardView: true,
            cls,
            m,
            idx,
            fcKey,
            isAlreadyDone
        };

        modalEvaluationPlay.classList.remove("hidden");
    }

    function openEvaluationModal(quizId, babTitle) {
        const pemahamanList = getPemahamanListAll();
        let quizObj = pemahamanList.find((p) => p.id === quizId);
        if (!quizObj && babTitle) {
            const lowBab = babTitle.toLowerCase();
            quizObj = pemahamanList.find((p) => (p.title || "").toLowerCase().includes(lowBab) || lowBab.includes((p.linkedBab || "__").toLowerCase()));
        }

        const evalType = quizObj ? (quizObj.type || "Checkpoint") : "Checkpoint";
        activeEvaluationContext = { quizId, babTitle, quizObj, evalType };
        if (evalModalTitle) evalModalTitle.textContent = quizObj ? quizObj.title : `Evaluasi ${babTitle}`;
        if (evalModalTypeBadge) evalModalTypeBadge.textContent = evalType.toUpperCase();

        if (quizObj && (evalType === "Pilihan Ganda" || Array.isArray(quizObj.options))) {
            const attemptKey = `hhi_quiz_attempts_${currentStudent.email || 'st'}_${quizId}`;
            const attempts = Number(localStorage.getItem(attemptKey) || 0);
            const passedKey = `hhi_quiz_passed_${currentStudent.email || 'st'}_${quizId}`;
            const isPassed = localStorage.getItem(passedKey) === "true";

            // Anti-Curang: Kunci Kuis jika sudah 3x gagal (< 75)
            if (attempts >= 3 && !isPassed) {
                evalModalQuestionArea.innerHTML = `
                    <div class="p-4 bg-slate-900 rounded-xl border border-rose-500/40 flex flex-col items-center text-center gap-3">
                        <span class="text-3xl">🔒</span>
                        <div class="text-xs font-black text-rose-400">Batas Remedial Tercapai (Maksimal 2x Remedial)</div>
                        <p class="text-[11px] text-slate-300">Anda telah menggunakan 3 kesempatan pengerjaan kuis ini dan belum mencapai standar KKM (75). Pengerjaan kuis dikunci untuk menjaga integritas asesmen.</p>
                        <button type="button" id="btnRequestMentorReset" class="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs transition">
                            Ajukan Reset Remedial ke Mentor 📩
                        </button>
                    </div>
                `;
                if (btnSubmitEvalAnswers) btnSubmitEvalAnswers.style.display = "none";
                modalEvaluationPlay.classList.remove("hidden");
                setTimeout(() => {
                    const btnReq = document.getElementById("btnRequestMentorReset");
                    if (btnReq) {
                        btnReq.addEventListener("click", () => {
                            btnReq.disabled = true;
                            btnReq.textContent = "✓ Permohonan Terkirim ke Mentor";
                            btnReq.className = "w-full py-2.5 px-4 rounded-xl bg-slate-700 text-slate-400 font-bold text-xs";
                            showPesertaToast("Permohonan Terkirim", "Permohonan reset remedial telah diteruskan ke Mentor pengampu Anda.", "info");
                        });
                    }
                }, 50);
                return;
            }

            if (btnSubmitEvalAnswers) {
                btnSubmitEvalAnswers.style.display = "";
                btnSubmitEvalAnswers.textContent = "Kirim Jawaban Kuis 🚀";
            }

            // Acak pilihan jawaban setiap kali percobaan diulang (Anti-Curang Shuffle)
            const rawOptions = quizObj.options || [];
            const mappedOptions = rawOptions.map((opt, oIdx) => ({
                text: opt,
                originalIndex: oIdx
            }));
            mappedOptions.sort(() => Math.random() - 0.5);
            activeEvaluationContext.shuffledMap = mappedOptions;

            const optsHtml = mappedOptions.map((item, displayIdx) => `
                <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-black/40 border border-slate-700 hover:border-blue-500 cursor-pointer transition">
                    <input type="radio" name="studentEvalPgOption" value="${item.originalIndex}" class="mt-0.5 accent-blue-500">
                    <span class="text-xs text-slate-200 leading-snug"><b class="text-blue-400 mr-1">${String.fromCharCode(65 + displayIdx)}.</b> ${escapeHtml(item.text)}</span>
                </label>
            `).join("");

            evalModalQuestionArea.innerHTML = `
                <div class="p-3 bg-slate-900 rounded-xl border border-slate-700 flex flex-col gap-2.5">
                    <div class="flex items-center justify-between">
                        <span class="text-[10px] font-bold text-amber-400">KKM: 75 • Kesempatan: ${Math.max(0, 3 - attempts)} tersisa</span>
                        ${attempts > 0 ? `<span class="text-[9px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold">Percobaan ke-${attempts + 1}</span>` : ''}
                    </div>
                    <div class="text-xs font-bold text-white leading-snug">${escapeHtml(quizObj.desc || quizObj.question || "Pilih jawaban yang paling tepat:")}</div>
                    <div class="flex flex-col gap-2">${optsHtml}</div>
                </div>
            `;
        } else if (quizObj && evalType === "Flash Card") {
            const backTxt = quizObj.flashcardBack || "Konsep inti pembelajaran bab ini.";
            evalModalQuestionArea.innerHTML = `
                <div class="p-3 bg-slate-900 rounded-xl border border-slate-700 flex flex-col gap-2.5">
                    <div class="text-xs font-bold text-white">${escapeHtml(quizObj.desc || quizObj.title)}</div>
                    <div class="p-3 rounded-lg bg-blue-950/50 border border-blue-500/30 text-[11px] text-blue-200 whitespace-pre-line">${escapeHtml(backTxt)}</div>
                    <label class="text-[11px] text-slate-300 font-semibold">Tuliskan ringkasan singkat pemahaman Anda:</label>
                    <textarea id="inputStudentEssay" class="w-full bg-black/40 border border-slate-700 rounded-lg p-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500" rows="3" placeholder="Tulis ringkasan singkat Anda..."></textarea>
                </div>
            `;
            if (btnSubmitEvalAnswers) {
                btnSubmitEvalAnswers.style.display = "";
                btnSubmitEvalAnswers.textContent = "Kirim Ringkasan Flashcard (+15 XP) 🚀";
            }
        } else {
            const promptText = (quizObj && (quizObj.desc || (quizObj.questions && quizObj.questions[0]?.text))) || "Jelaskan poin penting dan analisis implementasi materi yang Anda pelajari pada bab ini.";
            evalModalQuestionArea.innerHTML = `
                <div class="p-3 bg-slate-900 rounded-xl border border-slate-700 flex flex-col gap-2">
                    <label class="text-xs font-bold text-white">Studi Kasus &amp; Refleksi Bab:</label>
                    <p class="text-[11px] text-slate-400">${escapeHtml(promptText)}</p>
                    <textarea id="inputStudentEssay" class="w-full bg-black/40 border border-slate-700 rounded-lg p-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500" rows="4" placeholder="Tulis analisis Anda di sini..."></textarea>
                </div>
            `;
            if (btnSubmitEvalAnswers) {
                btnSubmitEvalAnswers.style.display = "";
                btnSubmitEvalAnswers.textContent = "Kirim Jawaban Evaluasi 🚀";
            }
        }

        modalEvaluationPlay.classList.remove("hidden");
    }

    if (btnCloseEvalModal) btnCloseEvalModal.addEventListener("click", () => modalEvaluationPlay.classList.add("hidden"));
    if (btnCancelEval) btnCancelEval.addEventListener("click", () => modalEvaluationPlay.classList.add("hidden"));

    if (btnSubmitEvalAnswers) {
        btnSubmitEvalAnswers.addEventListener("click", () => {
            if (!activeEvaluationContext) return;

            // Penanganan khusus Flashcard Reader Modal
            if (activeEvaluationContext.isFlashcardView) {
                const { fcKey } = activeEvaluationContext;
                if (localStorage.getItem(fcKey) !== "true") {
                    localStorage.setItem(fcKey, "true");
                    addStudentXP(15, "Menuntaskan Flashcard Konsep Bab");
                }
                modalEvaluationPlay.classList.add("hidden");
                if (activeStudentClass) {
                    renderStudentChapterSyllabus(activeStudentClass);
                }
                renderProfileXPAndLevel();
                return;
            }

            const { quizId, babTitle, quizObj, evalType } = activeEvaluationContext;
            const now = new Date();
            const timeStr = `Hari ini ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

            let answerText = "";
            let autoScore = null;

            if (quizObj && (evalType === "Pilihan Ganda" || Array.isArray(quizObj.options))) {
                const selected = document.querySelector('input[name="studentEvalPgOption"]:checked');
                if (!selected) {
                    showPesertaToast("Pilih Jawaban", "Harap pilih salah satu opsi jawaban terlebih dahulu!", "warning");
                    return;
                }
                const pickedIdx = parseInt(selected.value, 10);
                const correctIdx = Number(quizObj.correctIndex || 0);
                const isRight = pickedIdx === correctIdx;
                autoScore = isRight ? 100 : 40;
                answerText = `Opsi ${String.fromCharCode(65 + pickedIdx)}: ${(quizObj.options || [])[pickedIdx] || ""}`;

                // Catat Attempt & Cek KKM 75
                const attemptKey = `hhi_quiz_attempts_${currentStudent.email || 'st'}_${quizId}`;
                let attempts = Number(localStorage.getItem(attemptKey) || 0) + 1;
                localStorage.setItem(attemptKey, attempts);

                if (autoScore >= 75) {
                    const passedKey = `hhi_quiz_passed_${currentStudent.email || 'st'}_${quizId}`;
                    localStorage.setItem(passedKey, "true");
                    addStudentXP(30, `Lulus Kuis ${quizObj.title || 'Bab'} (KKM 75)`);

                    // Cek kelulusan mata kuliah penuh jika seluruh bab tuntas
                    if (activeStudentClass) {
                        const totalVids = (activeStudentClass.materi || []).length;
                        const student = findStudentRecord(activeStudentClass) || {};
                        const compVids = (student.completedVideos || []).length;
                        if (compVids >= totalVids) {
                            addStudentXP(100, `Lulus Mata Kuliah ${activeStudentClass.name}`);
                            unlockClassBadge(activeStudentClass.name);
                        }
                    }
                }

                savePemahamanSubmissionToStorage(quizId, quizObj, {
                    studentName: currentStudent.name,
                    time: timeStr,
                    answer: answerText,
                    score: autoScore,
                    comment: autoScore >= 75 ? "Jawaban Pilihan Ganda tepat (Lulus KKM 75)!" : `Belum mencapai KKM 75 (Percobaan ${attempts} dari 3). Silakan remedial.`,
                    status: "ontime"
                }, autoScore);

                modalEvaluationPlay.classList.add("hidden");
                showPesertaToast(
                    autoScore >= 75 ? `Lulus Kuis! (Skor: ${autoScore})` : `Nilai: ${autoScore} (Belum Lulus KKM 75)`,
                    autoScore >= 75 ? "Selamat! Anda lulus KKM kuis bab ini dan memperoleh +30 XP." : `Tersisa ${Math.max(0, 3 - attempts)} kesempatan remedial (soal diacak).`,
                    autoScore >= 75 ? "success" : "warning"
                );
            } else {
                const essayEl = document.getElementById("inputStudentEssay");
                answerText = (essayEl?.value || "").trim();
                if (!answerText) {
                    showPesertaToast("Jawaban Kosong", "Harap tulis jawaban atau ringkasan Anda sebelum mengirim!", "warning");
                    if (essayEl) essayEl.focus();
                    return;
                }
                if (evalType === "Flash Card") {
                    autoScore = 90;
                    addStudentXP(15, "Menyelesaikan Ringkasan Flashcard");
                    const fcKey = `hhi_fc_done_${currentStudent.email || 'st'}_${activeStudentClass?.id || 'cls'}_${quizId}`;
                    localStorage.setItem(fcKey, "true");
                }

                savePemahamanSubmissionToStorage(quizId, quizObj || { title: `Evaluasi ${babTitle}`, type: evalType }, {
                    studentName: currentStudent.name,
                    time: timeStr,
                    answer: answerText,
                    score: autoScore,
                    comment: evalType === "Flash Card" ? "Refleksi Flash Card tersimpan." : "Jawaban baru masuk. Menunggu penilaian mentor...",
                    status: "ontime"
                }, autoScore);

                modalEvaluationPlay.classList.add("hidden");
                showPesertaToast("Jawaban Tersimpan", "Jawaban Anda telah disimpan dan dikirim ke penilaian mentor!", "success");
            }

            if (activeStudentClass) {
                updateStudentDetailProgress(activeStudentClass);
                renderStudentChapterSyllabus(activeStudentClass);
            }
            renderProfileScores();
            renderProfileXPAndLevel();
            renderMateriClasses();
        });
    }

    // ================= GAMIFIKASI: XP LEVEL & BADGE SPECIALIZATION =================
    function getStudentXP(email) {
        const key = `hhi_student_xp_${email || currentStudent.email || 'st'}`;
        return Number(localStorage.getItem(key) || 0);
    }

    function addStudentXP(points, reason) {
        try {
            const email = currentStudent.email || 'st';
            const key = `hhi_student_xp_${email}`;
            const newXP = getStudentXP(email) + points;
            localStorage.setItem(key, newXP);

            const logKey = `hhi_student_xp_logs_${email}`;
            const logs = JSON.parse(localStorage.getItem(logKey) || "[]");
            logs.unshift({ points, reason, time: new Date().toISOString() });
            localStorage.setItem(logKey, JSON.stringify(logs.slice(0, 50)));

            renderProfileXPAndLevel();
            showPesertaToast(`+${points} XP Diperoleh! ⭐`, reason, "success");
            return newXP;
        } catch (e) {
            return 0;
        }
    }

    function calculateStudentLevel(xp) {
        if (xp >= 2000) {
            return { level: 5, title: "Negarawan Muda", minXP: 2000, nextXP: null, badge: "👑", desc: "Mahkota Leaderboard & Pengakuan Alumni" };
        }
        if (xp >= 1000) {
            return { level: 4, title: "Orator Ulung", minXP: 1000, nextXP: 2000, badge: "🎖️", desc: "Bingkai Emas & Antrian Prioritas Evaluasi" };
        }
        if (xp >= 500) {
            return { level: 3, title: "Analis Muda", minXP: 500, nextXP: 1000, badge: "🛡️", desc: "Bingkai Silver & Lencana Analisis" };
        }
        if (xp >= 200) {
            return { level: 2, title: "Kader Penggerak", minXP: 200, nextXP: 500, badge: "🚀", desc: "Bingkai Bronze Penggerak" };
        }
        return { level: 1, title: "Kader Pemula", minXP: 0, nextXP: 200, badge: "🌱", desc: "Kader Awal HHI Academy" };
    }

    function renderProfileXPAndLevel() {
        const email = currentStudent?.email || 'st';
        const xp = getStudentXP(email);
        const lvlInfo = calculateStudentLevel(xp);

        const elTitle = document.getElementById("profLevelTitle");
        const elBadge = document.getElementById("profLevelBadge");
        const elDesc = document.getElementById("profLevelDesc");
        const elTotal = document.getElementById("profTotalXpVal");
        const elBar = document.getElementById("profLevelProgressBar");
        const elNext = document.getElementById("profLevelNextText");

        if (elTitle) elTitle.textContent = `Lv. ${lvlInfo.level} ${lvlInfo.title}`;
        if (elBadge) elBadge.textContent = lvlInfo.badge;
        if (elDesc) elDesc.textContent = lvlInfo.desc;
        if (elTotal) elTotal.textContent = `${xp} XP`;

        if (elBar && elNext) {
            if (lvlInfo.nextXP) {
                const range = lvlInfo.nextXP - lvlInfo.minXP;
                const progress = xp - lvlInfo.minXP;
                const pct = Math.min(100, Math.max(0, Math.round((progress / range) * 100)));
                elBar.style.width = `${pct}%`;
                elNext.textContent = `${progress} / ${range} XP menuju Lv. ${lvlInfo.level + 1}`;
            } else {
                elBar.style.width = "100%";
                elNext.textContent = "Level Maksimal (Puncak Kompetensi Negarawan)";
            }
        }

        renderStudentBadges();
    }

    function renderStudentBadges() {
        const email = currentStudent?.email || 'st';
        const badgesKey = `hhi_student_badges_${email}`;
        const badges = JSON.parse(localStorage.getItem(badgesKey) || "[]");
        const container = document.getElementById("containerShowcaseBadges");
        const countText = document.getElementById("countBadgesText");
        if (countText) countText.textContent = `${badges.length} Lencana`;

        if (!container) return;
        if (badges.length === 0) {
            container.innerHTML = `<span class="text-[10px] text-slate-500 italic">Selesaikan kelas dengan nilai akhir ≥ 75 untuk membuka lencana spesialisasi.</span>`;
            return;
        }

        container.innerHTML = badges.map(b => `
            <div class="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500/20 to-indigo-500/20 border border-amber-400/30 flex items-center gap-1.5 shadow-sm">
                <span class="text-sm">${b.icon || '🏅'}</span>
                <div class="flex flex-col">
                    <span class="text-[10px] font-black text-amber-300 leading-tight">${escapeHtml(b.title)}</span>
                    <span class="text-[8px] text-slate-400">${escapeHtml(b.date || 'Tuntas')}</span>
                </div>
            </div>
        `).join("");
    }

    function unlockClassBadge(className) {
        try {
            const email = currentStudent?.email || 'st';
            const badgesKey = `hhi_student_badges_${email}`;
            const badges = JSON.parse(localStorage.getItem(badgesKey) || "[]");
            const badgeTitle = `Spesialis ${className}`;
            if (!badges.some(b => b.title === badgeTitle)) {
                badges.push({
                    title: badgeTitle,
                    icon: "🏅",
                    date: new Date().toLocaleDateString("id-ID")
                });
                localStorage.setItem(badgesKey, JSON.stringify(badges));
                renderStudentBadges();
            }
        } catch (e) {}
    }

    // ================= 14. CHAT MENTORING & DISKUSI KELAS =================
    // Quick Chat Suggestion Chips
    document.querySelectorAll(".chat-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            const chipText = chip.getAttribute("data-text");
            if (inputStudentChat && chipText) {
                inputStudentChat.value = chipText;
                inputStudentChat.focus();
            }
        });
    });

    if (chipStudentTanya && inputStudentChat) {
        chipStudentTanya.addEventListener("click", () => {
            inputStudentChat.value = "/tanya ";
            inputStudentChat.focus();
        });
    }

    async function renderClassMentoringChat(cls) {
        if (!mentoringChatList) return;
        const classId = (cls && cls.id) ? cls.id : "default";
        const chatKey = `HHI_CHAT_CLASS_${classId}`;
        let messages = [];
        try {
            const raw = localStorage.getItem(chatKey);
            if (raw) messages = JSON.parse(raw);
        } catch (e) {}

        if (messages.length === 0) {
            messages = [
                {
                    id: "msg_1",
                    sender: "Mentor Advokasi HHI",
                    role: "mentor",
                    avatar: "👨‍🏫",
                    text: `Halo rekan-rekan mahasiswa di kelas ${cls ? cls.name : 'ini'}! Selamat datang di forum diskusi. Tanyakan materi atau gunakan format /tanya jika butuh bantuan.`,
                    time: "Kemarin 10:00"
                },
                {
                    id: "msg_2",
                    sender: "Siti Nurhaliza",
                    role: "peserta",
                    avatar: "👩‍🎓",
                    text: "Apakah penyusunan draf aspirasi Bab 1 memerlukan sitasi naskah akademik?",
                    time: "Kemarin 13:40"
                },
                {
                    id: "msg_3",
                    sender: "Mentor Advokasi HHI",
                    role: "mentor",
                    avatar: "👨‍🏫",
                    text: "Tentu Siti, minimal 2 referensi perundang-undangan dan 1 putusan MK sebagai dasar legalitas ya.",
                    time: "Kemarin 13:55"
                }
            ];
            localStorage.setItem(chatKey, JSON.stringify(messages));
        }

        if (mentoringChatCount) mentoringChatCount.textContent = `${messages.length} Diskusi`;
        mentoringChatList.innerHTML = "";

        messages.forEach((msg) => {
            const isStudent = msg.role === "peserta" && (msg.sender === currentStudent.name || msg.sender === "Anda");
            const bubble = document.createElement("div");
            if (isStudent) {
                bubble.className = "chat-bubble-student flex flex-col gap-1 text-[11px] animate-slide-up";
                bubble.innerHTML = `
                    <div class="flex items-center justify-between text-[9px] text-blue-200">
                        <span class="font-extrabold">Anda (${escapeHtml(msg.sender)})</span>
                        <span>${msg.time || 'Baru saja'}</span>
                    </div>
                    <div class="text-white break-words">${escapeHtml(msg.text)}</div>
                `;
            } else {
                bubble.className = "chat-bubble-mentor flex flex-col gap-1 text-[11px] animate-slide-up";
                const roleBadge = msg.role === "mentor" ? 
                    '<span class="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold border border-emerald-500/30">👨‍🏫 Mentor</span>' : 
                    '<span class="text-[9px] bg-blue-500/20 text-blue-300 px-1.5 py-0.2 rounded font-bold border border-blue-500/30">Peserta</span>';
                bubble.innerHTML = `
                    <div class="flex items-center justify-between text-[9px] text-slate-400">
                        <div class="flex items-center gap-1.5">
                            <span class="font-extrabold text-white">${escapeHtml(msg.sender)}</span>
                            ${roleBadge}
                        </div>
                        <span>${msg.time || 'Baru saja'}</span>
                    </div>
                    <div class="text-slate-200 break-words">${escapeHtml(msg.text)}</div>
                `;
            }
            mentoringChatList.appendChild(bubble);
        });

        mentoringChatList.scrollTop = mentoringChatList.scrollHeight;
    }

    if (btnSendStudentChat) {
        btnSendStudentChat.addEventListener("click", () => {
            const text = (inputStudentChat.value || "").trim();
            if (!text) return;

            const targetClass = activeStudentClass || { id: "default", name: "Kelas Advokasi & Kebijakan" };
            const chatKey = `HHI_CHAT_CLASS_${targetClass.id}`;
            let messages = [];
            try {
                const raw = localStorage.getItem(chatKey);
                if (raw) messages = JSON.parse(raw);
            } catch (e) {}

            const newMsg = {
                id: "msg_" + Date.now(),
                sender: currentStudent.name,
                role: "peserta",
                avatar: currentStudent.avatar || "👨‍🎓",
                text: text,
                time: "Baru saja"
            };
            messages.push(newMsg);
            localStorage.setItem(chatKey, JSON.stringify(messages));
            renderClassMentoringChat(targetClass);
            inputStudentChat.value = "";

            // Auto mentor response simulate smart interactivity
            if (text.toLowerCase().includes("/tanya") || text.includes("?")) {
                setTimeout(() => {
                    const mentorReply = {
                        id: "msg_mentor_" + Date.now(),
                        sender: "Mentor Advokasi HHI",
                        role: "mentor",
                        avatar: "👨‍🏫",
                        text: `Halo @${currentStudent.name}, pertanyaan Anda telah kami catat. Silakan periksa kembali materi bab atau checkpoint terkait untuk panduan lebih rinci!`,
                        time: "Baru saja"
                    };
                    messages.push(mentorReply);
                    localStorage.setItem(chatKey, JSON.stringify(messages));
                    renderClassMentoringChat(targetClass);
                }, 1200);
            }
        });
    }

    // ================= 15. KELOLA VIDEO SAYA (PESERTA PROFILE) =================
    const studentMyVideosContainer = document.getElementById("studentMyVideosContainer");
    const btnQuickUploadFromProfile = document.getElementById("btnQuickUploadFromProfile");
    const modalEditVideoPeserta = document.getElementById("modalEditVideoPeserta");
    const editVideoTargetId = document.getElementById("editVideoTargetId");
    const editVideoInputTitle = document.getElementById("editVideoInputTitle");
    const editVideoInputTags = document.getElementById("editVideoInputTags");
    const editVideoInputDesc = document.getElementById("editVideoInputDesc");
    const btnCloseEditVideoModal = document.getElementById("btnCloseEditVideoModal");
    const btnCancelEditVideo = document.getElementById("btnCancelEditVideo");
    const btnSaveEditVideo = document.getElementById("btnSaveEditVideo");

    if (btnQuickUploadFromProfile) {
        btnQuickUploadFromProfile.addEventListener("click", () => {
            resetStudentUploadForm();
            if (modalUploadVideoPeserta) modalUploadVideoPeserta.classList.remove("hidden");
        });
    }

    // ================= 13. KELOLA VIDEO TIKTOK-STYLE DI PROFIL =================
    // Modal TikTok Fullscreen Player
    let activeTikTokVideo = null;
    const modalTikTokPreviewPlayer = document.getElementById("modalTikTokPreviewPlayer");
    const btnCloseTikTokPlayer = document.getElementById("btnCloseTikTokPlayer");
    const tikTokPlayerVideo = document.getElementById("tikTokPlayerVideo");
    const tikTokPlayerAuthor = document.getElementById("tikTokPlayerAuthor");
    const tikTokPlayerTitle = document.getElementById("tikTokPlayerTitle");
    const tikTokPlayerDesc = document.getElementById("tikTokPlayerDesc");
    const btnTikTokPlayerLike = document.getElementById("btnTikTokPlayerLike");
    const tikTokPlayerLikeCount = document.getElementById("tikTokPlayerLikeCount");
    const btnTikTokPlayerComment = document.getElementById("btnTikTokPlayerComment");
    const tikTokPlayerCommentCount = document.getElementById("tikTokPlayerCommentCount");
    const btnTikTokPlayerEdit = document.getElementById("btnTikTokPlayerEdit");
    const btnTikTokPlayerDelete = document.getElementById("btnTikTokPlayerDelete");

    function openTikTokPlayerModal(vid) {
        activeTikTokVideo = vid;
        if (!modalTikTokPreviewPlayer || !tikTokPlayerVideo) return;

        tikTokPlayerVideo.src = vid.videoUrl;
        tikTokPlayerVideo.currentTime = 0;
        tikTokPlayerVideo.play().catch(() => {});

        if (tikTokPlayerAuthor) tikTokPlayerAuthor.textContent = vid.author || `@${currentStudent.name.toLowerCase().replace(/\s+/g, '')}`;
        if (tikTokPlayerTitle) tikTokPlayerTitle.textContent = vid.title;
        if (tikTokPlayerDesc) tikTokPlayerDesc.textContent = vid.description || "";
        if (tikTokPlayerLikeCount) tikTokPlayerLikeCount.textContent = vid.likes || 0;
        if (tikTokPlayerCommentCount) tikTokPlayerCommentCount.textContent = (vid.comments || []).length;

        modalTikTokPreviewPlayer.classList.remove("hidden");
    }

    function closeTikTokPlayerModal() {
        if (!modalTikTokPreviewPlayer) return;
        if (tikTokPlayerVideo) {
            tikTokPlayerVideo.pause();
            tikTokPlayerVideo.src = "";
        }
        modalTikTokPreviewPlayer.classList.add("hidden");
        activeTikTokVideo = null;
    }

    if (btnCloseTikTokPlayer) {
        btnCloseTikTokPlayer.addEventListener("click", closeTikTokPlayerModal);
    }

    if (btnTikTokPlayerLike) {
        btnTikTokPlayerLike.addEventListener("click", async () => {
            if (!activeTikTokVideo) return;
            activeTikTokVideo.likes = (activeTikTokVideo.likes || 0) + 1;
            if (tikTokPlayerLikeCount) tikTokPlayerLikeCount.textContent = activeTikTokVideo.likes;

            const allVideos = await loadSharedVideos();
            const found = allVideos.find((v) => v.id === activeTikTokVideo.id);
            if (found) {
                found.likes = activeTikTokVideo.likes;
                saveSharedVideos(allVideos);
            }
            renderStudentMyVideos();
            renderExploreReels();
            renderSearchGrid();
        });
    }

    if (btnTikTokPlayerComment) {
        btnTikTokPlayerComment.addEventListener("click", () => {
            if (!activeTikTokVideo) return;
            openReplyCommentsModal(activeTikTokVideo);
        });
    }

    if (btnTikTokPlayerEdit) {
        btnTikTokPlayerEdit.addEventListener("click", () => {
            if (!activeTikTokVideo) return;
            const targetVid = activeTikTokVideo;
            closeTikTokPlayerModal();
            openEditVideoModal(targetVid);
        });
    }

    if (btnTikTokPlayerDelete) {
        btnTikTokPlayerDelete.addEventListener("click", () => {
            if (!activeTikTokVideo) return;
            const vidId = activeTikTokVideo.id;
            const vidTitle = activeTikTokVideo.title;
            if (confirm(`Yakin ingin menghapus video "${vidTitle}"?`)) {
                closeTikTokPlayerModal();
                deleteStudentVideo(vidId);
            }
        });
    }

    async function renderStudentMyVideos() {
        if (!studentMyVideosContainer) return;
        studentMyVideosContainer.innerHTML = "";

        const allVideos = await loadSharedVideos();
        const studentHandle = `@${currentStudent.name.toLowerCase().replace(/\s+/g, '')}`;

        let myVideos = allVideos.filter((v) => {
            return (
                v.author === studentHandle ||
                v.author === currentStudent.name ||
                (v.author_id && v.author_id === currentStudent.id) ||
                (currentStudent.name.includes("Hilal") && (v.isStudentUpload || v.author === "@peserta.hhi" || (v.id && String(v.id).startsWith("vid_std_"))))
            );
        });

        if (myVideos.length === 0) {
            studentMyVideosContainer.innerHTML = `
                <div class="col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-dashed border-slate-700 text-center flex flex-col items-center gap-2">
                    <span class="text-3xl">📹</span>
                    <span class="text-xs font-bold text-white">Belum Ada Video Diunggah</span>
                    <p class="text-[10px] text-slate-400">Unggah tugas video karya Anda agar tampil di tab Explore dan dapat dipantau likes & komentarnya.</p>
                    <button type="button" id="btnQuickUploadFromProfile" class="mt-2 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition shadow-lg shadow-blue-600/30">
                        <span>➕ Unggah Video Karya</span>
                    </button>
                </div>
            `;
            const btnQuickUp = document.getElementById("btnQuickUploadFromProfile");
            if (btnQuickUp) {
                btnQuickUp.addEventListener("click", () => {
                    if (modalUploadVideoPeserta) modalUploadVideoPeserta.classList.remove("hidden");
                });
            }
            return;
        }

        myVideos.forEach((vid) => {
            const tile = document.createElement("div");
            tile.className = "group relative aspect-[9/14] rounded-2xl overflow-hidden bg-black border border-white/10 shadow-lg hover:border-blue-500/50 transition cursor-pointer flex flex-col justify-between";
            tile.innerHTML = `
                <!-- Video Element Preview -->
                <video src="${vid.videoUrl}" class="absolute inset-0 w-full h-full object-cover pointer-events-none" preload="metadata" muted playsinline></video>

                <!-- Top Overlay (Quick Actions: Edit & Hapus) -->
                <div class="relative z-10 p-2 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent">
                    <span class="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-600/80 text-white backdrop-blur-sm shadow">Karya</span>
                    <div class="flex items-center gap-1">
                        <button type="button" class="btn-tile-edit w-7 h-7 rounded-full bg-black/60 hover:bg-black/90 text-amber-300 text-[11px] flex items-center justify-center border border-white/10 active:scale-90 transition" title="Edit Video">
                            ✏️
                        </button>
                        <button type="button" class="btn-tile-delete w-7 h-7 rounded-full bg-black/60 hover:bg-black/90 text-red-400 text-[11px] flex items-center justify-center border border-white/10 active:scale-90 transition" title="Hapus Video">
                            🗑️
                        </button>
                    </div>
                </div>

                <!-- Center Play Icon Hint on Hover -->
                <div class="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition">
                    <div class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white text-base">▶</div>
                </div>

                <!-- Bottom Overlay (TikTok stats & title) -->
                <div class="relative z-10 p-2.5 bg-gradient-to-t from-black via-black/75 to-transparent flex flex-col gap-1">
                    <div class="text-[11px] font-extrabold text-white leading-tight line-clamp-1 drop-shadow">${escapeHtml(vid.title)}</div>
                    <div class="flex items-center justify-between text-[10px] text-slate-300 font-bold">
                        <span class="flex items-center gap-1 text-slate-300">
                            <span>▶</span>
                            <span>${vid.views || '120'}</span>
                        </span>
                        <div class="flex items-center gap-2">
                            <span class="flex items-center gap-0.5 text-rose-400">
                                <span>❤️</span>
                                <span>${vid.likes || 0}</span>
                            </span>
                            <span class="flex items-center gap-0.5 text-blue-400">
                                <span>💬</span>
                                <span>${(vid.comments || []).length}</span>
                            </span>
                        </div>
                    </div>
                </div>
            `;

            tile.addEventListener("click", () => openTikTokPlayerModal(vid));

            const btnEdit = tile.querySelector(".btn-tile-edit");
            if (btnEdit) {
                btnEdit.addEventListener("click", (e) => {
                    e.stopPropagation();
                    openEditVideoModal(vid);
                });
            }

            const btnDel = tile.querySelector(".btn-tile-delete");
            if (btnDel) {
                btnDel.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (confirm(`Yakin ingin menghapus video "${vid.title}"?`)) {
                        deleteStudentVideo(vid.id);
                    }
                });
            }

            studentMyVideosContainer.appendChild(tile);
        });
    }

    async function renderStudentSavedVideos() {
        const container = document.getElementById("studentSavedVideosContainer");
        if (!container) return;
        container.innerHTML = "";

        const userInteractions = (typeof CloudService !== "undefined" && CloudService.fetchUserInteractions)
            ? await CloudService.fetchUserInteractions(currentStudent?.id)
            : { savedReelIds: new Set() };

        let localSaved = [];
        try {
            const raw = localStorage.getItem("HHI_SAVED_REELS");
            if (raw) localSaved = Object.keys(JSON.parse(raw));
        } catch (_) {}

        const allVideos = getVisiblePesertaVideos(await loadSharedVideos());
        const savedList = allVideos.filter(v => userInteractions.savedReelIds.has(v.id) || localSaved.includes(v.id) || v.isSaved);

        if (savedList.length === 0) {
            container.innerHTML = `
                <div class="col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-dashed border-slate-700 text-center flex flex-col items-center gap-2">
                    <span class="text-3xl">🔖</span>
                    <b class="text-xs font-bold text-white">Belum Ada Video Tersimpan</b>
                    <p class="text-[10px] text-slate-400">Video yang Anda simpan di Explore akan tersusun rapi di sini.</p>
                </div>
            `;
            return;
        }

        savedList.forEach((vid) => {
            const tile = document.createElement("div");
            tile.className = "group relative aspect-[9/14] rounded-2xl overflow-hidden bg-black border border-white/10 shadow-lg hover:border-blue-500/50 transition cursor-pointer flex flex-col justify-between";
            tile.innerHTML = `
                <video src="${vid.videoUrl}" class="absolute inset-0 w-full h-full object-cover pointer-events-none" preload="metadata" muted playsinline></video>
                <div class="relative z-10 p-2 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent">
                    <span class="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-600/80 text-white backdrop-blur-sm shadow">Tersimpan</span>
                </div>
                <div class="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition">
                    <div class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white text-base">▶</div>
                </div>
                <div class="relative z-10 p-2.5 bg-gradient-to-t from-black via-black/75 to-transparent flex flex-col gap-1">
                    <div class="text-[11px] font-extrabold text-white leading-tight line-clamp-1 drop-shadow">${escapeHtml(vid.title)}</div>
                    <div class="flex items-center justify-between text-[10px] text-slate-300 font-bold">
                        <span>${escapeHtml(vid.author || '@kreator')}</span>
                        <span class="text-rose-400">❤️ ${vid.likes || 0}</span>
                    </div>
                </div>
            `;
            tile.addEventListener("click", () => openTikTokPlayerModal(vid));
            container.appendChild(tile);
        });
    }

    async function renderStudentLikedVideos() {
        const container = document.getElementById("studentLikedVideosContainer");
        if (!container) return;
        container.innerHTML = "";

        const userInteractions = (typeof CloudService !== "undefined" && CloudService.fetchUserInteractions)
            ? await CloudService.fetchUserInteractions(currentStudent?.id)
            : { likedReelIds: new Set() };

        let localLiked = [];
        try {
            const raw = localStorage.getItem("HHI_LIKED_REELS");
            if (raw) localLiked = Object.keys(JSON.parse(raw));
        } catch (_) {}

        const allVideos = getVisiblePesertaVideos(await loadSharedVideos());
        const likedList = allVideos.filter(v => userInteractions.likedReelIds.has(v.id) || localLiked.includes(v.id) || v.isLiked);

        if (likedList.length === 0) {
            container.innerHTML = `
                <div class="col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-dashed border-slate-700 text-center flex flex-col items-center gap-2">
                    <span class="text-3xl">❤️</span>
                    <b class="text-xs font-bold text-white">Belum Ada Video yang Disukai</b>
                    <p class="text-[10px] text-slate-400">Video reels yang Anda beri tanda suka akan muncul di sini.</p>
                </div>
            `;
            return;
        }

        likedList.forEach((vid) => {
            const tile = document.createElement("div");
            tile.className = "group relative aspect-[9/14] rounded-2xl overflow-hidden bg-black border border-white/10 shadow-lg hover:border-blue-500/50 transition cursor-pointer flex flex-col justify-between";
            tile.innerHTML = `
                <video src="${vid.videoUrl}" class="absolute inset-0 w-full h-full object-cover pointer-events-none" preload="metadata" muted playsinline></video>
                <div class="relative z-10 p-2 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent">
                    <span class="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-rose-600/80 text-white backdrop-blur-sm shadow">Disukai</span>
                </div>
                <div class="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition">
                    <div class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white text-base">▶</div>
                </div>
                <div class="relative z-10 p-2.5 bg-gradient-to-t from-black via-black/75 to-transparent flex flex-col gap-1">
                    <div class="text-[11px] font-extrabold text-white leading-tight line-clamp-1 drop-shadow">${escapeHtml(vid.title)}</div>
                    <div class="flex items-center justify-between text-[10px] text-slate-300 font-bold">
                        <span>${escapeHtml(vid.author || '@kreator')}</span>
                        <span class="text-rose-400">❤️ ${vid.likes || 0}</span>
                    </div>
                </div>
            `;
            tile.addEventListener("click", () => openTikTokPlayerModal(vid));
            container.appendChild(tile);
        });
    }

    function initSettingsPane() {
        const inpName = document.getElementById("inputSettingsName");
        const inpBio = document.getElementById("inputSettingsBio");
        const avEmoji = document.getElementById("currentSettingsAvatarEmoji");
        const btnOpenAv = document.getElementById("btnSettingsOpenAvatarPicker");
        const btnSave = document.getElementById("btnSaveInlineSettings");

        if (inpName) inpName.value = currentStudent.name || "";
        if (inpBio) inpBio.value = currentStudent.bio || "";
        if (avEmoji) avEmoji.textContent = currentStudent.avatar || "👨‍🎓";

        if (btnOpenAv && modalAvatarPicker) {
            btnOpenAv.onclick = () => modalAvatarPicker.classList.remove("hidden");
        }

        if (btnSave) {
            btnSave.onclick = async () => {
                const newName = (inpName?.value || "").trim();
                const newBio = (inpBio?.value || "").trim();
                if (!newName) {
                    showPesertaToast("Nama Wajib Diisi", "Nama siswa tidak boleh kosong.", "warning");
                    return;
                }
                currentStudent.name = newName;
                currentStudent.bio = newBio;
                saveStudentProfile(currentStudent);
                updateProfileUI();

                if (typeof CloudService !== "undefined" && CloudService.isSupabaseReady && CloudService.isSupabaseReady()) {
                    try {
                        const user = CloudService.getCurrentUser ? CloudService.getCurrentUser() : null;
                        if (user && user.id) {
                            await CloudService.updateUserProfile(user.id, { full_name: newName, bio: newBio, avatar: currentStudent.avatar });
                        }
                    } catch (_) {}
                }

                showPesertaToast("Pengaturan Disimpan ✓", "Data profil Anda berhasil diperbarui!", "success");
            };
        }
    }

    // Modal Balas Komentar Khusus Video Peserta
    let currentReplyingVideo = null;
    const modalReplyCommentsPeserta = document.getElementById("modalReplyCommentsPeserta");
    const replyModalVideoTitle = document.getElementById("replyModalVideoTitle");
    const replyModalCommentsList = document.getElementById("replyModalCommentsList");
    const inputReplyText = document.getElementById("inputReplyText");
    const btnSendReplyComment = document.getElementById("btnSendReplyComment");
    const btnCloseReplyModal = document.getElementById("btnCloseReplyModal");

    function openReplyCommentsModal(vid) {
        currentReplyingVideo = vid;
        if (!modalReplyCommentsPeserta) return;
        if (replyModalVideoTitle) replyModalVideoTitle.textContent = `Komentar: ${vid.title}`;
        renderReplyCommentsList(vid);
        modalReplyCommentsPeserta.classList.remove("hidden");
    }

    function renderReplyCommentsList(vid) {
        if (!replyModalCommentsList) return;
        replyModalCommentsList.innerHTML = "";
        const comments = vid.comments || [];
        if (comments.length === 0) {
            replyModalCommentsList.innerHTML = `
                <div class="py-8 text-center text-slate-500 text-xs">
                    Belum ada komentar pada video ini. Jadilah yang pertama memberikan balasan!
                </div>
            `;
            return;
        }

        comments.forEach((c) => {
            const item = document.createElement("div");
            item.className = "p-2.5 rounded-xl bg-slate-900 border border-white/5 flex flex-col gap-1";
            item.innerHTML = `
                <div class="flex items-center justify-between text-[10px]">
                    <span class="font-extrabold text-blue-300">${escapeHtml(c.user || 'Anonim')}</span>
                    <span class="text-slate-500">${escapeHtml(c.time || 'Baru saja')}</span>
                </div>
                <div class="text-xs text-white leading-relaxed">${escapeHtml(c.text)}</div>
            `;
            replyModalCommentsList.appendChild(item);
        });
    }

    if (btnCloseReplyModal) {
        btnCloseReplyModal.addEventListener("click", () => {
            if (modalReplyCommentsPeserta) modalReplyCommentsPeserta.classList.add("hidden");
        });
    }

    if (btnSendReplyComment && inputReplyText) {
        btnSendReplyComment.addEventListener("click", async () => {
            const text = (inputReplyText.value || "").trim();
            if (!text) return showPesertaToast("Komentar Kosong", "Balasan komentar tidak boleh kosong!", "warning");
            if (!currentReplyingVideo) return;

            const newComment = {
                user: `${currentStudent.name} (Kreator) 👑`,
                text: text,
                time: "Baru saja",
                avatar: currentStudent.avatar || "👨‍🎓"
            };

            const allVideos = await loadSharedVideos();
            const target = allVideos.find((v) => v.id === currentReplyingVideo.id);
            if (target) {
                target.comments = target.comments || [];
                target.comments.push(newComment);
                currentReplyingVideo.comments = target.comments;
                saveSharedVideos(allVideos);

                // Tambah Notifikasi untuk Kreator
                addStudentNotification(
                    "Balasan Komentar Terkirim",
                    `Anda membalas penonton pada karya video: "${target.title}"`
                );

                inputReplyText.value = "";
                renderReplyCommentsList(currentReplyingVideo);
                renderStudentMyVideos();
                showPesertaToast("Komentar Dipublikasikan", "Balasan komentar berhasil dikirim!", "success");
            }
        });
    }

    function addStudentNotification(title, desc) {
        try {
            const raw = localStorage.getItem("hhi_student_notifs_db");
            const notifs = raw ? JSON.parse(raw) : [];
            notifs.unshift({
                id: "notif_" + Date.now(),
                title: title,
                desc: desc,
                time: "Baru saja",
                isRead: false
            });
            localStorage.setItem("hhi_student_notifs_db", JSON.stringify(notifs));
        } catch (e) {}
    }

    function openEditVideoModal(vid) {
        if (!modalEditVideoPeserta) return;
        editVideoTargetId.value = vid.id;
        editVideoInputTitle.value = vid.title || "";

        const desc = vid.description || "";
        const tags = (desc.match(/#\w+/g) || []).join(" ");
        const cleanDesc = desc.replace(/#\w+/g, "").trim();

        editVideoInputTags.value = tags || "#TugasPraktik";
        editVideoInputDesc.value = cleanDesc;
        const fileInput = document.getElementById("editVideoFileInput");
        if (fileInput) fileInput.value = "";
        modalEditVideoPeserta.classList.remove("hidden");
    }

    if (btnCloseEditVideoModal) btnCloseEditVideoModal.addEventListener("click", () => modalEditVideoPeserta.classList.add("hidden"));
    if (btnCancelEditVideo) btnCancelEditVideo.addEventListener("click", () => modalEditVideoPeserta.classList.add("hidden"));

    if (btnSaveEditVideo) {
        btnSaveEditVideo.addEventListener("click", async () => {
            const vidId = editVideoTargetId.value;
            const newTitle = (editVideoInputTitle.value || "").trim();
            if (!newTitle) return showPesertaToast("Judul Kosong", "Judul video tidak boleh kosong!", "warning");

            const newTags = (editVideoInputTags.value || "").trim();
            const newDesc = (editVideoInputDesc.value || "").trim();
            const fullDesc = `${newDesc} ${newTags}`.trim();

            const allVideos = await loadSharedVideos();
            const target = allVideos.find((v) => v.id === vidId);
            if (target) {
                target.title = newTitle;
                target.description = fullDesc;

                // Ganti video file jika dipilih -> wajib unggah ke Cloudinary CDN
                const fileInput = document.getElementById("editVideoFileInput");
                if (fileInput && fileInput.files && fileInput.files[0]) {
                    btnSaveEditVideo.disabled = true;
                    btnSaveEditVideo.textContent = "⏳ Mengunggah ke Cloudinary...";
                    try {
                        if (typeof CloudService !== "undefined" && typeof CloudService.uploadToCloudinary === "function") {
                            target.videoUrl = await CloudService.uploadToCloudinary(fileInput.files[0]);
                        } else {
                            throw new Error("CloudService Cloudinary belum siap.");
                        }
                    } catch (err) {
                        btnSaveEditVideo.disabled = false;
                        btnSaveEditVideo.textContent = "Simpan Perubahan ✅";
                        showPesertaToast("Gagal Upload Cloudinary", err.message || "Gagal memperbarui berkas video ke cloud.", "error");
                        return;
                    }
                    btnSaveEditVideo.disabled = false;
                    btnSaveEditVideo.textContent = "Simpan Perubahan ✅";
                }

                saveSharedVideos(allVideos);
                if (typeof CloudService !== "undefined" && typeof CloudService.updateVideoInSupabase === "function") {
                    CloudService.updateVideoInSupabase(target.id, target.title, target.description, target.videoUrl).catch(() => {});
                }
                modalEditVideoPeserta.classList.add("hidden");
                showPesertaToast("Video Diperbarui", "Perubahan video berhasil disimpan.", "success");
                renderStudentMyVideos();
                renderExploreReels();
                renderSearchGrid();
            }
        });
    }

    // Ekspor Rapor Akademik (PDF & Excel)
    const btnExportPdf = document.getElementById("btnExportPdf");
    const btnExportExcel = document.getElementById("btnExportExcel");

    if (btnExportPdf) {
        btnExportPdf.addEventListener("click", () => {
            window.print();
        });
    }

    if (btnExportExcel) {
        btnExportExcel.addEventListener("click", () => {
            exportReportToCsv();
        });
    }

    function exportReportToCsv() {
        const studentName = currentStudent.name || "Hilal Hilmawan";
        const nim = "2026-HHI-098";
        const kelas = "Advokasi Kebijakan Publik (KLS-ADV-01)";
        const semester = "Semester 7 (Angkatan 2026)";

        let csv = "\uFEFF"; // UTF-8 BOM
        csv += `"BUKU RAPOR AKADEMIK - HHI ACADEMY"\n`;
        csv += `"Nama Mahasiswa","${studentName}"\n`;
        csv += `"NIM / ID","${nim}"\n`;
        csv += `"Program / Kelas","${kelas}"\n`;
        csv += `"Semester / Angkatan","${semester}"\n`;
        csv += `"Status Kelulusan","LULUS KOMPETEN"\n\n`;

        csv += `"Komponen Penilaian (OBE 4-Pilar)","Bobot (%)","Skor Capaian (0-100)","Kontribusi Nilai"\n`;
        csv += `"Presensi Video Pembelajaran (≥95%)","20%","100","20.0"\n`;
        csv += `"Kuis Evaluasi Pemahaman PG","25%","85","21.25"\n`;
        csv += `"Checkpoint Pemahaman Esai","25%","90","22.50"\n`;
        csv += `"Tugas Portofolio & Kasus Praktik","30%","88","26.40"\n\n`;

        csv += `"NILAI AKHIR KUMULATIF","100%","89.9"\n`;
        csv += `"HURUF MUTU","A"\n`;
        csv += `"INDEKS PRESTASI KUMULATIF (IPK)","3.85 / 4.00"\n`;
        csv += `"PREDIKAT AKADEMIK","Dengan Pujian (Cum Laude)"\n`;
        csv += `"CATATAN MENTOR","Peserta aktif menunjukkan logika advokasi yang tajam dan konsisten menyelesaikan reels materi hingga tuntas ≥95%."\n`;

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Rapor_Akademik_${studentName.replace(/\s+/g, "_")}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    async function deleteStudentVideo(vidId) {
        let allVideos = await loadSharedVideos();
        allVideos = allVideos.filter((v) => v.id !== vidId);
        saveSharedVideos(allVideos);
        renderStudentMyVideos();
        renderExploreReels();
        renderSearchGrid();
        showPesertaToast("Video Dihapus", "Video berhasil dihapus dari sistem.", "info");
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
    updateProfileUI();
    renderStudentMyVideos();
    switchBottomTab("screenMateri");
});
