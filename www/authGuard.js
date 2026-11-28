/**
 * HHI ACADEMY - AUTH GUARD & THEME CONTROLLER v2.1
 * Fitur Terpadu:
 * 1. Default Tema: TERANG (Light Mode) sesuai preferensi pengguna
 * 2. Tombol Pengubah Tema (Gelap / Terang) responsif & sinkron di seluruh portal
 * 3. Route Guard: Super Admin, Mentor, Peserta
 * 4. Dialog Konfirmasi Logout Aman
 */

var AuthGuard = window.AuthGuard || (() => {
    const THEME_KEY = "hhi_theme_mode";
    const THEME_MIGRATION_V3 = "hhi_theme_v3_default_light";

    // -------------------------------------------------------------
    // 1. KONTROL TEMA (DEFAULT: LIGHT / TERANG)
    // -------------------------------------------------------------
    function getTheme() {
        // Otomatis terapkan mode terang sebagai default baru bagi seluruh pengguna
        if (!localStorage.getItem(THEME_MIGRATION_V3)) {
            localStorage.setItem(THEME_MIGRATION_V3, "light_migrated");
            localStorage.setItem(THEME_KEY, "light");
            localStorage.setItem("hhi_theme_preference", "light");
            return "light";
        }

        const stored = localStorage.getItem(THEME_KEY) || localStorage.getItem("hhi_theme_preference");
        // Default aplikasi adalah "light" (Terang)
        if (!stored) {
            return "light";
        }
        return stored;
    }

    function applyTheme(themeName) {
        const theme = themeName || getTheme();
        const root = document.documentElement;
        const body = document.body;

        // Setel atribut data-theme
        root.setAttribute("data-theme", theme);
        if (body) body.setAttribute("data-theme", theme);

        // Setel class pada root dan body
        if (theme === "dark" || theme === "classic-dark") {
            root.classList.add("theme-dark");
            root.classList.remove("theme-light", "theme-clean-minimalist", "theme-classic-dark");
            if (body) {
                body.classList.add("theme-dark");
                body.classList.remove("theme-light", "theme-clean-minimalist", "theme-classic-dark");
            }
        } else {
            root.classList.add("theme-light");
            root.classList.remove("theme-dark", "theme-clean-minimalist", "theme-classic-dark");
            if (body) {
                body.classList.add("theme-light");
                body.classList.remove("theme-dark", "theme-clean-minimalist", "theme-classic-dark");
            }
        }

        // Sinkronkan seluruh tombol toggle tema di halaman
        const toggleSelectors = [
            "#btnAdminThemeToggle",
            "#btnMentorThemeToggle",
            "#btnTopThemeSwitch",
            "#btnThemeToggle",
            ".btn-theme-toggle",
            ".btn-toggle-theme"
        ];

        document.querySelectorAll(toggleSelectors.join(", ")).forEach((btn) => {
            if (btn.id && btn.id.toLowerCase().includes("notif")) return;
            if (btn.classList.contains("btn-notification-trigger") || btn.classList.contains("btn-header-notif")) return;
            const icon = btn.querySelector("#themeToggleIcon, #mentorThemeToggleIcon, .theme-icon") || btn.querySelector("span:first-child");
            const text = btn.querySelector(".theme-text");

            if (theme === "dark" || theme === "classic-dark") {
                if (icon) icon.textContent = "☀️";
                if (text) text.textContent = "Terang";
                btn.setAttribute("title", "Beralih ke Mode Terang (Light Mode)");
            } else {
                if (icon) icon.textContent = "🌙";
                if (text) text.textContent = "Gelap";
                btn.setAttribute("title", "Beralih ke Mode Gelap (Dark Mode)");
            }
        });

        window.dispatchEvent(new CustomEvent("hhi_theme_changed", { detail: { theme } }));
    }

    function toggleTheme() {
        const current = getTheme();
        const next = (current === "dark" || current === "classic-dark") ? "light" : "dark";
        localStorage.setItem(THEME_KEY, next);
        localStorage.setItem("hhi_theme_preference", next);
        applyTheme(next);
        return next;
    }

    function initThemeListeners() {
        const toggleSelectors = [
            "#btnAdminThemeToggle",
            "#btnMentorThemeToggle",
            "#btnTopThemeSwitch",
            "#btnThemeToggle",
            ".btn-theme-toggle",
            ".btn-toggle-theme"
        ];

        document.querySelectorAll(toggleSelectors.join(", ")).forEach((btn) => {
            if (btn.id && btn.id.toLowerCase().includes("notif")) return;
            if (btn.classList.contains("btn-notification-trigger") || btn.classList.contains("btn-header-notif")) return;
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleTheme();
            };
        });
    }

    // -------------------------------------------------------------
    // 2. SISTEM SATPAM (ROUTE PROTECTION & CRYPTOGRAPHIC SESSION VERIFY)
    // -------------------------------------------------------------
    function getCurrentUser() {
        if (typeof CloudService !== "undefined" && typeof CloudService.getCurrentUser === "function") {
            return CloudService.getCurrentUser();
        }
        try {
            const raw = localStorage.getItem("hhi_auth_user");
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function isInsideSubfolder() {
        const path = window.location.pathname.toLowerCase();
        return path.includes("/admin/") || path.includes("/mentor/") || path.includes("/peserta/");
    }

    /**
     * Cek apakah aplikasi berjalan pada Target CLIENT atau dalam APK Capacitor Native
     */
    function isClientTarget() {
        if (typeof window !== "undefined") {
            const cfg = window.__APP_CONFIG__ || {};
            if (cfg.APP_TARGET && String(cfg.APP_TARGET).toUpperCase() === "ADMIN") {
                return false;
            }
            if (window.APP_TARGET && String(window.APP_TARGET).toUpperCase() === "ADMIN") {
                return false;
            }
            if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) {
                return true;
            }
            if (cfg.APP_TARGET && String(cfg.APP_TARGET).toUpperCase() === "CLIENT") {
                return true;
            }
            if (window.APP_TARGET && String(window.APP_TARGET).toUpperCase() === "CLIENT") {
                return true;
            }
        }
        return true;
    }

    /**
     * Cek apakah aplikasi berjalan pada Target ADMIN khusus
     */
    function isAdminTarget() {
        if (typeof window !== "undefined") {
            const cfg = window.__APP_CONFIG__ || {};
            if (cfg.APP_TARGET && String(cfg.APP_TARGET).toUpperCase() === "ADMIN") {
                return true;
            }
            if (window.APP_TARGET && String(window.APP_TARGET).toUpperCase() === "ADMIN") {
                return true;
            }
        }
        return false;
    }

    /**
     * Validasi Latar Belakang Keabsahan Token Sesi Supabase Auth Resmi
     */
    async function verifySessionIntegrity() {
        if (typeof CloudService !== "undefined" && typeof CloudService.verifyCurrentSession === "function") {
            try {
                const valid = await CloudService.verifyCurrentSession();
                if (!valid) {
                    console.warn("[AuthGuard] Sesi terdeteksi tidak valid atau telah kedaluwarsa. Mengembalikan ke halaman login...");
                    performLogout();
                    return false;
                }
            } catch (err) {
                console.warn("[AuthGuard] Pengecekan sesi gagal:", err);
            }
        }
        return true;
    }

    /**
     * Proteksi untuk Portal Super Admin (Admin/admin.html)
     */
    function protectAdminPage() {
        const isSub = isInsideSubfolder();
        const loginUrl = isSub ? "../login.html" : "login.html";

        // Pemisahan akses CLIENT vs ADMIN: jika client atau APK native, tolak akses ke Admin
        if (isClientTarget()) {
            alert("⚠️ Akses Ditolak!\nPortal Super Admin tidak dapat diakses melalui aplikasi Client atau Mobile APK.");
            window.location.replace(loginUrl);
            return false;
        }

        const user = getCurrentUser();
        if (!user) {
            window.location.replace(loginUrl);
            return false;
        }

        const role = (user.role || "").toLowerCase();
        if (role !== "admin") {
            alert(`⚠️ Akses Ditolak!\nAkun Anda (${user.full_name || user.username}) berstatus ${user.role}. Halaman ini khusus Super Admin.`);
            if (role === "mentor") {
                window.location.replace(isSub ? "../Mentor/mentor.html" : "Mentor/mentor.html");
            } else {
                window.location.replace(isSub ? "../Peserta/peserta.html" : "Peserta/peserta.html");
            }
            return false;
        }

        // Verifikasi token sesi Supabase secara asynchronous
        verifySessionIntegrity();
        return true;
    }

    /**
     * Proteksi untuk Portal Mentor (Mentor/mentor.html)
     */
    function protectMentorPage() {
        const isSub = isInsideSubfolder();
        const loginUrl = isSub ? "../login.html" : "login.html";

        // Jika target ADMIN khusus, tolak akses portal Client
        if (isAdminTarget()) {
            alert("⚠️ Akses Ditolak!\nPortal saat ini dikonfigurasi khusus untuk Super Admin.");
            window.location.replace(isSub ? "../Admin/admin.html" : "Admin/admin.html");
            return false;
        }

        const user = getCurrentUser();
        if (!user) {
            window.location.replace(loginUrl);
            return false;
        }

        const role = (user.role || "").toLowerCase();

        // Pada aplikasi Client, admin tidak boleh masuk ke portal mentor
        if (role === "admin" && isClientTarget()) {
            alert("⚠️ Akses Ditolak!\nAkun Super Admin harus diakses melalui Web Portal Admin resmi.");
            performLogout();
            return false;
        }

        if (role !== "mentor" && role !== "admin") {
            alert(`⚠️ Akses Ditolak!\nAkun Anda (${user.full_name || user.username}) adalah akun Peserta. Anda dialihkan ke Portal Siswa.`);
            window.location.replace(isSub ? "../Peserta/peserta.html" : "Peserta/peserta.html");
            return false;
        }

        // Verifikasi token sesi Supabase secara asynchronous
        verifySessionIntegrity();
        return true;
    }

    /**
     * Proteksi untuk Portal Peserta (Peserta/peserta.html)
     */
    function protectPesertaPage() {
        const isSub = isInsideSubfolder();
        const loginUrl = isSub ? "../login.html" : "login.html";

        // Jika target ADMIN khusus, tolak akses portal Client
        if (isAdminTarget()) {
            alert("⚠️ Akses Ditolak!\nPortal saat ini dikonfigurasi khusus untuk Super Admin.");
            window.location.replace(isSub ? "../Admin/admin.html" : "Admin/admin.html");
            return false;
        }

        const user = getCurrentUser();
        if (!user) {
            window.location.replace(loginUrl);
            return false;
        }

        const role = (user.role || "").toLowerCase();

        // Pada aplikasi Client, admin tidak boleh masuk ke portal peserta
        if (role === "admin" && isClientTarget()) {
            alert("⚠️ Akses Ditolak!\nAkun Super Admin harus diakses melalui Web Portal Admin resmi.");
            performLogout();
            return false;
        }

        // Verifikasi token sesi Supabase secara asynchronous
        verifySessionIntegrity();
        return true;
    }

    /**
     * Eksekusi Logout
     */
    function performLogout(isSubfolder = null) {
        try {
            if (typeof CloudService !== "undefined" && typeof CloudService.logoutUser === "function") {
                CloudService.logoutUser();
            } else {
                localStorage.removeItem("hhi_auth_user");
            }
        } catch (e) {
            localStorage.removeItem("hhi_auth_user");
        }
        const isSub = (isSubfolder === true) || isInsideSubfolder();
        const target = isSub ? "../login.html" : "login.html";
        window.location.href = target;
    }

    /**
     * Modal Dialog Konfirmasi Logout Kustom
     */
    function showLogoutConfirmModal(isSubfolder = null) {
        let modal = document.getElementById("authGuardLogoutModal");
        if (!modal) {
            modal = document.createElement("div");
            modal.id = "authGuardLogoutModal";
            modal.style.cssText = "position:fixed; inset:0; z-index:999999; background:rgba(0,0,0,0.85); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; padding:16px;";
            modal.innerHTML = `
                <div style="background:#0f172a; border:1px solid rgba(255,255,255,0.15); border-radius:24px; padding:24px; max-width:360px; width:100%; box-shadow:0 25px 60px -12px rgba(0,0,0,0.95); text-align:center; font-family:'Plus Jakarta Sans', system-ui, sans-serif; color:#f8fafc; animation:scaleUp 0.18s ease-out;">
                    <div style="width:56px; height:56px; border-radius:50%; background:rgba(239,68,68,0.15); border:1px solid rgba(239,68,68,0.3); display:flex; align-items:center; justify-content:center; font-size:26px; margin:0 auto 14px auto;">
                        🚪
                    </div>
                    <h3 style="font-size:16px; font-weight:800; margin:0 0 6px 0; color:#fff;">Keluar dari Akun?</h3>
                    <p style="font-size:12px; color:#94a3b8; line-height:1.45; margin:0 0 20px 0;">Sesi akun Anda akan diakhiri dan dialihkan kembali ke gerbang login.</p>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                        <button type="button" id="btnCancelLogoutModal" style="padding:10px 14px; border-radius:12px; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.12); color:#cbd5e1; font-weight:700; font-size:13px; cursor:pointer;">
                            Batal
                        </button>
                        <button type="button" id="btnConfirmLogoutModal" style="padding:10px 14px; border-radius:12px; background:#ef4444; border:none; color:#fff; font-weight:800; font-size:13px; cursor:pointer; box-shadow:0 4px 14px rgba(239,68,68,0.4);">
                            Ya, Keluar
                        </button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            document.getElementById("btnCancelLogoutModal").addEventListener("click", () => {
                modal.style.display = "none";
            });

            document.getElementById("btnConfirmLogoutModal").addEventListener("click", () => {
                modal.style.display = "none";
                performLogout(isSubfolder);
            });

            modal.addEventListener("click", (e) => {
                if (e.target === modal) modal.style.display = "none";
            });
        }

        modal.style.display = "flex";
    }

    function logout(isSubfolder = null) {
        showLogoutConfirmModal(isSubfolder);
    }

    function initLogoutListeners() {
        const isSub = isInsideSubfolder();
        const selectors = [
            ".btn-action-logout",
            "#btnPesertaLogout",
            "#btnSidebarLogout",
            "#btnHeaderLogout",
            "#btnHeroProfileLogout",
            "#btnBottomProfileLogout",
            "#adminLogoutBtn",
            "#mentorLogoutBtn",
            "[data-action='logout']"
        ];
        document.querySelectorAll(selectors.join(", ")).forEach((btn) => {
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                logout(isSub);
            };
        });
    }

    // Terapkan tema & inisialisasi satpam seketika
    function init() {
        applyTheme();
        initThemeListeners();
        initLogoutListeners();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

    return {
        getTheme,
        applyTheme,
        toggleTheme,
        initThemeListeners,
        getCurrentUser,
        isClientTarget,
        isAdminTarget,
        protectAdminPage,
        protectMentorPage,
        protectPesertaPage,
        initLogoutListeners,
        logout,
        performLogout
    };
})();

if (typeof window !== "undefined") {
    window.AuthGuard = AuthGuard;
}
