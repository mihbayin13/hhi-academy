document.addEventListener("DOMContentLoaded", async () => {
    // ================= 1. STATE & STORAGE =================
    const STORAGE_KEY = "video_explorer_mvp_v4";
    const SAMPLE_FALLBACK_VIDEO = "https://www.w3schools.com/html/mov_bbb.mp4";

    let globalIsMuted = true; // Default mute untuk kepatuhan browser autoplay policy
    let feedObserver = null;
    let selectedVideoFile = null;
    let tempUploadVideoSrc = "";
    let activeObjectUrls = [];

    // Helper IndexedDB untuk menyimpan file video asli lokal secara permanen (offline fallback)
    const VideoDB = {
        dbName: "HHI_Reels_Video_DB",
        storeName: "video_blobs",

        open() {
            return new Promise((resolve, reject) => {
                const req = indexedDB.open(this.dbName, 1);
                req.onupgradeneeded = (e) => {
                    const db = e.target.result;
                    if (!db.objectStoreNames.contains(this.storeName)) {
                        db.createObjectStore(this.storeName);
                    }
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        },

        async saveBlob(id, blob) {
            try {
                const db = await this.open();
                return new Promise((resolve, reject) => {
                    const tx = db.transaction(this.storeName, "readwrite");
                    const store = tx.objectStore(this.storeName);
                    store.put(blob, id);
                    tx.oncomplete = () => resolve(true);
                    tx.onerror = () => reject(tx.error);
                });
            } catch (e) {
                console.warn("IndexedDB saveBlob fallback:", e);
                return false;
            }
        },

        async getBlob(id) {
            try {
                const db = await this.open();
                return new Promise((resolve) => {
                    const tx = db.transaction(this.storeName, "readonly");
                    const store = tx.objectStore(this.storeName);
                    const req = store.get(id);
                    req.onsuccess = () => resolve(req.result);
                    req.onerror = () => resolve(null);
                });
            } catch (e) {
                return null;
            }
        },

        async deleteBlob(id) {
            try {
                const db = await this.open();
                return new Promise((resolve) => {
                    const tx = db.transaction(this.storeName, "readwrite");
                    tx.objectStore(this.storeName).delete(id);
                    tx.oncomplete = () => resolve(true);
                });
            } catch (e) {
                return false;
            }
        }
    };

    const DEFAULT_VIDEOS = [
        {
            id: "vid_1",
            title: "Desain UI Mobile Reels",
            description: "Belajar merapikan tampilan video reels fullscreen tanpa menutupi video + scroll ganti video otomatis.",
            videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
            likes: 1240,
            isLiked: false,
            comments: [
                { user: "Rian Pratama", text: "Sekarang tampilannya bersih banget!", time: "2 jam lalu" },
                { user: "Siti Rahma", text: "Scroll langsung otomatis ganti video mantap 👍", time: "5 jam lalu" }
            ],
            createdAt: "8 Nov 2026"
        },
        {
            id: "vid_2",
            title: "Tips Animasi Like & Komentar",
            description: "Eksplorasi ikon SVG modern, bottom sheet komentar, dan integrasi autoplay video di HTML.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            likes: 856,
            isLiked: false,
            comments: [
                { user: "Budi Santoso", text: "Alur UX-nya enak banget dipake.", time: "1 hari lalu" }
            ],
            createdAt: "8 Nov 2026"
        }
    ];

    const DEFAULT_NOTIFS = [
        { id: "n1", type: "suka", text: "<b>Rian Pratama</b> menyukai video Anda", time: "10 menit lalu" },
        { id: "n2", type: "komentar", text: "<b>Siti Rahma</b> mengomentari: <i>'Scroll langsung otomatis ganti video'</i>", time: "1 jam lalu" },
        { id: "n3", type: "suka", text: "<b>Budi Santoso</b> menyukai video Anda", time: "3 jam lalu" }
    ];

    // Ambil data video (Prioritas: Supabase Cloud Database -> Fallback: LocalStorage)
    async function loadVideos() {
        if (typeof CloudService !== "undefined" && CloudService.isSupabaseReady()) {
            const cloudVideos = await CloudService.fetchVideosFromSupabase();
            if (cloudVideos && cloudVideos.length > 0) {
                saveVideosLocally(cloudVideos);
                return cloudVideos;
            }
        }
        return getLocalVideos();
    }

    function getLocalVideos() {
        // ZERO_STATE: Jangan seed data dummy jika mode live aktif
        if (window.IS_ZERO_STATE === true) return [];
        try {
            const data = localStorage.getItem(STORAGE_KEY + "_videos");
            if (!data) {
                localStorage.setItem(STORAGE_KEY + "_videos", JSON.stringify(DEFAULT_VIDEOS));
                return DEFAULT_VIDEOS;
            }
            return JSON.parse(data);
        } catch (e) {
            return DEFAULT_VIDEOS;
        }
    }

    function saveVideosLocally(videos) {
        localStorage.setItem(STORAGE_KEY + "_videos", JSON.stringify(videos));
    }

    function getNotifs() {
        // ZERO_STATE: Jangan seed notif dummy jika mode live aktif
        if (window.IS_ZERO_STATE === true) return [];
        try {
            const data = localStorage.getItem(STORAGE_KEY + "_notifs");
            if (!data) {
                localStorage.setItem(STORAGE_KEY + "_notifs", JSON.stringify(DEFAULT_NOTIFS));
                return DEFAULT_NOTIFS;
            }
            return JSON.parse(data);
        } catch (e) {
            return DEFAULT_NOTIFS;
        }
    }

    function addNotification(type, text) {
        const notifs = getNotifs();
        notifs.unshift({
            id: "n_" + Date.now(),
            type: type,
            text: text,
            time: "Baru saja"
        });
        localStorage.setItem(STORAGE_KEY + "_notifs", JSON.stringify(notifs));
        updateNotifBadge();
    }

    function updateNotifBadge() {
        const dot = document.getElementById("notifBadge");
        if (dot) dot.classList.add("active");
        const drawerBadge = document.getElementById("drawerNotifBadge");
        if (drawerBadge) drawerBadge.classList.remove("hide");
    }

    function escapeHtml(text) {
        if (!text) return "";
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function formatBytes(bytes) {
        if (!bytes || bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
    }

    // ================= 2. SVG ICONS =================
    const icons = {
        heart: (isLiked) => `
            <svg viewBox="0 0 24 24" fill="${isLiked ? "#ff2d55" : "none"}" stroke="${isLiked ? "#ff2d55" : "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
        `,
        comment: `
            <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
            </svg>
        `,
        soundOn: `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
        `,
        soundOff: `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <line x1="23" y1="9" x2="17" y2="15"></line>
                <line x1="17" y1="9" x2="23" y2="15"></line>
            </svg>
        `,
        share: `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                <polyline points="16 6 12 2 8 6"></polyline>
                <line x1="12" y1="2" x2="12" y2="15"></line>
            </svg>
        `,
        play: `
            <svg viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
        `
    };

    // ================= 3. ELEMEN LAYAR & NAVIGASI =================
    const screens = {
        beranda: document.getElementById("beranda"),
        kelola: document.getElementById("kelola"),
        upload: document.getElementById("upload"),
        preview: document.getElementById("preview"),
        notifikasi: document.getElementById("notifikasi"),
        pengguna: document.getElementById("pengguna")
    };

    const sidebarDrawer = document.getElementById("sidebarDrawer");
    const drawerKomentar = document.getElementById("drawerKomentar");
    const modalEditVideo = document.getElementById("modalEditVideo");
    const modalHapusVideo = document.getElementById("modalHapusVideo");
    const modalCloudConfig = document.getElementById("modalCloudConfig");

    let currentActiveVideoIdForComments = null;

    // Manajemen Single Active Audio & Video (Mencegah Double Audio)
    function setActiveFeedVideo(targetVideo) {
        if (!videoFeed) return;
        const allVideos = videoFeed.querySelectorAll("video");
        allVideos.forEach((v) => {
            if (v !== targetVideo) {
                v.pause();
                v.muted = true;
            }
        });
        if (targetVideo) {
            targetVideo.muted = false;
            targetVideo.play().catch(() => {
                targetVideo.muted = true;
                targetVideo.play().catch(() => {});
            });
        }
    }

    function bukaLayar(namaLayar) {
        if (namaLayar !== "beranda") {
            setActiveFeedVideo(null);
        }

        const previewPlayer = document.getElementById("previewPlayer");
        if (namaLayar !== "preview" && previewPlayer) {
            previewPlayer.pause();
        }

        Object.values(screens).forEach((s) => {
            if (s) s.classList.add("hide");
        });

        if (sidebarDrawer) sidebarDrawer.classList.add("hide");
        if (drawerKomentar) drawerKomentar.classList.add("hide");
        if (modalEditVideo) modalEditVideo.classList.add("hide");
        if (modalHapusVideo) modalHapusVideo.classList.add("hide");
        if (modalCloudConfig) modalCloudConfig.classList.add("hide");

        const modalDetailPenggunaPopup = document.getElementById("modalDetailPenggunaPopup");
        if (modalDetailPenggunaPopup) modalDetailPenggunaPopup.classList.add("hide");

        document.querySelectorAll(".drawer-link").forEach((link) => {
            if (link.getAttribute("data-target") === namaLayar) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });

        if (screens[namaLayar]) {
            screens[namaLayar].classList.remove("hide");
        }

        if (namaLayar === "beranda") {
            renderBerandaFeed();
        } else if (namaLayar === "kelola") {
            renderKelolaList();
        } else if (namaLayar === "pengguna") {
            renderMasterUsersList();
        } else if (namaLayar === "notifikasi") {
            renderNotifikasiList("semua");
            const dot = document.getElementById("notifBadge");
            if (dot) dot.classList.remove("active");
            const drawerBadge = document.getElementById("drawerNotifBadge");
            if (drawerBadge) drawerBadge.classList.add("hide");
        }
    }

    // ================= 4. FEED BERANDA (REELS) =================
    const videoFeed = document.getElementById("videoFeed");

    async function renderBerandaFeed() {
        const videos = await loadVideos();
        if (!videoFeed) return;
        videoFeed.innerHTML = "";

        if (videos.length === 0) {
            videoFeed.innerHTML = `
                <div class="video-item" style="color:#a1a1aa; flex-direction:column; gap:8px;">
                    <span style="font-size:36px;">📭</span>
                    <b>Belum Ada Video</b>
                    <p style="font-size:12px;">Klik tombol '+' di bawah untuk mengunggah video.</p>
                </div>
            `;
            return;
        }

        for (const vid of videos) {
            const item = document.createElement("div");
            item.className = "video-item";
            item.setAttribute("data-id", vid.id);

            const isLikedClass = vid.isLiked ? "liked" : "";

            let videoSourceUrl = vid.videoUrl;
            if (vid.id.startsWith("vid_local_")) {
                const storedBlob = await VideoDB.getBlob(vid.id);
                if (storedBlob) {
                    videoSourceUrl = URL.createObjectURL(storedBlob);
                    activeObjectUrls.push(videoSourceUrl);
                }
            }

            item.innerHTML = `
                <!-- Video Fullscreen Portrait -->
                <video src="${videoSourceUrl}" loop playsinline preload="auto"></video>
                
                <!-- Indikator Tap Play / Pause -->
                <div class="play-pause-badge">
                    ${icons.play}
                </div>

                <!-- Sidebar Aksi Kanan -->
                <div class="video-actions-sidebar">
                    <div class="sidebar-avatar-wrapper">
                        <div class="sidebar-avatar">👤</div>
                        <div class="sidebar-avatar-badge">+</div>
                    </div>
                    
                    <button class="sidebar-action-btn btn-like ${isLikedClass}" data-id="${vid.id}" type="button" title="Suka">
                        <div class="sidebar-icon-circle">
                            ${icons.heart(vid.isLiked)}
                        </div>
                        <span class="sidebar-count">${vid.likes}</span>
                    </button>

                    <button class="sidebar-action-btn btn-comment" data-id="${vid.id}" type="button" title="Komentar">
                        <div class="sidebar-icon-circle">
                            ${icons.comment}
                        </div>
                        <span class="sidebar-count">${vid.comments.length}</span>
                    </button>

                    <button class="sidebar-action-btn btn-share" data-id="${vid.id}" type="button" title="Bagikan">
                        <div class="sidebar-icon-circle">
                            ${icons.share}
                        </div>
                        <span class="sidebar-count">Bagi</span>
                    </button>
                </div>

                <!-- Overlay Info Video di Kiri Bawah (Soft Gradient Vignette) -->
                <div class="video-info-overlay">
                    <div class="video-overlay-user">
                        <span>@kreator.reels</span>
                        <span class="verified-badge">✓</span>
                    </div>
                    <div class="video-overlay-title">${escapeHtml(vid.title)}</div>
                    <div class="video-overlay-desc">${escapeHtml(vid.description)}</div>
                    <div class="video-overlay-audio">
                        <span>🎵</span>
                        <span>Audio Asli - ${escapeHtml(vid.title)}</span>
                    </div>
                </div>

                <!-- Progress Track Tipis Bawah -->
                <div class="video-progress-track">
                    <div class="video-progress-fill"></div>
                </div>
            `;

            videoFeed.appendChild(item);
        }

        setupFeedInteractions();
        setupAutoplayIntersectionObserver();
    }

    function setupFeedInteractions() {
        const videoItems = videoFeed.querySelectorAll(".video-item");

        videoItems.forEach((item) => {
            const video = item.querySelector("video");
            const playBadge = item.querySelector(".play-pause-badge");
            const progressFill = item.querySelector(".video-progress-fill");

            if (video && progressFill) {
                video.addEventListener("timeupdate", () => {
                    if (video.duration) {
                        const percent = (video.currentTime / video.duration) * 100;
                        progressFill.style.width = `${percent}%`;
                    }
                });

                video.addEventListener("error", () => {
                    console.warn("Video playback error, fallback to sample.");
                    video.src = SAMPLE_FALLBACK_VIDEO;
                    video.play().catch(() => {});
                });
            }

            if (video && playBadge) {
                video.addEventListener("click", () => {
                    if (video.paused) {
                        setActiveFeedVideo(video);
                        playBadge.classList.remove("show");
                    } else {
                        video.pause();
                        playBadge.classList.add("show");
                    }
                });
            }

            const likeBtn = item.querySelector(".btn-like");
            if (likeBtn) {
                likeBtn.addEventListener("click", async (e) => {
                    e.stopPropagation();
                    const vidId = likeBtn.getAttribute("data-id");
                    const videos = getLocalVideos();
                    const target = videos.find((v) => v.id === vidId);

                    if (target) {
                        target.isLiked = !target.isLiked;
                        target.likes += target.isLiked ? 1 : -1;
                        saveVideosLocally(videos);

                        // Sinkronkan ke Supabase jika aktif
                        if (typeof CloudService !== "undefined") {
                            CloudService.updateLikesInSupabase(vidId, target.likes);
                        }

                        likeBtn.classList.toggle("liked", target.isLiked);
                        const circle = likeBtn.querySelector(".sidebar-icon-circle");
                        const count = likeBtn.querySelector(".sidebar-count");
                        if (circle) circle.innerHTML = icons.heart(target.isLiked);
                        if (count) count.textContent = target.likes;

                        if (target.isLiked) {
                            addNotification("suka", `Seseorang menyukai video <b>${escapeHtml(target.title)}</b>`);
                        }
                    }
                });
            }

            const commentBtn = item.querySelector(".btn-comment");
            if (commentBtn) {
                commentBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const vidId = commentBtn.getAttribute("data-id");
                    bukaDrawerKomentar(vidId);
                });
            }

            const shareBtn = item.querySelector(".btn-share");
            if (shareBtn) {
                shareBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    alert("Tautan video berhasil disalin!");
                });
            }
        });
    }

    function setupAutoplayIntersectionObserver() {
        if (feedObserver) {
            feedObserver.disconnect();
        }

        const options = {
            root: videoFeed,
            threshold: 0.65
        };

        feedObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const video = entry.target.querySelector("video");
                const playBadge = entry.target.querySelector(".play-pause-badge");
                if (!video) return;

                if (entry.isIntersecting) {
                    setActiveFeedVideo(video);
                    if (playBadge) playBadge.classList.remove("show");
                    const currentVidId = entry.target.getAttribute("data-id");
                    updateWebDetailsPanel(currentVidId);
                } else {
                    video.pause();
                    video.muted = true;
                    video.currentTime = 0;
                    if (playBadge) playBadge.classList.remove("show");
                }
            });
        }, options);

        const videoItems = videoFeed.querySelectorAll(".video-item");
        videoItems.forEach((item) => feedObserver.observe(item));
    }

    // ================= 4B. TIKTOK WEB DESKTOP PANEL & NAVIGASI ARROWS =================
    let currentActiveFeedVidId = null;

    function updateWebDetailsPanel(vidId) {
        if (!vidId) return;
        currentActiveFeedVidId = vidId;
        const videos = getLocalVideos();
        const target = videos.find((v) => v.id === vidId);
        if (!target) return;

        const titleEl = document.getElementById("webPanelVideoTitle");
        const descEl = document.getElementById("webPanelVideoDesc");
        const likesEl = document.getElementById("webPanelLikesCount");
        const commentsEl = document.getElementById("webPanelCommentsCount");
        const heartIcon = document.getElementById("webActionHeartIcon");
        const audioName = document.getElementById("webPanelAudioName");
        const commentsList = document.getElementById("webPanelCommentsList");

        if (titleEl) titleEl.textContent = target.title;
        if (descEl) descEl.textContent = target.description || "Microlearning interaktif Hilal Hilmawan Institute.";
        if (likesEl) likesEl.textContent = target.likes || 0;
        if (commentsEl) commentsEl.textContent = (target.comments || []).length;
        if (heartIcon) heartIcon.textContent = target.isLiked ? "❤️" : "🤍";
        if (audioName) audioName.textContent = `Audio Asli - ${target.title}`;

        if (commentsList) {
            commentsList.innerHTML = "";
            const comments = target.comments || [];
            if (comments.length === 0) {
                commentsList.innerHTML = `
                    <div style="text-align:center; padding:30px 10px; color:#64748b;">
                        <div style="font-size:24px; margin-bottom:6px;">💬</div>
                        <div style="font-weight:700;">Belum ada komentar</div>
                        <div style="font-size:11px;">Jadilah yang pertama menyampaikan pemikiranmu!</div>
                    </div>
                `;
            } else {
                comments.forEach((c) => {
                    const item = document.createElement("div");
                    item.className = "web-comment-item";
                    item.innerHTML = `
                        <div style="width:34px; height:34px; border-radius:50%; background:#27272a; display:flex; align-items:center; justify-content:center; font-size:16px;">👤</div>
                        <div style="flex:1;">
                            <div class="web-comment-user">${escapeHtml(c.user || 'Mahasiswa')}</div>
                            <div class="web-comment-text">${escapeHtml(c.text)}</div>
                            <div class="web-comment-time">${c.time || 'Baru saja'}</div>
                        </div>
                    `;
                    commentsList.appendChild(item);
                });
            }
        }
    }

    const btnNextVideoFeed = document.getElementById("btnNextVideoFeed");
    const btnPrevVideoFeed = document.getElementById("btnPrevVideoFeed");
    if (btnNextVideoFeed && videoFeed) {
        btnNextVideoFeed.addEventListener("click", () => {
            videoFeed.scrollBy({ top: videoFeed.clientHeight || 600, behavior: "smooth" });
        });
    }
    if (btnPrevVideoFeed && videoFeed) {
        btnPrevVideoFeed.addEventListener("click", () => {
            videoFeed.scrollBy({ top: -(videoFeed.clientHeight || 600), behavior: "smooth" });
        });
    }

    const btnWebLikeVideo = document.getElementById("btnWebLikeVideo");
    if (btnWebLikeVideo) {
        btnWebLikeVideo.addEventListener("click", () => {
            if (!currentActiveFeedVidId) return;
            const videos = getLocalVideos();
            const target = videos.find((v) => v.id === currentActiveFeedVidId);
            if (target) {
                target.isLiked = !target.isLiked;
                target.likes = target.isLiked ? target.likes + 1 : Math.max(0, target.likes - 1);
                saveLocalVideos(videos);
                updateWebDetailsPanel(currentActiveFeedVidId);

                const activeItem = videoFeed.querySelector(`.video-item[data-id="${currentActiveFeedVidId}"]`);
                if (activeItem) {
                    const likeBtn = activeItem.querySelector(".btn-like");
                    if (likeBtn) {
                        const circle = likeBtn.querySelector(".sidebar-icon-circle");
                        const count = likeBtn.querySelector(".sidebar-count");
                        if (circle) circle.innerHTML = icons.heart(target.isLiked);
                        if (count) count.textContent = target.likes;
                    }
                }
            }
        });
    }

    const btnWebSendComment = document.getElementById("btnWebSendComment");
    const inputWebCommentBaru = document.getElementById("inputWebCommentBaru");
    function submitWebComment() {
        if (!inputWebCommentBaru || !currentActiveFeedVidId) return;
        const text = inputWebCommentBaru.value.trim();
        if (!text) return;

        const videos = getLocalVideos();
        const target = videos.find((v) => v.id === currentActiveFeedVidId);
        if (target) {
            if (!target.comments) target.comments = [];
            target.comments.push({
                id: "c_" + Date.now(),
                user: "Mentor / Mahasiswa",
                text: text,
                time: "Baru saja"
            });
            saveLocalVideos(videos);
            inputWebCommentBaru.value = "";
            updateWebDetailsPanel(currentActiveFeedVidId);
        }
    }
    if (btnWebSendComment) btnWebSendComment.addEventListener("click", submitWebComment);
    if (inputWebCommentBaru) {
        inputWebCommentBaru.addEventListener("keydown", (e) => {
            if (e.key === "Enter") submitWebComment();
        });
    }

    const btnWebCopyLink = document.getElementById("btnWebCopyLink");
    if (btnWebCopyLink) {
        btnWebCopyLink.addEventListener("click", () => {
            navigator.clipboard.writeText(window.location.href).then(() => {
                btnWebCopyLink.textContent = "Tersalin! ✓";
                setTimeout(() => { btnWebCopyLink.textContent = "Salin Tautan 🔗"; }, 2000);
            });
        });
    }

    const webFeedSearchInput = document.getElementById("webFeedSearchInput");
    if (webFeedSearchInput && videoFeed) {
        webFeedSearchInput.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase().trim();
            const items = videoFeed.querySelectorAll(".video-item");
            items.forEach((it) => {
                const titleEl = it.querySelector(".video-overlay-title");
                const descEl = it.querySelector(".video-overlay-desc");
                const titleText = (titleEl ? titleEl.textContent : "").toLowerCase();
                const descText = (descEl ? descEl.textContent : "").toLowerCase();
                if (!query || titleText.includes(query) || descText.includes(query)) {
                    it.style.display = "flex";
                } else {
                    it.style.display = "none";
                }
            });
        });
    }

    // ================= 5. DRAWER KOMENTAR =================
    const komentarTitle = document.getElementById("komentarTitle");
    const komentarListContainer = document.getElementById("komentarListContainer");
    const inputKomentarBaru = document.getElementById("inputKomentarBaru");
    const btnKirimKomentar = document.getElementById("btnKirimKomentar");
    const btnCloseKomentar = document.getElementById("btnCloseKomentar");
    const backdropKomentar = document.getElementById("backdropKomentar");

    function bukaDrawerKomentar(vidId) {
        currentActiveVideoIdForComments = vidId;
        const videos = getLocalVideos();
        const target = videos.find((v) => v.id === vidId);
        if (!target) return;

        renderKomentarList(target);
        drawerKomentar.classList.remove("hide");
        if (inputKomentarBaru) inputKomentarBaru.focus();
    }

    function renderKomentarList(targetVid) {
        if (!komentarTitle || !komentarListContainer) return;
        komentarTitle.textContent = `Komentar (${targetVid.comments.length})`;
        komentarListContainer.innerHTML = "";

        if (targetVid.comments.length === 0) {
            komentarListContainer.innerHTML = `
                <div style="text-align:center; color:#94a3b8; padding:24px 0; font-size:12px;">
                    Belum ada komentar. Jadilah yang pertama berkomentar!
                </div>
            `;
            return;
        }

        targetVid.comments.forEach((c) => {
            const row = document.createElement("div");
            row.className = "comment-row";
            row.innerHTML = `
                <div class="comment-avatar">👤</div>
                <div class="comment-bubble">
                    <div class="comment-author">${escapeHtml(c.user)} <span style="font-weight:normal; font-size:10px; color:#94a3b8; margin-left:4px;">${c.time || "Baru saja"}</span></div>
                    <div class="comment-message">${escapeHtml(c.text)}</div>
                </div>
            `;
            komentarListContainer.appendChild(row);
        });

        komentarListContainer.scrollTop = komentarListContainer.scrollHeight;
    }

    async function kirimKomentar() {
        if (!inputKomentarBaru || !currentActiveVideoIdForComments) return;
        const pesan = inputKomentarBaru.value.trim();
        if (!pesan) return;

        const videos = getLocalVideos();
        const target = videos.find((v) => v.id === currentActiveVideoIdForComments);
        if (target) {
            target.comments.push({
                user: "Anda",
                text: pesan,
                time: "Baru saja"
            });
            saveVideosLocally(videos);

            // Simpan ke Supabase jika aktif
            if (typeof CloudService !== "undefined") {
                CloudService.addCommentToSupabase(currentActiveVideoIdForComments, "Anda", pesan);
            }

            addNotification("komentar", `Anda mengomentari <b>${escapeHtml(target.title)}</b>: <i>"${escapeHtml(pesan)}"</i>`);

            inputKomentarBaru.value = "";
            renderKomentarList(target);

            const activeCard = document.querySelector(`.video-item[data-id="${target.id}"] .btn-comment .sidebar-count`);
            if (activeCard) activeCard.textContent = target.comments.length;
        }
    }

    if (btnKirimKomentar) btnKirimKomentar.addEventListener("click", kirimKomentar);
    if (inputKomentarBaru) {
        inputKomentarBaru.addEventListener("keypress", (e) => {
            if (e.key === "Enter") kirimKomentar();
        });
    }

    if (btnCloseKomentar) btnCloseKomentar.addEventListener("click", () => drawerKomentar.classList.add("hide"));
    if (backdropKomentar) backdropKomentar.addEventListener("click", () => drawerKomentar.classList.add("hide"));

    // ================= 6. LAYAR KELOLA VIDEO (CRUD) =================
    const kelolaListContainer = document.getElementById("kelolaListContainer");
    const kelolaTotalBadge = document.getElementById("kelolaTotalBadge");
    const searchVideoInput = document.getElementById("searchVideoInput");

    async function renderKelolaList(filter = "") {
        const videos = await loadVideos();
        if (!kelolaListContainer) return;
        kelolaListContainer.innerHTML = "";

        const keyword = filter.toLowerCase().trim();
        const filtered = videos.filter((v) =>
            v.title.toLowerCase().includes(keyword) ||
            v.description.toLowerCase().includes(keyword)
        );

        if (kelolaTotalBadge) {
            kelolaTotalBadge.textContent = `${filtered.length} Video`;
        }

        if (filtered.length === 0) {
            kelolaListContainer.innerHTML = `
                <div class="empty-state-card">
                    <span>🔍</span>
                    <b>Tidak ada video</b>
                    <p style="font-size:11px;">Tidak ditemukan video yang cocok.</p>
                </div>
            `;
            return;
        }

        for (const vid of filtered) {
            const card = document.createElement("div");
            card.className = "kelola-item-card";

            let videoSourceUrl = vid.videoUrl;
            if (vid.id.startsWith("vid_local_")) {
                const storedBlob = await VideoDB.getBlob(vid.id);
                if (storedBlob) {
                    videoSourceUrl = URL.createObjectURL(storedBlob);
                }
            }

            card.innerHTML = `
                <div class="card-thumb">
                    <video src="${videoSourceUrl}" muted playsinline></video>
                </div>
                <div class="card-meta">
                    <h4 class="card-meta-title">${escapeHtml(vid.title)}</h4>
                    <p class="card-meta-desc">${escapeHtml(vid.description)}</p>
                    <span class="card-meta-sub">❤️ ${vid.likes} • 💬 ${vid.comments.length} • 📅 ${vid.createdAt}</span>
                </div>
                <div class="card-buttons">
                    <button class="btn-card-action btn-action-edit" data-id="${vid.id}" type="button">Edit</button>
                    <button class="btn-card-action btn-action-delete" data-id="${vid.id}" type="button">Hapus</button>
                </div>
            `;
            kelolaListContainer.appendChild(card);
        }

        attachKelolaCardActions();
    }

    function attachKelolaCardActions() {
        const btnEdits = kelolaListContainer.querySelectorAll(".btn-action-edit");
        btnEdits.forEach((btn) => {
            btn.addEventListener("click", () => {
                const vidId = btn.getAttribute("data-id");
                bukaModalEdit(vidId);
            });
        });

        const btnDeletes = kelolaListContainer.querySelectorAll(".btn-action-delete");
        btnDeletes.forEach((btn) => {
            btn.addEventListener("click", () => {
                const vidId = btn.getAttribute("data-id");
                bukaModalHapus(vidId);
            });
        });
    }

    if (searchVideoInput) {
        searchVideoInput.addEventListener("input", (e) => {
            renderKelolaList(e.target.value);
        });
    }

    // ================= 7. MODAL EDIT VIDEO =================
    const editTargetId = document.getElementById("editTargetId");
    const editModalJudul = document.getElementById("editModalJudul");
    const editModalDeskripsi = document.getElementById("editModalDeskripsi");
    const modalEditVideoThumb = document.getElementById("modalEditVideoThumb");
    const btnSimpanEditModal = document.getElementById("btnSimpanEditModal");
    const btnBatalEditModal = document.getElementById("btnBatalEditModal");
    const btnCloseModalEdit = document.getElementById("btnCloseModalEdit");

    function bukaModalEdit(vidId) {
        const videos = getLocalVideos();
        const target = videos.find((v) => v.id === vidId);
        if (!target) return;

        editTargetId.value = target.id;
        editModalJudul.value = target.title;
        editModalDeskripsi.value = target.description;
        if (modalEditVideoThumb) {
            modalEditVideoThumb.src = target.videoUrl;
        }

        modalEditVideo.classList.remove("hide");
    }

    if (btnSimpanEditModal) {
        btnSimpanEditModal.addEventListener("click", async () => {
            const vidId = editTargetId.value;
            const judulBaru = editModalJudul.value.trim();
            const descBaru = editModalDeskripsi.value.trim();

            if (!judulBaru) {
                alert("Judul video tidak boleh kosong!");
                return;
            }

            const videos = getLocalVideos();
            const index = videos.findIndex((v) => v.id === vidId);
            if (index !== -1) {
                videos[index].title = judulBaru;
                videos[index].description = descBaru;
                saveVideosLocally(videos);

                // Update ke Supabase jika aktif
                if (typeof CloudService !== "undefined") {
                    await CloudService.updateVideoInSupabase(vidId, judulBaru, descBaru);
                }

                modalEditVideo.classList.add("hide");
                renderKelolaList(searchVideoInput ? searchVideoInput.value : "");
            }
        });
    }

    if (btnBatalEditModal) btnBatalEditModal.addEventListener("click", () => modalEditVideo.classList.add("hide"));
    if (btnCloseModalEdit) btnCloseModalEdit.addEventListener("click", () => modalEditVideo.classList.add("hide"));

    // ================= 8. MODAL HAPUS VIDEO =================
    const deleteTargetId = document.getElementById("deleteTargetId");
    const btnKonfirmasiHapusModal = document.getElementById("btnKonfirmasiHapusModal");
    const btnBatalHapusModal = document.getElementById("btnBatalHapusModal");

    function bukaModalHapus(vidId) {
        deleteTargetId.value = vidId;
        modalHapusVideo.classList.remove("hide");
    }

    if (btnKonfirmasiHapusModal) {
        btnKonfirmasiHapusModal.addEventListener("click", async () => {
            const vidId = deleteTargetId.value;
            const videos = getLocalVideos();
            const updated = videos.filter((v) => v.id !== vidId);
            saveVideosLocally(updated);

            // Hapus dari Supabase jika aktif
            if (typeof CloudService !== "undefined") {
                await CloudService.deleteVideoFromSupabase(vidId);
            }

            // Bersihkan blob di IndexedDB jika ada
            await VideoDB.deleteBlob(vidId);

            modalHapusVideo.classList.add("hide");
            renderKelolaList(searchVideoInput ? searchVideoInput.value : "");
        });
    }

    if (btnBatalHapusModal) btnBatalHapusModal.addEventListener("click", () => modalHapusVideo.classList.add("hide"));

    // ================= 9. ALUR UPLOAD & PREVIEW (DIPERBAIKI 100% BEBAS BUG) =================
    const fileVideoInput = document.getElementById("fileVideoInput");
    const selectedFileBadge = document.getElementById("selectedFileBadge");
    const inputUploadJudul = document.getElementById("inputUploadJudul");
    const inputUploadDeskripsi = document.getElementById("inputUploadDeskripsi");
    const btnLanjutPreview = document.getElementById("btnLanjutPreview");

    const previewPlayer = document.getElementById("previewPlayer");
    const previewDisplayJudul = document.getElementById("previewDisplayJudul");
    const previewDisplayDeskripsi = document.getElementById("previewDisplayDeskripsi");
    const btnPublishVideo = document.getElementById("btnPublishVideo");

    // Tangani pemilihan file video tanpa langsung loncat paksa
    if (fileVideoInput) {
        fileVideoInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                selectedVideoFile = file;
                tempUploadVideoSrc = URL.createObjectURL(file);
                activeObjectUrls.push(tempUploadVideoSrc);

                // Tampilkan badge konfirmasi file terpilih
                if (selectedFileBadge) {
                    selectedFileBadge.textContent = `✅ ${file.name} (${formatBytes(file.size)})`;
                    selectedFileBadge.classList.add("show");
                }

                // Otomatis isi judul default jika input masih kosong
                if (inputUploadJudul && !inputUploadJudul.value.trim()) {
                    const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
                    inputUploadJudul.value = cleanName;
                }
            }
        });
    }

    function prosesKePreview() {
        const judul = (inputUploadJudul && inputUploadJudul.value.trim()) || "Video Baru";
        const deskripsi = (inputUploadDeskripsi && inputUploadDeskripsi.value.trim()) || "Tidak ada deskripsi";
        const videoSrc = tempUploadVideoSrc || SAMPLE_FALLBACK_VIDEO;

        if (previewPlayer) {
            previewPlayer.src = videoSrc;
            previewPlayer.muted = false;
            previewPlayer.load();

            previewPlayer.play().catch((err) => {
                console.warn("Autoplay preview dicegah browser:", err);
                previewPlayer.muted = true;
                previewPlayer.play().catch(() => {});
            });

            previewPlayer.onerror = () => {
                alert("Format video ini memerlukan codec tambahan, memuat video sampel cadangan.");
                previewPlayer.src = SAMPLE_FALLBACK_VIDEO;
                previewPlayer.play().catch(() => {});
            };
        }

        if (previewDisplayJudul) previewDisplayJudul.textContent = judul;
        if (previewDisplayDeskripsi) previewDisplayDeskripsi.textContent = deskripsi;

        bukaLayar("preview");
    }

    if (btnLanjutPreview) {
        btnLanjutPreview.addEventListener("click", () => {
            prosesKePreview();
        });
    }

    // Publish Video (Dukungan Cloudinary & Supabase)
    if (btnPublishVideo) {
        btnPublishVideo.addEventListener("click", async () => {
            btnPublishVideo.disabled = true;
            btnPublishVideo.textContent = "Menyimpan...";

            const judul = (inputUploadJudul && inputUploadJudul.value.trim()) || "Video Baru";
            const deskripsi = (inputUploadDeskripsi && inputUploadDeskripsi.value.trim()) || "Tidak ada deskripsi";

            const tgl = new Date();
            const formattedDate = `${tgl.getDate()} ${tgl.toLocaleString("id-ID", { month: "short" })} ${tgl.getFullYear()}`;
            const videoId = "vid_" + Date.now();

            let finalVideoUrl = SAMPLE_FALLBACK_VIDEO;

            // 1. Cek apakah ada Cloudinary yang dikonfigurasi
            if (selectedVideoFile && typeof CloudService !== "undefined" && CloudService.isCloudinaryReady()) {
                btnPublishVideo.textContent = "Upload Cloudinary...";
                try {
                    const cloudUrl = await CloudService.uploadToCloudinary(selectedVideoFile, (percent) => {
                        btnPublishVideo.textContent = `Upload ${percent}%...`;
                    });
                    if (cloudUrl) {
                        finalVideoUrl = cloudUrl;
                    }
                } catch (e) {
                    console.error("Gagal upload Cloudinary, simpan ke lokal:", e);
                }
            }

            // 2. Simpan file video ke IndexedDB jika lokal
            if (selectedVideoFile && finalVideoUrl === SAMPLE_FALLBACK_VIDEO) {
                await VideoDB.saveBlob(videoId, selectedVideoFile);
                finalVideoUrl = tempUploadVideoSrc;
            }

            const newVideo = {
                id: videoId,
                title: judul,
                description: deskripsi,
                videoUrl: finalVideoUrl,
                likes: 0,
                isLiked: false,
                comments: [],
                createdAt: formattedDate
            };

            // Simpan ke Supabase Database secara instan
            if (typeof CloudService !== "undefined" && CloudService.isSupabaseReady()) {
                await CloudService.saveVideoToSupabase(newVideo);
            }

            const videos = getLocalVideos();
            videos.unshift(newVideo);
            saveVideosLocally(videos);

            addNotification("suka", `Video baru Anda <b>"${escapeHtml(judul)}"</b> berhasil dipublikasikan!`);

            // Reset form
            if (inputUploadJudul) inputUploadJudul.value = "";
            if (inputUploadDeskripsi) inputUploadDeskripsi.value = "";
            if (fileVideoInput) fileVideoInput.value = "";
            if (selectedFileBadge) {
                selectedFileBadge.textContent = "";
                selectedFileBadge.classList.remove("show");
            }
            selectedVideoFile = null;
            tempUploadVideoSrc = "";

            btnPublishVideo.disabled = false;
            btnPublishVideo.textContent = "Publish Video";

            bukaLayar("beranda");
            if (videoFeed) videoFeed.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // ================= 10. MODAL KONFIGURASI CLOUD (SUPABASE & CLOUDINARY) =================
    const btnBukaCloudModal = document.getElementById("btnBukaCloudModal");
    const btnCloseModalCloud = document.getElementById("btnCloseModalCloud");
    const btnBatalCloudModal = document.getElementById("btnBatalCloudModal");
    const btnSimpanCloudModal = document.getElementById("btnSimpanCloudModal");

    const cfgCloudinaryName = document.getElementById("cfgCloudinaryName");
    const cfgCloudinaryPreset = document.getElementById("cfgCloudinaryPreset");
    const cfgSupabaseUrl = document.getElementById("cfgSupabaseUrl");
    const cfgSupabaseKey = document.getElementById("cfgSupabaseKey");
    const cloudStatusText = document.getElementById("cloudStatusText");

    function updateCloudStatusDisplay() {
        if (typeof CloudService === "undefined" || !cloudStatusText) return;
        const cfg = CloudService.getConfig();
        if (cfg.cloudinaryName && cfg.cloudinaryPreset) {
            cloudStatusText.textContent = `⚡ Supabase & Cloudinary Aktif`;
        } else if (cfg.supabaseUrl && cfg.supabaseKey) {
            cloudStatusText.textContent = `⚡ Supabase: hhi_academy_imy`;
        } else {
            cloudStatusText.textContent = `Mode Offline (IndexedDB Siap)`;
        }
    }

    if (btnBukaCloudModal) {
        btnBukaCloudModal.addEventListener("click", () => {
            if (typeof CloudService !== "undefined") {
                const cfg = CloudService.getConfig();
                if (cfgCloudinaryName) cfgCloudinaryName.value = cfg.cloudinaryName || "";
                if (cfgCloudinaryPreset) cfgCloudinaryPreset.value = cfg.cloudinaryPreset || "";
                if (cfgSupabaseUrl) cfgSupabaseUrl.value = cfg.supabaseUrl || "";
                if (cfgSupabaseKey) cfgSupabaseKey.value = cfg.supabaseKey || "";
            }
            modalCloudConfig.classList.remove("hide");
        });
    }

    if (btnSimpanCloudModal) {
        btnSimpanCloudModal.addEventListener("click", () => {
            if (typeof CloudService !== "undefined") {
                CloudService.saveConfig({
                    cloudinaryName: cfgCloudinaryName.value.trim(),
                    cloudinaryPreset: cfgCloudinaryPreset.value.trim(),
                    supabaseUrl: cfgSupabaseUrl.value.trim(),
                    supabaseKey: cfgSupabaseKey.value.trim(),
                    useCloud: true
                });
                alert("Kredensial Cloudinary & Supabase berhasil disimpan!");
                updateCloudStatusDisplay();
                modalCloudConfig.classList.add("hide");
            }
        });
    }

    if (btnCloseModalCloud) btnCloseModalCloud.addEventListener("click", () => modalCloudConfig.classList.add("hide"));
    if (btnBatalCloudModal) btnBatalCloudModal.addEventListener("click", () => modalCloudConfig.classList.add("hide"));

    // ================= 11. NAVBAR / SIDEBAR KIRI INTERAKSI =================
    const btnHeaderMenu = document.getElementById("btnHeaderMenu");
    const btnCloseSidebar = document.getElementById("btnCloseSidebar");
    const backdropSidebar = document.getElementById("backdropSidebar");

    if (btnHeaderMenu) {
        btnHeaderMenu.addEventListener("click", () => {
            sidebarDrawer.classList.remove("hide");
        });
    }

    if (btnCloseSidebar) {
        btnCloseSidebar.addEventListener("click", () => {
            sidebarDrawer.classList.add("hide");
        });
    }

    if (backdropSidebar) {
        backdropSidebar.addEventListener("click", () => {
            sidebarDrawer.classList.add("hide");
        });
    }

    document.querySelectorAll(".drawer-link[data-target]").forEach((link) => {
        link.addEventListener("click", () => {
            const target = link.getAttribute("data-target");
            bukaLayar(target);
        });
    });

    const btnBukaKurikulum = document.getElementById("btnBukaKurikulum");
    if (btnBukaKurikulum) {
        btnBukaKurikulum.addEventListener("click", () => {
            if (sidebarDrawer) sidebarDrawer.classList.add("hide");
            window.location.href = "kurikulum.html";
        });
    }

    const btnBukaPesertaApp = document.getElementById("btnBukaPesertaApp");
    if (btnBukaPesertaApp) {
        btnBukaPesertaApp.addEventListener("click", () => {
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

    // ================= 11. SISTEM TEMA & LOGOUT SATPAM =================
    const btnSidebarThemeToggle = document.getElementById("btnSidebarThemeToggle");
    if (btnSidebarThemeToggle) {
        btnSidebarThemeToggle.addEventListener("click", () => {
            if (typeof AuthGuard !== "undefined") {
                AuthGuard.toggleTheme();
            }
        });
    }

    const btnSidebarLogout = document.getElementById("btnSidebarLogout");
    if (btnSidebarLogout) {
        btnSidebarLogout.addEventListener("click", () => {
            if (typeof AuthGuard !== "undefined") {
                AuthGuard.logout(false);
            }
        });
    }

    // Perbarui Info Profil Pengguna Aktif di Header Sidebar
    try {
        const activeUser = typeof AuthGuard !== "undefined" ? AuthGuard.getCurrentUser() : null;
        if (activeUser) {
            const nameEl = document.querySelector(".drawer-user-name");
            const badgeEl = document.querySelector(".drawer-user-badge");
            const avatarEl = document.querySelector(".drawer-user-avatar");
            if (nameEl) nameEl.textContent = activeUser.full_name || "Kreator Reels";
            if (badgeEl) badgeEl.textContent = (activeUser.role || "mentor").toUpperCase();
            if (avatarEl && activeUser.avatar) avatarEl.textContent = activeUser.avatar;
        }
    } catch (e) {}

    // ================= TOGGLE DEVICE MODE (HP vs WEB) =================
    const btnToggleDeviceMode = document.getElementById("btnToggleDeviceMode");
    const deviceModeIcon = document.getElementById("deviceModeIcon");
    const deviceModeText = document.getElementById("deviceModeText");

    function applyDeviceMode(mode) {
        if (mode === "web") {
            document.body.classList.add("web-mode");
            if (deviceModeIcon) deviceModeIcon.textContent = "📱";
            if (deviceModeText) deviceModeText.textContent = "Mode: HP Mobile";
        } else {
            document.body.classList.remove("web-mode");
            if (deviceModeIcon) deviceModeIcon.textContent = "💻";
            if (deviceModeText) deviceModeText.textContent = "Mode: Web Desktop";
        }
        localStorage.setItem("hhi_device_mode_v2", mode);
    }

    const savedDeviceMode = localStorage.getItem("hhi_device_mode_v2") || "web";
    applyDeviceMode(savedDeviceMode);

    if (btnToggleDeviceMode) {
        btnToggleDeviceMode.addEventListener("click", () => {
            const current = document.body.classList.contains("web-mode") ? "web" : "hp";
            const target = current === "web" ? "hp" : "web";
            applyDeviceMode(target);
            if (sidebarDrawer) sidebarDrawer.classList.add("hide");
        });
    }

    // ================= 11. LAYAR KELOLA PENGGUNA & DETAIL POPUP (CRUD & ROLE) =================
    const btnKelolaPengguna = document.getElementById("btnKelolaPengguna");
    const btnKembaliPengguna = document.getElementById("btnKembaliPengguna");
    const btnBawahKembaliPengguna = document.getElementById("btnBawahKembaliPengguna");
    const btnTambahUserBaru = document.getElementById("btnTambahUserBaru");
    const inputSearchUsers = document.getElementById("inputSearchUsers");
    const usersListContainer = document.getElementById("usersListContainer");
    const statTotalUsers = document.getElementById("statTotalUsers");
    const statTotalMentors = document.getElementById("statTotalMentors");
    const statTotalStudents = document.getElementById("statTotalStudents");

    // Elemen Pop-up Detail & Edit Pengguna
    const modalDetailPenggunaPopup = document.getElementById("modalDetailPenggunaPopup");
    const popupModalTitle = document.getElementById("popupModalTitle");
    const btnClosePopupDetailX = document.getElementById("btnClosePopupDetailX");
    const popupFieldId = document.getElementById("popupFieldId");
    const popupFieldNama = document.getElementById("popupFieldNama");
    const popupFieldUsername = document.getElementById("popupFieldUsername");
    const popupFieldEmail = document.getElementById("popupFieldEmail");
    const popupFieldNoTlp = document.getElementById("popupFieldNoTlp");
    const popupFieldRole = document.getElementById("popupFieldRole");
    const popupFieldStatus = document.getElementById("popupFieldStatus");
    const popupFieldAngkatan = document.getElementById("popupFieldAngkatan");
    const popupFieldTglLahir = document.getElementById("popupFieldTglLahir");
    const popupFieldPassword = document.getElementById("popupFieldPassword");
    const popupFieldAlamat = document.getElementById("popupFieldAlamat");
    const popupFieldBiografi = document.getElementById("popupFieldBiografi");
    const btnBatalPopupDetail = document.getElementById("btnBatalPopupDetail");
    const btnSimpanPopupDetail = document.getElementById("btnSimpanPopupDetail");

    const USERS_STORAGE_KEY = "HHI_USERS_DATABASE";
    let activeUserRoleFilter = "all";

    function getMasterUsers() {
        let users = null;
        try {
            const raw = localStorage.getItem(USERS_STORAGE_KEY);
            if (raw) users = JSON.parse(raw);
        } catch (e) {}

        if (!users || !Array.isArray(users) || users.length === 0) {
            users = [
                {
                    id: "usr_98a72b-810f-4f2a-8c7e-128a3f59e0a1",
                    name: "Hilal Hilmawan",
                    username: "hilal_hilmawan",
                    email: "hilal@hhiacademy.id",
                    phone: "0812-9876-5432",
                    role: "Peserta",
                    avatar: "👨‍🎓",
                    status: "Aktif",
                    angkatan: "2026",
                    dob: "2002-05-14",
                    address: "Bandung, Jawa Barat",
                    bio: "Mahasiswa Semester 7 penggiat advokasi kebijakan publik dan pembuat konten reels edukasi.",
                    classes: "KLS-ADV-01, KLS-2314",
                    joinedAt: "2026-10-12",
                    ipk: "3.85",
                    completedVideos: 5
                },
                {
                    id: "usr_f1837c-332a-4bc1-9d21-7781bcf02293",
                    name: "Mentor Advokasi HHI",
                    username: "mentor_advokasi",
                    email: "mentor@hhiacademy.id",
                    phone: "0811-2233-4455",
                    role: "Mentor",
                    avatar: "👨‍🏫",
                    status: "Aktif",
                    angkatan: "Pengajar Tetap",
                    dob: "1988-08-20",
                    address: "Jakarta Selatan, DKI Jakarta",
                    bio: "Praktisi Hukum Tata Negara & Mentor Kurikulum Advokasi Kebijakan Publik HHI.",
                    classes: "KLS-ADV-01, KLS-POL-02",
                    joinedAt: "2026-09-01",
                    ipk: "-",
                    completedVideos: 0
                },
                {
                    id: "usr_44b20e-991f-4ef3-b452-901abcf89110",
                    name: "Rian Pratama",
                    username: "rian_pratama",
                    email: "rian@hhiacademy.id",
                    phone: "0857-1122-3344",
                    role: "Peserta",
                    avatar: "🧑‍💻",
                    status: "Aktif",
                    angkatan: "2026",
                    dob: "2003-02-10",
                    address: "Surabaya, Jawa Timur",
                    bio: "Peserta pelatihan pemula di bidang komunikasi politik digital.",
                    classes: "KLS-ADV-01",
                    joinedAt: "2026-10-15",
                    ipk: "3.60",
                    completedVideos: 3
                },
                {
                    id: "usr_77a91c-120d-4089-a51b-bb389a01fd44",
                    name: "Siti Nurhaliza",
                    username: "siti_nurhaliza",
                    email: "siti@hhiacademy.id",
                    phone: "0878-5544-3322",
                    role: "Peserta",
                    avatar: "👩‍🎓",
                    status: "Aktif",
                    angkatan: "2025",
                    dob: "2001-11-28",
                    address: "Yogyakarta, DIY",
                    bio: "Peringkat 1 kelas komunikasi media dan diplomasi publik.",
                    classes: "KLS-ADV-01, KLS-POL-02",
                    joinedAt: "2026-10-18",
                    ipk: "3.92",
                    completedVideos: 6
                },
                {
                    id: "usr_e0129a-554b-44c8-8921-23091bcfe399",
                    name: "Dr. Budi Santoso",
                    username: "dr_budi_santoso",
                    email: "budi.santoso@hhiacademy.id",
                    phone: "0813-9988-7766",
                    role: "Mentor",
                    avatar: "👨‍🏫",
                    status: "Aktif",
                    angkatan: "Pengajar Utama",
                    dob: "1980-03-15",
                    address: "Depok, Jawa Barat",
                    bio: "Dosen tamu dan instruktur manajemen konflik & tata kelola publik.",
                    classes: "KLS-2314",
                    joinedAt: "2026-08-20",
                    ipk: "-",
                    completedVideos: 0
                }
            ];
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        } else {
            // Normalisasi atribut jika data lama belum lengkap
            users = users.map((u) => ({
                id: u.id || ("usr_" + Math.random().toString(36).substring(2, 9)),
                name: u.name || "Pengguna",
                username: u.username || (u.email ? u.email.split("@")[0] : "user"),
                email: u.email || "user@hhiacademy.id",
                phone: u.phone || "0812-3456-7890",
                role: u.role || "Peserta",
                avatar: u.avatar || (u.role === "Mentor" ? "👨‍🏫" : "👨‍🎓"),
                status: u.status || "Aktif",
                angkatan: u.angkatan || (u.role === "Mentor" ? "Pengajar" : "2026"),
                dob: u.dob || "2002-01-01",
                address: u.address || "Indonesia",
                bio: u.bio || "Anggota HHI Academy",
                classes: u.classes || "KLS-ADV-01",
                joinedAt: u.joinedAt || "2026-10-12",
                ipk: u.ipk || (u.role === "Mentor" ? "-" : "3.75"),
                completedVideos: u.completedVideos || 0
            }));
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        }

        return users;
    }

    function saveMasterUsers(users) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }

    function renderMasterUsersList() {
        if (!usersListContainer) return;
        const allUsers = getMasterUsers();

        // Update Stat Badges
        const total = allUsers.length;
        const mentors = allUsers.filter((u) => u.role === "Mentor").length;
        const students = allUsers.filter((u) => u.role === "Peserta").length;

        if (statTotalUsers) statTotalUsers.textContent = total;
        if (statTotalMentors) statTotalMentors.textContent = mentors;
        if (statTotalStudents) statTotalStudents.textContent = students;

        const query = (inputSearchUsers ? inputSearchUsers.value : "").trim().toLowerCase();
        const filtered = allUsers.filter((u) => {
            const matchesQuery = !query ||
                u.name.toLowerCase().includes(query) ||
                (u.username && u.username.toLowerCase().includes(query)) ||
                u.email.toLowerCase().includes(query) ||
                (u.phone && u.phone.toLowerCase().includes(query)) ||
                (u.angkatan && u.angkatan.toLowerCase().includes(query));

            let matchesRole = true;
            if (activeUserRoleFilter === "mentor") matchesRole = u.role === "Mentor";
            if (activeUserRoleFilter === "peserta") matchesRole = u.role === "Peserta";

            return matchesQuery && matchesRole;
        });

        usersListContainer.innerHTML = "";

        if (filtered.length === 0) {
            usersListContainer.innerHTML = `
                <tr>
                    <td colspan="7" style="padding: 30px; text-align: center; color: #64748b; font-size: 12px;">
                        Tidak ditemukan pengguna dengan kriteria pencarian tersebut.
                    </td>
                </tr>
            `;
            return;
        }

        filtered.forEach((u, idx) => {
            const tr = document.createElement("tr");
            tr.style.cssText = "background: #111827; border: 1px solid rgba(255,255,255,0.06); border-radius: 8px; transition: background 0.15s;";

            const isMentor = u.role === "Mentor";
            const roleBadge = isMentor ?
                '<span style="background:rgba(16,185,129,0.15); color:#34d399; border:1px solid rgba(16,185,129,0.3); font-size:10px; font-weight:800; padding:2px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:3px;">👨‍🏫 Mentor</span>' :
                '<span style="background:rgba(37,99,235,0.15); color:#60a5fa; border:1px solid rgba(37,99,235,0.3); font-size:10px; font-weight:800; padding:2px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:3px;">👨‍🎓 Peserta</span>';

            const statusDot = u.status === "Aktif" ? "#10b981" : (u.status === "Alumni" ? "#fbbf24" : "#f87171");
            const statusTextColor = u.status === "Aktif" ? "#10b981" : (u.status === "Alumni" ? "#fbbf24" : "#f87171");

            tr.innerHTML = `
                <td style="padding: 10px; text-align: center; color: #94a3b8; font-weight: 700; border-top-left-radius: 8px; border-bottom-left-radius: 8px;">
                    ${idx + 1}
                </td>
                <td style="padding: 10px;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <div style="width:32px; height:32px; border-radius:8px; background:rgba(255,255,255,0.06); display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0;">
                            ${u.avatar || '👤'}
                        </div>
                        <div>
                            <div style="font-weight:800; color:#fff; font-size:12px;">${escapeHtml(u.name)}</div>
                            <div style="font-size:10px; color:#94a3b8;">@${escapeHtml(u.username || u.email.split('@')[0])} • ${escapeHtml(u.email)}</div>
                        </div>
                    </div>
                </td>
                <td style="padding: 10px;">
                    <span style="font-family: monospace; font-size: 11px; color: #cbd5e1; font-weight: 600;">${escapeHtml(u.phone || '-')}</span>
                </td>
                <td style="padding: 10px;">${roleBadge}</td>
                <td style="padding: 10px;">
                    <span style="font-size:11px; color:${statusTextColor}; font-weight:700; display:inline-flex; align-items:center; gap:4px;">
                        <span style="width:6px; height:6px; border-radius:50%; background:${statusDot};"></span>
                        ${escapeHtml(u.status || 'Aktif')}
                    </span>
                </td>
                <td style="padding: 10px;">
                    <span style="font-size:11px; color:#e2e8f0; font-weight:700;">${escapeHtml(u.angkatan || '-')}</span>
                </td>
                <td style="padding: 10px; text-align: center; border-top-right-radius: 8px; border-bottom-right-radius: 8px;">
                    <div style="display:inline-flex; align-items:center; gap:6px;">
                        <button type="button" class="btn-row-edit" title="Detail & Edit Pengguna" style="padding:4px 8px; border-radius:6px; background:rgba(37,99,235,0.15); hover:background:rgba(37,99,235,0.25); color:#60a5fa; border:1px solid rgba(37,99,235,0.3); font-size:12px; cursor:pointer;">
                            ✏️
                        </button>
                        <button type="button" class="btn-row-delete" title="Hapus Pengguna" style="padding:4px 8px; border-radius:6px; background:rgba(239,68,68,0.15); hover:background:rgba(239,68,68,0.25); color:#f87171; border:1px solid rgba(239,68,68,0.3); font-size:12px; cursor:pointer;">
                            🗑️
                        </button>
                    </div>
                </td>
            `;

            // Edit Handler -> Buka Pop-up Detail & Edit
            tr.querySelector(".btn-row-edit").addEventListener("click", () => {
                openUserDetailPopup(u);
            });

            // Delete Handler -> Konfirmasi dan Hapus
            tr.querySelector(".btn-row-delete").addEventListener("click", () => {
                if (confirm(`Yakin ingin menghapus akun "${u.name}" (${u.role})?\n\nTindakan ini akan menghapus data dari master pengguna.`)) {
                    let users = getMasterUsers();
                    users = users.filter((x) => x.id !== u.id);
                    saveMasterUsers(users);
                    renderMasterUsersList();
                    alert(`✅ Pengguna "${u.name}" berhasil dihapus dari database.`);
                }
            });

            usersListContainer.appendChild(tr);
        });
    }

    // Fungsi Buka Pop-up Detail & Edit Pengguna
    function openUserDetailPopup(u = null) {
        if (!modalDetailPenggunaPopup) return;

        const analyticsBox = document.getElementById("adminStudentIntentAnalyticsBox");
        const adminIntentScoreVal = document.getElementById("adminIntentScoreVal");
        const adminIntentReels = document.getElementById("adminIntentReels");
        const adminIntentIpk = document.getElementById("adminIntentIpk");

        if (u) {
            // Mode Edit Pengguna Eksisting
            popupModalTitle.textContent = `Detail & Edit: ${u.name}`;
            popupFieldId.value = u.id || "";
            popupFieldNama.value = u.name || "";
            popupFieldUsername.value = u.username || (u.email ? u.email.split("@")[0] : "");
            popupFieldEmail.value = u.email || "";
            popupFieldNoTlp.value = u.phone || "";
            popupFieldRole.value = u.role || "Peserta";
            popupFieldStatus.value = u.status || "Aktif";
            popupFieldAngkatan.value = u.angkatan || (u.role === "Mentor" ? "Pengajar Tetap" : "2026");
            popupFieldTglLahir.value = u.dob || "2002-05-14";
            popupFieldPassword.value = "";
            popupFieldPassword.placeholder = "Kosongkan jika tidak ingin mengubah sandi";
            popupFieldAlamat.value = u.address || "";
            popupFieldBiografi.value = u.bio || "";

            // Tampilkan Dasbor Niat Belajar bila peserta berstatus aktif
            if (analyticsBox) {
                if (u.role === "Peserta" && u.status === "Aktif") {
                    analyticsBox.style.display = "flex";
                    if (adminIntentScoreVal) adminIntentScoreVal.textContent = "88%";
                    if (adminIntentReels) adminIntentReels.textContent = `${u.completedVideos || 5} Video`;
                    if (adminIntentIpk) adminIntentIpk.textContent = u.ipk || "3.85";
                } else {
                    analyticsBox.style.display = "none";
                }
            }
        } else {
            // Mode Tambah Pengguna Baru
            popupModalTitle.textContent = "Tambah Pengguna Baru";
            popupFieldId.value = "";
            popupFieldNama.value = "";
            popupFieldUsername.value = "";
            popupFieldEmail.value = "";
            popupFieldNoTlp.value = "";
            popupFieldRole.value = "Peserta";
            popupFieldStatus.value = "Aktif";
            popupFieldAngkatan.value = "2026";
            popupFieldTglLahir.value = "2003-01-01";
            popupFieldPassword.value = "HHI@2026!pass";
            popupFieldPassword.placeholder = "Kata sandi default: HHI@2026!pass";
            popupFieldAlamat.value = "";
            popupFieldBiografi.value = "";

            if (analyticsBox) analyticsBox.style.display = "none";
        }

        modalDetailPenggunaPopup.classList.remove("hide");
    }

    // Simpan Perubahan di Pop-up Detail
    if (btnSimpanPopupDetail) {
        btnSimpanPopupDetail.addEventListener("click", () => {
            const nama = (popupFieldNama.value || "").trim();
            const username = (popupFieldUsername.value || "").trim();
            const email = (popupFieldEmail.value || "").trim();
            const phone = (popupFieldNoTlp.value || "").trim();
            const role = popupFieldRole.value || "Peserta";
            const status = popupFieldStatus.value || "Aktif";
            const angkatan = (popupFieldAngkatan.value || "").trim();
            const dob = popupFieldTglLahir.value || "";
            const alamat = (popupFieldAlamat.value || "").trim();
            const bio = (popupFieldBiografi.value || "").trim();
            const passwordBaru = (popupFieldPassword.value || "").trim();

            if (!nama) return alert("Nama Lengkap wajib diisi!");
            if (!email) return alert("Email Pengguna wajib diisi!");

            let users = getMasterUsers();
            const targetId = popupFieldId.value;

            if (targetId) {
                // Update User Eksisting
                const userIndex = users.findIndex((x) => x.id === targetId);
                if (userIndex !== -1) {
                    users[userIndex].name = nama;
                    users[userIndex].username = username || email.split("@")[0];
                    users[userIndex].email = email;
                    users[userIndex].phone = phone || "0812-XXXX-XXXX";
                    users[userIndex].role = role;
                    users[userIndex].status = status;
                    users[userIndex].angkatan = angkatan || (role === "Mentor" ? "Pengajar" : "2026");
                    users[userIndex].dob = dob;
                    users[userIndex].address = alamat;
                    users[userIndex].bio = bio;
                    if (passwordBaru) {
                        users[userIndex].password = passwordBaru;
                    }
                }
            } else {
                // Tambah Pengguna Baru
                const newId = "usr_" + Math.random().toString(36).substring(2, 9) + "-" + Date.now().toString(36);
                users.unshift({
                    id: newId,
                    name: nama,
                    username: username || email.split("@")[0],
                    email: email,
                    phone: phone || "0812-XXXX-XXXX",
                    role: role,
                    avatar: role === "Mentor" ? "👨‍🏫" : "👨‍🎓",
                    status: status,
                    angkatan: angkatan || (role === "Mentor" ? "Pengajar" : "2026"),
                    dob: dob || "2003-01-01",
                    address: alamat || "Indonesia",
                    bio: bio || "Peserta baru HHI Academy",
                    classes: "KLS-ADV-01",
                    joinedAt: new Date().toISOString().split("T")[0],
                    ipk: role === "Peserta" ? "3.50" : "-",
                    completedVideos: 0,
                    password: passwordBaru || "HHI@2026!pass"
                });
            }

            saveMasterUsers(users);
            if (modalDetailPenggunaPopup) modalDetailPenggunaPopup.classList.add("hide");
            renderMasterUsersList();
            alert(`✅ Perubahan profil untuk "${nama}" berhasil disimpan!`);
        });
    }

    // Tombol Batal & Tutup Pop-up Detail
    if (btnBatalPopupDetail) {
        btnBatalPopupDetail.addEventListener("click", () => {
            if (modalDetailPenggunaPopup) modalDetailPenggunaPopup.classList.add("hide");
        });
    }
    if (btnClosePopupDetailX) {
        btnClosePopupDetailX.addEventListener("click", () => {
            if (modalDetailPenggunaPopup) modalDetailPenggunaPopup.classList.add("hide");
        });
    }

    // Tombol Tambah Pengguna Baru di Header Layar
    if (btnTambahUserBaru) {
        btnTambahUserBaru.addEventListener("click", () => {
            openUserDetailPopup(null);
        });
    }

    // Filter Role Tab
    document.querySelectorAll(".btn-filter-role").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".btn-filter-role").forEach((b) => {
                b.style.background = "#1e293b";
                b.style.color = "#94a3b8";
            });
            btn.style.background = "#2563eb";
            btn.style.color = "#fff";
            activeUserRoleFilter = btn.getAttribute("data-filter") || "all";
            renderMasterUsersList();
        });
    });

    // Pencarian Pengguna Realtime
    if (inputSearchUsers) {
        inputSearchUsers.addEventListener("input", renderMasterUsersList);
    }

    // Tombol Navigasi Layar Pengguna
    if (btnKelolaPengguna) {
        btnKelolaPengguna.addEventListener("click", () => {
            bukaLayar("pengguna");
        });
    }
    if (btnKembaliPengguna) {
        btnKembaliPengguna.addEventListener("click", () => bukaLayar("beranda"));
    }
    if (btnBawahKembaliPengguna) {
        btnBawahKembaliPengguna.addEventListener("click", () => bukaLayar("beranda"));
    }

    // ================= 12. LAYAR NOTIFIKASI =================
    const notifListContainer = document.getElementById("notifListContainer");
    const tabButtons = document.querySelectorAll(".tab-btn");

    function renderNotifikasiList(kategori = "semua") {
        const notifs = getNotifs();
        if (!notifListContainer) return;
        notifListContainer.innerHTML = "";

        const filtered = notifs.filter((n) => {
            if (kategori === "semua") return true;
            return n.type === kategori;
        });

        if (filtered.length === 0) {
            notifListContainer.innerHTML = `
                <div class="empty-state-card">
                    <span>🔕</span>
                    <b>Tidak ada notifikasi</b>
                    <p style="font-size:11px;">Belum ada aktivitas di kategori ini.</p>
                </div>
            `;
            return;
        }

        filtered.forEach((n) => {
            const card = document.createElement("div");
            card.className = "notif-card";
            const isLike = n.type === "suka";
            const badgeClass = isLike ? "notif-like" : "notif-comment";
            const icon = isLike ? "❤️" : "💬";

            card.innerHTML = `
                <div class="notif-icon-badge ${badgeClass}">${icon}</div>
                <div class="notif-content">
                    <div class="notif-text">${n.text}</div>
                    <div class="notif-time">${n.time}</div>
                </div>
            `;
            notifListContainer.appendChild(card);
        });
    }

    tabButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            tabButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            const tab = btn.getAttribute("data-tab");
            renderNotifikasiList(tab);
        });
    });

    // ================= 13. TOMBOL NAVIGASI LAINNYA =================
    const btnHeaderNotif = document.getElementById("btnHeaderNotif");
    if (btnHeaderNotif) btnHeaderNotif.addEventListener("click", () => bukaLayar("notifikasi"));

    const btnBukaKelola = document.getElementById("btnBukaKelola");
    if (btnBukaKelola) btnBukaKelola.addEventListener("click", () => bukaLayar("kelola"));

    const btnBukaUpload = document.getElementById("btnBukaUpload");
    if (btnBukaUpload) btnBukaUpload.addEventListener("click", () => bukaLayar("upload"));

    const btnKembaliKelola = document.getElementById("btnKembaliKelola");
    if (btnKembaliKelola) btnKembaliKelola.addEventListener("click", () => bukaLayar("beranda"));

    const btnBawahKembaliKelola = document.getElementById("btnBawahKembaliKelola");
    if (btnBawahKembaliKelola) btnBawahKembaliKelola.addEventListener("click", () => bukaLayar("beranda"));

    const btnUploadDariKelola = document.getElementById("btnUploadDariKelola");
    if (btnUploadDariKelola) btnUploadDariKelola.addEventListener("click", () => bukaLayar("upload"));

    const btnKembaliUpload = document.getElementById("btnKembaliUpload");
    if (btnKembaliUpload) btnKembaliUpload.addEventListener("click", () => bukaLayar("beranda"));

    const btnKembaliPreview = document.getElementById("btnKembaliPreview");
    if (btnKembaliPreview) btnKembaliPreview.addEventListener("click", () => bukaLayar("upload"));

    const btnKembaliNotifikasi = document.getElementById("btnKembaliNotifikasi");
    if (btnKembaliNotifikasi) btnKembaliNotifikasi.addEventListener("click", () => bukaLayar("beranda"));

    const btnBawahKembaliNotif = document.getElementById("btnBawahKembaliNotif");
    if (btnBawahKembaliNotif) btnBawahKembaliNotif.addEventListener("click", () => bukaLayar("beranda"));

    // Inisialisasi awal saat dimuat
    updateCloudStatusDisplay();
    const targetNav = localStorage.getItem("hhi_nav_target");
    if (targetNav && screens[targetNav]) {
        localStorage.removeItem("hhi_nav_target");
        bukaLayar(targetNav);
    } else {
        bukaLayar("beranda");
    }
});
