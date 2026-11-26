/**
 * HHI ACADEMY - INTERACTIVE MOTION ENGINE (GSAP + SCROLLTRIGGER + LENIS) v1.0
 * Fitur:
 * 1. Lenis Smooth Scrolling terintegrasi dengan GSAP ticker
 * 2. GSAP ScrollTrigger untuk animasi reveal konten & kartu saat scroll
 * 3. Interactive Motion pada Logo Hilal: Pembesaran visual, floating breathing, 3D hover tilt & click spring
 * 4. Micro-interactions pada kartu metrik, baris tabel, dan tombol
 */

(function () {
    let lenis = null;

    // -------------------------------------------------------------
    // 1. INISIALISASI LENIS SMOOTH SCROLLING
    // -------------------------------------------------------------
    function initLenis() {
        if (typeof Lenis === "undefined") return;

        try {
            // Hindari inisialisasi ganda
            if (window.__hhiLenis) return window.__hhiLenis;

            lenis = new Lenis({
                duration: 1.15,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: true,
                wheelMultiplier: 1.05,
                touchMultiplier: 1.8,
                infinite: false
            });

            window.__hhiLenis = lenis;

            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);

            // Hubungkan Lenis dengan ScrollTrigger jika tersedia
            if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
                gsap.registerPlugin(ScrollTrigger);
                lenis.on('scroll', ScrollTrigger.update);
                gsap.ticker.add((time) => {
                    lenis.raf(time * 1000);
                });
                gsap.ticker.lagSmoothing(0);
            }
        } catch (e) {
            console.warn("[Motion] Lenis init skipped:", e);
        }
    }

    // -------------------------------------------------------------
    // 2. INTERACTIVE MOTION KHUSUS LOGO HILAL HILMAWAN
    // -------------------------------------------------------------
    function initHilalLogoMotion() {
        if (typeof gsap === "undefined") return;

        const logoSelectors = [
            ".admin-brand-left img",
            ".mentor-brand-left img",
            "#authContainer img[alt*='Logo']",
            "#splashLayer img",
            ".header-brand-logo",
            ".logo-hilal-motion",
            "img[src*='logo_hilal']"
        ];

        const logos = document.querySelectorAll(logoSelectors.join(", "));

        logos.forEach((logo) => {
            // Tambahkan class penanda & pastikan render halus
            logo.classList.add("logo-hilal-interactive");
            logo.style.willChange = "transform, filter";
            logo.style.cursor = "pointer";

            // Animasi Idle: Soft Breathing / Floating Halus & Elegan
            gsap.to(logo, {
                y: -5,
                scale: 1.02,
                duration: 2.2,
                ease: "sine.inOut",
                repeat: -1,
                yoyo: true
            });

            // Interactive 3D Cursor Tilt saat mouse melayang di atas logo
            logo.addEventListener("mousemove", (e) => {
                const rect = logo.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                const rotateX = (-y / rect.height) * 22;
                const rotateY = (x / rect.width) * 22;

                gsap.to(logo, {
                    rotationX: rotateX,
                    rotationY: rotateY,
                    scale: 1.1,
                    filter: "drop-shadow(0 10px 18px rgba(245, 158, 11, 0.45))",
                    transformPerspective: 500,
                    duration: 0.25,
                    ease: "power1.out"
                });
            });

            // Kembali mulus saat cursor keluar
            logo.addEventListener("mouseleave", () => {
                gsap.to(logo, {
                    rotationX: 0,
                    rotationY: 0,
                    scale: 1,
                    filter: "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.15))",
                    duration: 0.65,
                    ease: "elastic.out(1.1, 0.4)"
                });
            });

            // Micro-Interaction Click Spring
            logo.addEventListener("mousedown", () => {
                gsap.to(logo, { scale: 0.9, duration: 0.1, ease: "power2.in" });
            });

            logo.addEventListener("mouseup", () => {
                gsap.to(logo, { scale: 1.08, duration: 0.35, ease: "elastic.out(1.2, 0.3)" });
            });
        });
    }

    // -------------------------------------------------------------
    // 3. ENTRANCE & SCROLL ANIMATIONS (GSAP & SCROLLTRIGGER)
    // -------------------------------------------------------------
    function animatePageElements() {
        if (typeof gsap === "undefined") return;

        // A. Kartu Statistik & Metrik (Stagger Fade Up)
        const statCards = document.querySelectorAll(".admin-stat-card, .mentor-stat-card, .mentor-stats-grid > div");
        if (statCards.length > 0) {
            gsap.fromTo(statCards, 
                { opacity: 0, y: 22, scale: 0.97 },
                { opacity: 1, y: 0, scale: 1, duration: 0.55, stagger: 0.08, ease: "power2.out" }
            );
        }

        // B. Kartu Kelas & Kursus
        const courseCards = document.querySelectorAll(".mentor-course-card, .item-card");
        if (courseCards.length > 0) {
            gsap.fromTo(courseCards,
                { opacity: 0, y: 24 },
                { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power2.out" }
            );
        }

        // C. Tabel Konten
        const tables = document.querySelectorAll(".admin-table-container, .admin-table");
        if (tables.length > 0) {
            gsap.fromTo(tables,
                { opacity: 0, y: 16 },
                { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }
            );
        }

        // D. Bab Silabus & Matriks OBE
        const chapterBoxes = document.querySelectorAll(".chapter-box");
        if (chapterBoxes.length > 0) {
            gsap.fromTo(chapterBoxes,
                { opacity: 0, x: -14 },
                { opacity: 1, x: 0, duration: 0.45, stagger: 0.06, ease: "power2.out" }
            );
        }

        // E. Form Container Login
        const authCard = document.getElementById("authContainer");
        if (authCard) {
            gsap.fromTo(authCard,
                { opacity: 0, y: 20, scale: 0.98 },
                { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out" }
            );
        }

        // ScrollTrigger Reveal untuk elemen yang jauh ke bawah
        if (typeof ScrollTrigger !== "undefined") {
            const scrollElements = document.querySelectorAll(".scroll-reveal");
            scrollElements.forEach(el => {
                gsap.from(el, {
                    scrollTrigger: {
                        trigger: el,
                        start: "top 85%",
                        toggleActions: "play none none reverse"
                    },
                    opacity: 0,
                    y: 28,
                    duration: 0.6,
                    ease: "power2.out"
                });
            });
        }
    }

    // -------------------------------------------------------------
    // 4. MICRO-INTERACTION HOVER ELEVATION
    // -------------------------------------------------------------
    function initHoverMicroInteractions() {
        if (typeof gsap === "undefined") return;

        const interactiveItems = document.querySelectorAll(
            ".mentor-course-card, .admin-stat-card, .btn-shortcut-tab, .chapter-box"
        );

        interactiveItems.forEach(item => {
            item.addEventListener("mouseenter", () => {
                gsap.to(item, {
                    y: -4,
                    duration: 0.22,
                    ease: "power2.out"
                });
            });

            item.addEventListener("mouseleave", () => {
                gsap.to(item, {
                    y: 0,
                    duration: 0.35,
                    ease: "power2.out"
                });
            });
        });
    }

    // -------------------------------------------------------------
    // 5. INISIALISASI OTOMATIS
    // -------------------------------------------------------------
    function initAll() {
        initLenis();
        initHilalLogoMotion();
        animatePageElements();
        initHoverMicroInteractions();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initAll);
    } else {
        initAll();
    }

    // API Publik untuk dipanggil ulang saat perpindahan view/tab
    window.HHIMotion = {
        initAll,
        initHilalLogoMotion,
        animatePageElements,
        getLenis: () => lenis
    };
})();
