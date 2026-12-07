/**
 * HHI ACADEMY - CENTRAL DEMO DATA & SIMULATION STORE
 * Digunakan untuk Mode Demo App (ZERO_STATE_MODE === false)
 * Menyimpan seluruh data simulasi, review, aktivitas, kurikulum, dan metrik demo.
 */

(function () {
    const DEMO_DATA = {
        users: [
            {
                id: "usr_admin",
                nama: "Super Admin HHI",
                username: "admin",
                password: "admin123",
                email: "admin@hilal.institute",
                role: "Admin",
                status: "Aktif",
                joinedAt: "2026-01-01",
                angkatan: "Master",
                avatar: "👑"
            },
            {
                id: "usr_mentor_1",
                nama: "Ir. H Badra",
                username: "mentor",
                password: "mentor123",
                email: "mentor@hilal.institute",
                role: "Mentor",
                status: "Aktif",
                alamat: "Indramayu, Jawa Barat",
                noTlp: "0812-3456-7890",
                cvLink: "https://drive.google.com/portofolio-badra",
                joinedAt: "2026-02-15",
                angkatan: "Pengampu",
                avatar: "👨‍🏫"
            },
            {
                id: "usr_student_1",
                nama: "Hilal Hilmawan",
                username: "peserta",
                password: "peserta123",
                email: "hilal@student.hilal.institute",
                role: "Peserta",
                status: "Aktif",
                alamat: "Indramayu, Jawa Barat",
                noTlp: "0813-9876-5432",
                joinedAt: "2026-03-01",
                angkatan: "Angkatan 7",
                avatar: "👨‍🎓"
            }
        ],

        metrics: {
            userGrowthDelta: "+12 hari ini",
            ratingPeserta: "4.7",
            ratingPesertaMax: "5.0",
            totalUlasanPeserta: "150 ulasan",
            ratingMentor: "4.8",
            ratingMentorMax: "5.0",
            totalUlasanMentor: "20 ulasan",
            pusatMateriDelta: "+12 baru",
            kelasFavoritRating: "⭐ 4.9 / 5.0 (42 Feedback)"
        },

        reviews: [],

        studentsAktivitas: [],

        announcements: [],

        notifications: []
    };

    // Ekspos ke global window
    if (typeof window !== "undefined") {
        const EMPTY_DEMO_DATA = Object.fromEntries(Object.keys(DEMO_DATA).map(key => [key, Array.isArray(DEMO_DATA[key]) ? [] : {}]));
        let demoSwitchOn = false;
        try { demoSwitchOn = localStorage.getItem("hhi_demo_mode") === "true"; } catch (_) {}
        const zeroState = !demoSwitchOn && (window.IS_ZERO_STATE === true || (typeof window.IS_ZERO_STATE === "undefined" && (!window.__APP_CONFIG__ || window.__APP_CONFIG__.ZERO_STATE_MODE !== false)));
        window.__DEMO_DATA__ = zeroState ? EMPTY_DEMO_DATA : DEMO_DATA;

        window.isZeroStateMode = function () {
            try {
                if (localStorage.getItem("hhi_demo_mode") === "true") return false;
            } catch (_) {}
            if (window.__APP_CONFIG__ && typeof window.__APP_CONFIG__.ZERO_STATE_MODE !== "undefined") {
                return Boolean(window.__APP_CONFIG__.ZERO_STATE_MODE);
            }
            if (typeof window.IS_ZERO_STATE !== "undefined") {
                return Boolean(window.IS_ZERO_STATE);
            }
            return false;
        };

        window.applyZeroStateVisibility = function () {
            const isZero = window.isZeroStateMode();

            // 1. Sembunyikan elemen berkategori data-demo-only
            document.querySelectorAll('[data-demo-only="true"]').forEach((el) => {
                if (isZero) {
                    if (!el.hasAttribute("data-original-display")) {
                        el.setAttribute("data-original-display", el.style.display || "");
                    }
                    el.style.display = "none";
                } else {
                    const original = el.getAttribute("data-original-display");
                    el.style.display = original !== null ? original : "";
                }
            });

            // 2. Sesuaikan teks angka metrik jika memiliki fallback nol
            document.querySelectorAll("[data-zero-fallback]").forEach((el) => {
                if (isZero) {
                    if (!el.hasAttribute("data-demo-val")) {
                        el.setAttribute("data-demo-val", el.textContent);
                    }
                    el.textContent = el.getAttribute("data-zero-fallback");
                } else {
                    const demoVal = el.getAttribute("data-demo-val");
                    if (demoVal) el.textContent = demoVal;
                }
            });
        };

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", window.applyZeroStateVisibility);
        } else {
            window.applyZeroStateVisibility();
        }
    }
})();
