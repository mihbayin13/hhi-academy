/**
 * HHI ACADEMY & HILAL HILMAWAN INSTITUTE
 * LOGIKA AUTENTIKASI MULTI-ROLE & REGISTRASI TERPISAH (LOGIN.JS)
 */

document.addEventListener("DOMContentLoaded", async () => {
    const USERS_KEY = "HHI_USERS_DATABASE";

    function isRoleAdmin(role) {
        if (!role) return false;
        const r = String(role).toLowerCase().replace(/[\s_-]/g, "");
        return r === "admin" || r === "superadmin" || r === "super_admin";
    }

    // Pastikan database default users siap
    function ensureDefaultUsers() {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            if (!raw) {
                const defaultUsers = [
                    { id: "usr_admin", nama: "Super Admin", username: "admin", password: "admin123", email: "admin@hilal.institute", role: "Admin", status: "Aktif", joinedAt: "2026-01-01", angkatan: "Master" },
                    { id: "usr_mentor_1", nama: "Ir. H Badra", username: "mentor", password: "mentor123", email: "mentor@hilal.institute", role: "Mentor", status: "Aktif", alamat: "Indramayu, Jawa Barat", noTlp: "0812-3456-7890", cvLink: "https://drive.google.com/portofolio-badra", joinedAt: "2026-02-15", angkatan: "Pengampu" },
                    { id: "usr_student_1", nama: "Hilal Hilmawan", username: "peserta", password: "peserta123", email: "hilal@student.hilal.institute", role: "Peserta", status: "Aktif", alamat: "Indramayu, Jawa Barat", noTlp: "0813-9876-5432", joinedAt: "2026-03-01", angkatan: "Angkatan 7" }
                ];
                localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
            }
        } catch (e) {}
    }
    ensureDefaultUsers();

    // DOM Elements
    const splashLayer = document.getElementById("splashLayer");
    const splashProgressBar = document.getElementById("splashProgressBar");
    const splashStatusText = document.getElementById("splashStatusText");
    const authContainer = document.getElementById("authContainer");

    let splashIsFinished = false;
    function finishSplashScreen() {
        if (splashIsFinished) return;
        splashIsFinished = true;
        if (window.__hhiSplashFailsafeTimer) {
            clearTimeout(window.__hhiSplashFailsafeTimer);
            window.__hhiSplashFailsafeTimer = null;
        }
        if (splashLayer) {
            splashLayer.style.opacity = "0";
            splashLayer.style.display = "none";
            splashLayer.style.pointerEvents = "none";
            splashLayer.classList.add("hidden", "splash-hidden", "pointer-events-none");
            splashLayer.setAttribute("aria-hidden", "true");
        }
        if (authContainer) {
            authContainer.style.opacity = "1";
            authContainer.style.pointerEvents = "auto";
        }
    }

    // Fast Demo Buttons
    const btnDemoAdmin = document.getElementById("btnDemoAdmin");
    const btnDemoMentor = document.getElementById("btnDemoMentor");
    const btnDemoPeserta = document.getElementById("btnDemoPeserta");

    // Tab Switcher
    const tabBtnLogin = document.getElementById("tabBtnLogin");
    const tabBtnRegister = document.getElementById("tabBtnRegister");
    const formLogin = document.getElementById("formLogin");
    const formRegister = document.getElementById("formRegister");

    // Login Form Elements
    const loginUsername = document.getElementById("loginUsername");
    const loginPassword = document.getElementById("loginPassword");
    const toggleLoginPass = document.getElementById("toggleLoginPass");
    const btnSubmitLogin = document.getElementById("btnSubmitLogin");
    const loginErrorMessage = document.getElementById("loginErrorMessage");

    // Register Form Elements
    const labelRolePeserta = document.getElementById("labelRolePeserta");
    const labelRoleMentor = document.getElementById("labelRoleMentor");
    const mentorCvSection = document.getElementById("mentorCvSection");
    const btnToggleCvLink = document.getElementById("btnToggleCvLink");
    const btnToggleCvFile = document.getElementById("btnToggleCvFile");
    const boxCvLink = document.getElementById("boxCvLink");
    const boxCvFile = document.getElementById("boxCvFile");
    const regCvLink = document.getElementById("regCvLink");
    const regCvFile = document.getElementById("regCvFile");

    const regFullName = document.getElementById("regFullName");
    const regUsername = document.getElementById("regUsername");
    const regAngkatan = document.getElementById("regAngkatan");
    const regEmail = document.getElementById("regEmail");
    const regPhone = document.getElementById("regPhone");
    const regAlamat = document.getElementById("regAlamat");
    const regPassword = document.getElementById("regPassword");
    const toggleRegPass = document.getElementById("toggleRegPass");
    const btnSubmitRegister = document.getElementById("btnSubmitRegister");
    const regErrorMessage = document.getElementById("regErrorMessage");

    let selectedRole = "peserta";
    let cvUploadMode = "link";

    // ================= 1. SPLASH SCREEN & AUTO-LOGIN CHECK =================
    async function runSplashScreen() {
        if (!splashProgressBar) return;

        // Motion Graphics pada Logo Splash Screen (GSAP Entrance & Floating)
        if (typeof gsap !== "undefined") {
            gsap.fromTo("#splashLogo", 
                { scale: 0.65, opacity: 0, y: 15 }, 
                { scale: 1, opacity: 1, y: 0, duration: 0.9, ease: "back.out(1.8)" }
            );
            gsap.to("#splashLogo", {
                y: -8,
                scale: 1.03,
                duration: 2.2,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut"
            });
        }

        // Animasi progress bar halus
        splashProgressBar.style.width = "40%";
        await new Promise((r) => setTimeout(r, 220));

        const existingUser = window.AuthGuard?.getCurrentUser?.() || null;
        splashProgressBar.style.width = "85%";
        await new Promise((r) => setTimeout(r, 220));

        if (existingUser) {
            const role = (existingUser.role || "").toLowerCase();
            const appTarget = (window.__APP_CONFIG__?.APP_TARGET || window.APP_TARGET || (typeof AuthGuard !== "undefined" && AuthGuard.isAdminTarget?.() ? "ADMIN" : "CLIENT")).toUpperCase();
            const isTargetAdmin = appTarget === "ADMIN";
            const isTargetClient = !isTargetAdmin;
            const isUserAdmin = isRoleAdmin(existingUser.role);

            if (isTargetClient && isUserAdmin) {
                console.warn("[Login] Sesi admin ditolak pada aplikasi Client / Mobile.");
                AuthGuard.performLogout();
                return;
            }

            if (isTargetAdmin && !isUserAdmin) {
                console.warn("[Login] Sesi non-admin ditolak pada portal Admin.");
                AuthGuard.performLogout();
                return;
            }

            if (splashStatusText) splashStatusText.textContent = `Menyiapkan portal ${role.toUpperCase()}...`;
            splashProgressBar.style.width = "100%";
            await new Promise((r) => setTimeout(r, 300));

            if (isUserAdmin || isTargetAdmin) {
                window.location.replace("Admin/admin.html");
            } else if (role === "mentor") {
                window.location.replace("Mentor/mentor.html");
            } else {
                window.location.replace("Peserta/peserta.html");
            }
            return;
        }

        splashProgressBar.style.width = "100%";
        if (splashStatusText) splashStatusText.textContent = "Pengalaman siap!";
        await new Promise((r) => setTimeout(r, 180));

        // Transisi Halus dari Splash Screen ke Halaman Login (Stagger Cards Animation)
        if (typeof gsap !== "undefined" && splashLayer) {
            await new Promise(resolve => {
                gsap.to(splashLayer, {
                    opacity: 0,
                    duration: 0.45,
                    ease: "power2.inOut",
                    onComplete: resolve
                });
            });
        } else {
            await new Promise(resolve => setTimeout(resolve, 300));
        }
    }
    (async () => {
        let timeoutId;
        try {
            await Promise.race([
                runSplashScreen(),
                new Promise(resolve => {
                    timeoutId = setTimeout(resolve, 2300);
                })
            ]);
        } catch (error) {
            console.warn("[Login] Inisialisasi splash gagal:", error);
        } finally {
            clearTimeout(timeoutId);
            finishSplashScreen();
        }
    })();

    // ================= 2. FAST DEMO 1-CLICK LOGIN & PORTAL SEPARATION =================
    const appTarget = (
        window.__APP_CONFIG__?.APP_TARGET ||
        window.APP_TARGET ||
        (typeof AuthGuard !== "undefined" && typeof AuthGuard.isAdminTarget === "function" && AuthGuard.isAdminTarget() ? "ADMIN" : "CLIENT")
    ).toUpperCase();
    const isAdmin = appTarget === "ADMIN";
    const isClient = !isAdmin;

    // Terapkan penyesuaian UI jika portal adalah ADMIN
    if (isAdmin) {
        document.title = "PORTAL SUPER ADMIN — HHI ACADEMY";
        const loginPortalBadge = document.getElementById("loginPortalBadge");
        if (loginPortalBadge) {
            loginPortalBadge.textContent = "PORTAL SUPER ADMIN — HHI ACADEMY";
            loginPortalBadge.className = "text-[9px] font-black text-rose-500 dark:text-rose-400 uppercase tracking-widest";
        }
        const loginWelcomeHeading = document.getElementById("loginWelcomeHeading");
        if (loginWelcomeHeading) loginWelcomeHeading.textContent = "PORTAL SUPER ADMIN — HHI ACADEMY";
        const loginWelcomeSub = document.getElementById("loginWelcomeSub");
        if (loginWelcomeSub) loginWelcomeSub.textContent = "Masuk khusus Master Operator & Super Administrator";

        const authTabsContainer = document.getElementById("authTabsContainer") || tabBtnLogin?.parentElement;
        if (authTabsContainer) authTabsContainer.style.display = "none";
        if (tabBtnRegister) tabBtnRegister.style.display = "none";
        if (formRegister) formRegister.classList.add("hidden");
        if (formLogin) formLogin.classList.remove("hidden");
    }

    // Sembunyikan demo card jika Zero State aktif, atau sesuaikan dengan APP_TARGET
    const demoCard = btnDemoAdmin?.closest(".rounded-3xl");
    if (window.IS_ZERO_STATE) {
        if (demoCard) demoCard.style.display = "none";
    } else {
        if (isClient && btnDemoAdmin) {
            btnDemoAdmin.style.display = "none";
            const demoGrid = btnDemoAdmin.parentElement;
            if (demoGrid) demoGrid.className = "grid grid-cols-2 gap-2.5";
        } else if (isAdmin) {
            if (btnDemoMentor) btnDemoMentor.style.display = "none";
            if (btnDemoPeserta) btnDemoPeserta.style.display = "none";
            const demoGrid = btnDemoAdmin?.parentElement;
            if (demoGrid) demoGrid.className = "grid grid-cols-1 gap-2.5";
            if (tabBtnRegister) tabBtnRegister.style.display = "none";
        }
    }

    if (isClient) {
        const rowForgotAdmin = document.getElementById("rowForgotAdmin");
        if (rowForgotAdmin) rowForgotAdmin.style.display = "none";
    }

    function fastLogin(u, p) {
        if (loginUsername) loginUsername.value = u;
        if (loginPassword) loginPassword.value = p;
        if (formLogin) {
            formLogin.dispatchEvent(new Event("submit", { cancelable: true }));
        }
    }

    if (btnDemoAdmin) btnDemoAdmin.addEventListener("click", () => fastLogin("admin", "admin123"));
    if (btnDemoMentor) btnDemoMentor.addEventListener("click", () => fastLogin("mentor", "mentor123"));
    if (btnDemoPeserta) btnDemoPeserta.addEventListener("click", () => fastLogin("peserta", "peserta123"));

    // Micro-interaction pada Tombol Tema Interaktif
    const btnThemeToggle = document.getElementById("btnThemeToggle");
    if (btnThemeToggle) {
        btnThemeToggle.addEventListener("click", () => {
            if (typeof gsap !== "undefined") {
                gsap.timeline()
                    .to(btnThemeToggle, { scale: 0.9, duration: 0.1, ease: "power2.in" })
                    .to(btnThemeToggle, { scale: 1.06, duration: 0.2, ease: "back.out(2)" })
                    .to(btnThemeToggle, { scale: 1, duration: 0.15 });
            }
        });
    }

    // ================= 3. TAB SWITCHER (MASUK VS DAFTAR) =================
    if (tabBtnLogin && tabBtnRegister) {
        tabBtnLogin.addEventListener("click", () => {
            tabBtnLogin.className = "flex-1 py-2.5 rounded-xl text-xs font-black transition text-white bg-blue-600 shadow-md shadow-blue-500/20 cursor-pointer";
            tabBtnRegister.className = "flex-1 py-2.5 rounded-xl text-xs font-bold transition text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer";
            formLogin.classList.remove("hidden");
            formRegister.classList.add("hidden");
            if (loginErrorMessage) loginErrorMessage.classList.add("hidden");
        });

        tabBtnRegister.addEventListener("click", () => {
            tabBtnRegister.className = "flex-1 py-2.5 rounded-xl text-xs font-black transition text-white bg-blue-600 shadow-md shadow-blue-500/20 cursor-pointer";
            tabBtnLogin.className = "flex-1 py-2.5 rounded-xl text-xs font-bold transition text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer";
            formRegister.classList.remove("hidden");
            formLogin.classList.add("hidden");
            if (regErrorMessage) regErrorMessage.classList.add("hidden");
        });
    }

    // ================= 4. TOGGLE ROLE DAFTAR (PESERTA VS MENTOR) =================
    const roleRadios = document.querySelectorAll('input[name="regRole"]');
    function updateRoleUI(role) {
        selectedRole = role;
        if (selectedRole === "peserta") {
            if (labelRolePeserta) labelRolePeserta.className = "p-2.5 rounded-xl border border-blue-500/60 bg-blue-600/15 flex items-center gap-2 cursor-pointer transition";
            if (labelRoleMentor) labelRoleMentor.className = "p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 flex items-center gap-2 cursor-pointer transition";
            if (mentorCvSection) mentorCvSection.classList.add("hidden");
        } else {
            if (labelRoleMentor) labelRoleMentor.className = "p-2.5 rounded-xl border border-amber-500/60 bg-amber-600/15 flex items-center gap-2 cursor-pointer transition";
            if (labelRolePeserta) labelRolePeserta.className = "p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 flex items-center gap-2 cursor-pointer transition";
            if (mentorCvSection) mentorCvSection.classList.remove("hidden");
        }
    }
    roleRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            updateRoleUI(e.target.value);
        });
    });
    if (labelRolePeserta) {
        labelRolePeserta.addEventListener("click", () => {
            const r = labelRolePeserta.querySelector('input[type="radio"]');
            if (r) r.checked = true;
            updateRoleUI("peserta");
        });
    }
    if (labelRoleMentor) {
        labelRoleMentor.addEventListener("click", () => {
            const r = labelRoleMentor.querySelector('input[type="radio"]');
            if (r) r.checked = true;
            updateRoleUI("mentor");
        });
    }

    // ================= 5. TOGGLE GESER UNGGAH CV MENTOR =================
    if (btnToggleCvLink && btnToggleCvFile) {
        btnToggleCvLink.addEventListener("click", () => {
            cvUploadMode = "link";
            btnToggleCvLink.className = "flex-1 py-1.5 rounded-lg bg-amber-500 text-slate-950 transition shadow";
            btnToggleCvFile.className = "flex-1 py-1.5 rounded-lg text-slate-400 hover:text-white transition";
            boxCvLink.classList.remove("hidden");
            boxCvFile.classList.add("hidden");
        });

        btnToggleCvFile.addEventListener("click", () => {
            cvUploadMode = "file";
            btnToggleCvFile.className = "flex-1 py-1.5 rounded-lg bg-amber-500 text-slate-950 transition shadow";
            btnToggleCvLink.className = "flex-1 py-1.5 rounded-lg text-slate-400 hover:text-white transition";
            boxCvFile.classList.remove("hidden");
            boxCvLink.classList.add("hidden");
        });
    }

    // ================= 6. FORM LOGIN SUBMIT =================
    if (formLogin) {
        formLogin.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (loginErrorMessage) loginErrorMessage.classList.add("hidden");

            const uInput = loginUsername.value.trim().toLowerCase();
            const pInput = loginPassword.value.trim();

            if (!uInput || !pInput) {
                showError(loginErrorMessage, "Username/Email dan kata sandi wajib diisi!");
                return;
            }

            btnSubmitLogin.disabled = true;
            btnSubmitLogin.innerHTML = `<span>Memeriksa Akun...</span>`;

            // 1. Coba Autentikasi Cloud Supabase
            if (typeof CloudService !== "undefined" && typeof CloudService.loginUser === "function") {
                try {
                    const cloudRes = await CloudService.loginUser(uInput, pInput);
                    if (cloudRes && cloudRes.success && cloudRes.user) {
                        const roleLower = (cloudRes.user.role || "").toLowerCase();
                        const stLower = (cloudRes.user.status || "").toLowerCase();

                        // Validasi Target Aplikasi: CLIENT vs ADMIN
                        if (isClient && isRoleAdmin(roleLower)) {
                            btnSubmitLogin.disabled = false;
                            btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                            showError(loginErrorMessage, "❌ Akses Ditolak! Akun Super Admin tidak diizinkan masuk di aplikasi Client / Mobile. Harap gunakan Web Portal Admin khusus.");
                            return;
                        }

                        if (isAdmin && !isRoleAdmin(roleLower)) {
                            btnSubmitLogin.disabled = false;
                            btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                            showError(loginErrorMessage, `❌ Akses Ditolak! Portal ini khusus Super Admin. Akun (${roleLower}) tidak memiliki akses di sini.`);
                            return;
                        }

                        if (roleLower === "mentor" && (stLower === "pending" || stLower === "pending_approval")) {
                            btnSubmitLogin.disabled = false;
                            btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                            showError(loginErrorMessage, "⏳ Akun Calon Mentor Anda sedang menunggu verifikasi & persetujuan Super Admin di Supabase.");
                            return;
                        }
                        if (roleLower === "mentor" && (stLower === "ditolak" || stLower === "nonaktif")) {
                            btnSubmitLogin.disabled = false;
                            btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                            showError(loginErrorMessage, "❌ Pendaftaran Mentor Anda telah ditolak atau dinonaktifkan oleh Super Admin.");
                            return;
                        }
                        btnSubmitLogin.innerHTML = `<span>✅ Berhasil Masuk (Cloud)!</span>`;
                        setTimeout(() => {
                            if (isRoleAdmin(roleLower) || isAdmin) window.location.replace("Admin/admin.html");
                            else if (roleLower === "mentor") window.location.replace("Mentor/mentor.html");
                            else window.location.replace("Peserta/peserta.html");
                        }, 250);
                        return;
                    }
                } catch (e) {
                    console.warn("Cloud login check failed, falling back to local:", e);
                }
            }

            // 2. Fallback Autentikasi Pengguna Lokal
            let users = [];
            try {
                const raw = localStorage.getItem(USERS_KEY);
                if (raw) users = JSON.parse(raw);
            } catch (err) {}

            const found = users.find(u => 
                (u.username.toLowerCase() === uInput || (u.email && u.email.toLowerCase() === uInput)) &&
                u.password === pInput
            );

            if (found) {
                // Periksa Role dan Status Approval Khusus Mentor
                const roleLower = (found.role || "").toLowerCase();

                // Validasi Target Aplikasi: CLIENT vs ADMIN
                if (isClient && isRoleAdmin(roleLower)) {
                    btnSubmitLogin.disabled = false;
                    btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                    showError(loginErrorMessage, "❌ Akses Ditolak! Akun Super Admin tidak diizinkan masuk di aplikasi Client / Mobile. Harap gunakan Web Portal Admin khusus.");
                    return;
                }

                if (isAdmin && !isRoleAdmin(roleLower)) {
                    btnSubmitLogin.disabled = false;
                    btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                    showError(loginErrorMessage, `❌ Akses Ditolak! Portal ini khusus Super Admin. Akun (${roleLower}) tidak memiliki akses di sini.`);
                    return;
                }

                if (roleLower === "mentor") {
                    const stLower = (found.status || "").toLowerCase();
                    if (stLower === "pending_approval" || stLower === "pending") {
                        btnSubmitLogin.disabled = false;
                        btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                        showError(loginErrorMessage, "⏳ Akun Calon Mentor Anda sedang menunggu verifikasi & persetujuan Super Admin. Harap tunggu.");
                        return;
                    }
                    if (stLower === "ditolak" || stLower === "nonaktif") {
                        btnSubmitLogin.disabled = false;
                        btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                        showError(loginErrorMessage, "❌ Pendaftaran Mentor Anda telah ditolak oleh Super Admin.");
                        return;
                    }
                }

                // Set user session
                const sessionUser = {
                    id: found.id,
                    full_name: found.nama || found.name,
                    username: found.username,
                    email: found.email,
                    role: roleLower,
                    avatar: found.avatar || (isRoleAdmin(roleLower) ? "👑" : (roleLower === "mentor" ? "👨‍🏫" : "👨‍🎓"))
                };
                localStorage.setItem("hhi_auth_user", JSON.stringify(sessionUser));

                btnSubmitLogin.innerHTML = `<span>✅ Berhasil Masuk!</span>`;

                setTimeout(() => {
                    if (isRoleAdmin(roleLower) || isAdmin) {
                        // Guard: Blokir redirect admin pada mode CLIENT agar tidak terjadi bounce loop
                        if (isClient) {
                            btnSubmitLogin.disabled = false;
                            btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                            showError(loginErrorMessage, "⛔ Akses Super Admin hanya tersedia melalui Portal Web Admin resmi. Gunakan akun Mentor atau Peserta untuk masuk di aplikasi ini.");
                            return;
                        }
                        window.location.replace("Admin/admin.html");
                    } else if (roleLower === "mentor") {
                        window.location.replace("Mentor/mentor.html");
                    } else {
                        window.location.replace("Peserta/peserta.html");
                    }
                }, 300);
            } else {
                btnSubmitLogin.disabled = false;
                btnSubmitLogin.innerHTML = `<span>Mari berpetualang 🚀</span>`;
                showError(loginErrorMessage, "Username atau kata sandi tidak cocok. Silakan coba akun demo atau periksa kembali.");
            }
        });
    }

    // ================= 7. FORM REGISTER SUBMIT =================
    if (formRegister) {
        formRegister.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (isAdmin) {
                showError(regErrorMessage, "❌ Pendaftaran publik dinonaktifkan pada Portal Super Admin!");
                return;
            }
            if (regErrorMessage) regErrorMessage.classList.add("hidden");

            const fullName = regFullName.value.trim();
            const username = regUsername.value.trim().toLowerCase();
            const email = regEmail.value.trim().toLowerCase();
            const phone = regPhone.value.trim();
            const alamat = regAlamat.value.trim();
            const angkatan = regAngkatan.value.trim() || "Angkatan 7";
            const password = regPassword.value.trim();

            if (!fullName || !username || !email || !password || !phone || !alamat) {
                showError(regErrorMessage, "Mohon lengkapi seluruh kolom formulir!");
                return;
            }

            if (password.length < 6) {
                showError(regErrorMessage, "Kata sandi minimal 6 karakter!");
                return;
            }

            btnSubmitRegister.disabled = true;
            btnSubmitRegister.innerHTML = `<span>Memproses Pendaftaran...</span>`;

            // Ambil CV jika mentor
            let finalCv = "";
            if (selectedRole === "mentor") {
                if (cvUploadMode === "link") {
                    finalCv = (regCvLink ? regCvLink.value : "").trim();
                    if (!finalCv) {
                        btnSubmitRegister.disabled = false;
                        btnSubmitRegister.innerHTML = `<span>Kirim Pendaftaran ✨</span>`;
                        showError(regErrorMessage, "Calon mentor wajib menyertakan link portofolio / CV!");
                        return;
                    }
                } else {
                    const fileObj = regCvFile && regCvFile.files ? regCvFile.files[0] : null;
                    if (!fileObj) {
                        btnSubmitRegister.disabled = false;
                        btnSubmitRegister.innerHTML = `<span>Kirim Pendaftaran ✨</span>`;
                        showError(regErrorMessage, "Calon mentor wajib mengunggah dokumen CV!");
                        return;
                    }
                    try {
                        btnSubmitRegister.innerHTML = `<span>Sedang mendaftar...</span>`;
                        finalCv = await CloudService.uploadToCloudinary(fileObj);
                    } catch (uploadErr) {
                        console.warn("Cloudinary CV upload fallback:", uploadErr);
                        finalCv = `Dokumen: ${fileObj.name} (File Lokal)`;
                    }
                }
            }

            // Cek duplikat sebelum CloudService menyinkronkan akun baru ke database lokal.
            let users = [];
            try {
                const raw = localStorage.getItem(USERS_KEY);
                if (raw) users = JSON.parse(raw);
            } catch (err) {
                console.warn("Gagal membaca database pengguna lokal:", err);
            }
            const duplicateUser = users.some(u =>
                (u.username && u.username.trim().toLowerCase() === username) ||
                (u.email && u.email.trim().toLowerCase() === email)
            );
            if (duplicateUser) {
                btnSubmitRegister.disabled = false;
                btnSubmitRegister.innerHTML = `<span>Kirim Pendaftaran</span>`;
                showError(regErrorMessage, `Username @${username} atau email tersebut sudah digunakan.`);
                return;
            }

            // Kirim ke CloudService (Supabase & Sync)
            const isMentor = selectedRole === "mentor";
            const userPayload = {
                id: "usr_" + Date.now(),
                full_name: fullName,
                username: username,
                email: email,
                password: password,
                role: isMentor ? "mentor" : "peserta",
                status: isMentor ? "Pending" : "Aktif",
                angkatan: angkatan,
                phone: phone,
                portfolio_url: finalCv
            };

            if (typeof CloudService !== "undefined" && typeof CloudService.registerUser === "function") {
                try {
                    const registerResult = await CloudService.registerUser(userPayload);
                    if (!registerResult || registerResult.success === false) {
                        throw new Error(registerResult?.message || "Pendaftaran gagal disimpan.");
                    }
                    if (registerResult.user && registerResult.user.id) {
                        userPayload.id = registerResult.user.id;
                    }
                } catch (e) {
                    console.warn("CloudService register error:", e);
                    btnSubmitRegister.disabled = false;
                    btnSubmitRegister.innerHTML = `<span>Kirim Pendaftaran</span>`;
                    let errorMsg = e.message || "Pendaftaran gagal. Silakan coba kembali.";
                    if (errorMsg.toLowerCase().includes("after 15 seconds") || errorMsg.toLowerCase().includes("rate limit") || errorMsg.toLowerCase().includes("over_email_send_rate_limit")) {
                        errorMsg = "Terlalu banyak percobaan, silakan tunggu 15 detik lalu coba lagi.";
                    }
                    showError(regErrorMessage, errorMsg);
                    return;
                }
            } else {
                btnSubmitRegister.disabled = false;
                btnSubmitRegister.innerHTML = `<span>Kirim Pendaftaran</span>`;
                showError(regErrorMessage, "Layanan pendaftaran Supabase tidak tersedia.");
                return;
            }

            try {
                const raw = localStorage.getItem(USERS_KEY);
                if (raw) users = JSON.parse(raw);
            } catch (err) {}

            // Cek duplikasi username di lokal
            if (false && users.some(u => u.username.toLowerCase() === username)) {
                btnSubmitRegister.disabled = false;
                btnSubmitRegister.innerHTML = `<span>Kirim Pendaftaran ✨</span>`;
                showError(regErrorMessage, `Username @${username} sudah digunakan, silakan pilih username lain.`);
                return;
            }

            const newUser = {
                id: userPayload.id,
                nama: fullName,
                username: username,
                email: email,
                password: password,
                role: isMentor ? "Mentor" : "Peserta",
                status: isMentor ? "pending_approval" : "Aktif",
                angkatan: angkatan,
                noTlp: phone,
                alamat: alamat,
                cvLink: finalCv,
                joinedAt: new Date().toISOString().split("T")[0]
            };

            if (!users.some(u => u.username && u.username.toLowerCase() === username)) {
                users.push(newUser);
            }
            localStorage.setItem(USERS_KEY, JSON.stringify(users));

            btnSubmitRegister.disabled = false;
            btnSubmitRegister.innerHTML = `<span>Kirim Pendaftaran ✨</span>`;

            if (isMentor) {
                alert(`🎉 Pendaftaran Calon Mentor Berhasil!\n\nNama: ${fullName}\nCV/Portofolio: ${finalCv ? 'Tersimpan di Cloudinary' : '-'}\nAkun Anda kini berada di antrean VERIFIKASI Super Admin.`);
                tabBtnLogin.click();
            } else {
                localStorage.setItem("hhi_auth_user", JSON.stringify({
                    id: newUser.id,
                    full_name: newUser.nama,
                    username: newUser.username,
                    email: newUser.email,
                    role: "peserta",
                    avatar: "👨‍🎓"
                }));
                alert(`Selamat Datang, ${fullName}! Pendaftaran berhasil dan akun Anda telah aktif.`);
                window.location.replace("Peserta/peserta.html");
            }
        });
    }

    // ================= 8. TOGGLE PASSWORD VISIBILITY =================
    if (toggleLoginPass && loginPassword) {
        toggleLoginPass.addEventListener("click", () => {
            const isPass = loginPassword.type === "password";
            loginPassword.type = isPass ? "text" : "password";
            toggleLoginPass.textContent = isPass ? "🙈" : "👁️";
        });
    }

    if (toggleRegPass && regPassword) {
        toggleRegPass.addEventListener("click", () => {
            const isPass = regPassword.type === "password";
            regPassword.type = isPass ? "text" : "password";
            toggleRegPass.textContent = isPass ? "🙈" : "👁️";
        });
    }

    // Modal Lupa Sandi
    const btnForgotPass = document.getElementById("btnForgotPass");
    const modalForgotPass = document.getElementById("modalForgotPass");
    const btnCloseForgotModal = document.getElementById("btnCloseForgotModal");
    const btnUseDefaultPass = document.getElementById("btnUseDefaultPass");

    if (btnForgotPass && modalForgotPass) {
        btnForgotPass.addEventListener("click", () => modalForgotPass.classList.remove("hidden"));
    }
    if (btnCloseForgotModal && modalForgotPass) {
        btnCloseForgotModal.addEventListener("click", () => modalForgotPass.classList.add("hidden"));
    }
    if (btnUseDefaultPass && modalForgotPass) {
        btnUseDefaultPass.addEventListener("click", () => {
            modalForgotPass.classList.add("hidden");
            loginUsername.value = "admin";
            loginPassword.value = "admin123";
        });
    }

    if (btnSubmitRegister && formRegister) {
        btnSubmitRegister.addEventListener("click", (e) => {
            if (formRegister.classList.contains("hidden")) return;
            // Jika submit event form tidak terpanggil otomatis oleh browser
            if (!formRegister.dataset.submitting) {
                formRegister.dataset.submitting = "true";
                formRegister.requestSubmit ? formRegister.requestSubmit() : formRegister.dispatchEvent(new Event("submit", { cancelable: true }));
                setTimeout(() => { delete formRegister.dataset.submitting; }, 300);
            }
        });
    }

    function showError(elem, msg) {
        if (!elem) return;
        elem.textContent = msg;
        elem.classList.remove("hidden");
        try {
            elem.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } catch (e) {}
    }
});
