// ==========================================================================
// LOGIKA SUPER ADMIN PORTAL - HILAL HILMAWAN INSTITUTE
// Pure Vanilla JavaScript (Tanpa Framework)
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    const USERS_KEY = "HHI_USERS_DATABASE";
    const KURIKULUM_KEY = "hhi_kurikulum_db_v4";
    const VIDEOS_KEY = "hhi_videos_db_v3";
    const THEME_KEY = "hhi_theme_preference";
    let hasLoadedSupabaseUsers = false;

    // ================= 1. PENGELOLA TEMA (GELAP / TERANG) =================
    // Dikelola terpusat dan sinkron oleh AuthGuard v2.1
    if (typeof AuthGuard !== "undefined" && typeof AuthGuard.applyTheme === "function") {
        AuthGuard.applyTheme();
    }

    // ================= 2. SEED DEFAULT USERS DATABASE =================
    function getUsersDB() {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            let users = [];
            const defaultSeedUsers = [
                { id: "usr_admin", nama: "Super Admin", namaLengkap: "Super Admin HHI, M.Kom.", username: "admin", password: "admin123", email: "admin@hilal.institute", role: "Admin", status: "Aktif", joinedAt: "2026-01-01", angkatan: "Master", noTlp: "0812-0000-0000", alamat: "Jakarta, Indonesia", alamatDomisili: "Kuningan, Jakarta Selatan, DKI Jakarta" },
                { id: "usr_mentor_1", nama: "Ir. H Badra", namaLengkap: "Ir. H Badra, M.Cs.", username: "mentor", password: "mentor123", email: "mentor@hilal.institute", role: "Mentor", status: "Aktif", alamat: "Indramayu, Indonesia", alamatDomisili: "Jl. MT Haryono No. 12, Indramayu, Jawa Barat", noTlp: "0812-3456-7890", cvLink: "#", cvName: "CV_Badra.pdf", portfolioLink: "#", portfolioName: "Portfolio_Badra.pdf", joinedAt: "2026-02-15", angkatan: "Pengampu" },
                { id: "usr_student_1", nama: "Hilal Hilmawan", namaLengkap: "Hilal Hilmawan", username: "peserta", password: "peserta123", email: "hilal@student.hilal.institute", role: "Peserta", status: "Aktif", alamat: "Indramayu, Indonesia", alamatDomisili: "Sindang, Indramayu, Jawa Barat", noTlp: "0813-9876-5432", joinedAt: "2026-03-01", angkatan: "Angkatan 7" },
                {
                    id: "usr_mentor_ahmad",
                    nama: "Ahmad Subari",
                    namaLengkap: "Ahmad Subari, S.Pd., M.T.",
                    username: "ahmadsubari",
                    password: "password123",
                    email: "ahmad@example.com",
                    role: "Mentor",
                    status: "pending_approval",
                    alamat: "Jakarta, Indonesia",
                    alamatDomisili: "Jl. Merdeka No. 123, Jakarta Pusat, DKI Jakarta",
                    noTlp: "08123456789",
                    cvLink: "#",
                    cvName: "CV_Ahmad.pdf",
                    portfolioLink: "#",
                    portfolioName: "Portfolio_Ahmad.pdf",
                    joinedAt: "2026-11-20",
                    angkatan: "Angkatan 5",
                    angkatanDetail: "Angkatan 5"
                },
                {
                    id: "usr_mentor_siti",
                    nama: "Siti Aminah",
                    namaLengkap: "Siti Aminah, M.Pd.",
                    username: "sitiaminah",
                    password: "siti123",
                    email: "siti@example.com",
                    role: "Mentor",
                    status: "pending_approval",
                    alamat: "Bandung, Indonesia",
                    alamatDomisili: "Jl. Riau No. 45, Bandung, Jawa Barat",
                    noTlp: "08987654321",
                    cvLink: "#",
                    cvName: "CV_Siti.pdf",
                    portfolioLink: "#",
                    portfolioName: "Portfolio_Siti.pdf",
                    joinedAt: "2026-11-21",
                    angkatan: "Pengajar Tetap",
                    angkatanDetail: "Pengajar Tetap"
                },
                {
                    id: "usr_mentor_rian",
                    nama: "Rian Pratama",
                    namaLengkap: "Rian Pratama, S.Kom.",
                    username: "rian_pratama",
                    password: "rian123",
                    email: "rian@example.com",
                    role: "Mentor",
                    status: "Aktif",
                    alamat: "Jakarta, Indonesia",
                    alamatDomisili: "Tebet, Jakarta Selatan",
                    noTlp: "08123344556",
                    joinedAt: "2026-11-05",
                    angkatan: "Angkatan 5"
                },
                {
                    id: "usr_student_nurhaliza",
                    nama: "Siti Nurhaliza",
                    namaLengkap: "Siti Nurhaliza",
                    username: "siti_nurhaliza",
                    password: "siti123",
                    email: "nurhaliza@academy.id",
                    role: "Peserta",
                    status: "Nonaktif",
                    alamat: "Jakarta, Indonesia",
                    alamatDomisili: "Kemang, Jakarta Selatan",
                    noTlp: "08129988776",
                    joinedAt: "2026-11-10",
                    angkatan: "Angkatan 5"
                },
                {
                    id: "usr_mentor_budi",
                    nama: "Dr. Budi Santoso",
                    namaLengkap: "Dr. Budi Santoso, M.Sc.",
                    username: "dr_budi_santoso",
                    password: "budi123",
                    email: "budi@academy.id",
                    role: "Mentor",
                    status: "Aktif",
                    alamat: "Jakarta, Indonesia",
                    alamatDomisili: "Menteng, Jakarta Pusat",
                    noTlp: "08123344111",
                    joinedAt: "2026-10-12",
                    angkatan: "Pengajar Tetap"
                }
            ];

            if (!raw) {
                if (window.IS_ZERO_STATE) {
                    return [];
                }
                localStorage.setItem(USERS_KEY, JSON.stringify(defaultSeedUsers));
                return defaultSeedUsers;
            } else {
                users = JSON.parse(raw);
                // ZERO_STATE: Filter keras akun dummy dari cache localStorage
                if (window.IS_ZERO_STATE) {
                    const DUMMY_IDS = new Set(["usr_mentor_ahmad", "usr_mentor_siti", "usr_mentor_rian", "usr_mentor_budi"]);
                    const DUMMY_USERNAMES = new Set(["ahmadsubari", "sitiaminah", "rianpratama", "budisantoso"]);
                    return users.filter(u =>
                        !DUMMY_IDS.has(u.id) &&
                        !DUMMY_USERNAMES.has((u.username || "").toLowerCase())
                    );
                }
                if (!window.IS_ZERO_STATE && !hasLoadedSupabaseUsers) {
                    let modified = false;
                    defaultSeedUsers.forEach(sm => {
                        if (!users.some(u => u.username === sm.username)) {
                            users.push(sm);
                            modified = true;
                        }
                    });
                    if (modified) {
                        localStorage.setItem(USERS_KEY, JSON.stringify(users));
                    }
                }
                return users;
            }
        } catch (e) {
            console.error("Gagal membaca users DB:", e);
            return [];
        }
    }

    function saveUsersDB(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function normalizeSupabaseUser(user) {
        const roleValue = String(user.role || "peserta").trim().toLowerCase();
        const role = roleValue === "admin" ? "Admin" : roleValue === "mentor" ? "Mentor" : "Peserta";
        const portfolioUrl = user.portfolio_url || user.portfolioLink || user.cvLink || "";
        const fullName = user.full_name || user.namaLengkap || user.nama || user.username || "Pengguna";
        return {
            ...user,
            nama: fullName,
            namaLengkap: fullName,
            role,
            status: String(user.status || "Aktif").trim(),
            noTlp: user.phone || user.noTlp || "",
            alamat: user.address || user.alamat || "",
            alamatDomisili: user.address || user.alamatDomisili || user.alamat || "",
            angkatan: user.angkatan || "",
            joinedAt: user.created_at ? String(user.created_at).slice(0, 10) : (user.joinedAt || ""),
            cvLink: portfolioUrl,
            cvName: user.cvName || (portfolioUrl ? "CV / Portofolio" : ""),
            portfolio_url: portfolioUrl,
            portfolioLink: portfolioUrl,
            portfolioName: user.portfolioName || (portfolioUrl ? "CV / Portofolio" : "")
        };
    }

    async function syncUsersFromSupabase() {
        if (typeof CloudService === "undefined" || typeof CloudService.fetchUsersFromSupabase !== "function") return false;
        try {
            const rows = await CloudService.fetchUsersFromSupabase({ localFallback: false });
            if (!Array.isArray(rows)) return false;
            hasLoadedSupabaseUsers = true;
            saveUsersDB(rows.map(normalizeSupabaseUser));
            refreshDashboardStats();
            if (document.getElementById("viewApproval")?.style.display !== "none") renderApprovalQueue();
            if (document.getElementById("viewUsers")?.style.display !== "none") renderMasterUsersTable();
            return true;
        } catch (error) {
            console.warn("[Admin] Gagal sinkronisasi pengguna dari Supabase:", error);
            return false;
        }
    }

    // ================= 3. NAVIGASI TAB VIEW & RESPONSIVE MOBILE DRAWER =================
    // Fungsi pengendali off-canvas sidebar drawer mobile
    window.toggleMobileSidebar = function () {
        const sidebar = document.getElementById("adminSidebar");
        const backdrop = document.getElementById("sidebarBackdrop");
        if (!sidebar) return;
        const isOpen = sidebar.classList.toggle("mobile-open");
        if (backdrop) {
            backdrop.classList.toggle("active", isOpen);
        }
        document.body.style.overflow = isOpen ? "hidden" : "";
    };

    window.closeMobileSidebar = function () {
        const sidebar = document.getElementById("adminSidebar");
        const backdrop = document.getElementById("sidebarBackdrop");
        if (sidebar) sidebar.classList.remove("mobile-open");
        if (backdrop) backdrop.classList.remove("active");
        document.body.style.overflow = "";
    };

    // Sinkronisasi Switch Tema Gelap / Terang Global
    window.toggleThemeGlobal = function () {
        if (typeof AuthGuard !== "undefined" && typeof AuthGuard.toggleTheme === "function") {
            AuthGuard.toggleTheme();
        } else {
            const current = localStorage.getItem(THEME_KEY) || "light";
            const nextTheme = (current === "dark" || current === "classic-dark") ? "light" : "dark";
            localStorage.setItem(THEME_KEY, nextTheme);
            localStorage.setItem("hhi_theme_preference", nextTheme);
            document.documentElement.setAttribute("data-theme", nextTheme);
            document.body.classList.toggle("theme-dark", nextTheme === "dark");
            document.body.classList.toggle("theme-light", nextTheme !== "dark");
            const icons = document.querySelectorAll("#themeToggleIcon, #themeToggleIconMobile, .theme-icon");
            icons.forEach(ic => ic.textContent = nextTheme === "dark" ? "â˜€ï¸" : "ðŸŒ™");
        }
    };

    // Listener tombol tema desktop dan mobile (hindari double-bind bila AuthGuard aktif)
    const btnAdminThemeToggle = document.getElementById("btnAdminThemeToggle");
    if (btnAdminThemeToggle && typeof AuthGuard === "undefined") {
        btnAdminThemeToggle.addEventListener("click", () => {
            window.toggleThemeGlobal();
        });
    }

    // Auto-tutup sidebar jika viewport kembali ke ukuran desktop (> 1024px)
    window.addEventListener("resize", () => {
        if (window.innerWidth > 1024) {
            window.closeMobileSidebar();
        }
    });

    const navItems = [
        { btn: document.getElementById("navAdminDashboard"), view: document.getElementById("viewDashboard") },
        { btn: document.getElementById("navAdminApproval"), view: document.getElementById("viewApproval") },
        { btn: document.getElementById("navAdminUsers"), view: document.getElementById("viewUsers") },
        { btn: document.getElementById("navAdminKurikulum"), view: document.getElementById("viewKurikulum") },
        { btn: document.getElementById("navAdminNotifikasi"), view: document.getElementById("viewNotifikasi") },
        { btn: document.getElementById("navAdminExplore"), view: document.getElementById("viewExplore") },
        { btn: document.getElementById("navAdminCloud"), view: document.getElementById("viewCloud") },
        { btn: document.getElementById("navAdminProfil"), view: document.getElementById("viewProfil") }
    ];

    window.switchAdminSection = function (viewId) {
        // Otomatis tutup drawer di mobile saat memilih menu navigasi
        window.closeMobileSidebar();

        const builderView = document.getElementById("viewDedicatedBuilderSoal");
        if (builderView) builderView.style.display = "none";

        navItems.forEach(item => {
            if (item.btn && item.view) {
                if (item.view.id === viewId) {
                    item.btn.classList.add("active");
                    item.view.style.display = "block";
                } else {
                    item.btn.classList.remove("active");
                    item.view.style.display = "none";
                }
            }
        });
        window.scrollTo({ top: 0, behavior: "smooth" });

        // Refresh dynamic view contents
        if (viewId === "viewDashboard") refreshDashboardStats();
        if (viewId === "viewApproval") {
            renderApprovalQueue();
            syncUsersFromSupabase();
        }
        if (viewId === "viewUsers") {
            renderMasterUsersTable();
            syncUsersFromSupabase();
        }
        if (viewId === "viewNotifikasi") renderPusatNotifikasiView();
        if (viewId === "viewKurikulum") {
            const listEl = document.getElementById("kurikulumViewList");
            const detailEl = document.getElementById("kurikulumViewDetail");
            if (listEl && detailEl) {
                listEl.style.display = "block";
                detailEl.style.display = "none";
            }
            currentActiveDetailClassId = null;
            if (typeof renderKelolaKelasCards === "function") {
                renderKelolaKelasCards();
            }
            if (typeof switchPusatKurikulumTab === "function") {
                switchPusatKurikulumTab(currentActivePusatTab || "tabKelas");
            } else if (typeof renderKurikulumAdminTable === "function") {
                renderKurikulumAdminTable();
            }
        }
        if (viewId === "viewExplore") renderExploreModerationGrid();
        if (viewId === "viewCloud") {
            if (typeof loadWebsiteConfig === "function") loadWebsiteConfig();
            else loadCloudConfigInputs();
        }
        if (viewId === "viewProfil") {
            if (typeof loadAdminProfileView === "function") loadAdminProfileView();
        }
    };

    navItems.forEach(item => {
        if (item.btn && item.view) {
            item.btn.addEventListener("click", () => switchAdminSection(item.view.id));
        }
    });

    // ================= 4. DASHBOARD STATS REFRESH =================
    function refreshDashboardStats() {
        const users = getUsersDB();
        const isMentorPending = (u) => (u.role || "").toLowerCase() === "mentor" && ["pending_approval", "pending"].includes((u.status || "").toLowerCase());
        const pendingMentors = users.filter(isMentorPending);

        let classes = [];
        try {
            const rawK = localStorage.getItem(KURIKULUM_KEY);
            if (rawK) classes = JSON.parse(rawK).classes || [];
        } catch (e) { }

        const reels = getVideosDB();
        const pendingReels = reels.filter(v => (v.status || "approved") === "pending");

        const statTotalUsers = document.getElementById("statAdminTotalUsers");
        const statPendingMentor = document.getElementById("statAdminPendingMentor");
        const statTotalClasses = document.getElementById("statAdminTotalClasses");
        const statTotalReels = document.getElementById("statAdminTotalReels");
        const badgePending = document.getElementById("badgePendingMentorCount");
        const badgeUsers = document.getElementById("badgeSidebarTotalUsersCount");
        const badgeReels = document.getElementById("badgeSidebarTotalReelsCount");

        if (statTotalUsers) statTotalUsers.textContent = users.length;
        if (statPendingMentor) statPendingMentor.textContent = pendingMentors.length;
        if (badgePending) {
            badgePending.textContent = pendingMentors.length;
            badgePending.style.display = pendingMentors.length > 0 ? "inline-block" : "none";
        }
        if (badgeUsers) badgeUsers.textContent = users.length;
        if (badgeReels) {
            badgeReels.textContent = pendingReels.length;
            badgeReels.style.display = pendingReels.length > 0 ? "inline-block" : "none";
        }
        if (statTotalClasses) statTotalClasses.textContent = classes.length;
        if (statTotalReels) statTotalReels.textContent = pendingReels.length;

        // Status Dinamis Antrean Approval Mentor
        const statPendingStatusText = document.getElementById("statPendingStatusText");
        if (statPendingStatusText) {
            if (pendingMentors.length > 0) {
                statPendingStatusText.textContent = "â— Butuh Tindakan";
                statPendingStatusText.style.color = "#ef4444";
            } else {
                statPendingStatusText.textContent = "â— Semua Terverifikasi";
                statPendingStatusText.style.color = "#10b981";
            }
        }

        // Render Tabel Statistik Belajar di Dasbor jika kontainer tersedia
        const tbodyDashboardLearningStats = document.getElementById("tbodyDashboardLearningStats");
        if (tbodyDashboardLearningStats && tbodyDashboardLearningStats.children.length === 0) {
            if (classes.length > 0) {
                tbodyDashboardLearningStats.innerHTML = classes.slice(0, 4).map(c => `
                    <tr>
                        <td>
                            <div style="font-weight:800; color:var(--text-main); font-size:12.5px;">${escapeHtml(c.title || c.nama || 'Kelas HHI')}</div>
                            <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(c.mentor || 'Pengampu')} â€¢ ${escapeHtml(c.code || 'KLS-01')}</div>
                        </td>
                        <td>
                            <span style="font-weight:800; color:var(--text-main);">ðŸ‘¥ ${c.studentsCount || (c.students ? c.students.length : 24)} Siswa</span>
                        </td>
                        <td>
                            <span style="font-weight:900; color:#2563eb;">86.5 / 100</span>
                        </td>
                        <td>
                            <div style="display:flex; align-items:center; gap:8px;">
                                <div style="flex:1; height:6px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
                                    <div style="width:78%; height:100%; background:#10b981; border-radius:999px;"></div>
                                </div>
                                <span style="font-size:11px; font-weight:800; color:#10b981;">78%</span>
                            </div>
                        </td>
                        <td>
                            <span style="font-size:10.5px; font-weight:800; color:#10b981; background:rgba(16,185,129,0.12); padding:3px 8px; border-radius:999px;">${c.status || 'Published'}</span>
                        </td>
                        <td>
                            <button type="button" onclick="openKurikulumDetailClass('${c.id}')" style="background:var(--primary-soft); color:var(--primary); border:1px solid rgba(37,99,235,0.2); padding:5px 10px; border-radius:7px; font-size:11px; font-weight:800; cursor:pointer;">
                                Pantau
                            </button>
                        </td>
                    </tr>
                `).join("");
            } else {
                tbodyDashboardLearningStats.innerHTML = `
                    <tr>
                        <td colspan="6" style="text-align:center; padding:24px; color:var(--text-muted); font-size:12px;">
                            Belum ada data statistik kelas pembelajaran.
                        </td>
                    </tr>
                `;
            }
        }

        // Render Feedback & Ulasan Terbaru serta Aktivitas Realtime di Dasbor
        renderAdminLiveFeedback();
        renderAdminLiveActivities();
    }

    // ================= SINKRONISASI REALTIME AKTIVITAS TERBARU & FEEDBACK (SUPABASE REALTIME) =================
    function getAdminActivities() {
        try {
            const raw = localStorage.getItem("hhi_admin_realtime_activities_v1");
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return [
            { icon: "ðŸŽ“", colorClass: "green", title: "Peserta menyelesaikan materi <b>'Pengenalan Advokasi'</b>", time: "2 menit yang lalu" },
            { icon: "ðŸ“„", colorClass: "orange", title: "Tugas baru dikumpulkan: <b>Analisis Kasus Politik</b>", time: "5 menit yang lalu" },
            { icon: "ðŸ“", colorClass: "purple", title: "Kuis telah selesai dikerjakan oleh <b>24 peserta</b>", time: "10 menit yang lalu" },
            { icon: "ðŸ“¢", colorClass: "blue", title: "Materi baru dipublikasikan: <b>Strategi Kampanye Digital</b>", time: "25 menit yang lalu" },
            { icon: "ðŸ‘¤", colorClass: "green", title: "Pendaftaran calon mentor baru menunggu verifikasi", time: "1 jam yang lalu" }
        ];
    }

    function saveAdminActivities(activities) {
        try {
            localStorage.setItem("hhi_admin_realtime_activities_v1", JSON.stringify(activities.slice(0, 20)));
        } catch (e) {}
    }

    function addAdminLiveActivity(item) {
        const list = getAdminActivities();
        list.unshift(item);
        saveAdminActivities(list);
        renderAdminLiveActivities();
    }

    function renderAdminLiveActivities() {
        const container = document.getElementById("pusatRecentActivityList");
        if (!container) return;
        const activities = getAdminActivities();
        container.innerHTML = activities.slice(0, 5).map(act => `
            <div class="pusat-activity-item" style="transition: all 0.25s ease;">
                <div class="activity-icon ${act.colorClass || 'blue'}">${act.icon || 'ðŸ“Œ'}</div>
                <div class="activity-text-wrap">
                    <div class="activity-title">${act.title}</div>
                    <div class="activity-time">${escapeHtml(act.time || 'Baru saja')}</div>
                </div>
            </div>
        `).join("");
    }

    function getAdminFeedbacks() {
        try {
            const raw = localStorage.getItem("hhi_admin_realtime_feedbacks_v1");
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return [
            { nama: "Ahmad Subari", role: "Siswa Angkatan 7", rating: "5.0", waktu: "10 menit lalu", komentar: "Materi videonya sangat mudah dipahami dan interaktif!" },
            { nama: "Siti Aminah", role: "Siswa Angkatan 7", rating: "4.8", waktu: "1 jam lalu", komentar: "Sistem checkpoint dan kuis membantu saya mengingat poin penting." },
            { nama: "Rian Pratama", role: "Mentor Pembimbing", rating: "4.5", waktu: "3 jam lalu", komentar: "Platform moderasi dan analitik OBE sangat membantu evaluasi kelas." }
        ];
    }

    function saveAdminFeedbacks(feedbacks) {
        try {
            localStorage.setItem("hhi_admin_realtime_feedbacks_v1", JSON.stringify(feedbacks.slice(0, 15)));
        } catch (e) {}
    }

    function addAdminLiveFeedback(item) {
        const list = getAdminFeedbacks();
        list.unshift(item);
        saveAdminFeedbacks(list);
        renderAdminLiveFeedback();
    }

    function renderAdminLiveFeedback() {
        const adminFeedbackListContainer = document.getElementById("adminFeedbackListContainer");
        if (!adminFeedbackListContainer) return;
        const feedbacks = getAdminFeedbacks();
        adminFeedbackListContainer.innerHTML = feedbacks.slice(0, 4).map(f => `
            <div style="padding:12px; border-radius:12px; background:var(--bg-page); border:1px solid var(--border-color); transition: all 0.25s ease;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                    <div>
                        <span style="font-weight:800; font-size:12.5px; color:var(--text-main);">${escapeHtml(f.nama || 'Pengguna')}</span>
                        <span style="font-size:10.5px; color:var(--text-muted); margin-left:4px;">(${escapeHtml(f.role || 'Peserta')})</span>
                    </div>
                    <span style="font-size:11px; font-weight:800; color:#f59e0b;">${f.rating || '5.0'} â˜…</span>
                </div>
                <div style="font-size:11.5px; color:var(--text-muted); line-height:1.4;">${escapeHtml(f.komentar || '')}</div>
                <div style="font-size:10px; color:var(--text-muted); margin-top:4px; text-align:right;">${escapeHtml(f.waktu || 'Baru saja')}</div>
            </div>
        `).join("");
    }

    function initAdminRealtimeSubscriptions() {
        renderAdminLiveActivities();
        renderAdminLiveFeedback();

        if (typeof CloudService !== "undefined" && CloudService.initRealtimeNotificationListener) {
            CloudService.initRealtimeNotificationListener((notif) => {
                addAdminLiveActivity({
                    icon: notif.type === "tugas" ? "ðŸ“„" : (notif.type === "mentor" ? "ðŸ“¢" : "âš¡"),
                    colorClass: notif.type === "tugas" ? "orange" : "blue",
                    title: `${escapeHtml(notif.title || 'Aktivitas Baru')} - <b>${escapeHtml(notif.desc || '')}</b>`,
                    time: "Baru saja"
                });
            });
        }

        window.addEventListener("hhi_realtime_comment", (e) => {
            const c = e.detail || {};
            addAdminLiveFeedback({
                nama: c.author_name || c.username || "Pengguna",
                role: c.author_role || "Peserta",
                rating: "5.0",
                waktu: "Baru saja",
                komentar: c.comment_text || c.text || "Memberikan feedback baru pada materi video."
            });
            addAdminLiveActivity({
                icon: "ðŸ’¬",
                colorClass: "purple",
                title: `Feedback baru dari <b>${escapeHtml(c.author_name || c.username || 'Siswa')}</b>`,
                time: "Baru saja"
            });
        });

        window.addEventListener("hhi_realtime_notif", (e) => {
            const n = e.detail || {};
            addAdminLiveActivity({
                icon: "ðŸ””",
                colorClass: "blue",
                title: `${escapeHtml(n.title || 'Notifikasi Sistem')}`,
                time: "Baru saja"
            });
        });

        if (typeof CloudService !== "undefined" && CloudService.subscribeToTable) {
            CloudService.subscribeToTable("users", (payload) => {
                if (payload.eventType === "INSERT") {
                    const u = payload.new || {};
                    addAdminLiveActivity({
                        icon: "ðŸ‘¤",
                        colorClass: "green",
                        title: `Pendaftaran baru: <b>${escapeHtml(u.full_name || u.username || 'Pengguna')}</b> (${escapeHtml(u.role || 'Peserta')})`,
                        time: "Baru saja"
                    });
                }
            });

            CloudService.subscribeToTable("classes", (payload) => {
                if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
                    const cls = payload.new || {};
                    addAdminLiveActivity({
                        icon: "ðŸ“š",
                        colorClass: "orange",
                        title: `Pembaruan Kurikulum Kelas: <b>${escapeHtml(cls.name || 'Kelas')}</b>`,
                        time: "Baru saja"
                    });
                }
            });
        }
    }

    // ================= 5. TAB APPROVAL MENTOR & MODAL INTERAKSI (SESUAI MOCKUP) =================
    const tbodyApprovalMentor = document.getElementById("tbodyApprovalMentor");
    let currentApprovalMentorId = null;
    let currentApprovalAction = "approve"; // 'approve' | 'reject'
    let isDetailPassVisible = false;

    function renderApprovalQueue() {
        if (!tbodyApprovalMentor) return;
        tbodyApprovalMentor.innerHTML = "";

        const users = getUsersDB();
        const isMentorPending = (u) => (u.role || "").toLowerCase() === "mentor" && ["pending_approval", "pending"].includes((u.status || "").toLowerCase());
        const pendingMentors = users.filter(isMentorPending);

        const headerBadge = document.getElementById("badgeApprovalHeaderCount");
        if (headerBadge) {
            headerBadge.textContent = `${pendingMentors.length} Menunggu`;
            headerBadge.style.display = pendingMentors.length > 0 ? "inline-block" : "none";
        }

        if (pendingMentors.length === 0) {
            // PANEL 1: KONDISI KOSONG (EMPTY STATE) SESUAI DESAIN USER
            tbodyApprovalMentor.innerHTML = `
                <tr>
                    <td colspan="6" style="padding: 56px 20px; text-align: center; border: none;">
                        <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 18px; padding: 48px 24px; max-width: 520px; margin: 0 auto; box-shadow: var(--shadow-sm);">
                            <div style="width: 46px; height: 46px; border-radius: 8px; background: #dcfce7; color: #16a34a; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 900; margin-bottom: 14px;">
                                âœ”
                            </div>
                            <div style="font-size: 15px; font-weight: 800; color: var(--text-main); margin-bottom: 4px;">
                                Tidak Ada Antrean Pendaftaran Mentor
                            </div>
                            <div style="font-size: 12px; color: var(--text-muted);">
                                Semua pendaftar mentor telah diverifikasi dan disetujui.
                            </div>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        // PANEL 2: TABEL ANTREAN PENDAFTARAN MENTOR SESUAI MOCKUP
        pendingMentors.forEach(m => {
            const tr = document.createElement("tr");
            const firstName = (m.nama || "Calon").split(" ")[0];
            const cvFileName = m.cvName || `CV_${firstName}.pdf`;
            const portfolioFileName = m.portfolioName || `Portfolio_${firstName}.pdf`;

            tr.innerHTML = `
                <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div style="width:36px; height:36px; border-radius:50%; overflow:hidden; background:var(--primary-soft); display:flex; align-items:center; justify-content:center; border:1px solid var(--border-color); flex-shrink:0;">
                            ${m.photoUrl ? `<img src="${m.photoUrl}" style="width:100%; height:100%; object-fit:cover;">` : `<span style="font-size:16px;">ðŸ‘¨â€ðŸ«</span>`}
                        </div>
                        <div style="font-weight:800; color:var(--text-main); font-size:13px;">${escapeHtml(m.nama)}</div>
                    </div>
                </td>
                <td>
                    <div style="font-size:12px; font-weight:700; color:var(--text-main);">@${escapeHtml(m.username)}</div>
                    <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(m.email)}</div>
                </td>
                <td>
                    <div style="font-size:12px; font-weight:700; color:var(--text-main);">${escapeHtml(m.noTlp || '-')}</div>
                    <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(m.alamat || '-')}</div>
                </td>
                <td>
                    <div style="font-size:12px; font-weight:700; color:var(--text-main);">${escapeHtml(m.angkatan || 'Angkatan 1')}</div>
                </td>
                <td>
                    <div style="display:flex; flex-direction:column; gap:4px;">
                        <a href="javascript:void(0)" class="pdf-file-link" onclick="previewSpecificMentorCv('${m.id}')" title="Klik untuk membuka dokumen CV">
                            <span>ðŸ“„</span>
                            <span>${escapeHtml(cvFileName)}</span>
                        </a>
                        <a href="${m.portfolioLink || '#'}" class="pdf-file-link" onclick="if(!this.getAttribute('href')||this.getAttribute('href')==='#'){event.preventDefault(); showAdminToast('Pratinjau Portofolio', 'Membuka dokumen ${escapeHtml(portfolioFileName)}...', 'success');}">
                            <span>ðŸ“„</span>
                            <span>${escapeHtml(portfolioFileName)}</span>
                        </a>
                    </div>
                </td>
                <td>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <button type="button" class="btn-action-detail-sky" onclick="openDetailMentorModal('${m.id}')">
                            Cek Detail
                        </button>
                        <button type="button" class="btn-action-approve-emerald" onclick="openKonfirmasiModal('${m.id}', 'approve')">
                            âœ” Approve
                        </button>
                        <button type="button" class="btn-action-reject-rose" onclick="openKonfirmasiModal('${m.id}', 'reject')">
                            âœ– Tolak
                        </button>
                    </div>
                </td>
            `;
            tbodyApprovalMentor.appendChild(tr);
        });
    }

    // ================= MODAL DETAIL CALON MENTOR (PANEL 3) =================
    window.openDetailMentorModal = function (mentorId) {
        const users = getUsersDB();
        const m = users.find(u => u.id === mentorId);
        if (!m) return;

        currentApprovalMentorId = mentorId;
        isDetailPassVisible = false;

        const modal = document.getElementById("modalDetailMentor");
        const titleHeader = document.getElementById("detailMentorTitleHeader");
        const namaEl = document.getElementById("detailMentorNama");
        const usernameEl = document.getElementById("detailMentorUsername");
        const emailEl = document.getElementById("detailMentorEmail");
        const angkatanEl = document.getElementById("detailMentorAngkatan");
        const alamatEl = document.getElementById("detailMentorAlamat");
        const passMaskEl = document.getElementById("detailMentorPasswordMask");
        const phoneEl = document.getElementById("detailMentorPhone");
        const filesEl = document.getElementById("detailMentorFiles");
        const btnTolak = document.getElementById("btnModalDetailTolak");
        const btnSetujui = document.getElementById("btnModalDetailSetujui");

        if (titleHeader) titleHeader.textContent = `Detail Calon Mentor â€“ ${m.nama}`;
        if (namaEl) namaEl.textContent = m.namaLengkap || m.nama;
        if (usernameEl) usernameEl.textContent = `@${m.username}`;
        if (emailEl) emailEl.textContent = m.email;
        if (angkatanEl) angkatanEl.textContent = m.angkatanDetail || m.angkatan || "Angkatan 1";
        if (alamatEl) alamatEl.textContent = m.alamatDomisili || m.alamat || "-";
        if (passMaskEl) {
            passMaskEl.textContent = "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢";
            passMaskEl.setAttribute("data-raw", m.password || "password123");
        }
        if (phoneEl) phoneEl.textContent = m.noTlp || "-";

        const firstName = (m.nama || "Calon").split(" ")[0];
        const cvFileName = m.cvName || `CV_${firstName}.pdf`;
        const portfolioFileName = m.portfolioName || `Portfolio_${firstName}.pdf`;

        if (filesEl) {
            filesEl.innerHTML = `
                <a href="javascript:void(0)" class="pdf-file-link" onclick="previewSpecificMentorCv('${m.id}')" title="Klik untuk membuka dokumen CV">
                    <span>ðŸ“„</span>
                    <span>${escapeHtml(cvFileName)}</span>
                </a>
                <a href="${m.portfolioLink || '#'}" class="pdf-file-link" onclick="if(!this.getAttribute('href')||this.getAttribute('href')==='#'){event.preventDefault(); showAdminToast('Pratinjau Portofolio', 'Membuka dokumen ${escapeHtml(portfolioFileName)}...', 'success');}">
                    <span>ðŸ“„</span>
                    <span>${escapeHtml(portfolioFileName)}</span>
                </a>
            `;
        }

        if (btnTolak) {
            btnTolak.onclick = () => {
                closeDetailMentorModal();
                openKonfirmasiModal(mentorId, "reject");
            };
        }

        if (btnSetujui) {
            btnSetujui.onclick = () => {
                closeDetailMentorModal();
                openKonfirmasiModal(mentorId, "approve");
            };
        }

        if (modal) {
            modal.style.display = "flex";
            if (typeof gsap !== "undefined") {
                gsap.fromTo(modal.querySelector(".admin-modal-content"), { opacity: 0, scale: 0.94, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" });
            }
        }
    };

    window.closeDetailMentorModal = function () {
        const modal = document.getElementById("modalDetailMentor");
        if (modal) modal.style.display = "none";
    };

    window.toggleDetailMentorPass = function () {
        const passMaskEl = document.getElementById("detailMentorPasswordMask");
        if (!passMaskEl) return;
        const rawPass = passMaskEl.getAttribute("data-raw") || "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢";
        isDetailPassVisible = !isDetailPassVisible;
        passMaskEl.textContent = isDetailPassVisible ? rawPass : "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢";
    };

    // ================= MODAL KONFIRMASI APPROVAL MENTOR (NOTIFIKASI TINDAKAN) =================
    window.openKonfirmasiModal = function (mentorId, action = "approve") {
        currentApprovalMentorId = mentorId;
        currentApprovalAction = action;

        const users = getUsersDB();
        const mentor = users.find(u => u.id === mentorId);
        if (!mentor) return;

        const modal = document.getElementById("modalKonfirmasiApproval");
        const iconEl = document.getElementById("notifApprovalIcon");
        const titleEl = document.getElementById("notifApprovalTitle");
        const descEl = document.getElementById("notifApprovalDesc");
        const btnEl = document.getElementById("btnEksekusiKonfirmasi");

        if (action === "approve") {
            if (iconEl) {
                iconEl.className = "confirm-icon-circle green";
                iconEl.textContent = "âœ”";
            }
            if (titleEl) titleEl.textContent = "Konfirmasi Persetujuan Mentor";
            if (descEl) {
                descEl.innerHTML = `Apakah Anda yakin ingin menyetujui calon mentor <b style="color:var(--text-main);">${escapeHtml(mentor.nama)}</b>? Calon mentor akan langsung mendapatkan akses ke platform.`;
            }
            if (btnEl) {
                btnEl.textContent = "Ya, Setujui";
                btnEl.style.background = "#10b981";
            }
        } else {
            if (iconEl) {
                iconEl.className = "confirm-icon-circle red";
                iconEl.textContent = "âœ–";
            }
            if (titleEl) titleEl.textContent = "Konfirmasi Penolakan Mentor";
            if (descEl) {
                descEl.innerHTML = `Apakah Anda yakin ingin menolak pendaftaran calon mentor <b style="color:var(--text-main);">${escapeHtml(mentor.nama)}</b>? Pendaftaran akan dibatalkan dan notifikasi penolakan dikirim.`;
            }
            if (btnEl) {
                btnEl.textContent = "Ya, Tolak";
                btnEl.style.background = "#ef4444";
            }
        }

        if (modal) {
            modal.style.display = "flex";
            if (typeof gsap !== "undefined") {
                gsap.fromTo(modal.querySelector(".admin-modal-content"), { opacity: 0, scale: 0.94, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" });
            }
        }
    };

    window.closeKonfirmasiModal = function () {
        const modal = document.getElementById("modalKonfirmasiApproval");
        if (modal) modal.style.display = "none";
    };

    window.executeApprovalConfirm = async function () {
        if (!currentApprovalMentorId) {
            closeKonfirmasiModal();
            return;
        }

        const users = getUsersDB();
        const mentor = users.find(u => u.id === currentApprovalMentorId);
        if (!mentor) {
            closeKonfirmasiModal();
            return;
        }

        const wasApprove = (currentApprovalAction === "approve");
        const nextStatus = wasApprove ? "Aktif" : "Ditolak";
        if (typeof CloudService === "undefined" || typeof CloudService.updateUserInSupabase !== "function") {
            showAdminToast("Gagal Menyimpan", "Layanan Supabase tidak tersedia. Status mentor belum diperbarui.", "error");
            return;
        }
        const savedToSupabase = await CloudService.updateUserInSupabase(mentor.id, { status: nextStatus });
        if (!savedToSupabase) {
            showAdminToast("Gagal Menyimpan", "Status mentor gagal diperbarui di Supabase. Silakan coba kembali.", "error");
            await syncUsersFromSupabase();
            return;
        }
        mentor.status = nextStatus;
        saveUsersDB(users);
        if (wasApprove) {
            closeKonfirmasiModal();
            renderApprovalQueue();
            refreshDashboardStats();
            showAdminToast("Mentor Berhasil Disetujui!", `Akun ${mentor.nama} kini telah aktif di platform.`, "success");
        } else {
            closeKonfirmasiModal();
            renderApprovalQueue();
            refreshDashboardStats();
            showAdminToast("Pendaftaran Ditolak", `Pendaftaran calon mentor ${mentor.nama} telah ditolak.`, "error");
        }
    };

    const btnEksekusiKonfirmasi = document.getElementById("btnEksekusiKonfirmasi");
    if (btnEksekusiKonfirmasi) {
        btnEksekusiKonfirmasi.addEventListener("click", executeApprovalConfirm);
    }

    // ================= TOAST NOTIFICATION SYSTEM =================
    let toastTimer = null;
    window.showAdminToast = function (title, desc, type = "success") {
        const toast = document.getElementById("adminToast");
        const icon = document.getElementById("toastIconCircle");
        const titleEl = document.getElementById("toastTitle");
        const descEl = document.getElementById("toastDesc");

        if (!toast) return;

        // Mendukung pemanggilan polimorfik 2 argumen: showAdminToast("Judul", "warning")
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
                icon.className = "toast-icon-circle success";
                icon.textContent = "âœ”";
            } else if (type === "warning") {
                icon.className = "toast-icon-circle warning";
                icon.textContent = "âš ï¸";
            } else {
                icon.className = "toast-icon-circle error";
                icon.textContent = "âœ–";
            }
        }

        toast.style.display = "flex";
        if (typeof gsap !== "undefined") {
            gsap.fromTo(toast, { opacity: 0, y: 30, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.4)" });
        }

        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            hideAdminToast();
        }, 4500);
    };

    window.hideAdminToast = function () {
        const toast = document.getElementById("adminToast");
        if (!toast) return;
        if (typeof gsap !== "undefined") {
            gsap.to(toast, { opacity: 0, y: 20, duration: 0.2, ease: "power2.in", onComplete: () => { toast.style.display = "none"; } });
        } else {
            toast.style.display = "none";
        }
    };

    // ================= 6. TAB MANAJEMEN PENGGUNA TERPADU (SESUAI MOCKUP) =================
    const tbodyMasterUsers = document.getElementById("tbodyMasterUsers");
    const inputSearchMasterUsers = document.getElementById("inputSearchMasterUsers");
    const filterRoleMasterUsers = document.getElementById("filterRoleMasterUsers");

    let masterUsersCurrentPage = 1;
    const masterUsersPageSize = 10;

    function renderMasterUsersTable() {
        if (!tbodyMasterUsers) return;
        tbodyMasterUsers.innerHTML = "";

        const users = getUsersDB();
        const searchQuery = (inputSearchMasterUsers ? inputSearchMasterUsers.value : "").toLowerCase().trim();
        const roleFilter = filterRoleMasterUsers ? filterRoleMasterUsers.value : "Semua";

        const filtered = users.filter(u => {
            const matchSearch = (u.nama && u.nama.toLowerCase().includes(searchQuery)) ||
                (u.username && u.username.toLowerCase().includes(searchQuery)) ||
                (u.email && u.email.toLowerCase().includes(searchQuery));
            const matchRole = roleFilter === "Semua" || String(u.role || "").toLowerCase() === roleFilter.toLowerCase();
            return matchSearch && matchRole;
        });

        const totalItems = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / masterUsersPageSize));
        if (masterUsersCurrentPage > totalPages) masterUsersCurrentPage = totalPages;
        if (masterUsersCurrentPage < 1) masterUsersCurrentPage = 1;

        const startIdx = (masterUsersCurrentPage - 1) * masterUsersPageSize;
        const endIdx = Math.min(startIdx + masterUsersPageSize, totalItems);
        const pagedUsers = filtered.slice(startIdx, endIdx);

        const headerUsersBadge = document.getElementById("badgeUsersHeaderCount");
        if (headerUsersBadge) {
            headerUsersBadge.textContent = `${totalItems} dari ${users.length} Terdaftar`;
        }

        // Update pagination info & buttons
        const infoEl = document.getElementById("paginationMasterUsersInfo");
        if (infoEl) {
            infoEl.textContent = totalItems === 0
                ? "Menampilkan 0 pengguna"
                : `Menampilkan ${startIdx + 1}-${endIdx} dari ${totalItems} pengguna`;
        }

        const btnContainer = document.getElementById("paginationMasterUsersButtons");
        if (btnContainer) {
            btnContainer.innerHTML = "";

            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "btn-page-nav";
            prevBtn.innerHTML = "&lt;";
            prevBtn.title = "Halaman Sebelumnya";
            if (masterUsersCurrentPage <= 1) {
                prevBtn.disabled = true;
            } else {
                prevBtn.addEventListener("click", () => {
                    masterUsersCurrentPage--;
                    renderMasterUsersTable();
                });
            }
            btnContainer.appendChild(prevBtn);

            for (let i = 1; i <= totalPages; i++) {
                const numBtn = document.createElement("button");
                numBtn.type = "button";
                numBtn.className = `btn-page-num ${i === masterUsersCurrentPage ? "active" : ""}`;
                numBtn.textContent = i;
                numBtn.addEventListener("click", () => {
                    masterUsersCurrentPage = i;
                    renderMasterUsersTable();
                });
                btnContainer.appendChild(numBtn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn-page-nav";
            nextBtn.innerHTML = "&gt;";
            nextBtn.title = "Halaman Berikutnya";
            if (masterUsersCurrentPage >= totalPages) {
                nextBtn.disabled = true;
            } else {
                nextBtn.addEventListener("click", () => {
                    masterUsersCurrentPage++;
                    renderMasterUsersTable();
                });
            }
            btnContainer.appendChild(nextBtn);
        }

        if (totalItems === 0) {
            tbodyMasterUsers.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center; padding:36px; color:var(--text-muted);">
                        Tidak ada pengguna yang cocok dengan kriteria pencarian.
                    </td>
                </tr>
            `;
            return;
        }

        pagedUsers.forEach(u => {
            let roleBadgeClass = "peserta";
            if (String(u.role || "").toLowerCase() === "admin") roleBadgeClass = "admin";
            else if (String(u.role || "").toLowerCase() === "mentor") roleBadgeClass = "mentor";

            let statusClass = "aktif";
            let statusText = "ðŸŸ¢ Aktif";
            const normalizedStatus = String(u.status || "").toLowerCase();
            if (["pending_approval", "pending"].includes(normalizedStatus)) {
                statusClass = "pending";
                statusText = "ðŸŸ¡ Menunggu";
            } else if (["nonaktif", "ditolak", "rejected"].includes(normalizedStatus)) {
                statusClass = "nonaktif";
                statusText = "ðŸ”´ Nonaktif";
            }

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div style="width:36px; height:36px; border-radius:50%; overflow:hidden; background:var(--primary-soft); display:flex; align-items:center; justify-content:center; border:1px solid var(--border-color); flex-shrink:0;">
                            ${u.photoUrl ? `<img src="${u.photoUrl}" style="width:100%; height:100%; object-fit:cover;">` : `<span style="font-size:16px;">${u.role === 'Admin' ? 'ðŸ‘‘' : u.role === 'Mentor' ? 'ðŸ‘¨â€ðŸ«' : 'ðŸ‘¨â€ðŸŽ“'}</span>`}
                        </div>
                        <div>
                            <div style="font-weight:800; color:var(--text-main); font-size:13px;">${escapeHtml(u.nama)}</div>
                            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">@${escapeHtml(u.username)} â€¢ ${escapeHtml(u.email || '-')}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div style="font-size:12px; font-weight:700; color:var(--text-main);">${escapeHtml(u.noTlp || '-')}</div>
                    <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${escapeHtml(u.alamatDomisili || u.alamat || '-')}</div>
                </td>
                <td>
                    <div style="font-size:12px; font-weight:700; color:var(--text-main);">${escapeHtml(u.angkatan || '-')}</div>
                </td>
                <td>
                    <div style="display:flex; flex-direction:column; align-items:flex-start;">
                        <span class="badge-role-user ${roleBadgeClass}">${escapeHtml(u.role)}</span>
                        <span class="badge-status-user ${statusClass}">${statusText}</span>
                    </div>
                </td>
                <td>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <button type="button" class="btn-user-edit" onclick="openAdminEditUserModal('${u.id}')">
                            Edit
                        </button>
                        ${u.role !== 'Admin' ? `
                        <button type="button" class="btn-user-del" onclick="promptDeleteUser('${u.id}')">
                            Hapus
                        </button>
                        ` : ''}
                    </div>
                </td>
            `;
            tbodyMasterUsers.appendChild(tr);
        });
    }

    if (inputSearchMasterUsers) {
        inputSearchMasterUsers.addEventListener("input", () => {
            masterUsersCurrentPage = 1;
            renderMasterUsersTable();
        });
    }
    if (filterRoleMasterUsers) {
        filterRoleMasterUsers.addEventListener("change", () => {
            masterUsersCurrentPage = 1;
            renderMasterUsersTable();
        });
    }

    // ================= EXPORT DATA PENGGUNA KE CSV =================
    window.exportMasterUsersCSV = function () {
        const users = getUsersDB();
        if (!users || users.length === 0) {
            showAdminToast("Data Kosong", "Tidak ada data pengguna untuk diunduh.", "error");
            return;
        }

        const headers = [
            "ID Pengguna",
            "Nama Lengkap",
            "Username",
            "Email",
            "Role",
            "Status",
            "Angkatan",
            "No WhatsApp",
            "Alamat Domisili",
            "Tanggal Bergabung"
        ];

        const csvRows = [];
        csvRows.push(headers.join(","));

        users.forEach(u => {
            const cleanStr = (val) => String(val || "").replace(/"/g, '""').replace(/[\r\n]+/g, ' ');
            const row = [
                `"${cleanStr(u.id)}"`,
                `"${cleanStr(u.namaLengkap || u.nama)}"`,
                `"@${cleanStr(u.username)}"`,
                `"${cleanStr(u.email)}"`,
                `"${cleanStr(u.role)}"`,
                `"${cleanStr(u.status)}"`,
                `"${cleanStr(u.angkatan || '-')}"`,
                `"${cleanStr(u.noTlp || '-')}"`,
                `"${cleanStr(u.alamatDomisili || u.alamat || '-')}"`,
                `"${cleanStr(u.joinedAt || '-')}"`
            ];
            csvRows.push(row.join(","));
        });

        const csvContent = "\uFEFF" + csvRows.join("\r\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const dateStr = new Date().toISOString().split("T")[0];
        link.setAttribute("href", url);
        link.setAttribute("download", `Rekap_Pengguna_HilalAcademy_${dateStr}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showAdminToast("Unduh Berhasil!", `File CSV (${users.length} data pengguna) siap dibuka di Excel.`, "success");
    };

    // ================= MODAL DETAIL & EDIT PROFIL PENGGUNA (PANEL 3) =================
    const modalAdminEditUser = document.getElementById("modalAdminEditUser");
    const editUserId = document.getElementById("editUserId");
    const editUserTitleHeader = document.getElementById("editUserTitleHeader");
    const editUserNama = document.getElementById("editUserNama");
    const editUserUsername = document.getElementById("editUserUsername");
    const editUserEmail = document.getElementById("editUserEmail");
    const editUserStatus = document.getElementById("editUserStatus");
    const editUserRole = document.getElementById("editUserRole");
    const editUserPhone = document.getElementById("editUserPhone");
    const editUserAlamat = document.getElementById("editUserAlamat");
    const editUserAngkatan = document.getElementById("editUserAngkatan");
    const editUserPassword = document.getElementById("editUserPassword");
    const editUserBadgeRoleStatus = document.getElementById("editUserBadgeRoleStatus");
    const btnAdminSaveEditUser = document.getElementById("btnAdminSaveEditUser");

    let isEditPassVisible = false;
    let currentViewingCvUser = null;
    let tempReplacedCvData = null;
    let tempReplacedCvName = "";

    // Generate tampilan Curriculum Vitae resmi HHI Academy
    function generateMentorCvDocumentHtml(user) {
        const nama = escapeHtml(user.namaLengkap || user.nama || "Calon Pengajar");
        const role = escapeHtml(user.role || "Mentor");
        const email = escapeHtml(user.email || "-");
        const phone = escapeHtml(user.noTlp || "-");
        const alamat = escapeHtml(user.alamatDomisili || user.alamat || "-");
        const angkatan = escapeHtml(user.angkatan || "Pengajar Tetap");
        const joinedAt = escapeHtml(user.joinedAt || "2026-01-01");
        const status = user.status === "Aktif" ? "Aktif / Terverifikasi" : "Menunggu Verifikasi Admin";

        return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Curriculum Vitae â€“ ${nama}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #0f172a; color: #1e293b; padding: 30px 16px; margin: 0; line-height: 1.6; }
        .cv-container { max-width: 800px; margin: 0 auto; background: #ffffff; border-radius: 18px; padding: 44px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.35); position: relative; }
        .cv-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2.5px solid #2563eb; padding-bottom: 24px; margin-bottom: 24px; }
        .cv-title-h1 { font-size: 26px; font-weight: 900; color: #0f172a; margin: 0 0 6px 0; }
        .cv-role-sub { font-size: 13px; font-weight: 800; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px; }
        .cv-badge-status { background: #ecfdf5; color: #047857; border: 1.5px solid #a7f3d0; padding: 6px 14px; border-radius: 999px; font-size: 11px; font-weight: 800; display: inline-flex; align-items: center; gap: 6px; }
        .cv-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin-bottom: 24px; font-size: 12.5px; }
        .cv-label { font-size: 10.5px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 2px; }
        .cv-val { font-weight: 800; color: #0f172a; }
        .cv-sec-title { font-size: 14px; font-weight: 900; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 10px; margin: 24px 0 12px 0; text-transform: uppercase; }
        .cv-item { margin-bottom: 14px; padding-left: 14px; border-left: 1.5px solid #e2e8f0; }
        .cv-item-title { font-size: 13px; font-weight: 800; color: #0f172a; }
        .cv-item-meta { font-size: 11.5px; color: #64748b; margin-top: 1px; }
        .cv-item-desc { font-size: 12px; color: #334155; margin-top: 4px; }
        .cv-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 36px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; }
        .btn-print-cv { background: #2563eb; color: #ffffff; border: none; padding: 9px 18px; border-radius: 8px; font-size: 12px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .btn-print-cv:hover { background: #1d4ed8; }
        @media print {
            body { background: #ffffff; padding: 0; }
            .cv-container { box-shadow: none; padding: 20px; }
            .btn-print-cv { display: none; }
        }
    </style>
</head>
<body>
    <div class="cv-container">
        <div class="cv-header">
            <div>
                <div style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase; margin-bottom:4px;">HILAL INSTITUTE â€¢ ACADEMY MENTOR PROFILE</div>
                <h1 class="cv-title-h1">${nama}</h1>
                <div class="cv-role-sub">${role} Pengampu Kurikulum HHI Academy</div>
            </div>
            <div style="text-align:right;">
                <div class="cv-badge-status">ðŸŸ¢ ${status}</div>
                <div style="margin-top:10px;">
                    <button type="button" class="btn-print-cv" onclick="window.print()">
                        <span>ðŸ–¨ï¸ Cetak / Simpan PDF</span>
                    </button>
                </div>
            </div>
        </div>

        <div class="cv-meta-grid">
            <div>
                <div class="cv-label">Email Resmi</div>
                <div class="cv-val">${email}</div>
            </div>
            <div>
                <div class="cv-label">No. WhatsApp / Kontak</div>
                <div class="cv-val">${phone}</div>
            </div>
            <div>
                <div class="cv-label">Domisili / Lokasi</div>
                <div class="cv-val">${alamat}</div>
            </div>
            <div>
                <div class="cv-label">Klasifikasi Angkatan / Jabatan</div>
                <div class="cv-val">${angkatan}</div>
            </div>
            <div>
                <div class="cv-label">Tanggal Bergabung</div>
                <div class="cv-val">${joinedAt}</div>
            </div>
            <div>
                <div class="cv-label">ID Registrasi Mentor</div>
                <div class="cv-val" style="font-family:monospace;">${escapeHtml(user.id || 'usr_mentor')}</div>
            </div>
        </div>

        <div class="cv-sec-title">Ringkasan Profil &amp; Kompetensi Mengajar</div>
        <p style="font-size:12.5px; color:#334155; margin:0 0 16px 0;">
            Pengajar berdedikasi tinggi dengan kepakaran dalam perancangan materi pembelajaran terstruktur, pembuatan video microlearning vertikal, dan pembimbingan peserta pada program akselerasi Hilal Institute.
        </p>

        <div class="cv-sec-title">Riwayat Pendidikan &amp; Lisensi Profesional</div>
        <div class="cv-item">
            <div class="cv-item-title">Pendidikan Akademik Terakhir</div>
            <div class="cv-item-meta">Fakultas Terkait â€¢ Lulusan Berpredikat Pujian (Cum Laude)</div>
            <div class="cv-item-desc">Memiliki rekam jejak riset, publikasi pengabdian masyarakat, dan sertifikasi instruktur nasional.</div>
        </div>
        <div class="cv-item">
            <div class="cv-item-title">Sertifikasi &amp; Asosiasi Pengajar</div>
            <div class="cv-item-meta">Badan Nasional Standar Pendidikan â€¢ Pengampu Bersertifikat</div>
            <div class="cv-item-desc">Tervalidasi dalam penguasaan kurikulum OBE (Outcome-Based Education) dan media microlearning digital.</div>
        </div>

        <div class="cv-sec-title">Portofolio Modul &amp; Kontribusi Materi</div>
        <div class="cv-item">
            <div class="cv-item-title">Pengembangan Materi Microlearning HHI</div>
            <div class="cv-item-meta">Kurikulum Interaktif HHI Academy â€¢ 2026</div>
            <div class="cv-item-desc">Telah memproduksi modul materi, video edukasi, checkpoint evaluasi soal, dan tugas mandiri siswa.</div>
        </div>

        <div class="cv-footer">
            <div>Dokumen Terverifikasi Digital oleh Super Admin HHI Academy</div>
            <div>Sistem Pengelolaan Terpadu Hilal Institute â€¢ Indramayu</div>
        </div>
    </div>
</body>
</html>`;
    }

    // Buka Pratinjau CV Pengguna Tertentu
    window.previewSpecificMentorCv = function (userId) {
        const users = getUsersDB();
        const u = users.find(x => x.id === userId);
        if (!u) return;
        currentViewingCvUser = u;
        tempReplacedCvData = null;
        tempReplacedCvName = "";
        previewCurrentUserCv();
    };

    // Buka Pratinjau CV Pengguna
    window.previewCurrentUserCv = function () {
        if (!currentViewingCvUser) {
            showAdminToast("Berkas CV", "Data pengguna tidak ditemukan.", "error");
            return;
        }

        const cvLink = tempReplacedCvData || currentViewingCvUser.cvLink;
        if (cvLink && cvLink !== "#" && (cvLink.startsWith("data:") || cvLink.startsWith("http"))) {
            // Jika ada file asli yang diunggah
            const win = window.open(cvLink, "_blank");
            if (!win) {
                showAdminToast("Izin Pop-up", "Browser memblokir jendela baru. Izinkan pop-up untuk melihat CV.", "warning");
            }
        } else {
            // Tampilkan CV resmi format HTML profesional
            const cvHtml = generateMentorCvDocumentHtml(currentViewingCvUser);
            const blob = new Blob([cvHtml], { type: "text/html;charset=utf-8" });
            const blobUrl = URL.createObjectURL(blob);
            const win = window.open(blobUrl, "_blank");
            if (!win) {
                showAdminToast("Pratinjau CV", `Membuka dokumen ${currentViewingCvUser.cvName || 'CV_Mentor.pdf'}...`, "success");
            }
        }
    };

    // Unduh Berkas CV Pengguna
    window.downloadCurrentUserCv = function () {
        if (!currentViewingCvUser) return;
        const firstName = (currentViewingCvUser.nama || "Mentor").split(" ")[0];
        const fileName = tempReplacedCvName || currentViewingCvUser.cvName || `CV_${firstName}.pdf`;
        const cvLink = tempReplacedCvData || currentViewingCvUser.cvLink;

        let downloadUrl = cvLink;
        let isRevokeNeeded = false;

        if (!downloadUrl || downloadUrl === "#") {
            const cvHtml = generateMentorCvDocumentHtml(currentViewingCvUser);
            const blob = new Blob([cvHtml], { type: "text/html;charset=utf-8" });
            downloadUrl = URL.createObjectURL(blob);
            isRevokeNeeded = true;
        }

        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = fileName.endsWith(".pdf") || fileName.endsWith(".html") ? fileName : `${fileName}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        if (isRevokeNeeded) {
            setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
        }

        showAdminToast("Unduh Berkas CV", `Berkas ${fileName} berhasil diunduh.`, "success");
    };

    // Ganti Berkas CV dari Modal Edit
    window.handleEditUserCvFileChange = function (event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;

        tempReplacedCvName = file.name;
        const reader = new FileReader();
        reader.onload = function (e) {
            tempReplacedCvData = e.target.result;
            const cvFileNameEl = document.getElementById("editUserCvFileName");
            const cvMetaEl = document.getElementById("editUserCvMeta");
            if (cvFileNameEl) cvFileNameEl.textContent = tempReplacedCvName;
            if (cvMetaEl) cvMetaEl.textContent = `File Baru Dipilih (${(file.size / 1024).toFixed(1)} KB) â€¢ Belum Disimpan`;
            showAdminToast("Berkas CV Dipilih", `Berkas baru "${file.name}" siap disimpan. Klik "Simpan" untuk memperbarui.`, "success");
        };
        reader.readAsDataURL(file);
    };

    window.openAdminEditUserModal = function (userId) {
        const users = getUsersDB();
        const user = users.find(u => u.id === userId);
        if (!user || !modalAdminEditUser) return;

        currentViewingCvUser = user;
        tempReplacedCvData = null;
        tempReplacedCvName = "";

        editUserId.value = user.id;
        if (editUserTitleHeader) editUserTitleHeader.textContent = `Detail Profil Pengguna â€“ ${user.nama}`;
        if (editUserNama) editUserNama.value = user.namaLengkap || user.nama || "";
        if (editUserUsername) editUserUsername.value = user.username || "";
        if (editUserEmail) editUserEmail.value = user.email || "";
        if (editUserStatus) editUserStatus.value = user.status || "Aktif";
        if (editUserRole) editUserRole.value = user.role || "Peserta";
        if (editUserPhone) editUserPhone.value = user.noTlp || "";
        if (editUserAlamat) editUserAlamat.value = user.alamatDomisili || user.alamat || "";
        if (editUserAngkatan) editUserAngkatan.value = user.angkatan || "";
        if (editUserPassword) {
            editUserPassword.value = user.password || "";
            editUserPassword.type = "password";
            isEditPassVisible = false;
        }

        // Tampilkan Bagian CV Jika Pengguna Adalah Mentor
        const cvSection = document.getElementById("editUserCvSection");
        const cvFileNameEl = document.getElementById("editUserCvFileName");
        const cvMetaEl = document.getElementById("editUserCvMeta");
        if (cvSection) {
            if (user.role === "Mentor") {
                cvSection.style.display = "block";
                const firstName = (user.nama || "Mentor").split(" ")[0];
                const cvName = user.cvName || `CV_${firstName}.pdf`;
                if (cvFileNameEl) cvFileNameEl.textContent = cvName;
                if (cvMetaEl) {
                    cvMetaEl.textContent = user.cvLink && user.cvLink !== "#" && user.cvLink.startsWith("data:")
                        ? "Dokumen Asli Terlampir (Data URI) â€¢ Siap Dibuka"
                        : "Dokumen CV Resmi Terverifikasi â€¢ Tersedia";
                }
            } else {
                cvSection.style.display = "none";
            }
        }

        if (editUserBadgeRoleStatus) {
            let roleClass = "peserta";
            if (user.role === "Admin") roleClass = "admin";
            else if (user.role === "Mentor") roleClass = "mentor";
            editUserBadgeRoleStatus.className = `badge-role-user ${roleClass}`;
            editUserBadgeRoleStatus.textContent = `${user.status === 'Aktif' ? 'ðŸŸ¢' : 'ðŸ”´'} ${user.role} â€¢ ${user.status}`;
        }

        modalAdminEditUser.style.display = "flex";
        if (typeof gsap !== "undefined") {
            gsap.fromTo(modalAdminEditUser.querySelector(".admin-modal-content"), { opacity: 0, scale: 0.94, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" });
        }
    };

    // Listener Perubahan Peran di Modal Edit Profil Pengguna
    if (editUserRole) {
        editUserRole.addEventListener("change", () => {
            const cvSection = document.getElementById("editUserCvSection");
            if (cvSection) {
                cvSection.style.display = editUserRole.value === "Mentor" ? "block" : "none";
            }
        });
    }

    window.closeAdminEditUserModal = function () {
        if (modalAdminEditUser) modalAdminEditUser.style.display = "none";
    };

    window.toggleEditUserPass = function () {
        if (!editUserPassword) return;
        isEditPassVisible = !isEditPassVisible;
        editUserPassword.type = isEditPassVisible ? "text" : "password";
    };

    // Trigger Konfirmasi Perubahan Data (Panel 4)
    if (btnAdminSaveEditUser) {
        btnAdminSaveEditUser.addEventListener("click", () => {
            const modalConfirm = document.getElementById("modalConfirmChangeUser");
            if (modalConfirm) {
                modalConfirm.style.display = "flex";
                if (typeof gsap !== "undefined") {
                    gsap.fromTo(modalConfirm.querySelector(".admin-modal-content"), { opacity: 0, scale: 0.94, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" });
                }
            }
        });
    }

    window.closeConfirmChangeUserModal = function () {
        const modalConfirm = document.getElementById("modalConfirmChangeUser");
        if (modalConfirm) modalConfirm.style.display = "none";
    };

    // Eksekusi Simpan Perubahan Data
    const btnExecuteSaveUser = document.getElementById("btnExecuteSaveUser");
    if (btnExecuteSaveUser) {
        btnExecuteSaveUser.addEventListener("click", () => {
            const users = getUsersDB();
            const target = users.find(u => u.id === editUserId.value);
            if (!target) return;

            target.nama = editUserNama.value.trim() || target.nama;
            target.namaLengkap = editUserNama.value.trim() || target.nama;
            target.username = editUserUsername.value.trim().toLowerCase().replace(/^@/, '') || target.username;
            target.email = editUserEmail.value.trim() || target.email;
            target.status = editUserStatus.value;
            target.role = editUserRole.value;
            target.noTlp = editUserPhone.value.trim() || target.noTlp;
            target.alamatDomisili = editUserAlamat.value.trim() || target.alamatDomisili;
            target.angkatan = editUserAngkatan.value.trim() || target.angkatan;
            if (editUserPassword.value.trim()) {
                target.password = editUserPassword.value.trim();
            }

            // Simpan perubahan berkas CV jika ada perubahan
            if (tempReplacedCvName) {
                target.cvName = tempReplacedCvName;
            }
            if (tempReplacedCvData) {
                target.cvLink = tempReplacedCvData;
            }

            saveUsersDB(users);
            if (typeof CloudService !== "undefined" && typeof CloudService.updateUserInSupabase === "function") {
                CloudService.updateUserInSupabase(target.id, {
                    nama: target.nama,
                    role: target.role,
                    status: target.status
                });
            }

            closeConfirmChangeUserModal();
            closeAdminEditUserModal();
            renderMasterUsersTable();
            refreshDashboardStats();
            showAdminToast("Data Berhasil Dirubah!", "Informasi pengguna telah diperbarui di dalam sistem.", "success");
        });
    }

    // ================= MODAL KONFIRMASI HAPUS PENGGUNA =================
    let targetDeleteUserId = null;
    window.promptDeleteUser = function (userId) {
        const users = getUsersDB();
        const user = users.find(u => u.id === userId);
        if (!user) return;

        targetDeleteUserId = userId;
        const nameEl = document.getElementById("delUserTargetName");
        if (nameEl) nameEl.textContent = user.nama;

        const modal = document.getElementById("modalConfirmDeleteUser");
        if (modal) {
            modal.style.display = "flex";
            if (typeof gsap !== "undefined") {
                gsap.fromTo(modal.querySelector(".admin-modal-content"), { opacity: 0, scale: 0.94, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" });
            }
        }
    };

    window.closeConfirmDeleteUserModal = function () {
        const modal = document.getElementById("modalConfirmDeleteUser");
        if (modal) modal.style.display = "none";
    };

    const btnExecuteDeleteUser = document.getElementById("btnExecuteDeleteUser");
    if (btnExecuteDeleteUser) {
        btnExecuteDeleteUser.addEventListener("click", () => {
            if (!targetDeleteUserId) {
                closeConfirmDeleteUserModal();
                return;
            }
            const users = getUsersDB();
            const target = users.find(u => u.id === targetDeleteUserId);
            const newUsers = users.filter(u => u.id !== targetDeleteUserId);
            saveUsersDB(newUsers);

            if (typeof CloudService !== "undefined" && typeof CloudService.updateUserInSupabase === "function") {
                CloudService.updateUserInSupabase(targetDeleteUserId, { status: "Nonaktif" });
            }

            closeConfirmDeleteUserModal();
            renderMasterUsersTable();
            refreshDashboardStats();
            showAdminToast("Pengguna Berhasil Dihapus", `Akun ${target ? target.nama : ''} telah dihapus dari sistem.`, "error");
        });
    }

    // ================= MODAL PENDAFTARAN PENGGUNA BARU (PANEL 5) =================
    let selectedNewUserRole = "Peserta";
    let isAddPassVisible = false;
    let uploadedNewMentorCvData = null;
    let uploadedNewMentorCvName = "";

    // Switcher Mode Upload CV di Modal Tambah Pengguna
    window.setAddUserCvMode = function (mode) {
        const btnUpload = document.getElementById("btnAddCvModeUpload");
        const btnLink = document.getElementById("btnAddCvModeLink");
        const boxUpload = document.getElementById("boxAddUserCvUpload");
        const boxLink = document.getElementById("boxAddUserCvLink");

        if (mode === "upload") {
            if (btnUpload) {
                btnUpload.style.background = "#f59e0b";
                btnUpload.style.color = "#ffffff";
                btnUpload.style.border = "none";
            }
            if (btnLink) {
                btnLink.style.background = "var(--bg-card)";
                btnLink.style.color = "var(--text-muted)";
                btnLink.style.border = "1px solid var(--border-color)";
            }
            if (boxUpload) boxUpload.style.display = "block";
            if (boxLink) boxLink.style.display = "none";
        } else {
            if (btnLink) {
                btnLink.style.background = "#f59e0b";
                btnLink.style.color = "#ffffff";
                btnLink.style.border = "none";
            }
            if (btnUpload) {
                btnUpload.style.background = "var(--bg-card)";
                btnUpload.style.color = "var(--text-muted)";
                btnUpload.style.border = "1px solid var(--border-color)";
            }
            if (boxLink) boxLink.style.display = "block";
            if (boxUpload) boxUpload.style.display = "none";
        }
    };

    // Handler File Dipilih untuk CV Calon Mentor Baru
    window.handleNewMentorCvFileChange = function (event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;

        uploadedNewMentorCvName = file.name;
        const reader = new FileReader();
        reader.onload = function (e) {
            uploadedNewMentorCvData = e.target.result;
            const dropzone = document.getElementById("dropzoneAddUserCv");
            const chip = document.getElementById("previewAddUserCvChip");
            const nameEl = document.getElementById("labelAddUserCvFileName");
            const sizeEl = document.getElementById("labelAddUserCvFileSize");

            if (dropzone) dropzone.style.display = "none";
            if (chip) chip.style.display = "flex";
            if (nameEl) nameEl.textContent = file.name;
            if (sizeEl) sizeEl.textContent = `(${(file.size / 1024).toFixed(1)} KB)`;

            showAdminToast("Berkas CV Dipilih", `Berkas "${file.name}" siap dilampirkan ke akun calon mentor.`, "success");
        };
        reader.readAsDataURL(file);
    };

    // Bersihkan Berkas CV yang Dipilih
    window.clearNewMentorCvFile = function (event) {
        if (event) event.stopPropagation();
        uploadedNewMentorCvData = null;
        uploadedNewMentorCvName = "";

        const fileInput = document.getElementById("inputAddUserCvFile");
        if (fileInput) fileInput.value = "";

        const dropzone = document.getElementById("dropzoneAddUserCv");
        const chip = document.getElementById("previewAddUserCvChip");
        if (chip) chip.style.display = "none";
        if (dropzone) dropzone.style.display = "block";
    };

    window.openAdminAddUserModal = function () {
        selectedNewUserRole = "Peserta";
        selectAddUserRole("Peserta");

        const addModalNama = document.getElementById("addModalNama");
        const addModalUsername = document.getElementById("addModalUsername");
        const addModalEmail = document.getElementById("addModalEmail");
        const addModalPhone = document.getElementById("addModalPhone");
        const addModalAlamat = document.getElementById("addModalAlamat");
        const addModalPassword = document.getElementById("addModalPassword");

        if (addModalNama) addModalNama.value = "";
        if (addModalUsername) addModalUsername.value = "";
        if (addModalEmail) addModalEmail.value = "";
        if (addModalPhone) addModalPhone.value = "";
        if (addModalAlamat) addModalAlamat.value = "";
        if (addModalPassword) {
            addModalPassword.value = "";
            addModalPassword.type = "password";
            isAddPassVisible = false;
        }

        clearNewMentorCvFile();
        const linkInp = document.getElementById("inputAddUserCvLinkUrl");
        if (linkInp) linkInp.value = "";
        setAddUserCvMode("upload");

        const modal = document.getElementById("modalAdminAddUser");
        if (modal) {
            modal.style.display = "flex";
            if (typeof gsap !== "undefined") {
                gsap.fromTo(modal.querySelector(".admin-modal-content"), { opacity: 0, scale: 0.94, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" });
            }
        }
    };

    window.closeAdminAddUserModal = function () {
        const modal = document.getElementById("modalAdminAddUser");
        if (modal) modal.style.display = "none";
    };

    window.selectAddUserRole = function (role) {
        selectedNewUserRole = role;
        const tabPeserta = document.getElementById("tabAddUserPeserta");
        const tabMentor = document.getElementById("tabAddUserMentor");
        const cvSection = document.getElementById("adminAddMentorCvSection");

        if (role === "Peserta") {
            if (tabPeserta) tabPeserta.classList.add("active");
            if (tabMentor) tabMentor.classList.remove("active");
            if (cvSection) cvSection.style.display = "none";
        } else {
            if (tabMentor) tabMentor.classList.add("active");
            if (tabPeserta) tabPeserta.classList.remove("active");
            if (cvSection) cvSection.style.display = "block";
        }
    };

    window.toggleAddUserPass = function () {
        const passEl = document.getElementById("addModalPassword");
        if (!passEl) return;
        isAddPassVisible = !isAddPassVisible;
        passEl.type = isAddPassVisible ? "text" : "password";
    };

    // Tombol + Tambah Pengguna Baru di Header Toolbar
    const btnAdminTambahUserBaru = document.getElementById("btnAdminTambahUserBaru");
    if (btnAdminTambahUserBaru) {
        btnAdminTambahUserBaru.addEventListener("click", openAdminAddUserModal);
    }

    // Submit Pendaftaran Pengguna Baru
    const btnAdminSubmitNewUser = document.getElementById("btnAdminSubmitNewUser");
    if (btnAdminSubmitNewUser) {
        btnAdminSubmitNewUser.addEventListener("click", () => {
            const namaEl = document.getElementById("addModalNama");
            const usernameEl = document.getElementById("addModalUsername");
            const angkatanEl = document.getElementById("addModalAngkatan");
            const emailEl = document.getElementById("addModalEmail");
            const phoneEl = document.getElementById("addModalPhone");
            const alamatEl = document.getElementById("addModalAlamat");
            const passEl = document.getElementById("addModalPassword");

            const nama = namaEl ? namaEl.value.trim() : "";
            const username = usernameEl ? usernameEl.value.trim().toLowerCase().replace(/^@/, '') : "";
            const email = emailEl ? emailEl.value.trim() : "";
            const password = passEl ? passEl.value.trim() : "";

            if (!nama || !username || !password) {
                showAdminToast("Data Belum Lengkap", "Harap lengkapi Nama Lengkap, Username, dan Kata Sandi.", "error");
                return;
            }

            const users = getUsersDB();
            if (users.some(u => u.username === username)) {
                showAdminToast("Username Duplikat", `Username @${username} sudah terdaftar, gunakan username lain.`, "error");
                return;
            }

            // Atur Berkas CV & Portofolio jika calon mentor
            let mentorCvName = "";
            let mentorCvLink = "";
            let mentorPortfolioName = "";
            let mentorPortfolioLink = "";

            if (selectedNewUserRole === "Mentor") {
                const firstName = nama.split(" ")[0];
                const linkVal = (document.getElementById("inputAddUserCvLinkUrl")?.value || "").trim();

                if (uploadedNewMentorCvData) {
                    mentorCvLink = uploadedNewMentorCvData;
                    mentorCvName = uploadedNewMentorCvName || `CV_${firstName}.pdf`;
                } else if (linkVal) {
                    mentorCvLink = linkVal;
                    mentorCvName = `Portofolio_${firstName}.link`;
                } else {
                    mentorCvName = `CV_${firstName}.pdf`;
                    mentorCvLink = "#";
                }
                mentorPortfolioName = `Portfolio_${firstName}.pdf`;
                mentorPortfolioLink = "#";
            }

            const newUser = {
                id: "usr_" + Date.now(),
                nama: nama,
                namaLengkap: nama,
                username: username,
                email: email || `${username}@hilal.institute`,
                password: password,
                role: selectedNewUserRole,
                status: selectedNewUserRole === "Mentor" ? "pending_approval" : "Aktif",
                angkatan: angkatanEl ? angkatanEl.value : "Angkatan 7",
                noTlp: phoneEl ? phoneEl.value.trim() : "-",
                alamatDomisili: alamatEl ? alamatEl.value.trim() : "Indramayu, Jawa Barat",
                alamat: alamatEl ? alamatEl.value.trim() : "Indramayu, Jawa Barat",
                cvName: mentorCvName,
                cvLink: mentorCvLink,
                portfolioName: mentorPortfolioName,
                portfolioLink: mentorPortfolioLink,
                joinedAt: new Date().toISOString().split("T")[0]
            };

            users.push(newUser);
            saveUsersDB(users);

            if (typeof CloudService !== "undefined" && typeof CloudService.createUserInSupabase === "function") {
                CloudService.createUserInSupabase(newUser);
            }

            closeAdminAddUserModal();
            renderMasterUsersTable();
            if (selectedNewUserRole === "Mentor") renderApprovalQueue();
            refreshDashboardStats();

            showAdminToast("Akun Berhasil Dibuat", `${selectedNewUserRole} baru telah berhasil ditambahkan ke dalam sistem${selectedNewUserRole === 'Mentor' ? ' beserta berkas CV terlampir' : ''}.`, "success");
        });
    }

    // ================= 7. TAB KENDALI KURIKULUM & PUSAT KURIKULUM (FIGMA REVISI TERBARU) =================
    const kurikulumViewList = document.getElementById("kurikulumViewList");
    const kurikulumViewDetail = document.getElementById("kurikulumViewDetail");
    const tbodyAdminKelasList = document.getElementById("tbodyAdminKelasList");
    const inputSearchKurikulumKelas = document.getElementById("inputSearchKurikulumKelas");
    const filterKurikulumStatus = document.getElementById("filterKurikulumStatus");
    const filterKurikulumMentor = document.getElementById("filterKurikulumMentor");
    const sortKurikulumKelas = document.getElementById("sortKurikulumKelas");
    const btnPusatKurikulumAction = document.getElementById("btnPusatKurikulumAction");
    const labelPusatKurikulumAction = document.getElementById("labelPusatKurikulumAction");

    // Detail View Elements
    const btnBackToKurikulumList = document.getElementById("btnBackToKurikulumList");
    const detailClassCodeBadge = document.getElementById("detailClassCodeBadge");
    const detailClassHeroTitle = document.getElementById("detailClassHeroTitle");
    const detailClassHeroDesc = document.getElementById("detailClassHeroDesc");
    const detailClassHeroMentor = document.getElementById("detailClassHeroMentor");
    const detailClassHeroMentorImg = document.getElementById("detailClassHeroMentorImg");
    const inputClassAnnouncement = document.getElementById("inputClassAnnouncement");
    const btnSaveClassAnnouncement = document.getElementById("btnSaveClassAnnouncement");
    const btnTabMateriDetail = document.getElementById("btnTabMateriDetail");
    const btnTabAktivitasDetail = document.getElementById("btnTabAktivitasDetail");
    const paneMateriDetailContainer = document.getElementById("paneMateriDetailContainer");
    const paneAktivitasDetailContainer = document.getElementById("paneAktivitasDetailContainer");
    const curriculumBabListContainer = document.getElementById("curriculumBabListContainer");
    const btnOpenAddBabModal = document.getElementById("btnOpenAddBabModal");
    const tbodyDetailClassStudents = document.getElementById("tbodyDetailClassStudents");

    // Modals
    const modalAdminTambahKelas = document.getElementById("modalAdminTambahKelas");
    const modalAdminTambahBab = document.getElementById("modalAdminTambahBab");
    const modalAdminTambahPart = document.getElementById("modalAdminTambahPart");
    const modalPlayKurikulumVideo = document.getElementById("modalPlayKurikulumVideo");

    let currentActiveDetailClassId = null;
    let currentKurikulumSearchQuery = "";
    let currentActivePusatTab = "tabKelas"; // MVP: 'tabKelas' | 'tabBankSoal' | 'tabMonitoring'
    let currentBankSoalCategory = "all";

    // 4 Kelas Utama Sesuai Gambar Revisi Terakhir (media_1795541499624_fbedb7da.jpg)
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

    // Data Pustaka Materi Sesuai Gambar 2 Top-Right
    const seedPustakaMateri = [
        { id: "mat_1", title: "Pengenalan Advokasi di Indonesia", type: "video", code: "KLS-ADV-01", duration: "08:45", icon: "â–¶", thumb: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=300&q=80", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" },
        { id: "mat_2", title: "Konsep Dasar Kebijakan Publik", type: "artikel", code: "KLS-POL-02", duration: "Artikel", icon: "âš–ï¸", thumb: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=300&q=80" },
        { id: "mat_3", title: "Materi Ringkasan Demokrasi", type: "dokumen", code: "KLS-DMK-04", duration: "PDF (2.4 MB)", icon: "ðŸ“„", thumb: "https://images.unsplash.com/photo-1450133064473-71024230f91b?w=300&q=80" },
        { id: "mat_4", title: "Kuis: Pemahaman Kebijakan Publik", type: "kuis", code: "KLS-POL-02", duration: "5 Soal Kuis", icon: "ðŸ“", status: "Aktif" },
        { id: "mat_5", title: "Tugas: Analisis Kasus", type: "tugas", code: "KLS-KEP-03", duration: "Deadline 3 Hari", icon: "ðŸ“‹", status: "Aktif" },
        { id: "mat_6", title: "Forum Diskusi Politik", type: "diskusi", code: "KLS-ADV-01", duration: "12 Peserta Diskusi", icon: "ðŸ’¬", status: "Aktif" }
    ];

    // Data Bank Soal Sesuai Gambar 2 Bottom-Left
    const seedBankSoal = [
        { id: "q1", question: "Apa tujuan utama dari advokasi?", category: "advokasi", difficulty: "Mudah", type: "Pilihan Ganda", date: "12 Okt 2026" },
        { id: "q2", question: "Sebutkan 3 prinsip kebijakan publik!", category: "kebijakan", difficulty: "Sedang", type: "Essay", date: "10 Okt 2026" },
        { id: "q3", question: "Apa yang dimaksud dengan demokrasi?", category: "komunikasi", difficulty: "Mudah", type: "Pilihan Ganda", date: "08 Okt 2026" },
        { id: "q4", question: "Analisis peran media dalam politik modern!", category: "kepemimpinan", difficulty: "Sulit", type: "Essay", date: "05 Okt 2026" },
        { id: "q5", question: "Bagaimana tahapan perumusan naskah akademik kebijakan?", category: "kebijakan", difficulty: "Sulit", type: "Essay", date: "03 Okt 2026" },
        { id: "q6", question: "Jelaskan etika komunikasi dalam kampanye pemilu!", category: "komunikasi", difficulty: "Sedang", type: "Pilihan Ganda", date: "01 Okt 2026" },
        { id: "q7", question: "Siapa pihak stakeholder utama dalam advokasi anggaran daerah?", category: "advokasi", difficulty: "Mudah", type: "Pilihan Ganda", date: "28 Sep 2026" },
        { id: "q8", question: "Apa indikator kepemimpinan transformasional di sektor publik?", category: "kepemimpinan", difficulty: "Sedang", type: "Essay", date: "25 Sep 2026" }
    ];

    function getKurikulumDB() {
        try {
            const raw = localStorage.getItem(KURIKULUM_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.classes)) {
                    if (window.IS_ZERO_STATE) {
                        return parsed;
                    }
                    if (parsed.classes.length > 0) {
                        const hasTataKelola = parsed.classes.some(c => c.id === "cls_tatakelola_00");
                        if (!hasTataKelola && defaultSeedClasses && defaultSeedClasses[0]) {
                            parsed.classes.unshift(defaultSeedClasses[0]);
                            saveKurikulumDB(parsed);
                        }
                        return parsed;
                    }
                }
            }
        } catch (e) { }
        const init = { classes: window.IS_ZERO_STATE ? [] : defaultSeedClasses };
        if (!window.IS_ZERO_STATE) {
            saveKurikulumDB(init);
        }
        return init;
    }

    function saveKurikulumDB(data) {
        try {
            localStorage.setItem(KURIKULUM_KEY, JSON.stringify(data));
        } catch (e) {
            console.error("Gagal menyimpan kurikulum DB:", e);
        }
    }

    // ================= DATA SEED BANK SOAL & PEMAHAMAN (CRUD LENGKAP) =================
    const PEMAHAMAN_KEY = "hhi_pemahaman_db_v2";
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
                    if (window.IS_ZERO_STATE) return parsed;
                    if (parsed.length > 0) return parsed;
                }
            }
        } catch (e) { }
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

    // STATE FILTER & SEARCH BANK SOAL & PEMAHAMAN
    let currentPemahamanFilter = "all";
    let currentPemahamanSearchQuery = "";

    function switchKurikulumMainMode(mode) {
        if (mode === "pemahaman") {
            switchPusatKurikulumTab("tabBankSoal");
        } else {
            switchPusatKurikulumTab("tabKelas");
        }
    }

    // RENDER KARTU KELAS INTERAKTIF (SESUAI GAMBAR 1)
    function renderKelolaKelasCards() {
        const container = document.getElementById("containerKelolaKelasCards");
        if (!container) return;
        const db = getKurikulumDB();
        const classes = db.classes || [];

        container.innerHTML = "";
        classes.forEach(cls => {
            const card = document.createElement("div");
            card.className = "kelola-kelas-card";
            card.onclick = () => openKurikulumDetailClass(cls.id);

            const babCount = cls.chapters ? cls.chapters.length : (cls.chaptersCount || 2);
            const studentCount = cls.studentsCount || 3;

            card.innerHTML = `
                <div class="kelola-kelas-card-left">
                    <div class="kelola-kelas-card-header">
                        <span class="kelola-kelas-card-title">${cls.name}</span>
                        <span class="kelola-kelas-card-code">${cls.code || 'KLS'}</span>
                    </div>
                    <div class="kelola-kelas-card-desc">${cls.desc || 'Deskripsi kurikulum kelas pembelajaran.'}</div>
                    <div class="kelola-kelas-card-meta">
                        <span>ðŸ“– ${babCount} Modul Materi</span>
                        <span>â€¢</span>
                        <span>ðŸ‘¥ ${studentCount} Siswa Terdaftar</span>
                    </div>
                </div>
                <div class="kelola-kelas-card-arrow">â€º</div>
            `;
            container.appendChild(card);
        });
    }

    // RENDER KELOLA PEMAHAMAN (SESUAI GAMBAR 4 & 5)
    function renderPemahamanCards() {
        const container = document.getElementById("containerPemahamanList");
        if (!container) return;
        const allItems = getPemahamanDB();

        // Update 4 Metric Pills
        const countPG = allItems.filter(i => i.type === "Pilihan Ganda").length;
        const countCP = allItems.filter(i => i.type === "Checkpoint").length;
        const countFC = allItems.filter(i => i.type === "Flash Card").length;
        const countTG = allItems.filter(i => i.type === "Tugas").length;

        const elPG = document.getElementById("metricCountKuisPG");
        const elCP = document.getElementById("metricCountCheckpoint");
        const elFC = document.getElementById("metricCountFlashcard");
        const elTG = document.getElementById("metricCountTugas");
        const elDraft = document.getElementById("statPusatDraftMateri");
        if (elPG) elPG.textContent = countPG;
        if (elCP) elCP.textContent = countCP;
        if (elFC) elFC.textContent = countFC;
        if (elTG) elTG.textContent = countTG;
        if (elDraft) elDraft.textContent = allItems.length;

        // Filter by type
        let filtered = allItems;
        if (currentPemahamanFilter !== "all") {
            filtered = filtered.filter(i => i.type === currentPemahamanFilter);
        }

        // Filter by search query
        if (currentPemahamanSearchQuery.trim()) {
            const q = currentPemahamanSearchQuery.toLowerCase();
            filtered = filtered.filter(i =>
                (i.title && i.title.toLowerCase().includes(q)) ||
                (i.desc && i.desc.toLowerCase().includes(q)) ||
                (i.linkedClassName && i.linkedClassName.toLowerCase().includes(q))
            );
        }

        if (filtered.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:40px 20px; color:var(--text-muted); font-size:13px; font-weight:700;">
                    ðŸ” Tidak ada pemahaman yang cocok dengan filter atau pencarian Anda.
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
                ? `<span class="pemahaman-card-tag">ðŸ”— Terkait di ${item.linkedClassName} ${item.linkedBab ? '(' + item.linkedBab + ')' : ''}</span>`
                : `<span class="pemahaman-card-tag draft">ðŸ“„ Draf Bebas (Belum Tertaut)</span>`;

            card.innerHTML = `
                <div class="pemahaman-card-top-row">
                    <div class="pemahaman-card-title-group">
                        <span style="font-size:18px;">${typeIcon}</span>
                        <h4 class="pemahaman-card-title">${item.title}</h4>
                        <span class="pemahaman-type-badge ${typeClass}">${typeLabel}</span>
                    </div>
                </div>
                ${tagHtml}
                <p class="pemahaman-card-desc">${item.desc}</p>
                <div class="pemahaman-card-footer">
                    <span style="font-size:11px; color:var(--text-muted); font-weight:700;">Dibuat: ${item.date || 'Terbaru'}</span>
                    <div class="pemahaman-card-actions">
                        <button type="button" class="btn-pemahaman-action" onclick="previewPemahamanItem('${item.id}')">
                            <span>ðŸ‘ï¸</span> Pratinjau
                        </button>
                        <button type="button" class="btn-pemahaman-action" onclick="editPemahamanItem('${item.id}')">
                            <span>âœï¸</span> Edit
                        </button>
                        <button type="button" class="btn-pemahaman-action danger" onclick="deletePemahamanItem('${item.id}')">
                            <span>ðŸ—‘ï¸</span> Hapus
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    function filterPemahamanType(type) {
        currentPemahamanFilter = type;
        const tags = document.querySelectorAll(".pemahaman-filter-tag");
        tags.forEach(t => {
            if (t.getAttribute("data-filter") === type) t.classList.add("active");
            else t.classList.remove("active");
        });
        renderPemahamanCards();
    }

    function onPemahamanSearchChange() {
        const input = document.getElementById("inputSearchPemahaman");
        currentPemahamanSearchQuery = input ? input.value : "";
        renderPemahamanCards();
    }

    // ================= MODAL PILIH JENIS PEMAHAMAN (SESUAI GAMBAR 6) =================
    function openModalPilihJenisPemahaman() {
        const modal = document.getElementById("modalPilihJenisPemahaman");
        if (modal) modal.style.display = "flex";
    }

    function closeModalPilihJenisPemahaman() {
        const modal = document.getElementById("modalPilihJenisPemahaman");
        if (modal) modal.style.display = "none";
    }

    function pilihJenisDanBuatPemahaman(type) {
        closeModalPilihJenisPemahaman();
        openDedicatedBuilderSoal(type);
    }

    // ================= DEDICATED FULL-PAGE BUILDER SOAL & EVALUASI (GAMBAR 2 & 3) =================
    let currentBuilderDifficulty = "Sedang";
    let currentBuilderPGOptions = [
        { text: "Harus mendapatkan izin tertulis dari Kepolisian 14 hari sebelumnya.", isCorrect: false },
        { text: "Memberitahukan secara tertulis kepada Kepolisian setempat selambat-lambatnya 3x24 jam sebelum kegiatan.", isCorrect: true },
        { text: "Memiliki minimal 100 orang peserta dan didampingi kuasa hukum.", isCorrect: false },
        { text: "Tidak memerlukan pemberitahuan apa pun jika di akhir pekan.", isCorrect: false }
    ];

    function openDedicatedBuilderSoal(type, editItem = null) {
        closeModalPilihJenisPemahaman();
        const builderView = document.getElementById("viewDedicatedBuilderSoal");
        if (!builderView) return;

        // Sembunyikan seluruh modul dan tampilkan builder view secara eksklusif
        navItems.forEach(item => {
            if (item.view) item.view.style.display = "none";
        });
        builderView.style.display = "block";
        window.scrollTo({ top: 0, behavior: "smooth" });

        const pType = type || (editItem ? editItem.type : "Pilihan Ganda");
        const typeInput = document.getElementById("builderCurrentType");
        const editIdInput = document.getElementById("builderEditId");
        const breadcrumbType = document.getElementById("builderBreadcrumbType");
        const pageTitle = document.getElementById("builderPageTitle");
        const titleInput = document.getElementById("inputBuilderTitle");
        const labelTitle = document.getElementById("labelBuilderTitle");
        const categorySelect = document.getElementById("selectBuilderCategory");
        const selectClass = document.getElementById("selectBuilderTautanKelas");

        if (typeInput) typeInput.value = pType;
        if (editIdInput) editIdInput.value = editItem ? editItem.id : "";
        if (breadcrumbType) breadcrumbType.textContent = pType;

        const isEdit = !!editItem;
        if (pageTitle) {
            pageTitle.textContent = isEdit ? `Edit ${pType}` : `Buat ${pType} Baru`;
        }

        // Populate kelas dropdown
        if (selectClass) {
            selectClass.innerHTML = `<option value="">-- Draf Bebas (Belum Tertaut ke Kelas) --</option>`;
            const kurDB = getKurikulumDB();
            (kurDB.classes || []).forEach(c => {
                const opt = document.createElement("option");
                opt.value = c.id;
                opt.textContent = `${c.name} (${c.code || 'KLS'})`;
                if (editItem && editItem.linkedClassId === c.id) opt.selected = true;
                selectClass.appendChild(opt);
            });
        }

        // Reset & populate form sections based on type
        const secPG = document.getElementById("sectionBuilderFormPG");
        const secCP = document.getElementById("sectionBuilderFormCP");
        const secFC = document.getElementById("sectionBuilderFormFC");
        const secTG = document.getElementById("sectionBuilderFormTG");

        const setPG = document.getElementById("settingsBoxPG");
        const setCP = document.getElementById("settingsBoxCP");
        const setFC = document.getElementById("settingsBoxFC");
        const setTG = document.getElementById("settingsBoxTG");

        const btnBottomTambah = document.getElementById("btnBuilderBottomTambah");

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

        // Set Labels & Initial Values
        if (pType === "Pilihan Ganda") {
            if (labelTitle) labelTitle.innerHTML = `JUDUL KUIS <span style="color:#ef4444;">*</span>`;
            if (titleInput) titleInput.value = isEdit ? editItem.title : "Kuis Logika Demonstrasi & DPR";
            const inpQ = document.getElementById("inputPGPertanyaan");
            if (inpQ) inpQ.value = isEdit ? editItem.desc : "Apa syarat utama penyampaian aspirasi di muka umum menurut UU No. 9 Tahun 1998?";

            if (isEdit && editItem.options) {
                currentBuilderPGOptions = editItem.options.map((optText, idx) => ({
                    text: optText,
                    isCorrect: idx === (editItem.correctIndex || 0)
                }));
            } else {
                currentBuilderPGOptions = [
                    { text: "Harus mendapatkan izin tertulis dari Kepolisian 14 hari sebelumnya.", isCorrect: false },
                    { text: "Memberitahukan secara tertulis kepada Kepolisian setempat selambat-lambatnya 3x24 jam sebelum kegiatan.", isCorrect: true },
                    { text: "Memiliki minimal 100 orang peserta dan didampingi kuasa hukum.", isCorrect: false },
                    { text: "Tidak memerlukan pemberitahuan apa pun jika di akhir pekan.", isCorrect: false }
                ];
            }
            renderPGOpsiList();
        } else if (pType === "Checkpoint") {
            if (labelTitle) labelTitle.innerHTML = `JUDUL CHECKPOINT <span style="color:#ef4444;">*</span>`;
            if (titleInput) titleInput.value = isEdit ? editItem.title : "Checkpoint 1 - Bab 1";
            const inpQ = document.getElementById("inputCPPertanyaan");
            if (inpQ) inpQ.value = isEdit ? editItem.desc : "Jelaskan prinsip transparansi dan akuntabilitas dalam advokasi kebijakan daerah!";
            const inpRubrik = document.getElementById("inputCPRubrik");
            if (inpRubrik) inpRubrik.value = "Siswa harus menyebutkan minimal 2 aspek keterbukaan informasi dan 1 bentuk tanggung jawab hukum/moral.";
        } else if (pType === "Flash Card") {
            if (labelTitle) labelTitle.innerHTML = `JUDUL DECK FLASHCARD <span style="color:#ef4444;">*</span>`;
            if (titleInput) titleInput.value = isEdit ? editItem.title : "Flash Card 3D: Istilah Konstitusi & Tata Negara";
            const inpFront = document.getElementById("inputFCFront");
            if (inpFront) inpFront.value = isEdit ? editItem.desc : "Trias Politika";
            const inpBack = document.getElementById("inputFCBack");
            if (inpBack) inpBack.value = isEdit ? (editItem.flashcardBack || "") : "Trias Politika membagi kekuasaan menjadi: Legislatif (Pembuat UU), Eksekutif (Pelaksana UU), dan Yudikatif (Pengawas Kehakiman).";
        } else if (pType === "Tugas") {
            if (labelTitle) labelTitle.innerHTML = `JUDUL TUGAS & STUDI KASUS <span style="color:#ef4444;">*</span>`;
            if (titleInput) titleInput.value = isEdit ? editItem.title : "Tugas Studi Kasus: Perancangan Draft Aspirasi Publik";
            const inpPetunjuk = document.getElementById("inputTGPetunjuk");
            if (inpPetunjuk) inpPetunjuk.value = isEdit ? editItem.desc : "Susun naskah advokasi publik untuk isu lingkungan hidup dan transparansi anggaran daerah berdasarkan peraturan perundangan terkait.";
        }

        setBuilderDifficulty("Sedang");
        updateLivePhonePreview();
    }

    function closeDedicatedBuilderSoal() {
        const builderView = document.getElementById("viewDedicatedBuilderSoal");
        if (builderView) builderView.style.display = "none";
        window.switchAdminSection("viewKurikulum");
        switchPusatKurikulumTab("tabBankSoal");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function setBuilderDifficulty(level) {
        currentBuilderDifficulty = level;
        const chips = document.querySelectorAll("#viewDedicatedBuilderSoal .diff-chip");
        chips.forEach(c => {
            if (c.textContent.trim().toLowerCase() === level.toLowerCase()) {
                c.classList.add("active");
            } else {
                c.classList.remove("active");
            }
        });
    }

    function renderPGOpsiList() {
        const container = document.getElementById("containerPGOpsiList");
        if (!container) return;
        container.innerHTML = "";

        currentBuilderPGOptions.forEach((opt, idx) => {
            const row = document.createElement("div");
            row.className = `pg-option-row ${opt.isCorrect ? 'is-correct' : ''}`;
            const char = String.fromCharCode(65 + idx);

            row.innerHTML = `
                <input type="radio" name="builderRadioKunciPG" value="${idx}" ${opt.isCorrect ? 'checked' : ''} onchange="setBuilderPGKunci(${idx})">
                <span style="font-weight:800; font-size:12px; width:18px;">${char}</span>
                <input type="text" value="${escapeHtml(opt.text)}" placeholder="Ketik pilihan jawaban ${char}..." oninput="onBuilderPGOptionTextChange(${idx}, this.value)">
                ${opt.isCorrect ? '<span class="badge-kunci-jawaban">âœ“ Kunci Jawaban</span>' : ''}
                <button type="button" class="btn-remove-option" onclick="hapusPGOpsi(${idx})" title="Hapus opsi">âœ•</button>
            `;
            container.appendChild(row);
        });
        updateLivePhonePreview();
    }

    window.setBuilderPGKunci = function (targetIdx) {
        currentBuilderPGOptions.forEach((opt, idx) => {
            opt.isCorrect = (idx === targetIdx);
        });
        renderPGOpsiList();
    };

    window.onBuilderPGOptionTextChange = function (idx, newText) {
        if (currentBuilderPGOptions[idx]) {
            currentBuilderPGOptions[idx].text = newText;
            updateLivePhonePreview();
        }
    };

    window.tambahPGOpsiBaru = function () {
        if (currentBuilderPGOptions.length >= 6) {
            showAdminToast("Batas Maksimal", "Maksimal 6 pilihan opsi jawaban.", "warning");
            return;
        }
        currentBuilderPGOptions.push({ text: "Pilihan baru", isCorrect: false });
        renderPGOpsiList();
    };

    window.hapusPGOpsi = function (idx) {
        if (currentBuilderPGOptions.length <= 2) {
            showAdminToast("Peringatan", "Minimal harus ada 2 opsi pilihan jawaban.", "warning");
            return;
        }
        const wasCorrect = currentBuilderPGOptions[idx].isCorrect;
        currentBuilderPGOptions.splice(idx, 1);
        if (wasCorrect && currentBuilderPGOptions.length > 0) {
            currentBuilderPGOptions[0].isCorrect = true;
        }
        renderPGOpsiList();
    };

    let builderCardFlipped = false;
    window.testFlipBuilderCard = function () {
        builderCardFlipped = !builderCardFlipped;
        const cardBox = document.querySelector("#phoneLiveScreenBody .flashcard-3d-box");
        if (cardBox) cardBox.classList.toggle("flipped", builderCardFlipped);
    };

    // Live WYSIWYG Mobile Screen Renderer
    function updateLivePhonePreview() {
        const screen = document.getElementById("phoneLiveScreenBody");
        if (!screen) return;

        const type = document.getElementById("builderCurrentType")?.value || "Pilihan Ganda";
        const title = document.getElementById("inputBuilderTitle")?.value || "Judul Soal";

        if (type === "Pilihan Ganda") {
            const question = document.getElementById("inputPGPertanyaan")?.value || "Pertanyaan kuis...";
            let optsHtml = "";
            currentBuilderPGOptions.forEach((opt, i) => {
                const char = String.fromCharCode(65 + i);
                optsHtml += `
                    <div style="padding:7px 9px; border-radius:8px; border:1px solid ${opt.isCorrect ? '#10b981' : 'var(--border-color)'}; background:${opt.isCorrect ? 'rgba(16,185,129,0.1)' : 'var(--bg-card)'}; font-size:10px; font-weight:600; display:flex; align-items:center; gap:6px; margin-bottom:5px;">
                        <span style="width:16px; height:16px; border-radius:50%; background:var(--bg-page); display:flex; align-items:center; justify-content:center; font-size:9px; border:1px solid var(--border-color); font-weight:800;">${char}</span>
                        <span style="flex:1;">${escapeHtml(opt.text)}</span>
                    </div>
                `;
            });

            screen.innerHTML = `
                <div style="font-size:9.5px; font-weight:800; color:#2563eb; text-transform:uppercase; margin-bottom:3px;">ðŸ“ Butir #1 â€¢ Kuis PG</div>
                <div style="font-size:11.5px; font-weight:900; color:var(--text-main); margin-bottom:8px; line-height:1.4;">${escapeHtml(question)}</div>
                <div style="display:flex; flex-direction:column;">
                    ${optsHtml}
                </div>
                <button type="button" style="margin-top:auto; padding:8px; border-radius:8px; background:#2563eb; color:#ffffff; font-size:10.5px; font-weight:800; border:none; cursor:pointer;">
                    Kirim Jawaban
                </button>
            `;
        } else if (type === "Checkpoint") {
            const question = document.getElementById("inputCPPertanyaan")?.value || "Jelaskan prinsip refleksi...";
            screen.innerHTML = `
                <div style="font-size:9.5px; font-weight:800; color:#d97706; text-transform:uppercase; margin-bottom:3px;">ðŸ“ Checkpoint Pasca-Video</div>
                <div style="font-size:11.5px; font-weight:900; color:var(--text-main); margin-bottom:8px; line-height:1.4;">${escapeHtml(question)}</div>
                <div style="font-size:9.5px; color:var(--text-muted); margin-bottom:8px;">Jawab pertanyaan refleksi di bawah ini sebelum melanjutkan bab berikutnya.</div>
                <textarea rows="4" placeholder="Ketik jawaban refleksi Anda di sini..." style="width:100%; padding:8px; border:1px solid var(--border-color); border-radius:8px; font-size:10px; font-family:inherit; background:var(--bg-page); color:var(--text-main); margin-bottom:8px; outline:none; resize:none;"></textarea>
                <button type="button" style="margin-top:auto; padding:8px; border-radius:8px; background:#2563eb; color:#ffffff; font-size:10.5px; font-weight:800; border:none; cursor:pointer;">
                    Kirim Jawaban (Tunggu 30 Detik)
                </button>
            `;
        } else if (type === "Flash Card") {
            const front = document.getElementById("inputFCFront")?.value || "Istilah Kunci";
            const back = document.getElementById("inputFCBack")?.value || "Definisi konsep penting.";
            screen.innerHTML = `
                <div style="font-size:9.5px; font-weight:800; color:#7c3aed; text-transform:uppercase; margin-bottom:6px;">ðŸŽ´ Flash Card 3D</div>
                <div class="flashcard-3d-scene" style="height:210px; margin:0;" onclick="this.querySelector('.flashcard-3d-box').classList.toggle('flipped')">
                    <div class="flashcard-3d-box ${builderCardFlipped ? 'flipped' : ''}">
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
                <div style="font-size:9px; color:var(--text-muted); text-align:center; margin-top:auto;">Mode: Acak â€¢ Target: 100% Penguasaan</div>
            `;
        } else if (type === "Tugas") {
            const petunjuk = document.getElementById("inputTGPetunjuk")?.value || "Petunjuk tugas mandiri...";
            screen.innerHTML = `
                <div style="font-size:9.5px; font-weight:800; color:#059669; text-transform:uppercase; margin-bottom:3px;">ðŸ“‹ Tugas Studi Kasus</div>
                <div style="font-size:11.5px; font-weight:900; color:var(--text-main); margin-bottom:6px;">${escapeHtml(title)}</div>
                <div style="font-size:9.5px; color:var(--text-muted); line-height:1.4; margin-bottom:10px; max-height:80px; overflow-y:auto;">${escapeHtml(petunjuk)}</div>
                <div style="border:1.5px dashed var(--border-color); border-radius:8px; padding:12px; text-align:center; background:var(--bg-page); margin-bottom:8px;">
                    <span style="font-size:20px;">ðŸ“¤</span>
                    <div style="font-size:10px; font-weight:800; color:var(--primary); margin-top:2px;">Upload Tugas (PDF / Link)</div>
                    <div style="font-size:8.5px; color:var(--text-muted);">Maks. 15MB</div>
                </div>
                <button type="button" style="margin-top:auto; padding:8px; border-radius:8px; background:#10b981; color:#ffffff; font-size:10.5px; font-weight:800; border:none; cursor:pointer;">
                    Kirim Tugas Saya
                </button>
            `;
        }
    }

    function saveDedicatedBuilderSoal(isDraft = false) {
        const type = document.getElementById("builderCurrentType")?.value || "Pilihan Ganda";
        const editId = document.getElementById("builderEditId")?.value || "";
        const title = (document.getElementById("inputBuilderTitle")?.value || "").trim();
        const selectClass = document.getElementById("selectBuilderTautanKelas");

        if (!title) {
            showAdminToast("Data Belum Lengkap", "Judul butir evaluasi wajib diisi!", "warning");
            return;
        }

        let desc = "";
        let options = [];
        let correctIndex = 0;
        let flashcardBack = "";

        if (type === "Pilihan Ganda") {
            desc = (document.getElementById("inputPGPertanyaan")?.value || "").trim();
            if (!desc) {
                showAdminToast("Data Belum Lengkap", "Pertanyaan kuis wajib diisi!", "warning");
                return;
            }
            options = currentBuilderPGOptions.map(o => o.text);
            const foundIdx = currentBuilderPGOptions.findIndex(o => o.isCorrect);
            correctIndex = foundIdx !== -1 ? foundIdx : 0;
        } else if (type === "Checkpoint") {
            desc = (document.getElementById("inputCPPertanyaan")?.value || "").trim();
            if (!desc) {
                showAdminToast("Data Belum Lengkap", "Pertanyaan checkpoint refleksi wajib diisi!", "warning");
                return;
            }
        } else if (type === "Flash Card") {
            desc = (document.getElementById("inputFCFront")?.value || "").trim();
            flashcardBack = (document.getElementById("inputFCBack")?.value || "").trim();
            if (!desc || !flashcardBack) {
                showAdminToast("Data Belum Lengkap", "Sisi muka dan sisi belakang flashcard wajib diisi!", "warning");
                return;
            }
        } else if (type === "Tugas") {
            desc = (document.getElementById("inputTGPetunjuk")?.value || "").trim();
            if (!desc) {
                showAdminToast("Data Belum Lengkap", "Petunjuk pengerjaan tugas wajib diisi!", "warning");
                return;
            }
        }

        let linkedClassId = "";
        let linkedClassName = "";
        let linkedBab = "";
        if (selectClass && selectClass.value) {
            linkedClassId = selectClass.value;
            const kurDB = getKurikulumDB();
            const foundCls = (kurDB.classes || []).find(c => c.id === linkedClassId);
            if (foundCls) {
                linkedClassName = foundCls.name;
                linkedBab = "Bab 1";
            }
        }

        const db = getPemahamanDB();
        if (editId) {
            const idx = db.findIndex(i => i.id === editId);
            if (idx !== -1) {
                db[idx].title = title;
                db[idx].desc = desc;
                db[idx].linkedClassId = linkedClassId;
                db[idx].linkedClassName = linkedClassName;
                db[idx].linkedBab = linkedBab;
                if (options.length > 0) db[idx].options = options;
                db[idx].correctIndex = correctIndex;
                if (flashcardBack) db[idx].flashcardBack = flashcardBack;
                db[idx].difficulty = currentBuilderDifficulty;
                db[idx].isDraft = isDraft;
            }
            showAdminToast("Perubahan Disimpan", `Butir soal '${type}' berhasil diperbarui!`, "success");
        } else {
            const newObj = {
                id: "pm_" + Date.now(),
                type: type,
                title: title,
                desc: desc,
                linkedClassId: linkedClassId,
                linkedClassName: linkedClassName,
                linkedBab: linkedBab,
                options: options,
                correctIndex: correctIndex,
                flashcardBack: flashcardBack,
                difficulty: currentBuilderDifficulty,
                isDraft: isDraft,
                date: "Hari ini"
            };
            db.unshift(newObj);
            showAdminToast("Soal Berhasil Dibuat", `Butir soal '${type}' berhasil disimpan ke Bank Soal!`, "success");
        }

        savePemahamanDB(db);
        closeDedicatedBuilderSoal();
        renderPemahamanCards();
    }

    function handleBuilderTambahItem() {
        showAdminToast("Fitur Multi-Butir", "Butir soal baru berhasil disiapkan.", "info");
    }

    function handleBuilderDuplicate() {
        showAdminToast("Duplikasi", "Soal berhasil diduplikasi ke draf baru.", "success");
    }

    function handleBuilderHapus() {
        if (confirm("Reset seluruh isian soal pada builder ini?")) {
            const titleInput = document.getElementById("inputBuilderTitle");
            if (titleInput) titleInput.value = "";
            updateLivePhonePreview();
        }
    }

    function handleBuilderMediaUpload(input) {
        if (!input || !input.files || input.files.length === 0) return;
        const file = input.files[0];
        const lbl = document.getElementById("builderMediaFileLabel");
        if (lbl) lbl.textContent = `ðŸ“Ž ${file.name}`;
        showAdminToast("Media Dipilih", `Berkas '${file.name}' siap dilampirkan.`, "info");
    }

    // ================= FORM TAMBAH / EDIT PEMAHAMAN =================
    function openModalFormPemahaman(data) {
        openDedicatedBuilderSoal(data && data.type ? data.type : "Pilihan Ganda", data && data.id ? data : null);
    }

    function closeModalFormPemahaman() {
        const modal = document.getElementById("modalFormPemahaman");
        if (modal) modal.style.display = "none";
    }

    function saveDataPemahaman() {
        const idInput = document.getElementById("inputPemahamanId");
        const typeInput = document.getElementById("inputPemahamanType");
        const titleInput = document.getElementById("inputPemahamanTitle");
        const descInput = document.getElementById("inputPemahamanDesc");
        const selectClass = document.getElementById("selectPemahamanTautanKelas");

        if (!titleInput || !titleInput.value.trim()) {
            showAdminToast("Data Belum Lengkap", "Judul atau topik butir soal wajib diisi!", "warning");
            return;
        }
        if (!descInput || !descInput.value.trim()) {
            showAdminToast("Data Belum Lengkap", "Pertanyaan atau petunjuk butir soal wajib diisi!", "warning");
            return;
        }

        const db = getPemahamanDB();
        const pType = typeInput ? typeInput.value : "Pilihan Ganda";
        const editId = idInput ? idInput.value : "";

        let linkedClassId = "";
        let linkedClassName = "";
        let linkedBab = "";
        if (selectClass && selectClass.value) {
            linkedClassId = selectClass.value;
            const kurDB = getKurikulumDB();
            const foundCls = (kurDB.classes || []).find(c => c.id === linkedClassId);
            if (foundCls) {
                linkedClassName = foundCls.name;
                linkedBab = "Bab 1";
            }
        }

        let options = [];
        let correctIndex = 0;
        let flashcardBack = "";

        if (pType === "Pilihan Ganda") {
            const op0 = document.getElementById("inputOpsiPG0")?.value || "Pilihan A";
            const op1 = document.getElementById("inputOpsiPG1")?.value || "Pilihan B";
            const op2 = document.getElementById("inputOpsiPG2")?.value || "Pilihan C";
            const op3 = document.getElementById("inputOpsiPG3")?.value || "Pilihan D";
            options = [op0, op1, op2, op3];
            const radios = document.getElementsByName("radioKunciPG");
            radios.forEach((r, idx) => {
                if (r.checked) correctIndex = idx;
            });
        } else if (pType === "Flash Card") {
            flashcardBack = document.getElementById("inputFlashcardBack")?.value || "Penjelasan istilah...";
        }

        if (editId) {
            const idx = db.findIndex(i => i.id === editId);
            if (idx !== -1) {
                db[idx].title = titleInput.value.trim();
                db[idx].desc = descInput.value.trim();
                db[idx].linkedClassId = linkedClassId;
                db[idx].linkedClassName = linkedClassName;
                db[idx].linkedBab = linkedBab;
                if (options.length > 0) db[idx].options = options;
                db[idx].correctIndex = correctIndex;
                if (flashcardBack) db[idx].flashcardBack = flashcardBack;
            }
            showAdminToast("Perubahan Disimpan", "Butir soal berhasil diperbarui di Bank Soal.", "success");
        } else {
            const newObj = {
                id: "pm_" + Date.now(),
                type: pType,
                title: titleInput.value.trim(),
                desc: descInput.value.trim(),
                linkedClassId: linkedClassId,
                linkedClassName: linkedClassName,
                linkedBab: linkedBab,
                options: options,
                correctIndex: correctIndex,
                flashcardBack: flashcardBack,
                date: "Hari ini"
            };
            db.unshift(newObj);
            showAdminToast("Soal Berhasil Ditambahkan", `Butir soal '${pType}' berhasil disimpan ke Bank Soal.`, "success");

            // Sinkronkan ke dropdown linked quiz jika modal Tambah Part sedang aktif
            const selectQuiz = document.getElementById("selectPartLinkedQuiz");
            if (selectQuiz) {
                let ico = "ðŸ“";
                if (pType === "Checkpoint") ico = "ðŸ“";
                else if (pType === "Flash Card") ico = "ðŸŽ´";
                else if (pType === "Tugas") ico = "ðŸ“‹";
                const opt = document.createElement("option");
                opt.value = newObj.id;
                opt.textContent = `${ico} [${newObj.type}] ${newObj.title} (Baru)`;
                opt.setAttribute("data-title", newObj.title);
                opt.selected = true;
                selectQuiz.insertBefore(opt, selectQuiz.children[1] || null);
            }
        }

        savePemahamanDB(db);
        closeModalFormPemahaman();
        renderPemahamanCards();
    }

    function editPemahamanItem(id) {
        const db = getPemahamanDB();
        const item = db.find(i => i.id === id);
        if (item) openModalFormPemahaman(item);
    }

    function deletePemahamanItem(id) {
        if (!confirm("Apakah Anda yakin ingin menghapus pemahaman ini?")) return;
        let db = getPemahamanDB();
        db = db.filter(i => i.id !== id);
        savePemahamanDB(db);
        showAdminToast("Pemahaman Dihapus", "Item telah berhasil dihapus dari kurikulum.", "error");
        renderPemahamanCards();
    }

    // ================= PREVIEW PEMAHAMAN INTERAKTIF =================
    function previewPemahamanItem(id) {
        const db = getPemahamanDB();
        const item = db.find(i => i.id === id);
        if (!item) return;

        const modal = document.getElementById("modalPreviewPemahaman");
        const titleEl = document.getElementById("previewPemahamanTitle");
        const iconEl = document.getElementById("previewPemahamanIcon");
        const tagEl = document.getElementById("previewPemahamanTag");
        const bodyEl = document.getElementById("previewPemahamanBody");
        if (!modal || !bodyEl) return;

        titleEl.textContent = item.title;
        tagEl.textContent = item.linkedClassName ? `ðŸ”— Terkait di ${item.linkedClassName}` : `ðŸ“„ Draf Bebas (Belum Tertaut)`;

        if (item.type === "Flash Card") {
            iconEl.textContent = "ðŸŽ´";
            bodyEl.innerHTML = `
                <div class="flashcard-3d-scene" onclick="this.querySelector('.flashcard-3d-box').classList.toggle('flipped')">
                    <div class="flashcard-3d-box">
                        <div class="flashcard-face front">
                            <span style="font-size:32px; margin-bottom:8px;">ðŸ’¡</span>
                            <h3 style="font-size:16px; font-weight:900; margin:0 0 6px 0;">${item.title}</h3>
                            <p style="font-size:12.5px; opacity:0.9; margin:0;">${item.desc}</p>
                            <span style="margin-top:14px; font-size:10.5px; font-weight:800; background:rgba(255,255,255,0.2); padding:3px 10px; border-radius:999px;">ðŸ”„ Ketuk Kartu Untuk Membalik</span>
                        </div>
                        <div class="flashcard-face back">
                            <span style="font-size:32px; margin-bottom:8px;">ðŸ“–</span>
                            <h4 style="font-size:14px; font-weight:900; color:#2563eb; margin:0 0 6px 0;">Penjelasan Konsep</h4>
                            <p style="font-size:12.5px; color:var(--text-main); margin:0; line-height:1.5;">${item.flashcardBack || item.desc}</p>
                            <span style="margin-top:14px; font-size:10.5px; font-weight:800; color:var(--text-muted);">ðŸ”„ Ketuk lagi untuk balik ke depan</span>
                        </div>
                    </div>
                </div>
            `;
        } else if (item.type === "Pilihan Ganda") {
            iconEl.textContent = "ðŸ“";
            const opts = item.options || ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"];
            const optsHtml = opts.map((opt, i) => `
                <div class="preview-pg-opt" onclick="checkPreviewQuizAnswer(this, ${i}, ${item.correctIndex || 0})" style="padding:10px 14px; border:1.5px solid var(--border-color); border-radius:10px; background:var(--bg-page); color:var(--text-main); font-size:12px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:space-between; transition:all 0.15s ease;">
                    <span><b>${String.fromCharCode(65 + i)}.</b> ${opt}</span>
                    <span class="preview-opt-status"></span>
                </div>
            `).join("");

            bodyEl.innerHTML = `
                <div style="font-size:13.5px; font-weight:800; color:var(--text-main); margin-bottom:12px; line-height:1.4;">
                    ${item.desc}
                </div>
                <div style="display:flex; flex-direction:column; gap:8px;" id="previewQuizOptionsContainer">
                    ${optsHtml}
                </div>
                <div id="previewQuizFeedback" style="margin-top:10px; font-size:12px; font-weight:800; display:none;"></div>
            `;
        } else if (item.type === "Checkpoint") {
            iconEl.textContent = "ðŸ“";
            bodyEl.innerHTML = `
                <div style="text-align:center; padding:10px 0;">
                    <div style="width:60px; height:60px; border-radius:50%; background:rgba(245,158,11,0.15); color:#d97706; display:flex; align-items:center; justify-content:center; font-size:28px; margin:0 auto 12px auto;">
                        ðŸ“
                    </div>
                    <h3 style="font-size:16px; font-weight:900; color:var(--text-main); margin:0 0 6px 0;">Checkpoint Evaluasi Modul</h3>
                    <p style="font-size:12.5px; color:var(--text-muted); margin:0 0 16px 0; line-height:1.5;">${item.desc}</p>
                    <div style="background:var(--bg-page); border:1px solid var(--border-color); border-radius:12px; padding:12px; text-align:left; font-size:11.5px;">
                        <div style="font-weight:800; color:var(--text-main); margin-bottom:4px;">ðŸ”’ Syarat Buka Video Berikutnya:</div>
                        <div style="color:var(--text-muted);">Siswa wajib menjawab kuis checkpoint ini minimal 80% benar untuk melanjutkan reels bab selanjutnya.</div>
                    </div>
                </div>
            `;
        } else {
            iconEl.textContent = "ðŸ“‹";
            bodyEl.innerHTML = `
                <div style="padding:10px 0;">
                    <div style="display:flex; align-items:center; gap:10px; margin-bottom:12px;">
                        <span style="font-size:28px;">ðŸ“‹</span>
                        <div>
                            <h4 style="font-size:15px; font-weight:900; color:var(--text-main); margin:0;">${item.title}</h4>
                            <span style="font-size:11px; color:#10b981; font-weight:800;">â— Tugas Mandiri / Analisis Kasus</span>
                        </div>
                    </div>
                    <p style="font-size:12.5px; color:var(--text-muted); line-height:1.5; margin:0 0 16px 0;">${item.desc}</p>
                    <div style="border:1.5px dashed var(--border-color); border-radius:12px; padding:16px; text-align:center; background:var(--bg-page);">
                        <span style="font-size:22px; display:block; margin-bottom:4px;">ðŸ“¤</span>
                        <div style="font-size:12px; font-weight:800; color:var(--text-main);">Area Pengumpulan Tugas Peserta</div>
                        <div style="font-size:11px; color:var(--text-muted);">Format didukung: PDF, DOCX, Link Google Drive (Maks 10 MB)</div>
                    </div>
                </div>
            `;
        }

        modal.style.display = "flex";
    }

    function checkPreviewQuizAnswer(elem, selectedIdx, correctIdx) {
        const container = document.getElementById("previewQuizOptionsContainer");
        const feedback = document.getElementById("previewQuizFeedback");
        if (!container || !feedback) return;

        const allOpts = container.querySelectorAll(".preview-pg-opt");
        allOpts.forEach((opt, idx) => {
            opt.style.pointerEvents = "none";
            const st = opt.querySelector(".preview-opt-status");
            if (idx === correctIdx) {
                opt.style.background = "rgba(16, 185, 129, 0.15)";
                opt.style.borderColor = "#10b981";
                opt.style.color = "#047857";
                if (st) st.textContent = "âœ… Benar";
            } else if (idx === selectedIdx && selectedIdx !== correctIdx) {
                opt.style.background = "rgba(239, 68, 68, 0.15)";
                opt.style.borderColor = "#ef4444";
                opt.style.color = "#b91c1c";
                if (st) st.textContent = "âŒ Kurang Tepat";
            }
        });

        feedback.style.display = "block";
        if (selectedIdx === correctIdx) {
            feedback.style.color = "#10b981";
            feedback.textContent = "ðŸŽ‰ Jawaban Benar! Konsep terverifikasi.";
        } else {
            feedback.style.color = "#ef4444";
            feedback.textContent = "ðŸ’¡ Belum tepat, perhatikan kembali pembahasan materi video.";
        }
    }

    function closeModalPreviewPemahaman() {
        const modal = document.getElementById("modalPreviewPemahaman");
        if (modal) modal.style.display = "none";
    }

    // Switch Antara 3 Sub-Tabs Utama Pusat Kurikulum (Pemisahan: Bikin Materi vs Bikin Soal)
    function switchPusatKurikulumTab(tabKey) {
        // Fallback jika pemanggil lama memanggil tab yang sudah dihapus
        if (tabKey === "tabRingkasan" || tabKey === "tabPustaka") tabKey = "tabKelas";
        currentActivePusatTab = tabKey;

        const tabs = [
            { key: "tabKelas", btnId: "btnSubtabKelas", paneId: "panePusatKelas", label: "Buat Kelas Baru" },
            { key: "tabBankSoal", btnId: "btnSubtabBankSoal", paneId: "panePusatBankSoal", label: "Buat Soal Baru" },
            { key: "tabMonitoring", btnId: "btnSubtabMonitoring", paneId: "panePusatMonitoring", label: "Unduh Laporan" }
        ];

        tabs.forEach(t => {
            const btn = document.getElementById(t.btnId);
            const pane = document.getElementById(t.paneId);
            if (btn) {
                if (t.key === tabKey) btn.classList.add("active");
                else btn.classList.remove("active");
            }
            if (pane) {
                pane.style.display = (t.key === tabKey) ? "block" : "none";
            }
        });

        if (btnPusatKurikulumAction) {
            if (tabKey === "tabBankSoal") {
                // Di tab Bank Soal, aksi utama dipusatkan di samping Search Bar agar tidak dobel/tiga
                btnPusatKurikulumAction.style.display = "none";
            } else {
                btnPusatKurikulumAction.style.display = "inline-flex";
                const activeObj = tabs.find(t => t.key === tabKey);
                if (labelPusatKurikulumAction && activeObj) {
                    labelPusatKurikulumAction.textContent = activeObj.label;
                }
            }
        }

        if (tabKey === "tabKelas") {
            renderKelolaKelasCards();
            renderKurikulumAdminTable();
        }
        if (tabKey === "tabBankSoal") {
            renderPemahamanCards();
        }
        if (tabKey === "tabMonitoring") {
            renderMonitoringPembelajaran();
        }
    }

    // Render Tabel Daftar Kelas Pusat Kurikulum (Sesuai Gambar 1)
    let kurikulumCurrentPage = 1;
    const kurikulumPageSize = 4;

    function renderKurikulumAdminTable() {
        const db = getKurikulumDB();
        let classes = db.classes || [];

        // Filter status
        const selStatus = filterKurikulumStatus ? filterKurikulumStatus.value : "all";
        if (selStatus !== "all") {
            classes = classes.filter(c => c.status && c.status.toLowerCase() === selStatus.toLowerCase());
        }

        // Filter mentor
        const selMentor = filterKurikulumMentor ? filterKurikulumMentor.value : "all";
        if (selMentor !== "all") {
            classes = classes.filter(c => c.mentor && c.mentor.toLowerCase().includes(selMentor.toLowerCase()));
        }

        // Filter teks pencarian
        if (currentKurikulumSearchQuery.trim()) {
            const q = currentKurikulumSearchQuery.toLowerCase();
            classes = classes.filter(c =>
                (c.name && c.name.toLowerCase().includes(q)) ||
                (c.desc && c.desc.toLowerCase().includes(q)) ||
                (c.mentor && c.mentor.toLowerCase().includes(q)) ||
                (c.code && String(c.code).toLowerCase().includes(q))
            );
        }

        // Sorting
        const sortVal = sortKurikulumKelas ? sortKurikulumKelas.value : "newest";
        if (sortVal === "name") {
            classes.sort((a, b) => a.name.localeCompare(b.name));
        }

        const totalItems = classes.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / kurikulumPageSize));
        if (kurikulumCurrentPage > totalPages) kurikulumCurrentPage = totalPages;
        if (kurikulumCurrentPage < 1) kurikulumCurrentPage = 1;

        const startIdx = (kurikulumCurrentPage - 1) * kurikulumPageSize;
        const endIdx = Math.min(startIdx + kurikulumPageSize, totalItems);
        const pagedClasses = classes.slice(startIdx, endIdx);

        // Update badge total kelas & metric cards
        const badgeCount = document.getElementById("badgeKurikulumKelasCount");
        if (badgeCount) badgeCount.textContent = `${totalItems} Kelas Terdaftar`;

        const statTotalKelas = document.getElementById("statPusatTotalKelas");
        if (statTotalKelas) statTotalKelas.textContent = (db.classes || []).length;

        const statTotalMateri = document.getElementById("statPusatTotalMateri");
        if (statTotalMateri) {
            const sumM = (db.classes || []).reduce((acc, c) => acc + (c.materialsCount || (c.chapters ? c.chapters.reduce((a, b) => a + (b.parts ? b.parts.length : 0), 0) : (window.IS_ZERO_STATE ? 0 : 10))), 0);
            statTotalMateri.textContent = window.IS_ZERO_STATE ? sumM : (sumM || 48);
        }

        const statBankSoal = document.getElementById("statPusatDraftMateri");
        if (statBankSoal) statBankSoal.textContent = getPemahamanDB().length;

        const statMentor = document.getElementById("statPusatMentorAktif");
        if (statMentor) {
            const mentors = (getUsersDB() || []).filter(u => u.role === "mentor" && (u.status === "aktif" || u.status === "approved" || !u.status));
            statMentor.textContent = window.IS_ZERO_STATE ? mentors.length : (mentors.length || 8);
        }

        // Update pagination info
        const infoEl = document.getElementById("paginationKurikulumInfo");
        if (infoEl) {
            infoEl.textContent = totalItems === 0
                ? "Menampilkan 0 kelas"
                : `Menampilkan ${startIdx + 1}-${endIdx} dari ${totalItems} kelas`;
        }

        // Update pagination buttons
        const btnContainer = document.getElementById("paginationKurikulumButtons");
        if (btnContainer) {
            btnContainer.innerHTML = "";

            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "btn-page-nav";
            prevBtn.innerHTML = "&lt;";
            prevBtn.title = "Kembali ke Halaman Sebelumnya";
            if (kurikulumCurrentPage <= 1) {
                prevBtn.disabled = true;
            } else {
                prevBtn.addEventListener("click", () => {
                    kurikulumCurrentPage--;
                    renderKurikulumAdminTable();
                });
            }
            btnContainer.appendChild(prevBtn);

            for (let i = 1; i <= totalPages; i++) {
                const numBtn = document.createElement("button");
                numBtn.type = "button";
                numBtn.className = `btn-page-num ${i === kurikulumCurrentPage ? "active" : ""}`;
                numBtn.textContent = i;
                numBtn.addEventListener("click", () => {
                    kurikulumCurrentPage = i;
                    renderKurikulumAdminTable();
                });
                btnContainer.appendChild(numBtn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn-page-nav";
            nextBtn.innerHTML = "&gt;";
            nextBtn.title = "Ke Halaman Berikutnya";
            if (kurikulumCurrentPage >= totalPages) {
                nextBtn.disabled = true;
            } else {
                nextBtn.addEventListener("click", () => {
                    kurikulumCurrentPage++;
                    renderKurikulumAdminTable();
                });
            }
            btnContainer.appendChild(nextBtn);
        }

        if (tbodyAdminKelasList) {
            tbodyAdminKelasList.innerHTML = "";

            if (classes.length === 0) {
                tbodyAdminKelasList.innerHTML = `
                    <tr>
                        <td colspan="8" style="text-align:center; padding:36px; color:var(--text-muted);">
                            Tidak ada kelas yang sesuai dengan filter pencarian.
                        </td>
                    </tr>
                `;
                return;
            }

            pagedClasses.forEach(cls => {
                const tr = document.createElement("tr");
                const iconSymbol = cls.icon || "ðŸ›ï¸";
                const totalBabs = cls.chaptersCount || (cls.chapters || []).length;
                const totalMateri = cls.materialsCount || (cls.chapters ? cls.chapters.reduce((acc, b) => acc + (b.parts ? b.parts.length : 0), 0) : 10);
                const statusCls = (cls.status || "Published").toLowerCase();
                const mentorName = cls.mentor || "Ir. H. Badra";
                const mentorImg = cls.mentorAvatar || "../logo_hilal_yellow.png";

                tr.innerHTML = `
                    <td>
                        <div style="display:flex; align-items:center; gap:12px;">
                            <div class="class-icon-cell">${iconSymbol}</div>
                            <div>
                                <div class="class-name-title" style="cursor:pointer;" title="Klik untuk Buka Silabus">${escapeHtml(cls.name)}</div>
                                <div class="class-name-sub">${escapeHtml(cls.desc || '-')}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="class-code-badge">${escapeHtml(cls.code || '7354')}</span>
                    </td>
                    <td>
                        <div class="mentor-cell-wrap">
                            <img src="${mentorImg}" alt="${escapeHtml(mentorName)}" class="mentor-cell-img" onerror="this.src='../logo_hilal_yellow.png'">
                            <span class="mentor-cell-name">${escapeHtml(mentorName)}</span>
                        </div>
                    </td>
                    <td><b>${totalBabs} Bab</b></td>
                    <td><b>${totalMateri} Materi</b></td>
                    <td>ðŸ‘¥ ${cls.studentsCount || 0}</td>
                    <td>
                        <span class="status-pill ${statusCls}">
                            â— ${escapeHtml(cls.status || 'Published')}
                        </span>
                    </td>
                    <td>
                        <div class="action-btn-group">
                            <button type="button" class="btn-action-sm btn-manage-class" data-id="${cls.id}" style="background:#2563eb; color:#ffffff; font-weight:800; border-radius:8px; border:none; padding:7px 14px; font-size:11px; cursor:pointer; display:flex; align-items:center; gap:6px;">
                                <span>Buka Kelas</span> <span>âž”</span>
                            </button>
                            <button type="button" class="btn-action-sm btn-quick-edit-class" data-id="${cls.id}" style="background:var(--primary-soft); color:var(--primary); font-weight:800; border-radius:8px; border:none; padding:7px 10px; font-size:11px; cursor:pointer;" title="Edit Data Kelas">
                                âœï¸
                            </button>
                        </div>
                    </td>
                `;

                // Listeners
                tr.querySelector(".class-name-title").addEventListener("click", () => openKurikulumDetailClass(cls.id));
                tr.querySelector(".btn-manage-class").addEventListener("click", () => openKurikulumDetailClass(cls.id));
                tr.querySelector(".btn-quick-edit-class").addEventListener("click", () => openAdminUbahDetailKelasModal(cls.id));

                tbodyAdminKelasList.appendChild(tr);
            });
        }
    }

    // Render Monitoring Pembelajaran (OBE)
    function renderMonitoringPembelajaran() {
        const isZero = window.IS_ZERO_STATE;
        const users = getUsersDB() || [];
        const students = users.filter(u => u.role === "peserta");
        const kurikulum = getKurikulumDB();
        const classes = kurikulum.classes || [];

        const countPeserta = students.length;
        const elPeserta = document.getElementById("statMonitoringPesertaAktif");
        if (elPeserta) elPeserta.textContent = countPeserta;

        let totalAccess = 0;
        let totalScore = 0;
        let scoreCount = 0;
        let totalTugas = 0;

        classes.forEach(cls => {
            if (Array.isArray(cls.students) && cls.students.length > 0) {
                cls.students.forEach(st => {
                    if (st.avgScore) {
                        totalScore += Number(st.avgScore);
                        scoreCount++;
                    }
                    if (st.tugasScore !== undefined && st.tugasScore !== null) {
                        totalTugas++;
                    }
                    if (st.completedVideos && st.completedVideos.length > 0) {
                        totalAccess++;
                    }
                });
            }
        });

        try {
            const rawAssess = localStorage.getItem("hhi_chapter_assessments_v1");
            if (rawAssess) {
                const assessArr = JSON.parse(rawAssess);
                if (Array.isArray(assessArr) && assessArr.length > 0) {
                    assessArr.forEach(a => {
                        if (a.score !== null && a.score !== undefined) {
                            totalScore += Number(a.score);
                            scoreCount++;
                        }
                    });
                }
            }
        } catch (e) {}

        const avgScoreVal = scoreCount > 0 ? (totalScore / scoreCount).toFixed(1) : 0;
        const tingkatAksesVal = countPeserta > 0 ? Math.min(100, Math.round((totalAccess / countPeserta) * 100)) : 0;

        const elAkses = document.getElementById("statMonitoringTingkatAkses");
        if (elAkses) elAkses.textContent = isZero && countPeserta === 0 ? "0%" : `${tingkatAksesVal}%`;

        const elNilai = document.getElementById("statMonitoringRataNilai");
        if (elNilai) elNilai.textContent = isZero && scoreCount === 0 ? "0" : avgScoreVal;

        const elTugas = document.getElementById("statMonitoringTugasTerkumpul");
        if (elTugas) elTugas.textContent = isZero && totalTugas === 0 ? "0" : totalTugas;

        const elDonutVal = document.getElementById("statMonitoringDonutVal");
        const elLegSelesai = document.getElementById("statMonitoringLegendSelesai");
        const elLegProses = document.getElementById("statMonitoringLegendProses");
        const elLegBelum = document.getElementById("statMonitoringLegendBelum");

        if (isZero && countPeserta === 0) {
            if (elDonutVal) elDonutVal.textContent = "0%";
            if (elLegSelesai) elLegSelesai.textContent = "0%";
            if (elLegProses) elLegProses.textContent = "0%";
            if (elLegBelum) elLegBelum.textContent = "100%";
        } else {
            if (elDonutVal) elDonutVal.textContent = `${tingkatAksesVal}%`;
            if (elLegSelesai) elLegSelesai.textContent = `${Math.min(100, Math.round(tingkatAksesVal * 0.7))}%`;
            if (elLegProses) elLegProses.textContent = `${Math.min(100, Math.round(tingkatAksesVal * 0.3))}%`;
            if (elLegBelum) elLegBelum.textContent = `${Math.max(0, 100 - tingkatAksesVal)}%`;
        }

        const activityListEl = document.getElementById("pusatRecentActivityList");
        if (activityListEl && isZero && countPeserta === 0 && totalAccess === 0) {
            activityListEl.innerHTML = `
                <div style="background:var(--bg-card); border:1.5px dashed var(--border-color); border-radius:12px; padding:32px 16px; text-align:center;">
                    <div style="font-size:32px; margin-bottom:8px;">ðŸ“Š</div>
                    <div style="font-size:13px; font-weight:800; color:var(--text-main);">Belum Ada Aktivitas Pembelajaran</div>
                    <p style="font-size:11px; color:var(--text-muted); margin:4px 0 0 0;">Aktivitas penyelesaian materi video, kuis pemahaman, dan tugas peserta akan tercatat di sini secara realtime.</p>
                </div>
            `;
        }
    }

    // Render Pustaka Materi Grid (Sesuai Gambar 2 Top-Right)
    function renderPustakaMateriGrid() {
        const container = document.getElementById("gridPustakaMateriContainer");
        if (!container) return;
        container.innerHTML = "";

        let items = window.IS_ZERO_STATE ? [] : seedPustakaMateri;
        if (currentPustakaCategory !== "all") {
            items = items.filter(m => m.type === currentPustakaCategory);
        }

        const searchPustaka = document.getElementById("inputSearchPustakaMateri")?.value?.toLowerCase() || "";
        if (searchPustaka) {
            items = items.filter(m => m.title.toLowerCase().includes(searchPustaka) || m.code.toLowerCase().includes(searchPustaka));
        }

        if (items.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align:center; padding:36px; color:var(--text-muted); background:var(--bg-card); border-radius:14px; border:1px dashed var(--border-color);">
                    Tidak ada materi dalam kategori ini.
                </div>
            `;
            return;
        }

        items.forEach(mat => {
            const card = document.createElement("div");
            card.className = "pustaka-card";

            const hasThumb = mat.thumb;
            const thumbHtml = hasThumb ? `
                <div class="pustaka-card-thumb">
                    <img src="${mat.thumb}" alt="${escapeHtml(mat.title)}" onerror="this.style.display='none'">
                    ${mat.type === 'video' ? '<div class="pustaka-play-overlay">â–¶</div>' : ''}
                    <div class="pustaka-duration-badge">${escapeHtml(mat.duration)}</div>
                </div>
            ` : `
                <div class="pustaka-card-thumb" style="background:var(--primary-soft); color:var(--primary); font-size:32px;">
                    ${mat.icon}
                </div>
            `;

            card.innerHTML = `
                ${thumbHtml}
                <div class="pustaka-card-body">
                    <div class="pustaka-card-title">${escapeHtml(mat.title)}</div>
                    <div class="pustaka-card-meta">
                        <span>${escapeHtml(mat.code)} â€¢ ${escapeHtml(mat.type.toUpperCase())}</span>
                        ${mat.status ? '<span style="color:#10b981; font-weight:800;">â— Aktif</span>' : '<span>â­ 4.9</span>'}
                    </div>
                </div>
            `;

            if (mat.type === "video") {
                card.addEventListener("click", () => {
                    openPlayPartModal(mat.title, mat.videoUrl);
                });
            } else {
                card.addEventListener("click", () => {
                    showAdminToast(`Membuka ${mat.title} (${mat.type})`, "info");
                });
            }

            container.appendChild(card);
        });
    }

    // Render Bank Soal Table (Sesuai Gambar 2 Bottom-Left)
    let bankSoalCurrentPage = 1;
    const bankSoalPageSize = 4;

    function renderBankSoalTable() {
        const tbody = document.getElementById("tbodyBankSoalList");
        if (!tbody) return;
        tbody.innerHTML = "";

        let questions = window.IS_ZERO_STATE ? [] : seedBankSoal;
        if (currentBankSoalCategory !== "all") {
            questions = questions.filter(q => q.category === currentBankSoalCategory);
        }

        const searchBank = document.getElementById("inputSearchBankSoal")?.value?.toLowerCase() || "";
        if (searchBank) {
            questions = questions.filter(q => q.question.toLowerCase().includes(searchBank));
        }

        const totalItems = questions.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / bankSoalPageSize));
        if (bankSoalCurrentPage > totalPages) bankSoalCurrentPage = totalPages;
        if (bankSoalCurrentPage < 1) bankSoalCurrentPage = 1;

        const startIdx = (bankSoalCurrentPage - 1) * bankSoalPageSize;
        const endIdx = Math.min(startIdx + bankSoalPageSize, totalItems);
        const pagedQuestions = questions.slice(startIdx, endIdx);

        // Update info text
        const infoEl = document.getElementById("paginationBankSoalInfo");
        if (infoEl) {
            infoEl.textContent = totalItems === 0
                ? "Menampilkan 0 soal"
                : `Menampilkan ${startIdx + 1}-${endIdx} dari ${totalItems} soal`;
        }

        // Update buttons
        const btnContainer = document.getElementById("paginationBankSoalButtons");
        if (btnContainer) {
            btnContainer.innerHTML = "";

            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "btn-page-nav";
            prevBtn.innerHTML = "&lt;";
            prevBtn.title = "Kembali ke Halaman Sebelumnya";
            if (bankSoalCurrentPage <= 1) {
                prevBtn.disabled = true;
            } else {
                prevBtn.addEventListener("click", () => {
                    bankSoalCurrentPage--;
                    renderBankSoalTable();
                });
            }
            btnContainer.appendChild(prevBtn);

            for (let i = 1; i <= totalPages; i++) {
                const numBtn = document.createElement("button");
                numBtn.type = "button";
                numBtn.className = `btn-page-num ${i === bankSoalCurrentPage ? "active" : ""}`;
                numBtn.textContent = i;
                numBtn.addEventListener("click", () => {
                    bankSoalCurrentPage = i;
                    renderBankSoalTable();
                });
                btnContainer.appendChild(numBtn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn-page-nav";
            nextBtn.innerHTML = "&gt;";
            nextBtn.title = "Ke Halaman Berikutnya";
            if (bankSoalCurrentPage >= totalPages) {
                nextBtn.disabled = true;
            } else {
                nextBtn.addEventListener("click", () => {
                    bankSoalCurrentPage++;
                    renderBankSoalTable();
                });
            }
            btnContainer.appendChild(nextBtn);
        }

        if (pagedQuestions.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center; padding:30px; color:var(--text-muted);">
                        Tidak ada soal yang sesuai dengan kategori atau pencarian.
                    </td>
                </tr>
            `;
            return;
        }

        pagedQuestions.forEach(q => {
            const tr = document.createElement("tr");
            let diffPill = `<span class="status-pill published">â— Mudah</span>`;
            if (q.difficulty === "Sedang") diffPill = `<span class="status-pill draft">â— Sedang</span>`;
            if (q.difficulty === "Sulit") diffPill = `<span class="status-pill arsip" style="background:rgba(239,68,68,0.12); color:#ef4444;">â— Sulit</span>`;

            tr.innerHTML = `
                <td style="font-weight:700; color:var(--text-main);">${escapeHtml(q.question)}</td>
                <td>${diffPill}</td>
                <td><b>${escapeHtml(q.type)}</b></td>
                <td style="color:var(--text-muted);">${escapeHtml(q.date)}</td>
                <td>
                    <div class="action-btn-group">
                        <button type="button" class="btn-kelola-dropdown" onclick="showAdminToast('Kelola Soal: ${escapeHtml(q.question.substring(0, 20))}...', 'info')">
                            <span>Kelola</span> <span>â–¾</span>
                        </button>
                        <button type="button" class="btn-icon-dots" title="Hapus Soal" onclick="deleteBankSoal('${q.id}')">â‹®</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    window.deleteBankSoal = function (qId) {
        seedBankSoal = seedBankSoal.filter(q => q.id !== qId);
        renderBankSoalTable();
        showAdminToast("Soal Berhasil Dihapus", "Soal telah dihapus dari bank soal.", "error");
    };

    // Handle Action Button di Pojok Kanan Atas Header
    if (btnPusatKurikulumAction) {
        btnPusatKurikulumAction.addEventListener("click", () => {
            if (currentActivePusatTab === "tabKelas") {
                if (typeof openAdminBuatKelasModal === "function") openAdminBuatKelasModal();
                else if (typeof openAdminKurikulumClassModal === "function") openAdminKurikulumClassModal();
            } else if (currentActivePusatTab === "tabBankSoal") {
                openModalPilihJenisPemahaman();
            } else if (currentActivePusatTab === "tabMonitoring") {
                showAdminToast("Laporan analitik kurikulum berhasil diunduh (PDF)!", "success");
            }
        });
    }

    // Sub-tab button click listeners (MVP: Kelas, Bank Soal, Monitoring)
    ["btnSubtabKelas", "btnSubtabBankSoal", "btnSubtabMonitoring"].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener("click", () => {
                const tabKey = btn.getAttribute("data-tab");
                if (tabKey) switchPusatKurikulumTab(tabKey);
            });
        }
    });

    // Bank Soal category buttons
    document.querySelectorAll("#listCategoryBankSoal .side-menu-item").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("#listCategoryBankSoal .side-menu-item").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentBankSoalCategory = btn.getAttribute("data-cat") || "all";
            bankSoalCurrentPage = 1;
            renderBankSoalTable();
        });
    });

    // Filter toolbar inputs
    if (inputSearchKurikulumKelas) {
        inputSearchKurikulumKelas.addEventListener("input", (e) => {
            currentKurikulumSearchQuery = e.target.value;
            kurikulumCurrentPage = 1;
            renderKurikulumAdminTable();
        });
    }
    if (filterKurikulumStatus) filterKurikulumStatus.addEventListener("change", () => {
        kurikulumCurrentPage = 1;
        renderKurikulumAdminTable();
    });
    if (filterKurikulumMentor) filterKurikulumMentor.addEventListener("change", () => {
        kurikulumCurrentPage = 1;
        renderKurikulumAdminTable();
    });
    if (sortKurikulumKelas) sortKurikulumKelas.addEventListener("change", () => {
        kurikulumCurrentPage = 1;
        renderKurikulumAdminTable();
    });

    const inputSearchPustakaMateri = document.getElementById("inputSearchPustakaMateri");
    if (inputSearchPustakaMateri) inputSearchPustakaMateri.addEventListener("input", renderPustakaMateriGrid);

    const inputSearchBankSoal = document.getElementById("inputSearchBankSoal");
    if (inputSearchBankSoal) {
        inputSearchBankSoal.addEventListener("input", () => {
            bankSoalCurrentPage = 1;
            renderBankSoalTable();
        });
    }

    window.switchPusatKurikulumTab = switchPusatKurikulumTab;

    // Buka Halaman Detail / Masuk Kelas (Sesuai Gambar 1 & Gambar 2)
    function openKurikulumDetailClass(classId, fromHistory = false) {
        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === classId);
        if (!cls) {
            showAdminToast("Kelas tidak ditemukan!", "warning");
            return;
        }

        currentActiveDetailClassId = classId;

        // Tampilkan Sub-View Detail dan Sembunyikan List
        if (kurikulumViewList) kurikulumViewList.style.display = "none";
        if (kurikulumViewDetail) kurikulumViewDetail.style.display = "block";

        if (!fromHistory) {
            try {
                window.history.pushState({ view: 'kurikulum_detail', classId: classId }, '', '#kelas-detail-' + classId);
            } catch (err) {
                console.warn("History pushState error:", err);
            }
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: "smooth" });

        // Update Top Nav & Breadcrumb
        const crumbName = document.getElementById("crumbDetailClassName");
        if (crumbName) crumbName.textContent = cls.name;
        if (detailClassCodeBadge) detailClassCodeBadge.textContent = cls.code || 'KLS-ADV-01';

        // Update Hero Title & Description
        const heroTitle = document.getElementById("detailClassHeroTitle");
        const heroDesc = document.getElementById("detailClassHeroDesc");
        if (heroTitle) heroTitle.textContent = cls.name;
        if (heroDesc) heroDesc.textContent = cls.desc || "Mempelajari strategi penyusunan aspirasi dan pemahaman undang-undang.";

        // Hitung total video & bab untuk Silabus Meta & Progress (Sesuai Gambar 2)
        const chapters = cls.chapters || [];
        const totalVideos = chapters.reduce((acc, b) => acc + (b.parts || []).filter(p => p.type === "video").length, 0);
        const silabusMetaEl = document.getElementById("detailClassSilabusMeta");
        if (silabusMetaEl) {
            silabusMetaEl.textContent = `${chapters.length} Bab â€¢ ${totalVideos} Video`;
        }

        // Update Progress Bar Sesuai Gambar 2
        const progressText = document.getElementById("detailClassProgressText");
        const progressBar = document.getElementById("detailClassProgressBar");
        if (progressText) progressText.textContent = `0/${totalVideos} Video Selesai (0%)`;
        if (progressBar) progressBar.style.width = `0%`;

        // Reset subtab ke Materi Pembelajaran
        switchDetailSubTab("tabMateri");

        // Render Bab & Materi Silabus Modul (Sesuai Gambar 2)
        renderCurriculumBabs(cls);

        // Render Aktivitas Siswa
        renderClassStudentsActivity(cls);
    }

    // Update Panel Kini Memutar Sesuai Gambar 1 Kanan
    function updateNowPlayingCard(title, mentor, elapsed = "0:35", total = "1:17") {
        const titleEl = document.getElementById("nowPlayingTitle");
        const mentorEl = document.getElementById("nowPlayingMentor");
        const elapsedEl = document.getElementById("nowPlayingTimeElapsed");
        const totalEl = document.getElementById("nowPlayingTimeTotal");

        if (titleEl && title) titleEl.textContent = title;
        if (mentorEl && mentor) mentorEl.textContent = mentor;
        if (elapsedEl && elapsed) elapsedEl.textContent = elapsed;
        if (totalEl && total) totalEl.textContent = total;
    }

    // Kirim Diskusi Kelas Cepat
    function submitDiskusiKelasKomentar() {
        const input = document.getElementById("inputChatDiskusiKelas");
        const chatList = document.getElementById("nowPlayingChatList");
        if (!input || !input.value.trim() || !chatList) return;

        const text = input.value.trim();
        const item = document.createElement("div");
        item.className = "chat-bubble-item";
        item.style.background = "rgba(16, 185, 129, 0.08)";
        item.style.borderColor = "rgba(16, 185, 129, 0.25)";
        item.innerHTML = `<b style="color:#059669;">Admin (Anda):</b> <span style="color:var(--text-main);">${escapeHtml(text)}</span>`;
        chatList.appendChild(item);
        chatList.scrollTop = chatList.scrollHeight;
        input.value = "";
        showAdminToast("Tanggapan diskusi berhasil dikirim!", "success");
    }
    window.submitDiskusiKelasKomentar = submitDiskusiKelasKomentar;

    // Kembali ke List Management Kelas
    function backToKurikulumList(preventHistory = false) {
        currentActiveDetailClassId = null;
        if (kurikulumViewDetail) kurikulumViewDetail.style.display = "none";
        if (kurikulumViewList) kurikulumViewList.style.display = "block";
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (!preventHistory && window.location.hash.includes('kelas-detail')) {
            try {
                window.history.pushState({ view: 'kurikulum_list' }, '', '#kurikulum');
            } catch (e) { }
        }
        renderKurikulumAdminTable();
    }

    // Browser back popstate handler
    window.addEventListener('popstate', (e) => {
        const state = e.state;
        if (state && state.view === 'kurikulum_detail' && state.classId) {
            openKurikulumDetailClass(state.classId, true);
        } else {
            const detailEl = document.getElementById("kurikulumViewDetail");
            if (detailEl && detailEl.style.display === "block") {
                backToKurikulumList(true);
            }
        }
    });

    // Render Bab dan Part Silabus Modul Kelas (Sesuai Gambar 2 & Style Website)
    function renderCurriculumBabs(cls) {
        if (!curriculumBabListContainer) return;
        curriculumBabListContainer.innerHTML = "";

        const chapters = cls.chapters || [];
        if (chapters.length === 0) {
            curriculumBabListContainer.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; background: var(--bg-card); border: 1.5px dashed var(--border-color); border-radius: 16px;">
                    <span style="font-size: 32px; display:block; margin-bottom: 8px;">ðŸ“–</span>
                    <div style="font-weight: 800; font-size: 14px; color: var(--text-main); margin-bottom: 4px;">Belum Ada Bab Silabus</div>
                    <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 14px;">Mulai buat bab pembelajaran baru untuk kurikulum kelas ini.</div>
                    <button type="button" onclick="openAdminKurikulumBabModal()" class="btn-create-bab-blue" style="background:#2563eb; color:#ffffff; border:none; padding:8px 18px; border-radius:10px; font-weight:800; font-size:12px; cursor:pointer;">
                        + Buat Bab Baru
                    </button>
                </div>
            `;
            return;
        }

        chapters.forEach((bab, bIdx) => {
            const babCard = document.createElement("div");
            babCard.className = "silabus-bab-card";
            babCard.style.cssText = "background:var(--bg-card); border:1.5px solid var(--border-color); border-radius:16px; padding:20px; margin-bottom:14px; box-shadow:0 2px 10px rgba(0,0,0,0.02); transition:border-color 0.2s ease;";

            const parts = bab.parts || [];
            const videoParts = parts.filter(p => p.type === "video");
            const hasCheckpoint = parts.some(p => p.type === "quiz");

            let partsHtml = "";
            let videoSeqIndex = 0;

            if (parts.length === 0) {
                partsHtml = `
                    <div style="font-size: 12px; color: var(--text-muted); padding: 14px; text-align: center; background: var(--bg-page); border-radius: 12px; margin-bottom: 12px; border: 1px dashed var(--border-color);">
                        Belum ada part video atau test pemahaman di bab ini.
                    </div>
                `;
            } else {
                parts.forEach((part, pIdx) => {
                    const isVideo = part.type === "video";
                    if (isVideo) {
                        videoSeqIndex++;
                        const seqStr = String(videoSeqIndex).padStart(2, "0");
                        partsHtml += `
                            <div class="silabus-part-row video-row" data-part-id="${part.id}" data-bab-idx="${bIdx}" data-part-idx="${pIdx}" style="display:flex; align-items:center; justify-content:space-between; padding:12px 16px; background:var(--bg-page); border:1px solid var(--border-color); border-radius:12px; margin-bottom:8px; cursor:pointer; transition:all 0.15s ease;">
                                <div style="display:flex; align-items:center; gap:14px;">
                                    <span style="font-size:13px; font-weight:900; color:var(--text-muted); width:24px; text-align:center;">${seqStr}</span>
                                    <div>
                                        <div style="font-size:13px; font-weight:800; color:var(--text-main); margin-bottom:2px;">${escapeHtml(part.title)}</div>
                                        <div style="font-size:11px; color:var(--text-muted); font-weight:600;">Part ${videoSeqIndex}</div>
                                    </div>
                                </div>
                                <div style="display:flex; align-items:center; gap:12px;">
                                    <span style="font-size:11.5px; font-weight:700; color:var(--text-muted);">â± ${escapeHtml(part.duration || "1:17")}</span>
                                    <button type="button" class="btn-play-part-preview" data-bab-idx="${bIdx}" data-part-idx="${pIdx}" title="Putar Video Part" style="width:30px; height:30px; border-radius:50%; background:var(--primary-soft); color:var(--primary); border:none; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:12px; transition:transform 0.2s ease;">â–¶</button>
                                    <button type="button" class="btn-delete-part" data-bab-id="${bab.id}" data-part-idx="${pIdx}" title="Hapus Part" style="background:none; border:none; cursor:pointer; font-size:13px; color:#ef4444; padding:4px;">âœ•</button>
                                </div>
                            </div>
                        `;
                    } else {
                        // Checkpoint / Quiz Row Sesuai Gambar 2
                        partsHtml += `
                            <div class="silabus-part-row checkpoint-row" data-part-id="${part.id}" data-bab-idx="${bIdx}" data-part-idx="${pIdx}" style="display:flex; align-items:center; justify-content:space-between; padding:12px 16px; background:var(--bg-page); border:1px solid var(--border-color); border-radius:12px; margin-bottom:8px; cursor:pointer; transition:all 0.15s ease;">
                                <div style="display:flex; align-items:center; gap:14px;">
                                    <div style="width:28px; height:28px; border-radius:8px; background:#fef3c7; color:#d97706; display:flex; align-items:center; justify-content:center; font-size:14px; flex-shrink:0;">ðŸ“</div>
                                    <div>
                                        <div style="font-size:13px; font-weight:800; color:var(--text-main); margin-bottom:3px;">${escapeHtml(part.title)}</div>
                                        <div style="display:flex; align-items:center; gap:6px; font-size:11px; color:var(--text-muted); font-weight:600;">
                                            <span style="background:rgba(37,99,235,0.1); color:var(--primary); padding:1px 6px; border-radius:4px; font-weight:800; font-size:10px;">Uji Pemahaman</span>
                                            <span>â€¢ Ketuk untuk buka kuis</span>
                                        </div>
                                    </div>
                                </div>
                                <div style="display:flex; align-items:center; gap:12px;">
                                    <span style="font-size:18px; color:var(--text-muted); font-weight:800;">â€º</span>
                                    <button type="button" class="btn-delete-part" data-bab-id="${bab.id}" data-part-idx="${pIdx}" title="Hapus Checkpoint" style="background:none; border:none; cursor:pointer; font-size:13px; color:#ef4444; padding:4px;">âœ•</button>
                                </div>
                            </div>
                        `;
                    }
                });
            }

            // Normalisasi judul bab (menghapus duplikasi prefiks Bab X:)
            const cleanBabTitle = (bab.title || "").replace(/^Bab\s*\d+\s*:\s*/i, "").replace(/^Materi\s*\d+\s*:\s*/i, "").trim() || `Modul ${bIdx + 1}`;

            babCard.innerHTML = `
                <div class="silabus-bab-header" style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:14px;">
                    <div>
                        <span class="bab-tag-pill" style="display:inline-block; font-size:10px; font-weight:800; background:rgba(37,99,235,0.1); color:var(--primary); padding:2px 8px; border-radius:6px; letter-spacing:0.5px; margin-bottom:6px;">BAB ${bIdx + 1}</span>
                        <h3 class="bab-card-title" style="font-size:16px; font-weight:900; color:var(--text-main); margin:0 0 4px 0;">Bab ${bIdx + 1}: ${escapeHtml(cleanBabTitle)}</h3>
                        <div class="bab-card-sub" style="font-size:11.5px; color:var(--text-muted); font-weight:600;">
                            ${videoParts.length} Video Part â€¢ Part ${bIdx + 1} â€¢ ${hasCheckpoint ? 'ðŸ“ Ada Checkpoint' : 'Uji Pemahaman'}
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <button type="button" class="btn-bab-play-round btn-play-bab-first" data-bab-idx="${bIdx}" title="Putar Bab Pertama" style="width:36px; height:36px; border-radius:50%; background:#2563eb; color:#ffffff; border:none; display:flex; align-items:center; justify-content:center; font-size:14px; cursor:pointer; box-shadow:0 4px 10px rgba(37,99,235,0.3); transition:transform 0.2s ease;">â–¶</button>
                        <div class="bab-options-dropdown" style="position:relative;">
                            <button type="button" class="btn-bab-options-trigger" data-bab-id="${bab.id}" title="Opsi Bab" style="width:36px; height:36px; border-radius:10px; background:var(--bg-page); border:1px solid var(--border-color); color:var(--text-main); display:flex; align-items:center; justify-content:center; font-size:14px; cursor:pointer; font-weight:900;">â€¢â€¢â€¢</button>
                            <div class="bab-options-menu" id="menuBab_${bab.id}" style="display:none; position:absolute; right:0; top:42px; background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; box-shadow:0 10px 25px rgba(0,0,0,0.15); z-index:50; min-width:170px; padding:6px;">
                                <button type="button" class="btn-reorder-bab-sections" data-bab-id="${bab.id}" style="width:100%; text-align:left; padding:8px 12px; background:none; border:none; font-size:11.5px; font-weight:700; color:var(--text-main); cursor:pointer; border-radius:6px; display:flex; align-items:center; gap:6px;">ðŸ“‘ Atur Urutan Materi &amp; Kuis</button>
                                <button type="button" class="btn-edit-bab" data-bab-id="${bab.id}" style="width:100%; text-align:left; padding:8px 12px; background:none; border:none; font-size:11.5px; font-weight:700; color:var(--text-main); cursor:pointer; border-radius:6px; display:flex; align-items:center; gap:6px;">âœï¸ Edit Judul Bab</button>
                                <button type="button" class="btn-delete-bab" data-bab-id="${bab.id}" style="width:100%; text-align:left; padding:8px 12px; background:none; border:none; font-size:11.5px; font-weight:700; color:#ef4444; cursor:pointer; border-radius:6px; display:flex; align-items:center; gap:6px;">ðŸ—‘ï¸ Hapus Bab</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="silabus-part-list" style="margin-bottom:12px;">
                    ${partsHtml}
                </div>

                <!-- Tombol Tambah Video Part ke Bab Ini (Sesuai Gambar 2) -->
                <button type="button" class="btn-open-add-part" data-bab-id="${bab.id}" style="width:100%; padding:11px; border-radius:12px; border:1.5px dashed var(--border-color); background:var(--bg-page); color:var(--text-muted); font-size:12px; font-weight:800; cursor:pointer; text-align:center; transition:all 0.2s ease;">
                    + Tambah Video Part ke Bab Ini
                </button>
            `;

            // Bab Options Dropdown Trigger
            const optTrigger = babCard.querySelector(".btn-bab-options-trigger");
            const optMenu = babCard.querySelector(".bab-options-menu");
            if (optTrigger && optMenu) {
                optTrigger.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const isShowing = optMenu.style.display === "block";
                    document.querySelectorAll(".bab-options-menu").forEach(m => m.style.display = "none");
                    optMenu.style.display = isShowing ? "none" : "block";
                });
            }

            // Play First Part of Bab
            const btnPlayFirst = babCard.querySelector(".btn-play-bab-first");
            if (btnPlayFirst) {
                btnPlayFirst.addEventListener("click", () => {
                    const firstVid = (parts || []).find(p => p.type === "video") || parts[0];
                    if (firstVid && firstVid.videoUrl) {
                        openPlayPartModal(firstVid.title, firstVid.videoUrl);
                    } else {
                        showAdminToast(`Memulai putar Bab ${bIdx + 1}...`, "info");
                    }
                });
            }

            // Part Row Listeners
            babCard.querySelectorAll(".silabus-part-row").forEach(row => {
                row.addEventListener("click", (e) => {
                    if (e.target.closest(".btn-delete-part") || e.target.closest(".btn-play-part-preview")) return;
                    const bI = parseInt(row.getAttribute("data-bab-idx"), 10);
                    const pI = parseInt(row.getAttribute("data-part-idx"), 10);
                    const targetPart = chapters[bI]?.parts[pI];
                    if (targetPart) {
                        if (targetPart.type === "video" && targetPart.videoUrl) {
                            openPlayPartModal(targetPart.title, targetPart.videoUrl);
                        } else if (targetPart.type === "quiz") {
                            showAdminToast(`Kuis "${targetPart.title}" siap diakses peserta!`, "info");
                        }
                    }
                });
            });

            babCard.querySelectorAll(".btn-play-part-preview").forEach(btn => {
                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const bI = parseInt(btn.getAttribute("data-bab-idx"), 10);
                    const pI = parseInt(btn.getAttribute("data-part-idx"), 10);
                    const targetPart = chapters[bI]?.parts[pI];
                    if (targetPart && targetPart.videoUrl) {
                        openPlayPartModal(targetPart.title, targetPart.videoUrl);
                    }
                });
            });

            babCard.querySelectorAll(".btn-delete-part").forEach(btn => {
                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const bId = btn.getAttribute("data-bab-id");
                    const pI = parseInt(btn.getAttribute("data-part-idx"), 10);
                    deleteKurikulumPart(bId, pI);
                });
            });

            const btnReorder = babCard.querySelector(".btn-reorder-bab-sections");
            if (btnReorder) {
                btnReorder.addEventListener("click", () => openAdminUrutkanSectionModal(bab.id));
            }
            babCard.querySelector(".btn-edit-bab").addEventListener("click", () => openAdminKurikulumBabModal(bab.id));
            babCard.querySelector(".btn-delete-bab").addEventListener("click", () => deleteKurikulumBab(bab.id, bab.title));
            babCard.querySelector(".btn-open-add-part").addEventListener("click", () => openAdminKurikulumPartModal(bab.id));

            curriculumBabListContainer.appendChild(babCard);
        });

        // Close dropdown when clicking outside
        document.addEventListener("click", () => {
            document.querySelectorAll(".bab-options-menu").forEach(m => m.style.display = "none");
        }, { once: false });
    }

    // ================= MODAL ATUR URUTAN SECTION (DARI TITIK TIGA BAB) =================
    function openAdminUrutkanSectionModal(babId) {
        if (!currentActiveDetailClassId) return;
        const modal = document.getElementById("modalAdminUrutkanSection");
        if (!modal) return;

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        if (!cls) return;

        const bIdx = (cls.chapters || []).findIndex(b => b.id === babId);
        if (bIdx === -1) return;

        const bab = cls.chapters[bIdx];
        const titleEl = document.getElementById("titleModalUrutkanSection");
        const subEl = document.getElementById("subModalUrutkanSection");
        const targetInput = document.getElementById("inputUrutkanTargetBabId");

        if (targetInput) targetInput.value = babId;
        const cleanBabTitle = (bab.title || "").replace(/^Bab\s*\d+\s*:\s*/i, "").replace(/^Materi\s*\d+\s*:\s*/i, "").trim() || `Modul ${bIdx + 1}`;
        if (titleEl) titleEl.textContent = `ðŸ“‘ Atur Urutan: Bab ${bIdx + 1} - ${cleanBabTitle}`;
        if (subEl) subEl.textContent = `Susun urutan tayang video dan kuis checkpoint di bab ini.`;

        renderSectionReorderList(babId);
        modal.style.display = "flex";
    }

    function closeAdminUrutkanSectionModal() {
        const modal = document.getElementById("modalAdminUrutkanSection");
        if (modal) modal.style.display = "none";
    }

    function renderSectionReorderList(babId) {
        const container = document.getElementById("containerListSectionReorder");
        if (!container) return;
        container.innerHTML = "";

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        if (!cls) return;

        const targetBab = (cls.chapters || []).find(b => b.id === babId);
        if (!targetBab) return;

        const parts = targetBab.parts || [];
        if (parts.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:24px; color:var(--text-muted); font-size:12px; background:var(--bg-page); border-radius:12px; border:1px dashed var(--border-color);">
                    Belum ada section video atau soal kuis di bab ini. Silakan tambahkan video baru terlebih dahulu.
                </div>
            `;
            return;
        }

        let videoIdx = 0;
        parts.forEach((p, idx) => {
            const isVideo = p.type === "video";
            if (isVideo) videoIdx++;
            const row = document.createElement("div");
            row.style.cssText = "display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--bg-page); border:1px solid var(--border-color); border-radius:12px; gap:10px;";

            const badgeType = isVideo
                ? `<span style="background:rgba(37,99,235,0.1); color:#2563eb; font-size:10px; font-weight:800; padding:2px 8px; border-radius:6px;">ðŸŽ¥ Part ${videoIdx}</span>`
                : `<span style="background:rgba(217,119,6,0.12); color:#d97706; font-size:10px; font-weight:800; padding:2px 8px; border-radius:6px;">ðŸ“ Checkpoint</span>`;

            row.innerHTML = `
                <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:0;">
                    <span style="font-size:12px; font-weight:900; color:var(--text-muted); width:20px; text-align:center;">${idx + 1}</span>
                    <div style="flex:1; min-width:0;">
                        <div style="font-size:12.5px; font-weight:800; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                            ${escapeHtml(p.title)}
                        </div>
                        <div style="display:flex; align-items:center; gap:8px; margin-top:2px;">
                            ${badgeType}
                            <span style="font-size:10.5px; color:var(--text-muted); font-weight:600;">â± ${escapeHtml(p.duration || '1:17')}</span>
                        </div>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:4px;">
                    <button type="button" class="btn-move-up" title="Pindah ke Atas" ${idx === 0 ? 'disabled style="opacity:0.35; cursor:not-allowed;"' : 'style="cursor:pointer;"'} style="width:28px; height:28px; border-radius:6px; background:var(--bg-card); border:1px solid var(--border-color); color:var(--text-main); font-size:10px; font-weight:900; display:flex; align-items:center; justify-content:center;">â–²</button>
                    <button type="button" class="btn-move-down" title="Pindah ke Bawah" ${idx === parts.length - 1 ? 'disabled style="opacity:0.35; cursor:not-allowed;"' : 'style="cursor:pointer;"'} style="width:28px; height:28px; border-radius:6px; background:var(--bg-card); border:1px solid var(--border-color); color:var(--text-main); font-size:10px; font-weight:900; display:flex; align-items:center; justify-content:center;">â–¼</button>
                    <button type="button" class="btn-delete-section" title="Hapus Section" style="width:28px; height:28px; border-radius:6px; background:none; border:none; color:#ef4444; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; margin-left:4px;">âœ•</button>
                </div>
            `;

            if (idx > 0) {
                row.querySelector(".btn-move-up").addEventListener("click", () => {
                    movePartOrderInModal(babId, idx, -1);
                });
            }
            if (idx < parts.length - 1) {
                row.querySelector(".btn-move-down").addEventListener("click", () => {
                    movePartOrderInModal(babId, idx, 1);
                });
            }
            row.querySelector(".btn-delete-section").addEventListener("click", () => {
                if (confirm(`Hapus "${p.title}" dari bab ini?`)) {
                    parts.splice(idx, 1);
                    saveKurikulumDB(db);
                    renderSectionReorderList(babId);
                    renderCurriculumBabs(cls);
                    showAdminToast("Section berhasil dihapus!", "success");
                }
            });

            container.appendChild(row);
        });
    }

    function movePartOrderInModal(babId, partIdx, direction) {
        if (!currentActiveDetailClassId) return;
        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        if (!cls) return;

        const targetBab = (cls.chapters || []).find(b => b.id === babId);
        if (!targetBab || !targetBab.parts) return;

        const newIdx = partIdx + direction;
        if (newIdx < 0 || newIdx >= targetBab.parts.length) return;

        const temp = targetBab.parts[partIdx];
        targetBab.parts[partIdx] = targetBab.parts[newIdx];
        targetBab.parts[newIdx] = temp;

        saveKurikulumDB(db);
        renderSectionReorderList(babId);
        renderCurriculumBabs(cls);
        showAdminToast("Urutan section berhasil dipindahkan!", "success");
    }

    window.openAdminUrutkanSectionModal = openAdminUrutkanSectionModal;
    window.closeAdminUrutkanSectionModal = closeAdminUrutkanSectionModal;

    // Motion / Susun Ulang Urutan Part dalam Bab
    window.movePartOrder = function (babId, partIdx, direction) {
        movePartOrderInModal(babId, partIdx, direction);
    };

    // ================= DETAIL KELAS: AKTIVITAS PESERTA & INSIGHT (SESUAI GAMBAR 1 BACKGROUND) =================
    const mockStudentsAktivitas = [
        {
            id: "st_1",
            name: "Ahmad Subari",
            email: "ahmadsubari@email.com",
            phone: "+628123456789",
            progress: 80,
            progressText: "80% Selesai (16 dari 20 materi)",
            lastActive: "10 menit lalu",
            status: "Sangat Aktif",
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
            avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&q=80",
            logs: [
                { time: "Hari ini, 09:40", desc: "- Menyelesaikan Video Pembelajaran Part 2", muted: false }
            ]
        }
    ];

    let currentLogSelectedStudent = null;
    let aktivitasCurrentPage = 1;
    const aktivitasPageSize = 4;

    // Render Aktivitas Mahasiswa Terdaftar di Kelas Ini Sesuai Gambar 1
    function renderClassStudentsActivity(cls) {
        if (!tbodyDetailClassStudents) return;
        tbodyDetailClassStudents.innerHTML = "";

        const searchQuery = document.getElementById("inputSearchAktivitasPeserta")?.value?.toLowerCase() || "";
        const filterStatus = document.getElementById("filterProgresAktivitas")?.value || "all";
        let students = window.IS_ZERO_STATE ? [] : mockStudentsAktivitas;
        if (filterStatus && filterStatus !== "all") {
            students = students.filter(s => s.status.toLowerCase() === filterStatus.toLowerCase());
        }
        if (searchQuery) {
            students = students.filter(s => s.name.toLowerCase().includes(searchQuery) || s.email.toLowerCase().includes(searchQuery));
        }

        const totalItems = students.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / aktivitasPageSize));
        if (aktivitasCurrentPage > totalPages) aktivitasCurrentPage = totalPages;
        if (aktivitasCurrentPage < 1) aktivitasCurrentPage = 1;

        const startIdx = (aktivitasCurrentPage - 1) * aktivitasPageSize;
        const endIdx = Math.min(startIdx + aktivitasPageSize, totalItems);
        const pagedStudents = students.slice(startIdx, endIdx);

        // Update info text
        const infoEl = document.getElementById("paginationAktivitasInfo");
        if (infoEl) {
            infoEl.textContent = totalItems === 0
                ? "Menampilkan 0 peserta"
                : `Menampilkan ${startIdx + 1}-${endIdx} dari ${totalItems} peserta`;
        }

        // Update buttons
        const btnContainer = document.getElementById("paginationAktivitasButtons");
        if (btnContainer) {
            btnContainer.innerHTML = "";

            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "btn-page-nav";
            prevBtn.innerHTML = "&lt;";
            prevBtn.title = "Kembali ke Halaman Sebelumnya";
            if (aktivitasCurrentPage <= 1) {
                prevBtn.disabled = true;
            } else {
                prevBtn.addEventListener("click", () => {
                    aktivitasCurrentPage--;
                    renderClassStudentsActivity(cls);
                });
            }
            btnContainer.appendChild(prevBtn);

            for (let i = 1; i <= totalPages; i++) {
                const numBtn = document.createElement("button");
                numBtn.type = "button";
                numBtn.className = `btn-page-num ${i === aktivitasCurrentPage ? "active" : ""}`;
                numBtn.textContent = i;
                numBtn.addEventListener("click", () => {
                    aktivitasCurrentPage = i;
                    renderClassStudentsActivity(cls);
                });
                btnContainer.appendChild(numBtn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn-page-nav";
            nextBtn.innerHTML = "&gt;";
            nextBtn.title = "Ke Halaman Berikutnya";
            if (aktivitasCurrentPage >= totalPages) {
                nextBtn.disabled = true;
            } else {
                nextBtn.addEventListener("click", () => {
                    aktivitasCurrentPage++;
                    renderClassStudentsActivity(cls);
                });
            }
            btnContainer.appendChild(nextBtn);
        }

        if (pagedStudents.length === 0) {
            tbodyDetailClassStudents.innerHTML = `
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
                        <img src="${st.avatar}" alt="${escapeHtml(st.name)}" style="width:34px; height:34px; border-radius:50%; object-fit:cover; border:1.5px solid var(--border-color);">
                        <div>
                            <div style="font-weight:800; color:var(--text-main); font-size:13px;">${escapeHtml(st.name)}</div>
                            <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(st.email)}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <div style="flex:1; height:6px; background:var(--border-color); border-radius:999px; overflow:hidden;">
                            <div style="width:${st.progress}%; height:100%; background:#2563eb; border-radius:999px;"></div>
                        </div>
                        <span style="font-weight:800; font-size:11px;">${st.progress}%</span>
                    </div>
                </td>
                <td>
                    <span style="font-weight:700; font-size:12px; ${isLastActiveRed ? 'color:#ef4444;' : 'color:var(--text-main);'}">
                        ${escapeHtml(st.lastActive)}
                    </span>
                </td>
                <td>
                    ${statusPill}
                </td>
                <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <button type="button" class="btn-action-sm btn-open-detail-log" data-id="${st.id}" style="background:var(--bg-card); border:1.5px solid var(--primary); color:var(--primary); font-weight:800; padding:5px 12px; border-radius:8px;">
                            Detail Log
                        </button>
                        <button type="button" class="btn-action-sm btn-open-ingatkan" data-id="${st.id}" style="background:var(--bg-card); border:1.5px solid #f59e0b; color:#d97706; font-weight:800; padding:5px 12px; border-radius:8px;">
                            Ingatkan
                        </button>
                    </div>
                </td>
            `;

            tr.querySelector(".btn-open-detail-log").addEventListener("click", () => openModalDetailLog(st, cls));
            tr.querySelector(".btn-open-ingatkan").addEventListener("click", () => openModalKirimPengingat(st, cls));

            tbodyDetailClassStudents.appendChild(tr);
        });
    }

    // Modal 4: Pop-up Detail Log Aktivitas (Sesuai Gambar 1 Left)
    function openModalDetailLog(student, cls) {
        currentLogSelectedStudent = { student, cls };
        const modal = document.getElementById("modalDetailLogAktivitas");
        if (!modal) return;

        const nameHeader = document.getElementById("logStudentNameHeader");
        const nameEl = document.getElementById("logStudentName");
        const avatarEl = document.getElementById("imgLogStudentAvatar");
        const statusBadge = document.getElementById("badgeLogStudentStatus");
        const classEl = document.getElementById("logStudentClassName");
        const progressEl = document.getElementById("logStudentProgressText");
        const timelineWrap = document.getElementById("logTimelineContainer");

        if (nameHeader) nameHeader.textContent = student.name;
        if (nameEl) nameEl.textContent = student.name;
        if (avatarEl) avatarEl.src = student.avatar;
        if (statusBadge) {
            statusBadge.textContent = student.status === "Butuh Perhatian" ? "Butuh Perhatian (Tidak aktif 3 hari)" : `${student.status} (Aktif ${student.lastActive})`;
        }
        if (classEl) classEl.textContent = cls ? cls.name : "Advokasi & Kebijakan Publik";
        if (progressEl) progressEl.textContent = student.progressText || `${student.progress}% Selesai`;

        if (timelineWrap && student.logs) {
            timelineWrap.innerHTML = "";
            student.logs.forEach(lg => {
                const item = document.createElement("div");
                item.className = `log-timeline-item ${lg.muted ? 'muted' : ''}`;
                item.innerHTML = `
                    <div class="log-timeline-dot ${lg.muted ? 'muted' : ''}"></div>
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

    function closeModalDetailLog() {
        const modal = document.getElementById("modalDetailLogAktivitas");
        if (modal) modal.style.display = "none";
    }

    const btnLogHubungiPeserta = document.getElementById("btnLogHubungiPeserta");
    if (btnLogHubungiPeserta) {
        btnLogHubungiPeserta.addEventListener("click", () => {
            if (currentLogSelectedStudent) {
                closeModalDetailLog();
                openModalKirimPengingat(currentLogSelectedStudent.student, currentLogSelectedStudent.cls);
            }
        });
    }

    // Modal 5: Pop-up Kirim Pengingat Belajar (Sesuai Gambar 1 Right)
    function openModalKirimPengingat(student, cls) {
        currentLogSelectedStudent = { student, cls };
        const modal = document.getElementById("modalKirimPengingatBelajar");
        if (!modal) return;

        const headerName = document.getElementById("ingatStudentNameHeader");
        const inputPenerima = document.getElementById("inputIngatPenerima");
        const inputPesan = document.getElementById("inputIngatPesanText");

        const studentName = student ? student.name : "Siti Aminah";
        const studentPhone = student ? student.phone : "+628987654321";
        const className = cls ? cls.name : "Advokasi & Kebijakan Publik";

        if (headerName) headerName.textContent = studentName;
        if (inputPenerima) inputPenerima.value = `${studentName} (${studentPhone})`;
        if (inputPesan) {
            inputPesan.value = `Halo ${studentName}, kami melihat Anda sudah 3 hari tidak aktif di kelas '${className}'. Yuk, lanjutkan belajarmu agar tidak tertinggal! Jika ada kendala, hubungi kami ya.`;
        }

        modal.style.display = "flex";
    }

    function closeModalKirimPengingat() {
        const modal = document.getElementById("modalKirimPengingatBelajar");
        if (modal) modal.style.display = "none";
    }

    // Handler Kirim via WhatsApp
    const btnKirimPengingatWA = document.getElementById("btnKirimPengingatWA");
    if (btnKirimPengingatWA) {
        btnKirimPengingatWA.addEventListener("click", () => {
            const inputPesan = document.getElementById("inputIngatPesanText");
            const pesan = inputPesan ? inputPesan.value : "";
            const phone = currentLogSelectedStudent?.student?.phone ? currentLogSelectedStudent.student.phone.replace(/[^0-9]/g, "") : "628987654321";

            const waUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(pesan)}`;
            window.open(waUrl, "_blank");

            closeModalKirimPengingat();
            showAdminToast("Pesan Pengingat Berhasil Dikirim via WhatsApp!", "success");
        });
    }

    // Handler Kirim via Notifikasi App
    const btnKirimPengingatApp = document.getElementById("btnKirimPengingatApp");
    if (btnKirimPengingatApp) {
        btnKirimPengingatApp.addEventListener("click", () => {
            closeModalKirimPengingat();
            showAdminToast("Pesan Pengingat Berhasil Dikirim ke Aplikasi Peserta!", "success");
        });
    }

    // Switch Sub-Tab Detail (Materi | Aktivitas | Penilaian | Feedback)
    function switchDetailSubTab(tabName) {
        const btnMateri = document.getElementById("btnTabMateriDetail");
        const btnAktivitas = document.getElementById("btnTabAktivitasDetail");
        const btnPenilaian = document.getElementById("btnTabPenilaianDetail");
        const btnFeedback = document.getElementById("btnTabFeedbackDetail");

        const paneMateri = document.getElementById("paneMateriDetailContainer");
        const paneAktivitas = document.getElementById("paneAktivitasDetailContainer");
        const panePenilaian = document.getElementById("panePenilaianDetailContainer");
        const paneFeedback = document.getElementById("paneFeedbackDetailContainer");

        if (btnMateri) btnMateri.classList.remove("active");
        if (btnAktivitas) btnAktivitas.classList.remove("active");
        if (btnPenilaian) btnPenilaian.classList.remove("active");
        if (btnFeedback) btnFeedback.classList.remove("active");

        if (paneMateri) paneMateri.style.display = "none";
        if (paneAktivitas) paneAktivitas.style.display = "none";
        if (panePenilaian) panePenilaian.style.display = "none";
        if (paneFeedback) paneFeedback.style.display = "none";

        if (tabName === "tabMateri") {
            if (btnMateri) btnMateri.classList.add("active");
            if (paneMateri) paneMateri.style.display = "block";
        } else if (tabName === "tabAktivitas") {
            if (btnAktivitas) btnAktivitas.classList.add("active");
            if (paneAktivitas) paneAktivitas.style.display = "block";
            const db = getKurikulumDB();
            const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
            renderClassStudentsActivity(cls);
        } else if (tabName === "tabPenilaian") {
            if (btnPenilaian) btnPenilaian.classList.add("active");
            if (panePenilaian) panePenilaian.style.display = "block";
            renderPenilaianKelasTable();
        } else if (tabName === "tabFeedback") {
            if (btnFeedback) btnFeedback.classList.add("active");
            if (paneFeedback) paneFeedback.style.display = "block";
        }
    }

    // Search filter input aktivitas peserta
    const inputSearchAktivitasPeserta = document.getElementById("inputSearchAktivitasPeserta");
    if (inputSearchAktivitasPeserta) {
        inputSearchAktivitasPeserta.addEventListener("input", () => {
            aktivitasCurrentPage = 1;
            const db = getKurikulumDB();
            const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
            renderClassStudentsActivity(cls);
        });
    }

    // Filter dropdown progres aktivitas
    const filterProgresAktivitas = document.getElementById("filterProgresAktivitas");
    if (filterProgresAktivitas) {
        filterProgresAktivitas.addEventListener("change", () => {
            aktivitasCurrentPage = 1;
            const db = getKurikulumDB();
            const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
            renderClassStudentsActivity(cls);
        });
    }

    // Subtab detail listeners
    if (btnTabMateriDetail) btnTabMateriDetail.addEventListener("click", () => switchDetailSubTab("tabMateri"));
    if (btnTabAktivitasDetail) btnTabAktivitasDetail.addEventListener("click", () => switchDetailSubTab("tabAktivitas"));
    const btnTabPenilaianDetail = document.getElementById("btnTabPenilaianDetail");
    if (btnTabPenilaianDetail) btnTabPenilaianDetail.addEventListener("click", () => switchDetailSubTab("tabPenilaian"));
    const btnTabFeedbackDetail = document.getElementById("btnTabFeedbackDetail");
    if (btnTabFeedbackDetail) btnTabFeedbackDetail.addEventListener("click", () => switchDetailSubTab("tabFeedback"));

    // =========================================================================
    // PENILAIAN KELAS & REKAP AKADEMIK (SUBTAB 3 DETAIL KELAS)
    // =========================================================================
    const PENILAIAN_STORAGE_KEY = "hhi_penilaian_kelas_db_v2";

    const DEFAULT_PENILAIAN_RECORDS = [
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

    function getPenilaianDB() {
        try {
            const raw = localStorage.getItem(PENILAIAN_STORAGE_KEY);
            if (!raw) {
                localStorage.setItem(PENILAIAN_STORAGE_KEY, JSON.stringify(DEFAULT_PENILAIAN_RECORDS));
                return DEFAULT_PENILAIAN_RECORDS;
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : DEFAULT_PENILAIAN_RECORDS;
        } catch (e) {
            return DEFAULT_PENILAIAN_RECORDS;
        }
    }

    function savePenilaianDB(data) {
        try {
            localStorage.setItem(PENILAIAN_STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error("Gagal menyimpan data penilaian:", e);
        }
    }

    let penilaianCurrentPage = 1;
    const penilaianPageSize = 5;
    let penilaianSearchQuery = "";
    let penilaianStatusFilter = "all";
    let chapterAssessmentCache = [];
    let chapterAssessmentRoster = null;
    let chapterAssessmentLoadedClass = "";
    let chapterAssessmentLoadingClass = "";

    function getAssessmentChapters(cls) {
        return (cls?.chapters || []).map((chapter, index) => ({
            id: chapter.id || `bab_${index + 1}`,
            title: chapter.title || `Bab ${index + 1}`
        }));
    }

    function ensureChapterAssessments(classId) {
        if (!classId || chapterAssessmentLoadedClass === classId || chapterAssessmentLoadingClass === classId) return;
        if (typeof CloudService === "undefined" || !CloudService.fetchChapterAssessments) return;
        chapterAssessmentLoadingClass = classId;
        Promise.all([CloudService.fetchChapterAssessments(classId), CloudService.fetchStudentEnrollments?.(classId)]).then(([rows, students]) => {
            chapterAssessmentCache = Array.isArray(rows) ? rows : [];
            chapterAssessmentRoster = Array.isArray(students) ? students.map((student, index) => ({
                id: student.student_email || `enrolled_${index}`,
                name: student.student_name,
                email: student.student_email || "",
                avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80"
            })) : [];
            chapterAssessmentLoadedClass = classId;
            renderPenilaianKelasTable();
        }).finally(() => { chapterAssessmentLoadingClass = ""; });
    }

    function bindChapterAssessmentInputs(classId, chapters) {
        document.querySelectorAll("#tbodyPenilaianKelasList [data-chapter-score]").forEach(input => {
            input.addEventListener("change", async () => {
                const chapter = chapters.find(item => item.id === input.dataset.chapterId);
                const studentName = input.dataset.studentName;
                const studentEmail = input.dataset.studentEmail;
                const score = input.value === "" ? null : Math.max(0, Math.min(100, Number(input.value)));
                input.value = score === null ? "" : score;
                const payload = { class_id: classId, student_name: studentName, student_email: studentEmail, chapter_id: chapter.id, chapter_title: chapter.title, score };
                const saved = await CloudService.saveChapterAssessment(payload);
                if (saved) {
                    chapterAssessmentCache = chapterAssessmentCache.filter(row => !(row.student_email === studentEmail && row.student_name === studentName && row.chapter_id === chapter.id));
                    chapterAssessmentCache.push(payload);
                    showAdminToast("Nilai Bab Tersimpan", `${studentName} Â· ${chapter.title}: ${score ?? "belum dinilai"}`, "success");
                } else {
                    showAdminToast("Gagal Menyimpan", "Nilai belum tersinkron. Periksa koneksi dan migrasi Supabase.", "error");
                }
            });
        });
    }

    function hitungNilaiDanStatus(item) {
        const k1 = item.kuis1 !== null && item.kuis1 !== undefined ? Number(item.kuis1) : null;
        const k2 = item.kuis2 !== null && item.kuis2 !== undefined ? Number(item.kuis2) : null;
        const tg = item.tugas !== null && item.tugas !== undefined ? Number(item.tugas) : null;

        let nilaiAkhir = null;
        let status = "belum_lengkap";
        let statusText = "ðŸŸ¡ Belum Lengkap";
        let statusPill = "default";

        if (k1 !== null && k2 !== null && tg !== null) {
            nilaiAkhir = Math.round(((k1 * 0.3) + (k2 * 0.3) + (tg * 0.4)) * 10) / 10;
            if (nilaiAkhir >= 75) {
                status = "lulus";
                statusText = "ðŸŸ¢ Lulus (Kompeten)";
                statusPill = "active";
            } else {
                status = "tidak_lulus";
                statusText = "ðŸ”´ Belum Lulus (Remedial)";
                statusPill = "danger";
            }
        } else if (tg === null) {
            status = "belum_lengkap";
            statusText = "ðŸŸ¡ Belum Lengkap";
            statusPill = "default";
        }

        return { nilaiAkhir, status, statusText, statusPill };
    }

    function renderPenilaianKelasTable() {
        const tbody = document.getElementById("tbodyPenilaianKelasList");
        if (!tbody) return;

        const activeClass = (getKurikulumDB().classes || []).find(item => item.id === currentActiveDetailClassId);
        const chapters = getAssessmentChapters(activeClass);
        if (chapterAssessmentLoadedClass !== currentActiveDetailClassId) { chapterAssessmentCache = []; chapterAssessmentRoster = null; }
        ensureChapterAssessments(currentActiveDetailClassId);
        const headerRow = tbody.closest("table")?.querySelector("thead tr");
        if (headerRow && chapters.length) headerRow.innerHTML = `<th>Nama Mahasiswa</th>${chapters.map(ch => `<th>${escapeHtml(ch.title)}</th>`).join("")}<th>Nilai Akhir Bab</th><th style="text-align:right;">Aksi</th>`;

        let records = chapterAssessmentRoster !== null ? chapterAssessmentRoster : getPenilaianDB();

        // Filter search
        if (penilaianSearchQuery.trim()) {
            const q = penilaianSearchQuery.toLowerCase();
            records = records.filter(r =>
                (r.name && r.name.toLowerCase().includes(q)) ||
                (r.email && r.email.toLowerCase().includes(q))
            );
        }

        // Filter status
        if (penilaianStatusFilter !== "all" && !chapters.length) {
            records = records.filter(r => {
                const info = hitungNilaiDanStatus(r);
                if (penilaianStatusFilter === "lulus") return info.status === "lulus";
                if (penilaianStatusFilter === "belum_lengkap") return info.status === "belum_lengkap";
                if (penilaianStatusFilter === "perlu_koreksi") return r.tugas === null;
                return true;
            });
        }

        // Update KPI Cards
        const allRecords = chapterAssessmentRoster !== null ? chapterAssessmentRoster : getPenilaianDB();
        let totalNilai = 0;
        let countLengkap = 0;
        let countLulus = 0;
        let countPerluKoreksi = 0;

        allRecords.forEach(r => {
            const info = hitungNilaiDanStatus(r);
            if (info.nilaiAkhir !== null) {
                totalNilai += info.nilaiAkhir;
                countLengkap++;
                if (info.status === "lulus") countLulus++;
            }
            if (r.tugas === null) countPerluKoreksi++;
        });

        let rataRata = countLengkap > 0 ? (totalNilai / countLengkap).toFixed(1) : "0.0";
        let pctLulus = countLengkap > 0 ? Math.round((countLulus / countLengkap) * 100) : 0;
        if (chapters.length) {
            const scores = chapterAssessmentCache.map(row => row.score).filter(score => score !== null && score !== undefined && score !== "").map(Number);
            rataRata = scores.length ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1) : "0.0";
            const studentsPassed = allRecords.filter(student => {
                const values = chapters.map(ch => chapterAssessmentCache.find(row => row.student_email === student.email && row.student_name === student.name && row.chapter_id === ch.id)?.score).filter(score => score !== null && score !== undefined && score !== "").map(Number);
                return values.length > 0 && values.reduce((sum, score) => sum + score, 0) / values.length >= 75;
            }).length;
            pctLulus = allRecords.length ? Math.round(studentsPassed / allRecords.length * 100) : 0;
            countPerluKoreksi = allRecords.filter(student => chapters.some(ch => !chapterAssessmentCache.some(row => row.student_email === student.email && row.student_name === student.name && row.chapter_id === ch.id && row.score !== null && row.score !== undefined))).length;
            const statusFilterEl = document.getElementById("filterStatusPenilaian");
            if (statusFilterEl) statusFilterEl.style.display = "none";
            document.querySelectorAll('button[onclick="exportPenilaianCSV()"], button[onclick="openModalTambahNilaiPeserta()"]').forEach(button => { button.style.display = "none"; });
        } else {
            const statusFilterEl = document.getElementById("filterStatusPenilaian");
            if (statusFilterEl) statusFilterEl.style.display = "";
            document.querySelectorAll('button[onclick="exportPenilaianCSV()"], button[onclick="openModalTambahNilaiPeserta()"]').forEach(button => { button.style.display = ""; });
        }

        const statRataEl = document.getElementById("statPenilaianRataRata");
        if (statRataEl) statRataEl.textContent = `${rataRata} / 100`;

        const statLulusEl = document.getElementById("statPenilaianKelulusan");
        if (statLulusEl) statLulusEl.textContent = `${pctLulus}% Lulus`;

        const statKoreksiEl = document.getElementById("statPenilaianPerluKoreksi");
        if (statKoreksiEl) statKoreksiEl.textContent = `${countPerluKoreksi} Belum Lengkap`;

        // Pagination
        const totalItems = records.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / penilaianPageSize));
        if (penilaianCurrentPage > totalPages) penilaianCurrentPage = totalPages;
        if (penilaianCurrentPage < 1) penilaianCurrentPage = 1;

        const startIdx = (penilaianCurrentPage - 1) * penilaianPageSize;
        const endIdx = Math.min(startIdx + penilaianPageSize, totalItems);
        const paged = records.slice(startIdx, endIdx);

        // Pagination UI
        const infoEl = document.getElementById("paginationPenilaianInfo");
        if (infoEl) {
            infoEl.textContent = totalItems === 0
                ? "Menampilkan 0 data nilai"
                : `Menampilkan ${startIdx + 1}-${endIdx} dari ${totalItems} peserta`;
        }

        const btnContainer = document.getElementById("paginationPenilaianButtons");
        if (btnContainer) {
            btnContainer.innerHTML = "";

            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "btn-page-nav";
            prevBtn.innerHTML = "&lt;";
            if (penilaianCurrentPage <= 1) {
                prevBtn.disabled = true;
            } else {
                prevBtn.addEventListener("click", () => {
                    penilaianCurrentPage--;
                    renderPenilaianKelasTable();
                });
            }
            btnContainer.appendChild(prevBtn);

            for (let i = 1; i <= totalPages; i++) {
                const numBtn = document.createElement("button");
                numBtn.type = "button";
                numBtn.className = `btn-page-num ${i === penilaianCurrentPage ? "active" : ""}`;
                numBtn.textContent = i;
                numBtn.addEventListener("click", () => {
                    penilaianCurrentPage = i;
                    renderPenilaianKelasTable();
                });
                btnContainer.appendChild(numBtn);
            }

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "btn-page-nav";
            nextBtn.innerHTML = "&gt;";
            if (penilaianCurrentPage >= totalPages) {
                nextBtn.disabled = true;
            } else {
                nextBtn.addEventListener("click", () => {
                    penilaianCurrentPage++;
                    renderPenilaianKelasTable();
                });
            }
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
                const scores = chapters.map(ch => chapterAssessmentCache.find(row => row.student_email === item.email && row.student_name === item.name && row.chapter_id === ch.id)?.score);
                const complete = scores.filter(score => score !== null && score !== undefined && score !== "");
                const average = complete.length ? (complete.reduce((sum, score) => sum + Number(score), 0) / complete.length).toFixed(1) : "-";
                return `<tr><td><strong>${escapeHtml(item.name)}</strong><br><small>${escapeHtml(item.email)}</small></td>${chapters.map(ch => {
                    const score = chapterAssessmentCache.find(row => row.student_email === item.email && row.student_name === item.name && row.chapter_id === ch.id)?.score;
                    return `<td><input data-chapter-score data-chapter-id="${escapeHtml(ch.id)}" data-student-name="${escapeHtml(item.name)}" data-student-email="${escapeHtml(item.email)}" type="number" min="0" max="100" value="${score ?? ""}" placeholder="Belum" style="width:74px;padding:7px;border:1px solid var(--border-color);border-radius:8px;background:var(--bg-card);color:var(--text-main);"></td>`;
                }).join("")}<td><strong>${average}</strong> <small>/100</small></td><td style="text-align:right;">Per bab</td></tr>`;
            }
            const info = hitungNilaiDanStatus(item);
            const k1Display = item.kuis1 !== null && item.kuis1 !== undefined ? `<b style="color:var(--text-main); font-weight:800;">${item.kuis1}</b> <span style="font-size:10px; color:var(--text-muted);">/100</span>` : `<span style="color:var(--text-muted); font-style:italic;">Belum</span>`;
            const k2Display = item.kuis2 !== null && item.kuis2 !== undefined ? `<b style="color:var(--text-main); font-weight:800;">${item.kuis2}</b> <span style="font-size:10px; color:var(--text-muted);">/100</span>` : `<span style="color:var(--text-muted); font-style:italic;">Belum</span>`;
            const tgDisplay = item.tugas !== null && item.tugas !== undefined ? `<b style="color:#059669; font-weight:800;">${item.tugas}</b> <span style="font-size:10px; color:var(--text-muted);">/100</span>` : `<span style="background:rgba(245,158,11,0.1); color:#d97706; padding:2px 6px; border-radius:6px; font-size:10px; font-weight:800;">Belum Kumpul</span>`;
            const akhirDisplay = info.nilaiAkhir !== null ? `<span style="font-size:14px; font-weight:900; color:${info.nilaiAkhir >= 75 ? '#10b981' : '#ef4444'};">${info.nilaiAkhir}</span>` : `<span style="color:var(--text-muted);">-</span>`;

            return `
                <tr>
                    <td>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <img src="${escapeHtml(item.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80')}" alt="Avatar" style="width:34px; height:34px; border-radius:50%; object-fit:cover; border:1px solid var(--border-color); flex-shrink:0;">
                            <div>
                                <div style="font-weight:800; color:var(--text-main); font-size:12.5px;">${escapeHtml(item.name)}</div>
                                <div style="font-size:10.5px; color:var(--text-muted); margin-top:1px;">${escapeHtml(item.email)}</div>
                            </div>
                        </div>
                    </td>
                    <td>${k1Display}</td>
                    <td>${k2Display}</td>
                    <td>${tgDisplay}</td>
                    <td>${akhirDisplay}</td>
                    <td>
                        <span class="status-pill ${info.statusPill}" style="font-size:10.5px; padding:3px 8px;">${info.statusText}</span>
                    </td>
                    <td style="text-align:right;">
                        <div style="display:inline-flex; gap:6px;">
                            <button type="button" onclick="openModalKoreksiNilai('${item.id}')" title="Koreksi nilai & feedback" style="padding:5px 9px; border-radius:7px; border:1px solid var(--border-color); background:var(--bg-page); color:var(--text-main); font-size:11px; font-weight:700; cursor:pointer;">
                                âœï¸ Koreksi
                            </button>
                            <button type="button" onclick="deletePenilaianPeserta('${item.id}')" title="Hapus catatan nilai" style="padding:5px 9px; border-radius:7px; border:1px solid rgba(239,68,68,0.3); background:rgba(239,68,68,0.06); color:#ef4444; font-size:11px; font-weight:700; cursor:pointer;">
                                ðŸ—‘ï¸
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");
        if (chapters.length) bindChapterAssessmentInputs(currentActiveDetailClassId, chapters);
    }

    function openModalKoreksiNilai(studentId) {
        const records = getPenilaianDB();
        const item = records.find(r => r.id === studentId);
        if (!item) return;

        const modal = document.getElementById("modalKoreksiNilaiPeserta");
        if (!modal) return;

        document.getElementById("inputKoreksiStudentId").value = item.id;
        document.getElementById("koreksiStudentNameHeader").textContent = `âœï¸ Koreksi Nilai â€“ ${item.name}`;
        document.getElementById("textKoreksiStudentName").textContent = item.name;
        document.getElementById("textKoreksiStudentEmail").textContent = item.email;
        if (document.getElementById("imgKoreksiStudentAvatar")) {
            document.getElementById("imgKoreksiStudentAvatar").src = item.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80";
        }
        document.getElementById("inputKoreksiKuis1").value = item.kuis1 !== null && item.kuis1 !== undefined ? item.kuis1 : "";
        document.getElementById("inputKoreksiKuis2").value = item.kuis2 !== null && item.kuis2 !== undefined ? item.kuis2 : "";
        document.getElementById("inputKoreksiTugas").value = item.tugas !== null && item.tugas !== undefined ? item.tugas : "";
        document.getElementById("inputKoreksiFeedback").value = item.feedback || "";

        modal.style.display = "flex";
    }

    function closeModalKoreksiNilai() {
        const modal = document.getElementById("modalKoreksiNilaiPeserta");
        if (modal) modal.style.display = "none";
    }

    function submitKoreksiNilai() {
        const studentId = document.getElementById("inputKoreksiStudentId").value;
        const valK1 = document.getElementById("inputKoreksiKuis1").value.trim();
        const valK2 = document.getElementById("inputKoreksiKuis2").value.trim();
        const valTg = document.getElementById("inputKoreksiTugas").value.trim();
        const valFb = document.getElementById("inputKoreksiFeedback").value.trim();

        let records = getPenilaianDB();
        const idx = records.findIndex(r => r.id === studentId);
        if (idx === -1) return;

        records[idx].kuis1 = valK1 !== "" ? Math.min(100, Math.max(0, Number(valK1))) : null;
        records[idx].kuis2 = valK2 !== "" ? Math.min(100, Math.max(0, Number(valK2))) : null;
        records[idx].tugas = valTg !== "" ? Math.min(100, Math.max(0, Number(valTg))) : null;
        records[idx].feedback = valFb;

        savePenilaianDB(records);
        closeModalKoreksiNilai();
        renderPenilaianKelasTable();
        showAdminToast("Nilai Berhasil Disimpan!", `Data evaluasi untuk ${records[idx].name} telah diperbarui.`, "success");
    }

    function openModalTambahNilaiPeserta() {
        const modal = document.getElementById("modalTambahNilaiPeserta");
        if (!modal) return;

        document.getElementById("inputTambahNilaiNama").value = "";
        document.getElementById("inputTambahNilaiEmail").value = "";
        document.getElementById("inputTambahNilaiKuis1").value = "";
        document.getElementById("inputTambahNilaiKuis2").value = "";
        document.getElementById("inputTambahNilaiTugas").value = "";
        document.getElementById("inputTambahNilaiFeedback").value = "";

        modal.style.display = "flex";
    }

    function closeModalTambahNilaiPeserta() {
        const modal = document.getElementById("modalTambahNilaiPeserta");
        if (modal) modal.style.display = "none";
    }

    function submitTambahNilaiPeserta() {
        const nama = (document.getElementById("inputTambahNilaiNama").value || "").trim();
        const email = (document.getElementById("inputTambahNilaiEmail").value || "").trim();
        const valK1 = document.getElementById("inputTambahNilaiKuis1").value.trim();
        const valK2 = document.getElementById("inputTambahNilaiKuis2").value.trim();
        const valTg = document.getElementById("inputTambahNilaiTugas").value.trim();
        const valFb = document.getElementById("inputTambahNilaiFeedback").value.trim();

        if (!nama || !email) {
            showAdminToast("Data Belum Lengkap", "Nama lengkap dan email peserta wajib diisi!", "warning");
            return;
        }

        let records = getPenilaianDB();
        const newRecord = {
            id: "pn_" + Date.now(),
            name: nama,
            email: email,
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
            kuis1: valK1 !== "" ? Math.min(100, Math.max(0, Number(valK1))) : null,
            kuis2: valK2 !== "" ? Math.min(100, Math.max(0, Number(valK2))) : null,
            tugas: valTg !== "" ? Math.min(100, Math.max(0, Number(valTg))) : null,
            feedback: valFb
        };

        records.unshift(newRecord);
        savePenilaianDB(records);
        closeModalTambahNilaiPeserta();
        renderPenilaianKelasTable();
        showAdminToast("Peserta Ditambahkan!", `Data nilai untuk ${nama} berhasil disimpan ke rekap kelas.`, "success");
    }

    function deletePenilaianPeserta(studentId) {
        if (!confirm("Apakah Anda yakin ingin menghapus catatan nilai peserta ini?")) return;
        let records = getPenilaianDB();
        records = records.filter(r => r.id !== studentId);
        savePenilaianDB(records);
        renderPenilaianKelasTable();
        showAdminToast("Nilai Dihapus", "Catatan nilai peserta telah dihapus dari rekap kelas.", "error");
    }

    window.exportPenilaianCSV = function () {
        const records = getPenilaianDB();
        if (!records || records.length === 0) {
            showAdminToast("Data Kosong", "Belum ada catatan nilai untuk diexport.", "warning");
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

        const csvRows = [];
        csvRows.push(headers.join(","));

        records.forEach(r => {
            const info = hitungNilaiDanStatus(r);
            const cleanStr = (val) => String(val !== null && val !== undefined ? val : "").replace(/"/g, '""').replace(/[\r\n]+/g, ' ');
            const row = [
                `"${cleanStr(r.id)}"`,
                `"${cleanStr(r.name)}"`,
                `"${cleanStr(r.email)}"`,
                `"${cleanStr(r.kuis1 !== null ? r.kuis1 : '-')}"`,
                `"${cleanStr(r.kuis2 !== null ? r.kuis2 : '-')}"`,
                `"${cleanStr(r.tugas !== null ? r.tugas : '-')}"`,
                `"${cleanStr(info.nilaiAkhir !== null ? info.nilaiAkhir : '-')}"`,
                `"${cleanStr(info.statusText.replace(/[ðŸŸ¢ðŸ”´ðŸŸ¡]/g, '').trim())}"`,
                `"${cleanStr(r.feedback || '-')}"`
            ];
            csvRows.push(row.join(","));
        });

        const csvContent = "\uFEFF" + csvRows.join("\r\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const dateStr = new Date().toISOString().split("T")[0];
        link.setAttribute("href", url);
        link.setAttribute("download", `Rekap_Nilai_Akademik_Kelas_${dateStr}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showAdminToast("Unduh Berhasil!", `File CSV rekap nilai ${records.length} peserta siap dibuka di Excel.`, "success");
    };

    // Listeners filter penilaian
    const inputSearchPenilaian = document.getElementById("inputSearchPenilaianPeserta");
    if (inputSearchPenilaian) {
        inputSearchPenilaian.addEventListener("input", (e) => {
            penilaianCurrentPage = 1;
            penilaianSearchQuery = e.target.value;
            renderPenilaianKelasTable();
        });
    }

    const filterStatusPenilaianSelect = document.getElementById("filterStatusPenilaian");
    if (filterStatusPenilaianSelect) {
        filterStatusPenilaianSelect.addEventListener("change", (e) => {
            penilaianCurrentPage = 1;
            penilaianStatusFilter = e.target.value;
            renderPenilaianKelasTable();
        });
    }

    window.renderPenilaianKelasTable = renderPenilaianKelasTable;
    window.openModalKoreksiNilai = openModalKoreksiNilai;
    window.closeModalKoreksiNilai = closeModalKoreksiNilai;
    window.submitKoreksiNilai = submitKoreksiNilai;
    window.openModalTambahNilaiPeserta = openModalTambahNilaiPeserta;
    window.closeModalTambahNilaiPeserta = closeModalTambahNilaiPeserta;
    window.submitTambahNilaiPeserta = submitTambahNilaiPeserta;
    window.deletePenilaianPeserta = deletePenilaianPeserta;

    // Play Hero button (Mulai Putar Pembelajaran)
    const btnDetailClassHeroPlay = document.getElementById("btnDetailClassHeroPlay");
    if (btnDetailClassHeroPlay) {
        btnDetailClassHeroPlay.addEventListener("click", () => {
            const db = getKurikulumDB();
            const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
            const firstVideo = (cls?.chapters?.[0]?.parts || []).find(p => p.type === "video");
            if (firstVideo && firstVideo.videoUrl) {
                openPlayPartModal(firstVideo.title, firstVideo.videoUrl);
            } else {
                showAdminToast("Memulai putar silabus kelas...", "info");
            }
        });
    }

    // Now playing panel Edit & Hapus button handlers
    const btnNowPlayingEdit = document.getElementById("btnNowPlayingEdit");
    if (btnNowPlayingEdit) {
        btnNowPlayingEdit.addEventListener("click", () => {
            const db = getKurikulumDB();
            const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
            const firstBab = cls?.chapters?.[0];
            if (firstBab) openAdminKurikulumPartModal(firstBab.id);
            else openAdminKurikulumBabModal();
        });
    }

    const btnNowPlayingDelete = document.getElementById("btnNowPlayingDelete");
    if (btnNowPlayingDelete) {
        btnNowPlayingDelete.addEventListener("click", () => {
            if (confirm("Hapus materi yang sedang aktif di panel?")) {
                showAdminToast("Materi berhasil dihapus dari panel pemutar.", "success");
            }
        });
    }

    // Scrubber slider click handling
    const nowPlayingScrubber = document.getElementById("nowPlayingScrubber");
    if (nowPlayingScrubber) {
        nowPlayingScrubber.addEventListener("click", (e) => {
            const rect = nowPlayingScrubber.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const pct = Math.max(0, Math.min(100, Math.round((clickX / rect.width) * 100)));
            const fill = document.getElementById("nowPlayingScrubberFill");
            if (fill) fill.style.width = pct + "%";
            const elapsed = document.getElementById("nowPlayingTimeElapsed");
            if (elapsed) {
                const totalSeconds = 77; // 1:17
                const currSeconds = Math.round((pct / 100) * totalSeconds);
                const m = Math.floor(currSeconds / 60);
                const s = currSeconds % 60;
                elapsed.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
            }
        });
    }

    // Quick detail buttons
    const btnOpenAddBabModalTop = document.getElementById("btnOpenAddBabModalTop");
    if (btnOpenAddBabModalTop) btnOpenAddBabModalTop.addEventListener("click", () => openAdminKurikulumBabModal());

    const btnOpenAddPartQuick = document.getElementById("btnOpenAddPartQuick");
    if (btnOpenAddPartQuick) {
        btnOpenAddPartQuick.addEventListener("click", () => {
            const db = getKurikulumDB();
            const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
            const firstBab = cls?.chapters?.[0];
            if (firstBab) openAdminKurikulumPartModal(firstBab.id);
            else openAdminKurikulumBabModal();
        });
    }

    const btnOpenEditKelasDetail = document.getElementById("btnOpenEditKelasDetail");
    if (btnOpenEditKelasDetail) btnOpenEditKelasDetail.addEventListener("click", () => openAdminUbahDetailKelasModal(currentActiveDetailClassId));

    const btnOpenDeleteKelasDetail = document.getElementById("btnOpenDeleteKelasDetail");
    if (btnOpenDeleteKelasDetail) btnOpenDeleteKelasDetail.addEventListener("click", () => openAdminKonfirmasiHapusKelasModal(currentActiveDetailClassId));

    // ================= CRUD LOGIC 1: CREATE & UPDATE KELAS DENGAN THUMBNAIL DUMMY & ACAK KODE =================

    // 8 Pilihan Thumbnail Dummy (Visual Abstrak, Corak Alam, Galaksi Luar Angkasa, Lanskap Pegunungan)
    const presetClassThumbnails = [
        {
            name: "Luar Angkasa & Nebula",
            url: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&q=80"
        },
        {
            name: "Pegunungan & Kabut Pagi",
            url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80"
        },
        {
            name: "Abstrak Gelombang Gradien",
            url: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&q=80"
        },
        {
            name: "Alam Rimba & Danau Zamrud",
            url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&q=80"
        },
        {
            name: "Bintang Galaksi Kosmik",
            url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80"
        },
        {
            name: "Puncak Salju & Langit Biru",
            url: "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=600&q=80"
        },
        {
            name: "Abstrak Garis Geometris Emas",
            url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80"
        },
        {
            name: "Pantai Senja & Cahaya Surya",
            url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80"
        }
    ];

    let currentThumbnailTarget = 'buat'; // 'buat' | 'edit'

    // ================= MENTOR MANUAL CRUD OPSI =================
    let availableMentors = [
        "ðŸ›¡ï¸ Admin Portal (Kelas Admin)",
        "Ir. H. Badra",
        "Dr. Siti Aminah",
        "Dr. Budi Santoso",
        "Hilal Institute"
    ];

    function renderMentorOptions(selectEl, selectedVal) {
        if (!selectEl) return;
        selectEl.innerHTML = "";
        availableMentors.forEach(m => {
            const opt = document.createElement("option");
            opt.value = m;
            opt.textContent = m.startsWith("ðŸ›¡ï¸") ? m : `ðŸ‘¤ ${m}`;
            if (m === selectedVal) opt.selected = true;
            selectEl.appendChild(opt);
        });
    }

    function promptTambahMentorManual(target = 'buat') {
        const newMentor = prompt("Masukkan nama mentor atau penanggung jawab kelas baru:");
        if (!newMentor || !newMentor.trim()) return;
        const trimmed = newMentor.trim();
        if (!availableMentors.includes(trimmed)) {
            availableMentors.push(trimmed);
        }
        const selectBuat = document.getElementById("selectBuatMentor");
        const selectEdit = document.getElementById("selectEditKelasMentor");
        renderMentorOptions(selectBuat, target === 'buat' ? trimmed : selectBuat?.value);
        renderMentorOptions(selectEdit, target === 'edit' ? trimmed : selectEdit?.value);
        showAdminToast(`Mentor "${trimmed}" berhasil ditambahkan ke daftar!`, "success");
    }
    window.promptTambahMentorManual = promptTambahMentorManual;

    // Kunci Scroll Body Saat Modal Terbuka
    function checkModalBackdrops() {
        const openModal = document.querySelector(".admin-modal-backdrop[style*='display: flex'], .admin-modal-backdrop[style*='display: block']");
        if (openModal) {
            document.body.classList.add("modal-open-locked");
        } else {
            document.body.classList.remove("modal-open-locked");
        }
    }
    const modalObserver = new MutationObserver(() => checkModalBackdrops());
    document.querySelectorAll(".admin-modal-backdrop").forEach(m => {
        modalObserver.observe(m, { attributes: true, attributeFilter: ['style', 'class'] });
    });

    // ================= CRUD KATEGORI KELAS MASTER =================
    let availableCategories = ["Politik & Hukum", "Sosial", "Kepemimpinan", "Ekonomi Publik"];
    let selectedBuatCategories = ["Politik & Hukum"];
    let selectedEditCategories = ["Politik & Hukum"];

    function renderCategoryChips(target = 'buat') {
        const container = document.getElementById(target === 'buat' ? "containerBuatKategoriTags" : "containerEditKategoriTags");
        if (!container) return;
        container.innerHTML = "";

        const selectedList = target === 'buat' ? selectedBuatCategories : selectedEditCategories;

        availableCategories.forEach(cat => {
            const isSelected = selectedList.includes(cat);
            const chip = document.createElement("span");
            chip.className = `category-tag-chip ${isSelected ? 'active' : ''}`;
            chip.innerHTML = `
                <span class="chip-text">${cat}</span>
                <span class="btn-remove-tag" title="Hapus kategori ${cat}" onclick="event.stopPropagation(); deleteCategoryMaster('${cat}', '${target}')">&times;</span>
            `;
            chip.onclick = () => {
                if (selectedList.includes(cat)) {
                    const idx = selectedList.indexOf(cat);
                    selectedList.splice(idx, 1);
                } else {
                    selectedList.push(cat);
                }
                renderCategoryChips(target);
            };
            container.appendChild(chip);
        });
    }

    function promptTambahKategoriBaru(target = 'buat') {
        const newCat = prompt("Masukkan nama kategori baru:");
        if (!newCat || !newCat.trim()) return;
        const trimmed = newCat.trim();
        if (!availableCategories.includes(trimmed)) {
            availableCategories.push(trimmed);
        }
        const selectedList = target === 'buat' ? selectedBuatCategories : selectedEditCategories;
        if (!selectedList.includes(trimmed)) {
            selectedList.push(trimmed);
        }
        renderCategoryChips(target);
        showAdminToast(`Kategori "${trimmed}" berhasil ditambahkan!`, "success");
    }
    window.promptTambahKategoriBaru = promptTambahKategoriBaru;

    function deleteCategoryMaster(categoryName, target = 'buat') {
        if (confirm(`Hapus kategori "${categoryName}" dari daftar pilihan?`)) {
            availableCategories = availableCategories.filter(c => c !== categoryName);
            selectedBuatCategories = selectedBuatCategories.filter(c => c !== categoryName);
            selectedEditCategories = selectedEditCategories.filter(c => c !== categoryName);
            renderCategoryChips('buat');
            renderCategoryChips('edit');
            showAdminToast(`Kategori "${categoryName}" telah dihapus!`, "info");
        }
    }
    window.deleteCategoryMaster = deleteCategoryMaster;

    // Fungsi Pembantu Generate Kode Acak
    function generateRandomClassCode(prefix = "KLS") {
        const rand = Math.floor(1000 + Math.random() * 9000);
        return `${prefix}-${rand}`;
    }

    // Toggle Chip Kategori
    function toggleCategoryChip(chipEl) {
        if (!chipEl) return;
        chipEl.classList.toggle("active");
    }
    window.toggleCategoryChip = toggleCategoryChip;

    // Render 8 Thumbnail Dummy di Modal Picker
    function renderPresetThumbnails() {
        const container = document.getElementById("gridPresetThumbnails");
        if (!container) return;
        container.innerHTML = "";

        presetClassThumbnails.forEach((item, index) => {
            const card = document.createElement("div");
            card.className = "preset-thumb-card";
            card.title = item.name;
            card.innerHTML = `
                <img src="${item.url}" alt="${item.name}">
                <div class="preset-thumb-label">${item.name}</div>
            `;
            card.onclick = () => selectPresetThumbnail(item.url);
            container.appendChild(card);
        });
    }

    function openThumbnailPickerModal(target = 'buat') {
        currentThumbnailTarget = target;
        renderPresetThumbnails();
        const modal = document.getElementById("modalThumbnailPicker");
        if (modal) {
            modal.style.display = "flex";
            modal.style.zIndex = "9999999";
        }
    }
    window.openThumbnailPickerModal = openThumbnailPickerModal;

    function closeThumbnailPickerModal() {
        const modal = document.getElementById("modalThumbnailPicker");
        if (modal) modal.style.display = "none";
    }
    window.closeThumbnailPickerModal = closeThumbnailPickerModal;

    function selectPresetThumbnail(url) {
        applyThumbnailToTarget(url);
        closeThumbnailPickerModal();
    }

    function applyCustomThumbnailUrl() {
        const input = document.getElementById("inputThumbnailCustomUrl");
        const url = (input?.value || "").trim();
        if (!url) {
            showAdminToast("Validasi Formulir", "Harap masukkan URL gambar yang valid!", "warning");
            return;
        }
        applyThumbnailToTarget(url);
        if (input) input.value = "";
        closeThumbnailPickerModal();
    }
    window.applyCustomThumbnailUrl = applyCustomThumbnailUrl;

    function handleThumbnailFileUpload(event) {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showAdminToast("Format Tidak Sesuai", "Harap pilih berkas gambar (JPG, PNG, WebP)!", "warning");
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target.result;
            applyThumbnailToTarget(dataUrl);
            closeThumbnailPickerModal();
            showAdminToast("Thumbnail Terpasang", "Gambar dari perangkat berhasil dipasang!", "success");
        };
        reader.readAsDataURL(file);
    }
    window.handleThumbnailFileUpload = handleThumbnailFileUpload;

    function applyThumbnailToTarget(url) {
        if (currentThumbnailTarget === 'edit') {
            const img = document.getElementById("imgEditKelasThumbnail");
            if (img) img.src = url;
        } else {
            const img = document.getElementById("imgBuatKelasThumbnail");
            if (img) img.src = url;
        }
    }

    // Modal Create Class: Open
    function openAdminBuatKelasModal() {
        const modal = document.getElementById("modalAdminBuatKelasBaru");
        if (!modal) return;

        const nameInput = document.getElementById("inputBuatNamaKelas");
        const codeInput = document.getElementById("inputBuatKodeKelas");
        const mentorSelect = document.getElementById("selectBuatMentor");
        const descInput = document.getElementById("inputBuatDesc");
        const babInput = document.getElementById("inputBuatJumlahBab");
        const materiInput = document.getElementById("inputBuatJumlahMateri");
        const thumbImg = document.getElementById("imgBuatKelasThumbnail");
        const statusSwitch = document.getElementById("switchBuatKelasPublished");
        const statusLabel = document.getElementById("labelBuatKelasStatusText");

        if (nameInput) nameInput.value = "";
        if (codeInput) codeInput.value = generateRandomClassCode("KLS");
        if (mentorSelect) mentorSelect.value = "Ir. H. Badra";
        if (descInput) descInput.value = "";
        if (babInput) babInput.value = "2 Bab";
        if (materiInput) materiInput.value = "2 Materi";
        if (thumbImg) thumbImg.src = presetClassThumbnails[0].url;

        selectedBuatCategories = ["Politik & Hukum"];
        renderCategoryChips('buat');

        if (statusSwitch) statusSwitch.checked = true;
        if (statusLabel) {
            statusLabel.textContent = "Published";
            statusLabel.style.color = "#10b981";
        }

        modal.style.display = "flex";
    }

    function closeAdminBuatKelasModal() {
        const modal = document.getElementById("modalAdminBuatKelasBaru");
        if (modal) modal.style.display = "none";
    }

    // Event Acak Kode untuk Buat Kelas
    const btnAcakKodeBuat = document.getElementById("btnAcakKodeBuat");
    if (btnAcakKodeBuat) {
        btnAcakKodeBuat.addEventListener("click", () => {
            const codeInput = document.getElementById("inputBuatKodeKelas");
            if (codeInput) codeInput.value = generateRandomClassCode("KLS");
        });
    }

    // Event Acak Kode untuk Edit Kelas
    const btnAcakKodeEdit = document.getElementById("btnAcakKodeEdit");
    if (btnAcakKodeEdit) {
        btnAcakKodeEdit.addEventListener("click", () => {
            const codeInput = document.getElementById("inputEditKelasKode");
            if (codeInput) codeInput.value = generateRandomClassCode("KLS");
        });
    }

    // Status toggle listener untuk Buat Kelas
    const switchBuatKelasPublished = document.getElementById("switchBuatKelasPublished");
    if (switchBuatKelasPublished) {
        switchBuatKelasPublished.addEventListener("change", (e) => {
            const statusLabel = document.getElementById("labelBuatKelasStatusText");
            if (statusLabel) {
                statusLabel.textContent = e.target.checked ? "Published" : "Draft";
                statusLabel.style.color = e.target.checked ? "#10b981" : "#f59e0b";
            }
        });
    }

    // Submit Buat Kelas Baru
    const btnSubmitBuatKelasBaru = document.getElementById("btnSubmitBuatKelasBaru");
    if (btnSubmitBuatKelasBaru) {
        btnSubmitBuatKelasBaru.addEventListener("click", () => {
            const nameInput = document.getElementById("inputBuatNamaKelas");
            const codeInput = document.getElementById("inputBuatKodeKelas");
            const mentorSelect = document.getElementById("selectBuatMentor");
            const descInput = document.getElementById("inputBuatDesc");
            const babInput = document.getElementById("inputBuatJumlahBab");
            const materiInput = document.getElementById("inputBuatJumlahMateri");
            const angkatanSelect = document.getElementById("selectBuatAngkatan");
            const statusSwitch = document.getElementById("switchBuatKelasPublished");
            const thumbImg = document.getElementById("imgBuatKelasThumbnail");

            const name = (nameInput?.value || "").trim();
            if (!name) {
                showAdminToast("Validasi Formulir", "Harap masukkan nama kelas!", "warning");
                return;
            }

            const code = (codeInput?.value || generateRandomClassCode("KLS")).trim();
            const mentor = mentorSelect?.value || "Ir. H. Badra";
            const desc = (descInput?.value || "").trim() || "Kurikulum pembelajaran komprehensif Hilal Hilmawan Institute.";
            const parsedBab = parseInt(babInput?.value || "2", 10) || 2;
            const parsedMateri = parseInt(materiInput?.value || "2", 10) || 2;
            const status = statusSwitch?.checked ? "Published" : "Draft";
            const angkatan = angkatanSelect?.value || "Angkatan 5";
            const thumbnail = thumbImg?.src || presetClassThumbnails[0].url;
            const categories = [...selectedBuatCategories];

            const db = getKurikulumDB();
            if (!db.classes) db.classes = [];

            const newClass = {
                id: "cls_" + Date.now(),
                name: name,
                desc: desc,
                mentor: mentor,
                mentorAvatar: "../logo_hilal_yellow.png",
                code: code,
                icon: "ðŸ›ï¸",
                angkatan: angkatan,
                thumbnail: thumbnail,
                categories: categories.length ? categories : ["Politik & Hukum"],
                category: categories[0] || "Politik & Hukum",
                chaptersCount: parsedBab,
                materialsCount: parsedMateri,
                studentsCount: 0,
                status: status,
                rating: "5.0",
                announcement: `Selamat datang di kelas ${name}!`,
                chapters: [
                    {
                        id: "bab_" + Date.now(),
                        title: "Materi 1 : Dasar Pembelajaran",
                        desc: "Pengantar materi dasar kelas.",
                        parts: [
                            { id: "p1", title: "Part 1 - Pengantar", type: "video", duration: "05:00", videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4" }
                        ]
                    }
                ]
            };

            db.classes.unshift(newClass);
            saveKurikulumDB(db);

            closeAdminBuatKelasModal();
            renderKurikulumAdminTable();
            refreshDashboardStats();
            showAdminToast("Kelas Baru Berhasil Dibuat!", "success");
        });
    }

    // ================= CRUD LOGIC 2: READ & UPDATE (UBAH DETAIL KELAS - SESUAI GAMBAR 2 & 3) =================
    function openAdminUbahDetailKelasModal(classId = null) {
        const modal = document.getElementById("modalAdminUbahDetailKelas");
        if (!modal) return;

        const targetId = classId || currentActiveDetailClassId;
        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === targetId);
        if (!cls) {
            showAdminToast("Kelas tidak ditemukan!", "warning");
            return;
        }

        const idInput = document.getElementById("inputEditKelasId");
        const headerTitle = document.getElementById("titleUbahDetailKelasHeader");
        const nameInput = document.getElementById("inputEditKelasNama");
        const mentorSelect = document.getElementById("selectEditKelasMentor");
        const descInput = document.getElementById("inputEditKelasDesc");
        const babInput = document.getElementById("inputEditKelasBab");
        const materiInput = document.getElementById("inputEditKelasMateri");
        const codeInput = document.getElementById("inputEditKelasKode");
        const statusSwitch = document.getElementById("switchEditKelasPublished");
        const statusLabel = document.getElementById("labelEditKelasStatusText");
        const angkatanSelect = document.getElementById("selectEditKelasAngkatan");
        const thumbImg = document.getElementById("imgEditKelasThumbnail");

        if (idInput) idInput.value = cls.id;
        if (headerTitle) headerTitle.textContent = `Ubah Detail Kelas - ${cls.name}`;
        if (nameInput) nameInput.value = cls.name;
        if (mentorSelect) mentorSelect.value = cls.mentor || "Ir. H. Badra";
        if (descInput) descInput.value = cls.desc || "";
        if (babInput) babInput.value = `${cls.chaptersCount || (cls.chapters || []).length} Bab`;
        if (materiInput) materiInput.value = `${cls.materialsCount || 15} Materi`;
        if (codeInput) codeInput.value = cls.code || "KLS-ADV-01";
        if (angkatanSelect) angkatanSelect.value = cls.angkatan || "Angkatan 5";
        if (thumbImg) thumbImg.src = cls.thumbnail || presetClassThumbnails[0].url;

        // Categories CRUD populate
        if (cls.categories && Array.isArray(cls.categories)) {
            selectedEditCategories = [...cls.categories];
            cls.categories.forEach(c => {
                if (!availableCategories.includes(c)) availableCategories.push(c);
            });
        } else if (cls.category) {
            selectedEditCategories = [cls.category];
        } else {
            selectedEditCategories = ["Politik & Hukum"];
        }
        renderCategoryChips('edit');

        const isPublished = (cls.status || "Published") === "Published";
        if (statusSwitch) statusSwitch.checked = isPublished;
        if (statusLabel) {
            statusLabel.textContent = isPublished ? "Published" : "Draft";
            statusLabel.style.color = isPublished ? "#10b981" : "#f59e0b";
        }

        modal.style.display = "flex";
    }

    function closeAdminUbahDetailKelasModal() {
        const modal = document.getElementById("modalAdminUbahDetailKelas");
        if (modal) modal.style.display = "none";
    }

    const switchEditKelasPublished = document.getElementById("switchEditKelasPublished");
    if (switchEditKelasPublished) {
        switchEditKelasPublished.addEventListener("change", (e) => {
            const statusLabel = document.getElementById("labelEditKelasStatusText");
            if (statusLabel) {
                statusLabel.textContent = e.target.checked ? "Published" : "Draft";
                statusLabel.style.color = e.target.checked ? "#10b981" : "#f59e0b";
            }
        });
    }

    function promptUbahThumbnailKelas() {
        openThumbnailPickerModal('edit');
    }
    window.promptUbahThumbnailKelas = promptUbahThumbnailKelas;

    const btnSubmitUbahDetailKelas = document.getElementById("btnSubmitUbahDetailKelas");
    if (btnSubmitUbahDetailKelas) {
        btnSubmitUbahDetailKelas.addEventListener("click", () => {
            const idInput = document.getElementById("inputEditKelasId");
            const nameInput = document.getElementById("inputEditKelasNama");
            const mentorSelect = document.getElementById("selectEditKelasMentor");
            const descInput = document.getElementById("inputEditKelasDesc");
            const babInput = document.getElementById("inputEditKelasBab");
            const materiInput = document.getElementById("inputEditKelasMateri");
            const codeInput = document.getElementById("inputEditKelasKode");
            const angkatanSelect = document.getElementById("selectEditKelasAngkatan");
            const statusSwitch = document.getElementById("switchEditKelasPublished");
            const thumbImg = document.getElementById("imgEditKelasThumbnail");

            const classId = idInput?.value;
            const name = (nameInput?.value || "").trim();
            if (!name) {
                showAdminToast("Validasi Formulir", "Harap masukkan nama kelas!", "warning");
                return;
            }

            const db = getKurikulumDB();
            const idx = (db.classes || []).findIndex(c => c.id === classId);
            if (idx !== -1) {
                db.classes[idx].name = name;
                db.classes[idx].mentor = mentorSelect?.value || db.classes[idx].mentor;
                db.classes[idx].desc = descInput?.value || db.classes[idx].desc;
                db.classes[idx].status = statusSwitch?.checked ? "Published" : "Draft";
                if (codeInput?.value) db.classes[idx].code = codeInput.value.trim();
                if (angkatanSelect?.value) db.classes[idx].angkatan = angkatanSelect.value;
                if (thumbImg?.src) db.classes[idx].thumbnail = thumbImg.src;

                const categories = [...selectedEditCategories];
                db.classes[idx].categories = categories.length ? categories : ["Politik & Hukum"];
                db.classes[idx].category = categories[0] || "Politik & Hukum";

                if (babInput?.value) {
                    const parsedB = parseInt(babInput.value, 10);
                    if (!isNaN(parsedB)) db.classes[idx].chaptersCount = parsedB;
                }
                if (materiInput?.value) {
                    const parsedM = parseInt(materiInput.value, 10);
                    if (!isNaN(parsedM)) db.classes[idx].materialsCount = parsedM;
                }

                saveKurikulumDB(db);
                closeAdminUbahDetailKelasModal();
                renderKurikulumAdminTable();
                refreshDashboardStats();

                if (currentActiveDetailClassId === classId) {
                    openKurikulumDetailClass(classId);
                }

                showAdminToast("Data Berhasil Diperbarui!", "success");
            }
        });
    }

    const btnEditKelasModalHapus = document.getElementById("btnEditKelasModalHapus");
    if (btnEditKelasModalHapus) {
        btnEditKelasModalHapus.addEventListener("click", () => {
            const idInput = document.getElementById("inputEditKelasId");
            const classId = idInput?.value;
            closeAdminUbahDetailKelasModal();
            openAdminKonfirmasiHapusKelasModal(classId);
        });
    }

    // ================= CRUD LOGIC 3: DELETE CONFIRMATION (SESUAI GAMBAR 3 LEFT) =================
    let targetClassIdToDelete = null;

    function openAdminKonfirmasiHapusKelasModal(classId = null, className = null) {
        const modal = document.getElementById("modalAdminKonfirmasiHapusKelas");
        if (!modal) return;

        const targetId = classId || currentActiveDetailClassId;
        targetClassIdToDelete = targetId;

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === targetId);
        const name = className || cls?.name || "Kelas ini";

        const promptEl = document.getElementById("delClassNamePrompt");
        if (promptEl) promptEl.textContent = name;

        modal.style.display = "flex";
    }

    function closeAdminKonfirmasiHapusKelasModal() {
        const modal = document.getElementById("modalAdminKonfirmasiHapusKelas");
        if (modal) modal.style.display = "none";
        targetClassIdToDelete = null;
    }

    const btnConfirmDeleteKelas = document.getElementById("btnConfirmDeleteKelas");
    if (btnConfirmDeleteKelas) {
        btnConfirmDeleteKelas.addEventListener("click", () => {
            if (!targetClassIdToDelete) return;

            const db = getKurikulumDB();
            const cls = (db.classes || []).find(c => c.id === targetClassIdToDelete);
            const className = cls?.name || "Kelas";

            db.classes = (db.classes || []).filter(c => c.id !== targetClassIdToDelete);
            saveKurikulumDB(db);

            closeAdminKonfirmasiHapusKelasModal();
            showAdminToast(`Kelas "${className}" Berhasil Dihapus!`, "success");
            renderKurikulumAdminTable();
            refreshDashboardStats();

            if (currentActiveDetailClassId === targetClassIdToDelete) {
                backToKurikulumList();
            }
        });
    }

    // Expose alias function
    window.openAdminKurikulumClassModal = openAdminBuatKelasModal;
    window.openAdminBuatKelasModal = openAdminBuatKelasModal;
    window.closeAdminBuatKelasModal = closeAdminBuatKelasModal;
    window.openAdminUbahDetailKelasModal = openAdminUbahDetailKelasModal;
    window.closeAdminUbahDetailKelasModal = closeAdminUbahDetailKelasModal;
    window.openAdminKonfirmasiHapusKelasModal = openAdminKonfirmasiHapusKelasModal;
    window.closeAdminKonfirmasiHapusKelasModal = closeAdminKonfirmasiHapusKelasModal;
    window.openModalDetailLog = openModalDetailLog;
    window.closeModalDetailLog = closeModalDetailLog;
    window.openModalKirimPengingat = openModalKirimPengingat;
    window.closeModalKirimPengingat = closeModalKirimPengingat;

    // ================= CRUD LOGIC: BAB SILABUS =================
    function openAdminKurikulumBabModal(babId = null) {
        if (!modalAdminTambahBab || !currentActiveDetailClassId) return;
        const modalTitle = document.getElementById("modalKurikulumBabTitle");
        const idInput = document.getElementById("inputKurikulumBabId");
        const titleInput = document.getElementById("inputKurikulumBabTitle");
        const descInput = document.getElementById("inputKurikulumBabDesc");

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        if (!cls) return;

        if (babId) {
            const targetBab = (cls.chapters || []).find(b => b.id === babId);
            if (targetBab) {
                if (modalTitle) modalTitle.textContent = "âœï¸ Edit Bab Silabus";
                if (idInput) idInput.value = targetBab.id;
                if (titleInput) titleInput.value = targetBab.title;
                if (descInput) descInput.value = targetBab.desc || "";
            }
        } else {
            const nextBabNum = (cls.chapters || []).length + 1;
            if (modalTitle) modalTitle.textContent = "ðŸ“– Tambah Bab Silabus Baru";
            if (idInput) idInput.value = "";
            if (titleInput) titleInput.value = `Bab ${nextBabNum}: `;
            if (descInput) descInput.value = "";
        }

        modalAdminTambahBab.style.display = "flex";
    }

    function closeAdminKurikulumBabModal() {
        if (modalAdminTambahBab) modalAdminTambahBab.style.display = "none";
    }

    function submitKurikulumBab() {
        if (!currentActiveDetailClassId) return;
        const idInput = document.getElementById("inputKurikulumBabId");
        const titleInput = document.getElementById("inputKurikulumBabTitle");
        const descInput = document.getElementById("inputKurikulumBabDesc");

        const title = (titleInput?.value || "").trim();
        if (!title) {
            showAdminToast("Validasi Formulir", "Harap masukkan judul bab!", "warning");
            return;
        }

        const desc = (descInput?.value || "").trim();
        const babId = idInput?.value || "";

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        if (!cls) return;

        if (!cls.chapters) cls.chapters = [];

        if (babId) {
            const bIdx = cls.chapters.findIndex(b => b.id === babId);
            if (bIdx !== -1) {
                cls.chapters[bIdx].title = title;
                cls.chapters[bIdx].desc = desc;
                showAdminToast("Bab berhasil diperbarui!", "success");
            }
        } else {
            cls.chapters.push({
                id: "bab_" + Date.now(),
                title: title,
                desc: desc,
                parts: []
            });
            showAdminToast("Bab baru berhasil ditambahkan!", "success");
        }

        saveKurikulumDB(db);
        closeAdminKurikulumBabModal();
        renderCurriculumBabs(cls);
        refreshDashboardStats();
    }

    function deleteKurikulumBab(babId, babTitle) {
        if (!confirm(`Hapus bab "${babTitle}" beserta seluruh part pembelajarannya?`)) return;

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        if (!cls) return;

        cls.chapters = (cls.chapters || []).filter(b => b.id !== babId);
        saveKurikulumDB(db);

        showAdminToast(`Bab "${babTitle}" berhasil dihapus!`, "success");
        renderCurriculumBabs(cls);
        refreshDashboardStats();
    }

    // ================= CRUD LOGIC: PART PEMBELAJARAN (SESUAI GAMBAR 3) =================
    window.goToWizardStep = function (step) {
        const step1 = document.getElementById("stepTambahPart1");
        const step2 = document.getElementById("stepTambahPart2");
        const dot1 = document.getElementById("stepDot1");
        const dot2 = document.getElementById("stepDot2");
        const titleEl = document.getElementById("titleModalTambahPartWizard");
        const subEl = document.getElementById("subModalTambahPartWizard");
        const titleInput = document.getElementById("inputKurikulumPartTitle");
        const descInput = document.getElementById("inputKurikulumPartDesc");
        const previewVideo = document.getElementById("previewPartModalVideo");

        if (step === 2) {
            const titleVal = (titleInput?.value || "").trim();
            if (!titleVal) {
                showAdminToast("Harap masukkan Judul Video terlebih dahulu!", "warning");
                if (titleInput) titleInput.focus();
                return;
            }

            // Populate Summary Data
            const selectBab = document.getElementById("selectPartTargetBab");
            const babText = selectBab?.selectedOptions?.[0]?.textContent || "Bab 1";
            const partLabel = document.getElementById("inputPartNumberLabel")?.value || "Part 1";
            const descVal = (descInput?.value || "").trim() || "Tidak ada deskripsi tambahan.";

            const sumBab = document.getElementById("summaryBabName");
            const sumPart = document.getElementById("summaryPartNumber");
            const sumTitle = document.getElementById("summaryVideoTitle");
            const sumDesc = document.getElementById("summaryVideoDesc");
            const sumQuiz = document.getElementById("summaryLinkedQuizBadge");

            if (sumBab) sumBab.textContent = babText;
            if (sumPart) sumPart.textContent = partLabel;
            if (sumTitle) sumTitle.textContent = titleVal;
            if (sumDesc) sumDesc.textContent = descVal;

            const selectQuiz = document.getElementById("selectPartLinkedQuiz");
            const quizOpt = selectQuiz?.selectedOptions?.[0];
            if (quizOpt && quizOpt.value && sumQuiz) {
                const qText = quizOpt.getAttribute("data-title") || quizOpt.textContent;
                sumQuiz.innerHTML = `
                    <div style="display:flex; align-items:center; justify-content:space-between; background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:10px 12px; margin-top:4px;">
                        <div>
                            <div style="font-weight:800; color:var(--text-main); font-size:12px;">${escapeHtml(qText)}</div>
                            <div style="font-size:10px; color:var(--primary); font-weight:700;">â— Terhubung dengan Video</div>
                        </div>
                        <span style="background:rgba(16,185,129,0.12); color:#10b981; font-size:10px; font-weight:800; padding:3px 8px; border-radius:6px;">1 Soal Aktif</span>
                    </div>
                `;
            } else if (sumQuiz) {
                sumQuiz.innerHTML = `<span style="color:var(--text-muted); font-size:11.5px; font-style:italic;">Tanpa evaluasi soal tambahan (Hanya Video).</span>`;
            }

            // Update Overlay on 9:16 Preview
            const ovTitle = document.getElementById("previewOverlayTitle");
            const ovDesc = document.getElementById("previewOverlayDesc");
            if (ovTitle) ovTitle.textContent = titleVal;
            if (ovDesc) ovDesc.textContent = descVal;

            // Video Source check
            const tabUpload = document.getElementById("tabPartSourceUpload");
            const isUploadTab = tabUpload && tabUpload.style.background !== "transparent";
            let videoUrl = "";
            if (isUploadTab) {
                videoUrl = document.getElementById("inputKurikulumPartVideoUrl")?.value || "";
            } else {
                const selectLib = document.getElementById("selectPartLibraryVideo");
                videoUrl = selectLib?.value || "";
            }
            if (!videoUrl) {
                videoUrl = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
            }
            if (previewVideo) {
                if (previewVideo.src !== videoUrl) {
                    previewVideo.src = videoUrl;
                    previewVideo.currentTime = 0;
                    previewVideo.load();
                }
            }

            if (step1) step1.style.display = "none";
            if (step2) step2.style.display = "block";
            if (dot1) dot1.style.background = "var(--border-color)";
            if (dot2) dot2.style.background = "#2563eb";
            if (titleEl) titleEl.textContent = "Langkah 2: Pratinjau Video & Evaluasi Sebelum Publish";
            if (subEl) subEl.textContent = "Periksa kembali visual video, caption, serta tautan evaluasi latihan sebelum mempublikasikannya.";
        } else {
            if (step1) step1.style.display = "block";
            if (step2) step2.style.display = "none";
            if (dot1) dot1.style.background = "#2563eb";
            if (dot2) dot2.style.background = "var(--border-color)";
            if (titleEl) titleEl.textContent = "Langkah 1: Buat Bab & Materi Video Baru";
            if (subEl) subEl.textContent = "Tambahkan materi video baru serta tautkan latihan soal evaluasi checkpoint.";
            if (previewVideo) previewVideo.pause();
        }
    };

    window.toggleTipeEvaluasiChip = function (el, type) {
        if (!el) return;
        document.querySelectorAll("#containerTipeEvaluasiChips .category-tag-chip").forEach(c => c.classList.remove("active"));
        el.classList.add("active");

        const selectQuiz = document.getElementById("selectPartLinkedQuiz");
        if (selectQuiz) {
            let found = false;
            for (let opt of selectQuiz.options) {
                if (opt.textContent.toLowerCase().includes(type.toLowerCase())) {
                    opt.selected = true;
                    found = true;
                    onSelectedQuizChange(selectQuiz);
                    break;
                }
            }
            if (!found) {
                showAdminToast(`Tipe evaluasi "${type}" dipilih. Silakan pilih kuis yang sesuai di bawah.`, "info");
            }
        }
    };

    function openAdminKurikulumPartModal(babId) {
        if (!modalAdminTambahPart || !currentActiveDetailClassId) return;
        const targetBabInput = document.getElementById("inputTargetBabId");
        const titleInput = document.getElementById("inputKurikulumPartTitle");
        const descInput = document.getElementById("inputKurikulumPartDesc");
        const videoUrlInput = document.getElementById("inputKurikulumPartVideoUrl");
        const previewVideo = document.getElementById("previewPartModalVideo");
        const durationText = document.getElementById("previewPartDurationText");

        if (targetBabInput) targetBabInput.value = babId;
        if (descInput) descInput.value = "";

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        const targetBab = cls?.chapters?.find(b => b.id === babId);
        const nextPartIndex = (targetBab?.parts || []).filter(p => p.type === "video").length + 1;

        // Populate dropdown Pilih Bab / Playlist
        const selectBab = document.getElementById("selectPartTargetBab");
        if (selectBab && cls?.chapters) {
            selectBab.innerHTML = "";
            cls.chapters.forEach((ch, idx) => {
                const opt = document.createElement("option");
                opt.value = ch.id;
                opt.textContent = `BAB ${idx + 1}: ${ch.title.replace(/^Bab\s*\d+\s*:\s*/i, "")}`;
                if (ch.id === babId) opt.selected = true;
                selectBab.appendChild(opt);
            });
            selectBab.onchange = function () {
                const newBabId = this.value;
                if (targetBabInput) targetBabInput.value = newBabId;
                const chosenBab = cls.chapters.find(b => b.id === newBabId);
                const nextIdx = (chosenBab?.parts || []).filter(p => p.type === "video").length + 1;
                const partNumLabel = document.getElementById("inputPartNumberLabel");
                if (partNumLabel) partNumLabel.value = `Part ${nextIdx}`;
            };
        }

        const partNumLabel = document.getElementById("inputPartNumberLabel");
        if (partNumLabel) partNumLabel.value = `Part ${nextPartIndex}`;

        // Populate dropdown Video dari Library (Cloudinary/DB)
        const selectLib = document.getElementById("selectPartLibraryVideo");
        const videos = getVideosDB();
        if (selectLib) {
            selectLib.innerHTML = `<option value="">-- Pilih Video dari Library Cloudinary --</option>`;
            videos.forEach((v, idx) => {
                const opt = document.createElement("option");
                opt.value = v.videoUrl || "";
                opt.textContent = `${v.title || 'Video Microlearning'} (${v.duration || '1:17'}) - ${v.category || 'Reels'}`;
                opt.setAttribute("data-title", v.title || `Part ${nextPartIndex}`);
                opt.setAttribute("data-duration", v.duration || "1:17");
                opt.setAttribute("data-desc", v.description || "");
                if (idx === 0) opt.selected = true;
                selectLib.appendChild(opt);
            });
        }

        // Set default title & preview
        const firstVideo = videos[0];
        if (titleInput) {
            titleInput.value = firstVideo?.title || `Part ${nextPartIndex}`;
        }
        if (videoUrlInput) {
            videoUrlInput.value = firstVideo?.videoUrl || "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
        }

        const bigPlayBtn = document.getElementById("btnPreviewPartBigPlay");
        const currentTimeEl = document.getElementById("previewPartCurrentTime");
        if (bigPlayBtn) bigPlayBtn.style.display = "flex";
        if (currentTimeEl) currentTimeEl.textContent = "0:00";

        if (previewVideo) {
            previewVideo.pause();
            if (firstVideo?.videoUrl) {
                previewVideo.src = firstVideo.videoUrl;
                previewVideo.currentTime = 0;
                previewVideo.load();
            }

            // Bind video events once
            if (!previewVideo._hasPartVideoListeners) {
                previewVideo.addEventListener("play", () => {
                    const btn = document.getElementById("btnPreviewPartBigPlay");
                    if (btn) btn.style.display = "none";
                });
                previewVideo.addEventListener("pause", () => {
                    const btn = document.getElementById("btnPreviewPartBigPlay");
                    if (btn) btn.style.display = "flex";
                });
                previewVideo.addEventListener("timeupdate", () => {
                    const timeEl = document.getElementById("previewPartCurrentTime");
                    if (timeEl && previewVideo.duration) {
                        const curM = Math.floor(previewVideo.currentTime / 60);
                        const curS = Math.floor(previewVideo.currentTime % 60);
                        timeEl.textContent = `${curM}:${String(curS).padStart(2, '0')}`;
                    }
                });
                previewVideo.addEventListener("loadedmetadata", () => {
                    const durText = document.getElementById("previewPartDurationText");
                    if (durText && previewVideo.duration) {
                        const durM = Math.floor(previewVideo.duration / 60);
                        const durS = Math.floor(previewVideo.duration % 60);
                        durText.textContent = `â± ${durM}:${String(durS).padStart(2, '0')}`;
                    }
                });
                previewVideo._hasPartVideoListeners = true;
            }
        }
        if (durationText) {
            durationText.textContent = `â± ${firstVideo?.duration || '1:17'}`;
        }

        // Populate Tautkan Kuis / Bank Soal (Sesuai Permintaan User: "Mau tambah soal dari Bank Soal?")
        const selectQuiz = document.getElementById("selectPartLinkedQuiz");
        if (selectQuiz) {
            selectQuiz.innerHTML = `<option value="">-- Tanpa Kuis Tambahan (Hanya Video) --</option>`;

            const pemahamanList = getPemahamanDB();
            if (pemahamanList.length > 0) {
                const grpPemahaman = document.createElement("optgroup");
                grpPemahaman.label = "ðŸ“ Butir Soal dari Bank Soal & Evaluasi";
                pemahamanList.forEach(pm => {
                    const opt = document.createElement("option");
                    opt.value = pm.id;
                    let ico = "ðŸ“";
                    if (pm.type === "Checkpoint") ico = "ðŸ“";
                    else if (pm.type === "Flash Card") ico = "ðŸŽ´";
                    else if (pm.type === "Tugas") ico = "ðŸ“‹";
                    opt.textContent = `${ico} [${pm.type}] ${pm.title}`;
                    opt.setAttribute("data-title", pm.title);
                    grpPemahaman.appendChild(opt);
                });
                selectQuiz.appendChild(grpPemahaman);
            }
        }

        // Reset tab sumber ke Library
        switchPartVideoSource("library");

        // Pulihkan draft jika ada
        restoreVideoPartDraft(babId);

        // Reset wizard ke Langkah 1
        goToWizardStep(1);

        modalAdminTambahPart.style.display = "flex";
    }

    // Auto-Save Draft Video Part
    const VIDEO_DRAFT_KEY = "hhi_admin_video_part_draft";

    function autoSaveVideoPartDraft() {
        const babId = document.getElementById("inputTargetBabId")?.value;
        if (!babId) return;

        const title = document.getElementById("inputKurikulumPartTitle")?.value || "";
        const desc = document.getElementById("inputKurikulumPartDesc")?.value || "";
        const videoUrl = document.getElementById("inputKurikulumPartVideoUrl")?.value || "";
        const quizId = document.getElementById("selectPartLinkedQuiz")?.value || "";

        const draftData = {
            classId: currentActiveDetailClassId,
            babId: babId,
            title: title,
            desc: desc,
            videoUrl: videoUrl,
            quizId: quizId,
            savedAt: Date.now()
        };

        localStorage.setItem(VIDEO_DRAFT_KEY, JSON.stringify(draftData));
        const ind = document.getElementById("draftSavedIndicator");
        if (ind) {
            ind.style.display = "inline";
            clearTimeout(window._draftTimer);
            window._draftTimer = setTimeout(() => { ind.style.display = "none"; }, 2500);
        }
    }

    function restoreVideoPartDraft(babId) {
        try {
            const raw = localStorage.getItem(VIDEO_DRAFT_KEY);
            if (!raw) return;
            const draft = JSON.parse(raw);
            if (draft.classId === currentActiveDetailClassId && draft.babId === babId) {
                const titleInput = document.getElementById("inputKurikulumPartTitle");
                const descInput = document.getElementById("inputKurikulumPartDesc");
                const videoUrlInput = document.getElementById("inputKurikulumPartVideoUrl");
                const selectQuiz = document.getElementById("selectPartLinkedQuiz");

                if (draft.title && titleInput) titleInput.value = draft.title;
                if (draft.desc && descInput) descInput.value = draft.desc;
                if (draft.videoUrl && videoUrlInput) videoUrlInput.value = draft.videoUrl;
                if (draft.quizId && selectQuiz) {
                    selectQuiz.value = draft.quizId;
                    onSelectedQuizChange(selectQuiz);
                }
            }
        } catch (e) { }
    }

    function clearVideoPartDraft() {
        localStorage.removeItem(VIDEO_DRAFT_KEY);
    }

    // Event listener input untuk auto draft
    ["inputKurikulumPartTitle", "inputKurikulumPartDesc"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("input", autoSaveVideoPartDraft);
    });

    // Handler Pilihan Kuis / Bank Soal
    window.onSelectedQuizChange = function (selectEl) {
        const previewBox = document.getElementById("containerSelectedQuizPreview");
        const badgeType = document.getElementById("badgeSelectedQuizType");
        const textTitle = document.getElementById("textSelectedQuizTitle");

        if (!selectEl || !selectEl.value) {
            if (previewBox) previewBox.style.display = "none";
            autoSaveVideoPartDraft();
            return;
        }

        const opt = selectEl.selectedOptions?.[0];
        const title = opt?.getAttribute("data-title") || opt?.textContent || "Kuis Terpilih";
        const isPg = title.toLowerCase().includes("pg") || opt?.textContent.includes("[Pilihan Ganda]");

        if (badgeType) badgeType.textContent = isPg ? "PILIHAN GANDA" : "CHECKPOINT EVALUASI";
        if (textTitle) textTitle.textContent = title.replace(/^ðŸ“\s*\[[^\]]+\]\s*/, "");
        if (previewBox) previewBox.style.display = "block";

        autoSaveVideoPartDraft();
    };

    window.removeSelectedQuizFromVideo = function () {
        const selectQuiz = document.getElementById("selectPartLinkedQuiz");
        if (selectQuiz) selectQuiz.value = "";
        const previewBox = document.getElementById("containerSelectedQuizPreview");
        if (previewBox) previewBox.style.display = "none";
        autoSaveVideoPartDraft();
    };

    window.promptTambahSoalCepat = function () {
        const questionText = prompt("Tuliskan pertanyaan kuis cepat untuk video ini:");
        if (!questionText || !questionText.trim()) return;

        const newId = "pm_quick_" + Date.now();
        const newPm = {
            id: newId,
            title: questionText.trim(),
            type: "Pilihan Ganda",
            desc: questionText.trim(),
            difficulty: "Sedang",
            options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
            correctIndex: 0,
            linkedClassName: "Kuis Cepat Materi",
            createdAt: new Date().toISOString()
        };
        const curDB = getPemahamanDB();
        curDB.unshift(newPm);
        savePemahamanDB(curDB);
        renderPemahamanCards();

        // Tambah ke select & pilih
        const selectQuiz = document.getElementById("selectPartLinkedQuiz");
        if (selectQuiz) {
            const opt = document.createElement("option");
            opt.value = newId;
            opt.textContent = `ðŸ“ [Pilihan Ganda] ${newPm.title}`;
            opt.setAttribute("data-title", newPm.title);
            selectQuiz.insertBefore(opt, selectQuiz.children[1] || null);
            selectQuiz.value = newId;
            onSelectedQuizChange(selectQuiz);
        }
        showAdminToast("Soal baru berhasil dibuat dan ditautkan!", "success");
    };

    function closeAdminKurikulumPartModal() {
        // Simpan draft sebelum ditutup
        autoSaveVideoPartDraft();
        if (typeof goToWizardStep === "function") goToWizardStep(1);
        if (!modalAdminTambahPart) return;
        const previewVideo = document.getElementById("previewPartModalVideo");
        if (previewVideo) {
            previewVideo.pause();
            previewVideo.src = "";
        }
        const bigPlayBtn = document.getElementById("btnPreviewPartBigPlay");
        if (bigPlayBtn) bigPlayBtn.style.display = "flex";
        modalAdminTambahPart.style.display = "none";
    }

    // Toggle Play/Pause pada Pratinjau Video 9:16
    window.togglePlayPartModalVideo = function () {
        const previewVideo = document.getElementById("previewPartModalVideo");
        const bigPlayBtn = document.getElementById("btnPreviewPartBigPlay");
        if (!previewVideo) return;

        if (previewVideo.paused) {
            previewVideo.play().then(() => {
                if (bigPlayBtn) bigPlayBtn.style.display = "none";
            }).catch(err => {
                console.warn("Autoplay dicegah:", err);
            });
        } else {
            previewVideo.pause();
            if (bigPlayBtn) bigPlayBtn.style.display = "flex";
        }
    };

    // Toggle Mute/Unmute pada Pratinjau Video 9:16
    window.toggleMutePartModalVideo = function () {
        const previewVideo = document.getElementById("previewPartModalVideo");
        const muteBtn = document.getElementById("previewPartMuteBtn");
        if (!previewVideo) return;

        previewVideo.muted = !previewVideo.muted;
        if (muteBtn) {
            muteBtn.textContent = previewVideo.muted ? "ðŸ”‡" : "ðŸ”Š";
        }
    };

    // Handle Upload File Video Vertikal dari Komputer
    window.handlePartVideoFileUpload = function (input) {
        const file = input?.files?.[0];
        if (!file) return;

        const blobUrl = URL.createObjectURL(file);
        const previewVideo = document.getElementById("previewPartModalVideo");
        const videoUrlInput = document.getElementById("inputKurikulumPartVideoUrl");
        const titleInput = document.getElementById("inputKurikulumPartTitle");
        const bigPlayBtn = document.getElementById("btnPreviewPartBigPlay");

        if (videoUrlInput) videoUrlInput.value = blobUrl;
        if (previewVideo) {
            previewVideo.src = blobUrl;
            previewVideo.currentTime = 0;
            previewVideo.load();
            if (bigPlayBtn) bigPlayBtn.style.display = "flex";
        }

        // Auto isi judul jika masih bawaan
        if (titleInput && (!titleInput.value || titleInput.value.startsWith("Part "))) {
            const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
            titleInput.value = cleanName;
        }

        showAdminToast(`File video vertikal "${file.name}" berhasil dimuat ke pratinjau!`, "success");
    };

    // Toggle tab sumber video library vs upload
    window.switchPartVideoSource = function (source) {
        const tabLib = document.getElementById("tabPartSourceLibrary");
        const tabUpload = document.getElementById("tabPartSourceUpload");
        const cLib = document.getElementById("containerPartSourceLibrary");
        const cUpload = document.getElementById("containerPartSourceUpload");

        if (source === "library") {
            if (tabLib) { tabLib.style.background = "#2563eb"; tabLib.style.color = "#ffffff"; }
            if (tabUpload) { tabUpload.style.background = "transparent"; tabUpload.style.color = "var(--text-muted)"; }
            if (cLib) cLib.style.display = "block";
            if (cUpload) cUpload.style.display = "none";
            onSelectLibraryVideoChange();
        } else {
            if (tabUpload) { tabUpload.style.background = "#2563eb"; tabUpload.style.color = "#ffffff"; }
            if (tabLib) { tabLib.style.background = "transparent"; tabLib.style.color = "var(--text-muted)"; }
            if (cLib) cLib.style.display = "none";
            if (cUpload) cUpload.style.display = "block";
        }
    };

    // Event on change dropdown library video
    window.onSelectLibraryVideoChange = function () {
        const selectLib = document.getElementById("selectPartLibraryVideo");
        const selectedOpt = selectLib?.selectedOptions?.[0];
        if (!selectedOpt) return;

        const videoUrl = selectedOpt.value || "";
        const title = selectedOpt.getAttribute("data-title") || "";
        const duration = selectedOpt.getAttribute("data-duration") || "1:17";
        const desc = selectedOpt.getAttribute("data-desc") || "";

        const titleInput = document.getElementById("inputKurikulumPartTitle");
        const descInput = document.getElementById("inputKurikulumPartDesc");
        const previewVideo = document.getElementById("previewPartModalVideo");
        const durationText = document.getElementById("previewPartDurationText");
        const bigPlayBtn = document.getElementById("btnPreviewPartBigPlay");

        if (titleInput && title) titleInput.value = title;
        if (descInput && desc) descInput.value = desc;
        if (durationText) durationText.textContent = `â± ${duration}`;
        if (bigPlayBtn) bigPlayBtn.style.display = "flex";
        if (previewVideo && videoUrl) {
            previewVideo.pause();
            previewVideo.src = videoUrl;
            previewVideo.currentTime = 0;
            previewVideo.load();
        }
    };

    // Event on input URL custom
    window.onCustomVideoUrlChange = function () {
        const urlInput = document.getElementById("inputKurikulumPartVideoUrl");
        const previewVideo = document.getElementById("previewPartModalVideo");
        const bigPlayBtn = document.getElementById("btnPreviewPartBigPlay");
        if (previewVideo && urlInput?.value) {
            previewVideo.pause();
            previewVideo.src = urlInput.value.trim();
            previewVideo.currentTime = 0;
            previewVideo.load();
            if (bigPlayBtn) bigPlayBtn.style.display = "flex";
        }
    };

    // Toggle perbesar / normal aspect preview 9:16 portrait
    window.toggleExpandPartPreview = function () {
        const vp = document.getElementById("previewPartViewport");
        if (!vp) return;
        if (vp.style.width === "160px" || !vp.style.width) {
            vp.style.width = "200px";
            vp.style.height = "355px";
        } else {
            vp.style.width = "160px";
            vp.style.height = "284px";
        }
    };

    // Tambah Kuis Cepat dari Modal Tambah Part
    window.quickAddQuizType = function (type) {
        openModalFormPemahaman({ type: type === "PG" ? "Pilihan Ganda" : type });
    };

    // Submit simpan part video & kuis checkpoint
    function submitKurikulumPart() {
        if (!currentActiveDetailClassId) return;
        const targetBabSelect = document.getElementById("selectPartTargetBab");
        const targetBabId = targetBabSelect?.value || document.getElementById("inputTargetBabId")?.value;
        const title = (document.getElementById("inputKurikulumPartTitle")?.value || "").trim();
        const desc = (document.getElementById("inputKurikulumPartDesc")?.value || "").trim();

        // Ambil URL video dari tab library atau tab upload
        const tabUpload = document.getElementById("tabPartSourceUpload");
        const isUploadTab = tabUpload && tabUpload.style.background !== "transparent";
        let videoUrl = "";
        let duration = "1:17";

        if (isUploadTab) {
            videoUrl = (document.getElementById("inputKurikulumPartVideoUrl")?.value || "").trim();
        } else {
            const selectLib = document.getElementById("selectPartLibraryVideo");
            const selectedOpt = selectLib?.selectedOptions?.[0];
            videoUrl = selectedOpt?.value || "";
            duration = selectedOpt?.getAttribute("data-duration") || "1:17";
        }

        if (!title) {
            showAdminToast("Validasi Formulir", "Harap masukkan nama / judul part video!", "warning");
            return;
        }

        if (!videoUrl) {
            videoUrl = "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4";
        }

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        if (!cls) return;

        const targetBab = (cls.chapters || []).find(b => b.id === targetBabId);
        if (!targetBab) return;

        if (!targetBab.parts) targetBab.parts = [];

        // 1. Tambahkan video part
        targetBab.parts.push({
            id: "part_vid_" + Date.now(),
            title: title,
            desc: desc,
            type: "video",
            duration: duration,
            videoUrl: videoUrl
        });

        // 2. Jika ada kuis checkpoint yang ditautkan, tambahkan checkpoint row evaluasi (Sesuai Gambar 2)
        const selectQuiz = document.getElementById("selectPartLinkedQuiz");
        const quizOpt = selectQuiz?.selectedOptions?.[0];
        if (quizOpt && quizOpt.value) {
            const quizTitle = quizOpt.getAttribute("data-title") || quizOpt.textContent;
            targetBab.parts.push({
                id: "part_quiz_" + Date.now(),
                title: "Evaluasi: " + quizTitle.replace(/^ðŸ“\s*\[[^\]]+\]\s*/, ""),
                type: "quiz",
                duration: "Uji Pemahaman",
                videoUrl: ""
            });
        }

        saveKurikulumDB(db);
        clearVideoPartDraft();
        closeAdminKurikulumPartModal();
        showAdminToast(`Video "${title}" berhasil ditambahkan!`, "success");

        // Update silabus meta & re-render bab
        const chapters = cls.chapters || [];
        const totalVideos = chapters.reduce((acc, b) => acc + (b.parts || []).filter(p => p.type === "video").length, 0);
        const silabusMetaEl = document.getElementById("detailClassSilabusMeta");
        if (silabusMetaEl) silabusMetaEl.textContent = `${chapters.length} Bab â€¢ ${totalVideos} Video`;

        const progressText = document.getElementById("detailClassProgressText");
        if (progressText) progressText.textContent = `0/${totalVideos} Video Selesai (0%)`;

        renderCurriculumBabs(cls);
    }

    function deleteKurikulumPart(babId, partIdx) {
        if (!confirm("Hapus materi ini dari bab?")) return;

        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        if (!cls) return;

        const targetBab = (cls.chapters || []).find(b => b.id === babId);
        if (targetBab && targetBab.parts) {
            targetBab.parts.splice(partIdx, 1);
            saveKurikulumDB(db);
            showAdminToast("Materi berhasil dihapus!", "success");

            const chapters = cls.chapters || [];
            const totalVideos = chapters.reduce((acc, b) => acc + (b.parts || []).filter(p => p.type === "video").length, 0);
            const silabusMetaEl = document.getElementById("detailClassSilabusMeta");
            if (silabusMetaEl) silabusMetaEl.textContent = `${chapters.length} Bab â€¢ ${totalVideos} Video`;

            const progressText = document.getElementById("detailClassProgressText");
            if (progressText) progressText.textContent = `0/${totalVideos} Video Selesai (0%)`;

            renderCurriculumBabs(cls);
        }
    }

    // Salin Kode Kelas (Sesuai Gambar 2 Atas)
    window.copyClassCode = function () {
        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
        const code = cls?.code || 'KLS-ADV-01';
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).then(() => {
                showAdminToast(`Kode kelas "${code}" berhasil disalin ke clipboard!`, "success");
            }).catch(() => {
                prompt("Salin kode kelas:", code);
            });
        } else {
            prompt("Salin kode kelas:", code);
        }
    };

    // ================= 8. SISTEM MICROLEARNING REELS VERTIKAL (FEED SCROLLING ENGINE) =================
    let simMateriList = [];
    let simCurrentIndex = 0;
    let simIsMuted = true;
    let simWheelDebounce = false;

    // Kompilasi data silabus kelas menjadi Course Payload Reels standar
    function compileActiveCoursePayload(classId) {
        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === classId) || (db.classes || [])[0] || {};

        const payload = {
            classId: cls.id || "cls_1",
            className: cls.name || cls.title || "Kelas Advokasi & Kebijakan Publik",
            classCode: cls.code || "KLS-ADV-01",
            startIndex: 0,
            materi: []
        };

        const chapters = cls.chapters || [];
        chapters.forEach((ch, chIdx) => {
            const parts = ch.parts || [];
            parts.forEach((p, pIdx) => {
                if (p.type === "video" || p.videoUrl) {
                    payload.materi.push({
                        id: p.id || `mat_${chIdx}_${pIdx}`,
                        chapterTitle: ch.title || `Bab ${chIdx + 1}`,
                        partTitle: p.title || `Video Part ${pIdx + 1}`,
                        title: `${ch.title || 'Bab ' + (chIdx + 1)}: ${p.title || 'Part ' + (pIdx + 1)}`,
                        videoTitle: p.title || 'Video Microlearning',
                        videoUrl: p.videoUrl || "https://res.cloudinary.com/f8yfccb6/video/upload/v1794139905/osaocjepqyfe5twed8zs.mp4",
                        competency: p.competency || `ðŸŽ¯ CPL-0${chIdx + 1}: Pemahaman Esensial OBE`,
                        desc: p.description || ch.description || "Materi pembelajaran microlearning berbasis pemahaman praktis dan evaluasi OBE.",
                        linkedQuiz: {
                            question: p.quizQuestion || `Evaluasi Pemahaman: ${p.title || ch.title}?`,
                            options: p.quizOptions || [
                                "Menyusun strategi advokasi berbasis data dan regulasi",
                                "Melakukan kampanye tanpa perencanaan kebijakan",
                                "Mengabaikan masukan aspirasi publik",
                                "Hanya mengandalkan dokumen tertutup"
                            ],
                            correctIndex: 0,
                            explanation: "Advokasi kebijakan yang efektif wajib bertumpu pada riset data, partisipasi konstituen, dan dasar hukum yang kredibel."
                        },
                        likes: Math.floor(Math.random() * 30) + 25,
                        comments: [
                            { author: "Ahmad Subari", text: "Penjelasannya sangat padat dan langsung ke poin penting!" },
                            { author: "Siti Aminah", text: "Suka sekali format video vertikalnya, mudah dipelajari lewat HP." }
                        ]
                    });
                }
            });
        });

        // Fallback jika kelas belum punya part video
        if (payload.materi.length === 0) {
            payload.materi = [
                {
                    id: "mat_default_1",
                    chapterTitle: "Bab 1: Logika Demonstrasi & Partisipasi Sipil",
                    partTitle: "Video Perdana Cloudinary",
                    title: "Bab 1: Video Perdana Cloudinary",
                    videoTitle: "Video Perdana Cloudinary",
                    videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/v1794139905/osaocjepqyfe5twed8zs.mp4",
                    competency: "ðŸŽ¯ CPL-01: Kebijakan Publik OBE",
                    desc: "Membangun fondasi pemahaman kebijakan publik secara strategis dan sistematis.",
                    linkedQuiz: {
                        question: "Apa tujuan utama dari advokasi kebijakan publik?",
                        options: [
                            "Mempengaruhi kebijakan publik agar berpihak pada kepentingan umum",
                            "Meniadakan aturan perundang-undangan",
                            "Menghapus peran lembaga legislatif",
                            "Membatasi hak berpendapat warga negara"
                        ],
                        correctIndex: 0,
                        explanation: "Advokasi publik bertujuan memperjuangkan perubahan kebijakan demi kesejahteraan masyarakat luas."
                    },
                    likes: 42,
                    comments: [
                        { author: "Ahmad Subari", text: "Struktur bab ini sangat sistematis!" },
                        { author: "Rian Pratama", text: "Mantap, durasinya pas 1 menit." }
                    ]
                },
                {
                    id: "mat_default_2",
                    chapterTitle: "Bab 2: Desain Komunikasi Aspirasi",
                    partTitle: "Desain UI Mobile Reels",
                    title: "Bab 2: Desain UI Mobile Reels",
                    videoTitle: "Desain UI Mobile Reels",
                    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
                    competency: "ðŸŽ¯ CPL-02: Komunikasi Publik & Media",
                    desc: "Penerapan teknik komunikasi visual dan penyampaian pesan aspirasi masyarakat di era digital.",
                    linkedQuiz: {
                        question: "Unsur apa yang paling krusial dalam konten microlearning?",
                        options: [
                            "Pesan inti yang padat dan visual yang memikat",
                            "Durasi yang sangat panjang tanpa kesimpulan",
                            "Bahasa yang terlalu rumit dan kaku",
                            "Tanpa adanya evaluasi pemahaman"
                        ],
                        correctIndex: 0,
                        explanation: "Microlearning mengutamakan ringkas, jelas, dan keterikatan tinggi melalui visual interaktif."
                    },
                    likes: 31,
                    comments: [
                        { author: "Dr. Budi Santoso", text: "Contoh implementasi lapangan sangat relevan." }
                    ]
                }
            ];
        }

        // Simpan ke storage untuk digunakan reels_kurikulum.html
        localStorage.setItem("hhi_active_reels_course", JSON.stringify(payload));
        return payload;
    }

    // Launch Reels Session (Fullscreen Tab Baru atau Simulator)
    window.startReelsLearningSession = function (openFullScreen = false) {
        const payload = compileActiveCoursePayload(currentActiveDetailClassId);
        if (openFullScreen) {
            window.open("../reels_kurikulum.html", "_blank");
        } else {
            openMicrolearningSimulator();
        }
    };

    // Buka Simulator Reels Built-In di Admin
    window.openMicrolearningSimulator = function () {
        const payload = compileActiveCoursePayload(currentActiveDetailClassId);
        simMateriList = payload.materi;
        simCurrentIndex = 0;
        simIsMuted = true;

        const modal = document.getElementById("modalMicrolearningSimulator");
        const classNameEl = document.getElementById("simHeaderClassName");
        if (classNameEl) classNameEl.textContent = payload.className;

        renderSimCurrentSlide();

        if (modal) {
            modal.style.display = "flex";
            if (typeof gsap !== "undefined") {
                gsap.fromTo(modal.querySelector(".simulator-phone-frame"), { opacity: 0, scale: 0.9, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "power2.out" });
            }
        }
    };
    window.closeMicrolearningSimulator = function () {
        const modal = document.getElementById("modalMicrolearningSimulator");
        const video = document.getElementById("simVideoPlayer");
        if (video) {
            video.pause();
            video.src = "";
        }
        if (modal) modal.style.display = "none";
        closeSimQuizCheckpoint();
        const pDrawer = document.getElementById("simPlaylistDrawer");
        const dDrawer = document.getElementById("simDiscussionDrawer");
        if (pDrawer) pDrawer.style.display = "none";
        if (dDrawer) dDrawer.style.display = "none";
    };

    // Render Slide Aktif di Simulator
    function renderSimCurrentSlide() {
        if (!simMateriList || simMateriList.length === 0) return;
        if (simCurrentIndex < 0) simCurrentIndex = 0;
        if (simCurrentIndex >= simMateriList.length) simCurrentIndex = simMateriList.length - 1;

        const cur = simMateriList[simCurrentIndex];
        const video = document.getElementById("simVideoPlayer");
        const progressBar = document.getElementById("simProgressBar");
        const babBadge = document.getElementById("simHeaderBabBadge");
        const partIndexText = document.getElementById("simPartIndexText");
        const partTag = document.getElementById("simPartCompetencyTag");
        const partTitle = document.getElementById("simPartTitle");
        const partDesc = document.getElementById("simPartDesc");
        const likeCount = document.getElementById("simLikeCount");
        const commentCount = document.getElementById("simCommentCount");

        // Update Text
        if (babBadge) babBadge.textContent = cur.chapterTitle || `Bab ${simCurrentIndex + 1}`;
        if (partIndexText) partIndexText.textContent = `Part ${simCurrentIndex + 1} / ${simMateriList.length}`;
        if (partTag) partTag.textContent = cur.competency || "ðŸŽ¯ Microlearning OBE";
        if (partTitle) partTitle.textContent = cur.videoTitle || cur.title;
        if (partDesc) partDesc.textContent = cur.desc || "";
        if (likeCount) likeCount.textContent = cur.likes || 42;
        if (commentCount) commentCount.textContent = (cur.comments || []).length;

        // Progress bar percentage
        if (progressBar) {
            const pct = Math.round(((simCurrentIndex + 1) / simMateriList.length) * 100);
            progressBar.style.width = `${pct}%`;
        }

        // Video playback
        if (video) {
            video.muted = simIsMuted;
            video.src = cur.videoUrl || "https://res.cloudinary.com/f8yfccb6/video/upload/v1794139905/osaocjepqyfe5twed8zs.mp4";
            video.currentTime = 0;
            video.play().catch(() => { });
        }

        // Tutup kuis & drawer saat ganti video
        closeSimQuizCheckpoint();
        renderSimPlaylistItems();
        renderSimDiscussionList();
    }

    // Navigasi Next & Prev
    window.simNextSlide = function () {
        if (simCurrentIndex < simMateriList.length - 1) {
            simCurrentIndex++;
            renderSimCurrentSlide();
        } else {
            showAdminToast("Materi Terakhir", "Anda telah mencapai video terakhir di kelas ini.", "info");
        }
    };

    window.simPrevSlide = function () {
        if (simCurrentIndex > 0) {
            simCurrentIndex--;
            renderSimCurrentSlide();
        }
    };

    // Wheel Scroll Snap Event
    window.handleSimWheel = function (event) {
        event.preventDefault();
        if (simWheelDebounce) return;
        simWheelDebounce = true;
        setTimeout(() => { simWheelDebounce = false; }, 400);

        if (event.deltaY > 20) {
            simNextSlide();
        } else if (event.deltaY < -20) {
            simPrevSlide();
        }
    };

    // Toggle Play/Pause
    window.toggleSimPlayPause = function () {
        const video = document.getElementById("simVideoPlayer");
        if (!video) return;
        if (video.paused) {
            video.play();
        } else {
            video.pause();
        }
    };

    // Toggle Sound
    window.toggleSimSound = function () {
        const video = document.getElementById("simVideoPlayer");
        const icon = document.getElementById("simSoundIcon");
        simIsMuted = !simIsMuted;
        if (video) video.muted = simIsMuted;
        if (icon) icon.textContent = simIsMuted ? "ðŸ”‡" : "ðŸ”Š";
    };

    // Like Action
    window.simLikeCurrentPart = function () {
        if (!simMateriList[simCurrentIndex]) return;
        simMateriList[simCurrentIndex].likes = (simMateriList[simCurrentIndex].likes || 0) + 1;
        const likeEl = document.getElementById("simLikeCount");
        if (likeEl) likeEl.textContent = simMateriList[simCurrentIndex].likes;
        showAdminToast("Disukai â¤ï¸", "Video microlearning ini berhasil disukai.", "success");
    };

    // Kuis Checkpoint Interaktif
    window.openSimQuizCheckpoint = function () {
        const cur = simMateriList[simCurrentIndex];
        if (!cur || !cur.linkedQuiz) return;

        const video = document.getElementById("simVideoPlayer");
        if (video) video.pause();

        const overlay = document.getElementById("simQuizOverlay");
        const questionEl = document.getElementById("simQuizQuestion");
        const optionsEl = document.getElementById("simQuizOptionsContainer");
        const feedbackEl = document.getElementById("simQuizFeedback");

        if (questionEl) questionEl.textContent = cur.linkedQuiz.question;
        if (feedbackEl) {
            feedbackEl.style.display = "none";
            feedbackEl.textContent = "";
        }

        if (optionsEl) {
            optionsEl.innerHTML = (cur.linkedQuiz.options || []).map((opt, idx) => `
                <button type="button" class="sim-quiz-opt-btn" onclick="checkSimQuizAnswer(${idx})">
                    ${escapeHtml(opt)}
                </button>
            `).join("");
        }

        if (overlay) overlay.style.display = "flex";
    };

    window.closeSimQuizCheckpoint = function () {
        const overlay = document.getElementById("simQuizOverlay");
        if (overlay) overlay.style.display = "none";
        const video = document.getElementById("simVideoPlayer");
        if (video && video.paused) video.play().catch(() => { });
    };

    window.checkSimQuizAnswer = function (chosenIdx) {
        const cur = simMateriList[simCurrentIndex];
        if (!cur || !cur.linkedQuiz) return;

        const options = document.querySelectorAll(".sim-quiz-opt-btn");
        const feedbackEl = document.getElementById("simQuizFeedback");
        const correctIdx = cur.linkedQuiz.correctIndex || 0;

        options.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === correctIdx) btn.classList.add("correct");
            else if (idx === chosenIdx) btn.classList.add("wrong");
        });

        if (feedbackEl) {
            feedbackEl.style.display = "block";
            if (chosenIdx === correctIdx) {
                feedbackEl.style.background = "rgba(16, 185, 129, 0.2)";
                feedbackEl.style.color = "#34d399";
                feedbackEl.innerHTML = `âœ” <b>Jawaban Tepat!</b> ${escapeHtml(cur.linkedQuiz.explanation || 'Pemahaman kompetensi OBE berhasil dicapai.')}`;
            } else {
                feedbackEl.style.background = "rgba(239, 68, 68, 0.2)";
                feedbackEl.style.color = "#f87171";
                feedbackEl.innerHTML = `âœ– <b>Kurang Tepat.</b> Jawaban yang benar adalah pilihan bertanda hijau.`;
            }
        }
    };

    // Playlist Drawer
    window.toggleSimPlaylistDrawer = function () {
        const drawer = document.getElementById("simPlaylistDrawer");
        if (!drawer) return;
        drawer.style.display = (drawer.style.display === "none" || !drawer.style.display) ? "flex" : "none";
        const dDrawer = document.getElementById("simDiscussionDrawer");
        if (dDrawer) dDrawer.style.display = "none";
    };

    function renderSimPlaylistItems() {
        const listEl = document.getElementById("simPlaylistList");
        if (!listEl) return;
        listEl.innerHTML = (simMateriList || []).map((m, idx) => `
            <div class="sim-playlist-item ${idx === simCurrentIndex ? 'active' : ''}" onclick="selectSimPart(${idx})">
                <span style="font-size:14px;">${idx === simCurrentIndex ? 'â–¶' : 'ðŸ“„'}</span>
                <div style="flex:1;">
                    <div style="font-weight:800; color:#fff;">${escapeHtml(m.videoTitle || m.title)}</div>
                    <div style="font-size:10px; color:#94a3b8;">${escapeHtml(m.chapterTitle || 'Bab')}</div>
                </div>
            </div>
        `).join("");
    }

    window.selectSimPart = function (idx) {
        simCurrentIndex = idx;
        renderSimCurrentSlide();
        const drawer = document.getElementById("simPlaylistDrawer");
        if (drawer) drawer.style.display = "none";
    };

    // Discussion Drawer
    window.toggleSimDiscussionDrawer = function () {
        const drawer = document.getElementById("simDiscussionDrawer");
        if (!drawer) return;
        drawer.style.display = (drawer.style.display === "none" || !drawer.style.display) ? "flex" : "none";
        const pDrawer = document.getElementById("simPlaylistDrawer");
        if (pDrawer) pDrawer.style.display = "none";
    };

    function renderSimDiscussionList() {
        const listEl = document.getElementById("simDiscussionList");
        if (!listEl) return;
        const cur = simMateriList[simCurrentIndex];
        const comments = cur ? (cur.comments || []) : [];

        if (comments.length === 0) {
            listEl.innerHTML = `<div style="text-align:center; padding:20px; font-size:11px; color:#94a3b8;">Belum ada tanggapan untuk bab ini. Jadilah yang pertama berkomentar!</div>`;
            return;
        }

        listEl.innerHTML = comments.map(c => `
            <div class="sim-comment-bubble">
                <div class="sim-comment-author">${escapeHtml(c.author)}</div>
                <div style="color:#e2e8f0;">${escapeHtml(c.text)}</div>
            </div>
        `).join("");
        listEl.scrollTop = listEl.scrollHeight;
    }

    window.sendSimDiscussionComment = function () {
        const input = document.getElementById("simInputDiscussion");
        if (!input) return;
        const val = input.value.trim();
        if (!val) return;

        const cur = simMateriList[simCurrentIndex];
        if (!cur) return;
        if (!cur.comments) cur.comments = [];

        cur.comments.push({
            author: "Super Admin",
            text: val
        });

        input.value = "";
        renderSimDiscussionList();
        const commentCount = document.getElementById("simCommentCount");
        if (commentCount) commentCount.textContent = cur.comments.length;
        showAdminToast("Komentar Terkirim", "Tanggapan Anda telah ditambahkan ke forum bab ini.", "success");
    };

    // ================= PREVIEW VIDEO PART: HALAMAN PENUH MANDIRI (BUKAN POP-UP, SESUAI FOTO 2) =================
    function openPlayPartModal(title, videoUrl, partData = null) {
        const db = getKurikulumDB();
        const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);

        // Kumpulkan seluruh video dari kelas yang sedang aktif agar navigasi reels (Reels X/Y) di preview.html sinkron
        const classVideos = [];
        let clickedVideoId = partData?.id || "";

        if (cls && cls.chapters) {
            cls.chapters.forEach((ch, chIdx) => {
                (ch.parts || []).forEach((p, pIdx) => {
                    if (p.type === "video" || p.videoUrl) {
                        const vidItem = {
                            id: p.id || `vid_cls_${chIdx}_${pIdx}`,
                            title: p.title || `Part ${pIdx + 1}`,
                            description: p.desc || cls.desc || "Materi pembelajaran microlearning kurikulum.",
                            mentor: cls.mentor || "Hilal Institute",
                            mentorHandle: "@" + (cls.mentor || "mentor.hhi").toLowerCase().replace(/[^a-z0-9]/g, ""),
                            videoUrl: p.videoUrl || "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                            likes: p.likes || Math.floor(Math.random() * 20) + 12,
                            audioTitle: "Audio Asli - " + (p.title || "Microlearning"),
                            category: cls.name || "Microlearning",
                            source: "Cloudinary CDN",
                            comments: p.comments || [
                                { user: "Ahmad Subari", text: "Penjelasannya sangat padat dan langsung ke poin penting!", time: "14.10" }
                            ]
                        };
                        classVideos.push(vidItem);
                        if (!clickedVideoId && (p.title === title || p.videoUrl === videoUrl)) {
                            clickedVideoId = vidItem.id;
                        }
                    }
                });
            });
        }

        // Jika tidak ada di chapters, buat item video tunggal
        if (classVideos.length === 0) {
            const singleVid = {
                id: partData?.id || "vid_" + Date.now(),
                title: title || "Video Microlearning",
                description: partData?.desc || cls?.desc || "Video pembelajaran microlearning.",
                mentor: cls?.mentor || "Hilal Institute",
                mentorHandle: "@" + (cls?.mentor || "mentor.hhi").toLowerCase().replace(/[^a-z0-9]/g, ""),
                videoUrl: videoUrl || "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 24,
                audioTitle: "Audio Asli - " + (title || "Microlearning"),
                category: cls?.name || "Microlearning",
                source: "Cloudinary CDN",
                comments: []
            };
            classVideos.push(singleVid);
            clickedVideoId = singleVid.id;
        }

        if (!clickedVideoId && classVideos.length > 0) {
            clickedVideoId = classVideos[0].id;
        }

        // Simpan seluruh video kelas ke storage agar preview.html menampilkan playlist lengkap
        try {
            const currentDB = getVideosDB();
            classVideos.forEach(cv => {
                const idx = currentDB.findIndex(v => v.id === cv.id || v.title === cv.title);
                if (idx >= 0) {
                    currentDB[idx] = { ...currentDB[idx], ...cv };
                } else {
                    currentDB.unshift(cv);
                }
            });
            localStorage.setItem("hhi_videos_db_v3", JSON.stringify(currentDB));
            localStorage.setItem("HHI_SHARED_VIDEOS", JSON.stringify(currentDB));
            localStorage.setItem("hhi_preview_return_url", window.location.href);
        } catch (e) {
            console.warn("Gagal sinkronisasi video ke storage:", e);
        }

        // Langsung navigasi ke halaman preview.html (bukan pop-up, persis seperti Layar 2)
        window.location.href = `../preview.html?id=${encodeURIComponent(clickedVideoId)}&title=${encodeURIComponent(title || '')}&classId=${encodeURIComponent(currentActiveDetailClassId || '')}`;
    }

    function closePlayPartModal() {
        // Fallback untuk kompabilitas
    }

    window.togglePlayerLike = function (btn) {
        const likeCountEl = document.getElementById("playerLikeCount");
        if (!likeCountEl) return;
        isCurrentPartLiked = !isCurrentPartLiked;
        if (isCurrentPartLiked) {
            currentPartLikeCount++;
            btn.style.color = "#ef4444";
            btn.style.borderColor = "#ef4444";
            btn.style.background = "rgba(239,68,68,0.15)";
        } else {
            currentPartLikeCount = Math.max(0, currentPartLikeCount - 1);
            btn.style.color = "#ffffff";
            btn.style.borderColor = "rgba(255,255,255,0.1)";
            btn.style.background = "rgba(255,255,255,0.08)";
        }
        likeCountEl.textContent = currentPartLikeCount;
    };

    window.submitPlayerComment = function () {
        const inputEl = document.getElementById("inputPlayerCommentText");
        const container = document.getElementById("playerCommentListContainer");
        const badge = document.getElementById("playerCommentCountBadge");
        if (!inputEl || !inputEl.value.trim() || !container) return;

        const text = inputEl.value.trim();
        const commentDiv = document.createElement("div");
        commentDiv.style.cssText = "background:rgba(255,255,255,0.04); border-radius:10px; padding:8px 12px; border:1px solid rgba(255,255,255,0.06); animation:fadeInSlide 0.3s ease;";
        commentDiv.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                <span style="font-size:11px; font-weight:800; color:#10b981;">Admin Portal (Anda)</span>
                <span style="font-size:9.5px; color:rgba(255,255,255,0.4);">Baru saja</span>
            </div>
            <div style="font-size:11px; color:rgba(255,255,255,0.85); line-height:1.4;">${escapeHtml(text)}</div>
        `;
        container.prepend(commentDiv);
        inputEl.value = "";

        if (badge) {
            const count = parseInt(badge.textContent || "0", 10) + 1;
            badge.textContent = count;
        }
        showAdminToast("Komentar pemahaman berhasil dikirim!", "success");
    };

    window.bukaCheckpointDariPlayer = function () {
        const title = document.getElementById("textPlayerCheckpointTitle")?.textContent || "Kuis Checkpoint";
        closePlayPartModal();
        showAdminToast(`Membuka ${title}... Siap untuk evaluasi!`, "info");
    };

    // ================= EVENT LISTENERS KURIKULUM =================
    const btnAdminTambahKelasGlobal = document.getElementById("btnAdminTambahKelasGlobal");
    if (btnAdminTambahKelasGlobal) {
        btnAdminTambahKelasGlobal.addEventListener("click", () => openAdminKurikulumClassModal());
    }

    if (btnOpenAddBabModal) {
        btnOpenAddBabModal.addEventListener("click", () => openAdminKurikulumBabModal());
    }

    if (btnBackToKurikulumList) {
        btnBackToKurikulumList.addEventListener("click", () => backToKurikulumList());
    }

    if (inputSearchKurikulumKelas) {
        inputSearchKurikulumKelas.addEventListener("input", (e) => {
            currentKurikulumSearchQuery = e.target.value;
            renderKurikulumAdminTable();
        });
    }

    // View Mode Toggle Grid vs Tabel (Opsional)
    const btnKurikulumModeGrid = document.getElementById("btnKurikulumModeGrid");
    const btnKurikulumModeTable = document.getElementById("btnKurikulumModeTable");
    const adminKurikulumGridContainer = document.getElementById("adminKurikulumGridContainer");
    const adminKurikulumTableContainer = document.getElementById("adminKurikulumTableContainer");
    if (btnKurikulumModeGrid && btnKurikulumModeTable) {
        btnKurikulumModeGrid.addEventListener("click", () => {
            currentKurikulumViewMode = "grid";
            btnKurikulumModeGrid.classList.add("active");
            btnKurikulumModeTable.classList.remove("active");
            if (adminKurikulumGridContainer) adminKurikulumGridContainer.style.display = "grid";
            if (adminKurikulumTableContainer) adminKurikulumTableContainer.style.display = "none";
        });

        btnKurikulumModeTable.addEventListener("click", () => {
            currentKurikulumViewMode = "table";
            btnKurikulumModeTable.classList.add("active");
            btnKurikulumModeGrid.classList.remove("active");
            if (adminKurikulumGridContainer) adminKurikulumGridContainer.style.display = "none";
            if (adminKurikulumTableContainer) adminKurikulumTableContainer.style.display = "block";
        });
    }

    // Detail Sub-tabs
    if (btnTabMateriDetail) {
        btnTabMateriDetail.addEventListener("click", () => switchDetailSubTab("tabMateri"));
    }
    if (btnTabAktivitasDetail) {
        btnTabAktivitasDetail.addEventListener("click", () => switchDetailSubTab("tabAktivitas"));
    }

    // Simpan Pengumuman Kelas
    if (btnSaveClassAnnouncement) {
        btnSaveClassAnnouncement.addEventListener("click", () => {
            if (!currentActiveDetailClassId) return;
            const ann = (inputClassAnnouncement?.value || "").trim();
            const db = getKurikulumDB();
            const cls = (db.classes || []).find(c => c.id === currentActiveDetailClassId);
            if (cls) {
                cls.announcement = ann;
                saveKurikulumDB(db);
                showAdminToast("Pengumuman kelas berhasil disimpan & disiarkan!", "success");
            }
        });
    }

    // Modal submit buttons
    const btnSubmitKurikulumClass = document.getElementById("btnSubmitKurikulumClass");
    if (btnSubmitKurikulumClass) {
        btnSubmitKurikulumClass.addEventListener("click", submitKurikulumClass);
    }

    const btnSubmitKurikulumBab = document.getElementById("btnSubmitKurikulumBab");
    if (btnSubmitKurikulumBab) {
        btnSubmitKurikulumBab.addEventListener("click", submitKurikulumBab);
    }

    const btnSubmitKurikulumPart = document.getElementById("btnSubmitKurikulumPart");
    if (btnSubmitKurikulumPart) {
        btnSubmitKurikulumPart.addEventListener("click", submitKurikulumPart);
    }

    // Expose helper functions globally for inline HTML onclick compatibility
    window.openAdminKurikulumClassModal = openAdminBuatKelasModal;
    window.closeAdminKurikulumClassModal = closeAdminBuatKelasModal;
    window.openAdminKurikulumBabModal = openAdminKurikulumBabModal;
    window.closeAdminKurikulumBabModal = closeAdminKurikulumBabModal;
    window.openAdminKurikulumPartModal = openAdminKurikulumPartModal;
    window.closeAdminKurikulumPartModal = closeAdminKurikulumPartModal;
    window.openPlayPartModal = openPlayPartModal;
    window.closePlayPartModal = closePlayPartModal;
    window.openKurikulumDetailClass = openKurikulumDetailClass;
    window.backToKurikulumList = backToKurikulumList;
    window.renderKurikulumAdminTable = renderKurikulumAdminTable;
    window.switchKurikulumMainMode = switchKurikulumMainMode;
    window.renderKelolaKelasCards = renderKelolaKelasCards;
    window.renderPemahamanCards = renderPemahamanCards;
    window.filterPemahamanType = filterPemahamanType;
    window.onPemahamanSearchChange = onPemahamanSearchChange;
    window.openModalPilihJenisPemahaman = openModalPilihJenisPemahaman;
    window.closeModalPilihJenisPemahaman = closeModalPilihJenisPemahaman;
    window.pilihJenisDanBuatPemahaman = pilihJenisDanBuatPemahaman;
    window.openDedicatedBuilderSoal = openDedicatedBuilderSoal;
    window.closeDedicatedBuilderSoal = closeDedicatedBuilderSoal;
    window.setBuilderDifficulty = setBuilderDifficulty;
    window.updateLivePhonePreview = updateLivePhonePreview;
    window.saveDedicatedBuilderSoal = saveDedicatedBuilderSoal;
    window.handleBuilderTambahItem = handleBuilderTambahItem;
    window.handleBuilderDuplicate = handleBuilderDuplicate;
    window.handleBuilderHapus = handleBuilderHapus;
    window.handleBuilderMediaUpload = handleBuilderMediaUpload;
    window.openModalFormPemahaman = openModalFormPemahaman;
    window.closeModalFormPemahaman = closeModalFormPemahaman;
    window.saveDataPemahaman = saveDataPemahaman;
    window.editPemahamanItem = editPemahamanItem;
    window.deletePemahamanItem = deletePemahamanItem;
    window.previewPemahamanItem = previewPemahamanItem;
    window.closeModalPreviewPemahaman = closeModalPreviewPemahaman;
    window.checkPreviewQuizAnswer = checkPreviewQuizAnswer;
    window.openAdminUrutkanSectionModal = openAdminUrutkanSectionModal;
    window.closeAdminUrutkanSectionModal = closeAdminUrutkanSectionModal;
    window.goToWizardStep = goToWizardStep;
    window.toggleTipeEvaluasiChip = toggleTipeEvaluasiChip;
    window.togglePlayerLike = togglePlayerLike;
    window.submitPlayerComment = submitPlayerComment;
    window.bukaCheckpointDariPlayer = bukaCheckpointDariPlayer;

    // ================= 8. TAB KELOLA & MODERASI REELS MICROLEARNING (CLOUDINARY & TIKTOK PREVIEW) =================
    const containerAdminReelsGrid = document.getElementById("containerAdminReelsGrid");
    const inputSearchReels = document.getElementById("inputSearchReels");
    const filterCategoryReels = document.getElementById("filterCategoryReels");
    let activePreviewVideoId = null;
    let activeReelModerationFilter = "all";

    function getVideosDB() {
        const defaultSeedReels = [
            {
                id: "vid_reels_1",
                title: "Tips Animasi Like & Komentar",
                description: "Eksplorasi ikon SVG modern, bottom sheet komentar, dan integrasi autoplay video di HTML.",
                mentor: "Hilal Institute",
                mentorHandle: "@mentor.hhi",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 856,
                audioTitle: "Audio Asli - Tips Animasi Like & Komentar",
                category: "Animasi & Interaktivitas",
                source: "Cloudinary CDN",
                status: "approved",
                comments: [
                    { user: "Budi Santoso", text: "Alur UX-nya enak banget dipake.", time: "18.49" }
                ]
            },
            {
                id: "vid_reels_2",
                title: "Video Perdana Cloudinary",
                description: "Microlearning vertikal format 9:16 pertama diunggah ke Cloudinary CDN.",
                mentor: "Hilal Institute",
                mentorHandle: "@mentor.hhi",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 1240,
                audioTitle: "Audio Asli - Video Perdana Cloudinary",
                category: "Pemrograman Web",
                source: "Cloudinary CDN",
                status: "approved",
                comments: [
                    { user: "Ahmad Subari", text: "Video jernih dan loadingnya cepet banget lewat Cloudinary!", time: "10.15" }
                ]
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
                status: "pending",
                comments: [
                    { user: "Siti Aminah", text: "Sangat inspiratif untuk media ajar siswa.", time: "14.20" }
                ]
            },
            {
                id: "vid_reels_4",
                title: "Teknik Retorika & Debat Advokasi",
                description: "Strategi public speaking dan penyampaian argumen rasional di hadapan audiens publik.",
                mentor: "Ahmad Subari",
                mentorHandle: "@ahmadsubari",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 180,
                audioTitle: "Audio Asli - Teknik Retorika & Debat Advokasi",
                category: "Advokasi & Kebijakan",
                source: "Cloudinary CDN",
                status: "pending",
                comments: []
            },
            {
                id: "vid_reels_5",
                title: "Kritik Kebijakan Moneter Kontroversial",
                description: "Ulasan kritis terhadap kebijakan fiskal dan suku bunga pinjaman daerah.",
                mentor: "Siti Aminah",
                mentorHandle: "@sitiaminah",
                videoUrl: "https://res.cloudinary.com/f8yfccb6/video/upload/q_auto:good,vc_auto/v1794139905/osaocjepqyfe5twed8zs.mp4",
                likes: 45,
                audioTitle: "Audio Asli - Kritik Kebijakan Moneter",
                category: "Microlearning",
                source: "Cloudinary CDN",
                status: "rejected",
                rejectReason: "Materi memerlukan revisi sitasi data rujukan dan kaidah etika penyiaran.",
                comments: []
            }
        ];

        try {
            const raw = localStorage.getItem(VIDEOS_KEY);
            if (!raw) {
                if (window.IS_ZERO_STATE) return [];
                localStorage.setItem(VIDEOS_KEY, JSON.stringify(defaultSeedReels));
                return defaultSeedReels;
            }
            let reels = JSON.parse(raw);
            if (!Array.isArray(reels) || reels.length === 0) {
                if (window.IS_ZERO_STATE) return [];
                localStorage.setItem(VIDEOS_KEY, JSON.stringify(defaultSeedReels));
                return defaultSeedReels;
            }
            if (!window.IS_ZERO_STATE) {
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
            }
            // Pastikan setiap video memiliki status moderasi
            reels.forEach(r => {
                if (!r.status) {
                    r.status = "approved";
                    modified = true;
                }
            });
            if (modified) {
                localStorage.setItem(VIDEOS_KEY, JSON.stringify(reels));
            }
            return reels;
        } catch (e) {
            console.error("Gagal membaca videos DB:", e);
            return defaultSeedReels;
        }
    }

    function saveVideosDB(reels) {
        localStorage.setItem(VIDEOS_KEY, JSON.stringify(reels));
        localStorage.setItem("HHI_SHARED_VIDEOS", JSON.stringify(reels));
    }

    function updateReelsModerationBadges() {
        const reels = getVideosDB();
        const total = reels.length;
        const pending = reels.filter(v => v.status === "pending").length;
        const approved = reels.filter(v => v.status === "approved").length;
        const rejected = reels.filter(v => v.status === "rejected").length;

        // KPI Metrik Atas di Halaman Moderasi Reels
        const statTotal = document.getElementById("statTotalReelsCount");
        if (statTotal) statTotal.textContent = `${total} Video`;

        const statPending = document.getElementById("statPendingReelsCount");
        if (statPending) statPending.textContent = `${pending} Menunggu`;

        const statApproved = document.getElementById("statApprovedReelsCount");
        if (statApproved) statApproved.textContent = `${approved} Tayang`;

        const statRejected = document.getElementById("statRejectedReelsCount");
        if (statRejected) statRejected.textContent = `${rejected} Ditolak`;

        // Counter Badges di Filter Chips
        const chipAll = document.getElementById("chipReelCountAll");
        if (chipAll) chipAll.textContent = `(${total})`;

        const chipPending = document.getElementById("chipReelCountPending");
        if (chipPending) chipPending.textContent = `(${pending})`;

        const chipApproved = document.getElementById("chipReelCountApproved");
        if (chipApproved) chipApproved.textContent = `(${approved})`;

        const chipRejected = document.getElementById("chipReelCountRejected");
        if (chipRejected) chipRejected.textContent = `(${rejected})`;

        // Metrik di Dashboard Utama
        const statAdminTotalReels = document.getElementById("statAdminTotalReels");
        if (statAdminTotalReels) statAdminTotalReels.textContent = pending;
    }

    function filterReelsByModerationStatus(status, chipEl) {
        activeReelModerationFilter = status;
        const container = document.getElementById("containerFilterReelsModeration");
        if (container) {
            container.querySelectorAll(".category-tag-chip").forEach(c => c.classList.remove("active"));
        }
        if (chipEl) {
            chipEl.classList.add("active");
        } else if (container) {
            const idx = status === "all" ? 0 : status === "pending" ? 1 : status === "approved" ? 2 : 3;
            const targetChip = container.querySelectorAll(".category-tag-chip")[idx];
            if (targetChip) targetChip.classList.add("active");
        }
        renderExploreModerationGrid();
    }

    // Sinkronisasi Supabase Realtime
    window.syncSupabaseVideos = async function () {
        if (typeof CloudService === "undefined" || typeof CloudService.fetchVideosFromSupabase !== "function") {
            showAdminToast("CloudService", "Layanan CloudService tidak tersedia.", "warning");
            return;
        }
        const badgeStatus = document.getElementById("badgeSupabaseVideoStatus");
        if (badgeStatus) badgeStatus.textContent = "Sinkronisasi...";

        try {
            const cloudVideos = await CloudService.fetchVideosFromSupabase();
            if (cloudVideos && cloudVideos.length > 0) {
                const localVideos = getVideosDB();
                cloudVideos.forEach(cv => {
                    if (!localVideos.some(lv => lv.id === cv.id || lv.videoUrl === cv.videoUrl)) {
                        localVideos.push({
                            ...cv,
                            mentor: cv.mentor || "Hilal Institute",
                            mentorHandle: cv.mentorHandle || "@mentor.hhi",
                            source: "Cloudinary CDN",
                            status: cv.status || "approved"
                        });
                    }
                });
                saveVideosDB(localVideos);
            }
            if (badgeStatus) badgeStatus.textContent = "Realtime Terhubung";
            renderExploreModerationGrid();
            refreshDashboardStats();
            showAdminToast("Sinkronisasi Selesai", "Video berhasil diperbarui dari Supabase Realtime.", "success");
        } catch (err) {
            if (badgeStatus) badgeStatus.textContent = "Terhubung (Lokal)";
            showAdminToast("Sinkronisasi Lokal", "Menampilkan koleksi video Cloudinary lokal.", "success");
        }
    };

    function renderExploreModerationGrid() {
        if (!containerAdminReelsGrid) return;
        containerAdminReelsGrid.innerHTML = "";

        updateReelsModerationBadges();

        const reels = getVideosDB();
        const searchQuery = (inputSearchReels ? inputSearchReels.value : "").toLowerCase().trim();
        const categoryFilter = filterCategoryReels ? filterCategoryReels.value : "Semua";

        const filtered = reels.filter(v => {
            const matchSearch = (v.title && v.title.toLowerCase().includes(searchQuery)) ||
                (v.mentor && v.mentor.toLowerCase().includes(searchQuery)) ||
                (v.description && v.description.toLowerCase().includes(searchQuery));
            const matchCategory = categoryFilter === "Semua" || v.category === categoryFilter;

            let matchStatus = true;
            if (activeReelModerationFilter !== "all") {
                matchStatus = (v.status || "approved") === activeReelModerationFilter;
            }

            return matchSearch && matchCategory && matchStatus;
        });

        if (filtered.length === 0) {
            containerAdminReelsGrid.innerHTML = `
                <div style="grid-column:1/-1; background:var(--bg-card); border:1px solid var(--border-color); border-radius:18px; padding:48px 24px; text-align:center; color:var(--text-muted); box-shadow:var(--shadow-sm);">
                    <div style="font-size:36px; margin-bottom:8px;">ðŸŽ¬</div>
                    <div style="font-weight:800; font-size:15px; color:var(--text-main);">Tidak ada video microlearning yang sesuai filter</div>
                    <p style="font-size:12px; margin-top:4px;">Ganti status filter atau klik "Unggah Video (Cloudinary)" untuk menambahkan konten baru.</p>
                </div>
            `;
            return;
        }

        filtered.forEach(vid => {
            const status = vid.status || "approved";
            let statusBadgeHtml = "";
            let moderationBtnHtml = "";

            if (status === "pending") {
                statusBadgeHtml = `
                    <span style="position:absolute; top:10px; left:10px; z-index:3; font-size:10px; font-weight:900; background:#fffbeb; color:#b45309; border:1px solid #fde68a; padding:4px 10px; border-radius:999px; box-shadow:0 2px 8px rgba(0,0,0,0.18);">
                        â³ Menunggu Moderasi
                    </span>
                `;
                moderationBtnHtml = `
                    <div style="display:flex; gap:6px; margin-bottom:8px;">
                        <button type="button" onclick="approveReel('${vid.id}')" style="flex:1; background:#10b981; color:#ffffff; font-weight:800; border-radius:8px; border:none; padding:7px 10px; cursor:pointer; font-size:11.5px; display:flex; align-items:center; justify-content:center; gap:4px;" title="Setujui dan tayangkan ke feed siswa">
                            <span>âœ“</span> <span>Setujui</span>
                        </button>
                        <button type="button" onclick="openModalTolakReel('${vid.id}')" style="flex:1; background:#fee2e2; color:#ef4444; font-weight:800; border-radius:8px; border:none; padding:7px 10px; cursor:pointer; font-size:11.5px; display:flex; align-items:center; justify-content:center; gap:4px;" title="Tolak dan beri alasan ke mentor">
                            <span>âœ•</span> <span>Tolak</span>
                        </button>
                    </div>
                `;
            } else if (status === "approved") {
                statusBadgeHtml = `
                    <span style="position:absolute; top:10px; left:10px; z-index:3; font-size:10px; font-weight:900; background:#ecfdf5; color:#047857; border:1px solid #a7f3d0; padding:4px 10px; border-radius:999px; box-shadow:0 2px 8px rgba(0,0,0,0.18);">
                        âœ… Tayang Publik
                    </span>
                `;
                moderationBtnHtml = `
                    <div style="display:flex; gap:6px; margin-bottom:8px;">
                        <button type="button" onclick="openModalTolakReel('${vid.id}')" style="flex:1; background:var(--bg-page); color:#ef4444; border:1px solid rgba(239,68,68,0.3); font-weight:800; border-radius:8px; padding:6px 10px; cursor:pointer; font-size:11px; display:flex; align-items:center; justify-content:center; gap:4px;" title="Takedown / sembunyikan video dari publik">
                            <span>ðŸš«</span> <span>Takedown</span>
                        </button>
                    </div>
                `;
            } else if (status === "takedown_pending" || status === "rejected") {
                const expiresAt = vid.takedown_expires_at ? Number(vid.takedown_expires_at) : (Date.now() + 24 * 3600 * 1000);
                const diffMs = Math.max(0, expiresAt - Date.now());
                const hoursLeft = Math.floor(diffMs / (3600 * 1000));
                const minsLeft = Math.floor((diffMs % (3600 * 1000)) / (60 * 1000));
                const countdownStr = diffMs > 0 ? `${hoursLeft}j ${minsLeft}m` : "Kedaluwarsa";

                statusBadgeHtml = `
                    <span style="position:absolute; top:10px; left:10px; z-index:3; font-size:10px; font-weight:900; background:rgba(245,158,11,0.2); color:#f59e0b; border:1px solid rgba(245,158,11,0.4); padding:4px 10px; border-radius:999px; box-shadow:0 2px 8px rgba(0,0,0,0.18);">
                        â³ Takedown (${countdownStr})
                    </span>
                `;
                moderationBtnHtml = `
                    <div style="display:flex; gap:6px; margin-bottom:8px;">
                        <button type="button" onclick="approveReel('${vid.id}')" style="flex:1; background:rgba(16,185,129,0.12); color:#10b981; border:1px solid rgba(16,185,129,0.3); font-weight:800; border-radius:8px; padding:6px 10px; cursor:pointer; font-size:11px; display:flex; align-items:center; justify-content:center; gap:4px;" title="Pulihkan status dan tayangkan kembali">
                            <span>âœ“</span> <span>Pulihkan</span>
                        </button>
                        <button type="button" onclick="openModalConfirmDeleteReel('${vid.id}')" style="flex:1; background:rgba(239,68,68,0.12); color:#ef4444; border:1px solid rgba(239,68,68,0.3); font-weight:800; border-radius:8px; padding:6px 10px; cursor:pointer; font-size:11px; display:flex; align-items:center; justify-content:center; gap:4px;" title="Hapus permanen sekarang">
                            <span>ðŸ—‘ï¸</span> <span>Hapus Permanen</span>
                        </button>
                    </div>
                `;
            }

            const rejectNoticeHtml = ((status === "rejected" || status === "takedown_pending") && vid.rejectReason) ? `
                <div style="background:rgba(245,158,11,0.06); border:1px solid rgba(245,158,11,0.2); border-radius:8px; padding:6px 10px; font-size:11px; color:#d97706; margin:6px 0; line-height:1.4;">
                    <strong>Alasan Takedown (24 Jam):</strong> ${escapeHtml(vid.rejectReason)}
                </div>
            ` : '';

            const card = document.createElement("div");
            card.className = "reel-card-vertical";
            card.innerHTML = `
                <div class="reel-thumb-wrap" onclick="openPreviewVideoPage('${vid.id}')" style="position:relative;">
                    ${statusBadgeHtml}
                    <video class="reel-video-preview" src="${vid.videoUrl}" preload="metadata" muted playsinline></video>
                    <div class="reel-play-overlay">
                        <div class="reel-play-btn-circle">â–¶</div>
                    </div>
                    <span class="reel-badge-cdn">â˜ï¸ Cloudinary</span>
                </div>
                <div class="reel-card-body">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <span style="font-size:10px; font-weight:800; color:#2563eb; background:var(--primary-soft); padding:3px 8px; border-radius:6px;">
                            ${escapeHtml(vid.category || 'Microlearning')}
                        </span>
                        <span style="font-size:11px; color:var(--text-muted); font-weight:700;">
                            ${escapeHtml(vid.mentor || 'Hilal Institute')}
                        </span>
                    </div>
                    <h4 class="reel-card-title">${escapeHtml(vid.title)}</h4>
                    <p class="reel-card-desc">${escapeHtml(vid.description || 'Microlearning vertikal format 9:16 resmi Hilal Institute.')}</p>
                    ${rejectNoticeHtml}
                    
                    <div class="reel-card-meta">
                        <span>â¤ï¸ ${vid.likes || 0} Suka</span>
                        <span>ðŸ’¬ ${(vid.comments || []).length} Komentar</span>
                    </div>

                    <!-- Tombol Aksi Moderasi & Manajemen -->
                    ${moderationBtnHtml}

                    <div class="reel-card-actions">
                        <button type="button" class="btn-action-sm" onclick="openPreviewVideoPage('${vid.id}')" style="flex:1; background:#09090b; color:#ffffff; font-weight:800; border-radius:8px; border:none; padding:8px 10px; cursor:pointer; font-size:11px; display:flex; align-items:center; justify-content:center; gap:4px;">
                            <span>â–¶</span>
                            <span>Preview</span>
                        </button>
                        <button type="button" class="btn-action-sm" onclick="openAdminEditVideoModal('${vid.id}')" style="background:var(--primary-soft); color:var(--primary); font-weight:800; border-radius:8px; border:none; padding:8px 12px; cursor:pointer; font-size:11px;">
                            âœï¸ Edit
                        </button>
                        <button type="button" class="btn-action-sm" onclick="promptDeleteReel('${vid.id}')" style="background:#fee2e2; color:#ef4444; font-weight:800; border-radius:8px; border:none; padding:8px 12px; cursor:pointer; font-size:11px;">
                            ðŸ—‘ï¸
                        </button>
                    </div>
                </div>
            `;
            containerAdminReelsGrid.appendChild(card);
        });
    }

    // Aksi Moderasi: Approve Reel
    function approveReel(vidId) {
        const reels = getVideosDB();
        const vid = reels.find(v => v.id === vidId);
        if (!vid) return;

        vid.status = "approved";
        delete vid.rejectReason;
        delete vid.takedown_expires_at;

        saveVideosDB(reels);

        if (typeof CloudService !== "undefined" && typeof CloudService.updateVideoInSupabase === "function") {
            CloudService.updateVideoInSupabase(vid.id, vid.title, vid.description, vid.videoUrl).catch(() => { });
        }

        renderExploreModerationGrid();
        refreshDashboardStats();
        showAdminToast("Video Disetujui / Dipulihkan!", `Konten "${vid.title}" resmi aktif tayang di feed publik.`, "success");
    }

    // Aksi Moderasi: Tolak / Takedown Reel Modal
    function openModalTolakReel(vidId) {
        const reels = getVideosDB();
        const vid = reels.find(v => v.id === vidId);
        if (!vid) return;

        const modal = document.getElementById("modalTolakVideoReel");
        const inputId = document.getElementById("inputTolakReelId");
        const labelTitle = document.getElementById("labelTolakReelTitle");
        const templateSelect = document.getElementById("selectTolakReelReasonTemplate");
        const customText = document.getElementById("inputTolakReelCustomReason");

        if (!modal) return;

        if (inputId) inputId.value = vid.id;
        if (labelTitle) labelTitle.textContent = vid.title;
        if (templateSelect) templateSelect.value = "";
        if (customText) customText.value = vid.rejectReason || "";

        modal.style.display = "flex";
        setTimeout(() => { if (customText) customText.focus(); }, 100);
    }

    function closeModalTolakVideoReel() {
        const modal = document.getElementById("modalTolakVideoReel");
        if (modal) modal.style.display = "none";
    }

    function applyTolakReelTemplate(val) {
        const customText = document.getElementById("inputTolakReelCustomReason");
        if (!customText) return;
        if (val && val !== "Lainnya") {
            customText.value = val;
        } else if (val === "Lainnya") {
            customText.value = "";
            customText.focus();
        }
    }

    function submitTolakVideoReel() {
        const inputId = document.getElementById("inputTolakReelId");
        const customText = document.getElementById("inputTolakReelCustomReason");
        if (!inputId || !inputId.value) return;

        const reason = (customText ? customText.value : "").trim();
        if (!reason) {
            showAdminToast("Alasan Wajib", "Harap isi alasan penolakan / takedown video.", "warning");
            return;
        }

        const reels = getVideosDB();
        const vid = reels.find(v => v.id === inputId.value);
        if (!vid) return;

        vid.status = "takedown_pending";
        vid.rejectReason = reason;
        vid.takedown_expires_at = Date.now() + (24 * 60 * 60 * 1000); // Masa tenggang 24 jam

        saveVideosDB(reels);

        if (typeof CloudService !== "undefined" && typeof CloudService.updateVideoInSupabase === "function") {
            CloudService.updateVideoInSupabase(vid.id, vid.title, vid.description, vid.videoUrl).catch(() => { });
        }

        closeModalTolakVideoReel();
        renderExploreModerationGrid();
        refreshDashboardStats();
        showAdminToast("Video Masuk Status Takedown (24 Jam)", `Konten "${vid.title}" disembunyikan sementara selama masa tenggang 24 jam.`, "warning");
    }

    // Modal Konfirmasi Hapus Video (Pengganti confirm() browser)
    function openModalConfirmDeleteReel(vidId) {
        const reels = getVideosDB();
        const vid = reels.find(v => v.id === vidId);
        if (!vid) return;

        const modal = document.getElementById("modalConfirmDeleteVideoReel");
        const inputId = document.getElementById("deleteConfirmReelId");
        const titleEl = document.getElementById("deleteConfirmReelTitle");

        if (!modal) return;

        if (inputId) inputId.value = vid.id;
        if (titleEl) titleEl.textContent = vid.title;

        modal.style.display = "flex";
    }

    function closeModalConfirmDeleteReel() {
        const modal = document.getElementById("modalConfirmDeleteVideoReel");
        if (modal) modal.style.display = "none";
    }

    function confirmExecuteDeleteReel() {
        const inputId = document.getElementById("deleteConfirmReelId");
        if (!inputId || !inputId.value) return;
        const vidId = inputId.value;

        const reels = getVideosDB();
        const vid = reels.find(v => v.id === vidId);
        const title = vid ? vid.title : "Video";

        const newReels = reels.filter(v => v.id !== vidId);
        saveVideosDB(newReels);

        if (typeof CloudService !== "undefined" && typeof CloudService.deleteVideoFromSupabase === "function") {
            CloudService.deleteVideoFromSupabase(vidId).catch(() => { });
        }

        closeModalConfirmDeleteReel();
        renderExploreModerationGrid();
        refreshDashboardStats();
        showAdminToast("Video Dihapus", `Konten "${title}" telah dihapus dari platform.`, "error");
    }

    window.promptDeleteReel = function (vidId) {
        openModalConfirmDeleteReel(vidId);
    };

    if (inputSearchReels) inputSearchReels.addEventListener("input", renderExploreModerationGrid);
    if (filterCategoryReels) filterCategoryReels.addEventListener("change", renderExploreModerationGrid);

    // ================= MODAL TIKTOK-STYLE PREVIEW PLAYER (SCROLL FEED & KONTROL MANUAL) =================
    const modalTikTokPreviewPlayer = document.getElementById("modalTikTokPreviewPlayer");
    const tikTokPreviewVideo = document.getElementById("tikTokPreviewVideo");
    const tikTokCenterPlayIcon = document.getElementById("tikTokCenterPlayIcon");
    const centerPlayGlyph = document.getElementById("centerPlayGlyph");
    const tikTokFeedIndex = document.getElementById("tikTokFeedIndex");
    const tikTokSeekRange = document.getElementById("tikTokSeekRange");
    const tikTokProgressBar = document.getElementById("tikTokProgressBar");
    const tikTokBufferBar = document.getElementById("tikTokBufferBar");
    const tikTokCurrentTime = document.getElementById("tikTokCurrentTime");
    const tikTokTotalTime = document.getElementById("tikTokTotalTime");
    const ctrlPlayIcon = document.getElementById("ctrlPlayIcon");
    const btnTikTokSpeed = document.getElementById("btnTikTokSpeed");
    const ctrlVolIcon = document.getElementById("ctrlVolIcon");
    const tikTokVolumeRange = document.getElementById("tikTokVolumeRange");

    const tikTokMentorName = document.getElementById("tikTokMentorName");
    const tikTokMentorHandle = document.getElementById("tikTokMentorHandle");
    const tikTokVideoTitle = document.getElementById("tikTokVideoTitle");
    const tikTokVideoDesc = document.getElementById("tikTokVideoDesc");
    const tikTokAudioTitle = document.getElementById("tikTokAudioTitle");
    const tikTokLikesCount = document.getElementById("tikTokLikesCount");
    const tikTokCommentsCount = document.getElementById("tikTokCommentsCount");
    const tikTokCommentsContainer = document.getElementById("tikTokCommentsContainer");
    const inputTikTokComment = document.getElementById("inputTikTokComment");

    let currentReelIndex = 0;
    let isScrubbing = false;
    const playbackSpeeds = [1, 1.25, 1.5, 2, 0.75];
    let currentSpeedIndex = 0;
    let wheelDebounceTimer = null;

    function formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return "0:00";
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    // Inisialisasi Event Listener Video Player
    if (tikTokPreviewVideo) {
        // Update total durasi saat metadata selesai dimuat
        tikTokPreviewVideo.addEventListener("loadedmetadata", () => {
            const dur = tikTokPreviewVideo.duration || 0;
            if (tikTokTotalTime) tikTokTotalTime.textContent = formatTime(dur);
            if (tikTokSeekRange) {
                tikTokSeekRange.max = dur;
                tikTokSeekRange.value = 0;
            }
            if (tikTokProgressBar) tikTokProgressBar.style.width = "0%";
            if (tikTokBufferBar) tikTokBufferBar.style.width = "0%";
        });

        // Update live timeline saat video diputar
        tikTokPreviewVideo.addEventListener("timeupdate", () => {
            if (isScrubbing) return;
            const cur = tikTokPreviewVideo.currentTime || 0;
            const dur = tikTokPreviewVideo.duration || 1;
            const pct = (cur / dur) * 100;

            if (tikTokCurrentTime) tikTokCurrentTime.textContent = formatTime(cur);
            if (tikTokProgressBar) tikTokProgressBar.style.width = `${pct}%`;
            if (tikTokSeekRange) tikTokSeekRange.value = cur;
        });

        // Update progress loading / buffer video dari server/CDN
        tikTokPreviewVideo.addEventListener("progress", () => {
            if (tikTokPreviewVideo.buffered.length > 0) {
                const bufferedEnd = tikTokPreviewVideo.buffered.end(tikTokPreviewVideo.buffered.length - 1);
                const dur = tikTokPreviewVideo.duration || 1;
                const bufPct = (bufferedEnd / dur) * 100;
                if (tikTokBufferBar) tikTokBufferBar.style.width = `${Math.min(bufPct, 100)}%`;
            }
        });

        // Sinkronisasi status play & pause icon
        tikTokPreviewVideo.addEventListener("play", () => {
            if (ctrlPlayIcon) ctrlPlayIcon.textContent = "â¸";
        });
        tikTokPreviewVideo.addEventListener("pause", () => {
            if (ctrlPlayIcon) ctrlPlayIcon.textContent = "â–¶";
        });

        // Saat video selesai, putar ulang atau lanjut
        tikTokPreviewVideo.addEventListener("ended", () => {
            tikTokPreviewVideo.currentTime = 0;
            tikTokPreviewVideo.play().catch(() => { });
        });
    }

    // Manual Seeker / Scrubber Bar (Geser durasi sesuka hati pengguna)
    if (tikTokSeekRange) {
        tikTokSeekRange.addEventListener("mousedown", () => { isScrubbing = true; });
        tikTokSeekRange.addEventListener("touchstart", () => { isScrubbing = true; });

        tikTokSeekRange.addEventListener("input", (e) => {
            const targetTime = parseFloat(e.target.value);
            const dur = tikTokPreviewVideo.duration || 1;
            const pct = (targetTime / dur) * 100;

            if (tikTokProgressBar) tikTokProgressBar.style.width = `${pct}%`;
            if (tikTokCurrentTime) tikTokCurrentTime.textContent = formatTime(targetTime);
            if (tikTokPreviewVideo) tikTokPreviewVideo.currentTime = targetTime;
        });

        tikTokSeekRange.addEventListener("mouseup", () => { isScrubbing = false; });
        tikTokSeekRange.addEventListener("touchend", () => { isScrubbing = false; });
    }

    // Toggle Play / Pause Video
    window.toggleTikTokPlayPause = function () {
        if (!tikTokPreviewVideo) return;
        if (tikTokPreviewVideo.paused) {
            tikTokPreviewVideo.play().catch(() => { });
            showCenterPlayIndicator("â–¶");
        } else {
            tikTokPreviewVideo.pause();
            showCenterPlayIndicator("â¸");
        }
    };

    function showCenterPlayIndicator(glyph) {
        if (!tikTokCenterPlayIcon || !centerPlayGlyph) return;
        centerPlayGlyph.textContent = glyph;
        tikTokCenterPlayIcon.style.display = "flex";
        setTimeout(() => {
            if (tikTokCenterPlayIcon) tikTokCenterPlayIcon.style.display = "none";
        }, 400);
    }

    // Siklus Kecepatan Putar (1x, 1.25x, 1.5x, 2x, 0.75x)
    window.cycleTikTokSpeed = function () {
        if (!tikTokPreviewVideo || !btnTikTokSpeed) return;
        currentSpeedIndex = (currentSpeedIndex + 1) % playbackSpeeds.length;
        const spd = playbackSpeeds[currentSpeedIndex];
        tikTokPreviewVideo.playbackRate = spd;
        btnTikTokSpeed.textContent = `${spd}x`;
        showAdminToast("Kecepatan Putar", `Video diputar pada kecepatan ${spd}x`, "success");
    };

    // Toggle Mute & Volume
    window.toggleTikTokMute = function () {
        if (!tikTokPreviewVideo) return;
        tikTokPreviewVideo.muted = !tikTokPreviewVideo.muted;
        if (ctrlVolIcon) ctrlVolIcon.textContent = tikTokPreviewVideo.muted ? "ðŸ”‡" : "ðŸ”Š";
    };

    if (tikTokVolumeRange) {
        tikTokVolumeRange.addEventListener("input", (e) => {
            if (!tikTokPreviewVideo) return;
            const vol = parseFloat(e.target.value);
            tikTokPreviewVideo.volume = vol;
            tikTokPreviewVideo.muted = (vol === 0);
            if (ctrlVolIcon) ctrlVolIcon.textContent = (vol === 0) ? "ðŸ”‡" : "ðŸ”Š";
        });
    }

    // Fullscreen Toggle
    window.toggleTikTokFullscreen = function () {
        if (!tikTokPreviewVideo) return;
        if (!document.fullscreenElement) {
            if (tikTokPreviewVideo.requestFullscreen) {
                tikTokPreviewVideo.requestFullscreen();
            } else if (tikTokPreviewVideo.webkitRequestFullscreen) {
                tikTokPreviewVideo.webkitRequestFullscreen();
            }
        } else {
            if (document.exitFullscreen) document.exitFullscreen();
        }
    };

    // Navigasi ke Halaman Mandiri Preview Video (preview.html)
    window.openPreviewVideoPage = function (videoId = null) {
        const targetUrl = '../preview.html' + (videoId ? '?id=' + encodeURIComponent(videoId) : '');
        window.location.href = targetUrl;
    };
    window.openTikTokPreviewPlayer = window.openPreviewVideoPage;

    window.closeTikTokPreviewPlayer = function () {
        if (tikTokPreviewVideo) {
            tikTokPreviewVideo.pause();
            tikTokPreviewVideo.src = "";
        }
        if (modalTikTokPreviewPlayer) modalTikTokPreviewPlayer.style.display = "none";
        activePreviewVideoId = null;
    };

    // Load Data Reel Sesuai Index
    function loadReelAtIndex(index, autoPlay = true) {
        const reels = getVideosDB();
        if (reels.length === 0) return;

        // Wrap around circular feed ala TikTok
        if (index < 0) index = reels.length - 1;
        if (index >= reels.length) index = 0;

        currentReelIndex = index;
        const vid = reels[currentReelIndex];
        activePreviewVideoId = vid.id;

        // Reset progress bar & input seek
        if (tikTokSeekRange) tikTokSeekRange.value = 0;
        if (tikTokProgressBar) tikTokProgressBar.style.width = "0%";
        if (tikTokBufferBar) tikTokBufferBar.style.width = "0%";
        if (tikTokCurrentTime) tikTokCurrentTime.textContent = "0:00";

        // Update Media Element
        if (tikTokPreviewVideo) {
            tikTokPreviewVideo.src = vid.videoUrl;
            if (autoPlay) {
                tikTokPreviewVideo.play().catch(() => { });
            }
        }

        // Update Indikator Feed
        if (tikTokFeedIndex) {
            tikTokFeedIndex.textContent = `Reels ${currentReelIndex + 1} / ${reels.length}`;
        }

        // Update Sisi Kanan (Informasi & Kreator)
        if (tikTokMentorName) tikTokMentorName.textContent = vid.mentor || "Hilal Institute";
        if (tikTokMentorHandle) tikTokMentorHandle.textContent = vid.mentorHandle || "@mentor.hhi";
        if (tikTokVideoTitle) tikTokVideoTitle.textContent = vid.title;
        if (tikTokVideoDesc) tikTokVideoDesc.textContent = vid.description || "Microlearning interaktif format 9:16.";
        if (tikTokAudioTitle) tikTokAudioTitle.textContent = vid.audioTitle || ("Audio Asli - " + vid.title);
        if (tikTokLikesCount) tikTokLikesCount.textContent = vid.likes || 856;

        renderTikTokCommentsList(vid);
    }

    // Navigasi Reels (Scroll Down / Next)
    window.nextTikTokReel = function () {
        const reels = getVideosDB();
        if (reels.length <= 1) return;
        if (typeof gsap !== "undefined" && tikTokPreviewVideo) {
            gsap.fromTo(tikTokPreviewVideo, { y: 40, opacity: 0.6 }, { y: 0, opacity: 1, duration: 0.22, ease: "power1.out" });
        }
        loadReelAtIndex(currentReelIndex + 1, true);
    };

    // Navigasi Reels (Scroll Up / Prev)
    window.prevTikTokReel = function () {
        const reels = getVideosDB();
        if (reels.length <= 1) return;
        if (typeof gsap !== "undefined" && tikTokPreviewVideo) {
            gsap.fromTo(tikTokPreviewVideo, { y: -40, opacity: 0.6 }, { y: 0, opacity: 1, duration: 0.22, ease: "power1.out" });
        }
        loadReelAtIndex(currentReelIndex - 1, true);
    };

    // Event Scroll Roda Mouse (Scroll Ala TikTok)
    const tikTokVideoPaneWrap = document.getElementById("tikTokVideoPaneWrap");
    function handleTikTokWheelScroll(e) {
        if (!modalTikTokPreviewPlayer || modalTikTokPreviewPlayer.style.display === "none") return;

        // Jangan scroll video jika kursor sedang di dalam kotak scroll komentar
        if (e.target && (e.target.closest("#tikTokCommentsContainer") || e.target.closest(".tiktok-comments-scroll"))) {
            return;
        }

        e.preventDefault();
        if (wheelDebounceTimer) return;

        if (e.deltaY > 25) {
            nextTikTokReel();
        } else if (e.deltaY < -25) {
            prevTikTokReel();
        }

        wheelDebounceTimer = setTimeout(() => {
            wheelDebounceTimer = null;
        }, 380);
    }

    if (tikTokVideoPaneWrap) {
        tikTokVideoPaneWrap.addEventListener("wheel", handleTikTokWheelScroll, { passive: false });
    }

    // Keyboard Shortcut Player (Panah Atas/Bawah, Spasi, Panah Kiri/Kanan, M, F)
    window.addEventListener("keydown", (e) => {
        if (!modalTikTokPreviewPlayer || modalTikTokPreviewPlayer.style.display === "none") return;
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

        if (e.key === "ArrowDown" || e.key === "PageDown") {
            e.preventDefault();
            nextTikTokReel();
        } else if (e.key === "ArrowUp" || e.key === "PageUp") {
            e.preventDefault();
            prevTikTokReel();
        } else if (e.key === " " || e.code === "Space") {
            e.preventDefault();
            toggleTikTokPlayPause();
        } else if (e.key === "ArrowRight") {
            e.preventDefault();
            if (tikTokPreviewVideo) {
                tikTokPreviewVideo.currentTime = Math.min(tikTokPreviewVideo.currentTime + 5, tikTokPreviewVideo.duration || 0);
            }
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            if (tikTokPreviewVideo) {
                tikTokPreviewVideo.currentTime = Math.max(tikTokPreviewVideo.currentTime - 5, 0);
            }
        } else if (e.key === "m" || e.key === "M") {
            toggleTikTokMute();
        } else if (e.key === "f" || e.key === "F") {
            toggleTikTokFullscreen();
        } else if (e.key === "Escape") {
            closeTikTokPreviewPlayer();
        }
    });

    function renderTikTokCommentsList(vid) {
        if (!tikTokCommentsContainer) return;
        tikTokCommentsContainer.innerHTML = "";

        const comments = vid.comments || [];
        if (tikTokCommentsCount) tikTokCommentsCount.textContent = comments.length;

        if (comments.length === 0) {
            tikTokCommentsContainer.innerHTML = `
                <div style="text-align:center; padding:32px 10px; color:#71717a; font-size:12px;">
                    Belum ada komentar pemahaman. Jadilah yang pertama berkomentar!
                </div>
            `;
            return;
        }

        comments.forEach(c => {
            const row = document.createElement("div");
            row.className = "tiktok-comment-row";
            row.innerHTML = `
                <div class="tiktok-comment-avatar">ðŸ‘¤</div>
                <div style="flex:1;">
                    <div style="font-weight:800; font-size:12px; color:#ffffff;">${escapeHtml(c.user)}</div>
                    <div style="font-size:12px; color:#d4d4d8; margin-top:3px; line-height:1.4;">${escapeHtml(c.text)}</div>
                    <div style="font-size:10px; color:#71717a; margin-top:4px;">${c.time || '18.49'}</div>
                </div>
            `;
            tikTokCommentsContainer.appendChild(row);
        });
    }

    window.toggleTikTokLike = function () {
        if (!activePreviewVideoId) return;
        const reels = getVideosDB();
        const vid = reels.find(v => v.id === activePreviewVideoId);
        if (!vid) return;

        vid.likes = (vid.likes || 0) + 1;
        saveVideosDB(reels);
        if (tikTokLikesCount) tikTokLikesCount.textContent = vid.likes;
        renderExploreModerationGrid();
        showAdminToast("Menyukai Video", "Anda menyukai video microlearning ini â¤ï¸", "success");
    };

    window.copyTikTokVideoLink = function () {
        if (!activePreviewVideoId) return;
        const reels = getVideosDB();
        const vid = reels.find(v => v.id === activePreviewVideoId);
        if (!vid) return;

        navigator.clipboard.writeText(vid.videoUrl).then(() => {
            showAdminToast("Tautan Disalin!", "URL video Cloudinary berhasil disalin ke clipboard.", "success");
        }).catch(() => {
            prompt("Salin URL Video:", vid.videoUrl);
        });
    };

    window.sendTikTokCommentNow = function () {
        if (!activePreviewVideoId || !inputTikTokComment) return;
        const text = inputTikTokComment.value.trim();
        if (!text) return;

        const reels = getVideosDB();
        const vid = reels.find(v => v.id === activePreviewVideoId);
        if (!vid) return;

        if (!vid.comments) vid.comments = [];
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;

        vid.comments.push({
            user: "Super Admin",
            text: text,
            time: timeStr
        });

        saveVideosDB(reels);
        inputTikTokComment.value = "";
        renderTikTokCommentsList(vid);
        renderExploreModerationGrid();
        showAdminToast("Komentar Terkirim", "Komentar pemahaman berhasil ditambahkan ke reels.", "success");
    };

    if (inputTikTokComment) {
        inputTikTokComment.addEventListener("keypress", (e) => {
            if (e.key === "Enter") sendTikTokCommentNow();
        });
    }

    // ================= MODAL UNGGAH VIDEO CLOUDINARY CDN =================
    const modalAdminUploadVideo = document.getElementById("modalAdminUploadVideo");
    const uploadReelTitle = document.getElementById("uploadReelTitle");
    const uploadReelCategory = document.getElementById("uploadReelCategory");
    const uploadReelMentor = document.getElementById("uploadReelMentor");
    const uploadReelDesc = document.getElementById("uploadReelDesc");
    const uploadReelFileInput = document.getElementById("uploadReelFileInput");
    const uploadReelUrlInput = document.getElementById("uploadReelUrlInput");
    const uploadReelProgressWrap = document.getElementById("uploadReelProgressWrap");
    const uploadReelProgressBar = document.getElementById("uploadReelProgressBar");
    const uploadReelPercent = document.getElementById("uploadReelPercent");
    const btnAdminSubmitUploadVideo = document.getElementById("btnAdminSubmitUploadVideo");

    window.openAdminUploadVideoModal = function () {
        if (uploadReelTitle) uploadReelTitle.value = "";
        if (uploadReelDesc) uploadReelDesc.value = "";
        if (uploadReelFileInput) uploadReelFileInput.value = "";
        if (uploadReelUrlInput) uploadReelUrlInput.value = "";
        if (uploadReelProgressWrap) uploadReelProgressWrap.style.display = "none";
        if (modalAdminUploadVideo) {
            modalAdminUploadVideo.style.display = "flex";
            if (typeof gsap !== "undefined") {
                gsap.fromTo(modalAdminUploadVideo.querySelector(".admin-modal-content"), { opacity: 0, scale: 0.94, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" });
            }
        }
    };

    window.closeAdminUploadVideoModal = function () {
        if (modalAdminUploadVideo) modalAdminUploadVideo.style.display = "none";
    };

    if (btnAdminSubmitUploadVideo) {
        btnAdminSubmitUploadVideo.addEventListener("click", async () => {
            const title = uploadReelTitle ? uploadReelTitle.value.trim() : "";
            const category = uploadReelCategory ? uploadReelCategory.value : "Pemrograman Web";
            const mentor = uploadReelMentor ? uploadReelMentor.value : "Hilal Institute";
            const desc = uploadReelDesc ? uploadReelDesc.value.trim() : "";
            const file = uploadReelFileInput && uploadReelFileInput.files[0] ? uploadReelFileInput.files[0] : null;
            const directUrl = uploadReelUrlInput ? uploadReelUrlInput.value.trim() : "";

            if (!title) {
                showAdminToast("Data Belum Lengkap", "Harap isi Judul Video Reels.", "warning");
                return;
            }
            if (!file && !directUrl) {
                showAdminToast("Media Wajib Dipilih", "Pilih berkas video vertikal 9:16 atau tempel URL video Cloudinary.", "warning");
                return;
            }

            btnAdminSubmitUploadVideo.disabled = true;
            btnAdminSubmitUploadVideo.textContent = "â³ Memproses...";

            let finalVideoUrl = directUrl;

            // Upload ke Cloudinary jika ada file
            if (file) {
                if (uploadReelProgressWrap) uploadReelProgressWrap.style.display = "block";
                try {
                    if (typeof CloudService !== "undefined" && typeof CloudService.uploadToCloudinary === "function") {
                        finalVideoUrl = await CloudService.uploadToCloudinary(file, (pct) => {
                            if (uploadReelProgressBar) uploadReelProgressBar.style.width = pct + "%";
                            if (uploadReelPercent) uploadReelPercent.textContent = pct + "%";
                        });
                    } else {
                        throw new Error("CloudService Cloudinary belum siap");
                    }
                } catch (err) {
                    console.error("Gagal upload Cloudinary:", err);
                    btnAdminSubmitUploadVideo.disabled = false;
                    btnAdminSubmitUploadVideo.textContent = "â˜ï¸ Unggah & Simpan";
                    if (uploadReelProgressWrap) uploadReelProgressWrap.style.display = "none";
                    showAdminToast("Gagal Upload ke Cloudinary", err.message || "Periksa koneksi internet Anda lalu coba lagi.", "error");
                    return;
                }
            }

            const newReel = {
                id: "vid_" + Date.now(),
                title: title,
                description: desc,
                category: category,
                mentor: mentor,
                mentorHandle: mentor.includes("Badra") ? "@badra.dev" : mentor.includes("Ahmad") ? "@ahmadsubari" : "@mentor.hhi",
                videoUrl: finalVideoUrl,
                status: "approved",
                moderatedAt: new Date().toISOString(),
                likes: 0,
                audioTitle: "Audio Asli - " + title,
                source: "Cloudinary CDN",
                comments: []
            };

            const reels = getVideosDB();
            reels.unshift(newReel);
            saveVideosDB(reels);

            // Simpan ke Supabase jika tersedia
            if (typeof CloudService !== "undefined" && typeof CloudService.saveVideoToSupabase === "function") {
                CloudService.saveVideoToSupabase(newReel).catch(() => { });
            }

            btnAdminSubmitUploadVideo.disabled = false;
            btnAdminSubmitUploadVideo.textContent = "â˜ï¸ Unggah & Simpan";

            closeAdminUploadVideoModal();
            renderExploreModerationGrid();
            refreshDashboardStats();
            showAdminToast("Video Berhasil Diunggah!", "Konten reels microlearning aktif di Cloudinary & Supabase.", "success");
        });
    }

    // ================= MODAL EDIT INFORMASI VIDEO (LENGKAP DENGAN GANTI VIDEO CLOUDINARY) =================
    const modalAdminEditVideo = document.getElementById("modalAdminEditVideo");
    const editReelId = document.getElementById("editReelId");
    const editReelTitle = document.getElementById("editReelTitle");
    const editReelCategory = document.getElementById("editReelCategory");
    const editReelMentor = document.getElementById("editReelMentor");
    const editReelDesc = document.getElementById("editReelDesc");
    const editReelVideoPreview = document.getElementById("editReelVideoPreview");
    const editReelVideoBadge = document.getElementById("editReelVideoBadge");
    const editReelFileInput = document.getElementById("editReelFileInput");
    const editReelUrlInput = document.getElementById("editReelUrlInput");
    const editReelProgressWrap = document.getElementById("editReelProgressWrap");
    const editReelProgressBar = document.getElementById("editReelProgressBar");
    const editReelPercent = document.getElementById("editReelPercent");
    const btnAdminSaveEditVideo = document.getElementById("btnAdminSaveEditVideo");

    // Event Listener: Live Preview Saat Admin Memilih Berkas Video Baru
    if (editReelFileInput) {
        editReelFileInput.addEventListener("change", (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
                const tempUrl = URL.createObjectURL(file);
                if (editReelVideoPreview) {
                    editReelVideoPreview.src = tempUrl;
                    editReelVideoPreview.load();
                    editReelVideoPreview.play().catch(() => { });
                }
                if (editReelUrlInput) editReelUrlInput.value = "";
                if (editReelVideoBadge) {
                    editReelVideoBadge.innerHTML = '<span style="font-size:8px;">â—</span> Video Baru Terpilih';
                    editReelVideoBadge.style.color = "#f59e0b";
                }
            }
        });
    }

    // Event Listener: Live Preview Saat Admin Mengetik / Menempel URL Video CDN Baru
    if (editReelUrlInput) {
        editReelUrlInput.addEventListener("input", (e) => {
            const val = e.target.value.trim();
            if (val && val.startsWith("http")) {
                if (editReelVideoPreview) {
                    editReelVideoPreview.src = val;
                    editReelVideoPreview.load();
                }
                if (editReelFileInput) editReelFileInput.value = "";
                if (editReelVideoBadge) {
                    editReelVideoBadge.innerHTML = '<span style="font-size:8px;">â—</span> URL Baru Terpasang';
                    editReelVideoBadge.style.color = "#3b82f6";
                }
            }
        });
    }

    window.openAdminEditVideoModal = function (vidId) {
        const reels = getVideosDB();
        const vid = reels.find(v => v.id === vidId);
        if (!vid || !modalAdminEditVideo) return;

        if (editReelId) editReelId.value = vid.id;
        if (editReelTitle) editReelTitle.value = vid.title || "";
        if (editReelCategory) editReelCategory.value = vid.category || "Pemrograman Web";
        if (editReelMentor) editReelMentor.value = vid.mentor || "Hilal Institute";
        if (editReelDesc) editReelDesc.value = vid.description || "";
        if (editReelUrlInput) editReelUrlInput.value = vid.videoUrl || "";
        if (editReelFileInput) editReelFileInput.value = "";

        if (editReelVideoPreview) {
            editReelVideoPreview.src = vid.videoUrl || "";
            editReelVideoPreview.load();
        }

        if (editReelVideoBadge) {
            editReelVideoBadge.innerHTML = '<span style="font-size:8px;">â—</span> Video Aktif';
            editReelVideoBadge.style.color = "#10b981";
        }

        if (editReelProgressWrap) editReelProgressWrap.style.display = "none";
        if (editReelProgressBar) editReelProgressBar.style.width = "0%";
        if (editReelPercent) editReelPercent.textContent = "0%";

        if (btnAdminSaveEditVideo) {
            btnAdminSaveEditVideo.disabled = false;
            btnAdminSaveEditVideo.innerHTML = '<span>ðŸ’¾</span><span>Simpan Perubahan</span>';
        }

        modalAdminEditVideo.style.display = "flex";
        if (typeof gsap !== "undefined") {
            gsap.fromTo(modalAdminEditVideo.querySelector(".admin-modal-content"), { opacity: 0, scale: 0.94, y: 15 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" });
        }
    };

    window.closeAdminEditVideoModal = function () {
        if (editReelVideoPreview) {
            editReelVideoPreview.pause();
        }
        if (modalAdminEditVideo) modalAdminEditVideo.style.display = "none";
    };

    if (btnAdminSaveEditVideo) {
        btnAdminSaveEditVideo.addEventListener("click", async () => {
            const reels = getVideosDB();
            const vid = reels.find(v => v.id === editReelId.value);
            if (!vid) return;

            const newTitle = editReelTitle ? editReelTitle.value.trim() : "";
            if (!newTitle) {
                showAdminToast("Data Belum Lengkap", "Judul video tidak boleh kosong!", "warning");
                return;
            }

            const newCategory = editReelCategory ? editReelCategory.value : vid.category;
            const newMentor = editReelMentor ? editReelMentor.value : vid.mentor;
            const newDesc = editReelDesc ? editReelDesc.value.trim() : vid.description;
            const newFile = editReelFileInput && editReelFileInput.files ? editReelFileInput.files[0] : null;
            const newDirectUrl = editReelUrlInput ? editReelUrlInput.value.trim() : "";

            let finalVideoUrl = vid.videoUrl;

            // Jika ada berkas video baru yang diunggah
            if (newFile) {
                btnAdminSaveEditVideo.disabled = true;
                btnAdminSaveEditVideo.innerHTML = '<span>â³</span><span>Mengunggah Video ke CDN...</span>';
                if (editReelProgressWrap) editReelProgressWrap.style.display = "block";

                try {
                    if (typeof CloudService !== "undefined" && typeof CloudService.uploadToCloudinary === "function") {
                        finalVideoUrl = await CloudService.uploadToCloudinary(newFile, (pct) => {
                            if (editReelProgressBar) editReelProgressBar.style.width = pct + "%";
                            if (editReelPercent) editReelPercent.textContent = pct + "%";
                        });
                    } else {
                        throw new Error("CloudService Cloudinary belum siap");
                    }
                } catch (err) {
                    console.error("Upload Cloudinary gagal:", err);
                    btnAdminSaveEditVideo.disabled = false;
                    btnAdminSaveEditVideo.innerHTML = '<span>ðŸ’¾</span><span>Simpan Perubahan</span>';
                    if (editReelProgressWrap) editReelProgressWrap.style.display = "none";
                    showAdminToast("Gagal Upload Cloudinary", err.message || "Gagal mengganti video ke Cloudinary CDN.", "error");
                    return;
                }
                btnAdminSaveEditVideo.disabled = false;
                btnAdminSaveEditVideo.innerHTML = '<span>ðŸ’¾</span><span>Simpan Perubahan</span>';
            } else if (newDirectUrl && newDirectUrl !== vid.videoUrl) {
                // Jika admin mengganti URL video secara manual
                finalVideoUrl = newDirectUrl;
            }

            // Perbarui data video
            vid.title = newTitle;
            vid.category = newCategory;
            vid.mentor = newMentor;
            vid.mentorHandle = newMentor.includes("Badra") ? "@badra.dev" : newMentor.includes("Ahmad") ? "@ahmadsubari" : "@mentor.hhi";
            vid.description = newDesc;
            vid.videoUrl = finalVideoUrl;
            vid.audioTitle = "Audio Asli - " + newTitle;

            saveVideosDB(reels);

            // Sinkronisasi update ke Supabase (termasuk kolom video_url)
            if (typeof CloudService !== "undefined" && typeof CloudService.updateVideoInSupabase === "function") {
                CloudService.updateVideoInSupabase(vid.id, vid.title, vid.description, vid.videoUrl).catch(() => { });
            }

            closeAdminEditVideoModal();
            renderExploreModerationGrid();
            refreshDashboardStats();
            showAdminToast("Video Diperbarui!", `Konten video "${vid.title}" berhasil diganti dan disimpan ke sistem.`, "success");
        });
    }

    // ================= HAPUS VIDEO REELS (MODAL ELEGAN) =================
    window.promptDeleteReel = function (vidId) {
        openModalConfirmDeleteReel(vidId);
    };

    // ================= 9. TAB KONFIGURASI CLOUD & SISTEM (PENGATURAN WEBSITE & SISTEM) =================
    const cfgAppName = document.getElementById("cfgAppName");
    const cfgCloudinaryName = document.getElementById("cfgCloudinaryName");
    const cfgCloudinaryPreset = document.getElementById("cfgCloudinaryPreset");
    const cfgSupabaseUrl = document.getElementById("cfgSupabaseUrl");
    const cfgSupabaseKey = document.getElementById("cfgSupabaseKey");
    const cfgGoogleAnalyticsId = document.getElementById("cfgGoogleAnalyticsId");
    const cfgMetaPixelId = document.getElementById("cfgMetaPixelId");
    const btnAdminSaveCloudConfig = document.getElementById("btnAdminSaveCloudConfig");
    const btnAdminSaveAllConfig = document.getElementById("btnAdminSaveAllConfig");

    // Elemen Input Konfigurasi Website
    const cfgSiteName = document.getElementById("cfgSiteName");
    const cfgSiteDesc = document.getElementById("cfgSiteDesc");
    const countSiteDesc = document.getElementById("countSiteDesc");
    const imgPreviewLogo = document.getElementById("imgPreviewLogo");
    const imgPreviewFavicon = document.getElementById("imgPreviewFavicon");
    const btnTriggerUploadLogo = document.getElementById("btnTriggerUploadLogo");
    const btnResetLogo = document.getElementById("btnResetLogo");
    const fileUploadLogo = document.getElementById("fileUploadLogo");
    const btnTriggerUploadFavicon = document.getElementById("btnTriggerUploadFavicon");
    const btnResetFavicon = document.getElementById("btnResetFavicon");
    const fileUploadFavicon = document.getElementById("fileUploadFavicon");
    const cfgColorSwatch = document.getElementById("cfgColorSwatch");
    const cfgColorHex = document.getElementById("cfgColorHex");
    const cfgColorPicker = document.getElementById("cfgColorPicker");

    // Maintenance Toggles & Badge
    const toggleMainMaintenance = document.getElementById("toggleMainMaintenance");
    const toggleCardMaintenance = document.getElementById("toggleCardMaintenance");
    const badgeMaintTopStatus = document.getElementById("badgeMaintTopStatus");
    const cfgMaintMessage = document.getElementById("cfgMaintMessage");
    const countMaintMessage = document.getElementById("countMaintMessage");
    const cfgLivePreviewMaintText = document.getElementById("cfgLivePreviewMaintText");

    // Feature Toggles (Dual View Sync)
    const toggleRegisterSite = document.getElementById("toggleRegisterSite");
    const toggleRegisterCard = document.getElementById("toggleRegisterCard");
    const toggleEmailNotifSite = document.getElementById("toggleEmailNotifSite");
    const toggleEmailNotifCard = document.getElementById("toggleEmailNotifCard");
    const toggleDiscussionSite = document.getElementById("toggleDiscussionSite");
    const toggleDiscussionCard = document.getElementById("toggleDiscussionCard");
    const toggleGoogleAnalytics = document.getElementById("toggleGoogleAnalytics");
    const toggleMetaPixel = document.getElementById("toggleMetaPixel");

    // SEO Meta & Keywords
    const cfgMetaDesc = document.getElementById("cfgMetaDesc");
    const countMetaDesc = document.getElementById("countMetaDesc");
    const cfgKeywordsTagBox = document.getElementById("cfgKeywordsTagBox");
    const cfgKeywordInput = document.getElementById("cfgKeywordInput");

    // Kontak & Operasional
    const cfgAdminEmail = document.getElementById("cfgAdminEmail");
    const cfgAdminPhone = document.getElementById("cfgAdminPhone");
    const cfgAdminAddress = document.getElementById("cfgAdminAddress");
    const cfgAccessDuration = document.getElementById("cfgAccessDuration");
    const btnAddSocialLink = document.getElementById("btnAddSocialLink");

    // Subtabs & Modal
    const cfgSubtabBtns = document.querySelectorAll(".cfg-subtab-btn");
    const panelSubtabWebsite = document.getElementById("panelSubtabWebsite");
    const panelSubtabKontak = document.getElementById("panelSubtabKontak");
    const panelSubtabFitur = document.getElementById("panelSubtabFitur");
    const panelSubtabMaintenance = document.getElementById("panelSubtabMaintenance");
    const panelSubtabCrud = document.getElementById("panelSubtabCrud");
    const btnGoToCrudSubtab = document.getElementById("btnGoToCrudSubtab");
    const cfgHeaderSubtitle = document.getElementById("cfgHeaderSubtitle");
    const modalKelolaIntegrasi = document.getElementById("modalKelolaIntegrasi");
    const btnOpenModalIntegrasi = document.getElementById("btnOpenModalIntegrasi");
    const btnCloseModalIntegrasi = document.getElementById("btnCloseModalIntegrasi");
    const btnCancelModalIntegrasi = document.getElementById("btnCancelModalIntegrasi");

    // Penyimpanan Konfigurasi Website (localStorage key: hhi_website_config)
    const WEBSITE_CONFIG_KEY = "hhi_website_config";
    const DEFAULT_WEBSITE_CONFIG = {
        siteName: "HHI Academy",
        siteDesc: "Platform pembelajaran digital untuk mencetak generasi pemimpin Indonesia yang berintegritas.",
        logoUrl: "../logo_hilal_yellow.png",
        faviconUrl: "../logo_hilal_yellow.png",
        primaryColor: "#2563EB",
        maintenanceMode: true,
        maintenanceMessage: "HHI Academy sedang menjalani pemeliharaan sistem. Silakan kembali beberapa saat lagi.",
        allowRegistration: true,
        emailNotification: true,
        allowDiscussion: true,
        metaDescription: "HHI Academy - Belajar, Berkarya, dan Berdampak untuk Indonesia.",
        keywords: ["HHI Academy", "Pendidikan", "Kepemimpinan"],
        adminEmail: "admin@hhi.academy",
        adminPhone: "0812-3456-7890",
        adminAddress: "Jl. Pendidikan No. 123, Indramayu, Jawa Barat",
        socialLinks: {
            youtube: "https://youtube.com",
            instagram: "https://instagram.com",
            facebook: "https://facebook.com",
            x: "https://x.com"
        },
        learningMode: "public",
        accessDuration: "forever",
        googleAnalytics: true,
        googleAnalyticsId: "G-HHIACADEMY",
        metaPixel: false,
        metaPixelId: "123456789012"
    };

    let currentKeywords = [...DEFAULT_WEBSITE_CONFIG.keywords];

    // Fungsi Ambil Konfigurasi dari LocalStorage
    function getWebsiteConfig() {
        try {
            const raw = localStorage.getItem(WEBSITE_CONFIG_KEY);
            if (!raw) return { ...DEFAULT_WEBSITE_CONFIG };
            const parsed = JSON.parse(raw);
            return { ...DEFAULT_WEBSITE_CONFIG, ...parsed };
        } catch (e) {
            return { ...DEFAULT_WEBSITE_CONFIG };
        }
    }

    // Fungsi Render Tag Keyword Pills
    function renderKeywordTags() {
        if (!cfgKeywordsTagBox) return;
        // Hapus pill lama tapi biarkan input field tetap ada
        const existingPills = cfgKeywordsTagBox.querySelectorAll(".cfg-tag-pill");
        existingPills.forEach(p => p.remove());

        currentKeywords.forEach(kw => {
            const pill = document.createElement("span");
            pill.className = "cfg-tag-pill";
            pill.innerHTML = `${escapeHtml(kw)} <button type="button" class="btn-tag-remove" data-tag="${escapeHtml(kw)}">Ã—</button>`;

            const btnRemove = pill.querySelector(".btn-tag-remove");
            btnRemove.addEventListener("click", () => {
                currentKeywords = currentKeywords.filter(k => k !== kw);
                renderKeywordTags();
            });

            if (cfgKeywordInput) {
                cfgKeywordsTagBox.insertBefore(pill, cfgKeywordInput);
            } else {
                cfgKeywordsTagBox.appendChild(pill);
            }
        });
    }

    // Fungsi Update Status Badge & Toggles Maintenance
    function updateMaintenanceStatusUI(isActive) {
        if (toggleMainMaintenance) toggleMainMaintenance.checked = isActive;
        if (toggleCardMaintenance) toggleCardMaintenance.checked = isActive;

        if (badgeMaintTopStatus) {
            if (isActive) {
                badgeMaintTopStatus.className = "cfg-status-pill active";
                badgeMaintTopStatus.innerHTML = '<span class="cfg-dot">â—</span> Aktif';
            } else {
                badgeMaintTopStatus.className = "cfg-status-pill";
                badgeMaintTopStatus.innerHTML = '<span class="cfg-dot">â—‹</span> Nonaktif';
            }
        }
    }


    function getPlatformIcon(plat) {
        const p = (plat || "").toLowerCase();
        if (p.includes("yt") || p.includes("youtube")) return "ðŸŽ¬";
        if (p.includes("ig") || p.includes("instagram")) return "ðŸ“¸";
        if (p.includes("fb") || p.includes("facebook")) return "ðŸ‘¥";
        if (p.includes("x") || p.includes("twitter")) return "ðŸ¦";
        if (p.includes("tiktok")) return "ðŸŽµ";
        if (p.includes("linkedin")) return "ðŸ’¼";
        if (p.includes("wa") || p.includes("whatsapp")) return "ðŸ’¬";
        return "ðŸŒ";
    }

    function renderActiveSocialPills() {
        const list = document.getElementById("cfgSocialPillsList");
        if (!list) return;
        const cfg = getWebsiteConfig();
        const socials = cfg.socialLinks || {};
        const entries = Object.entries(socials);
        if (entries.length === 0) {
            list.innerHTML = '<div style="font-size:12px; color:var(--text-muted); padding:10px 0;">Belum ada akun media sosial tersambung. Klik \"+ Kelola Tautan\" untuk menambahkan.</div>';
            return;
        }
        list.innerHTML = entries.map(([plat, url]) => `
            <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:10px 14px; box-shadow:var(--shadow-sm);">
                <div style="display:flex; align-items:center; gap:10px; overflow:hidden;">
                    <span style="font-size:16px;">${getPlatformIcon(plat)}</span>
                    <div style="overflow:hidden;">
                        <div style="font-weight:800; font-size:12.5px; text-transform:capitalize; color:var(--text-main);">${escapeHtml(plat)}</div>
                        <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="font-size:11px; color:#2563eb; text-decoration:none; max-width:280px; overflow:hidden; text-overflow:ellipsis; display:block;">${escapeHtml(url)}</a>
                    </div>
                </div>
                <span style="font-size:10px; font-weight:800; color:#10b981; background:rgba(16,185,129,0.12); padding:3px 8px; border-radius:999px; white-space:nowrap;">â— Tersambung</span>
            </div>
        `).join("");
    }

    // Fungsi Memuat Semua Input Konfigurasi
    function loadWebsiteConfig() {
        const cfg = getWebsiteConfig();

        // 1. Informasi Website
        if (cfgSiteName) cfgSiteName.value = cfg.siteName || "";
        if (cfgSiteDesc) {
            cfgSiteDesc.value = cfg.siteDesc || "";
            if (countSiteDesc) countSiteDesc.textContent = (cfg.siteDesc || "").length;
        }
        if (imgPreviewLogo) imgPreviewLogo.src = cfg.logoUrl || "../logo_hilal_yellow.png";
        if (imgPreviewFavicon) imgPreviewFavicon.src = cfg.faviconUrl || "../logo_hilal_yellow.png";

        // Warna
        if (cfgColorHex) cfgColorHex.value = cfg.primaryColor || "#2563EB";
        if (cfgColorPicker) cfgColorPicker.value = cfg.primaryColor || "#2563EB";
        if (cfgColorSwatch) cfgColorSwatch.style.backgroundColor = cfg.primaryColor || "#2563EB";

        // 2. Maintenance
        updateMaintenanceStatusUI(Boolean(cfg.maintenanceMode));
        if (cfgMaintMessage) {
            cfgMaintMessage.value = cfg.maintenanceMessage || "";
            if (countMaintMessage) countMaintMessage.textContent = (cfg.maintenanceMessage || "").length;
        }
        if (cfgLivePreviewMaintText) {
            cfgLivePreviewMaintText.textContent = cfg.maintenanceMessage || "Website sedang dalam pemeliharaan.";
        }

        // 3. Toggles Fitur
        if (toggleRegisterSite) toggleRegisterSite.checked = Boolean(cfg.allowRegistration);
        if (toggleRegisterCard) toggleRegisterCard.checked = Boolean(cfg.allowRegistration);
        if (toggleEmailNotifSite) toggleEmailNotifSite.checked = Boolean(cfg.emailNotification);
        if (toggleEmailNotifCard) toggleEmailNotifCard.checked = Boolean(cfg.emailNotification);
        if (toggleDiscussionSite) toggleDiscussionSite.checked = Boolean(cfg.allowDiscussion);
        if (toggleDiscussionCard) toggleDiscussionCard.checked = Boolean(cfg.allowDiscussion);

        // 4. Integrasi Layanan Toggles & IDs
        if (toggleGoogleAnalytics) toggleGoogleAnalytics.checked = Boolean(cfg.googleAnalytics);
        if (toggleMetaPixel) toggleMetaPixel.checked = Boolean(cfg.metaPixel);
        if (cfgGoogleAnalyticsId) cfgGoogleAnalyticsId.value = cfg.googleAnalyticsId || "G-HHIACADEMY";
        if (cfgMetaPixelId) cfgMetaPixelId.value = cfg.metaPixelId || "123456789012";

        // 5. SEO
        if (cfgMetaDesc) {
            cfgMetaDesc.value = cfg.metaDescription || "";
            if (countMetaDesc) countMetaDesc.textContent = (cfg.metaDescription || "").length;
        }
        currentKeywords = Array.isArray(cfg.keywords) ? [...cfg.keywords] : [...DEFAULT_WEBSITE_CONFIG.keywords];
        renderKeywordTags();

        // 6. Kontak & Mode Operasional
        if (cfgAdminEmail) cfgAdminEmail.value = cfg.adminEmail || "admin@hhi.academy";
        if (cfgAdminPhone) cfgAdminPhone.value = cfg.adminPhone || "0812-3456-7890";
        if (cfgAdminAddress) cfgAdminAddress.value = cfg.adminAddress || "Jl. Pendidikan No. 123, Indramayu, Jawa Barat";
        if (cfgAccessDuration) cfgAccessDuration.value = cfg.accessDuration || "forever";

        const radioLearningModes = document.querySelectorAll('input[name="cfgLearningMode"]');
        radioLearningModes.forEach(r => {
            r.checked = (r.value === (cfg.learningMode || "public"));
        });

        // 7. Cloudinary & Supabase Kredensial (Tetap kompatibel dengan backend CloudService)
        loadCloudConfigInputs();
        renderActiveSocialPills();
    }

    // Kompatibilitas Sistem Lama: Memuat Kredensial Supabase & Cloudinary
    function loadCloudConfigInputs() {
        if (typeof CloudService !== "undefined" && typeof CloudService.getConfig === "function") {
            const c = CloudService.getConfig();
            if (cfgCloudinaryName) cfgCloudinaryName.value = c.cloudinaryName || "";
            if (cfgCloudinaryPreset) cfgCloudinaryPreset.value = c.cloudinaryPreset || "";
            if (cfgSupabaseUrl) cfgSupabaseUrl.value = c.supabaseUrl || "";
            if (cfgSupabaseKey) cfgSupabaseKey.value = c.supabaseKey || "";
        } else if (typeof CloudConfig !== "undefined") {
            const c = CloudConfig.get();
            if (cfgCloudinaryName) cfgCloudinaryName.value = c.cloudinaryCloudName || "";
            if (cfgCloudinaryPreset) cfgCloudinaryPreset.value = c.cloudinaryUploadPreset || "";
            if (cfgSupabaseUrl) cfgSupabaseUrl.value = c.supabaseUrl || "";
            if (cfgSupabaseKey) cfgSupabaseKey.value = c.supabaseAnonKey || "";
        }
    }

    // Event Listener: Subtab Switching (5 Dedicated Panels)
    cfgSubtabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            cfgSubtabBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const targetSubtab = btn.getAttribute("data-subtab");

            if (panelSubtabWebsite) panelSubtabWebsite.style.display = "none";
            if (panelSubtabKontak) panelSubtabKontak.style.display = "none";
            if (panelSubtabFitur) panelSubtabFitur.style.display = "none";
            if (panelSubtabMaintenance) panelSubtabMaintenance.style.display = "none";
            if (panelSubtabCrud) panelSubtabCrud.style.display = "none";

            if (targetSubtab === "subtabWebsite") {
                if (panelSubtabWebsite) panelSubtabWebsite.style.display = "flex";
                if (cfgHeaderSubtitle) {
                    cfgHeaderSubtitle.textContent = "Kelola identitas website, informasi publik, logo, dan kata kunci SEO.";
                }
            } else if (targetSubtab === "subtabKontak") {
                if (panelSubtabKontak) panelSubtabKontak.style.display = "flex";
                if (cfgHeaderSubtitle) {
                    cfgHeaderSubtitle.textContent = "Kelola informasi kontak lembaga dan tautan media sosial resmi HHI Academy.";
                }
                renderActiveSocialPills();
            } else if (targetSubtab === "subtabFitur") {
                if (panelSubtabFitur) panelSubtabFitur.style.display = "flex";
                if (cfgHeaderSubtitle) {
                    cfgHeaderSubtitle.textContent = "Atur modul fitur platform, mode pembelajaran, dan analitik.";
                }
            } else if (targetSubtab === "subtabMaintenance") {
                if (panelSubtabMaintenance) panelSubtabMaintenance.style.display = "flex";
                if (cfgHeaderSubtitle) {
                    cfgHeaderSubtitle.textContent = "Aktifkan mode pemeliharaan dan kustomisasi pesan untuk peserta.";
                }
            } else if (targetSubtab === "subtabCrud") {
                if (panelSubtabCrud) panelSubtabCrud.style.display = "flex";
                if (cfgHeaderSubtitle) {
                    cfgHeaderSubtitle.textContent = "Kelola, tambah, perbarui, dan pantau integrasi layanan cloud & API (CRUD).";
                }
                renderCrudServicesTable();
            }
        });
    });

    // Pintasan Langsung ke Subtab CRUD dari Kartu Fitur & Integrasi
    if (btnGoToCrudSubtab) {
        btnGoToCrudSubtab.addEventListener("click", () => {
            const btnCrud = document.getElementById("btnSubtabCrud");
            if (btnCrud) btnCrud.click();
        });
    }

    // Event Listener: Sinkronisasi Toggles Maintenance
    if (toggleMainMaintenance) {
        toggleMainMaintenance.addEventListener("change", (e) => {
            updateMaintenanceStatusUI(e.target.checked);
        });
    }
    if (toggleCardMaintenance) {
        toggleCardMaintenance.addEventListener("change", (e) => {
            updateMaintenanceStatusUI(e.target.checked);
        });
    }

    // Event Listener: Sinkronisasi Toggles Fitur
    if (toggleRegisterSite && toggleRegisterCard) {
        toggleRegisterSite.addEventListener("change", (e) => toggleRegisterCard.checked = e.target.checked);
        toggleRegisterCard.addEventListener("change", (e) => toggleRegisterSite.checked = e.target.checked);
    }
    if (toggleEmailNotifSite && toggleEmailNotifCard) {
        toggleEmailNotifSite.addEventListener("change", (e) => toggleEmailNotifCard.checked = e.target.checked);
        toggleEmailNotifCard.addEventListener("change", (e) => toggleEmailNotifSite.checked = e.target.checked);
    }
    if (toggleDiscussionSite && toggleDiscussionCard) {
        toggleDiscussionSite.addEventListener("change", (e) => toggleDiscussionCard.checked = e.target.checked);
        toggleDiscussionCard.addEventListener("change", (e) => toggleDiscussionSite.checked = e.target.checked);
    }

    // Event Listener: Karakter Counter Dinamis
    if (cfgSiteDesc && countSiteDesc) {
        cfgSiteDesc.addEventListener("input", () => {
            countSiteDesc.textContent = cfgSiteDesc.value.length;
        });
    }
    if (cfgMetaDesc && countMetaDesc) {
        cfgMetaDesc.addEventListener("input", () => {
            countMetaDesc.textContent = cfgMetaDesc.value.length;
        });
    }
    if (cfgMaintMessage && countMaintMessage) {
        cfgMaintMessage.addEventListener("input", () => {
            countMaintMessage.textContent = cfgMaintMessage.value.length;
            if (cfgLivePreviewMaintText) {
                cfgLivePreviewMaintText.textContent = cfgMaintMessage.value || "Website sedang dalam pemeliharaan.";
            }
        });
    }

    // Event Listener: Color Picker Sync
    if (cfgColorPicker && cfgColorHex && cfgColorSwatch) {
        cfgColorPicker.addEventListener("input", (e) => {
            const val = e.target.value.toUpperCase();
            cfgColorHex.value = val;
            cfgColorSwatch.style.backgroundColor = val;
        });
        cfgColorHex.addEventListener("input", (e) => {
            let val = e.target.value.trim();
            if (val && !val.startsWith("#")) val = "#" + val;
            if (/^#[0-9A-F]{6}$/i.test(val)) {
                cfgColorPicker.value = val;
                cfgColorSwatch.style.backgroundColor = val;
            }
        });
    }

    // Event Listener: Upload & Reset Logo
    if (btnTriggerUploadLogo && fileUploadLogo) {
        btnTriggerUploadLogo.addEventListener("click", () => fileUploadLogo.click());
        fileUploadLogo.addEventListener("change", (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
                if (file.size > 2 * 1024 * 1024) {
                    showAdminToast("File Terlalu Besar", "Ukuran file logo maksimal 2MB.", "warning");
                    return;
                }
                const reader = new FileReader();
                reader.onload = (re) => {
                    if (imgPreviewLogo) imgPreviewLogo.src = re.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    if (btnResetLogo && imgPreviewLogo) {
        btnResetLogo.addEventListener("click", () => {
            imgPreviewLogo.src = "../logo_hilal_yellow.png";
        });
    }

    // Event Listener: Upload & Reset Favicon
    if (btnTriggerUploadFavicon && fileUploadFavicon) {
        btnTriggerUploadFavicon.addEventListener("click", () => fileUploadFavicon.click());
        fileUploadFavicon.addEventListener("change", (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (re) => {
                    if (imgPreviewFavicon) imgPreviewFavicon.src = re.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    if (btnResetFavicon && imgPreviewFavicon) {
        btnResetFavicon.addEventListener("click", () => {
            imgPreviewFavicon.src = "../logo_hilal_yellow.png";
        });
    }

    // Event Listener: Input Tag Keyword
    if (cfgKeywordInput) {
        cfgKeywordInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                const val = cfgKeywordInput.value.replace(/,/g, "").trim();
                if (val && !currentKeywords.includes(val)) {
                    currentKeywords.push(val);
                    renderKeywordTags();
                }
                cfgKeywordInput.value = "";
            }
        });
    }

// Listener btnAddSocialLink didelegasikan ke modalCrudSocial

    // Event Listener: Modal Kelola Integrasi
    if (btnOpenModalIntegrasi && modalKelolaIntegrasi) {
        btnOpenModalIntegrasi.addEventListener("click", () => {
            modalKelolaIntegrasi.style.display = "flex";
        });
    }
    if (btnCloseModalIntegrasi && modalKelolaIntegrasi) {
        btnCloseModalIntegrasi.addEventListener("click", () => {
            modalKelolaIntegrasi.style.display = "none";
        });
    }
    if (btnCancelModalIntegrasi && modalKelolaIntegrasi) {
        btnCancelModalIntegrasi.addEventListener("click", () => {
            modalKelolaIntegrasi.style.display = "none";
        });
    }

    // Simpan Konfigurasi Cloud & Integrasi Pihak Ketiga (Modal)
    if (btnAdminSaveCloudConfig) {
        btnAdminSaveCloudConfig.addEventListener("click", () => {
            const cName = cfgCloudinaryName ? cfgCloudinaryName.value.trim() : "";
            const cPreset = cfgCloudinaryPreset ? cfgCloudinaryPreset.value.trim() : "";
            const sUrl = cfgSupabaseUrl ? cfgSupabaseUrl.value.trim() : "";
            const sKey = cfgSupabaseKey ? cfgSupabaseKey.value.trim() : "";

            // Simpan ke CloudService
            if (typeof CloudService !== "undefined" && typeof CloudService.saveConfig === "function") {
                CloudService.saveConfig({
                    cloudinaryName: cName,
                    cloudinaryPreset: cPreset,
                    supabaseUrl: sUrl,
                    supabaseKey: sKey,
                    useCloud: true
                });
            }

            // Simpan ke CloudConfig fallback jika ada
            if (typeof CloudConfig !== "undefined" && typeof CloudConfig.set === "function") {
                CloudConfig.set({
                    cloudinaryCloudName: cName,
                    cloudinaryUploadPreset: cPreset,
                    supabaseUrl: sUrl,
                    supabaseKey: sKey
                });
            }

            // Simpan juga analytics IDs ke Website Config
            const existing = getWebsiteConfig();
            existing.googleAnalyticsId = cfgGoogleAnalyticsId ? cfgGoogleAnalyticsId.value.trim() : existing.googleAnalyticsId;
            existing.metaPixelId = cfgMetaPixelId ? cfgMetaPixelId.value.trim() : existing.metaPixelId;
            localStorage.setItem(WEBSITE_CONFIG_KEY, JSON.stringify(existing));

            if (modalKelolaIntegrasi) modalKelolaIntegrasi.style.display = "none";
            showAdminToast("Integrasi Tersimpan!", "Kredensial Cloudinary, Supabase, dan Analytics berhasil diperbarui secara aman.", "success");
        });
    }

    // ================= TOMBOL UTAMA: SIMPAN SEMUA PERUBAHAN =================
    if (btnAdminSaveAllConfig) {
        btnAdminSaveAllConfig.addEventListener("click", () => {
            const selectedRadioMode = document.querySelector('input[name="cfgLearningMode"]:checked');

            const updatedConfig = {
                siteName: cfgSiteName ? cfgSiteName.value.trim() : "HHI Academy",
                siteDesc: cfgSiteDesc ? cfgSiteDesc.value.trim() : "",
                logoUrl: imgPreviewLogo ? imgPreviewLogo.src : "../logo_hilal_yellow.png",
                faviconUrl: imgPreviewFavicon ? imgPreviewFavicon.src : "../logo_hilal_yellow.png",
                primaryColor: cfgColorHex ? cfgColorHex.value.trim() : "#2563EB",
                maintenanceMode: toggleMainMaintenance ? toggleMainMaintenance.checked : true,
                maintenanceMessage: cfgMaintMessage ? cfgMaintMessage.value.trim() : "",
                allowRegistration: toggleRegisterSite ? toggleRegisterSite.checked : true,
                emailNotification: toggleEmailNotifSite ? toggleEmailNotifSite.checked : true,
                allowDiscussion: toggleDiscussionSite ? toggleDiscussionSite.checked : true,
                metaDescription: cfgMetaDesc ? cfgMetaDesc.value.trim() : "",
                keywords: [...currentKeywords],
                adminEmail: cfgAdminEmail ? cfgAdminEmail.value.trim() : "admin@hhi.academy",
                adminPhone: cfgAdminPhone ? cfgAdminPhone.value.trim() : "0812-3456-7890",
                adminAddress: cfgAdminAddress ? cfgAdminAddress.value.trim() : "",
                socialLinks: (getWebsiteConfig().socialLinks) || DEFAULT_WEBSITE_CONFIG.socialLinks,
                learningMode: selectedRadioMode ? selectedRadioMode.value : "public",
                accessDuration: cfgAccessDuration ? cfgAccessDuration.value : "forever",
                googleAnalytics: toggleGoogleAnalytics ? toggleGoogleAnalytics.checked : true,
                googleAnalyticsId: cfgGoogleAnalyticsId ? cfgGoogleAnalyticsId.value.trim() : "G-HHIACADEMY",
                metaPixel: toggleMetaPixel ? toggleMetaPixel.checked : false,
                metaPixelId: cfgMetaPixelId ? cfgMetaPixelId.value.trim() : "123456789012"
            };

            // Simpan ke LocalStorage
            localStorage.setItem(WEBSITE_CONFIG_KEY, JSON.stringify(updatedConfig));

            // Simpan juga Cloudinary & Supabase jika ada di modal
            if (cfgCloudinaryName && cfgSupabaseUrl) {
                const cName = cfgCloudinaryName.value.trim();
                const cPreset = cfgCloudinaryPreset ? cfgCloudinaryPreset.value.trim() : "";
                const sUrl = cfgSupabaseUrl.value.trim();
                const sKey = cfgSupabaseKey ? cfgSupabaseKey.value.trim() : "";

                if (typeof CloudService !== "undefined" && typeof CloudService.saveConfig === "function") {
                    CloudService.saveConfig({
                        cloudinaryName: cName,
                        cloudinaryPreset: cPreset,
                        supabaseUrl: sUrl,
                        supabaseKey: sKey,
                        useCloud: true
                    });
                }
            }

            // Tampilkan Notifikasi Sukses Sesuai Standar Admin
            showAdminToast(
                "Pengaturan Berhasil Disimpan!",
                "Seluruh konfigurasi website dan sistem HHI Academy telah diperbarui dan aktif.",
                "success"
            );
        });
    }

    // ================= FITUR CRUD LAYANAN CLOUD & API (CREATE, READ, UPDATE, DELETE) =================
    const CRUD_SERVICES_KEY = "hhi_cloud_services_crud";
    const DEFAULT_CRUD_SERVICES = [
        {
            id: "srv_supabase_1",
            name: "Supabase Master Database",
            provider: "Supabase",
            category: "database",
            endpoint: "https://yqsdzobpntwxyhjlxcrh.supabase.co",
            apiKey: "sb_publishable_eULSdR8hp3wplh5u06elSQ_vC_Nf_Rj",
            secret: "sb_secret_master_backend_service_key",
            status: true,
            updatedAt: "24 Nov 2026"
        },
        {
            id: "srv_cloudinary_2",
            name: "Cloudinary Video & Media CDN",
            provider: "Cloudinary",
            category: "storage",
            endpoint: "f8yfccb6",
            apiKey: "hhi_academy_imy",
            secret: "preset_hhi_master_cloud",
            status: true,
            updatedAt: "24 Nov 2026"
        },
        {
            id: "srv_ga4_3",
            name: "Google Analytics 4 Tracking",
            provider: "Google",
            category: "analytics",
            endpoint: "https://analytics.google.com",
            apiKey: "G-HHIACADEMY",
            secret: "secret_ga4_measurement_api",
            status: true,
            updatedAt: "24 Nov 2026"
        },
        {
            id: "srv_meta_4",
            name: "Meta Pixel Ad Tracking",
            provider: "Meta",
            category: "analytics",
            endpoint: "https://business.facebook.com",
            apiKey: "123456789012",
            secret: "",
            status: false,
            updatedAt: "24 Nov 2026"
        },
        {
            id: "srv_midtrans_5",
            name: "Midtrans Payment Gateway",
            provider: "Midtrans",
            category: "payment",
            endpoint: "https://app.sandbox.midtrans.com/snap/v1",
            apiKey: "SB-Mid-client-8hF7vKl290QW",
            secret: "SB-Mid-server-xX99Lm01Pq",
            status: true,
            updatedAt: "24 Nov 2026"
        }
    ];

    // Ambil Data CRUD Layanan dari LocalStorage
    function getCrudServices() {
        try {
            const raw = localStorage.getItem(CRUD_SERVICES_KEY);
            if (!raw) {
                localStorage.setItem(CRUD_SERVICES_KEY, JSON.stringify(DEFAULT_CRUD_SERVICES));
                return [...DEFAULT_CRUD_SERVICES];
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [...DEFAULT_CRUD_SERVICES];
        } catch (e) {
            return [...DEFAULT_CRUD_SERVICES];
        }
    }

    // Simpan Data CRUD Layanan ke LocalStorage
    function saveCrudServices(services) {
        localStorage.setItem(CRUD_SERVICES_KEY, JSON.stringify(services));
    }

    // Render Tabel CRUD Layanan Cloud
    const tbodyCrudServicesList = document.getElementById("tbodyCrudServicesList");
    const inputSearchCrudService = document.getElementById("inputSearchCrudService");
    const selectFilterCrudCategory = document.getElementById("selectFilterCrudCategory");

    function renderCrudServicesTable() {
        if (!tbodyCrudServicesList) return;
        const services = getCrudServices();
        const search = (inputSearchCrudService ? inputSearchCrudService.value.trim().toLowerCase() : "");
        const category = (selectFilterCrudCategory ? selectFilterCrudCategory.value : "all");

        const filtered = services.filter(item => {
            const matchSearch = !search ||
                (item.name && item.name.toLowerCase().includes(search)) ||
                (item.provider && item.provider.toLowerCase().includes(search)) ||
                (item.endpoint && item.endpoint.toLowerCase().includes(search));
            const matchCat = (category === "all" || item.category === category);
            return matchSearch && matchCat;
        });

        if (filtered.length === 0) {
            tbodyCrudServicesList.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted); font-weight:700;">
                        Tidak ada data layanan cloud yang cocok dengan kriteria pencarian.
                    </td>
                </tr>
            `;
            return;
        }

        tbodyCrudServicesList.innerHTML = filtered.map(item => {
            const catBadgeClass = `badge-cat badge-cat-${item.category || 'other'}`;
            const isChecked = item.status ? "checked" : "";
            const statusLabel = item.status ? '<span style="color:#10b981; font-weight:800; font-size:11px;">Aktif</span>' : '<span style="color:var(--text-muted); font-weight:700; font-size:11px;">Nonaktif</span>';

            // Provider Icon emoji/graphic
            let providerIcon = "â˜ï¸";
            const pLower = (item.provider || "").toLowerCase();
            if (pLower.includes("supabase")) providerIcon = "âš¡";
            else if (pLower.includes("cloudinary")) providerIcon = "â˜ï¸";
            else if (pLower.includes("google")) providerIcon = "ðŸ“Š";
            else if (pLower.includes("meta") || pLower.includes("facebook")) providerIcon = "â™¾ï¸";
            else if (pLower.includes("midtrans") || pLower.includes("pay")) providerIcon = "ðŸ’³";
            else if (pLower.includes("mail") || pLower.includes("email")) providerIcon = "âœ‰ï¸";

            // Masked API Key (Display first 6 chars, rest masked)
            const rawKey = item.apiKey || "";
            const maskedKey = rawKey.length > 8 ? rawKey.substring(0, 6) + "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" : (rawKey || "â€”");

            return `
                <tr data-service-id="${escapeHtml(item.id)}">
                    <td>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <span style="font-size:18px;">${providerIcon}</span>
                            <div>
                                <div style="font-weight:800; color:var(--text-main); font-size:13px;">${escapeHtml(item.name)}</div>
                                <div style="font-size:11px; color:var(--text-muted);">${escapeHtml(item.provider)}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="${catBadgeClass}">${escapeHtml(item.category || 'Lainnya')}</span>
                    </td>
                    <td>
                        <div style="display:flex; align-items:center; gap:6px;">
                            <span style="font-size:11.5px; font-weight:600; color:var(--text-main); max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(item.endpoint)}">
                                ${escapeHtml(item.endpoint || 'â€”')}
                            </span>
                            <button type="button" class="btn-crud-action" onclick="copyServiceEndpoint('${escapeHtml(item.endpoint)}')" title="Salin Endpoint" style="padding:2px 6px; font-size:10px;">
                                ðŸ“‹
                            </button>
                        </div>
                    </td>
                    <td>
                        <div class="key-mask-box">
                            <span id="keyText_${escapeHtml(item.id)}" data-raw="${escapeHtml(rawKey)}">${escapeHtml(maskedKey)}</span>
                            <button type="button" onclick="togglePeekApiKey('${escapeHtml(item.id)}')" title="Tampilkan/Sembunyikan Key">ðŸ‘ï¸</button>
                            <button type="button" onclick="copyApiKey('${escapeHtml(rawKey)}')" title="Salin Key">ðŸ“‹</button>
                        </div>
                    </td>
                    <td>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <label class="cfg-toggle-switch" style="width:36px; height:20px;">
                                <input type="checkbox" onchange="toggleServiceStatus('${escapeHtml(item.id)}', this.checked)" ${isChecked}>
                                <span class="cfg-toggle-slider" style="border-radius:20px;"></span>
                            </label>
                            ${statusLabel}
                        </div>
                    </td>
                    <td style="text-align:center;">
                        <div style="display:inline-flex; gap:6px;">
                            <button type="button" class="btn-crud-action edit" onclick="openCrudEditServiceModal('${escapeHtml(item.id)}')" title="Edit Data Layanan">
                                <span>âœï¸</span> Edit
                            </button>
                            <button type="button" class="btn-crud-action delete" onclick="promptDeleteCrudService('${escapeHtml(item.id)}')" title="Hapus Layanan">
                                <span>ðŸ—‘ï¸</span> Hapus
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");
    }

    // Window global functions untuk event handler inline
    window.togglePeekApiKey = function (srvId) {
        const el = document.getElementById(`keyText_${srvId}`);
        if (!el) return;
        const raw = el.getAttribute("data-raw") || "";
        if (el.textContent.includes("â€¢â€¢â€¢â€¢")) {
            el.textContent = raw;
        } else {
            el.textContent = raw.length > 8 ? raw.substring(0, 6) + "â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" : raw;
        }
    };

    window.copyApiKey = function (key) {
        if (!key) return;
        navigator.clipboard.writeText(key).then(() => {
            showAdminToast("Key Disalin", "Kunci API berhasil disalin ke clipboard.", "success");
        }).catch(() => {
            showAdminToast("Salin Manual", "Peramban memblokir clipboard otomatis.", "warning");
        });
    };

    window.copyServiceEndpoint = function (ep) {
        if (!ep) return;
        navigator.clipboard.writeText(ep).then(() => {
            showAdminToast("Endpoint Disalin", "URL endpoint host berhasil disalin.", "success");
        }).catch(() => {
            showAdminToast("Salin Manual", "Peramban memblokir clipboard otomatis.", "warning");
        });
    };

    window.toggleServiceStatus = function (srvId, newStatus) {
        const services = getCrudServices();
        const target = services.find(s => s.id === srvId);
        if (target) {
            target.status = Boolean(newStatus);
            target.updatedAt = "24 Nov 2026";
            saveCrudServices(services);
            renderCrudServicesTable();
            showAdminToast(
                target.status ? "Layanan Diaktifkan" : "Layanan Dinonaktifkan",
                `Status integrasi ${target.name} telah diperbarui.`,
                "success"
            );
        }
    };

    // Modal Create / Edit Layanan Cloud (CRUD)
    const modalCrudService = document.getElementById("modalCrudService");
    const modalCrudServiceTitle = document.getElementById("modalCrudServiceTitle");
    const btnOpenAddServiceModal = document.getElementById("btnOpenAddServiceModal");
    const btnCloseCrudServiceModal = document.getElementById("btnCloseCrudServiceModal");
    const btnCancelCrudServiceModal = document.getElementById("btnCancelCrudServiceModal");
    const btnSaveCrudService = document.getElementById("btnSaveCrudService");

    const crudServiceId = document.getElementById("crudServiceId");
    const crudServiceName = document.getElementById("crudServiceName");
    const crudServiceProvider = document.getElementById("crudServiceProvider");
    const crudServiceCategory = document.getElementById("crudServiceCategory");
    const crudServiceStatus = document.getElementById("crudServiceStatus");
    const labelCrudStatusText = document.getElementById("labelCrudStatusText");
    const crudServiceEndpoint = document.getElementById("crudServiceEndpoint");
    const crudServiceApiKey = document.getElementById("crudServiceApiKey");
    const crudServiceSecret = document.getElementById("crudServiceSecret");
    const btnToggleCrudSecretPeek = document.getElementById("btnToggleCrudSecretPeek");

    if (crudServiceStatus && labelCrudStatusText) {
        crudServiceStatus.addEventListener("change", (e) => {
            labelCrudStatusText.textContent = e.target.checked ? "Aktif (Production)" : "Nonaktif";
            labelCrudStatusText.style.color = e.target.checked ? "#10b981" : "var(--text-muted)";
        });
    }

    if (btnToggleCrudSecretPeek && crudServiceSecret) {
        btnToggleCrudSecretPeek.addEventListener("click", () => {
            crudServiceSecret.type = (crudServiceSecret.type === "password") ? "text" : "password";
        });
    }

    // Buka Modal Tambah (Create)
    function openCrudAddServiceModal() {
        if (!modalCrudService) return;
        if (modalCrudServiceTitle) modalCrudServiceTitle.textContent = "Tambah Layanan Cloud Baru (Create)";
        if (crudServiceId) crudServiceId.value = "";
        if (crudServiceName) crudServiceName.value = "";
        if (crudServiceProvider) crudServiceProvider.value = "";
        if (crudServiceCategory) crudServiceCategory.value = "database";
        if (crudServiceStatus) crudServiceStatus.checked = true;
        if (labelCrudStatusText) {
            labelCrudStatusText.textContent = "Aktif (Production)";
            labelCrudStatusText.style.color = "#10b981";
        }
        if (crudServiceEndpoint) crudServiceEndpoint.value = "";
        if (crudServiceApiKey) crudServiceApiKey.value = "";
        if (crudServiceSecret) crudServiceSecret.value = "";
        modalCrudService.style.display = "flex";
    }

    // Buka Modal Edit (Update)
    window.openCrudEditServiceModal = function (srvId) {
        if (!modalCrudService) return;
        const services = getCrudServices();
        const target = services.find(s => s.id === srvId);
        if (!target) return;

        if (modalCrudServiceTitle) modalCrudServiceTitle.textContent = "Edit Konfigurasi Layanan (Update)";
        if (crudServiceId) crudServiceId.value = target.id;
        if (crudServiceName) crudServiceName.value = target.name || "";
        if (crudServiceProvider) crudServiceProvider.value = target.provider || "";
        if (crudServiceCategory) crudServiceCategory.value = target.category || "database";
        if (crudServiceStatus) crudServiceStatus.checked = Boolean(target.status);
        if (labelCrudStatusText) {
            labelCrudStatusText.textContent = target.status ? "Aktif (Production)" : "Nonaktif";
            labelCrudStatusText.style.color = target.status ? "#10b981" : "var(--text-muted)";
        }
        if (crudServiceEndpoint) crudServiceEndpoint.value = target.endpoint || "";
        if (crudServiceApiKey) crudServiceApiKey.value = target.apiKey || "";
        if (crudServiceSecret) crudServiceSecret.value = target.secret || "";

        modalCrudService.style.display = "flex";
    };

    function closeCrudServiceModal() {
        if (modalCrudService) modalCrudService.style.display = "none";
    }

    if (btnOpenAddServiceModal) btnOpenAddServiceModal.addEventListener("click", openCrudAddServiceModal);
    if (btnCloseCrudServiceModal) btnCloseCrudServiceModal.addEventListener("click", closeCrudServiceModal);
    if (btnCancelCrudServiceModal) btnCancelCrudServiceModal.addEventListener("click", closeCrudServiceModal);

    // Simpan Layanan (Create or Update)
    if (btnSaveCrudService) {
        btnSaveCrudService.addEventListener("click", () => {
            const name = crudServiceName ? crudServiceName.value.trim() : "";
            const provider = crudServiceProvider ? crudServiceProvider.value.trim() : "";
            const category = crudServiceCategory ? crudServiceCategory.value : "database";
            const endpoint = crudServiceEndpoint ? crudServiceEndpoint.value.trim() : "";
            const apiKey = crudServiceApiKey ? crudServiceApiKey.value.trim() : "";
            const secret = crudServiceSecret ? crudServiceSecret.value.trim() : "";
            const status = crudServiceStatus ? crudServiceStatus.checked : true;
            const targetId = crudServiceId ? crudServiceId.value.trim() : "";

            if (!name || !provider || !endpoint || !apiKey) {
                showAdminToast("Data Belum Lengkap", "Harap lengkapi Nama Layanan, Provider, Endpoint URL, dan API Key!", "warning");
                return;
            }

            const services = getCrudServices();

            if (targetId) {
                // UPDATE (Edit)
                const index = services.findIndex(s => s.id === targetId);
                if (index !== -1) {
                    services[index] = {
                        ...services[index],
                        name,
                        provider,
                        category,
                        endpoint,
                        apiKey,
                        secret,
                        status,
                        updatedAt: "24 Nov 2026"
                    };
                    saveCrudServices(services);
                    showAdminToast("Layanan Diperbarui (Update)", `Konfigurasi "${name}" berhasil diperbarui.`, "success");
                }
            } else {
                // CREATE (Tambah Baru)
                const newService = {
                    id: "srv_" + Date.now(),
                    name,
                    provider,
                    category,
                    endpoint,
                    apiKey,
                    secret,
                    status,
                    updatedAt: "24 Nov 2026"
                };
                services.unshift(newService);
                saveCrudServices(services);
                showAdminToast("Layanan Ditambahkan (Create)", `Layanan baru "${name}" berhasil didaftarkan.`, "success");
            }

            // Sinkronisasi otomatis ke CloudService jika Supabase / Cloudinary diedit
            const pLow = provider.toLowerCase();
            if (pLow.includes("supabase") && typeof CloudService !== "undefined" && typeof CloudService.saveConfig === "function") {
                CloudService.saveConfig({
                    supabaseUrl: endpoint,
                    supabaseKey: apiKey,
                    useCloud: status
                });
            } else if (pLow.includes("cloudinary") && typeof CloudService !== "undefined" && typeof CloudService.saveConfig === "function") {
                CloudService.saveConfig({
                    cloudinaryName: endpoint,
                    cloudinaryPreset: apiKey || secret,
                    useCloud: status
                });
            }

            closeCrudServiceModal();
            renderCrudServicesTable();
        });
    }

    // Modal Konfirmasi Hapus (Delete)
    const modalConfirmDeleteService = document.getElementById("modalConfirmDeleteService");
    const deleteServiceNameTarget = document.getElementById("deleteServiceNameTarget");
    const btnCancelDeleteServiceModal = document.getElementById("btnCancelDeleteServiceModal");
    const btnConfirmDeleteService = document.getElementById("btnConfirmDeleteService");
    let targetDeleteServiceId = null;

    window.promptDeleteCrudService = function (srvId) {
        const services = getCrudServices();
        const target = services.find(s => s.id === srvId);
        if (!target || !modalConfirmDeleteService) return;

        targetDeleteServiceId = srvId;
        if (deleteServiceNameTarget) deleteServiceNameTarget.textContent = `"${target.name}"`;
        modalConfirmDeleteService.style.display = "flex";
    };

    function closeDeleteServiceModal() {
        if (modalConfirmDeleteService) modalConfirmDeleteService.style.display = "none";
        targetDeleteServiceId = null;
    }

    if (btnCancelDeleteServiceModal) btnCancelDeleteServiceModal.addEventListener("click", closeDeleteServiceModal);

    if (btnConfirmDeleteService) {
        btnConfirmDeleteService.addEventListener("click", () => {
            if (!targetDeleteServiceId) return;
            let services = getCrudServices();
            const target = services.find(s => s.id === targetDeleteServiceId);
            const targetName = target ? target.name : "Layanan";

            services = services.filter(s => s.id !== targetDeleteServiceId);
            saveCrudServices(services);

            closeDeleteServiceModal();
            renderCrudServicesTable();
            showAdminToast("Layanan Dihapus (Delete)", `Layanan "${targetName}" telah dihapus dari sistem.`, "error");
        });
    }

    // Filter Kategori & Pencarian Realtime
    if (inputSearchCrudService) {
        inputSearchCrudService.addEventListener("input", () => renderCrudServicesTable());
    }
    if (selectFilterCrudCategory) {
        selectFilterCrudCategory.addEventListener("change", () => renderCrudServicesTable());
    }

    // ================= MODAL CRUD: KELOLA MEDIA SOSIAL LEMBAGA =================
    const modalCrudSocial = document.getElementById("modalCrudSocial");
    const btnCloseCrudSocialModal = document.getElementById("btnCloseCrudSocialModal");
    const btnCancelCrudSocialModal = document.getElementById("btnCancelCrudSocialModal");
    const btnAddSocialItem = document.getElementById("btnAddSocialItem");
    const inputSocialPlatform = document.getElementById("inputSocialPlatform");
    const inputSocialUrl = document.getElementById("inputSocialUrl");
    const listActiveSocialLinks = document.getElementById("listActiveSocialLinks");

    function renderActiveSocialLinks() {
        if (!listActiveSocialLinks) return;
        const cfg = getWebsiteConfig();
        const socials = cfg.socialLinks || {};

        const entries = Object.entries(socials);
        if (entries.length === 0) {
            listActiveSocialLinks.innerHTML = '<div style="font-size:11px; color:var(--text-muted);">Belum ada media sosial tersambung.</div>';
            return;
        }

        listActiveSocialLinks.innerHTML = entries.map(([platform, url]) => {
            return `
                <div class="social-item-row">
                    <div>
                        <b style="font-size:12px; text-transform:capitalize; color:var(--text-main);">${escapeHtml(platform)}</b>
                        <div style="font-size:11px; color:var(--text-muted); max-width:320px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(url)}</div>
                    </div>
                    <button type="button" class="btn-crud-action delete" onclick="deleteSocialLinkItem('${escapeHtml(platform)}')" style="padding:4px 8px; font-size:11px;">
                        Hapus
                    </button>
                </div>
            `;
        }).join("");
    }

    window.deleteSocialLinkItem = function (platform) {
        const cfg = getWebsiteConfig();
        if (cfg.socialLinks && cfg.socialLinks[platform]) {
            delete cfg.socialLinks[platform];
            localStorage.setItem(WEBSITE_CONFIG_KEY, JSON.stringify(cfg));
            renderActiveSocialLinks();
            renderActiveSocialPills();
            showAdminToast("Media Sosial Dihapus", `Tautan ${platform} telah dihapus.`, "error");
        }
    };

    function openCrudSocialModal() {
        if (!modalCrudSocial) return;
        renderActiveSocialLinks();
        if (inputSocialUrl) inputSocialUrl.value = "";
        modalCrudSocial.style.display = "flex";
    }

    function closeCrudSocialModal() {
        if (modalCrudSocial) modalCrudSocial.style.display = "none";
    }

    if (btnAddSocialLink) {
        btnAddSocialLink.addEventListener("click", openCrudSocialModal);
    }
    if (btnCloseCrudSocialModal) btnCloseCrudSocialModal.addEventListener("click", closeCrudSocialModal);
    if (btnCancelCrudSocialModal) btnCancelCrudSocialModal.addEventListener("click", closeCrudSocialModal);

    if (btnAddSocialItem) {
        btnAddSocialItem.addEventListener("click", () => {
            const platform = inputSocialPlatform ? inputSocialPlatform.value : "youtube";
            const url = inputSocialUrl ? inputSocialUrl.value.trim() : "";

            if (!url || !url.startsWith("http")) {
                showAdminToast("Format URL Salah", "Harap masukkan URL yang valid diawali http:// atau https://", "warning");
                return;
            }

            const cfg = getWebsiteConfig();
            if (!cfg.socialLinks) cfg.socialLinks = {};
            cfg.socialLinks[platform] = url;
            localStorage.setItem(WEBSITE_CONFIG_KEY, JSON.stringify(cfg));

            renderActiveSocialLinks();
            renderActiveSocialPills();
            if (inputSocialUrl) inputSocialUrl.value = "";
            showAdminToast("Media Sosial Disimpan", `Tautan resmi ${platform} berhasil diperbarui.`, "success");
        });
    }

    // ==========================================================================
    // 9. PROFIL & PENGATURAN SUPER ADMIN (VIEW 7)
    // ==========================================================================
    const ADMIN_PREFERENCES_KEY = "hhi_admin_preferences";

    function getAdminPreferences() {
        try {
            const raw = localStorage.getItem(ADMIN_PREFERENCES_KEY);
            return raw ? JSON.parse(raw) : {
                themePreference: localStorage.getItem("hhi_theme_preference") || "light",
                notifyNewMentor: true,
                notifyNewStudent: true,
                confirmAction: true,
                twoFactor: false,
                autoLock: "30"
            };
        } catch (e) {
            return {
                themePreference: "light",
                notifyNewMentor: true,
                notifyNewStudent: true,
                confirmAction: true,
                twoFactor: false,
                autoLock: "30"
            };
        }
    }

    function saveAdminPreferencesToDB(prefs) {
        localStorage.setItem(ADMIN_PREFERENCES_KEY, JSON.stringify(prefs));
    }

    function getAdminUser() {
        const users = getUsersDB();
        let admin = users.find(u => u.role === "Admin" || u.username === "admin" || u.id === "usr_admin");
        if (!admin) {
            admin = {
                id: "usr_admin",
                nama: "Super Admin",
                namaLengkap: "Super Admin HHI, M.Kom.",
                username: "admin",
                password: "admin123",
                email: "admin@hilal.institute",
                role: "Admin",
                status: "Aktif",
                joinedAt: "2026-01-01",
                angkatan: "Master",
                noTlp: "0812-0000-0000",
                alamat: "Jakarta, Indonesia",
                alamatDomisili: "Kuningan, Jakarta Selatan, DKI Jakarta",
                jabatan: "Master Operator Platform & Kurikulum Digital HHI",
                bio: "Mengelola infrastruktur pembelajaran digital, moderasi instruktur, dan kendali sistem terpusat HHI Academy.",
                photoUrl: ""
            };
            users.push(admin);
            saveUsersDB(users);
        }
        return admin;
    }

    function saveCurrentAdmin(admin) {
        const users = getUsersDB();
        const idx = users.findIndex(u => u.id === admin.id || u.username === admin.username);
        if (idx !== -1) {
            users[idx] = admin;
        } else {
            users.push(admin);
        }
        saveUsersDB(users);

        // Update session di hhi_auth_user agar sinkron
        try {
            const authUserRaw = localStorage.getItem("hhi_auth_user");
            if (authUserRaw) {
                const authUser = JSON.parse(authUserRaw);
                const updatedAuth = { ...authUser, ...admin };
                localStorage.setItem("hhi_auth_user", JSON.stringify(updatedAuth));
            }
        } catch (e) { }

        // Sinkronisasi ke Supabase jika CloudService aktif
        if (typeof CloudService !== "undefined" && typeof CloudService.updateUserInSupabase === "function") {
            CloudService.updateUserInSupabase(admin.id, {
                nama: admin.nama,
                email: admin.email,
                role: admin.role,
                status: admin.status
            });
        }
    }

    function loadAdminProfileView() {
        const admin = getAdminUser();
        const prefs = getAdminPreferences();

        // 1. Hero Card Elemen
        const profHeroNama = document.getElementById("profHeroNama");
        const profHeroUsername = document.getElementById("profHeroUsername");
        const profHeroEmail = document.getElementById("profHeroEmail");
        const profHeroPhone = document.getElementById("profHeroPhone");
        const profHeroJabatan = document.getElementById("profHeroJabatan");
        const profHeroJoinedAt = document.getElementById("profHeroJoinedAt");
        const profHeroAvatarImg = document.getElementById("profHeroAvatarImg");
        const profHeroAvatarFallback = document.getElementById("profHeroAvatarFallback");

        if (profHeroNama) profHeroNama.textContent = admin.namaLengkap || admin.nama || "Super Admin";
        if (profHeroUsername) profHeroUsername.textContent = `@${admin.username || 'admin'}`;
        if (profHeroEmail) profHeroEmail.textContent = admin.email || "admin@hilal.institute";
        if (profHeroPhone) profHeroPhone.textContent = admin.noTlp || "0812-0000-0000";
        if (profHeroJabatan) profHeroJabatan.textContent = admin.jabatan || "Master Operator Platform & Kurikulum Digital HHI";
        if (profHeroJoinedAt) {
            profHeroJoinedAt.textContent = admin.joinedAt ? new Date(admin.joinedAt).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : "Jan 2026";
        }

        // Hero Avatar & Preview Avatar
        const profPreviewAvatarImg = document.getElementById("profPreviewAvatarImg");
        const profPreviewAvatarFallback = document.getElementById("profPreviewAvatarFallback");

        if (admin.photoUrl) {
            if (profHeroAvatarImg) {
                profHeroAvatarImg.src = admin.photoUrl;
                profHeroAvatarImg.style.display = "block";
            }
            if (profHeroAvatarFallback) profHeroAvatarFallback.style.display = "none";

            if (profPreviewAvatarImg) {
                profPreviewAvatarImg.src = admin.photoUrl;
                profPreviewAvatarImg.style.display = "block";
            }
            if (profPreviewAvatarFallback) profPreviewAvatarFallback.style.display = "none";
        } else {
            if (profHeroAvatarImg) profHeroAvatarImg.style.display = "none";
            if (profHeroAvatarFallback) profHeroAvatarFallback.style.display = "block";

            if (profPreviewAvatarImg) profPreviewAvatarImg.style.display = "none";
            if (profPreviewAvatarFallback) profPreviewAvatarFallback.style.display = "block";
        }

        // 2. Tab 1: Form Input Data Pribadi
        const profInputNama = document.getElementById("profInputNama");
        const profInputUsername = document.getElementById("profInputUsername");
        const profInputJabatan = document.getElementById("profInputJabatan");
        const profInputEmail = document.getElementById("profInputEmail");
        const profInputPhone = document.getElementById("profInputPhone");
        const profInputAlamat = document.getElementById("profInputAlamat");
        const profInputBio = document.getElementById("profInputBio");

        if (profInputNama) profInputNama.value = admin.namaLengkap || admin.nama || "";
        if (profInputUsername) profInputUsername.value = admin.username || "admin";
        if (profInputJabatan) profInputJabatan.value = admin.jabatan || "Master Operator Platform & Kurikulum Digital HHI";
        if (profInputEmail) profInputEmail.value = admin.email || "";
        if (profInputPhone) profInputPhone.value = admin.noTlp || "";
        if (profInputAlamat) profInputAlamat.value = admin.alamatDomisili || admin.alamat || "";
        if (profInputBio) profInputBio.value = admin.bio || "";

        // 3. Tab 2: Security Cleared
        const curPass = document.getElementById("profInputCurrentPass");
        const newPass = document.getElementById("profInputNewPass");
        const confPass = document.getElementById("profInputConfirmPass");
        if (curPass) curPass.value = "";
        if (newPass) newPass.value = "";
        if (confPass) confPass.value = "";

        const strengthFill = document.getElementById("profPassStrengthFill");
        const strengthLabel = document.getElementById("profPassStrengthLabel");
        if (strengthFill) { strengthFill.style.width = "0%"; strengthFill.style.background = "#e2e8f0"; }
        if (strengthLabel) { strengthLabel.textContent = "-"; strengthLabel.style.color = "var(--text-muted)"; }

        const toggle2FA = document.getElementById("profToggle2FA");
        if (toggle2FA) toggle2FA.checked = !!prefs.twoFactor;

        const selectAutoLock = document.getElementById("profSelectAutoLock");
        if (selectAutoLock) selectAutoLock.value = prefs.autoLock || "30";

        // 4. Tab 3: Preferensi
        const activeTheme = localStorage.getItem("hhi_theme_preference") || "light";
        const profActiveThemeLabel = document.getElementById("profActiveThemeLabel");
        if (profActiveThemeLabel) {
            profActiveThemeLabel.textContent = activeTheme === "dark" ? "Mode Gelap (Dark)" : activeTheme === "classic-dark" ? "Klasik Gelap" : "Mode Terang (Light)";
        }

        const cardsTheme = {
            light: document.getElementById("btnThemeChoiceLight"),
            dark: document.getElementById("btnThemeChoiceDark"),
            "classic-dark": document.getElementById("btnThemeChoiceClassicDark")
        };
        Object.keys(cardsTheme).forEach(t => {
            if (cardsTheme[t]) {
                if (t === activeTheme) cardsTheme[t].classList.add("active");
                else cardsTheme[t].classList.remove("active");
            }
        });

        const toggleMentor = document.getElementById("profToggleNotifMentor");
        const togglePeserta = document.getElementById("profToggleNotifPeserta");
        const toggleConfirm = document.getElementById("profToggleConfirmAction");

        if (toggleMentor) toggleMentor.checked = prefs.notifyNewMentor !== false;
        if (togglePeserta) togglePeserta.checked = prefs.notifyNewStudent !== false;
        if (toggleConfirm) toggleConfirm.checked = prefs.confirmAction !== false;
    }
    window.loadAdminProfileView = loadAdminProfileView;

    // Switch Sub-Tab Profile
    window.switchProfileSubtab = function (subtabId) {
        const subtabBtns = document.querySelectorAll(".profile-subtab-btn");
        const subtabPanes = document.querySelectorAll(".profile-tab-content");

        subtabBtns.forEach(btn => {
            if (btn.getAttribute("data-subtab") === subtabId) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });

        subtabPanes.forEach(pane => {
            if (pane.id === subtabId) {
                pane.style.display = "block";
            } else {
                pane.style.display = "none";
            }
        });
    };

    // Upload & Ganti Foto Profil Avatar dengan Auto-Compress Canvas 256x256
    window.handleAdminAvatarUpload = function (event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            showAdminToast("File Terlalu Besar", "Ukuran berkas gambar maksimal adalah 5MB.", "error");
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                // Resize otomatis ke resolusi optimal 256x256 agar hemat kuota localStorage
                const canvas = document.createElement("canvas");
                let width = img.width;
                let height = img.height;
                const maxDim = 256;

                if (width > height) {
                    if (width > maxDim) {
                        height = Math.round((height * maxDim) / width);
                        width = maxDim;
                    }
                } else {
                    if (height > maxDim) {
                        width = Math.round((width * maxDim) / height);
                        height = maxDim;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);

                const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.85);

                const admin = getAdminUser();
                admin.photoUrl = compressedDataUrl;
                saveCurrentAdmin(admin);

                // Update DOM images
                const heroImg = document.getElementById("profHeroAvatarImg");
                const heroFb = document.getElementById("profHeroAvatarFallback");
                const prevImg = document.getElementById("profPreviewAvatarImg");
                const prevFb = document.getElementById("profPreviewAvatarFallback");

                if (heroImg) { heroImg.src = compressedDataUrl; heroImg.style.display = "block"; }
                if (heroFb) heroFb.style.display = "none";
                if (prevImg) { prevImg.src = compressedDataUrl; prevImg.style.display = "block"; }
                if (prevFb) prevFb.style.display = "none";

                // Update navbar avatar jika ada
                const navAvatarImg = document.getElementById("adminNavAvatarImg");
                if (navAvatarImg) { navAvatarImg.src = compressedDataUrl; navAvatarImg.style.display = "block"; }

                showAdminToast("Foto Profil Diperbarui!", "Foto profil baru Super Admin berhasil dioptimalkan dan disimpan.", "success");
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    };

    // Reset Avatar ke Default
    window.resetAdminAvatar = function () {
        const admin = getAdminUser();
        admin.photoUrl = "";
        saveCurrentAdmin(admin);

        const heroImg = document.getElementById("profHeroAvatarImg");
        const heroFb = document.getElementById("profHeroAvatarFallback");
        const prevImg = document.getElementById("profPreviewAvatarImg");
        const prevFb = document.getElementById("profPreviewAvatarFallback");

        if (heroImg) heroImg.style.display = "none";
        if (heroFb) heroFb.style.display = "block";
        if (prevImg) prevImg.style.display = "none";
        if (prevFb) prevFb.style.display = "block";

        const fileInput = document.getElementById("inputAdminAvatarUpload");
        if (fileInput) fileInput.value = "";

        showAdminToast("Foto Profil Direset", "Foto profil kembali ke lambang mahkota resmi ðŸ‘‘.", "success");
    };

    // Simpan Data Bio / Informasi Pribadi
    window.saveAdminProfileBio = function (silent = false) {
        const nama = (document.getElementById("profInputNama") ? document.getElementById("profInputNama").value : "").trim();
        const jabatan = (document.getElementById("profInputJabatan") ? document.getElementById("profInputJabatan").value : "").trim();
        const email = (document.getElementById("profInputEmail") ? document.getElementById("profInputEmail").value : "").trim();
        const phone = (document.getElementById("profInputPhone") ? document.getElementById("profInputPhone").value : "").trim();
        const alamat = (document.getElementById("profInputAlamat") ? document.getElementById("profInputAlamat").value : "").trim();
        const bio = (document.getElementById("profInputBio") ? document.getElementById("profInputBio").value : "").trim();

        if (!nama || !email) {
            showAdminToast("Peringatan", "Nama lengkap dan email resmi wajib diisi.", "error");
            return false;
        }

        const admin = getAdminUser();
        admin.nama = nama;
        admin.namaLengkap = nama;
        admin.jabatan = jabatan;
        admin.email = email;
        admin.noTlp = phone;
        admin.alamatDomisili = alamat;
        admin.alamat = alamat;
        admin.bio = bio;

        saveCurrentAdmin(admin);
        loadAdminProfileView();

        if (!silent) {
            showAdminToast("Informasi Pribadi Disimpan!", "Data identitas Super Admin berhasil diperbarui.", "success");
        }
        return true;
    };

    // Simpan Semua Perubahan Sekaligus (Bio, Preferensi, dan Kata Sandi jika diisi)
    window.saveAdminProfileAll = function () {
        const curPass = (document.getElementById("profInputCurrentPass") ? document.getElementById("profInputCurrentPass").value : "").trim();
        const newPass = (document.getElementById("profInputNewPass") ? document.getElementById("profInputNewPass").value : "").trim();

        // Jika salah satu field sandi diisi, proses & validasi sandi terlebih dahulu
        let passwordChanged = false;
        if (curPass || newPass) {
            const passSuccess = updateAdminPassword(true);
            if (!passSuccess) return; // Hentikan proses jika validasi password gagal
            passwordChanged = true;
        }

        const bioSuccess = saveAdminProfileBio(true);
        if (!bioSuccess) return;

        saveAdminPreferences(true);

        const msgDesc = passwordChanged
            ? "Data profil, preferensi, dan kata sandi baru Super Admin berhasil disimpan!"
            : "Data profil dan preferensi Super Admin berhasil diperbarui secara menyeluruh.";
        showAdminToast("Profil & Pengaturan Disimpan!", msgDesc, "success");
    };

    // Toggle Tampilan Sandi
    window.togglePassVisibility = function (inputId) {
        const input = document.getElementById(inputId);
        if (!input) return;
        input.type = input.type === "password" ? "text" : "password";
    };

    // Cek Kekuatan Kata Sandi Baru
    window.checkPassStrength = function (pass) {
        const fill = document.getElementById("profPassStrengthFill");
        const label = document.getElementById("profPassStrengthLabel");
        if (!fill || !label) return;

        if (!pass) {
            fill.style.width = "0%";
            fill.style.background = "#e2e8f0";
            label.textContent = "-";
            label.style.color = "var(--text-muted)";
            return;
        }

        if (pass.length < 6) {
            fill.style.width = "25%";
            fill.style.background = "#ef4444";
            label.textContent = "Sangat Lemah (Min. 6 Karakter)";
            label.style.color = "#ef4444";
        } else if (pass.length < 8 || !/[0-9]/.test(pass)) {
            fill.style.width = "60%";
            fill.style.background = "#f59e0b";
            label.textContent = "Sedang (Tambahkan Angka & Simbol)";
            label.style.color = "#f59e0b";
        } else {
            fill.style.width = "100%";
            fill.style.background = "#10b981";
            label.textContent = "Sangat Kuat âœ”";
            label.style.color = "#10b981";
        }
    };

    // Update Kata Sandi Admin (Return boolean status & support silent execution)
    window.updateAdminPassword = function (silent = false) {
        const curPass = (document.getElementById("profInputCurrentPass") ? document.getElementById("profInputCurrentPass").value : "").trim();
        const newPass = (document.getElementById("profInputNewPass") ? document.getElementById("profInputNewPass").value : "").trim();
        const confPass = (document.getElementById("profInputConfirmPass") ? document.getElementById("profInputConfirmPass").value : "").trim();

        const admin = getAdminUser();
        const actualPass = admin.password || "admin123";

        if (!curPass) {
            showAdminToast("Kata Sandi Diperlukan", "Harap masukkan kata sandi saat ini.", "error");
            return false;
        }
        if (curPass !== actualPass) {
            showAdminToast("Kata Sandi Tidak Sesuai", "Kata sandi saat ini yang Anda masukkan salah.", "error");
            return false;
        }
        if (!newPass || newPass.length < 6) {
            showAdminToast("Sandi Kurang Panjang", "Kata sandi baru minimal harus 6 karakter.", "error");
            return false;
        }
        if (newPass !== confPass) {
            showAdminToast("Konfirmasi Tidak Cocok", "Konfirmasi kata sandi baru tidak sama dengan sandi baru.", "error");
            return false;
        }

        admin.password = newPass;
        saveCurrentAdmin(admin);

        // Reset inputs & indicator
        const c1 = document.getElementById("profInputCurrentPass");
        const c2 = document.getElementById("profInputNewPass");
        const c3 = document.getElementById("profInputConfirmPass");
        if (c1) c1.value = "";
        if (c2) c2.value = "";
        if (c3) c3.value = "";
        checkPassStrength("");

        if (!silent) {
            showAdminToast("Kata Sandi Diperbarui!", "Kata sandi Super Admin berhasil diperbarui dengan aman.", "success");
        }
        return true;
    };

    // Toggle 2FA
    window.toggleAdmin2FA = function (checked) {
        const prefs = getAdminPreferences();
        prefs.twoFactor = checked;
        saveAdminPreferencesToDB(prefs);
        showAdminToast(
            checked ? "2FA Diaktifkan" : "2FA Dinonaktifkan",
            checked ? "Proteksi autentikasi ganda kini aktif." : "Autentikasi ganda telah dinonaktifkan.",
            "success"
        );
    };

    // Auto-Lock Setting
    window.saveAdminAutoLock = function (val) {
        const prefs = getAdminPreferences();
        prefs.autoLock = val;
        saveAdminPreferencesToDB(prefs);
        showAdminToast("Waktu Kunci Disimpan", `Sesi akan terkunci otomatis setelah ${val === 'never' ? 'tidak pernah' : val + ' menit'}.`, "success");
    };

    // Pilih Tema dari Profil & Sinkronisasi Ikon Navbar
    window.selectProfileTheme = function (themeName) {
        if (typeof AuthGuard !== "undefined" && typeof AuthGuard.applyTheme === "function") {
            AuthGuard.applyTheme(themeName);
        } else {
            localStorage.setItem("hhi_theme_preference", themeName);
            document.documentElement.setAttribute("data-theme", themeName);
            document.body.classList.toggle("theme-dark", themeName === "dark" || themeName === "classic-dark");
            document.body.classList.toggle("theme-light", themeName === "light");
        }

        // Sinkronisasi ikon tema navbar
        const themeIconDesk = document.getElementById("themeToggleIcon");
        const themeIconMob = document.getElementById("themeToggleIconMobile");
        const iconSymbol = (themeName === "dark" || themeName === "classic-dark") ? "â˜€ï¸" : "ðŸŒ™";
        if (themeIconDesk) themeIconDesk.textContent = iconSymbol;
        if (themeIconMob) themeIconMob.textContent = iconSymbol;

        const cardsTheme = {
            light: document.getElementById("btnThemeChoiceLight"),
            dark: document.getElementById("btnThemeChoiceDark"),
            "classic-dark": document.getElementById("btnThemeChoiceClassicDark")
        };
        Object.keys(cardsTheme).forEach(t => {
            if (cardsTheme[t]) {
                if (t === themeName) cardsTheme[t].classList.add("active");
                else cardsTheme[t].classList.remove("active");
            }
        });

        const profActiveThemeLabel = document.getElementById("profActiveThemeLabel");
        if (profActiveThemeLabel) {
            profActiveThemeLabel.textContent = themeName === "dark" ? "Mode Gelap (Dark)" : themeName === "classic-dark" ? "Klasik Gelap" : "Mode Terang (Light)";
        }

        const prefs = getAdminPreferences();
        prefs.themePreference = themeName;
        saveAdminPreferencesToDB(prefs);

        showAdminToast("Tema Diperbarui", `Tampilan beralih ke ${themeName === 'dark' ? 'Mode Gelap' : themeName === 'classic-dark' ? 'Klasik Gelap' : 'Mode Terang'}.`, "success");
    };

    // Simpan Preferensi Notifikasi & Tampilan (Support silent execution)
    window.saveAdminPreferences = function (silent = false) {
        const toggleMentor = document.getElementById("profToggleNotifMentor");
        const togglePeserta = document.getElementById("profToggleNotifPeserta");
        const toggleConfirm = document.getElementById("profToggleConfirmAction");

        const prefs = getAdminPreferences();
        if (toggleMentor) prefs.notifyNewMentor = toggleMentor.checked;
        if (togglePeserta) prefs.notifyNewStudent = togglePeserta.checked;
        if (toggleConfirm) prefs.confirmAction = toggleConfirm.checked;

        saveAdminPreferencesToDB(prefs);
        if (!silent) {
            showAdminToast("Preferensi Disimpan", "Pengaturan notifikasi dan sistem berhasil disimpan.", "success");
        }
        return true;
    };

    // Modal Konfirmasi Logout
    window.openConfirmLogoutModal = function () {
        const modal = document.getElementById("modalConfirmLogoutAdmin");
        if (modal) modal.style.display = "flex";
    };

    window.closeConfirmLogoutModal = function () {
        const modal = document.getElementById("modalConfirmLogoutAdmin");
        if (modal) modal.style.display = "none";
    };

    // Modal Konfirmasi Reset Cache Demo Lokal (Modern Custom Modal - No Native Confirm)
    window.openModalConfirmResetCache = function () {
        const modal = document.getElementById("modalConfirmResetCache");
        if (modal) modal.style.display = "flex";
    };

    window.closeModalConfirmResetCache = function () {
        const modal = document.getElementById("modalConfirmResetCache");
        if (modal) modal.style.display = "none";
    };

    window.executeResetLocalDemoCache = function () {
        closeModalConfirmResetCache();
        localStorage.removeItem("HHI_USERS_DATABASE");
        localStorage.removeItem("hhi_kurikulum_db_v4");
        localStorage.removeItem("hhi_videos_db_v3");
        localStorage.removeItem("hhi_admin_notifications_v1");
        localStorage.removeItem("hhi_broadcast_announcements_v1");
        localStorage.removeItem(ADMIN_PREFERENCES_KEY);
        showAdminToast("Cache Direset", "Sistem memuat ulang data demonstrasi awal...", "success");
        setTimeout(() => {
            window.location.reload();
        }, 800);
    };

    window.resetLocalDemoCache = window.openModalConfirmResetCache;

    // =========================================================================
    // 11. SISTEM PUSAT NOTIFIKASI & SIARAN MASSAL (OPSI B RESMI)
    // =========================================================================
    const NOTIF_STORAGE_KEY = "hhi_admin_notifications_v1";
    const BROADCAST_STORAGE_KEY = "hhi_broadcast_announcements_v1";

    const DEFAULT_NOTIFICATIONS = [
        {
            id: "notif-1",
            type: "tugas",
            badgeText: "Tugas Masuk",
            badgeColor: "#2563eb",
            badgeBg: "rgba(37,99,235,0.1)",
            title: "Ahmad Subari mengumpulkan Evaluasi Checkpoint",
            desc: "Siswa telah menyelesaikan kuis pemahaman & tugas checkpoint Bab 1 Part 2.",
            time: "10 menit yang lalu",
            read: false
        },
        {
            id: "notif-2",
            type: "siswa",
            badgeText: "Pendaftaran",
            badgeColor: "#10b981",
            badgeBg: "rgba(16,185,129,0.1)",
            title: "Siti Rahma mendaftar ke Kelas Advokasi Publik",
            desc: "Peserta baru telah terverifikasi dan masuk ke daftar siswa aktif di kelas.",
            time: "35 menit yang lalu",
            read: false
        },
        {
            id: "notif-3",
            type: "mentor",
            badgeText: "Aktivitas Mentor",
            badgeColor: "#f59e0b",
            badgeBg: "rgba(245,158,11,0.1)",
            title: "Ir. H. Badra mengunggah materi video baru",
            desc: "Video pembelajaran '01 Pengantar Konstitusi Dasar' berhasil dipublish ke kurikulum.",
            time: "1 jam yang lalu",
            read: false
        },
        {
            id: "notif-4",
            type: "sistem",
            badgeText: "Sistem Cloud",
            badgeColor: "#64748b",
            badgeBg: "rgba(100,116,139,0.1)",
            title: "Sinkronisasi Cloudinary & Supabase Sukses",
            desc: "Pencadangan metadata video kurikulum otomatis berjalan normal tanpa kendala.",
            time: "3 jam yang lalu",
            read: true
        }
    ];

    const DEFAULT_BROADCASTS = [
        {
            id: "bc-1",
            title: "Webinar Pembekalan Advokasi Publik Batch 2",
            target: "Semua Pengguna",
            type: "Event ðŸ“…",
            message: "Webinar interaktif bersama Mentor Badra akan diadakan hari Sabtu pukul 19.30 WIB via Zoom. Harap persiapkan modul Bab 1.",
            banner: true,
            time: "Hari ini, 09:15 WIB",
            status: "Aktif"
        },
        {
            id: "bc-2",
            title: "Batas Akhir Evaluasi Pemahaman Bab 1",
            target: "Kelas Advokasi",
            type: "Tugas Baru ðŸ“‹",
            message: "Pengumpulan kuis checkpoint dan tugas mandiri Bab 1 paling lambat hari Minggu pukul 23:59 WIB.",
            banner: false,
            time: "Kemarin, 14:00 WIB",
            status: "Aktif"
        },
        {
            id: "bc-3",
            title: "Pemeliharaan Server Database Terjadwal",
            target: "Seluruh Mentor",
            type: "Penting âš ï¸",
            message: "Akan ada maintenance server Cloudinary & Supabase pada Minggu dini hari pukul 01.00 - 03.00 WIB.",
            banner: false,
            time: "2 hari lalu",
            status: "Selesai"
        }
    ];

    function getAdminNotifications() {
        try {
            const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
            if (!raw) {
                if (window.IS_ZERO_STATE) return [];
                localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(DEFAULT_NOTIFICATIONS));
                return DEFAULT_NOTIFICATIONS;
            }
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                if (window.IS_ZERO_STATE && JSON.stringify(parsed) === JSON.stringify(DEFAULT_NOTIFICATIONS)) {
                    return [];
                }
                return parsed;
            }
            return window.IS_ZERO_STATE ? [] : DEFAULT_NOTIFICATIONS;
        } catch (e) {
            return window.IS_ZERO_STATE ? [] : DEFAULT_NOTIFICATIONS;
        }
    }

    function saveAdminNotifications(list) {
        try {
            localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
            console.error("Gagal menyimpan notifikasi admin:", e);
        }
    }

    function getBroadcastAnnouncements() {
        try {
            const raw = localStorage.getItem(BROADCAST_STORAGE_KEY);
            if (!raw) {
                if (window.IS_ZERO_STATE) return [];
                localStorage.setItem(BROADCAST_STORAGE_KEY, JSON.stringify(DEFAULT_BROADCASTS));
                return DEFAULT_BROADCASTS;
            }
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                if (window.IS_ZERO_STATE && JSON.stringify(parsed) === JSON.stringify(DEFAULT_BROADCASTS)) {
                    return [];
                }
                return parsed;
            }
            return window.IS_ZERO_STATE ? [] : DEFAULT_BROADCASTS;
        } catch (e) {
            return window.IS_ZERO_STATE ? [] : DEFAULT_BROADCASTS;
        }
    }

    function saveBroadcastAnnouncements(list) {
        try {
            localStorage.setItem(BROADCAST_STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
            console.error("Gagal menyimpan broadcast:", e);
        }
    }

    let activeNotifCategory = "all";
    let activeBroadcastFilterTarget = "all";
    let broadcastSearchQuery = "";
    let notifMasukCurrentPage = 1;
    const NOTIF_PER_PAGE = 5;
    let broadcastCurrentPage = 1;
    const BROADCAST_PER_PAGE = 5;

    function updateNotificationBadges() {
        const notifs = getAdminNotifications();
        const unreadCount = notifs.filter(n => !n.read).length;
        const totalNotif = notifs.length;
        const countTugas = notifs.filter(n => n.type === "tugas").length;
        const countSiswa = notifs.filter(n => n.type === "siswa").length;
        const countMentor = notifs.filter(n => n.type === "mentor").length;
        const countSistem = notifs.filter(n => n.type === "sistem").length;

        const broadcasts = getBroadcastAnnouncements();
        const activeBroadcasts = broadcasts.filter(b => b.status === "Aktif").length;

        // Badge di sidebar
        const sidebarBadge = document.getElementById("badgeSidebarUnreadNotif");
        if (sidebarBadge) {
            sidebarBadge.textContent = unreadCount;
            sidebarBadge.style.display = unreadCount > 0 ? "inline-block" : "none";
        }

        // Kartu KPI
        const statTotal = document.getElementById("statNotifTotal");
        if (statTotal) statTotal.textContent = `${totalNotif} Notifikasi`;

        const statUnread = document.getElementById("statNotifUnread");
        if (statUnread) statUnread.textContent = `${unreadCount} Baru`;

        const statBc = document.getElementById("statBroadcastTotal");
        if (statBc) statBc.textContent = `${activeBroadcasts} Siaran Aktif`;

        // Update Chip Counters
        const chipAll = document.getElementById("chipCountAll");
        if (chipAll) chipAll.textContent = `(${totalNotif})`;
        const chipUnread = document.getElementById("chipCountUnread");
        if (chipUnread) chipUnread.textContent = `(${unreadCount})`;
        const chipTugas = document.getElementById("chipCountTugas");
        if (chipTugas) chipTugas.textContent = `(${countTugas})`;
        const chipSiswa = document.getElementById("chipCountSiswa");
        if (chipSiswa) chipSiswa.textContent = `(${countSiswa})`;
        const chipMentor = document.getElementById("chipCountMentor");
        if (chipMentor) chipMentor.textContent = `(${countMentor})`;
        const chipSistem = document.getElementById("chipCountSistem");
        if (chipSistem) chipSistem.textContent = `(${countSistem})`;
    }

    function filterNotifikasiByKpi(type) {
        if (type === "all") {
            switchNotifikasiSubTab("tabMasuk");
            const chip = document.querySelector("#containerFilterNotifChips .category-tag-chip:nth-child(1)");
            filterNotifikasiCategory(chip, "all");
        } else if (type === "unread") {
            switchNotifikasiSubTab("tabMasuk");
            const chip = document.querySelector("#containerFilterNotifChips .category-tag-chip:nth-child(2)");
            filterNotifikasiCategory(chip, "unread");
        } else if (type === "broadcast") {
            switchNotifikasiSubTab("tabBroadcast");
        }
    }

    function renderPusatNotifikasiView() {
        updateNotificationBadges();
        const btnSubtabMasuk = document.getElementById("btnSubtabNotifMasuk");
        if (btnSubtabMasuk && btnSubtabMasuk.classList.contains("active")) {
            renderNotifikasiMasukList();
        } else {
            renderBroadcastPengumumanTable();
        }
    }

    function switchNotifikasiSubTab(tabName) {
        const btnMasuk = document.getElementById("btnSubtabNotifMasuk");
        const btnBc = document.getElementById("btnSubtabBroadcast");
        const paneMasuk = document.getElementById("paneNotifMasukContainer");
        const paneBc = document.getElementById("paneBroadcastContainer");

        if (tabName === "tabMasuk") {
            if (btnMasuk) btnMasuk.classList.add("active");
            if (btnBc) btnBc.classList.remove("active");
            if (paneMasuk) paneMasuk.style.display = "block";
            if (paneBc) paneBc.style.display = "none";
            renderNotifikasiMasukList();
        } else {
            if (btnBc) btnBc.classList.add("active");
            if (btnMasuk) btnMasuk.classList.remove("active");
            if (paneMasuk) paneMasuk.style.display = "none";
            if (paneBc) paneBc.style.display = "block";
            renderBroadcastPengumumanTable();
        }
        updateNotificationBadges();
    }

    function filterNotifikasiCategory(chipEl, category) {
        const chipsContainer = document.getElementById("containerFilterNotifChips");
        if (chipsContainer) {
            chipsContainer.querySelectorAll(".category-tag-chip").forEach(c => c.classList.remove("active"));
        }
        if (chipEl) chipEl.classList.add("active");
        activeNotifCategory = category;
        notifMasukCurrentPage = 1;
        renderNotifikasiMasukList();
    }

    function changeNotifMasukPage(page) {
        notifMasukCurrentPage = page;
        renderNotifikasiMasukList();
        const container = document.getElementById("paneNotifMasukContainer");
        if (container) container.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function renderNotifikasiMasukList() {
        const container = document.getElementById("containerListNotifikasiMasuk");
        const infoEl = document.getElementById("paginationNotifMasukInfo");
        const btnContainer = document.getElementById("paginationNotifMasukButtons");
        if (!container) return;

        let notifs = getAdminNotifications();
        if (activeNotifCategory === "unread") {
            notifs = notifs.filter(n => !n.read);
        } else if (activeNotifCategory !== "all") {
            notifs = notifs.filter(n => n.type === activeNotifCategory);
        }

        const totalItems = notifs.length;
        const totalPages = Math.ceil(totalItems / NOTIF_PER_PAGE) || 1;
        if (notifMasukCurrentPage > totalPages) notifMasukCurrentPage = totalPages;
        if (notifMasukCurrentPage < 1) notifMasukCurrentPage = 1;

        if (totalItems === 0) {
            container.innerHTML = `
                <div style="background:var(--bg-card); border:1.5px dashed var(--border-color); border-radius:16px; padding:40px 20px; text-align:center;">
                    <div style="font-size:36px; margin-bottom:8px;">ðŸ“­</div>
                    <div style="font-size:14px; font-weight:800; color:var(--text-main);">Tidak Ada Notifikasi</div>
                    <p style="font-size:12px; color:var(--text-muted); margin:4px 0 0 0;">Semua notifikasi dalam kategori ini telah dibersihkan atau belum tersedia.</p>
                </div>
            `;
            if (infoEl) infoEl.textContent = "Menampilkan 0 notifikasi";
            if (btnContainer) btnContainer.innerHTML = "";
            return;
        }

        const startIndex = (notifMasukCurrentPage - 1) * NOTIF_PER_PAGE;
        const pageItems = notifs.slice(startIndex, startIndex + NOTIF_PER_PAGE);

        container.innerHTML = pageItems.map(item => {
            const isUnread = !item.read;
            const borderStyle = isUnread ? "border-left: 4px solid #2563eb;" : "opacity: 0.9;";
            const bgCard = "background:var(--bg-card);";

            return `
                <div onclick="openModalDetailNotif('${item.id}')" style="${bgCard} border:1.5px solid var(--border-color); ${borderStyle} border-radius:14px; padding:16px 20px; display:flex; align-items:flex-start; justify-content:space-between; gap:16px; cursor:pointer; transition:all 0.2s ease;" title="Klik untuk melihat rincian & aksi lengkap">
                    <div style="display:flex; align-items:flex-start; gap:14px; flex:1;">
                        <div style="margin-top:5px; width:10px; height:10px; border-radius:50%; background:${isUnread ? '#2563eb' : 'transparent'}; flex-shrink:0;"></div>
                        <div style="flex:1;">
                            <div style="display:flex; align-items:center; gap:8px; margin-bottom:5px; flex-wrap:wrap;">
                                <span style="display:inline-block; font-size:10.5px; font-weight:800; color:${item.badgeColor || '#2563eb'}; background:${item.badgeBg || 'rgba(37,99,235,0.1)'}; padding:3px 10px; border-radius:999px;">
                                    ${escapeHtml(item.badgeText || item.type)}
                                </span>
                                <span style="font-size:11px; color:var(--text-muted);">â€¢ ${escapeHtml(item.time)}</span>
                                ${isUnread ? '<span style="font-size:9.5px; font-weight:900; color:#ef4444; background:rgba(239,68,68,0.1); padding:2px 7px; border-radius:6px;">BARU</span>' : ''}
                            </div>
                            <h4 style="font-size:13.5px; font-weight:900; color:var(--text-main); margin:0 0 4px 0;">${escapeHtml(item.title)}</h4>
                            <p style="font-size:12px; color:var(--text-muted); margin:0; line-height:1.45;">${escapeHtml(item.desc)}</p>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0; flex-wrap:wrap; justify-content:flex-end;">
                        <button type="button" onclick="event.stopPropagation(); openModalDetailNotif('${item.id}')" title="Buka rincian lengkap notifikasi" style="padding:6px 12px; border-radius:8px; border:1px solid #2563eb; background:rgba(37,99,235,0.08); color:#2563eb; font-size:11px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:4px;">
                            <span>ðŸ‘ï¸</span> <span>Rincian</span>
                        </button>
                        <button type="button" onclick="event.stopPropagation(); directJumpFromNotif('${item.type}', '${item.id}')" title="Buka aksi langsung ke modul terkait" style="padding:6px 12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-page); color:var(--text-main); font-size:11px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:4px;">
                            <span>âš¡</span> <span>Buka Modul</span>
                        </button>
                        ${isUnread ? `
                            <button type="button" onclick="event.stopPropagation(); markNotifikasiRead('${item.id}')" title="Tandai telah dibaca" style="padding:6px 10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-page); color:var(--text-main); font-size:11px; font-weight:800; cursor:pointer;">
                                âœ“ Dibaca
                            </button>
                        ` : ''}
                        <button type="button" onclick="event.stopPropagation(); deleteNotifikasi('${item.id}')" title="Hapus notifikasi" style="padding:6px 10px; border-radius:8px; border:1px solid rgba(239,68,68,0.25); background:rgba(239,68,68,0.06); color:#ef4444; font-size:11px; font-weight:800; cursor:pointer;">
                            ðŸ—‘ï¸
                        </button>
                    </div>
                </div>
            `;
        }).join("");

        // Render Pagination Info & Buttons
        if (infoEl) {
            const endItem = Math.min(startIndex + NOTIF_PER_PAGE, totalItems);
            infoEl.textContent = `Menampilkan ${startIndex + 1}-${endItem} dari ${totalItems} notifikasi`;
        }

        if (btnContainer) {
            let btnsHtml = "";
            btnsHtml += `<button type="button" class="btn-page-nav" onclick="changeNotifMasukPage(${notifMasukCurrentPage - 1})" ${notifMasukCurrentPage === 1 ? "disabled" : ""}>&larr; Prev</button>`;
            for (let p = 1; p <= totalPages; p++) {
                btnsHtml += `<button type="button" class="btn-page-num ${p === notifMasukCurrentPage ? "active" : ""}" onclick="changeNotifMasukPage(${p})">${p}</button>`;
            }
            btnsHtml += `<button type="button" class="btn-page-nav" onclick="changeNotifMasukPage(${notifMasukCurrentPage + 1})" ${notifMasukCurrentPage === totalPages ? "disabled" : ""}>Next &rarr;</button>`;
            btnContainer.innerHTML = btnsHtml;
        }
    }

    // Modal Detail Notifikasi Masuk
    function openModalDetailNotif(id) {
        const notifs = getAdminNotifications();
        const item = notifs.find(n => n.id === id);
        if (!item) return;

        const modal = document.getElementById("modalDetailNotifikasiMasuk");
        if (!modal) return;

        const inputId = document.getElementById("modalDetailNotifId");
        const iconEl = document.getElementById("modalDetailNotifIcon");
        const badgeEl = document.getElementById("modalDetailNotifBadge");
        const statusBadgeEl = document.getElementById("modalDetailNotifStatusBadge");
        const timeEl = document.getElementById("modalDetailNotifTime");
        const titleEl = document.getElementById("modalDetailNotifTitle");
        const descEl = document.getElementById("modalDetailNotifDesc");
        const actorEl = document.getElementById("modalDetailNotifActor");
        const scopeEl = document.getElementById("modalDetailNotifScope");
        const actionContainer = document.getElementById("modalDetailNotifActionButtons");
        const btnToggleRead = document.getElementById("btnToggleReadDetailNotif");

        if (inputId) inputId.value = item.id;
        if (badgeEl) {
            badgeEl.textContent = item.badgeText || item.type;
            badgeEl.style.color = item.badgeColor || "#2563eb";
            badgeEl.style.background = item.badgeBg || "rgba(37,99,235,0.1)";
        }
        if (statusBadgeEl) {
            statusBadgeEl.textContent = item.read ? "TELAH DIBACA" : "BELUM DIBACA";
            statusBadgeEl.style.color = item.read ? "#10b981" : "#ef4444";
            statusBadgeEl.style.background = item.read ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)";
        }
        if (timeEl) timeEl.textContent = item.time;
        if (titleEl) titleEl.textContent = item.title;
        if (descEl) descEl.textContent = item.desc;

        if (btnToggleRead) {
            btnToggleRead.textContent = item.read ? "Tandai Belum Dibaca" : "âœ“ Tandai Dibaca";
        }

        // Tentukan Aktor & Scope berdasarkan judul/tipe
        let actor = "Sistem / Operator";
        let scope = "HHI Academy Global";
        let iconSymbol = "ðŸ“¬";

        if (item.type === "tugas") {
            iconSymbol = "ðŸ“‹";
            scope = "Kelas Advokasi Publik (Bab 1 Checkpoint)";
            if (item.title.toLowerCase().includes("ahmad")) actor = "Ahmad Subari (Siswa)";
            else actor = "Peserta Kursus";
        } else if (item.type === "siswa") {
            iconSymbol = "ðŸ‘¥";
            scope = "Pendaftaran & Verifikasi Siswa";
            if (item.title.toLowerCase().includes("siti")) actor = "Siti Rahma (Siswa)";
            else actor = "Calon Peserta Baru";
        } else if (item.type === "mentor") {
            iconSymbol = "ðŸŽ“";
            scope = "Kurikulum & Konten Pengajar";
            if (item.title.toLowerCase().includes("badra")) actor = "Ir. H. Badra (Mentor)";
            else actor = "Pengajar / Mentor";
        } else if (item.type === "sistem") {
            iconSymbol = "âš™ï¸";
            scope = "Cloudinary CDN & Supabase DB";
            actor = "Antigravity Cloud Synchronizer";
        }

        if (iconEl) iconEl.textContent = iconSymbol;
        if (actorEl) actorEl.textContent = actor;
        if (scopeEl) scopeEl.textContent = scope;

        // Render Action Buttons Terarah
        if (actionContainer) {
            if (item.type === "tugas") {
                actionContainer.innerHTML = `
                    <button type="button" onclick="closeModalDetailNotif(); directJumpFromNotif('tugas', '${item.id}')" style="padding:10px 14px; border-radius:10px; border:none; background:#2563eb; color:#ffffff; font-size:12px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:space-between;">
                        <span>ðŸ“ Periksa di Penilaian Kelas &amp; Kuis</span>
                        <span>&rarr;</span>
                    </button>
                    <button type="button" onclick="closeModalDetailNotif(); switchAdminSection('viewKurikulum'); if(typeof openKurikulumDetailClass==='function') openKurikulumDetailClass('kls-advokasi-01');" style="padding:10px 14px; border-radius:10px; border:1px solid var(--border-color); background:var(--bg-page); color:var(--text-main); font-size:12px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:space-between;">
                        <span>ðŸ“– Buka Silabus &amp; Materi Kelas</span>
                        <span>&rarr;</span>
                    </button>
                `;
            } else if (item.type === "siswa") {
                actionContainer.innerHTML = `
                    <button type="button" onclick="closeModalDetailNotif(); directJumpFromNotif('siswa', '${item.id}')" style="padding:10px 14px; border-radius:10px; border:none; background:#10b981; color:#ffffff; font-size:12px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:space-between;">
                        <span>ðŸ‘¤ Buka Profil Pengguna di Manajemen User</span>
                        <span>&rarr;</span>
                    </button>
                `;
            } else if (item.type === "mentor") {
                actionContainer.innerHTML = `
                    <button type="button" onclick="closeModalDetailNotif(); directJumpFromNotif('mentor', '${item.id}')" style="padding:10px 14px; border-radius:10px; border:none; background:#f59e0b; color:#ffffff; font-size:12px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:space-between;">
                        <span>ðŸŽ“ Periksa Antrean Approval &amp; Mentor</span>
                        <span>&rarr;</span>
                    </button>
                `;
            } else if (item.type === "sistem") {
                actionContainer.innerHTML = `
                    <button type="button" onclick="closeModalDetailNotif(); directJumpFromNotif('sistem', '${item.id}')" style="padding:10px 14px; border-radius:10px; border:none; background:#64748b; color:#ffffff; font-size:12px; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:space-between;">
                        <span>âš™ï¸ Buka Pengaturan Cloud &amp; Realtime</span>
                        <span>&rarr;</span>
                    </button>
                `;
            }
        }

        modal.style.display = "flex";
    }

    function closeModalDetailNotif() {
        const modal = document.getElementById("modalDetailNotifikasiMasuk");
        if (modal) modal.style.display = "none";
    }

    function toggleReadModalDetailNotif() {
        const inputId = document.getElementById("modalDetailNotifId");
        if (!inputId || !inputId.value) return;
        const notifs = getAdminNotifications();
        const item = notifs.find(n => n.id === inputId.value);
        if (item) {
            item.read = !item.read;
            saveAdminNotifications(notifs);
            updateNotificationBadges();
            renderNotifikasiMasukList();
            openModalDetailNotif(item.id);
            showAdminToast(
                item.read ? "Ditandai Dibaca" : "Ditandai Belum Dibaca",
                `Status notifikasi telah diperbarui.`,
                "success"
            );
        }
    }

    function deleteModalDetailNotif() {
        const inputId = document.getElementById("modalDetailNotifId");
        if (!inputId || !inputId.value) return;
        deleteNotifikasi(inputId.value);
        closeModalDetailNotif();
    }

    // Direct High-Precision Navigation
    function directJumpFromNotif(type, notifId) {
        closeModalDetailNotif();

        // Otomatis tandai dibaca jika belum
        let notifs = getAdminNotifications();
        const item = notifs.find(n => n.id === notifId);
        if (item && !item.read) {
            item.read = true;
            saveAdminNotifications(notifs);
            updateNotificationBadges();
            renderNotifikasiMasukList();
        }

        if (type === "tugas") {
            switchAdminSection("viewKurikulum");
            if (typeof switchPusatKurikulumTab === "function") {
                setTimeout(() => switchPusatKurikulumTab("tabPenilaian"), 100);
            }
            showAdminToast("Penilaian Siswa", "Mengarahkan langsung ke tab Penilaian Kelas & Kuis.", "info");
        } else if (type === "siswa") {
            switchAdminSection("viewUsers");
            const userSearch = document.getElementById("searchMasterUsers");
            if (userSearch) {
                userSearch.value = item && item.title.includes("Siti") ? "Siti" : "";
                userSearch.dispatchEvent(new Event("input"));
            }
            showAdminToast("Manajemen Pengguna", "Mengarahkan ke data pengguna & siswa.", "info");
        } else if (type === "mentor") {
            switchAdminSection("viewApproval");
            showAdminToast("Antrean Mentor", "Mengarahkan ke modul verifikasi pengajar / mentor.", "info");
        } else if (type === "sistem") {
            switchAdminSection("viewCloud");
            showAdminToast("Konfigurasi Cloud", "Mengarahkan ke status Cloud & Supabase.", "info");
        } else {
            showAdminToast("Notifikasi", "Notifikasi telah ditinjau.", "info");
        }
    }

    function bukaAksiNotif(type, notifId) {
        directJumpFromNotif(type, notifId);
    }

    function markNotifikasiRead(id) {
        let notifs = getAdminNotifications();
        const item = notifs.find(n => n.id === id);
        if (item) {
            item.read = true;
            saveAdminNotifications(notifs);
            updateNotificationBadges();
            renderNotifikasiMasukList();
            showAdminToast("Notifikasi Dibaca", "Notifikasi telah ditandai selesai.", "success");
        }
    }

    function markAllNotifikasiRead() {
        let notifs = getAdminNotifications();
        if (notifs.length === 0) return;
        notifs.forEach(n => n.read = true);
        saveAdminNotifications(notifs);
        updateNotificationBadges();
        renderNotifikasiMasukList();
        showAdminToast("Semua Dibaca", "Semua notifikasi masuk berhasil ditandai telah dibaca.", "success");
    }

    function deleteNotifikasi(id) {
        let notifs = getAdminNotifications();
        notifs = notifs.filter(n => n.id !== id);
        saveAdminNotifications(notifs);
        updateNotificationBadges();
        renderNotifikasiMasukList();
        showAdminToast("Notifikasi Dihapus", "Item notifikasi telah dihapus dari log sistem.", "error");
    }

    function clearAllNotifikasi() {
        saveAdminNotifications([]);
        updateNotificationBadges();
        renderNotifikasiMasukList();
        showAdminToast("Riwayat Dibersihkan", "Seluruh notifikasi masuk telah dihapus.", "success");
    }

    function changeBroadcastPage(page) {
        broadcastCurrentPage = page;
        renderBroadcastPengumumanTable();
        const container = document.getElementById("paneBroadcastContainer");
        if (container) container.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function renderBroadcastPengumumanTable() {
        const tbody = document.getElementById("tbodyBroadcastPengumumanList");
        const infoEl = document.getElementById("paginationBroadcastInfo");
        const btnContainer = document.getElementById("paginationBroadcastButtons");
        if (!tbody) return;

        let list = getBroadcastAnnouncements();

        // Filter target
        if (activeBroadcastFilterTarget !== "all") {
            const tgt = activeBroadcastFilterTarget.toLowerCase();
            list = list.filter(b => b.target && b.target.toLowerCase().includes(tgt));
        }

        // Filter search
        if (broadcastSearchQuery.trim()) {
            const q = broadcastSearchQuery.toLowerCase();
            list = list.filter(b =>
                (b.title && b.title.toLowerCase().includes(q)) ||
                (b.message && b.message.toLowerCase().includes(q)) ||
                (b.type && b.type.toLowerCase().includes(q))
            );
        }

        const totalItems = list.length;
        const totalPages = Math.ceil(totalItems / BROADCAST_PER_PAGE) || 1;
        if (broadcastCurrentPage > totalPages) broadcastCurrentPage = totalPages;
        if (broadcastCurrentPage < 1) broadcastCurrentPage = 1;

        if (totalItems === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center; padding:32px 16px; color:var(--text-muted); font-size:12.5px;">
                        ðŸ“¢ Belum ada pengumuman siaran yang cocok dengan pencarian atau filter.
                    </td>
                </tr>
            `;
            if (infoEl) infoEl.textContent = "Menampilkan 0 siaran";
            if (btnContainer) btnContainer.innerHTML = "";
            return;
        }

        const startIndex = (broadcastCurrentPage - 1) * BROADCAST_PER_PAGE;
        const pageItems = list.slice(startIndex, startIndex + BROADCAST_PER_PAGE);

        tbody.innerHTML = pageItems.map(item => {
            const isAktif = item.status === "Aktif";
            const statusClass = isAktif ? "status-pill active" : "status-pill default";
            const bannerBadge = item.banner ? '<span style="font-size:9.5px; font-weight:800; background:rgba(37,99,235,0.12); color:#2563eb; padding:2px 7px; border-radius:6px; margin-left:6px;">ðŸ”” Banner Home</span>' : '';

            return `
                <tr onclick="openModalDetailBroadcast('${item.id}')" style="cursor:pointer;" title="Klik untuk pratinjau lengkap">
                    <td>
                        <div style="font-weight:900; font-size:13px; color:var(--text-main);">${escapeHtml(item.title)} ${bannerBadge}</div>
                        <div style="font-size:11.5px; color:var(--text-muted); margin-top:3px; max-width:340px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                            ${escapeHtml(item.message)}
                        </div>
                    </td>
                    <td>
                        <span style="font-size:11px; font-weight:800; background:var(--bg-page); border:1px solid var(--border-color); padding:3px 9px; border-radius:6px; color:var(--text-main);">
                            ðŸ‘¥ ${escapeHtml(item.target)}
                        </span>
                    </td>
                    <td>
                        <span style="font-size:11.5px; font-weight:700; color:var(--text-main);">${escapeHtml(item.type)}</span>
                    </td>
                    <td>
                        <span style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(item.time)}</span>
                    </td>
                    <td>
                        <span class="${statusClass}">${isAktif ? 'â— Aktif Tayang' : 'â—‹ Selesai'}</span>
                    </td>
                    <td style="text-align:right;">
                        <div style="display:inline-flex; gap:6px; align-items:center;" onclick="event.stopPropagation()">
                            <button type="button" onclick="openModalDetailBroadcast('${item.id}')" title="Lihat pratinjau lengkap" style="padding:5px 9px; border-radius:7px; border:1px solid #2563eb; background:rgba(37,99,235,0.08); color:#2563eb; font-size:11px; font-weight:700; cursor:pointer;">
                                ðŸ‘ï¸ Pratinjau
                            </button>
                            <button type="button" onclick="toggleBroadcastStatus('${item.id}')" title="Ubah status siar" style="padding:5px 9px; border-radius:7px; border:1px solid var(--border-color); background:var(--bg-page); color:var(--text-main); font-size:11px; font-weight:700; cursor:pointer;">
                                ${isAktif ? 'Arsipkan' : 'Aktifkan'}
                            </button>
                            <button type="button" onclick="openModalKirimBroadcast('${item.id}')" title="Edit siaran" style="padding:5px 9px; border-radius:7px; border:1px solid var(--border-color); background:var(--bg-page); color:var(--text-main); font-size:11px; font-weight:700; cursor:pointer;">
                                âœï¸
                            </button>
                            <button type="button" onclick="deleteBroadcastPengumuman('${item.id}')" title="Hapus siaran" style="padding:5px 9px; border-radius:7px; border:1px solid rgba(239,68,68,0.3); background:rgba(239,68,68,0.06); color:#ef4444; font-size:11px; font-weight:700; cursor:pointer;">
                                ðŸ—‘ï¸
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        // Render Pagination Info & Buttons
        if (infoEl) {
            const endItem = Math.min(startIndex + BROADCAST_PER_PAGE, totalItems);
            infoEl.textContent = `Menampilkan ${startIndex + 1}-${endItem} dari ${totalItems} siaran`;
        }

        if (btnContainer) {
            let btnsHtml = "";
            btnsHtml += `<button type="button" class="btn-page-nav" onclick="changeBroadcastPage(${broadcastCurrentPage - 1})" ${broadcastCurrentPage === 1 ? "disabled" : ""}>&larr; Prev</button>`;
            for (let p = 1; p <= totalPages; p++) {
                btnsHtml += `<button type="button" class="btn-page-num ${p === broadcastCurrentPage ? "active" : ""}" onclick="changeBroadcastPage(${p})">${p}</button>`;
            }
            btnsHtml += `<button type="button" class="btn-page-nav" onclick="changeBroadcastPage(${broadcastCurrentPage + 1})" ${broadcastCurrentPage === totalPages ? "disabled" : ""}>Next &rarr;</button>`;
            btnContainer.innerHTML = btnsHtml;
        }
    }

    // Modal Detail & Pratinjau Broadcast
    function openModalDetailBroadcast(id) {
        const list = getBroadcastAnnouncements();
        const item = list.find(b => b.id === id);
        if (!item) return;

        const modal = document.getElementById("modalDetailSiaranPengumuman");
        if (!modal) return;

        const inputId = document.getElementById("modalDetailBcId");
        const bannerTitle = document.getElementById("modalDetailBcBannerTitle");
        const bannerMsg = document.getElementById("modalDetailBcBannerMsg");
        const bannerStatusBadge = document.getElementById("modalDetailBcBannerStatusBadge");
        const bannerBox = document.getElementById("modalDetailBcBannerBox");
        const typeBadge = document.getElementById("modalDetailBcTypeBadge");
        const targetBadge = document.getElementById("modalDetailBcTargetBadge");
        const statusEl = document.getElementById("modalDetailBcStatus");
        const fullTitle = document.getElementById("modalDetailBcFullTitle");
        const fullMsg = document.getElementById("modalDetailBcFullMsg");
        const timeEl = document.getElementById("modalDetailBcTime");
        const codeIdEl = document.getElementById("modalDetailBcCodedId");
        const btnToggleStatus = document.getElementById("btnToggleStatusDetailBc");

        if (inputId) inputId.value = item.id;
        if (bannerTitle) bannerTitle.textContent = item.title;
        if (bannerMsg) bannerMsg.textContent = item.message;

        if (bannerStatusBadge) {
            bannerStatusBadge.textContent = item.banner ? "Banner Aktif di Home" : "Banner Dimatikan";
            bannerStatusBadge.style.background = item.banner ? "rgba(37,99,235,0.1)" : "rgba(100,116,139,0.1)";
            bannerStatusBadge.style.color = item.banner ? "#2563eb" : "#64748b";
        }
        if (bannerBox) {
            bannerBox.style.opacity = item.banner ? "1" : "0.45";
        }

        if (typeBadge) typeBadge.textContent = item.type;
        if (targetBadge) targetBadge.textContent = `ðŸ‘¥ ${item.target}`;
        if (statusEl) {
            const isAktif = item.status === "Aktif";
            statusEl.className = isAktif ? "status-pill active" : "status-pill default";
            statusEl.textContent = isAktif ? "â— Aktif Tayang" : "â—‹ Selesai";
        }
        if (fullTitle) fullTitle.textContent = item.title;
        if (fullMsg) fullMsg.textContent = item.message;
        if (timeEl) timeEl.textContent = item.time;
        if (codeIdEl) codeIdEl.textContent = item.id;

        if (btnToggleStatus) {
            btnToggleStatus.textContent = item.status === "Aktif" ? "Arsipkan" : "Aktifkan";
        }

        modal.style.display = "flex";
    }

    function closeModalDetailBroadcast() {
        const modal = document.getElementById("modalDetailSiaranPengumuman");
        if (modal) modal.style.display = "none";
    }

    function toggleStatusFromModalDetailBc() {
        const inputId = document.getElementById("modalDetailBcId");
        if (!inputId || !inputId.value) return;
        toggleBroadcastStatus(inputId.value);
        openModalDetailBroadcast(inputId.value);
    }

    function editFromModalDetailBc() {
        const inputId = document.getElementById("modalDetailBcId");
        if (!inputId || !inputId.value) return;
        const id = inputId.value;
        closeModalDetailBroadcast();
        openModalKirimBroadcast(id);
    }

    function deleteFromModalDetailBc() {
        const inputId = document.getElementById("modalDetailBcId");
        if (!inputId || !inputId.value) return;
        deleteBroadcastPengumuman(inputId.value);
        closeModalDetailBroadcast();
    }

    // Modal Simulasi Notifikasi Masuk
    function openModalSimulasiTambahNotif() {
        const modal = document.getElementById("modalSimulasiTambahNotif");
        const titleInput = document.getElementById("simulasiNotifTitle");
        const descInput = document.getElementById("simulasiNotifDesc");
        if (!modal) return;

        if (titleInput) titleInput.value = "";
        if (descInput) descInput.value = "";
        modal.style.display = "flex";
        setTimeout(() => { if (titleInput) titleInput.focus(); }, 100);
    }

    function closeModalSimulasiTambahNotif() {
        const modal = document.getElementById("modalSimulasiTambahNotif");
        if (modal) modal.style.display = "none";
    }

    function submitSimulasiTambahNotif() {
        const typeSelect = document.getElementById("simulasiNotifType");
        const titleInput = document.getElementById("simulasiNotifTitle");
        const descInput = document.getElementById("simulasiNotifDesc");

        const type = typeSelect ? typeSelect.value : "tugas";
        const title = (titleInput ? titleInput.value : "").trim();
        const desc = (descInput ? descInput.value : "").trim();

        if (!title || !desc) {
            showAdminToast("Data Belum Lengkap", "Judul dan deskripsi notifikasi wajib diisi!", "warning");
            return;
        }

        let badgeText = "Tugas Masuk";
        let badgeColor = "#2563eb";
        let badgeBg = "rgba(37,99,235,0.1)";

        if (type === "siswa") {
            badgeText = "Pendaftaran";
            badgeColor = "#10b981";
            badgeBg = "rgba(16,185,129,0.1)";
        } else if (type === "mentor") {
            badgeText = "Aktivitas Mentor";
            badgeColor = "#f59e0b";
            badgeBg = "rgba(245,158,11,0.1)";
        } else if (type === "sistem") {
            badgeText = "Sistem Cloud";
            badgeColor = "#64748b";
            badgeBg = "rgba(100,116,139,0.1)";
        }

        const newNotif = {
            id: "notif-" + Date.now(),
            type: type,
            badgeText: badgeText,
            badgeColor: badgeColor,
            badgeBg: badgeBg,
            title: title,
            desc: desc,
            time: "Baru saja",
            read: false
        };

        const list = getAdminNotifications();
        list.unshift(newNotif);
        saveAdminNotifications(list);

        closeModalSimulasiTambahNotif();
        updateNotificationBadges();
        notifMasukCurrentPage = 1;
        renderNotifikasiMasukList();
        showAdminToast("Notifikasi Masuk!", `Notifikasi baru "${title}" berhasil disimulasikan.`, "success");
    }

    function simulasiTutupBannerModal() {
        const checkBanner = document.getElementById("checkBroadcastBanner");
        if (checkBanner) {
            checkBanner.checked = !checkBanner.checked;
            updateLiveBroadcastBannerPreview();
            showAdminToast(
                checkBanner.checked ? "Banner Diaktifkan" : "Banner Ditutup",
                checkBanner.checked ? "Banner akan muncul di dashboard siswa." : "Simulasi: Banner disembunyikan.",
                "info"
            );
        }
    }

    function updateLiveBroadcastBannerPreview() {
        const inputTitle = document.getElementById("inputBroadcastTitle");
        const inputMsg = document.getElementById("inputBroadcastMessage");
        const checkBanner = document.getElementById("checkBroadcastBanner");
        const wrapper = document.getElementById("wrapperLiveBannerBroadcast");
        const previewTitle = document.getElementById("livePreviewBroadcastTitle");
        const previewMsg = document.getElementById("livePreviewBroadcastMsg");

        const isChecked = checkBanner ? checkBanner.checked : true;
        const title = (inputTitle && inputTitle.value.trim()) || "Webinar Pembekalan Advokasi Publik";
        const msg = (inputMsg && inputMsg.value.trim()) || "Harap seluruh peserta menghadiri webinar tepat waktu...";

        if (wrapper) {
            wrapper.style.opacity = isChecked ? "1" : "0.45";
        }
        if (previewTitle) previewTitle.textContent = title;
        if (previewMsg) previewMsg.textContent = msg;
    }

    function exportBroadcastCSV() {
        const broadcasts = getBroadcastAnnouncements();
        if (!broadcasts || broadcasts.length === 0) {
            showAdminToast("Data Kosong", "Tidak ada data siaran pengumuman untuk diekspor.", "warning");
            return;
        }

        let csvContent = "\uFEFF"; // UTF-8 BOM agar rapi di Microsoft Excel
        csvContent += '"ID","Judul Pengumuman","Target Penerima","Kategori Tipe","Waktu Siar","Status","Banner Home","Isi Pesan"\r\n';

        broadcasts.forEach(b => {
            const row = [
                `"${(b.id || '').replace(/"/g, '""')}"`,
                `"${(b.title || '').replace(/"/g, '""')}"`,
                `"${(b.target || '').replace(/"/g, '""')}"`,
                `"${(b.type || '').replace(/"/g, '""')}"`,
                `"${(b.time || '').replace(/"/g, '""')}"`,
                `"${(b.status || '').replace(/"/g, '""')}"`,
                `"${b.banner ? 'Ya' : 'Tidak'}"`,
                `"${(b.message || '').replace(/"/g, '""').replace(/[\r\n]+/g, ' ')}"`
            ];
            csvContent += row.join(",") + "\r\n";
        });

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const todayStr = new Date().toISOString().slice(0, 10);
        link.setAttribute("href", url);
        link.setAttribute("download", `rekap-siaran-pengumuman-${todayStr}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showAdminToast("Ekspor Berhasil", "Rekap pengumuman siaran berhasil diunduh dalam format Excel CSV.", "success");
    }

    function openModalKirimBroadcast(id = null) {
        const modal = document.getElementById("modalKirimBroadcast");
        const titleModal = document.getElementById("titleModalBroadcast");
        const inputId = document.getElementById("inputBroadcastId");
        const inputTitle = document.getElementById("inputBroadcastTitle");
        const selectTarget = document.getElementById("selectBroadcastTarget");
        const selectType = document.getElementById("selectBroadcastType");
        const inputMsg = document.getElementById("inputBroadcastMessage");
        const checkBanner = document.getElementById("checkBroadcastBanner");

        if (!modal) return;

        if (id) {
            const list = getBroadcastAnnouncements();
            const item = list.find(b => b.id === id);
            if (item) {
                if (titleModal) titleModal.textContent = "âœï¸ Edit Pengumuman Siaran";
                if (inputId) inputId.value = item.id;
                if (inputTitle) inputTitle.value = item.title;
                if (selectTarget) selectTarget.value = item.target;
                if (selectType) selectType.value = item.type;
                if (inputMsg) inputMsg.value = item.message;
                if (checkBanner) checkBanner.checked = !!item.banner;
            }
        } else {
            if (titleModal) titleModal.textContent = "ðŸ“¢ Buat Pengumuman Siaran Baru";
            if (inputId) inputId.value = "";
            if (inputTitle) inputTitle.value = "";
            if (selectTarget) selectTarget.value = "Semua Pengguna";
            if (selectType) selectType.value = "Info Umum â„¹ï¸";
            if (inputMsg) inputMsg.value = "";
            if (checkBanner) checkBanner.checked = true;
        }

        updateLiveBroadcastBannerPreview();
        modal.style.display = "flex";
        setTimeout(() => { if (inputTitle) inputTitle.focus(); }, 100);
    }

    function closeModalKirimBroadcast() {
        const modal = document.getElementById("modalKirimBroadcast");
        if (modal) modal.style.display = "none";
    }

    function submitKirimBroadcast() {
        const inputId = document.getElementById("inputBroadcastId");
        const inputTitle = document.getElementById("inputBroadcastTitle");
        const selectTarget = document.getElementById("selectBroadcastTarget");
        const selectType = document.getElementById("selectBroadcastType");
        const inputMsg = document.getElementById("inputBroadcastMessage");
        const checkBanner = document.getElementById("checkBroadcastBanner");

        const title = (inputTitle ? inputTitle.value : "").trim();
        const target = selectTarget ? selectTarget.value : "Semua Pengguna";
        const type = selectType ? selectType.value : "Info Umum â„¹ï¸";
        const message = (inputMsg ? inputMsg.value : "").trim();
        const banner = checkBanner ? checkBanner.checked : false;
        const id = inputId ? inputId.value : "";

        if (!title || !message) {
            showAdminToast("Data Belum Lengkap", "Judul dan isi pesan siaran wajib diisi!", "warning");
            return;
        }

        let list = getBroadcastAnnouncements();

        if (id) {
            const idx = list.findIndex(b => b.id === id);
            if (idx !== -1) {
                list[idx].title = title;
                list[idx].target = target;
                list[idx].type = type;
                list[idx].message = message;
                list[idx].banner = banner;
                showAdminToast("Siaran Diperbarui!", `Pengumuman "${title}" berhasil diupdate.`, "success");
            }
        } else {
            const newObj = {
                id: "bc-" + Date.now(),
                title: title,
                target: target,
                type: type,
                message: message,
                banner: banner,
                time: "Baru saja",
                status: "Aktif"
            };
            list.unshift(newObj);
            showAdminToast("Siaran Dikirim!", `Pengumuman massal berhasil disiarkan ke ${target}.`, "success");
        }

        saveBroadcastAnnouncements(list);
        closeModalKirimBroadcast();
        updateNotificationBadges();
        renderBroadcastPengumumanTable();
    }

    function deleteBroadcastPengumuman(id) {
        if (!confirm("Apakah Anda yakin ingin menghapus siaran pengumuman ini?")) return;
        let list = getBroadcastAnnouncements();
        list = list.filter(b => b.id !== id);
        saveBroadcastAnnouncements(list);
        updateNotificationBadges();
        renderBroadcastPengumumanTable();
        showAdminToast("Siaran Dihapus", "Pengumuman telah dihapus.", "error");
    }

    function toggleBroadcastStatus(id) {
        let list = getBroadcastAnnouncements();
        const item = list.find(b => b.id === id);
        if (item) {
            item.status = item.status === "Aktif" ? "Selesai" : "Aktif";
            saveBroadcastAnnouncements(list);
            updateNotificationBadges();
            renderBroadcastPengumumanTable();
            showAdminToast(
                item.status === "Aktif" ? "Siaran Diaktifkan" : "Siaran Diarsipkan",
                `Status pengumuman beralih ke ${item.status}.`,
                "success"
            );
        }
    }

    // Setup listener search & filter broadcast
    const searchBroadcastInput = document.getElementById("inputSearchBroadcast");
    if (searchBroadcastInput) {
        searchBroadcastInput.addEventListener("input", (e) => {
            broadcastSearchQuery = e.target.value;
            broadcastCurrentPage = 1;
            renderBroadcastPengumumanTable();
        });
    }

    const filterTargetBcSelect = document.getElementById("filterTargetBroadcast");
    if (filterTargetBcSelect) {
        filterTargetBcSelect.addEventListener("change", (e) => {
            activeBroadcastFilterTarget = e.target.value;
            broadcastCurrentPage = 1;
            renderBroadcastPengumumanTable();
        });
    }

    // Setup live preview input listener di modal broadcast
    const bcTitleInput = document.getElementById("inputBroadcastTitle");
    if (bcTitleInput) {
        bcTitleInput.addEventListener("input", updateLiveBroadcastBannerPreview);
    }
    const bcMsgInput = document.getElementById("inputBroadcastMessage");
    if (bcMsgInput) {
        bcMsgInput.addEventListener("input", updateLiveBroadcastBannerPreview);
    }

    // Expose Notification & Broadcast functions to window
    window.renderPusatNotifikasiView = renderPusatNotifikasiView;
    window.switchNotifikasiSubTab = switchNotifikasiSubTab;
    window.filterNotifikasiCategory = filterNotifikasiCategory;
    window.changeNotifMasukPage = changeNotifMasukPage;
    window.changeBroadcastPage = changeBroadcastPage;
    window.bukaAksiNotif = bukaAksiNotif;
    window.markNotifikasiRead = markNotifikasiRead;
    window.markAllNotifikasiRead = markAllNotifikasiRead;
    window.deleteNotifikasi = deleteNotifikasi;
    window.clearAllNotifikasi = clearAllNotifikasi;
    window.openModalKirimBroadcast = openModalKirimBroadcast;
    window.closeModalKirimBroadcast = closeModalKirimBroadcast;
    window.submitKirimBroadcast = submitKirimBroadcast;
    window.deleteBroadcastPengumuman = deleteBroadcastPengumuman;
    window.toggleBroadcastStatus = toggleBroadcastStatus;
    window.updateNotificationBadges = updateNotificationBadges;
    window.updateLiveBroadcastBannerPreview = updateLiveBroadcastBannerPreview;
    window.exportBroadcastCSV = exportBroadcastCSV;
    window.filterNotifikasiByKpi = filterNotifikasiByKpi;
    window.openModalDetailNotif = openModalDetailNotif;
    window.closeModalDetailNotif = closeModalDetailNotif;
    window.toggleReadModalDetailNotif = toggleReadModalDetailNotif;
    window.deleteModalDetailNotif = deleteModalDetailNotif;
    window.directJumpFromNotif = directJumpFromNotif;
    window.openModalDetailBroadcast = openModalDetailBroadcast;
    window.closeModalDetailBroadcast = closeModalDetailBroadcast;
    window.toggleStatusFromModalDetailBc = toggleStatusFromModalDetailBc;
    window.editFromModalDetailBc = editFromModalDetailBc;
    window.deleteFromModalDetailBc = deleteFromModalDetailBc;
    window.openModalSimulasiTambahNotif = openModalSimulasiTambahNotif;
    window.closeModalSimulasiTambahNotif = closeModalSimulasiTambahNotif;
    window.submitSimulasiTambahNotif = submitSimulasiTambahNotif;
    window.simulasiTutupBannerModal = simulasiTutupBannerModal;

    // ================= EXPOSE FITUR MODERASI REELS KE GLOBAL WINDOW =================
    window.filterReelsByModerationStatus = filterReelsByModerationStatus;
    window.approveReel = approveReel;
    window.openModalTolakReel = openModalTolakReel;
    window.closeModalTolakVideoReel = closeModalTolakVideoReel;
    window.applyTolakReelTemplate = applyTolakReelTemplate;
    window.submitTolakVideoReel = submitTolakVideoReel;
    window.openModalConfirmDeleteReel = openModalConfirmDeleteReel;
    window.closeModalConfirmDeleteReel = closeModalConfirmDeleteReel;
    window.confirmExecuteDeleteReel = confirmExecuteDeleteReel;
    window.updateReelsModerationBadges = updateReelsModerationBadges;

    // Inisialisasi awal saat Admin Portal dimuat
    loadWebsiteConfig();
    renderCrudServicesTable();
    updateNotificationBadges();
    updateReelsModerationBadges();

    // Helper escape HTML
    function escapeHtml(str) {
        if (!str) return "";
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    // ================= 10. SUPABASE REALTIME SUBSCRIPTIONS =================
    if (typeof CloudService !== "undefined" && typeof CloudService.subscribeToTable === "function") {
        CloudService.subscribeToTable("chapter_assessments", () => {
            chapterAssessmentLoadedClass = "";
            const classId = currentActiveDetailClassId;
            if (classId) {
                chapterAssessmentLoadingClass = "";
                ensureChapterAssessments(classId);
            }
        });
        CloudService.subscribeToTable("student_enrollments", () => {
            chapterAssessmentLoadedClass = "";
            chapterAssessmentLoadingClass = "";
            if (currentActiveDetailClassId) ensureChapterAssessments(currentActiveDetailClassId);
        });
        CloudService.subscribeToTable("classes", () => {
            console.log("âš¡ Realtime: Perubahan kelas terdeteksi di Supabase!");
            refreshDashboardStats();
            if (document.getElementById("viewKurikulum") && document.getElementById("viewKurikulum").style.display !== "none") {
                renderKurikulumAdminTable();
            }
        });
        CloudService.subscribeToTable("videos", () => {
            console.log("âš¡ Realtime: Perubahan video reels terdeteksi di Supabase!");
            refreshDashboardStats();
            if (document.getElementById("viewExplore") && document.getElementById("viewExplore").style.display !== "none") {
                renderExploreModerationGrid();
            }
        });
        CloudService.subscribeToTable("users", () => {
            console.log("âš¡ Realtime: Perubahan akun pengguna terdeteksi di Supabase!");
            syncUsersFromSupabase();
        });
    }

    // ================= SINKRONISASI REALTIME ANTAR-TAB BROWSER =================
    window.addEventListener("storage", (e) => {
        if (e.key === "hhi_pemahaman_db_v2") {
            console.log("âš¡ Realtime Inter-Tab: Terdeteksi perubahan pada Bank Soal & Evaluasi!");
            renderPemahamanCards();
            const statDraft = document.getElementById("statPusatDraftMateri");
            if (statDraft) {
                try {
                    const arr = JSON.parse(e.newValue || "[]");
                    statDraft.textContent = arr.length;
                } catch (err) {}
            }
        }
        if (e.key === "hhi_kurikulum_db_v4") {
            console.log("âš¡ Realtime Inter-Tab: Terdeteksi perubahan pada Kurikulum / Kelas!");
            if (typeof renderKelolaKelasCards === "function") renderKelolaKelasCards();
            if (typeof renderKurikulumAdminTable === "function") renderKurikulumAdminTable();
        }
        if (e.key === "hhi_admin_notifications_v1" || e.key === "hhi_broadcast_announcements_v1") {
            console.log("âš¡ Realtime Inter-Tab: Terdeteksi perubahan pada Notifikasi / Siaran!");
            if (typeof updateNotificationBadges === "function") updateNotificationBadges();
            if (document.getElementById("viewNotifikasi") && document.getElementById("viewNotifikasi").style.display !== "none") {
                if (typeof renderPusatNotifikasiView === "function") renderPusatNotifikasiView();
            }
        }
        if (e.key === "hhi_videos_db_v3") {
            console.log("âš¡ Realtime Inter-Tab: Terdeteksi perubahan pada Moderasi Reels!");
            if (typeof updateReelsModerationBadges === "function") updateReelsModerationBadges();
            if (typeof refreshDashboardStats === "function") refreshDashboardStats();
            if (document.getElementById("viewExplore") && document.getElementById("viewExplore").style.display !== "none") {
                if (typeof renderExploreModerationGrid === "function") renderExploreModerationGrid();
            }
        }
        if (e.key === "hhi_website_config") {
            console.log("âš¡ Realtime Inter-Tab: Terdeteksi perubahan pada Konfigurasi Website!");
            if (typeof loadWebsiteConfig === "function") loadWebsiteConfig();
        }
        if (e.key === "hhi_cloud_services_crud") {
            console.log("âš¡ Realtime Inter-Tab: Terdeteksi perubahan pada Tabel CRUD Layanan Cloud!");
            if (typeof renderCrudServicesTable === "function") renderCrudServicesTable();
        }
    });

    // Inisialisasi awal & Realtime Subscriptions
    initAdminRealtimeSubscriptions();
    syncUsersFromSupabase();
    switchAdminSection("viewDashboard");
});

