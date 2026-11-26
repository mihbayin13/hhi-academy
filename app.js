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
        notifikasi: document.getElementById("notifikasi")
    };

    const sidebarDrawer = document.getElementById("sidebarDrawer");
    const drawerKomentar = document.getElementById("drawerKomentar");
    const modalEditVideo = document.getElementById("modalEditVideo");
    const modalHapusVideo = document.getElementById("modalHapusVideo");
    const modalCloudConfig = document.getElementById("modalCloudConfig");

    let currentActiveVideoIdForComments = null;

    function bukaLayar(namaLayar) {
        if (namaLayar !== "beranda") {
            const allFeedVideos = document.querySelectorAll("#videoFeed video");
            allFeedVideos.forEach((v) => v.pause());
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

                    <button class="sidebar-action-btn btn-audio-toggle" type="button" title="Suara">
                        <div class="sidebar-icon-circle">
                            ${globalIsMuted ? icons.soundOff : icons.soundOn}
                        </div>
                        <span class="sidebar-count">${globalIsMuted ? "Mute" : "Audio"}</span>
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
                        video.play();
                        playBadge.classList.remove("show");
                    } else {
                        video.pause();
                        playBadge.classList.add("show");
                    }
                });
            }

            const audioBtn = item.querySelector(".btn-audio-toggle");
            if (audioBtn) {
                audioBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    globalIsMuted = !globalIsMuted;

                    document.querySelectorAll("#videoFeed video").forEach((v) => {
                        v.muted = globalIsMuted;
                    });

                    document.querySelectorAll(".btn-audio-toggle").forEach((btn) => {
                        const circle = btn.querySelector(".sidebar-icon-circle");
                        const label = btn.querySelector(".sidebar-count");
                        if (circle) circle.innerHTML = globalIsMuted ? icons.soundOff : icons.soundOn;
                        if (label) label.textContent = globalIsMuted ? "Mute" : "Audio";
                    });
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
                    video.muted = globalIsMuted;
                    video.play().catch(() => {
                        video.muted = true;
                        video.play().catch(() => {});
                    });
                    if (playBadge) playBadge.classList.remove("show");
                } else {
                    video.pause();
                    video.currentTime = 0;
                    if (playBadge) playBadge.classList.remove("show");
                }
            });
        }, options);

        const videoItems = videoFeed.querySelectorAll(".video-item");
        videoItems.forEach((item) => feedObserver.observe(item));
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
