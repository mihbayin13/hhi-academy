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
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                linkedQuizId: "flash_1",
                linkedQuizTitle: "Flash Card: Istilah Hukum & Konstitusi",
                likes: 35,
                commentsCount: 5
            }
        ]
    };

    function loadActiveCourse() {
        try {
            const raw = localStorage.getItem(STORAGE_COURSE_KEY);
            if (!raw) return DEFAULT_COURSE;
            const parsed = JSON.parse(raw);
            if (!parsed.materi || parsed.materi.length === 0) return DEFAULT_COURSE;
            return parsed;
        } catch (e) {
            return DEFAULT_COURSE;
        }
    }

    const courseData = loadActiveCourse();
    let currentSlideIndex = courseData.startIndex || 0;
    let globalIsMuted = true;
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

    // Helper Database Pemahaman untuk Checkpoint Slide
    function getCheckpointQuestions(quizId) {
        try {
            const raw = localStorage.getItem("hhi_kurikulum_db_v4");
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed.pemahaman) {
                    const found = parsed.pemahaman.find((p) => p.id === quizId);
                    if (found) {
                        if (found.questions && found.questions.length > 0) return found.questions;
                        if (found.cards && found.cards.length > 0) return found.cards.map((c) => ({ text: c.front, guide: c.back }));
                    }
                }
            }
        } catch (e) {}
        return [
            { text: "Tuliskan 2 poin inti penting yang kamu pahami dari video modul di atas!", guide: "Jawaban mencakup pemahaman konsep dasar." }
        ];
    }

    function getActiveStudentName() {
        try {
            const rawAuth = localStorage.getItem("hhi_auth_user");
            if (rawAuth) {
                const u = JSON.parse(rawAuth);
                if (u && u.full_name) return u.full_name;
            }
            const rawProf = localStorage.getItem("hhi_student_profile");
            if (rawProf) {
                const p = JSON.parse(rawProf);
                if (p && p.name) return p.name;
            }
        } catch (e) {}
        return "Hilal Hilmawan";
    }

    function saveStudentCheckpointAnswer(quizId, answerText) {
        try {
            const raw = localStorage.getItem("hhi_kurikulum_db_v4");
            if (!raw) return;
            const db = JSON.parse(raw);
            if (!db.pemahaman) return;
            const found = db.pemahaman.find((p) => p.id === quizId);
            if (found) {
                if (!found.submissions) found.submissions = [];
                const now = new Date();
                const timeStr = `Hari ini ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
                found.submissions.unshift({
                    studentName: getActiveStudentName(),
                    time: timeStr,
                    answer: answerText,
                    score: null,
                    comment: "Jawaban baru masuk via Reels. Menunggu penilaian mentor...",
                    status: "ontime"
                });
                localStorage.setItem("hhi_kurikulum_db_v4", JSON.stringify(db));
            }
        } catch (e) {}
    }

    // ================= SISTEM PRESENSI OTOMATIS BERBASIS KETUNTASAN VIDEO (≥95%) =================
    function showReelsToast(msg, icon = "✅") {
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

    function checkVideoAlreadyCompleted(videoId, videoTitle) {
        try {
            const raw = localStorage.getItem("hhi_kurikulum_db_v4");
            if (!raw) return false;
            const db = JSON.parse(raw);
            if (!db.classes) return false;
            let targetClass = db.classes.find((c) => c.id === courseData.classId || c.name === courseData.className);
            if (!targetClass && db.classes.length > 0) targetClass = db.classes[0];
            if (!targetClass || !targetClass.students) return false;

            const activeName = getActiveStudentName();
            const student = targetClass.students.find((s) => s.name === activeName) || targetClass.students[0];
            if (!student || !student.completedVideos) return false;

            return student.completedVideos.some((v) => v.videoId === videoId || v.videoTitle === videoTitle);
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
            if (!targetClass || !targetClass.students) return;

            const activeName = getActiveStudentName();
            let student = targetClass.students.find((s) => s.name === activeName);
            if (!student) {
                student = {
                    name: activeName,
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

            if (!student.completedVideos) student.completedVideos = [];
            const alreadyDone = student.completedVideos.some((v) => v.videoId === videoId || v.videoTitle === videoTitle);

            if (!alreadyDone) {
                student.completedVideos.push({
                    videoId: videoId,
                    videoTitle: videoTitle,
                    watchedAt: new Date().toISOString(),
                    watchPercent: percentage || 100
                });
            }

            // Hitung skor presensi video (Bobot 20%): (Video Tuntas / Total Materi Kelas) * 100
            const totalMateriCount = Math.max(1, (targetClass.materi || []).length || (courseData.materi || []).length);
            const compCount = student.completedVideos.length;
            const presensiScore = Math.min(100, Math.round((compCount / totalMateriCount) * 100));
            student.videoPresensiScore = presensiScore;
            student.progress = `${presensiScore}%`;

            // Hitung Ulang Nilai Akhir 4 Pilar: 20% Presensi + 25% Kuis + 25% CP + 30% Tugas
            const vScore = student.videoPresensiScore || 0;
            const qScore = student.quizScore || 0;
            const cpScore = student.checkpointScore || 0;
            const tScore = student.tugasScore || 0;
            const hasAny = student.completedVideos.length > 0 || student.quizScore !== undefined || student.checkpointScore !== undefined || student.tugasScore !== undefined;

            student.avgScore = hasAny ? Math.round((0.20 * vScore) + (0.25 * qScore) + (0.25 * cpScore) + (0.30 * tScore)) : 0;

            if (student.avgScore >= 90) student.predicate = "Sangat Baik 🌟";
            else if (student.avgScore >= 75) student.predicate = "Kompeten ✅";
            else if (student.avgScore >= 60) student.predicate = "Bimbingan ⚠️";
            else student.predicate = "Remedial ❌";

            localStorage.setItem("hhi_kurikulum_db_v4", JSON.stringify(db));
            showReelsToast("Presensi Video Tuntas (≥95%)! Skor Presensi Diperbarui.", "🎬");
        } catch (e) {
            console.error("Gagal mencatat presensi video:", e);
        }
    }

    // ================= 3. RENDER REELS SLIDES (VIDEO + INTERACTIVE CHECKPOINT) =================
    let feedItems = [];

    function renderCourseReelsFeed() {
        if (!reelsCourseFeed) return;
        reelsCourseFeed.innerHTML = "";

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
                        <span>📝 Scroll ke bawah untuk Checkpoint Soal Bab ini</span>
                    </div>
                ` : "";

                const presenceTagHtml = isDone ? `
                    <div class="video-presence-tag">🟢 Presensi Tuntas (≥95%)</div>
                ` : "";

                slide.innerHTML = `
                    <!-- Video Player Vertikal -->
                    <video class="reel-course-video" src="${m.videoUrl}" playsinline loop ${globalIsMuted ? "muted" : ""}></video>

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
                            <div class="course-action-circle" style="background:#2563eb;">👤</div>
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
                            <div class="course-action-circle">💬</div>
                            <span class="course-action-label label-comments">${m.commentsCount || 4}</span>
                        </button>
                        <button class="course-action-btn btn-course-playlist" title="Playlist Bab">
                            <div class="course-action-circle">📑</div>
                            <span class="course-action-label">Bab</span>
                        </button>
                    </div>

                    <!-- Bilah Navigasi Stepper Bab Bawah -->
                    <div class="course-bottom-stepper">
                        <button class="btn-stepper-nav btn-step-prev" ${isFirst ? "disabled" : ""}>◀ Video Sebelumnya</button>
                        <button class="btn-stepper-nav btn-step-next ${isLast ? "btn-stepper-finish" : ""}">
                            ${item.hasCheckpoint ? "Kerjakan Checkpoint 📝 ▶" : (isLast ? "Selesai Kelas 🎓" : (item.subVidIdx < item.totalSubVids - 1 ? "Video Selanjutnya ▶" : "Bab Selanjutnya ▶"))}
                        </button>
                    </div>
                `;

                // Listener Presensi Video Otomatis (≥95%)
                const videoEl = slide.querySelector("video");
                if (videoEl) {
                    const fallbackCdn = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
                    videoEl.onerror = () => {
                        console.warn("[ReelsVideo] Gagal memuat video, beralih ke Cloudinary CDN...");
                        if (videoEl.src !== fallbackCdn) {
                            videoEl.src = fallbackCdn;
                            videoEl.load();
                            videoEl.play().catch(() => {});
                        }
                    };
                    let watchAwarded = isDone;
                    videoEl.addEventListener("timeupdate", () => {
                        if (!watchAwarded && videoEl.duration > 0) {
                            const pct = (videoEl.currentTime / videoEl.duration) * 100;
                            if (pct >= 95) {
                                watchAwarded = true;
                                recordVideoAttendance(m.id || ("vid_" + item.materiIdx), m.title || m.videoTitle, 100);
                                const overlay = slide.querySelector(".course-info-overlay");
                                if (overlay && !overlay.querySelector(".video-presence-tag")) {
                                    const tag = document.createElement("div");
                                    tag.className = "video-presence-tag";
                                    tag.textContent = "🟢 Presensi Tuntas (≥95%)";
                                    overlay.prepend(tag);
                                }
                            }
                        }
                    });
                    videoEl.addEventListener("ended", () => {
                        if (!watchAwarded) {
                            watchAwarded = true;
                            recordVideoAttendance(m.id || ("vid_" + item.materiIdx), m.title || m.videoTitle, 100);
                            const overlay = slide.querySelector(".course-info-overlay");
                            if (overlay && !overlay.querySelector(".video-presence-tag")) {
                                const tag = document.createElement("div");
                                tag.className = "video-presence-tag";
                                tag.textContent = "🟢 Presensi Tuntas (≥95%)";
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
                // ================= TAMPILAN SLIDE CHECKPOINT INTERAKTIF =================
                slide.className = "reel-course-slide checkpoint-course-slide";
                const questions = getCheckpointQuestions(item.quizId);
                const qText = questions[0] ? questions[0].text : "Tuliskan rangkuman dan poin pemahaman kamu dari materi video tadi!";

                slide.innerHTML = `
                    <div class="checkpoint-slide-card">
                        <div class="checkpoint-slide-header">
                            <span class="checkpoint-slide-badge">📝 Checkpoint Evaluasi Bab ${item.materiIdx + 1}</span>
                            <div class="checkpoint-slide-title">${escapeHtml(item.quizTitle)}</div>
                            <div class="checkpoint-slide-desc">Jawab pertanyaan pemahaman berikut untuk direview dan dinilai oleh mentor di tab Checkpoint.</div>
                        </div>

                        <div class="checkpoint-q-box">
                            <div class="checkpoint-q-text">❓ ${escapeHtml(qText)}</div>
                            <textarea class="checkpoint-slide-textarea" rows="4" placeholder="Tuliskan jawaban kamu di sini secara jelas dan lengkap..."></textarea>
                        </div>

                        <div class="checkpoint-action-box">
                            <button class="checkpoint-slide-btn-submit" type="button">Kumpulkan Jawaban Checkpoint 🚀</button>
                        </div>
                    </div>

                    <!-- Bilah Navigasi Stepper Checkpoint -->
                    <div class="course-bottom-stepper">
                        <button class="btn-stepper-nav btn-step-prev">◀ Kembali ke Video</button>
                        <button class="btn-stepper-nav btn-step-next ${isLast ? "btn-stepper-finish" : ""}">
                            ${isLast ? "Selesai Kelas 🎓" : "Lanjut Bab Berikutnya ▶"}
                        </button>
                    </div>
                `;

                const btnSubmit = slide.querySelector(".checkpoint-slide-btn-submit");
                const textarea = slide.querySelector(".checkpoint-slide-textarea");
                const card = slide.querySelector(".checkpoint-slide-card");

                btnSubmit.addEventListener("click", () => {
                    const ans = (textarea.value || "").trim();
                    if (!ans) {
                        showReelsToast("Harap tulis jawaban kamu terlebih dahulu!", "⚠️");
                        if (textarea) textarea.focus();
                        return;
                    }

                    saveStudentCheckpointAnswer(item.quizId, ans);

                    // Ganti form dengan kartu sukses konfirmasi
                    card.innerHTML = `
                        <div class="checkpoint-success-box">
                            <div style="font-size:36px; margin-bottom:4px;">🎉</div>
                            <h4>Jawaban Checkpoint Terkirim!</h4>
                            <p>Jawabanmu sudah masuk ke sistem dan akan dinilai serta diberi masukan oleh mentor di tab Checkpoint.</p>
                            <button class="checkpoint-slide-btn-submit btn-go-next" type="button" style="background:#22c55e; color:#fff;">
                                ${isLast ? "Lihat Kelulusan Kelas 🎓" : "Lanjut ke Bab Berikutnya ▶"}
                            </button>
                        </div>
                    `;

                    card.querySelector(".btn-go-next").addEventListener("click", () => {
                        if (isLast) {
                            modalCourseCompleted.classList.remove("hide");
                        } else {
                            scrollToSlide(slideIdx + 1);
                        }
                    });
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
                        video.play().catch(() => {});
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
                courseHeaderBabCount.textContent = `📝 Checkpoint Bab ${curBab}`;
            } else {
                courseHeaderBabCount.textContent = `Bab ${curBab} dari ${totalMateri}`;
            }
        }
    }

    // ================= 5. TOGGLE SUARA / MUTE =================
    if (btnToggleCourseSound) {
        btnToggleCourseSound.addEventListener("click", () => {
            globalIsMuted = !globalIsMuted;
            if (courseSoundIcon) courseSoundIcon.textContent = globalIsMuted ? "🔇" : "🔊";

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
                <div class="playlist-sheet-thumb">${slideIdx === currentSlideIndex ? "▶" : `${item.materiIdx + 1}.${item.subVidIdx + 1}`}</div>
                <div class="playlist-sheet-info">
                    <div class="playlist-sheet-title">${escapeHtml(item.babTitle)} ${m.part ? `(${escapeHtml(m.part)})` : ''}</div>
                    <div class="playlist-sheet-sub">${escapeHtml(m.title)}</div>
                </div>
                <div style="font-size:11px; color:#60a5fa; font-weight:700;">${slideIdx === currentSlideIndex ? "Sedang Diputar" : "Lompat ›"}</div>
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
        discussionBabTitle.textContent = `💬 Diskusi: ${title}`;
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

