/**
 * reels_kurikulum.js - Vertical Snap-Scroll Reels untuk Modul Pembelajaran Kurikulum
 * HHI Academy Mobile
 */

document.addEventListener("DOMContentLoaded", () => {
    // ================= 1. STATE & DATA KURIKULUM REELS =================
    const STORAGE_COURSE_KEY = "hhi_active_reels_course";
    const DISCUSSION_KEY = "hhi_reels_course_discussions";

    // Fallback jika dibuka langsung
    const DEFAULT_COURSE = {
        classId: "cls_1",
        className: "Kelas Advokasi & Kebijakan Publik",
        classCode: "KLS-ADV-01",
        startIndex: 0,
        materi: [
            {
                id: "mat_1",
                title: "Bab 1: Logika Demonstrasi & Partisipasi Sipil",
                videoTitle: "Video Perdana Cloudinary",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/v1794139905/osaocjepqyfe5twed8zs.mp4",
                linkedQuizId: "quiz_1",
                linkedQuizTitle: "Kuis Logika Demonstrasi & DPR",
                likes: 42,
                commentsCount: 6
            },
            {
                id: "mat_2",
                title: "Bab 2: Desain Komunikasi Aspirasi",
                videoTitle: "Desain UI Mobile Reels",
                videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
                linkedQuizId: "cp_1",
                linkedQuizTitle: "Checkpoint Bab 1: Tata Kelola Negara",
                likes: 29,
                commentsCount: 3
            },
            {
                id: "mat_3",
                title: "Bab 3: Pembuatan Konten Edukasi Publik",
                videoTitle: "Tips Animasi Like & Komentar",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                linkedQuizId: "flash_1",
                linkedQuizTitle: "Flash Card: Istilah Hukum & Konstitusi",
                likes: 35,
                commentsCount: 5
            }
        ]
    };

    function loadActiveCourse() {
        const isZero = (typeof window.__APP_CONFIG__ !== "undefined" && window.__APP_CONFIG__.ZERO_STATE_MODE === true) || (typeof window.IS_ZERO_STATE !== "undefined" && window.IS_ZERO_STATE === true);
        try {
            const raw = localStorage.getItem(STORAGE_COURSE_KEY) || localStorage.getItem("HHI_ACTIVE_COURSE_REELS");
            if (!raw) {
                return isZero ? { classId: "", className: "Belum Ada Kelas", classCode: "-", startIndex: 0, materi: [] } : DEFAULT_COURSE;
            }
            const parsed = JSON.parse(raw);
            if ((!parsed.materi || parsed.materi.length === 0) && Array.isArray(parsed.parts) && parsed.parts.length > 0) {
                parsed.materi = parsed.parts.map((p, idx) => ({
                    id: p.id || `mat_${idx + 1}`,
                    title: p.chapterTitle || p.title || `Bab ${idx + 1}`,
                    videoTitle: p.title || `Part ${idx + 1}`,
                    videoUrl: p.videoUrl || "",
                    desc: p.desc || ""
                }));
            }
            if (!parsed.className && parsed.classTitle) parsed.className = parsed.classTitle;
            if (!parsed.materi || parsed.materi.length === 0) {
                return isZero ? { classId: "", className: "Belum Ada Kelas", classCode: "-", startIndex: 0, materi: [] } : DEFAULT_COURSE;
            }
            return parsed;
        } catch (e) {
            return isZero ? { classId: "", className: "Belum Ada Kelas", classCode: "-", startIndex: 0, materi: [] } : DEFAULT_COURSE;
        }
    }

    const courseData = loadActiveCourse();
    let currentSlideIndex = courseData.startIndex || 0;
    let globalIsMuted = false;
    let activeDiscussionMateriId = null;

    // Load / Save Komentar Diskusi
    function loadDiscussions() {
        try {
            const raw = localStorage.getItem(DISCUSSION_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveDiscussions(data) {
        localStorage.setItem(DISCUSSION_KEY, JSON.stringify(data));
    }

    let discussionsDb = loadDiscussions();

    // ================= 2. ELEMEN DOM =================
    const reelsCourseFeed = document.getElementById("reelsCourseFeed");
    const topProgressBar = document.getElementById("topProgressBar");
    const courseHeaderClassName = document.getElementById("courseHeaderClassName");
    const courseHeaderBabCount = document.getElementById("courseHeaderBabCount");
    const btnBackToKurikulum = document.getElementById("btnBackToKurikulum");
    const btnToggleCourseSound = document.getElementById("btnToggleCourseSound");
    const courseSoundIcon = document.getElementById("courseSoundIcon");
    const btnOpenPlaylistSheet = document.getElementById("btnOpenPlaylistSheet");

    // Modal Playlist DOM
    const modalCoursePlaylist = document.getElementById("modalCoursePlaylist");
    const btnClosePlaylistSheet = document.getElementById("btnClosePlaylistSheet");
    const playlistItemsList = document.getElementById("playlistItemsList");
    const playlistSheetClassDesc = document.getElementById("playlistSheetClassDesc");

    // Modal Diskusi DOM
    const modalCourseDiscussion = document.getElementById("modalCourseDiscussion");
    const btnCloseDiscussionSheet = document.getElementById("btnCloseDiscussionSheet");
    const discussionBabTitle = document.getElementById("discussionBabTitle");
    const courseCommentsContainer = document.getElementById("courseCommentsContainer");
    const inputDiscussionText = document.getElementById("inputDiscussionText");
    const btnSendDiscussion = document.getElementById("btnSendDiscussion");

    // Modal Selesai Kelas DOM
    const modalCourseCompleted = document.getElementById("modalCourseCompleted");
    const completedCourseMessage = document.getElementById("completedCourseMessage");
    const btnRepeatCourse = document.getElementById("btnRepeatCourse");
    const btnExitToDashboard = document.getElementById("btnExitToDashboard");

    // Update Header Metadata
    if (courseHeaderClassName) courseHeaderClassName.textContent = courseData.className;
    if (playlistSheetClassDesc) playlistSheetClassDesc.textContent = `${courseData.className} (${courseData.classCode || "KLS"}) - ${courseData.materi.length} Bab Materi`;

    // Helper Database Pemahaman untuk Checkpoint Slide (cek hhi_pemahaman_db_v2 lalu hhi_kurikulum_db_v4)
    function findQuizObject(quizId) {
        try {
            const rawV2 = localStorage.getItem("hhi_pemahaman_db_v2");
            if (rawV2) {
                const list = JSON.parse(rawV2);
                if (Array.isArray(list)) {
                    const f = list.find((p) => p.id === quizId);
                    if (f) return f;
                }
            }
            const raw = localStorage.getItem("hhi_kurikulum_db_v4");
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed.pemahaman)) {
                    const f = parsed.pemahaman.find((p) => p.id === quizId);
                    if (f) return f;
                }
            }
        } catch (e) { }
        return null;
    }

    function getCheckpointQuestions(quizId) {
        const found = findQuizObject(quizId);
        if (found) {
            if (found.options && found.options.length > 0) {
                return [{ text: found.desc || found.title, options: found.options, correctIndex: found.correctIndex || 0, type: found.type || "Pilihan Ganda" }];
            }
            if (found.questions && found.questions.length > 0) return found.questions;
            if (found.cards && found.cards.length > 0) return found.cards.map((c) => ({ text: c.front, guide: c.back }));
            if (found.desc) return [{ text: found.desc, guide: found.flashcardBack || "" }];
        }
        return [
            { text: "Tuliskan 2 poin inti penting yang kamu pahami dari video modul di atas!", guide: "Jawaban mencakup pemahaman konsep dasar." }
        ];
    }

    function getActiveStudentInfo() {
        try {
            const rawAuth = localStorage.getItem("hhi_auth_user");
            if (rawAuth) {
                const u = JSON.parse(rawAuth);
                if (u && (u.full_name || u.username)) {
                    return { name: u.full_name || u.username, email: u.email || "" };
                }
            }
            const rawProf = localStorage.getItem("hhi_student_profile");
            if (rawProf) {
                const p = JSON.parse(rawProf);
                if (p && p.name) return { name: p.name, email: p.email || "" };
            }
        } catch (e) { }
        return { name: "Hilal Hilmawan", email: "hilal@hhiacademy.id" };
    }

    function getActiveStudentName() {
        return getActiveStudentInfo().name;
    }

    function normalizeStr(s) {
        return (s || "").toLowerCase().replace(/\./g, "").trim();
    }

    function findStudentInClass(cls, info) {
        if (!cls || !Array.isArray(cls.students)) return null;
        const em = (info.email || "").toLowerCase().trim();
        const nm = normalizeStr(info.name);
        return cls.students.find((s) =>
            (em && s.email && s.email.toLowerCase().trim() === em) ||
            (nm && normalizeStr(s.name) === nm)
        ) || null;
    }

    function saveStudentCheckpointAnswer(quizId, answerText, autoScore = null) {
        const studentInfo = getActiveStudentInfo();
        const now = new Date();
        const timeStr = `Hari ini ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        const quizObj = findQuizObject(quizId);
        const submission = {
            studentName: studentInfo.name,
            time: timeStr,
            answer: answerText,
            score: autoScore,
            comment: autoScore !== null ? "Jawaban Kuis PG tercatat otomatis via Reels." : "Jawaban baru masuk via Reels. Menunggu penilaian mentor...",
            status: "ontime"
        };

        try {
            const rawV2 = localStorage.getItem("hhi_pemahaman_db_v2");
            const pemList = rawV2 ? JSON.parse(rawV2) : [];
            if (Array.isArray(pemList)) {
                let targetPem = pemList.find((p) => p.id === quizId);
                if (!targetPem) {
                    targetPem = {
                        id: quizId || ("cp_" + Date.now()),
                        type: quizObj?.type || "Checkpoint",
                        title: quizObj?.title || "Checkpoint Reels Kurikulum",
                        desc: quizObj?.desc || "",
                        submissions: []
                    };
                    pemList.unshift(targetPem);
                }
                if (!Array.isArray(targetPem.submissions)) targetPem.submissions = [];
                targetPem.submissions.unshift(submission);
                localStorage.setItem("hhi_pemahaman_db_v2", JSON.stringify(pemList));
            }
        } catch (e) { }

        // Catat ke progres & skor siswa pada kelas aktif di hhi_kurikulum_db_v4
        try {
            const raw = localStorage.getItem("hhi_kurikulum_db_v4");
            if (raw) {
                const db = JSON.parse(raw);
                if (Array.isArray(db.pemahaman)) {
                    const found = db.pemahaman.find((p) => p.id === quizId);
                    if (found) {
                        if (!found.submissions) found.submissions = [];
                        found.submissions.unshift(submission);
                    }
                }
                const targetClass = (db.classes || []).find((c) => c.id === courseData.classId || c.name === courseData.className);
                if (targetClass) {
                    if (!Array.isArray(targetClass.students)) targetClass.students = [];
                    let std = findStudentInClass(targetClass, studentInfo);
                    if (!std) {
                        std = {
                            name: studentInfo.name,
                            email: studentInfo.email,
                            progress: "0%",
                            status: "Aktif",
                            videoPresensiScore: 0,
                            quizScore: 0,
                            checkpointScore: 0,
                            tugasScore: 0,
                            avgScore: 0,
                            completedVideos: [],
                            completedEvaluations: []
                        };
                        targetClass.students.push(std);
                    }
                    if (!Array.isArray(std.completedEvaluations)) std.completedEvaluations = [];
                    std.completedEvaluations.unshift({
                        quizId: quizId,
                        title: quizObj?.title || "Checkpoint Reels",
                        type: quizObj?.type || "Checkpoint",
                        score: autoScore,
                        submittedAt: new Date().toISOString()
                    });
                    if (autoScore !== null) {
                        const isPG = quizObj && (quizObj.type === "Pilihan Ganda" || Array.isArray(quizObj.options));
                        if (isPG) std.quizScore = autoScore;
                        else std.checkpointScore = autoScore;
                    }
                    std.avgScore = Math.round((0.20 * (std.videoPresensiScore || 0)) + (0.25 * (std.quizScore || 0)) + (0.25 * (std.checkpointScore || 0)) + (0.30 * (std.tugasScore || 0)));
                }
                localStorage.setItem("hhi_kurikulum_db_v4", JSON.stringify(db));
            }
        } catch (e) { }
    }

    // ================= SISTEM PRESENSI OTOMATIS BERBASIS KETUNTASAN VIDEO (â‰¥95%) =================
    function showReelsToast(msg, icon = "âœ…") {
        const existing = document.querySelector(".reels-attendance-toast");
        if (existing) existing.remove();

        const toast = document.createElement("div");
        toast.className = "reels-attendance-toast";
        toast.innerHTML = `<span>${icon}</span> <span>${escapeHtml(msg)}</span>`;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transition = "opacity 0.4s";
            setTimeout(() => toast.remove(), 400);
        }, 3200);
    }

    function countClassTotalVideos(targetClass) {
        if (!targetClass) return (courseData.materi || []).length || 1;
        if (Array.isArray(targetClass.materi) && targetClass.materi.length > 0) {
            let count = 0;
            targetClass.materi.forEach((m) => {
                count += (Array.isArray(m.videos) && m.videos.length > 0) ? m.videos.length : 1;
            });
            return Math.max(1, count);
        }
        if (Array.isArray(targetClass.chapters) && targetClass.chapters.length > 0) {
            let count = 0;
            targetClass.chapters.forEach((ch) => {
                const vParts = (ch.parts || []).filter((p) => p.type === "video" || (p.videoUrl && p.type !== "quiz" && p.type !== "checkpoint"));
                count += vParts.length;
            });
            return Math.max(1, count);
        }
        return Math.max(1, (courseData.materi || []).length);
    }

    function checkVideoAlreadyCompleted(videoId, videoTitle) {
        try {
            const raw = localStorage.getItem("hhi_kurikulum_db_v4");
            if (!raw) return false;
            const db = JSON.parse(raw);
            if (!db.classes) return false;
            let targetClass = db.classes.find((c) => c.id === courseData.classId || c.name === courseData.className);
            if (!targetClass || !Array.isArray(targetClass.students)) return false;

            const student = findStudentInClass(targetClass, getActiveStudentInfo());
            if (!student || !Array.isArray(student.completedVideos)) return false;

            return student.completedVideos.some((v) =>
                typeof v === "string" ? (v === videoId || v === videoTitle) : (v.videoId === videoId || v.videoTitle === videoTitle)
            );
        } catch (e) {
            return false;
        }
    }

    function recordVideoAttendance(videoId, videoTitle, percentage) {
        try {
            const raw = localStorage.getItem("hhi_kurikulum_db_v4");
            if (!raw) return;
            const db = JSON.parse(raw);
            if (!db.classes) return;

            let targetClass = db.classes.find((c) => c.id === courseData.classId || c.name === courseData.className);
            if (!targetClass && db.classes.length > 0) targetClass = db.classes[0];
            if (!targetClass) return;
            if (!Array.isArray(targetClass.students)) targetClass.students = [];

            const activeInfo = getActiveStudentInfo();
            let student = findStudentInClass(targetClass, activeInfo);
            if (!student) {
                student = {
                    name: activeInfo.name,
                    email: activeInfo.email,
                    progress: "0%",
                    status: "Aktif",
                    videoPresensiScore: 0,
                    quizScore: 0,
                    checkpointScore: 0,
                    tugasScore: 0,
                    avgScore: 0,
                    completedVideos: []
                };
                targetClass.students.push(student);
            }

            if (!Array.isArray(student.completedVideos)) student.completedVideos = [];
            const alreadyDone = student.completedVideos.some((v) =>
                typeof v === "string" ? (v === videoId || v === videoTitle) : (v.videoId === videoId || v.videoTitle === videoTitle)
            );

            if (!alreadyDone) {
                student.completedVideos.push({
                    videoId: videoId,
                    videoTitle: videoTitle,
                    watchedAt: new Date().toISOString(),
                    watchPercent: percentage || 100
                });
            }

            // Hitung skor presensi video (Bobot 20%): (Video Tuntas / Total Video Kelas) * 100
            const totalMateriCount = countClassTotalVideos(targetClass);
            const compCount = student.completedVideos.length;
            const presensiScore = Math.min(100, Math.round((compCount / totalMateriCount) * 100));
            student.videoPresensiScore = presensiScore;
            student.progress = `${presensiScore}%`;

            // Hitung Ulang Nilai Akhir OBE 4-Instrumen: 20% Presensi & FC + 25% Kuis Bab + 25% Ujian Akhir + 30% Tugas Praktik
            const vScore = student.videoPresensiScore || 0;
            const qScore = student.quizScore || 0;
            const cpScore = student.checkpointScore || 0;
            const tScore = student.tugasScore || 0;
            const hasAny = student.completedVideos.length > 0 || student.quizScore !== undefined || student.checkpointScore !== undefined || student.tugasScore !== undefined;

            student.avgScore = hasAny ? Math.round(((0.20 * vScore) + (0.25 * qScore) + (0.25 * cpScore) + (0.30 * tScore)) * 10) / 10 : 0;

            if (student.avgScore >= 85) {
                student.predicate = "Grade A (Sangat Kompeten) ðŸŒŸ";
                student.gradeLetter = "A";
            } else if (student.avgScore >= 75) {
                student.predicate = "Grade B (Kompeten / Lulus) âœ…";
                student.gradeLetter = "B";
            } else {
                student.predicate = "Grade C (Wajib Remedial) âŒ";
                student.gradeLetter = "C";
            }

            localStorage.setItem("hhi_kurikulum_db_v4", JSON.stringify(db));
            showReelsToast("Presensi Video Tuntas (â‰¥80%)! Skor Presensi Diperbarui.", "ðŸŽ¬");
        } catch (e) {
            console.error("Gagal mencatat presensi video:", e);
        }
    }

    function addReelsStudentXP(points, reason) {
        try {
            const student = getActiveStudentInfo();
            const email = student.email || "peserta@hhiacademy.id";
            const xpKey = `hhi_student_xp_${email}`;
            const cur = Number(localStorage.getItem(xpKey) || 0) + points;
            localStorage.setItem(xpKey, cur);

            const logKey = `hhi_student_xp_logs_${email}`;
            const logs = JSON.parse(localStorage.getItem(logKey) || "[]");
            logs.unshift({ points, reason, time: new Date().toISOString() });
            localStorage.setItem(logKey, JSON.stringify(logs.slice(0, 50)));

            showReelsToast(`+${points} XP Didapatkan! (${reason})`, "â­");
        } catch (e) { }
    }

    // ================= 3. RENDER REELS SLIDES (VIDEO + INTERACTIVE CHECKPOINT) =================
    let feedItems = [];

    function renderCourseReelsFeed() {
        if (!reelsCourseFeed) return;
        reelsCourseFeed.innerHTML = "";

        if (!courseData.materi || courseData.materi.length === 0) {
            reelsCourseFeed.innerHTML = `
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; color:#94a3b8; text-align:center; padding:24px;">
                    <span style="font-size:48px; margin-bottom:8px;">ðŸ“­</span>
                    <h3 style="font-size:16px; font-weight:800; color:#ffffff; margin:0 0 6px 0;">Belum Ada Materi Reels</h3>
                    <p style="font-size:12px; margin:0 0 16px 0; max-width:280px; line-height:1.5;">Belum ada video microlearning yang diterbitkan untuk kelas ini.</p>
                    <button type="button" id="btnEmptyBackKurikulum" style="background:#2563eb; color:#fff; border:none; padding:10px 20px; border-radius:12px; font-weight:700; font-size:13px; cursor:pointer;">â—€ Kembali ke Kurikulum</button>
                </div>
            `;
            const btnEmptyBack = document.getElementById("btnEmptyBackKurikulum");
            if (btnEmptyBack) {
                btnEmptyBack.addEventListener("click", () => {
                    if (window.history.length > 1) window.history.back();
                    else window.location.href = "kurikulum.html";
                });
            }
            return;
        }

        // Siapkan alur pembelajaran berurutan: Multi-video per Bab -> Checkpoint (jika ada) -> Bab berikutnya
        feedItems = [];
        courseData.materi.forEach((m, mIdx) => {
            const subVideos = (m.videos && m.videos.length > 0) ? m.videos : [
                {
                    id: (m.id || "mat") + "_v1",
                    title: (m.videoTitle && !m.videoTitle.includes("tiktok_") && !m.videoTitle.includes("_nwm_")) ? m.videoTitle : `${m.title} (${m.part || 'Part 1'})`,
                    videoUrl: m.videoUrl,
                    part: m.part || "Part 1"
                }
            ];

            subVideos.forEach((sv, svIdx) => {
                const isLastSubVid = svIdx === subVideos.length - 1;
                let cleanSvTitle = sv.title || `${m.title} (${sv.part || ('Part ' + (svIdx + 1))})`;
                if (cleanSvTitle.includes("tiktok_") || cleanSvTitle.includes("_nwm_") || cleanSvTitle.endsWith(".mp4") || cleanSvTitle.endsWith(".webm")) {
                    cleanSvTitle = `${m.title} (${sv.part || ('Part ' + (svIdx + 1))})`;
                }

                feedItems.push({
                    type: "video",
                    babTitle: m.title,
                    babIdx: mIdx,
                    subVidIdx: svIdx,
                    totalSubVids: subVideos.length,
                    materi: {
                        id: sv.id || `${m.id}_v${svIdx}`,
                        title: cleanSvTitle,
                        videoUrl: sv.videoUrl,
                        part: sv.part || (subVideos.length > 1 ? `Part ${svIdx + 1}` : m.part),
                        desc: m.desc || "",
                        likes: m.likes || 12,
                        commentsCount: m.commentsCount || 4,
                        linkedQuizId: isLastSubVid ? m.linkedQuizId : null
                    },
                    materiIdx: mIdx,
                    hasCheckpoint: isLastSubVid && Boolean(m.linkedQuizId)
                });
            });

            if (m.linkedQuizId) {
                feedItems.push({
                    type: "checkpoint",
                    materi: m,
                    materiIdx: mIdx,
                    quizId: m.linkedQuizId,
                    quizTitle: m.linkedQuizTitle || "Checkpoint Pemahaman"
                });
            }
        });

        const totalItems = feedItems.length;

        feedItems.forEach((item, slideIdx) => {
            const slide = document.createElement("div");
            slide.setAttribute("data-slide-index", slideIdx);
            slide.setAttribute("data-index", slideIdx);

            const isLast = slideIdx === totalItems - 1;
            const isFirst = slideIdx === 0;

            if (item.type === "video") {
                slide.className = "reel-course-slide";
                const m = item.materi;
                const isDone = checkVideoAlreadyCompleted(m.id, m.title);

                // Tanda halus di bawah (TIDAK ADA TOMBOL NGAMBANG DI MUKA VIDEO)
                const swipeHintHtml = item.hasCheckpoint ? `
                    <div class="reel-swipe-hint-pill">
                        <span>ðŸ“ Scroll ke bawah untuk Checkpoint Soal Bab ini</span>
                    </div>
                ` : "";

                const presenceTagHtml = isDone ? `
                    <div class="video-presence-tag">ðŸŸ¢ Presensi Tuntas (â‰¥95%)</div>
                ` : "";

                slide.innerHTML = `
                    <!-- Video Player Vertikal -->
                    <video class="reel-course-video" src="${m.videoUrl}" playsinline loop ${globalIsMuted ? "muted" : ""}></video>

                    <!-- Bilah Scrubber Progres Video -->
                    <div class="reels-course-scrubber-track" title="Ketuk untuk memajukan durasi">
                        <div class="reels-course-scrubber-fill" style="width: 0%;"></div>
                    </div>

                    <!-- Vignette Shadow -->
                    <div class="reel-course-vignette"></div>

                    <!-- Overlay Kiri Bawah: Info Bab & Hint Scroll Checkpoint -->
                    <div class="course-info-overlay">
                        ${presenceTagHtml}
                        ${swipeHintHtml}
                        <div class="course-bab-title">${item.materiIdx + 1}. ${escapeHtml(item.babTitle || m.title)} ${m.part ? `<span style="font-size:10px; background:#1e3a8a; color:#93c5fd; padding:1px 6px; border-radius:4px; border:1px solid #3b82f6; vertical-align:middle; margin-left:4px;">${escapeHtml(m.part)}</span>` : ""}</div>
                        <div class="course-bab-desc">${escapeHtml(m.title !== (item.babTitle || "") ? m.title : (m.desc || "Video Modul Pembelajaran"))}</div>
                    </div>

                    <!-- Action Bar Kanan (Avatar, Like, Komentar, Playlist) -->
                    <div class="course-actions-bar">
                        <button class="course-action-btn btn-action-avatar" title="Pengajar">
                            <div class="course-action-circle" style="background:#2563eb;">ðŸ‘¤</div>
                        </button>
                        <button class="course-action-btn btn-course-like" data-idx="${item.materiIdx}" title="Suka">
                            <div class="course-action-circle">
                                <svg viewBox="0 0 24 24">
                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                                </svg>
                            </div>
                            <span class="course-action-label label-likes">${m.likes || 12}</span>
                        </button>
                        <button class="course-action-btn btn-course-comment" data-id="${m.id}" data-title="${escapeHtml(m.title)}" title="Diskusi Bab">
                            <div class="course-action-circle">ðŸ’¬</div>
                            <span class="course-action-label label-comments">${m.commentsCount || 4}</span>
                        </button>
                        <button class="course-action-btn btn-course-playlist" title="Playlist Bab">
                            <div class="course-action-circle">ðŸ“‘</div>
                            <span class="course-action-label">Bab</span>
                        </button>
                    </div>

                    <!-- Bilah Navigasi Stepper Bab Bawah -->
                    <div class="course-bottom-stepper">
                        <button class="btn-stepper-nav btn-step-prev" ${isFirst ? "disabled" : ""}>â—€ Video Sebelumnya</button>
                        <button class="btn-stepper-nav btn-step-next ${isLast ? "btn-stepper-finish" : ""}">
                            ${item.hasCheckpoint ? "Kerjakan Checkpoint ðŸ“ â–¶" : (isLast ? "Selesai Kelas ðŸŽ“" : (item.subVidIdx < item.totalSubVids - 1 ? "Video Selanjutnya â–¶" : "Bab Selanjutnya â–¶"))}
                        </button>
                    </div>
                `;

                // Listener Presensi Video Otomatis (â‰¥95%)
                const videoEl = slide.querySelector("video");
                if (videoEl) {
                    const fallbackCdn = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
                    videoEl.onerror = () => {
                        console.warn("[ReelsVideo] Gagal memuat video, beralih ke Cloudinary CDN...");
                        if (videoEl.src !== fallbackCdn) {
                            videoEl.src = fallbackCdn;
                            videoEl.load();
                            videoEl.play().catch(() => { });
                        }
                    };
                    let watchAwarded = isDone;
                    let maxWatchedTime = 0;

                    const scrubTrack = slide.querySelector(".reels-course-scrubber-track");
                    const scrubFill = slide.querySelector(".reels-course-scrubber-fill");

                    // Tap-to-pause pada video dengan animasi indikator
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
                            anim.textContent = "â–¶";
                        } else {
                            videoEl.pause();
                            anim.textContent = "â¸";
                        }
                        anim.classList.remove("fade-out");
                        void anim.offsetWidth;
                        anim.classList.add("fade-out");
                    });

                    // Scrubbing via klik pada bilah progres
                    if (scrubTrack) {
                        scrubTrack.addEventListener("click", (e) => {
                            e.stopPropagation();
                            const rect = scrubTrack.getBoundingClientRect();
                            const clickX = e.clientX - rect.left;
                            const frac = Math.max(0, Math.min(1, clickX / rect.width));
                            if (videoEl.duration) {
                                videoEl.currentTime = frac * videoEl.duration;
                            }
                        });
                    }

                    // Anti-Skip: Larang Scrubbing / Seek Maju pada pemutaran pertama (Rewind diizinkan)
                    videoEl.addEventListener("seeking", () => {
                        if (!isDone && videoEl.currentTime > maxWatchedTime + 1.5) {
                            videoEl.currentTime = maxWatchedTime;
                            showReelsToast("Anti-Skip Aktif: Tonton materi video secara berurutan tanpa melompat.", "âš ï¸");
                        }
                    });

                    videoEl.addEventListener("timeupdate", () => {
                        if (scrubFill && videoEl.duration) {
                            const pct = (videoEl.currentTime / videoEl.duration) * 100;
                            scrubFill.style.width = `${pct}%`;
                        }
                        if (videoEl.currentTime > maxWatchedTime) {
                            maxWatchedTime = videoEl.currentTime;
                        }
                        if (!watchAwarded && videoEl.duration > 0) {
                            const pct = (videoEl.currentTime / videoEl.duration) * 100;
                            // Ambang batas kehadiran video resmi: â‰¥ 80%
                            if (pct >= 80) {
                                watchAwarded = true;
                                recordVideoAttendance(m.id || ("vid_" + item.materiIdx), m.title || m.videoTitle, 100);
                                addReelsStudentXP(10, `Tuntas Video ${m.title || 'Microlearning'}`);
                                const overlay = slide.querySelector(".course-info-overlay");
                                if (overlay && !overlay.querySelector(".video-presence-tag")) {
                                    const tag = document.createElement("div");
                                    tag.className = "video-presence-tag";
                                    tag.textContent = "ðŸŸ¢ Presensi Tuntas (â‰¥80%) â€¢ +10 XP";
                                    overlay.prepend(tag);
                                }
                            }
                        }
                    });
                    videoEl.addEventListener("ended", () => {
                        if (!watchAwarded) {
                            watchAwarded = true;
                            recordVideoAttendance(m.id || ("vid_" + item.materiIdx), m.title || m.videoTitle, 100);
                            addReelsStudentXP(10, `Tuntas Video ${m.title || 'Microlearning'}`);
                            const overlay = slide.querySelector(".course-info-overlay");
                            if (overlay && !overlay.querySelector(".video-presence-tag")) {
                                const tag = document.createElement("div");
                                tag.className = "video-presence-tag";
                                tag.textContent = "ðŸŸ¢ Presensi Tuntas (â‰¥80%) â€¢ +10 XP";
                                overlay.prepend(tag);
                            }
                        }
                    });
                }

                // Event Like Button
                const btnLike = slide.querySelector(".btn-course-like");
                const labelLikes = slide.querySelector(".label-likes");
                btnLike.addEventListener("click", () => {
                    btnLike.classList.toggle("liked");
                    let count = parseInt(labelLikes.textContent, 10) || 0;
                    if (btnLike.classList.contains("liked")) count++;
                    else count = Math.max(0, count - 1);
                    labelLikes.textContent = count;
                    m.likes = count;
                });

                // Event Komentar
                const btnComment = slide.querySelector(".btn-course-comment");
                btnComment.addEventListener("click", () => openDiscussionSheet(m.id, m.title));

                // Event Playlist
                const btnPlaylist = slide.querySelector(".btn-course-playlist");
                btnPlaylist.addEventListener("click", openPlaylistSheet);

            } else {
                // ================= TAMPILAN SLIDE CHECKPOINT / KUIS PG INTERAKTIF =================
                slide.className = "reel-course-slide checkpoint-course-slide";
                const questions = getCheckpointQuestions(item.quizId);
                const q0 = questions[0] || { text: "Tuliskan rangkuman dan poin pemahaman kamu dari materi video tadi!" };
                const qText = q0.text || "Jawab evaluasi pemahaman bab berikut:";
                const isPG = Array.isArray(q0.options) && q0.options.length > 0;
                const radioName = `pg_opt_${slideIdx}_${item.quizId || 'q'}`;

                const inputAreaHtml = isPG
                    ? `<div class="checkpoint-pg-options" style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
                        ${q0.options.map((opt, oIdx) => `
                            <label style="display:flex; align-items:flex-start; gap:8px; padding:10px 12px; border-radius:10px; background:rgba(15,23,42,0.8); border:1px solid rgba(255,255,255,0.12); cursor:pointer; font-size:12px; color:#f8fafc;">
                                <input type="radio" name="${radioName}" value="${oIdx}" style="margin-top:2px; accent-color:#3b82f6;">
                                <span><b style="color:#60a5fa;">${String.fromCharCode(65 + oIdx)}.</b> ${escapeHtml(opt)}</span>
                            </label>
                        `).join("")}
                       </div>`
                    : `<textarea class="checkpoint-slide-textarea" rows="4" placeholder="Tuliskan jawaban kamu di sini secara jelas dan lengkap..."></textarea>`;

                slide.innerHTML = `
                    <div class="checkpoint-slide-card">
                        <div class="checkpoint-slide-header">
                            <span class="checkpoint-slide-badge">${isPG ? `ðŸ“ Kuis Pilihan Ganda Bab ${item.materiIdx + 1}` : `ðŸ“ Checkpoint Evaluasi Bab ${item.materiIdx + 1}`}</span>
                            <div class="checkpoint-slide-title">${escapeHtml(item.quizTitle)}</div>
                            <div class="checkpoint-slide-desc">${isPG ? "Pilih satu jawaban yang paling tepat untuk langsung memperoleh skor evaluasi." : "Jawab pertanyaan pemahaman berikut untuk direview dan dinilai oleh mentor."}</div>
                        </div>

                        <div class="checkpoint-q-box">
                            <div class="checkpoint-q-text">â“ ${escapeHtml(qText)}</div>
                            ${inputAreaHtml}
                        </div>

                        <div class="checkpoint-action-box">
                            <button class="checkpoint-slide-btn-submit" type="button">${isPG ? "Kirim Jawaban Kuis ðŸš€" : "Kumpulkan Jawaban Checkpoint ðŸš€"}</button>
                        </div>
                    </div>

                    <!-- Bilah Navigasi Stepper Checkpoint -->
                    <div class="course-bottom-stepper">
                        <button class="btn-stepper-nav btn-step-prev">â—€ Kembali ke Video</button>
                        <button class="btn-stepper-nav btn-step-next ${isLast ? "btn-stepper-finish" : ""}">
                            ${isLast ? "Selesai Kelas ðŸŽ“" : "Lanjut Bab Berikutnya â–¶"}
                        </button>
                    </div>
                `;

                const btnSubmit = slide.querySelector(".checkpoint-slide-btn-submit");
                const textarea = slide.querySelector(".checkpoint-slide-textarea");
                const card = slide.querySelector(".checkpoint-slide-card");

                btnSubmit.addEventListener("click", () => {
                    let ans = "";
                    let autoScore = null;
                    let resultSummary = "Jawabanmu sudah masuk ke sistem dan akan dinilai serta diberi masukan oleh mentor.";

                    const studentInfo = getActiveStudentInfo();
                    const attemptKey = `hhi_quiz_attempts_${studentInfo.email || 'st'}_${item.quizId}`;
                    let attempts = Number(localStorage.getItem(attemptKey) || 0) + 1;
                    localStorage.setItem(attemptKey, attempts);

                    if (isPG) {
                        const checked = slide.querySelector(`input[name="${radioName}"]:checked`);
                        if (!checked) {
                            showReelsToast("Pilih salah satu opsi jawaban terlebih dahulu!", "âš ï¸");
                            return;
                        }
                        const pickedIdx = parseInt(checked.value, 10);
                        const correctIdx = Number(q0.correctIndex || 0);
                        const isRight = pickedIdx === correctIdx;
                        autoScore = isRight ? 100 : 40;
                        ans = `Opsi ${String.fromCharCode(65 + pickedIdx)}: ${q0.options[pickedIdx] || ""}`;

                        if (autoScore >= 75) {
                            localStorage.setItem(`hhi_quiz_passed_${studentInfo.email || 'st'}_${item.quizId}`, "true");
                            addReelsStudentXP(30, `Lulus Kuis Bab ${item.materiIdx + 1}`);
                            resultSummary = `Selamat! Anda Lulus Kuis (Skor: ${autoScore}/100 â€¢ KKM 75). +30 XP ditambahkan!`;
                        } else {
                            if (attempts < 3) {
                                resultSummary = `Skor: ${autoScore}/100 (Belum mencapai KKM 75). Percobaan ke-${attempts} dari 3 kesempatan. Soal diacak pada remedial.`;
                            } else {
                                resultSummary = `Batas 2x remedial telah habis (Skor: ${autoScore}/100). Percobaan kuis terkunci. Silakan ajukan reset ke mentor.`;
                            }
                        }
                    } else {
                        ans = (textarea.value || "").trim();
                        if (!ans) {
                            showReelsToast("Harap tulis jawaban kamu terlebih dahulu!", "âš ï¸");
                            if (textarea) textarea.focus();
                            return;
                        }
                        autoScore = 85;
                        localStorage.setItem(`hhi_quiz_passed_${studentInfo.email || 'st'}_${item.quizId}`, "true");
                        addReelsStudentXP(30, `Kirim Checkpoint Bab ${item.materiIdx + 1}`);
                    }

                    saveStudentCheckpointAnswer(item.quizId, ans, autoScore);

                    let nextActionBtnHtml = "";
                    if (autoScore >= 75) {
                        nextActionBtnHtml = `
                            <button class="checkpoint-slide-btn-submit btn-go-next" type="button" style="background:#22c55e; color:#fff;">
                                ${isLast ? "Lihat Kelulusan Kelas ðŸŽ“" : "Lanjut ke Bab Berikutnya â–¶"}
                            </button>
                        `;
                    } else if (attempts < 3) {
                        nextActionBtnHtml = `
                            <button class="checkpoint-slide-btn-submit btn-retry-quiz" type="button" style="background:#3b82f6; color:#fff;">
                                Ulangi Kuis (Remedial ke-${attempts}) ðŸ”„
                            </button>
                        `;
                    } else {
                        nextActionBtnHtml = `
                            <button class="checkpoint-slide-btn-submit btn-request-reset" type="button" style="background:#f59e0b; color:#fff;">
                                Ajukan Reset Remedial ke Mentor ðŸ“©
                            </button>
                        `;
                    }

                    card.innerHTML = `
                        <div class="checkpoint-success-box">
                            <div style="font-size:36px; margin-bottom:4px;">${autoScore >= 75 ? "ðŸŽ‰" : "âš ï¸"}</div>
                            <h4>${autoScore >= 75 ? "Kuis Lulus KKM!" : "Nilai Belum Mencapai KKM"}</h4>
                            <p>${escapeHtml(resultSummary)}</p>
                            ${nextActionBtnHtml}
                        </div>
                    `;

                    const btnNext = card.querySelector(".btn-go-next");
                    if (btnNext) {
                        btnNext.addEventListener("click", () => {
                            if (isLast) {
                                modalCourseCompleted.classList.remove("hide");
                            } else {
                                scrollToSlide(slideIdx + 1);
                            }
                        });
                    }

                    const btnRetry = card.querySelector(".btn-retry-quiz");
                    if (btnRetry) {
                        btnRetry.addEventListener("click", () => {
                            // Acak urutan opsi untuk remedial anti-curang
                            if (Array.isArray(q0.options)) {
                                q0.options.sort(() => Math.random() - 0.5);
                            }
                            renderCourseReelsFeed();
                            scrollToSlide(slideIdx);
                        });
                    }

                    const btnReset = card.querySelector(".btn-request-reset");
                    if (btnReset) {
                        btnReset.addEventListener("click", () => {
                            btnReset.disabled = true;
                            btnReset.textContent = "âœ“ Permohonan Terkirim ke Mentor";
                            btnReset.style.background = "#64748b";
                            showReelsToast("Permohonan reset remedial berhasil dikirim ke Mentor Pengampu.", "ðŸ“©");
                        });
                    }
                });
            }

            // Event Stepper Prev & Next umum
            const btnPrev = slide.querySelector(".btn-step-prev");
            if (btnPrev) {
                btnPrev.addEventListener("click", () => {
                    if (slideIdx > 0) scrollToSlide(slideIdx - 1);
                });
            }

            const btnNext = slide.querySelector(".btn-step-next");
            if (btnNext) {
                btnNext.addEventListener("click", () => {
                    if (isLast) {
                        pauseAllVideos();
                        if (completedCourseMessage) {
                            completedCourseMessage.textContent = `Selamat! Kamu telah menyelesaikan seluruh modul pembelajaran di ${courseData.className}!`;
                        }
                        modalCourseCompleted.classList.remove("hide");
                    } else {
                        scrollToSlide(slideIdx + 1);
                    }
                });
            }

            reelsCourseFeed.appendChild(slide);
        });

        setupFeedObserver();
        scrollToSlide(currentSlideIndex, false);
    }

    // ================= 4. INTERSECTION OBSERVER & AUTO PLAY =================
    let feedObserver = null;

    function setupFeedObserver() {
        if (feedObserver) feedObserver.disconnect();

        feedObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const video = entry.target.querySelector("video");
                const idx = parseInt(entry.target.getAttribute("data-index"), 10);

                if (entry.isIntersecting) {
                    currentSlideIndex = idx;
                    updateHeaderProgress(idx);

                    if (video) {
                        video.muted = globalIsMuted;
                        video.play().catch(() => { });
                    }
                } else {
                    if (video) {
                        video.pause();
                        video.currentTime = 0;
                    }
                }
            });
        }, {
            threshold: 0.6
        });

        const slides = reelsCourseFeed.querySelectorAll(".reel-course-slide");
        slides.forEach((s) => feedObserver.observe(s));
    }

    function scrollToSlide(index, smooth = true) {
        const slides = reelsCourseFeed.querySelectorAll(".reel-course-slide");
        if (slides[index]) {
            slides[index].scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
            updateHeaderProgress(index);
        }
    }

    function pauseAllVideos() {
        const allVideos = reelsCourseFeed.querySelectorAll("video");
        allVideos.forEach((v) => v.pause());
    }

    function updateHeaderProgress(index) {
        const totalMateri = courseData.materi.length;
        const curItem = feedItems && feedItems[index] ? feedItems[index] : null;
        const curBab = curItem ? curItem.materiIdx + 1 : 1;
        const percent = Math.min(100, Math.round((curBab / totalMateri) * 100));

        if (topProgressBar) topProgressBar.style.width = `${percent}%`;
        if (courseHeaderBabCount) {
            if (curItem && curItem.type === "checkpoint") {
                courseHeaderBabCount.textContent = `ðŸ“ Checkpoint Bab ${curBab}`;
            } else {
                courseHeaderBabCount.textContent = `Bab ${curBab} dari ${totalMateri}`;
            }
        }
    }

    // ================= 5. TOGGLE SUARA / MUTE =================
    if (btnToggleCourseSound) {
        btnToggleCourseSound.addEventListener("click", () => {
            globalIsMuted = !globalIsMuted;
            if (courseSoundIcon) courseSoundIcon.textContent = globalIsMuted ? "ðŸ”‡" : "ðŸ”Š";

            const allVideos = reelsCourseFeed.querySelectorAll("video");
            allVideos.forEach((v) => {
                v.muted = globalIsMuted;
            });
        });
    }

    // ================= 6. BOTTOM SHEET PLAYLIST MATERI =================
    function openPlaylistSheet() {
        if (!playlistItemsList) return;
        playlistItemsList.innerHTML = "";

        feedItems.forEach((item, slideIdx) => {
            if (item.type !== "video") return;
            const m = item.materi;
            const card = document.createElement("div");
            card.className = `playlist-sheet-card ${slideIdx === currentSlideIndex ? "active-bab" : ""}`;
            card.innerHTML = `
                <div class="playlist-sheet-thumb">${slideIdx === currentSlideIndex ? "â–¶" : `${item.materiIdx + 1}.${item.subVidIdx + 1}`}</div>
                <div class="playlist-sheet-info">
                    <div class="playlist-sheet-title">${escapeHtml(item.babTitle)} ${m.part ? `(${escapeHtml(m.part)})` : ''}</div>
                    <div class="playlist-sheet-sub">${escapeHtml(m.title)}</div>
                </div>
                <div style="font-size:11px; color:#60a5fa; font-weight:700;">${slideIdx === currentSlideIndex ? "Sedang Diputar" : "Lompat â€º"}</div>
            `;

            card.addEventListener("click", () => {
                modalCoursePlaylist.classList.add("hide");
                scrollToSlide(slideIdx);
            });

            playlistItemsList.appendChild(card);
        });

        modalCoursePlaylist.classList.remove("hide");
    }

    if (btnOpenPlaylistSheet) btnOpenPlaylistSheet.addEventListener("click", openPlaylistSheet);
    if (btnClosePlaylistSheet) btnClosePlaylistSheet.addEventListener("click", () => modalCoursePlaylist.classList.add("hide"));

    // ================= 7. BOTTOM SHEET DISKUSI KELAS =================
    function openDiscussionSheet(materiId, title) {
        activeDiscussionMateriId = materiId;
        discussionBabTitle.textContent = `ðŸ’¬ Diskusi: ${title}`;
        renderCommentsList(materiId);
        modalCourseDiscussion.classList.remove("hide");
    }

    function renderCommentsList(materiId) {
        if (!courseCommentsContainer) return;
        courseCommentsContainer.innerHTML = "";

        const comments = discussionsDb[materiId] || [
            { user: "Hilal Hilmawan", text: "Penjelasan di video ini sangat jelas dan mudah dipahami!", time: "10m lalu" },
            { user: "Pengajar HHI", text: "Silakan tanyakan di sini jika ada bagian bab yang butuh pendalaman ya.", time: "1j lalu" }
        ];

        comments.forEach((c) => {
            const row = document.createElement("div");
            row.className = "discussion-row";
            row.innerHTML = `
                <div style="display:flex; justify-content:space-between;">
                    <span class="discussion-user">${escapeHtml(c.user)}</span>
                    <span style="font-size:10px; color:#64748b;">${c.time || ""}</span>
                </div>
                <div class="discussion-text">${escapeHtml(c.text)}</div>
            `;
            courseCommentsContainer.appendChild(row);
        });
    }

    if (btnSendDiscussion) {
        btnSendDiscussion.addEventListener("click", () => {
            const text = (inputDiscussionText.value || "").trim();
            if (!text || !activeDiscussionMateriId) return;

            if (!discussionsDb[activeDiscussionMateriId]) {
                discussionsDb[activeDiscussionMateriId] = [];
            }

            discussionsDb[activeDiscussionMateriId].push({
                user: `${getActiveStudentName()} (Siswa)`,
                text: text,
                time: "Baru saja"
            });

            saveDiscussions(discussionsDb);
            inputDiscussionText.value = "";
            renderCommentsList(activeDiscussionMateriId);
        });
    }

    if (btnCloseDiscussionSheet) btnCloseDiscussionSheet.addEventListener("click", () => modalCourseDiscussion.classList.add("hide"));

    // ================= 8. NAVIGASI KEMBALI KE KURIKULUM / PORTAL PESERTA =================
    function exitReelsScreen() {
        pauseAllVideos();
        const returnUrl = courseData.returnUrl || (document.referrer && document.referrer.includes("peserta.html") ? "Peserta/peserta.html" : "kurikulum.html");
        window.location.href = returnUrl;
    }

    if (btnBackToKurikulum) {
        btnBackToKurikulum.addEventListener("click", exitReelsScreen);
    }

    if (btnRepeatCourse) {
        btnRepeatCourse.addEventListener("click", () => {
            modalCourseCompleted.classList.add("hide");
            scrollToSlide(0);
        });
    }

    if (btnExitToDashboard) {
        btnExitToDashboard.addEventListener("click", exitReelsScreen);
    }

    // Utility escape HTML
    function escapeHtml(str) {
        if (!str) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Inisialisasi awal feed
    renderCourseReelsFeed();
});


