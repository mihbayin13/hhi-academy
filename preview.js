/**
 * PREVIEW VIDEO MICROLEARNING ENGINE - HILAL INSTITUTE
 * Halaman Mandiri Pemutar Video Reels Responsif Penuh (Bukan Pop-Up)
 */

(function () {
    "use strict";

    const VIDEOS_KEY = "hhi_videos_db_v3";
    const SHARED_KEY = "HHI_SHARED_VIDEOS";
    const BOOKMARKS_KEY = "hhi_reels_bookmarks";

    // Default Seed Reels Cloudinary jika penyimpanan kosong
    const defaultSeedReels = [
        {
            id: "vid_reels_1",
            title: "Tips Animasi Like & Komentar",
            description: "Eksplorasi ikon SVG modern, bottom sheet komentar, dan integrasi autoplay video di HTML.",
            mentor: "Hilal Institute",
            mentorHandle: "@mentor.hhi",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            likes: 856,
            audioTitle: "Audio Asli - Tips Animasi Like & Komentar",
            category: "Animasi & Interaktivitas",
            source: "Cloudinary CDN",
            comments: [
                { user: "Budi Santoso", text: "Alur UX-nya enak banget dipake.", time: "18.49" }
            ]
        },
        {
            id: "vid_reels_2",
            title: "Weruh beli kien lurd",
            description: "wkwjjwhshshhs #TugasPraktik #Advokasi",
            mentor: "Hilal Institute",
            mentorHandle: "@mentor.hhi",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
            likes: 856,
            audioTitle: "Audio Asli - Weruh beli kien lurd",
            category: "Microlearning",
            source: "Cloudinary CDN",
            comments: []
        },
        {
            id: "vid_reels_3",
            title: "Desain UI Mobile Reels",
            description: "Prinsip layout microlearning vertikal responsif pada perangkat smartphone.",
            mentor: "Ir. H Badra",
            mentorHandle: "@badra.dev",
            videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
            likes: 420,
            audioTitle: "Audio Asli - Desain UI Mobile Reels",
            category: "UI/UX Design",
            source: "Cloudinary CDN",
            comments: [
                { user: "Siti Aminah", text: "Sangat inspiratif untuk media ajar siswa.", time: "14.20" }
            ]
        }
    ];

    // State Player
    let currentReelIndex = 0;
    let isScrubbing = false;
    let playbackSpeeds = [1, 1.25, 1.5, 2, 0.75];
    let currentSpeedIndex = 0;
    let wheelDebounceTimer = null;
    let touchStartY = 0;

    // DOM Elements
    const previewVideoEl = document.getElementById("previewVideoEl");
    const videoContainer = document.getElementById("videoContainer");
    const centerPlayIcon = document.getElementById("centerPlayIcon");
    const centerPlayGlyph = document.getElementById("centerPlayGlyph");
    const feedIndexLabel = document.getElementById("feedIndexLabel");
    const seekRange = document.getElementById("seekRange");
    const bufferFill = document.getElementById("bufferFill");
    const playedFill = document.getElementById("playedFill");
    const ctrlPlayGlyph = document.getElementById("ctrlPlayGlyph");
    const currentTimeLabel = document.getElementById("currentTimeLabel");
    const totalTimeLabel = document.getElementById("totalTimeLabel");
    const btnSpeedCycle = document.getElementById("btnSpeedCycle");
    const btnMuteToggle = document.getElementById("btnMuteToggle");
    const ctrlVolGlyph = document.getElementById("ctrlVolGlyph");
    const volumeRange = document.getElementById("volumeRange");

    const mentorNameText = document.getElementById("mentorNameText");
    const mentorHandleText = document.getElementById("mentorHandleText");
    const mentorAvatarBox = document.getElementById("mentorAvatarBox");
    const btnFollowCreator = document.getElementById("btnFollowCreator");
    const videoTitleHeading = document.getElementById("videoTitleHeading");
    const videoDescParagraph = document.getElementById("videoDescParagraph");
    const audioTitleText = document.getElementById("audioTitleText");
    const likesCountLabel = document.getElementById("likesCountLabel");
    const btnLikeAction = document.getElementById("btnLikeAction");
    const commentsCountLabel = document.getElementById("commentsCountLabel");
    const btnBookmarkAction = document.getElementById("btnBookmarkAction");
    const bookmarkLabel = document.getElementById("bookmarkLabel");
    const commentsListContainer = document.getElementById("commentsListContainer");
    const inputCommentText = document.getElementById("inputCommentText");
    const previewToast = document.getElementById("previewToast");
    const toastMsg = document.getElementById("toastMsg");

    const navUserAvatar = document.getElementById("navUserAvatar");
    const navUserRole = document.getElementById("navUserRole");
    const relatedContentBox = document.getElementById("relatedContentBox");

    // ================= 1. DATABASE & STORAGE HELPERS =================
    function getVideosDB() {
        try {
            let raw = localStorage.getItem(VIDEOS_KEY) || localStorage.getItem(SHARED_KEY);
            if (!raw) {
                localStorage.setItem(VIDEOS_KEY, JSON.stringify(defaultSeedReels));
                return defaultSeedReels;
            }
            let reels = JSON.parse(raw);
            if (!Array.isArray(reels) || reels.length === 0) {
                localStorage.setItem(VIDEOS_KEY, JSON.stringify(defaultSeedReels));
                return defaultSeedReels;
            }
            let modified = false;
            defaultSeedReels.forEach(sr => {
                if (!reels.some(r => r.title === sr.title || r.videoUrl === sr.videoUrl)) {
                    reels.push(sr);
                    modified = true;
                }
            });
            if (modified) {
                localStorage.setItem(VIDEOS_KEY, JSON.stringify(reels));
            }
            return reels;
        } catch (e) {
            console.error("Gagal membaca database video:", e);
            return defaultSeedReels;
        }
    }

    function saveVideosDB(reels) {
        localStorage.setItem(VIDEOS_KEY, JSON.stringify(reels));
        localStorage.setItem(SHARED_KEY, JSON.stringify(reels));
    }

    function getBookmarks() {
        try {
            return JSON.parse(localStorage.getItem(BOOKMARKS_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    function saveBookmarks(bms) {
        localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bms));
    }

    function formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return "0:00";
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${String(s).padStart(2, "0")}`;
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

    // ================= 2. INISIALISASI USER INFO & NAVBAR =================
    function initUserNavbar() {
        let user = null;
        if (typeof AuthGuard !== "undefined" && typeof AuthGuard.getCurrentUser === "function") {
            user = AuthGuard.getCurrentUser();
        } else {
            try {
                user = JSON.parse(localStorage.getItem("hhi_auth_user"));
            } catch (e) {}
        }

        if (user && navUserRole) {
            const roleName = user.role === "super_admin" || user.role === "admin"
                ? "Super Admin"
                : user.role === "mentor"
                ? "Mentor Pengampu"
                : "Siswa Peserta";
            navUserRole.textContent = `${user.fullName || user.username || 'Pengguna'} (${roleName})`;
            if (navUserAvatar) {
                navUserAvatar.textContent = user.role === "mentor" ? "👨‍🏫" : user.role === "peserta" ? "👨‍🎓" : "👑";
            }
        }
    }

    // ================= 3. RENDER REEL AT INDEX =================
    function loadReelAtIndex(index, autoPlay = true) {
        const reels = getVideosDB();
        if (reels.length === 0) return;

        if (index < 0) index = reels.length - 1;
        if (index >= reels.length) index = 0;

        currentReelIndex = index;
        const vid = reels[currentReelIndex];

        // Update URL hash/query param tanpa reload
        const newUrl = new URL(window.location);
        newUrl.searchParams.set("id", vid.id);
        window.history.replaceState({}, "", newUrl);

        // Reset Timeline Scrubber
        if (seekRange) seekRange.value = 0;
        if (playedFill) playedFill.style.width = "0%";
        if (bufferFill) bufferFill.style.width = "0%";
        if (currentTimeLabel) currentTimeLabel.textContent = "0:00";
        if (totalTimeLabel) totalTimeLabel.textContent = "0:00";

        // Feed Badge
        if (feedIndexLabel) {
            feedIndexLabel.textContent = `Reels ${currentReelIndex + 1} / ${reels.length}`;
        }

        // Set Video Source
        if (previewVideoEl) {
            previewVideoEl.src = vid.videoUrl;
            previewVideoEl.load();
            if (autoPlay) {
                previewVideoEl.play().then(() => {
                    if (ctrlPlayGlyph) ctrlPlayGlyph.textContent = "⏸";
                }).catch(() => {
                    // Fallback autoplay jika terblokir kebijakan browser (autoplay muted)
                    previewVideoEl.muted = true;
                    if (ctrlVolGlyph) ctrlVolGlyph.textContent = "🔇";
                    previewVideoEl.play().catch(() => {});
                    if (ctrlPlayGlyph) ctrlPlayGlyph.textContent = "⏸";
                });
            }
        }

        // Update Metadata
        if (mentorNameText) mentorNameText.textContent = vid.mentor || "Hilal Institute";
        if (mentorHandleText) mentorHandleText.textContent = vid.mentorHandle || "@mentor.hhi";
        if (mentorAvatarBox) {
            mentorAvatarBox.textContent = (vid.mentor && vid.mentor.toLowerCase().includes("badra")) ? "👨‍💻" : "👑";
        }
        if (videoTitleHeading) videoTitleHeading.textContent = vid.title || "Video Microlearning";
        if (videoDescParagraph) videoDescParagraph.textContent = vid.description || "Microlearning vertikal format 9:16 resmi Hilal Institute.";
        if (audioTitleText) audioTitleText.textContent = vid.audioTitle || `Audio Asli - ${vid.title}`;

        // Update Likes
        if (likesCountLabel) likesCountLabel.textContent = vid.likes || 0;
        const likedVideos = JSON.parse(localStorage.getItem("hhi_reels_liked") || "[]");
        const isLiked = likedVideos.includes(vid.id);
        if (btnLikeAction) {
            btnLikeAction.classList.toggle("active", isLiked);
        }

        // Update Bookmarks
        const bookmarks = getBookmarks();
        const isBookmarked = bookmarks.includes(vid.id);
        if (btnBookmarkAction) {
            btnBookmarkAction.classList.toggle("active", isBookmarked);
            if (bookmarkLabel) bookmarkLabel.textContent = isBookmarked ? "Tersimpan" : "Simpan";
        }

        // Update Comments
        renderCommentsList(vid);

        // Update Related Content Tab
        renderRelatedContent(vid);
    }

    // ================= 4. RENDER KOMENTAR =================
    function renderCommentsList(vid) {
        if (!commentsListContainer) return;
        commentsListContainer.innerHTML = "";

        const comments = vid.comments || [];
        if (commentsCountLabel) commentsCountLabel.textContent = comments.length;

        if (comments.length === 0) {
            commentsListContainer.innerHTML = `
                <div style="text-align:center; padding:32px 16px; color:#71717a; font-size:12px;">
                    <div style="font-size:28px; margin-bottom:8px;">💬</div>
                    Belum ada komentar pemahaman. Jadilah yang pertama memberikan refleksi!
                </div>
            `;
            return;
        }

        comments.forEach(c => {
            const row = document.createElement("div");
            row.className = "comment-card-item";
            row.innerHTML = `
                <div class="comment-user-avatar">
                    ${c.user && c.user.toLowerCase().includes("siti") ? "👩‍🎓" : "👨‍🎓"}
                </div>
                <div class="comment-bubble">
                    <div class="comment-header-row">
                        <span class="comment-author-name">${escapeHtml(c.user || 'Pengguna')}</span>
                        <span class="comment-time-text">${escapeHtml(c.time || 'Baru saja')}</span>
                    </div>
                    <div class="comment-body-text">${escapeHtml(c.text)}</div>
                </div>
            `;
            commentsListContainer.appendChild(row);
        });

        commentsListContainer.scrollTop = commentsListContainer.scrollHeight;
    }

    // ================= 5. RENDER MATERI TERKAIT =================
    function renderRelatedContent(vid) {
        if (!relatedContentBox) return;
        relatedContentBox.innerHTML = `
            <div class="related-course-card">
                <div class="related-course-title">📚 Kurikulum & Silabus Terkait</div>
                <div class="related-course-desc">
                    Materi ini merupakan bagian kurikulum resmi <b>${escapeHtml(vid.category || 'Microlearning')}</b> di Hilal Academy. Tonton seluruh video untuk menyelesaikan checkpoint evaluasi.
                </div>
            </div>
            <div class="related-course-card">
                <div class="related-course-title">🎯 Capaian Pembelajaran (OBE)</div>
                <div class="related-course-desc">
                    Setelah menyimak video ini, peserta diharapkan memahami implementasi teknis dan standar estetika format 9:16 portrait.
                </div>
            </div>
        `;
    }

    // ================= 6. KONTROL VIDEO (PLAY, PAUSE, SEEK, SPEED, VOL) =================
    window.togglePlayPause = function () {
        if (!previewVideoEl) return;
        if (previewVideoEl.paused) {
            previewVideoEl.play();
            if (ctrlPlayGlyph) ctrlPlayGlyph.textContent = "⏸";
            showCenterPopIcon("▶");
        } else {
            previewVideoEl.pause();
            if (ctrlPlayGlyph) ctrlPlayGlyph.textContent = "▶";
            showCenterPopIcon("⏸");
        }
    };

    function showCenterPopIcon(symbol) {
        if (!centerPlayIcon || !centerPlayGlyph) return;
        centerPlayGlyph.textContent = symbol;
        centerPlayIcon.style.display = "flex";
        setTimeout(() => {
            centerPlayIcon.style.display = "none";
        }, 400);
    }

    window.nextReel = function () {
        loadReelAtIndex(currentReelIndex + 1, true);
    };

    window.prevReel = function () {
        loadReelAtIndex(currentReelIndex - 1, true);
    };

    window.cycleSpeed = function () {
        if (!previewVideoEl || !btnSpeedCycle) return;
        currentSpeedIndex = (currentSpeedIndex + 1) % playbackSpeeds.length;
        const spd = playbackSpeeds[currentSpeedIndex];
        previewVideoEl.playbackRate = spd;
        btnSpeedCycle.textContent = `${spd}x`;
    };

    window.toggleMute = function () {
        if (!previewVideoEl) return;
        previewVideoEl.muted = !previewVideoEl.muted;
        if (ctrlVolGlyph) ctrlVolGlyph.textContent = previewVideoEl.muted ? "🔇" : "🔊";
        if (volumeRange) volumeRange.value = previewVideoEl.muted ? 0 : previewVideoEl.volume;
    };

    window.toggleFullscreen = function () {
        const target = videoContainer || previewVideoEl;
        if (!target) return;
        if (!document.fullscreenElement) {
            if (target.requestFullscreen) target.requestFullscreen();
            else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
        } else {
            if (document.exitFullscreen) document.exitFullscreen();
        }
    };

    // ================= 7. INTERAKSI ENGAGEMENT (LIKE, COMMENT, BOOKMARK, SHARE) =================
    window.toggleLikeCurrentVideo = async function () {
        const reels = getVideosDB();
        const vid = reels[currentReelIndex];
        if (!vid) return;

        let likedVideos = JSON.parse(localStorage.getItem("hhi_reels_liked") || "[]");
        const idx = likedVideos.indexOf(vid.id);

        if (idx >= 0) {
            likedVideos.splice(idx, 1);
            vid.likes = Math.max(0, (vid.likes || 1) - 1);
            if (btnLikeAction) btnLikeAction.classList.remove("active");
        } else {
            likedVideos.push(vid.id);
            vid.likes = (vid.likes || 0) + 1;
            if (btnLikeAction) btnLikeAction.classList.add("active");
        }

        localStorage.setItem("hhi_reels_liked", JSON.stringify(likedVideos));
        if (likesCountLabel) likesCountLabel.textContent = vid.likes;
        saveVideosDB(reels);

        // Sinkronisasi Supabase Realtime
        if (typeof CloudService !== "undefined" && typeof CloudService.updateLikesInSupabase === "function") {
            CloudService.updateLikesInSupabase(vid.id, vid.likes).catch(() => {});
        }
    };

    window.toggleBookmarkCurrentVideo = function () {
        const reels = getVideosDB();
        const vid = reels[currentReelIndex];
        if (!vid) return;

        let bookmarks = getBookmarks();
        const idx = bookmarks.indexOf(vid.id);

        if (idx >= 0) {
            bookmarks.splice(idx, 1);
            if (btnBookmarkAction) btnBookmarkAction.classList.remove("active");
            if (bookmarkLabel) bookmarkLabel.textContent = "Simpan";
            showToast("Video dihapus dari bookmark");
        } else {
            bookmarks.push(vid.id);
            if (btnBookmarkAction) btnBookmarkAction.classList.add("active");
            if (bookmarkLabel) bookmarkLabel.textContent = "Tersimpan";
            showToast("Video berhasil disimpan ke bookmark!");
        }

        saveBookmarks(bookmarks);
    };

    window.toggleFollowCreator = function () {
        if (!btnFollowCreator) return;
        const isFollowing = btnFollowCreator.classList.contains("following");
        if (isFollowing) {
            btnFollowCreator.classList.remove("following");
            btnFollowCreator.textContent = "Ikuti";
        } else {
            btnFollowCreator.classList.add("following");
            btnFollowCreator.textContent = "Mengikuti";
            showToast("Berhasil mengikuti kreator");
        }
    };

    window.handleCommentKeyDown = function (e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            window.submitNewComment();
        }
    };

    window.submitNewComment = async function () {
        if (!inputCommentText) return;
        const text = inputCommentText.value.trim();
        if (!text) return;

        const reels = getVideosDB();
        const vid = reels[currentReelIndex];
        if (!vid) return;

        let userName = "Pengguna Hilal";
        if (typeof AuthGuard !== "undefined" && typeof AuthGuard.getCurrentUser === "function") {
            const u = AuthGuard.getCurrentUser();
            if (u && (u.fullName || u.username)) userName = u.fullName || u.username;
        }

        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, "0")}.${String(now.getMinutes()).padStart(2, "0")}`;

        if (!vid.comments) vid.comments = [];
        const newC = { user: userName, text: text, time: timeStr };
        vid.comments.push(newC);

        saveVideosDB(reels);
        renderCommentsList(vid);
        inputCommentText.value = "";

        // Sinkronisasi Supabase Realtime
        if (typeof CloudService !== "undefined" && typeof CloudService.addCommentToSupabase === "function") {
            CloudService.addCommentToSupabase(vid.id, userName, text).catch(() => {});
        }

        showToast("Komentar berhasil dikirim!");
    };

    window.copyCurrentVideoShareLink = function () {
        const reels = getVideosDB();
        const vid = reels[currentReelIndex];
        const shareUrl = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(vid ? vid.id : '')}`;

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareUrl).then(() => {
                showToast("Tautan video berhasil disalin!");
            }).catch(() => {
                fallbackCopy(shareUrl);
            });
        } else {
            fallbackCopy(shareUrl);
        }
    };

    function fallbackCopy(text) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast("Tautan video berhasil disalin!");
    }

    function showToast(msg) {
        if (!previewToast || !toastMsg) return;
        toastMsg.textContent = msg;
        previewToast.style.display = "flex";
        setTimeout(() => {
            previewToast.style.display = "none";
        }, 2600);
    }

    // ================= 8. TAB NAVIGATION (KOMENTAR VS MATERI) =================
    window.switchTab = function (tab) {
        const tabBtnComments = document.getElementById("tabBtnComments");
        const tabBtnRelated = document.getElementById("tabBtnRelated");
        const paneComments = document.getElementById("paneComments");
        const paneRelated = document.getElementById("paneRelated");

        if (tab === "comments") {
            if (tabBtnComments) tabBtnComments.classList.add("active");
            if (tabBtnRelated) tabBtnRelated.classList.remove("active");
            if (paneComments) paneComments.style.display = "flex";
            if (paneRelated) paneRelated.style.display = "none";
        } else {
            if (tabBtnComments) tabBtnComments.classList.remove("active");
            if (tabBtnRelated) tabBtnRelated.classList.add("active");
            if (paneComments) paneComments.style.display = "none";
            if (paneRelated) paneRelated.style.display = "flex";
        }
    };

    // ================= 9. NAVIGASI KEMBALI KE ASAL PENGGUNA =================
    window.goBackToOrigin = function () {
        const storedReturn = localStorage.getItem("hhi_preview_return_url");
        if (storedReturn) {
            localStorage.removeItem("hhi_preview_return_url");
            window.location.href = storedReturn;
            return;
        }

        if (document.referrer && (document.referrer.includes("admin.html") || document.referrer.includes("mentor.html") || document.referrer.includes("peserta.html"))) {
            window.location.href = document.referrer;
            return;
        }

        let user = null;
        if (typeof AuthGuard !== "undefined" && typeof AuthGuard.getCurrentUser === "function") {
            user = AuthGuard.getCurrentUser();
        } else {
            try {
                user = JSON.parse(localStorage.getItem("hhi_auth_user"));
            } catch (e) {}
        }

        if (user) {
            if (user.role === "super_admin" || user.role === "admin") {
                window.location.href = "Admin/admin.html";
                return;
            } else if (user.role === "mentor") {
                window.location.href = "Mentor/mentor.html";
                return;
            } else if (user.role === "peserta") {
                window.location.href = "Peserta/peserta.html";
                return;
            }
        }

        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = "Admin/admin.html";
        }
    };

    // ================= 10. EVENT LISTENERS =================
    function setupEventListeners() {
        if (!previewVideoEl) return;

        // Metadata Loaded
        previewVideoEl.addEventListener("loadedmetadata", () => {
            const dur = previewVideoEl.duration || 0;
            if (totalTimeLabel) totalTimeLabel.textContent = formatTime(dur);
            if (seekRange) {
                seekRange.max = dur;
                seekRange.value = 0;
            }
            if (playedFill) playedFill.style.width = "0%";
            if (bufferFill) bufferFill.style.width = "0%";
        });

        // Time Update
        previewVideoEl.addEventListener("timeupdate", () => {
            if (isScrubbing) return;
            const cur = previewVideoEl.currentTime || 0;
            const dur = previewVideoEl.duration || 1;
            const pct = (cur / dur) * 100;

            if (currentTimeLabel) currentTimeLabel.textContent = formatTime(cur);
            if (playedFill) playedFill.style.width = `${pct}%`;
            if (seekRange) seekRange.value = cur;
        });

        // Buffer Loading Progress
        previewVideoEl.addEventListener("progress", () => {
            if (previewVideoEl.buffered.length > 0 && previewVideoEl.duration > 0) {
                const bufferedEnd = previewVideoEl.buffered.end(previewVideoEl.buffered.length - 1);
                const pct = (bufferedEnd / previewVideoEl.duration) * 100;
                if (bufferFill) bufferFill.style.width = `${pct}%`;
            }
        });

        // Loop / Ended
        previewVideoEl.addEventListener("ended", () => {
            previewVideoEl.currentTime = 0;
            previewVideoEl.play().catch(() => {});
        });

        // Seeker Scrubber
        if (seekRange) {
            seekRange.addEventListener("input", () => {
                isScrubbing = true;
                const seekVal = parseFloat(seekRange.value);
                const dur = previewVideoEl.duration || 1;
                if (currentTimeLabel) currentTimeLabel.textContent = formatTime(seekVal);
                if (playedFill) playedFill.style.width = `${(seekVal / dur) * 100}%`;
                previewVideoEl.currentTime = seekVal;
            });

            seekRange.addEventListener("change", () => {
                isScrubbing = false;
                previewVideoEl.currentTime = parseFloat(seekRange.value);
            });
        }

        // Volume Range
        if (volumeRange) {
            volumeRange.addEventListener("input", (e) => {
                const vol = parseFloat(e.target.value);
                previewVideoEl.volume = vol;
                previewVideoEl.muted = (vol === 0);
                if (ctrlVolGlyph) ctrlVolGlyph.textContent = (vol === 0) ? "🔇" : "🔊";
            });
        }

        // Keyboard Navigation Shortcuts
        window.addEventListener("keydown", (e) => {
            if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA")) {
                return;
            }

            switch (e.code) {
                case "Space":
                case "KeyK":
                    e.preventDefault();
                    window.togglePlayPause();
                    break;
                case "ArrowUp":
                    e.preventDefault();
                    window.prevReel();
                    break;
                case "ArrowDown":
                    e.preventDefault();
                    window.nextReel();
                    break;
                case "ArrowLeft":
                    e.preventDefault();
                    previewVideoEl.currentTime = Math.max(0, previewVideoEl.currentTime - 5);
                    break;
                case "ArrowRight":
                    e.preventDefault();
                    previewVideoEl.currentTime = Math.min(previewVideoEl.duration || 0, previewVideoEl.currentTime + 5);
                    break;
                case "KeyM":
                    e.preventDefault();
                    window.toggleMute();
                    break;
                case "KeyF":
                    e.preventDefault();
                    window.toggleFullscreen();
                    break;
                case "Escape":
                    window.goBackToOrigin();
                    break;
            }
        });

        // Mouse Wheel Scroll (Ganti Reels Seperti TikTok / Instagram Reels)
        window.addEventListener("wheel", (e) => {
            if (document.activeElement && document.activeElement.tagName === "TEXTAREA") return;
            if (e.target.closest(".comments-scroll-list") || e.target.closest(".related-content-box")) return;

            e.preventDefault();
            if (wheelDebounceTimer) return;

            wheelDebounceTimer = setTimeout(() => {
                wheelDebounceTimer = null;
            }, 550);

            if (e.deltaY > 25) {
                window.nextReel();
            } else if (e.deltaY < -25) {
                window.prevReel();
            }
        }, { passive: false });

        // Touch Gestures untuk Layar Sentuh / HP Mobile
        window.addEventListener("touchstart", (e) => {
            if (e.touches.length === 1) {
                touchStartY = e.touches[0].clientY;
            }
        }, { passive: true });

        window.addEventListener("touchend", (e) => {
            if (e.changedTouches.length === 1) {
                const diffY = touchStartY - e.changedTouches[0].clientY;
                if (Math.abs(diffY) > 50) {
                    if (diffY > 0) window.nextReel();
                    else window.prevReel();
                }
            }
        }, { passive: true });
    }

    // ================= 11. BOOTSTRAP INITIALIZATION =================
    document.addEventListener("DOMContentLoaded", () => {
        initUserNavbar();

        // Cek Parameter URL '?id=...' & '?classId=...'
        const urlParams = new URLSearchParams(window.location.search);
        const vidIdParam = urlParams.get("id");
        const titleParam = urlParams.get("title");
        const classIdParam = urlParams.get("classId");
        let reels = getVideosDB();

        // Jika ada filter classId, prioritas muat seluruh video dari kelas tersebut
        if (classIdParam) {
            try {
                const kurikulumDB = JSON.parse(localStorage.getItem("hhi_kurikulum_db_v2") || "null");
                const cls = (kurikulumDB?.classes || []).find(c => c.id === classIdParam);
                if (cls && cls.chapters) {
                    const classReels = [];
                    cls.chapters.forEach((ch, chIdx) => {
                        (ch.parts || []).forEach((p, pIdx) => {
                            if (p.type === "video" || p.videoUrl) {
                                classReels.push({
                                    id: p.id || `vid_cls_${chIdx}_${pIdx}`,
                                    title: p.title || `Part ${pIdx + 1}`,
                                    description: p.desc || cls.desc || "Materi pembelajaran microlearning kurikulum.",
                                    mentor: cls.mentor || "Hilal Institute",
                                    mentorHandle: "@" + (cls.mentor || "mentor.hhi").toLowerCase().replace(/[^a-z0-9]/g, ""),
                                    videoUrl: p.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                                    likes: p.likes || 24,
                                    audioTitle: "Audio Asli - " + (p.title || "Microlearning"),
                                    category: cls.name || "Microlearning",
                                    source: "Cloudinary CDN",
                                    comments: p.comments || []
                                });
                            }
                        });
                    });
                    if (classReels.length > 0) {
                        reels = classReels;
                    }
                }
            } catch (e) {}
        }

        let startIndex = 0;
        if (vidIdParam) {
            const foundIdx = reels.findIndex(v => v.id === vidIdParam);
            if (foundIdx >= 0) startIndex = foundIdx;
        } else if (titleParam) {
            const foundIdx = reels.findIndex(v => v.title && v.title.toLowerCase().includes(titleParam.toLowerCase()));
            if (foundIdx >= 0) startIndex = foundIdx;
        }

        setupEventListeners();
        loadReelAtIndex(startIndex, true);
    });

})();
