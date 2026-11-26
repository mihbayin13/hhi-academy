/**
 * HHI ACADEMY - CLOUD SERVICE v3.0 (SUPABASE REALTIME & CLOUDINARY CDN)
 * Terhubung Penuh:
 * - Supabase Project: hhi_academy_imy
 * - URL: https://yqsdzobpntwxyhjlxcrh.supabase.co
 * - Key: sb_publishable_eULSdR8hp3wplh5u06elSQ_vC_Nf_Rj
 * - Cloudinary CDN: f8yfccb6 (Preset: hhi_academy_imy)
 */

var CloudService = window.CloudService || (() => {
    const CLOUD_CONFIG_KEY = "hhi_reels_cloud_cfg";

    const DEFAULT_CONFIG = {
        supabaseUrl: "https://yqsdzobpntwxyhjlxcrh.supabase.co",
        supabaseKey: "sb_publishable_eULSdR8hp3wplh5u06elSQ_vC_Nf_Rj",
        cloudinaryName: "f8yfccb6",
        cloudinaryPreset: "hhi_academy_imy",
        useCloud: true
    };

    function getConfig() {
        try {
            const data = localStorage.getItem(CLOUD_CONFIG_KEY);
            if (!data) {
                localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(DEFAULT_CONFIG));
                return DEFAULT_CONFIG;
            }
            const parsed = JSON.parse(data);
            return {
                ...DEFAULT_CONFIG,
                ...parsed,
                supabaseUrl: parsed.supabaseUrl || DEFAULT_CONFIG.supabaseUrl,
                supabaseKey: parsed.supabaseKey || DEFAULT_CONFIG.supabaseKey,
                cloudinaryName: parsed.cloudinaryName || DEFAULT_CONFIG.cloudinaryName,
                cloudinaryPreset: parsed.cloudinaryPreset || DEFAULT_CONFIG.cloudinaryPreset
            };
        } catch (e) {
            return DEFAULT_CONFIG;
        }
    }

    function saveConfig(cfg) {
        localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(cfg));
    }

    function isCloudinaryReady() {
        const cfg = getConfig();
        return Boolean(cfg.cloudinaryName && cfg.cloudinaryPreset);
    }

    function isSupabaseReady() {
        const cfg = getConfig();
        return Boolean(cfg.supabaseUrl && cfg.supabaseKey);
    }

    function getSupabaseHeaders() {
        const cfg = getConfig();
        return {
            "apikey": cfg.supabaseKey,
            "Authorization": `Bearer ${cfg.supabaseKey}`,
            "Content-Type": "application/json",
            "Prefer": "return=representation"
        };
    }

    // ================= 1. SUPABASE REALTIME CLIENT INITIALIZATION =================
    let _supabaseClientInstance = null;

    function getSupabaseClient() {
        if (_supabaseClientInstance) return _supabaseClientInstance;
        const cfg = getConfig();
        if (typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function") {
            try {
                _supabaseClientInstance = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
                return _supabaseClientInstance;
            } catch (err) {
                console.warn("[CloudService] Gagal init Supabase client:", err);
            }
        }
        return null;
    }

    /**
     * Berlangganan event perubahan data tabel secara REALTIME (WebSocket)
     * Mendukung: INSERT, UPDATE, DELETE
     */
    function subscribeToTable(tableName, onEventCallback) {
        const sb = getSupabaseClient();
        if (!sb) {
            console.log(`[CloudService] Mode Realtime WebSocket belum aktif untuk tabel: ${tableName} (menunggu lib supabase-js)`);
            return null;
        }

        const channelId = `realtime_${tableName}_${Math.random().toString(36).substring(2, 7)}`;
        const channel = sb.channel(channelId)
            .on('postgres_changes', { event: '*', schema: 'public', table: tableName }, (payload) => {
                console.log(`⚡ [REALTIME SUPABASE] ${tableName}:`, payload);
                if (typeof onEventCallback === "function") {
                    onEventCallback(payload);
                }
            })
            .subscribe((status) => {
                console.log(`📡 [REALTIME STATUS] ${tableName} ->`, status);
            });

        return channel;
    }

    // ================= 2. CLOUDINARY MEDIA CDN UPLOAD (VIDEO, GAMBAR & CV) =================
    /**
     * Upload File (Video, Gambar Profil, atau Berkas CV PDF) Langsung ke Cloudinary CDN
     */
    async function uploadToCloudinary(file, onProgress) {
        const cfg = getConfig();
        if (!cfg.cloudinaryName || !cfg.cloudinaryPreset) {
            throw new Error("Kredensial Cloudinary belum lengkap!");
        }

        // Gunakan 'auto' agar otomatis mengenali mp4, png/jpg, mau pun pdf berkas
        const url = `https://api.cloudinary.com/v1_1/${cfg.cloudinaryName}/auto/upload`;
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", cfg.cloudinaryPreset);

        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open("POST", url, true);

            if (xhr.upload && onProgress) {
                xhr.upload.onprogress = (e) => {
                    if (e.lengthComputable) {
                        const percent = Math.round((e.loaded / e.total) * 100);
                        onProgress(percent);
                    }
                };
            }

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const res = JSON.parse(xhr.responseText);
                        let finalUrl = res.secure_url || res.url;
                        if (finalUrl && finalUrl.includes("res.cloudinary.com/video") && !finalUrl.includes("/q_auto")) {
                            finalUrl = finalUrl.replace("/video/upload/", "/video/upload/q_auto,vc_auto/");
                        }
                        resolve(finalUrl);
                    } catch (err) {
                        reject(err);
                    }
                } else {
                    reject(new Error(`Gagal upload Cloudinary: ${xhr.statusText}`));
                }
            };

            xhr.onerror = () => reject(new Error("Koneksi jaringan terputus saat upload ke Cloudinary CDN"));
            xhr.send(formData);
        });
    }

    // ================= 3. OPERASI TABEL KELAS & KURIKULUM (SUPABASE) =================
    async function fetchClassesFromSupabase() {
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/classes?select=*&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function saveClassToSupabase(classData) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const payload = {
                id: classData.id || `cls_${Date.now()}`,
                name: classData.name,
                description: classData.description || "",
                code: classData.code || `KLS-${Date.now().toString(36).toUpperCase()}`,
                category: classData.category || "Umum",
                created_at: new Date().toISOString()
            };
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/classes`, {
                method: "POST",
                headers: { ...getSupabaseHeaders(), "Prefer": "return=representation" },
                body: JSON.stringify(payload)
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function updateClassInSupabase(id, updateData) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/classes?id=eq.${encodeURIComponent(id)}`, {
                method: "PATCH",
                headers: getSupabaseHeaders(),
                body: JSON.stringify(updateData)
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function deleteClassFromSupabase(id) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/classes?id=eq.${encodeURIComponent(id)}`, {
                method: "DELETE",
                headers: getSupabaseHeaders()
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function fetchModulesFromSupabase(classId = null) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            let url = `${cfg.supabaseUrl}/rest/v1/curriculum_modules?select=*&order=sort_order.asc`;
            if (classId) url += `&class_id=eq.${encodeURIComponent(classId)}`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    // ================= NILAI PER BAB & ENROLLMENT =================
    async function fetchChapterAssessments(classId) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !classId) return null;
        try {
            const url = `${cfg.supabaseUrl}/rest/v1/chapter_assessments?select=*&class_id=eq.${encodeURIComponent(classId)}&order=updated_at.desc`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function fetchStudentEnrollments(classId) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !classId) return null;
        try {
            const url = `${cfg.supabaseUrl}/rest/v1/student_enrollments?select=student_name,student_email&class_id=eq.${encodeURIComponent(classId)}&order=student_name.asc`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function saveChapterAssessment(assessment) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/chapter_assessments?on_conflict=class_id,student_name,student_email,chapter_id`, {
                method: "POST",
                headers: { ...getSupabaseHeaders(), "Prefer": "resolution=merge-duplicates,return=representation" },
                body: JSON.stringify({
                    class_id: assessment.class_id,
                    student_name: assessment.student_name,
                    student_email: assessment.student_email || "",
                    chapter_id: assessment.chapter_id,
                    chapter_title: assessment.chapter_title || "",
                    score: assessment.score === "" || assessment.score === null ? null : Number(assessment.score),
                    feedback: assessment.feedback || "",
                    updated_at: new Date().toISOString()
                })
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function deleteChapterAssessment(classId, studentEmail, chapterId) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const query = `class_id=eq.${encodeURIComponent(classId)}&student_email=eq.${encodeURIComponent(studentEmail || "")}&chapter_id=eq.${encodeURIComponent(chapterId)}`;
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/chapter_assessments?${query}`, { method: "DELETE", headers: getSupabaseHeaders() });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function saveModuleToSupabase(moduleData) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/curriculum_modules`, {
                method: "POST",
                headers: { ...getSupabaseHeaders(), "Prefer": "return=representation" },
                body: JSON.stringify(moduleData)
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function updateModuleInSupabase(id, updateData) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/curriculum_modules?id=eq.${encodeURIComponent(id)}`, {
                method: "PATCH",
                headers: getSupabaseHeaders(),
                body: JSON.stringify(updateData)
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function deleteModuleFromSupabase(id) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/curriculum_modules?id=eq.${encodeURIComponent(id)}`, {
                method: "DELETE",
                headers: getSupabaseHeaders()
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    // ================= 4. OPERASI TABEL VIDEO REELS & KOMENTAR (SUPABASE) =================
    async function fetchVideosFromSupabase() {
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/videos?select=*,comments(*)&order=created_at.desc`;
            const res = await fetch(endpoint, {
                method: "GET",
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return null;
            const data = await res.json();
            return data.map((v) => ({
                id: v.id,
                title: v.title,
                description: v.description || "",
                videoUrl: v.video_url,
                likes: v.likes || 0,
                isLiked: false,
                comments: (v.comments || []).map((c) => ({
                    user: c.user_name,
                    text: c.comment_text,
                    time: new Date(c.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                })),
                createdAt: new Date(v.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
            }));
        } catch (e) {
            return null;
        }
    }

    async function saveVideoToSupabase(videoData) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/videos`;
            const res = await fetch(endpoint, {
                method: "POST",
                headers: getSupabaseHeaders(),
                body: JSON.stringify({
                    id: videoData.id,
                    title: videoData.title,
                    description: videoData.description,
                    video_url: videoData.videoUrl,
                    likes: videoData.likes || 0
                })
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function updateVideoInSupabase(id, title, description, videoUrl = null) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/videos?id=eq.${id}`;
            const payload = { title, description };
            if (videoUrl) {
                payload.video_url = videoUrl;
            }
            const res = await fetch(endpoint, {
                method: "PATCH",
                headers: getSupabaseHeaders(),
                body: JSON.stringify(payload)
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function deleteVideoFromSupabase(id) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/videos?id=eq.${id}`;
            const res = await fetch(endpoint, {
                method: "DELETE",
                headers: getSupabaseHeaders()
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function updateLikesInSupabase(id, likesCount) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/videos?id=eq.${id}`;
            const res = await fetch(endpoint, {
                method: "PATCH",
                headers: getSupabaseHeaders(),
                body: JSON.stringify({ likes: likesCount })
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function addCommentToSupabase(videoId, userName, commentText) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return false;
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/comments`;
            const res = await fetch(endpoint, {
                method: "POST",
                headers: getSupabaseHeaders(),
                body: JSON.stringify({
                    video_id: videoId,
                    user_name: userName,
                    comment_text: commentText
                })
            });
            return res.ok;
        } catch (e) {
            return false;
        }
    }

    async function fetchNotifsFromSupabase() {
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/notifications?order=created_at.desc`;
            const res = await fetch(endpoint, {
                method: "GET",
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return null;
            const data = await res.json();
            return data.map((n) => ({
                id: n.id,
                type: n.type,
                text: n.text,
                time: new Date(n.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
            }));
        } catch (e) {
            return null;
        }
    }

    // ================= 5. OPERASI TABEL PENGGUNA & AUTENTIKASI (3 ROLE) =================
    const AUTH_SESSION_KEY = "hhi_auth_user";
    const USERS_LOCAL_KEY = "hhi_users_db_v1";

    const DEFAULT_USERS = [
        {
            id: "usr_admin",
            full_name: "Super Admin HHI",
            username: "admin",
            email: "admin@hilal.institute",
            password_hash: "admin123",
            role: "admin",
            status: "Aktif",
            avatar: "👑",
            bio: "Super Admin Kendali Penuh Sistem HHI Academy"
        },
        {
            id: "usr_mentor_01",
            full_name: "Kreator Reels (Mentor)",
            username: "mentor",
            email: "mentor@hilal.institute",
            password_hash: "mentor123",
            role: "mentor",
            status: "Aktif",
            avatar: "👨‍🏫",
            bio: "Pengampu Kurikulum Advokasi & Kebijakan Publik HHI Academy"
        },
        {
            id: "usr_peserta",
            full_name: "Hilal Hilmawan (Siswa)",
            username: "peserta",
            email: "peserta@hilal.institute",
            password_hash: "peserta123",
            role: "peserta",
            status: "Aktif",
            avatar: "👨‍🎓",
            bio: "Mahasiswa Semester 7 • Program Studi Advokasi & Komunikasi Digital"
        }
    ];

    function getLocalUsers() {
        try {
            const raw = localStorage.getItem(USERS_LOCAL_KEY);
            if (!raw) {
                localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(DEFAULT_USERS));
                return DEFAULT_USERS;
            }
            return JSON.parse(raw);
        } catch (e) {
            return DEFAULT_USERS;
        }
    }

    function saveLocalUsers(users) {
        localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(users));
    }

    function getCurrentUser() {
        try {
            const raw = localStorage.getItem(AUTH_SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function setCurrentUser(user) {
        if (!user) {
            localStorage.removeItem(AUTH_SESSION_KEY);
        } else {
            localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
            if (user.role === "peserta") {
                localStorage.setItem("hhi_student_profile", JSON.stringify({
                    id: user.id,
                    name: user.full_name,
                    email: user.email,
                    bio: user.bio || `${user.email} • Angkatan ${user.angkatan || '2026'}`,
                    avatar: user.avatar || "👨‍🎓",
                    role: "siswa"
                }));
            }
        }
    }

    function logoutUser() {
        localStorage.removeItem(AUTH_SESSION_KEY);
    }

    async function fetchUsersFromSupabase() {
        const cfg = getConfig();
        if (isSupabaseReady()) {
            try {
                const res = await fetch(`${cfg.supabaseUrl}/rest/v1/users?select=*&order=created_at.asc`, {
                    headers: getSupabaseHeaders()
                });
                if (res.ok) {
                    const rows = await res.json();
                    if (rows && rows.length > 0) return rows;
                }
            } catch (e) {}
        }
        return getLocalUsers();
    }

    async function loginUser(usernameOrEmail, password) {
        const cleanInput = (usernameOrEmail || "").trim().toLowerCase();
        const cleanPass = (password || "").trim();

        // 1. Coba Autentikasi ke Database Cloud Supabase
        const cfg = getConfig();
        if (isSupabaseReady()) {
            try {
                const endpoint = `${cfg.supabaseUrl}/rest/v1/users?or=(username.ilike.${encodeURIComponent(cleanInput)},email.ilike.${encodeURIComponent(cleanInput)})&password_hash=eq.${encodeURIComponent(cleanPass)}&select=*`;
                const res = await fetch(endpoint, { headers: getSupabaseHeaders() });
                if (res.ok) {
                    const rows = await res.json();
                    if (rows && rows.length > 0) {
                        const user = rows[0];
                        setCurrentUser(user);
                        return { success: true, user: user, source: "supabase" };
                    }
                }
            } catch (err) {
                console.warn("[CloudService] Supabase login error:", err);
            }
        }

        // 2. Fallback Autentikasi Lokal
        const localUsers = getLocalUsers();
        const found = localUsers.find((u) =>
            (u.username.toLowerCase() === cleanInput || u.email.toLowerCase() === cleanInput) &&
            u.password_hash === cleanPass
        );

        if (found) {
            setCurrentUser(found);
            return { success: true, user: found, source: "local" };
        }

        return { success: false, message: "Username/Email atau Kata Sandi salah." };
    }

    async function registerUser(userData) {
        const cleanUsername = (userData.username || "").trim().toLowerCase();
        const cleanEmail = (userData.email || "").trim().toLowerCase();

        const newUser = {
            id: userData.id || `usr_${Date.now()}`,
            full_name: userData.full_name || "Pengguna Baru",
            username: cleanUsername,
            email: cleanEmail,
            password_hash: userData.password || "123456",
            phone: userData.phone || "",
            role: (userData.role || "peserta").toLowerCase(),
            angkatan: userData.angkatan || "2026",
            avatar: userData.avatar || (userData.role === "mentor" ? "👨‍🏫" : "👨‍🎓"),
            bio: userData.bio || `Pengguna HHI Academy Angkatan ${userData.angkatan || '2026'}`,
            status: userData.status || (userData.role === "mentor" ? "Pending" : "Aktif"),
            portfolio_url: userData.portfolio_url || "",
            created_at: new Date().toISOString()
        };

        // 1. Simpan ke Supabase jika tersedia
        const cfg = getConfig();
        if (isSupabaseReady()) {
            try {
                await fetch(`${cfg.supabaseUrl}/rest/v1/users`, {
                    method: "POST",
                    headers: { ...getSupabaseHeaders(), "Prefer": "return=representation" },
                    body: JSON.stringify(newUser)
                });
            } catch (err) {
                console.warn("[CloudService] Gagal simpan ke Supabase users:", err);
            }
        }

        // 2. Simpan ke Local State
        const localUsers = getLocalUsers();
        if (!localUsers.some(u => u.username === cleanUsername || u.email === cleanEmail)) {
            localUsers.push(newUser);
            saveLocalUsers(localUsers);
        }

        // 3. Sinkronkan ke HHI_USERS_DATABASE untuk admin portal
        try {
            const hhiRaw = localStorage.getItem("HHI_USERS_DATABASE");
            const hhiUsers = hhiRaw ? JSON.parse(hhiRaw) : [];
            if (!hhiUsers.some(u => u.username === cleanUsername)) {
                hhiUsers.push({
                    id: newUser.id,
                    nama: newUser.full_name,
                    username: newUser.username,
                    email: newUser.email,
                    role: newUser.role === "admin" ? "Admin" : (newUser.role === "mentor" ? "Mentor" : "Peserta"),
                    status: newUser.status,
                    phone: newUser.phone,
                    portfolio_url: newUser.portfolio_url,
                    joinedAt: new Date().toISOString().split("T")[0]
                });
                localStorage.setItem("HHI_USERS_DATABASE", JSON.stringify(hhiUsers));
            }
        } catch (e) {}

        return { success: true, user: newUser };
    }

    async function updateUserInSupabase(id, updateData) {
        const cfg = getConfig();
        if (isSupabaseReady()) {
            try {
                await fetch(`${cfg.supabaseUrl}/rest/v1/users?id=eq.${encodeURIComponent(id)}`, {
                    method: "PATCH",
                    headers: getSupabaseHeaders(),
                    body: JSON.stringify(updateData)
                });
            } catch (e) {}
        }
        // Sinkronisasi lokal
        const local = getLocalUsers();
        const idx = local.findIndex(u => u.id === id);
        if (idx !== -1) {
            local[idx] = { ...local[idx], ...updateData };
            saveLocalUsers(local);
        }
        return true;
    }

    return {
        getConfig,
        saveConfig,
        isCloudinaryReady,
        isSupabaseReady,
        getSupabaseClient,
        subscribeToTable,
        uploadToCloudinary,
        // Kurikulum & Kelas
        fetchClassesFromSupabase,
        saveClassToSupabase,
        updateClassInSupabase,
        deleteClassFromSupabase,
        fetchModulesFromSupabase,
        fetchChapterAssessments,
        fetchStudentEnrollments,
        saveChapterAssessment,
        deleteChapterAssessment,
        saveModuleToSupabase,
        updateModuleInSupabase,
        deleteModuleFromSupabase,
        // Reels & Komentar
        fetchVideosFromSupabase,
        saveVideoToSupabase,
        updateVideoInSupabase,
        deleteVideoFromSupabase,
        updateLikesInSupabase,
        addCommentToSupabase,
        fetchNotifsFromSupabase,
        // Pengguna & Role
        getCurrentUser,
        setCurrentUser,
        logoutUser,
        loginUser,
        registerUser,
        fetchUsersFromSupabase,
        updateUserInSupabase
    };
})();

if (typeof window !== "undefined") {
    window.CloudService = CloudService;
}
