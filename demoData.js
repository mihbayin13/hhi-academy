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

        reviews: [
            {
                id: "rev_1",
                author: "Ahmad Subari",
                role: "Siswa Angkatan 7",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
                rating: 5.0,
                text: "Format video reel 60 detik sangat to-the-point dan tidak bertele-tele. Checkpoint kuis interaktifnya bikin cepat paham!",
                time: "10 menit yang lalu",
                classTitle: "Tata Kelola & Advokasi Kebijakan Publik"
            },
            {
                id: "rev_2",
                author: "Siti Aminah",
                role: "Siswa Angkatan 7",
                avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
                rating: 4.8,
                text: "Materi advokasi yang rumit jadi terasa ringan berkat infografis vertikal dan studi kasus nyata.",
                time: "25 menit yang lalu",
                classTitle: "Tata Kelola & Advokasi Kebijakan Publik"
            },
            {
                id: "rev_3",
                author: "Rian Pratama",
                role: "Siswa Angkatan 6",
                avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",
                rating: 4.9,
                text: "Struktur bab ini sangat sistematis dan materi video durasi 1 menit pas di HP.",
                time: "1 jam yang lalu",
                classTitle: "Komunikasi Publik Strategis"
            }
        ],

        studentsAktivitas: [
            {
                id: "std_1",
                name: "Ahmad Subari",
                email: "ahmadsubari@email.com",
                phone: "+628123456789",
                status: "Sangat Aktif",
                progress: 85,
                lastSeen: "5 menit lalu",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80"
            },
            {
                id: "std_2",
                name: "Siti Aminah",
                email: "sitiaminah@email.com",
                phone: "+628987654321",
                status: "Cukup Aktif",
                progress: 60,
                lastSeen: "15 menit lalu",
                avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80"
            },
            {
                id: "std_3",
                name: "Budi Santoso",
                email: "budisantoso@email.com",
                phone: "+628771122334",
                status: "Perlu Perhatian",
                progress: 25,
                lastSeen: "3 hari lalu",
                avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80"
            }
        ],

        announcements: [
            {
                id: "ann_1",
                title: "Pembukaan Batch 7 Bimbingan Advokasi",
                content: "Seluruh materi Part 1 & Part 2 telah dibuka resmi. Silakan selesaikan checkpoint sebelum hari Jumat.",
                date: "2026-11-20",
                author: "Super Admin HHI"
            }
        ],

        notifications: [
            {
                id: "notif_1",
                title: "Ahmad Subari mengumpulkan Evaluasi Checkpoint",
                desc: "Siswa telah menyelesaikan kuis pemahaman & tugas checkpoint Bab 1 Part 2.",
                time: "10 menit yang lalu",
                type: "checkpoint"
            },
            {
                id: "notif_2",
                title: "Video Reels Baru Disetujui",
                desc: "Video 'Strategi Advokasi Digital' telah tayang di kurikulum siswa.",
                time: "1 jam yang lalu",
                type: "video"
            }
        ]
    };

    // Ekspos ke global window
    if (typeof window !== "undefined") {
        const EMPTY_DEMO_DATA = Object.fromEntries(Object.keys(DEMO_DATA).map(key => [key, Array.isArray(DEMO_DATA[key]) ? [] : {}]));
        const zeroState = window.IS_ZERO_STATE === true || (typeof window.IS_ZERO_STATE === "undefined" && (!window.__APP_CONFIG__ || window.__APP_CONFIG__.ZERO_STATE_MODE !== false));
        window.__DEMO_DATA__ = zeroState ? EMPTY_DEMO_DATA : DEMO_DATA;

        window.isZeroStateMode = function () {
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
