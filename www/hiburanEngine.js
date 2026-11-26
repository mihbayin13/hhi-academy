/* ==========================================================================
   HHI HIBURAN ENGINE — SHARED DOOM-SCROLLING & TIKTOK/IG REELS PLAYER
   Dipakai bersama oleh Portal Mentor & Portal Peserta agar sinkron real-time.
   ========================================================================== */
(function (global) {
    const HIBURAN_STORAGE_KEY = "hhi_hiburan_videos_v1";

    const DEFAULT_HIBURAN_VIDEOS = [
        {
            id: "hib_1",
            title: "POV Belajar Tata Negara 1 Menit Sebelum Sidang Pleno",
            description: "Ringkasan cepat pembagian kekuasaan trias politica sambil santai — cocok buat refresh sebelum kuis! #EdukasiSantai #HHI",
            author: "Hilal Studio",
            handle: "@hilal.studio",
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=80",
            category: "Edukasi Santai",
            tags: ["#EdukasiSantai", "#TataNegara", "#FYP"],
            audioTitle: "Original Sound • HHI Beats Lo-Fi",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            likes: 1420,
            bookmarks: 312,
            isLiked: false,
            isBookmarked: false,
            isFollowing: false,
            comments: [
                { user: "Ahmad Subari", text: "Vibes-nya persis reels edukasi favorit! 🔥", time: "5 menit lalu" },
                { user: "Siti Rahma", text: "Auto paham konsep trias politica wkwk", time: "12 menit lalu" }
            ]
        },
        {
            id: "hib_2",
            title: "Behind The Scene Rekaman Microlearning Vertikal 9:16",
            description: "Gimana tim mentor menyiapkan skrip 60 detik supaya materi berat terasa ringan di HP. #BehindTheScene #MentorHHI",
            author: "Ir. H. Badra",
            handle: "@badra.mentor",
            avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&q=80",
            category: "Behind The Scene",
            tags: ["#BehindTheScene", "#Creator", "#HHI"],
            audioTitle: "Trending Audio • Studio Vibe Chill",
            videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto,f_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
            likes: 2380,
            bookmarks: 540,
            isLiked: true,
            isBookmarked: false,
            isFollowing: true,
            comments: [
                { user: "Rian Pratama", text: "Mantap pak mentor, transisinya mulus banget!", time: "2 menit lalu" }
            ]
        },
        {
            id: "hib_3",
            title: "Fun Fact: Kenapa UU No. 9 Tahun 1998 Wajib Dipahami Mahasiswa?",
            description: "Fakta unik regulasi penyampaian aspirasi di muka umum biar nggak salah langkah saat turun aksi. #FunFact #Hukum",
            author: "Klinik Advokasi",
            handle: "@advokasi.daily",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&q=80",
            category: "Fun Fact",
            tags: ["#FunFact", "#Advokasi", "#Mahasiswa"],
            audioTitle: "HHI Podcast • Legal Fun Fact",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
            likes: 985,
            bookmarks: 210,
            isLiked: false,
            isBookmarked: true,
            isFollowing: false,
            comments: [
                { user: "Dewi Lestari", text: "Daging semua isinya tapi penyampaiannya asik!", time: "18 menit lalu" }
            ]
        },
        {
            id: "hib_4",
            title: "Podcast Klip: Public Speaking Anti-Blank Saat Debat Publik",
            description: "3 detik teknik jeda napas sebelum menjawab pertanyaan jebakan dari panelis. #PodcastKlip #Retorika",
            author: "Dr. Siti Aminah",
            handle: "@sitiaminah.talks",
            avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&q=80",
            category: "Podcast & Opini",
            tags: ["#PodcastKlip", "#PublicSpeaking", "#Debat"],
            audioTitle: "Podcast Audio • Retorika Publik Ep.4",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
            likes: 1750,
            bookmarks: 418,
            isLiked: false,
            isBookmarked: false,
            isFollowing: false,
            comments: []
        },
        {
            id: "hib_5",
            title: "Vlog Kampus: Sehari Bersama Peserta Batch 5 di Lab Kebijakan",
            description: "Intip keseruan diskusi kelompok & kuis cepat antar peserta sore ini! #VlogKampus #Batch5",
            author: "Komunitas HHI",
            handle: "@hhi.community",
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&q=80",
            category: "Vlog Kampus",
            tags: ["#VlogKampus", "#Batch5", "#Chill"],
            audioTitle: "Upbeat Campus • Daily Vlog Mix",
            videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
            likes: 642,
            bookmarks: 95,
            isLiked: false,
            isBookmarked: false,
            isFollowing: false,
            comments: [
                { user: "Budi Santoso", text: "Seru banget suasananya!", time: "1 jam lalu" }
            ]
        }
    ];

    let globalMuted = true;
    let currentCategoryFilter = "Semua";
    let activeCommentTargetId = null;
    let activeModalVideoId = null;
    let activeFeedInstanceConfig = null;
    let feedObserver = null;
    let modalObserver = null;

    function escapeHtml(str) {
        if (!str) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function getCurrentActorName() {
        try {
            const raw = localStorage.getItem("hhi_auth_user");
            if (raw) {
                const u = JSON.parse(raw);
                return u.nama || u.full_name || u.username || "Pengguna HHI";
            }
        } catch (e) {}
        return "Pengguna HHI";
    }

    function notifyUser(title, msg) {
        if (typeof global.showMentorToast === "function") {
            global.showMentorToast(title, msg, "info");
        } else {
            const el = document.getElementById("hhiHiburanMiniToast");
            if (el) {
                el.textContent = `${title}: ${msg}`;
                el.style.opacity = "1";
                clearTimeout(el._t);
                el._t = setTimeout(() => { el.style.opacity = "0"; }, 2200);
            }
        }
    }

    function getHiburanVideosDB() {
        try {
            const raw = localStorage.getItem(HIBURAN_STORAGE_KEY);
            if (!raw) {
                localStorage.setItem(HIBURAN_STORAGE_KEY, JSON.stringify(DEFAULT_HIBURAN_VIDEOS));
                return JSON.parse(JSON.stringify(DEFAULT_HIBURAN_VIDEOS));
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) && parsed.length > 0 ? parsed : JSON.parse(JSON.stringify(DEFAULT_HIBURAN_VIDEOS));
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULT_HIBURAN_VIDEOS));
        }
    }

    function saveHiburanVideosDB(list) {
        try {
            localStorage.setItem(HIBURAN_STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
            console.warn("Gagal menyimpan DB Hiburan:", e);
        }
    }

    function formatCount(n) {
        const num = Number(n || 0);
        if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
        return String(num);
    }

    function getFilteredVideos() {
        const list = getHiburanVideosDB();
        if (!currentCategoryFilter || currentCategoryFilter === "Semua") return list;
        return list.filter(v => (v.category || "").toLowerCase() === currentCategoryFilter.toLowerCase());
    }

    function ensureSharedModalsInjected() {
        if (document.getElementById("hhiHiburanPlayerModal")) return;

        const wrapper = document.createElement("div");
        wrapper.innerHTML = `
            <!-- MINI TOAST HIBURAN -->
            <div id="hhiHiburanMiniToast" style="position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:rgba(15,23,42,0.92); color:#fff; padding:9px 18px; border-radius:999px; font-size:12px; font-weight:800; z-index:10100; opacity:0; pointer-events:none; transition:opacity 0.22s ease; border:1px solid rgba(255,255,255,0.16); box-shadow:0 8px 24px rgba(0,0,0,0.4);"></div>

            <!-- FULLSCREEN MODAL PEMUTAR ALA TIKTOK & IG REELS -->
            <div id="hhiHiburanPlayerModal" class="hiburan-modal-backdrop" style="display:none;">
                <div class="hiburan-modal-dialog">
                    <button type="button" class="hiburan-modal-close-btn" id="btnCloseHiburanModal" title="Tutup Pemutar">×</button>

                    <!-- Kolom Kiri: Reels Vertical Autoplay Scroll Container -->
                    <div class="hiburan-modal-video-col">
                        <div class="hiburan-modal-feed-scroll" id="hhiHiburanModalFeed"></div>

                        <!-- Kontrol Panah Atas/Bawah di Modal (Sisi Kiri agar tidak menumpuk Rail Kanan) -->
                        <div style="position:absolute; left:14px; top:44%; transform:translateY(-50%); display:flex; flex-direction:column; gap:8px; z-index:35;">
                            <button type="button" id="btnHiburanModalPrev" class="hiburan-nav-round-btn" style="width:36px; height:36px; background:rgba(0,0,0,0.55); color:#fff; border-color:rgba(255,255,255,0.22);" title="Video Sebelumnya (↑)">▲</button>
                            <button type="button" id="btnHiburanModalNext" class="hiburan-nav-round-btn" style="width:36px; height:36px; background:rgba(0,0,0,0.55); color:#fff; border-color:rgba(255,255,255,0.22);" title="Video Berikutnya (↓)">▼</button>
                        </div>
                    </div>

                    <!-- Kolom Kanan (Desktop): Komentar Interaktif ala TikTok/IG -->
                    <div class="hiburan-modal-comments-col">
                        <div style="padding:18px 20px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:space-between; padding-right:58px;">
                            <div>
                                <div id="hhiModalSideCreator" style="font-size:14px; font-weight:900; color:#fff;">@creator</div>
                                <div id="hhiModalSideTitle" style="font-size:12px; color:#94a3b8; margin-top:2px;">Judul Video</div>
                            </div>
                            <span id="hhiModalSideCategory" style="font-size:10.5px; font-weight:800; padding:4px 10px; border-radius:999px; background:rgba(59,130,246,0.18); color:#60a5fa;">Hiburan</span>
                        </div>

                        <div style="padding:12px 20px; font-size:12px; font-weight:800; color:#cbd5e1; border-bottom:1px solid rgba(255,255,255,0.06);">
                            💬 Komentar (<span id="hhiModalSideCommentCount">0</span>)
                        </div>

                        <div id="hhiModalSideCommentsList" style="flex:1; overflow-y:auto; padding:16px 20px; display:flex; flex-direction:column; gap:10px;">
                            <!-- Injected via JS -->
                        </div>

                        <div style="padding:14px 20px; border-top:1px solid rgba(255,255,255,0.08); background:#0f172a;">
                            <div style="display:flex; gap:6px; margin-bottom:10px; flex-wrap:wrap;">
                                <button type="button" class="hhi-quick-emoji" data-emoji="🔥" style="background:rgba(255,255,255,0.08); border:none; border-radius:999px; padding:4px 10px; font-size:13px; cursor:pointer;">🔥</button>
                                <button type="button" class="hhi-quick-emoji" data-emoji="👏" style="background:rgba(255,255,255,0.08); border:none; border-radius:999px; padding:4px 10px; font-size:13px; cursor:pointer;">👏</button>
                                <button type="button" class="hhi-quick-emoji" data-emoji="😂" style="background:rgba(255,255,255,0.08); border:none; border-radius:999px; padding:4px 10px; font-size:13px; cursor:pointer;">😂</button>
                                <button type="button" class="hhi-quick-emoji" data-emoji="❤️" style="background:rgba(255,255,255,0.08); border:none; border-radius:999px; padding:4px 10px; font-size:13px; cursor:pointer;">❤️</button>
                                <button type="button" class="hhi-quick-emoji" data-emoji="🤯" style="background:rgba(255,255,255,0.08); border:none; border-radius:999px; padding:4px 10px; font-size:13px; cursor:pointer;">🤯</button>
                            </div>
                            <div style="display:flex; gap:8px;">
                                <input type="text" id="inputHiburanModalComment" placeholder="Tambahkan komentar seru..."
                                    style="flex:1; background:#1e293b; border:1px solid rgba(255,255,255,0.14); border-radius:12px; padding:10px 14px; color:#fff; font-size:12.5px; outline:none;">
                                <button type="button" id="btnSendHiburanModalComment"
                                    style="padding:0 18px; border-radius:12px; border:none; background:#2563eb; color:#fff; font-weight:800; font-size:12.5px; cursor:pointer;">
                                    Kirim
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- BOTTOM SHEET DRAWER KOMENTAR (UNTUK KLIK KOMENTAR LANGSUNG DI FEED) -->
            <div id="hhiHiburanCommentSheet" class="hiburan-comment-sheet-backdrop" style="display:none;">
                <div class="hiburan-comment-sheet-box">
                    <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:10px;">
                        <h4 style="margin:0; font-size:14px; font-weight:900;">💬 Komentar (<span id="hhiSheetCommentCount">0</span>)</h4>
                        <button type="button" id="btnCloseHiburanSheet" style="background:none; border:none; color:#94a3b8; font-size:22px; cursor:pointer; line-height:1;">&times;</button>
                    </div>
                    <div id="hhiSheetCommentsList" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:10px; min-height:140px; max-height:42vh; padding-right:4px;"></div>
                    <div style="display:flex; gap:8px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.1);">
                        <input type="text" id="inputHiburanSheetComment" placeholder="Tulis komentar kamu..."
                            style="flex:1; background:#1e293b; border:1px solid rgba(255,255,255,0.14); border-radius:10px; padding:9px 12px; color:#fff; font-size:12px; outline:none;">
                        <button type="button" id="btnSendHiburanSheetComment"
                            style="padding:0 16px; border-radius:10px; border:none; background:#2563eb; color:#fff; font-weight:800; font-size:12px; cursor:pointer;">
                            Kirim
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(wrapper);

        document.getElementById("btnCloseHiburanModal")?.addEventListener("click", closeHiburanFullscreenModal);
        document.getElementById("btnCloseHiburanSheet")?.addEventListener("click", closeHiburanCommentSheet);
        document.getElementById("hhiHiburanCommentSheet")?.addEventListener("click", (e) => {
            if (e.target.id === "hhiHiburanCommentSheet") closeHiburanCommentSheet();
        });
        document.getElementById("hhiHiburanPlayerModal")?.addEventListener("click", (e) => {
            if (e.target.id === "hhiHiburanPlayerModal") closeHiburanFullscreenModal();
        });

        // Quick emojis
        document.querySelectorAll(".hhi-quick-emoji").forEach(btn => {
            btn.addEventListener("click", () => {
                const inp = document.getElementById("inputHiburanModalComment");
                if (inp) {
                    inp.value = (inp.value + " " + btn.getAttribute("data-emoji")).trim();
                    inp.focus();
                }
            });
        });

        document.getElementById("btnSendHiburanModalComment")?.addEventListener("click", () => {
            submitHiburanComment("inputHiburanModalComment", activeModalVideoId);
        });
        document.getElementById("inputHiburanModalComment")?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                submitHiburanComment("inputHiburanModalComment", activeModalVideoId);
            }
        });

        document.getElementById("btnSendHiburanSheetComment")?.addEventListener("click", () => {
            submitHiburanComment("inputHiburanSheetComment", activeCommentTargetId);
        });
        document.getElementById("inputHiburanSheetComment")?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                submitHiburanComment("inputHiburanSheetComment", activeCommentTargetId);
            }
        });

        document.getElementById("btnHiburanModalPrev")?.addEventListener("click", () => stepScrollFeed("hhiHiburanModalFeed", -1));
        document.getElementById("btnHiburanModalNext")?.addEventListener("click", () => stepScrollFeed("hhiHiburanModalFeed", 1));
    }

    function submitHiburanComment(inputId, vidId) {
        const inp = document.getElementById(inputId);
        const text = (inp?.value || "").trim();
        if (!text || !vidId) return;

        const list = getHiburanVideosDB();
        const vid = list.find(v => v.id === vidId);
        if (!vid) return;

        if (!vid.comments) vid.comments = [];
        vid.comments.push({
            user: getCurrentActorName(),
            text: text,
            time: "Baru saja"
        });
        saveHiburanVideosDB(list);
        if (inp) inp.value = "";

        // Sync comments UI across modal & sheet & badges
        renderCommentsInto("hhiModalSideCommentsList", "hhiModalSideCommentCount", vid);
        renderCommentsInto("hhiSheetCommentsList", "hhiSheetCommentCount", vid);
        document.querySelectorAll(`.hiburan-comment-count[data-vid="${vid.id}"]`).forEach(el => {
            el.textContent = formatCount(vid.comments.length);
        });
    }

    function renderCommentsInto(listId, countId, vid) {
        const listEl = document.getElementById(listId);
        const countEl = document.getElementById(countId);
        const comments = vid?.comments || [];
        if (countEl) countEl.textContent = String(comments.length);
        if (!listEl) return;

        if (comments.length === 0) {
            listEl.innerHTML = `<div style="text-align:center; padding:28px 10px; color:#64748b; font-size:12px;">Belum ada komentar. Jadilah yang pertama berkomentar!</div>`;
            return;
        }
        listEl.innerHTML = comments.map(c => `
            <div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07); border-radius:12px; padding:10px 12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                    <span style="font-size:11.5px; font-weight:800; color:#60a5fa;">${escapeHtml(c.user || "Peserta")}</span>
                    <span style="font-size:10px; color:#64748b;">${escapeHtml(c.time || "Baru saja")}</span>
                </div>
                <div style="font-size:12px; color:#e2e8f0; line-height:1.4;">${escapeHtml(c.text)}</div>
            </div>
        `).join("");
    }

    function openHiburanCommentSheet(vidId) {
        ensureSharedModalsInjected();
        activeCommentTargetId = vidId;
        const vid = getHiburanVideosDB().find(v => v.id === vidId);
        renderCommentsInto("hhiSheetCommentsList", "hhiSheetCommentCount", vid);
        const sheet = document.getElementById("hhiHiburanCommentSheet");
        if (sheet) sheet.style.display = "flex";
    }

    function closeHiburanCommentSheet() {
        const sheet = document.getElementById("hhiHiburanCommentSheet");
        if (sheet) sheet.style.display = "none";
    }

    function playVideoSafely(videoEl, slideEl) {
        if (!videoEl) return;
        videoEl.muted = globalMuted;
        const p = videoEl.play();
        if (p && typeof p.then === "function") {
            p.then(() => {
                slideEl?.classList.remove("is-paused");
            }).catch(() => {
                // Fallback ke muted jika kebijakan autoplay browser memblokir audio unmuted
                globalMuted = true;
                videoEl.muted = true;
                syncAllSoundIcons();
                videoEl.play().then(() => {
                    slideEl?.classList.remove("is-paused");
                }).catch(() => {});
            });
        }
    }

    function syncAllSoundIcons() {
        document.querySelectorAll(".hiburan-sound-icon").forEach(ic => {
            ic.textContent = globalMuted ? "🔇" : "🔊";
        });
        document.querySelectorAll(".hiburan-sound-label").forEach(lb => {
            lb.textContent = globalMuted ? "Mute" : "Suara";
        });
        document.querySelectorAll(".hiburan-slide-video").forEach(v => {
            v.muted = globalMuted;
        });
    }

    function buildSlideElement(vid, idx, total, isInsideModal) {
        const slide = document.createElement("div");
        slide.className = "hiburan-slide-item";
        slide.setAttribute("data-id", vid.id);
        slide.setAttribute("data-index", String(idx));

        const commentsLen = (vid.comments || []).length;

        slide.innerHTML = `
            <video class="hiburan-slide-video" src="${escapeHtml(vid.videoUrl)}" loop playsinline preload="auto"></video>
            <div class="hiburan-top-gradient"></div>
            <div class="hiburan-bottom-gradient"></div>

            <div class="hiburan-badge-top">
                <span class="hiburan-live-tag">
                    <span>🎬</span>
                    <span>${escapeHtml(vid.category || "Hiburan")}</span>
                </span>
                ${!isInsideModal ? `
                    <button type="button" class="hiburan-expand-btn btn-open-modal-player" title="Buka Modal Pemutaran Layar Penuh ala TikTok/Reels">
                        ⛶ Modal Reels
                    </button>
                ` : `<span></span>`}
            </div>

            <div class="hiburan-pause-indicator">▶</div>

            <!-- Bottom Left Info -->
            <div class="hiburan-overlay-info">
                <div class="hiburan-creator-row">
                    <span class="hiburan-creator-handle">${escapeHtml(vid.handle || "@hhi.creator")}</span>
                    <span style="color:#38bdf8; font-weight:900; font-size:12px;">✓</span>
                    <button type="button" class="hiburan-follow-pill ${vid.isFollowing ? "following" : ""}">
                        ${vid.isFollowing ? "Mengikuti" : "+ Ikuti"}
                    </button>
                </div>
                <div class="hiburan-title-text">${escapeHtml(vid.title)}</div>
                <div class="hiburan-desc-text">${escapeHtml(vid.description || "")}</div>
                <div class="hiburan-audio-marquee">
                    <span>🎵</span>
                    <span>${escapeHtml(vid.audioTitle || "Original Sound • HHI")}</span>
                </div>
            </div>

            <!-- Right Vertical Rail (TikTok / IG Reels) -->
            <div class="hiburan-actions-rail">
                <div class="hiburan-avatar-follow-wrap">
                    <img src="${escapeHtml(vid.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=80")}" alt="Avatar" class="hiburan-avatar-circle">
                    <button type="button" class="hiburan-avatar-plus ${vid.isFollowing ? "following" : ""}" title="Ikuti Kreator">${vid.isFollowing ? "✓" : "+"}</button>
                </div>

                <button type="button" class="hiburan-action-btn btn-hiburan-like ${vid.isLiked ? "liked" : ""}" title="Sukai Video">
                    <div class="hiburan-icon-circle">${vid.isLiked ? "❤️" : "🤍"}</div>
                    <span class="hiburan-like-count" data-vid="${vid.id}">${formatCount(vid.likes || 0)}</span>
                </button>

                <button type="button" class="hiburan-action-btn btn-hiburan-comment" title="Komentar">
                    <div class="hiburan-icon-circle">💬</div>
                    <span class="hiburan-comment-count" data-vid="${vid.id}">${formatCount(commentsLen)}</span>
                </button>

                <button type="button" class="hiburan-action-btn btn-hiburan-bookmark ${vid.isBookmarked ? "bookmarked" : ""}" title="Simpan ke Favorit">
                    <div class="hiburan-icon-circle">🔖</div>
                    <span class="hiburan-bookmark-count" data-vid="${vid.id}">${formatCount(vid.bookmarks || 0)}</span>
                </button>

                <button type="button" class="hiburan-action-btn btn-hiburan-sound" title="Suara / Mute">
                    <div class="hiburan-icon-circle hiburan-sound-icon">${globalMuted ? "🔇" : "🔊"}</div>
                    <span class="hiburan-sound-label">${globalMuted ? "Mute" : "Suara"}</span>
                </button>

                <button type="button" class="hiburan-action-btn btn-hiburan-share" title="Bagikan">
                    <div class="hiburan-icon-circle">↗️</div>
                    <span>Bagi</span>
                </button>

                <div class="hiburan-music-disc" title="Audio Asli">🎵</div>
            </div>

            <div class="hiburan-progress-track" title="Geser durasi">
                <div class="hiburan-progress-fill"></div>
            </div>
        `;

        const videoEl = slide.querySelector("video");
        const progressTrack = slide.querySelector(".hiburan-progress-track");
        const progressFill = slide.querySelector(".hiburan-progress-fill");

        videoEl.addEventListener("timeupdate", () => {
            if (!videoEl.duration) return;
            const pct = (videoEl.currentTime / videoEl.duration) * 100;
            if (progressFill) progressFill.style.width = `${pct}%`;
        });

        progressTrack.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!videoEl.duration) return;
            const rect = progressTrack.getBoundingClientRect();
            const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            videoEl.currentTime = frac * videoEl.duration;
        });

        // Tap video: single tap Play/Pause, double tap Like burst
        let lastTap = 0;
        let singleTapTimer = null;
        slide.addEventListener("click", (e) => {
            if (e.target.closest("button") || e.target.closest(".hiburan-progress-track")) return;
            const now = Date.now();
            if (now - lastTap < 270) {
                clearTimeout(singleTapTimer);
                lastTap = 0;
                // Double tap heart burst!
                const heart = document.createElement("div");
                heart.className = "hiburan-heart-burst";
                heart.textContent = "❤️";
                slide.appendChild(heart);
                setTimeout(() => heart.remove(), 750);
                toggleLikeVideo(vid.id, true);
            } else {
                lastTap = now;
                singleTapTimer = setTimeout(() => {
                    if (videoEl.paused) {
                        playVideoSafely(videoEl, slide);
                    } else {
                        videoEl.pause();
                        slide.classList.add("is-paused");
                    }
                }, 230);
            }
        });

        slide.querySelector(".btn-hiburan-like")?.addEventListener("click", () => toggleLikeVideo(vid.id));
        slide.querySelector(".btn-hiburan-bookmark")?.addEventListener("click", () => toggleBookmarkVideo(vid.id));
        slide.querySelector(".btn-hiburan-sound")?.addEventListener("click", () => {
            globalMuted = !globalMuted;
            syncAllSoundIcons();
        });
        slide.querySelector(".btn-hiburan-share")?.addEventListener("click", () => {
            if (navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href).catch(() => {});
            }
            notifyUser("Tautan Disalin", `Video "${vid.title}" siap dibagikan!`);
        });

        slide.querySelector(".btn-hiburan-comment")?.addEventListener("click", () => {
            if (isInsideModal && window.innerWidth > 860) {
                document.getElementById("inputHiburanModalComment")?.focus();
            } else {
                openHiburanCommentSheet(vid.id);
            }
        });

        const toggleFollowHandler = () => toggleFollowCreator(vid.id);
        slide.querySelector(".hiburan-follow-pill")?.addEventListener("click", toggleFollowHandler);
        slide.querySelector(".hiburan-avatar-plus")?.addEventListener("click", toggleFollowHandler);

        slide.querySelector(".btn-open-modal-player")?.addEventListener("click", () => {
            openHiburanFullscreenModal(vid.id);
        });

        return slide;
    }

    function toggleLikeVideo(vidId, forceLikeOnly) {
        const list = getHiburanVideosDB();
        const vid = list.find(v => v.id === vidId);
        if (!vid) return;
        if (forceLikeOnly && vid.isLiked) return;

        vid.isLiked = forceLikeOnly ? true : !vid.isLiked;
        vid.likes = vid.isLiked ? (vid.likes || 0) + 1 : Math.max(0, (vid.likes || 1) - 1);
        saveHiburanVideosDB(list);

        document.querySelectorAll(`.hiburan-slide-item[data-id="${vidId}"] .btn-hiburan-like`).forEach(btn => {
            btn.classList.toggle("liked", vid.isLiked);
            const icon = btn.querySelector(".hiburan-icon-circle");
            if (icon) icon.textContent = vid.isLiked ? "❤️" : "🤍";
        });
        document.querySelectorAll(`.hiburan-like-count[data-vid="${vidId}"]`).forEach(el => {
            el.textContent = formatCount(vid.likes);
        });
    }

    function toggleBookmarkVideo(vidId) {
        const list = getHiburanVideosDB();
        const vid = list.find(v => v.id === vidId);
        if (!vid) return;
        vid.isBookmarked = !vid.isBookmarked;
        vid.bookmarks = vid.isBookmarked ? (vid.bookmarks || 0) + 1 : Math.max(0, (vid.bookmarks || 1) - 1);
        saveHiburanVideosDB(list);

        document.querySelectorAll(`.hiburan-slide-item[data-id="${vidId}"] .btn-hiburan-bookmark`).forEach(btn => {
            btn.classList.toggle("bookmarked", vid.isBookmarked);
        });
        document.querySelectorAll(`.hiburan-bookmark-count[data-vid="${vidId}"]`).forEach(el => {
            el.textContent = formatCount(vid.bookmarks);
        });
        notifyUser(vid.isBookmarked ? "Disimpan" : "Dihapus dari Simpanan", vid.title);
    }

    function toggleFollowCreator(vidId) {
        const list = getHiburanVideosDB();
        const vid = list.find(v => v.id === vidId);
        if (!vid) return;
        vid.isFollowing = !vid.isFollowing;
        saveHiburanVideosDB(list);

        document.querySelectorAll(`.hiburan-slide-item[data-id="${vidId}"] .hiburan-follow-pill`).forEach(btn => {
            btn.classList.toggle("following", vid.isFollowing);
            btn.textContent = vid.isFollowing ? "Mengikuti" : "+ Ikuti";
        });
        document.querySelectorAll(`.hiburan-slide-item[data-id="${vidId}"] .hiburan-avatar-plus`).forEach(btn => {
            btn.classList.toggle("following", vid.isFollowing);
            btn.textContent = vid.isFollowing ? "✓" : "+";
        });
    }

    function setupObserverForFeed(feedEl, onActiveSlideChange, isModal) {
        if (!feedEl) return;
        if (isModal && modalObserver) modalObserver.disconnect();
        if (!isModal && feedObserver) feedObserver.disconnect();

        const obs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const slide = entry.target;
                const videoEl = slide.querySelector("video");
                if (entry.isIntersecting) {
                    playVideoSafely(videoEl, slide);
                    if (typeof onActiveSlideChange === "function") {
                        onActiveSlideChange(slide);
                    }
                } else {
                    if (videoEl) {
                        videoEl.pause();
                        slide.classList.add("is-paused");
                    }
                }
            });
        }, { root: feedEl, threshold: 0.62 });

        feedEl.querySelectorAll(".hiburan-slide-item").forEach(sl => obs.observe(sl));
        if (isModal) modalObserver = obs;
        else feedObserver = obs;
    }

    function stepScrollFeed(feedId, delta) {
        const feedEl = document.getElementById(feedId);
        if (!feedEl) return;
        const h = feedEl.clientHeight || 500;
        feedEl.scrollBy({ top: delta * h, behavior: "smooth" });
    }

    function renderHiburanCategoryPills(containerId, onFilterChange) {
        const wrap = document.getElementById(containerId);
        if (!wrap) return;
        const categories = ["Semua", "Edukasi Santai", "Podcast & Opini", "Fun Fact", "Behind The Scene", "Vlog Kampus"];
        wrap.innerHTML = "";
        categories.forEach(cat => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `hiburan-cat-pill ${currentCategoryFilter === cat ? "active" : ""}`;
            btn.textContent = cat === "Semua" ? "🔥 Untuk Kamu" : cat;
            btn.addEventListener("click", () => {
                currentCategoryFilter = cat;
                renderHiburanCategoryPills(containerId, onFilterChange);
                if (typeof onFilterChange === "function") onFilterChange();
            });
            wrap.appendChild(btn);
        });
    }

    function initHiburanFeed(config) {
        ensureSharedModalsInjected();
        activeFeedInstanceConfig = config;
        const feedEl = document.getElementById(config.feedId);
        if (!feedEl) return;

        if (config.categoryContainerId) {
            renderHiburanCategoryPills(config.categoryContainerId, () => initHiburanFeed(config));
        }

        const videos = getFilteredVideos();
        feedEl.innerHTML = "";

        if (videos.length === 0) {
            feedEl.innerHTML = `
                <div style="height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; color:#94a3b8; gap:8px; padding:24px; text-align:center;">
                    <span style="font-size:38px;">🎬</span>
                    <b style="color:#fff; font-size:14px;">Belum Ada Video Di Kategori Ini</b>
                </div>
            `;
            return;
        }

        videos.forEach((vid, idx) => {
            feedEl.appendChild(buildSlideElement(vid, idx, videos.length, false));
        });

        const counterEl = config.counterId ? document.getElementById(config.counterId) : null;
        if (counterEl) counterEl.textContent = `1 / ${videos.length}`;

        setupObserverForFeed(feedEl, (activeSlide) => {
            const idx = parseInt(activeSlide.getAttribute("data-index") || "0", 10);
            if (counterEl) counterEl.textContent = `${idx + 1} / ${videos.length}`;
        }, false);

        // Pastikan slide pertama langsung autoplay begitu halaman Hiburan dibuka
        const firstSlide = feedEl.querySelector(".hiburan-slide-item");
        if (firstSlide) {
            setTimeout(() => {
                playVideoSafely(firstSlide.querySelector("video"), firstSlide);
            }, 60);
        }

        // Bind desktop prev/next buttons once
        if (config.prevBtnId) {
            const prevBtn = document.getElementById(config.prevBtnId);
            if (prevBtn) prevBtn.onclick = () => stepScrollFeed(config.feedId, -1);
        }
        if (config.nextBtnId) {
            const nextBtn = document.getElementById(config.nextBtnId);
            if (nextBtn) nextBtn.onclick = () => stepScrollFeed(config.feedId, 1);
        }
        if (config.openModalBtnId) {
            const openBtn = document.getElementById(config.openModalBtnId);
            if (openBtn) {
                openBtn.onclick = () => {
                    const firstId = videos[0]?.id || "hib_1";
                    openHiburanFullscreenModal(firstId);
                };
            }
        }
    }

    function pauseHiburanFeed(feedId) {
        const feedEl = document.getElementById(feedId);
        if (!feedEl) return;
        feedEl.querySelectorAll("video").forEach(v => v.pause());
    }

    function openHiburanFullscreenModal(startVideoId) {
        ensureSharedModalsInjected();
        // Pause background feed videos
        if (activeFeedInstanceConfig?.feedId) {
            pauseHiburanFeed(activeFeedInstanceConfig.feedId);
        }

        const modal = document.getElementById("hhiHiburanPlayerModal");
        const modalFeed = document.getElementById("hhiHiburanModalFeed");
        if (!modal || !modalFeed) return;

        const videos = getFilteredVideos();
        modalFeed.innerHTML = "";
        videos.forEach((vid, idx) => {
            modalFeed.appendChild(buildSlideElement(vid, idx, videos.length, true));
        });

        modal.style.display = "flex";

        const startIdx = Math.max(0, videos.findIndex(v => v.id === startVideoId));
        const targetVid = videos[startIdx] || videos[0];
        if (targetVid) updateModalSideCommentsHeader(targetVid);

        setupObserverForFeed(modalFeed, (activeSlide) => {
            const vidId = activeSlide.getAttribute("data-id");
            const vObj = getHiburanVideosDB().find(v => v.id === vidId);
            if (vObj) updateModalSideCommentsHeader(vObj);
        }, true);

        setTimeout(() => {
            const targetSlide = modalFeed.querySelector(`.hiburan-slide-item[data-index="${startIdx}"]`);
            if (targetSlide) {
                targetSlide.scrollIntoView({ behavior: "instant" });
                playVideoSafely(targetSlide.querySelector("video"), targetSlide);
            }
        }, 50);
    }

    function updateModalSideCommentsHeader(vid) {
        activeModalVideoId = vid.id;
        const creatorEl = document.getElementById("hhiModalSideCreator");
        const titleEl = document.getElementById("hhiModalSideTitle");
        const catEl = document.getElementById("hhiModalSideCategory");
        if (creatorEl) creatorEl.textContent = vid.handle || vid.author || "@hhi";
        if (titleEl) titleEl.textContent = vid.title || "";
        if (catEl) catEl.textContent = vid.category || "Hiburan";
        renderCommentsInto("hhiModalSideCommentsList", "hhiModalSideCommentCount", vid);
    }

    function closeHiburanFullscreenModal() {
        const modal = document.getElementById("hhiHiburanPlayerModal");
        const modalFeed = document.getElementById("hhiHiburanModalFeed");
        if (modalFeed) modalFeed.querySelectorAll("video").forEach(v => v.pause());
        if (modal) modal.style.display = "none";
        // Resume main feed active video
        if (activeFeedInstanceConfig?.feedId) {
            const feedEl = document.getElementById(activeFeedInstanceConfig.feedId);
            if (feedEl) {
                const slides = Array.from(feedEl.querySelectorAll(".hiburan-slide-item"));
                const top = feedEl.scrollTop;
                const h = feedEl.clientHeight || 500;
                const idx = Math.min(slides.length - 1, Math.max(0, Math.round(top / h)));
                if (slides[idx]) playVideoSafely(slides[idx].querySelector("video"), slides[idx]);
            }
        }
    }

    // Keyboard navigation ↑ / ↓ saat modal fullscreen terbuka
    document.addEventListener("keydown", (e) => {
        const modal = document.getElementById("hhiHiburanPlayerModal");
        if (!modal || modal.style.display !== "flex") return;
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            stepScrollFeed("hhiHiburanModalFeed", 1);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            stepScrollFeed("hhiHiburanModalFeed", -1);
        } else if (e.key === "Escape") {
            closeHiburanFullscreenModal();
        }
    });

    global.HHIHiburan = {
        initFeed: initHiburanFeed,
        pauseFeed: pauseHiburanFeed,
        openModal: openHiburanFullscreenModal,
        closeModal: closeHiburanFullscreenModal
    };
})(window);
