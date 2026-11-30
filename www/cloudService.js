/**
 * HHI ACADEMY - CLOUD SERVICE v3.0 (SUPABASE REALTIME & CLOUDINARY CDN)
 * Terhubung Penuh:
 * - Supabase Project: hhi_academy_imy
 * - URL: https://yqsdzobpntwxyhjlxcrh.supabase.co
 * - Key: sb_publishable_eULSdR8hp3wplh5u06elSQ_vC_Nf_Rj
 * - Cloudinary CDN: f8yfccb6 (Preset: hhi_academy_imy)
 */

// ================= SAKLAR ENVIRONMENT & TARGET APLIKASI =================
// Flag global didefinisikan secara aman di window tanpa memakai import.meta secara langsung
if (typeof window !== "undefined") {
    const _appConfig = window.__APP_CONFIG__ || {};
    const _envSource = window.__ENV__ || {};

    // Flag IS_ZERO_STATE (Membaca __APP_CONFIG__, __ENV__, atau default true)
    if (typeof window.IS_ZERO_STATE === "undefined") {
        if (_appConfig.ZERO_STATE_MODE !== undefined) {
            window.IS_ZERO_STATE = Boolean(_appConfig.ZERO_STATE_MODE);
        } else {
            const envZero = _envSource.VITE_ZERO_STATE_MODE;
            window.IS_ZERO_STATE = envZero !== undefined
                ? (String(envZero).toLowerCase() === "true" || envZero === true)
                : true;
        }
    }

    // Flag APP_TARGET (Default: 'CLIENT', opsi: 'CLIENT' | 'ADMIN')
    if (typeof window.APP_TARGET === "undefined") {
        const targetVal = _appConfig.APP_TARGET || _envSource.VITE_APP_TARGET;
        window.APP_TARGET = (targetVal && String(targetVal).toUpperCase() === "ADMIN")
            ? "ADMIN"
            : "CLIENT";
    }
}

var CloudService = window.CloudService || (() => {
    const CLOUD_CONFIG_KEY = "hhi_reels_cloud_cfg";

    // Dukungan pembacaan variabel lingkungan dari window.__ENV__ dengan fallback konfigurasi aman
    const envSource = (typeof window !== "undefined" && window.__ENV__) || {};

    const DEFAULT_CONFIG = {
        supabaseUrl: envSource.VITE_SUPABASE_URL || "https://yqsdzobpntwxyhjlxcrh.supabase.co",
        supabaseKey: envSource.VITE_SUPABASE_ANON_KEY || "sb_publishable_eULSdR8hp3wplh5u06elSQ_vC_Nf_Rj",
        cloudinaryName: envSource.VITE_CLOUDINARY_CLOUD_NAME || "f8yfccb6",
        cloudinaryPreset: envSource.VITE_CLOUDINARY_UPLOAD_PRESET || "hhi_academy_imy",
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

    /**
     * Helper Sanitasi Input & Konten Teks untuk Mencegah Serangan DOM-based XSS
     */
    function escapeHTML(str) {
        if (str === null || str === undefined) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
    if (typeof window !== "undefined") {
        window.escapeHTML = escapeHTML;
        window.escapeHtml = escapeHTML;
    }

    function isCloudinaryReady() {
        const cfg = getConfig();
        return Boolean(cfg.cloudinaryName && cfg.cloudinaryPreset);
    }

    function optimizeCloudinaryUrl(url, resourceType = "video") {
        if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com/") || !url.includes("/upload/")) return url;
        const transform = String(resourceType).toLowerCase() === "video" ? "q_auto:good,vc_auto" : "q_auto,f_auto";
        const marker = "/upload/";
        const start = url.indexOf(marker) + marker.length;
        const end = url.indexOf("/", start);
        const segment = url.slice(start, end < 0 ? url.length : end);
        if (segment.includes(",") || /^(q_|f_|vc_|w_|h_)/.test(segment)) {
            return url.slice(0, start) + transform + url.slice(end < 0 ? url.length : end);
        }
        return url.slice(0, start) + transform + "/" + url.slice(start);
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
                        const finalUrl = optimizeCloudinaryUrl(res.secure_url || res.url, file.type && file.type.startsWith("video/") ? "video" : "image");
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
                thumbnail: classData.thumbnail ? optimizeCloudinaryUrl(classData.thumbnail, "image") : "",
                instructor_name: classData.mentor || classData.instructor_name || "Mentor",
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
                body: JSON.stringify({ ...updateData, ...(updateData.thumbnail ? { thumbnail: optimizeCloudinaryUrl(updateData.thumbnail, "image") } : {}) })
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

    async function syncClassModulesToSupabase(classData) {
        if (!classData || !classData.id || !Array.isArray(classData.chapters)) return false;
        const existing = await fetchModulesFromSupabase(classData.id) || [];
        const keepIds = new Set(classData.chapters.map(ch => String(ch.id)));
        let ok = true;
        for (let i = 0; i < classData.chapters.length; i++) {
            const chapter = classData.chapters[i];
            const videos = (chapter.parts || []).filter(p => p.videoUrl || p.video_url).map(p => ({ ...p, videoUrl: optimizeCloudinaryUrl(p.videoUrl || p.video_url, "video") }));
            const payload = { id: String(chapter.id), class_id: String(classData.id), title: chapter.title || `Bab ${i + 1}`, part: "Part 1", description: chapter.description || "", video_url: videos[0]?.videoUrl || "", video_title: videos[0]?.title || chapter.title || `Bab ${i + 1}`, videos_json: videos, linked_quiz_id: chapter.linkedQuizId || null, sort_order: i + 1 };
            const saved = existing.some(row => String(row.id) === String(chapter.id)) ? await updateModuleInSupabase(chapter.id, payload) : await saveModuleToSupabase(payload);
            if (!saved) ok = false;
        }
        for (const row of existing) if (!keepIds.has(String(row.id))) await deleteModuleFromSupabase(row.id);
        return ok;
    }

    async function fetchClassDiscussions(classId) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !classId) return [];
        try { const res = await fetch(`${cfg.supabaseUrl}/rest/v1/class_discussions?select=*&class_id=eq.${encodeURIComponent(classId)}&order=created_at.asc`, { headers: getSupabaseHeaders() }); return res.ok ? await res.json() : []; } catch (_) { return []; }
    }

    async function saveClassDiscussion(item) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !item?.class_id || !item?.message) return false;
        try { const res = await fetch(`${cfg.supabaseUrl}/rest/v1/class_discussions`, { method: "POST", headers: getSupabaseHeaders(), body: JSON.stringify(item) }); return res.ok; } catch (_) { return false; }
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
                body: JSON.stringify({ ...moduleData, video_url: optimizeCloudinaryUrl(moduleData.video_url, "video"), videos_json: (moduleData.videos_json || []).map(v => ({ ...v, videoUrl: optimizeCloudinaryUrl(v.videoUrl || v.video_url, "video"), video_url: optimizeCloudinaryUrl(v.video_url || v.videoUrl, "video") })) })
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
                body: JSON.stringify({ ...updateData, ...(updateData.video_url ? { video_url: optimizeCloudinaryUrl(updateData.video_url, "video") } : {}), ...(Array.isArray(updateData.videos_json) ? { videos_json: updateData.videos_json.map(v => ({ ...v, videoUrl: optimizeCloudinaryUrl(v.videoUrl || v.video_url, "video"), video_url: optimizeCloudinaryUrl(v.video_url || v.videoUrl, "video") })) } : {}) })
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
    async function fetchVideosFromSupabase(limit = 8, offset = 0) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            // Pagination limit & offset query untuk memuat video secara bertahap tanpa memory spike
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/videos?select=id,title,description,video_url,author,author_role,likes,views,status,category,hashtag,orientation,created_at&order=created_at.desc&limit=${limit}&offset=${offset}`;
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
                author: v.author || "@kreator.reels",
                authorRole: v.author_role || "mentor",
                status: v.status || "approved",
                category: v.category || "Umum",
                hashtag: v.hashtag || "#hhiacademy",
                orientation: v.orientation || "portrait",
                likes: v.likes || 0,
                views: v.views || 0,
                isLiked: false,
                comments: [], // Komentar dimuat on-demand saat dibuka agar payload hemat bandwidth
                createdAt: new Date(v.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
            }));
        } catch (e) {
            return null;
        }
    }

    async function fetchCommentsForVideo(videoId, limit = 30) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !videoId) return [];
        try {
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/comments?video_id=eq.${encodeURIComponent(videoId)}&order=created_at.desc&limit=${limit}`;
            const res = await fetch(endpoint, {
                method: "GET",
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return [];
            const data = await res.json();
            return data.map((c) => ({
                user: c.user_name || "Peserta",
                text: c.comment_text,
                time: new Date(c.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
            }));
        } catch (e) {
            return [];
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
                    video_url: optimizeCloudinaryUrl(videoData.videoUrl, "video"),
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

    // ================= PUSAT NOTIFIKASI TERPADU (MENTOR & PESERTA) =================
    const DEFAULT_NOTIFS_MENTOR = [
        {
            id: "notif_m_1",
            role: "mentor",
            type: "student",
            icon: "🎓",
            title: "Siswa Baru Terdaftar",
            message: "Hilal Hilmawan (Siswa) baru saja bergabung ke kelas bimbingan Advokasi Kebijakan Publik.",
            time: "5 menit lalu",
            timestamp: Date.now() - 5 * 60 * 1000,
            isRead: false
        },
        {
            id: "notif_m_2",
            role: "mentor",
            type: "task",
            icon: "📑",
            title: "Tugas Siap Dikoreksi",
            message: "Tugas Praktik Bab 1 dari Hilal Hilmawan siap dinilai pada modul Rapor OBE.",
            time: "45 menit lalu",
            timestamp: Date.now() - 45 * 60 * 1000,
            isRead: false
        },
        {
            id: "notif_m_3",
            role: "mentor",
            type: "comment",
            icon: "💬",
            title: "Komentar Baru pada Video",
            message: "Rifqy Yusuf mengomentari video 'Tips Animasi Like & Komentar': 'Penjelasannya sangat jelas mentor!'",
            time: "2 jam lalu",
            timestamp: Date.now() - 2 * 3600 * 1000,
            isRead: false
        },
        {
            id: "notif_m_4",
            role: "mentor",
            type: "system",
            icon: "📢",
            title: "Pengumuman Super Admin",
            message: "Periode kurasi materi & unggah kurikulum baru semester ini resmi dibuka.",
            time: "Kemarin",
            timestamp: Date.now() - 24 * 3600 * 1000,
            isRead: true
        }
    ];

    const DEFAULT_NOTIFS_PESERTA = [
        {
            id: "notif_p_1",
            role: "peserta",
            type: "course",
            icon: "🎓",
            title: "Materi Baru dari Mentor",
            message: "Mentor Ir. H. Badra baru saja menambahkan video: '01 Pengantar Konstitusi Dasar'.",
            time: "10 menit lalu",
            timestamp: Date.now() - 10 * 60 * 1000,
            isRead: false
        },
        {
            id: "notif_p_2",
            role: "peserta",
            type: "approval",
            icon: "🛡️",
            title: "Video Disetujui & Tayang",
            message: "Video kreasi Anda 'Praktik Advokasi Lingkungan' telah disetujui Super Admin & tayang publik!",
            time: "1 jam lalu",
            timestamp: Date.now() - 60 * 60 * 1000,
            isRead: false
        },
        {
            id: "notif_p_3",
            role: "peserta",
            type: "grade",
            icon: "📝",
            title: "Nilai Evaluasi Rilis",
            message: "Nilai Checkpoint Bab 1 telah dinilai oleh Mentor: 90/100 (A).",
            time: "3 jam lalu",
            timestamp: Date.now() - 3 * 3600 * 1000,
            isRead: false
        },
        {
            id: "notif_p_4",
            role: "peserta",
            type: "like",
            icon: "❤️",
            title: "Interaksi Video Baru",
            message: "15 pengguna baru menyukai video microlearning yang Anda unggah.",
            time: "Kemarin",
            timestamp: Date.now() - 24 * 3600 * 1000,
            isRead: true
        }
    ];

    async function getRoleNotifications(role) {
        const key = `hhi_notifs_${role}`;
        let localData = null;
        try {
            const raw = localStorage.getItem(key);
            if (raw) localData = JSON.parse(raw);
        } catch (e) {}

        if (window.IS_ZERO_STATE) {
            localData = Array.isArray(localData) ? localData.filter(n => !/^notif(?:_[mp])?_[1-7]$/.test(String(n.id || ""))) : [];
        } else if (!localData || !Array.isArray(localData) || localData.length === 0) {
            localData = role === "mentor" ? [...DEFAULT_NOTIFS_MENTOR] : [...DEFAULT_NOTIFS_PESERTA];
            try {
                localStorage.setItem(key, JSON.stringify(localData));
            } catch (e) {}
        }

        try {
            const sbNotifs = await fetchNotifsFromSupabase();
            if (sbNotifs && Array.isArray(sbNotifs) && sbNotifs.length > 0) {
                const existingIds = new Set(localData.map(n => n.id));
                sbNotifs.filter(n => !window.IS_ZERO_STATE || !/^notif(?:_[mp])?_[1-7]$/.test(String(n.id || ""))).forEach(n => {
                    if (!existingIds.has(n.id)) {
                        localData.unshift({
                            id: n.id,
                            role: role,
                            type: n.type || "system",
                            icon: n.type === "comment" ? "💬" : (n.type === "task" ? "📑" : "🔔"),
                            title: n.title || "Notifikasi Baru",
                            message: n.text || n.message,
                            time: n.time || "Baru saja",
                            timestamp: Date.now(),
                            isRead: false
                        });
                        existingIds.add(n.id);
                    }
                });
                localStorage.setItem(key, JSON.stringify(localData));
            }
        } catch (e) {}

        return localData;
    }

    function markRoleNotificationsAsRead(role) {
        const key = `hhi_notifs_${role}`;
        try {
            const raw = localStorage.getItem(key);
            if (raw) {
                const list = JSON.parse(raw);
                list.forEach(n => n.isRead = true);
                localStorage.setItem(key, JSON.stringify(list));
                window.dispatchEvent(new CustomEvent("hhi_notif_changed", { detail: { role, unreadCount: 0 } }));
                return list;
            }
        } catch (e) {}
        return [];
    }

    function addRoleNotification(role, notifItem) {
        const key = `hhi_notifs_${role}`;
        let list = [];
        try {
            const raw = localStorage.getItem(key);
            if (raw) list = JSON.parse(raw);
        } catch (e) {}

        const newItem = {
            id: notifItem.id || "notif_" + Date.now(),
            role: role,
            type: notifItem.type || "system",
            icon: notifItem.icon || (notifItem.type === "comment" ? "💬" : (notifItem.type === "like" ? "❤️" : "🔔")),
            title: notifItem.title || "Notifikasi Baru",
            message: notifItem.message || notifItem.text || "",
            time: "Baru saja",
            timestamp: Date.now(),
            isRead: false
        };

        list.unshift(newItem);
        try {
            localStorage.setItem(key, JSON.stringify(list));
        } catch (e) {}

        const unreadCount = list.filter(n => !n.isRead).length;
        window.dispatchEvent(new CustomEvent("hhi_notif_changed", { detail: { role, unreadCount, newItem } }));
        return newItem;
    }

    // ================= 4B. PERSISTENSI INTERAKSI: LIKES, SAVES & FOLLOWS (SUPABASE) =================
    async function fetchUserInteractions(userId) {
        const result = {
            likedReelIds: new Set(),
            savedReelIds: new Set(),
            followedHandles: new Set()
        };
        if (!userId) return result;

        const cfg = getConfig();
        if (!isSupabaseReady()) return result;

        try {
            const headers = getSupabaseHeaders();
            const [likesRes, savesRes, followsRes] = await Promise.all([
                fetch(`${cfg.supabaseUrl}/rest/v1/reel_likes?user_id=eq.${encodeURIComponent(userId)}&select=reel_id`, { headers }),
                fetch(`${cfg.supabaseUrl}/rest/v1/reel_saves?user_id=eq.${encodeURIComponent(userId)}&select=reel_id`, { headers }),
                fetch(`${cfg.supabaseUrl}/rest/v1/mentor_follows?user_id=eq.${encodeURIComponent(userId)}&select=mentor_handle`, { headers })
            ]);

            if (likesRes.ok) {
                const data = await likesRes.json();
                data.forEach(r => result.likedReelIds.add(r.reel_id));
            }
            if (savesRes.ok) {
                const data = await savesRes.json();
                data.forEach(r => result.savedReelIds.add(r.reel_id));
            }
            if (followsRes.ok) {
                const data = await followsRes.json();
                data.forEach(r => result.followedHandles.add(r.mentor_handle));
            }
        } catch (e) {
            console.warn("[CloudService] Gagal fetch user interactions:", e);
        }
        return result;
    }

    async function fetchUserFollows(userId) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !userId) return [];
        try { const res = await fetch(`${cfg.supabaseUrl}/rest/v1/user_follows?follower_id=eq.${encodeURIComponent(userId)}&select=followed_id`, { headers: getSupabaseHeaders() }); return res.ok ? (await res.json()).map(r => r.followed_id) : []; } catch (_) { return []; }
    }

    async function toggleUserFollow(followerId, followedId, isFollowing) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !followerId || !followedId || followerId === followedId) return false;
        try {
            const query = `follower_id=eq.${encodeURIComponent(followerId)}&followed_id=eq.${encodeURIComponent(followedId)}`;
            const res = isFollowing ? await fetch(`${cfg.supabaseUrl}/rest/v1/user_follows`, { method: "POST", headers: getSupabaseHeaders(), body: JSON.stringify({ follower_id: followerId, followed_id: followedId }) }) : await fetch(`${cfg.supabaseUrl}/rest/v1/user_follows?${query}`, { method: "DELETE", headers: getSupabaseHeaders() });
            return res.ok;
        } catch (_) { return false; }
    }

    async function toggleReelLike(reelId, userId, isLiked) {
        if (!reelId || !userId) return false;
        const cfg = getConfig();
        if (!isSupabaseReady()) return true;

        try {
            const headers = getSupabaseHeaders();
            if (isLiked) {
                await fetch(`${cfg.supabaseUrl}/rest/v1/reel_likes`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ user_id: userId, reel_id: reelId })
                });
            } else {
                await fetch(`${cfg.supabaseUrl}/rest/v1/reel_likes?user_id=eq.${encodeURIComponent(userId)}&reel_id=eq.${encodeURIComponent(reelId)}`, {
                    method: "DELETE",
                    headers
                });
            }
            return true;
        } catch (e) {
            console.warn("[CloudService] toggleReelLike error:", e);
            return false;
        }
    }

    async function toggleReelSave(reelId, userId, isSaved) {
        if (!reelId || !userId) return false;
        const cfg = getConfig();
        if (!isSupabaseReady()) return true;

        try {
            const headers = getSupabaseHeaders();
            if (isSaved) {
                await fetch(`${cfg.supabaseUrl}/rest/v1/reel_saves`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ user_id: userId, reel_id: reelId })
                });
            } else {
                await fetch(`${cfg.supabaseUrl}/rest/v1/reel_saves?user_id=eq.${encodeURIComponent(userId)}&reel_id=eq.${encodeURIComponent(reelId)}`, {
                    method: "DELETE",
                    headers
                });
            }
            return true;
        } catch (e) {
            console.warn("[CloudService] toggleReelSave error:", e);
            return false;
        }
    }

    async function toggleMentorFollow(mentorHandle, userId, isFollowing) {
        if (!mentorHandle || !userId) return false;
        const cfg = getConfig();
        if (!isSupabaseReady()) return true;

        try {
            const headers = getSupabaseHeaders();
            if (isFollowing) {
                await fetch(`${cfg.supabaseUrl}/rest/v1/mentor_follows`, {
                    method: "POST",
                    headers,
                    body: JSON.stringify({ user_id: userId, mentor_handle: mentorHandle })
                });
            } else {
                await fetch(`${cfg.supabaseUrl}/rest/v1/mentor_follows?user_id=eq.${encodeURIComponent(userId)}&mentor_handle=eq.${encodeURIComponent(mentorHandle)}`, {
                    method: "DELETE",
                    headers
                });
            }
            return true;
        } catch (e) {
            console.warn("[CloudService] toggleMentorFollow error:", e);
            return false;
        }
    }

    // ================= REALTIME NOTIFICATION & LIVE INTERACTION LISTENER =================
    function initRealtimeNotificationListener(onNotifCallback) {
        const sb = getSupabaseClient();
        if (!sb) {
            console.log("[CloudService] Menunggu inisialisasi Supabase client untuk WebSocket Realtime...");
            return null;
        }

        try {
            const channelName = `realtime_hhi_${Math.random().toString(36).substring(2, 7)}`;
            const channel = sb.channel(channelName)
                .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications" }, (payload) => {
                    const notif = payload.new;
                    if (typeof onNotifCallback === "function") {
                        onNotifCallback({
                            type: notif.type || "info",
                            title: notif.title || "Notifikasi Baru",
                            message: notif.text || notif.message || "Aktivitas baru tercatat di platform.",
                            timestamp: new Date()
                        });
                    }
                    window.dispatchEvent(new CustomEvent("hhi_realtime_notif", { detail: notif }));
                })
                .on("postgres_changes", { event: "INSERT", schema: "public", table: "reel_likes" }, (payload) => {
                    window.dispatchEvent(new CustomEvent("hhi_realtime_like", { detail: payload.new }));
                })
                .on("postgres_changes", { event: "INSERT", schema: "public", table: "comments" }, (payload) => {
                    window.dispatchEvent(new CustomEvent("hhi_realtime_comment", { detail: payload.new }));
                })
                .subscribe();

            return channel;
        } catch (err) {
            console.warn("[CloudService] Realtime subscription error:", err);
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

    async function logoutUser() {
        // Hapus sesi lokal sebelum meminta Supabase signOut agar navigasi login tidak
        // mengulang sesi lama jika permintaan jaringan lambat atau gagal.
        localStorage.removeItem(AUTH_SESSION_KEY);
        try {
            const sb = getSupabaseClient();
            if (sb && sb.auth && typeof sb.auth.signOut === "function") {
                Promise.resolve(sb.auth.signOut()).catch((e) => {
                    console.warn("[CloudService] Supabase signOut error:", e);
                });
            }
        } catch (e) {
            console.warn("[CloudService] Supabase signOut error:", e);
        }
    }

    async function verifyCurrentSession() {
        const user = getCurrentUser();
        if (!user) return false;

        // Jika user login via Supabase Auth resmi, verifikasi integritas session token
        if (user.auth_source === "supabase_auth" || user.auth_token) {
            const sb = getSupabaseClient();
            if (sb && sb.auth && typeof sb.auth.getSession === "function") {
                try {
                    const { data, error } = await sb.auth.getSession();
                    if (error || !data || !data.session) {
                        console.warn("[CloudService] Token sesi Supabase Auth telah kadaluwarsa.");
                        return false;
                    }
                    if (data.session.user.id !== user.id) {
                        console.warn("[CloudService] ID Sesi tidak cocok dengan pengguna aktif (potensi spoofing).");
                        return false;
                    }
                    return true;
                } catch (e) {
                    return false;
                }
            }
        }
        // Fallback untuk sesi demo lokal
        return true;
    }

    async function fetchUsersFromSupabase(options = {}) {
        const useLocalFallback = options.localFallback !== false;
        const cfg = getConfig();
        if (isSupabaseReady()) {
            try {
                const res = await fetch(`${cfg.supabaseUrl}/rest/v1/users?select=id,full_name,username,email,phone,role,angkatan,avatar,bio,status,portfolio_url,created_at&order=created_at.asc`, {
                    headers: getSupabaseHeaders()
                });
                if (res.ok) {
                    return await res.json();
                }
                console.warn("[CloudService] Gagal mengambil pengguna Supabase:", res.status, await res.text());
            } catch (e) {
                console.warn("[CloudService] Gagal mengambil pengguna Supabase:", e);
            }
        }
        return useLocalFallback ? getLocalUsers() : null;
    }

    async function loginUser(usernameOrEmail, password) {
        const cleanInput = (usernameOrEmail || "").trim().toLowerCase();
        const cleanPass = (password || "").trim();

        // Pemetaan email resmi akun demo bila user memasukkan username
        let targetEmail = cleanInput;
        if (!cleanInput.includes("@")) {
            if (cleanInput === "admin") targetEmail = "admin@hilal.institute";
            else if (cleanInput === "mentor") targetEmail = "mentor@hilal.institute";
            else if (cleanInput === "peserta") targetEmail = "peserta@hilal.institute";
            else {
                // Cari email berdasarkan username di Supabase users
                try {
                    const cfg = getConfig();
                    const checkRes = await fetch(`${cfg.supabaseUrl}/rest/v1/users?username=ilike.${encodeURIComponent(cleanInput)}&select=email`, {
                        headers: getSupabaseHeaders()
                    });
                    if (checkRes.ok) {
                        const checkData = await checkRes.json();
                        if (checkData && checkData.length > 0 && checkData[0].email) {
                            targetEmail = checkData[0].email;
                        }
                    }
                } catch (e) {}
            }
        }

        // 1. Coba Autentikasi Menggunakan Supabase Auth Resmi (Encrypted Session & JWT)
        const sb = getSupabaseClient();
        if (sb && sb.auth && typeof sb.auth.signInWithPassword === "function") {
            try {
                const { data: authData, error: authErr } = await sb.auth.signInWithPassword({
                    email: targetEmail,
                    password: cleanPass
                });

                if (!authErr && authData && authData.user) {
                    // Ambil detail profil pengguna dari public.users
                    let profile = null;
                    try {
                        const { data: pData } = await sb.from("users").select("*").eq("id", authData.user.id).maybeSingle();
                        profile = pData;
                    } catch (pErr) {}

                    const meta = authData.user.user_metadata || {};
                    const role = (profile?.role || meta.role || "peserta").toLowerCase();
                    const status = profile?.status || meta.status || "Aktif";

                    const sessionUser = {
                        id: authData.user.id,
                        full_name: profile?.full_name || meta.full_name || targetEmail.split("@")[0],
                        username: profile?.username || meta.username || targetEmail.split("@")[0],
                        email: authData.user.email,
                        role: role,
                        status: status,
                        avatar: profile?.avatar || meta.avatar || (role === "admin" ? "👑" : role === "mentor" ? "👨‍🏫" : "👨‍🎓"),
                        angkatan: profile?.angkatan || meta.angkatan || "2026",
                        auth_token: authData.session?.access_token || null,
                        auth_source: "supabase_auth"
                    };

                    setCurrentUser(sessionUser);
                    return { success: true, user: sessionUser, source: "supabase_auth" };
                } else if (authErr) {
                    console.log("[CloudService] Supabase Auth signIn info:", authErr.message);
                }
            } catch (authException) {
                console.warn("[CloudService] Supabase Auth exception:", authException);
            }
        }

        // 2. Coba Autentikasi Menggunakan Database Cloud Supabase (public.users)
        if (isSupabaseReady()) {
            try {
                const cfg = getConfig();
                const q = `or=(username.ilike.${encodeURIComponent(cleanInput)},email.ilike.${encodeURIComponent(cleanInput)},email.ilike.${encodeURIComponent(targetEmail)})`;
                const dbRes = await fetch(`${cfg.supabaseUrl}/rest/v1/users?${q}&select=*`, {
                    headers: getSupabaseHeaders()
                });
                if (dbRes.ok) {
                    const dbUsers = await dbRes.json();
                    if (dbUsers && Array.isArray(dbUsers) && dbUsers.length > 0) {
                        const hashedPass = await hashPasswordSHA256(cleanPass);
                        const matched = dbUsers.find((u) =>
                            (u.password_hash === cleanPass || u.password === cleanPass || (u.password_hash && u.password_hash === hashedPass))
                        );
                        if (matched) {
                            const role = (matched.role || "peserta").toLowerCase();
                            const sessionUser = {
                                id: matched.id,
                                full_name: matched.full_name || matched.nama || matched.username,
                                username: matched.username,
                                email: matched.email,
                                role: role,
                                status: matched.status || "Aktif",
                                avatar: matched.avatar || (role === "admin" ? "👑" : role === "mentor" ? "👨‍🏫" : "👨‍🎓"),
                                angkatan: matched.angkatan || "2026",
                                auth_source: "supabase_db"
                            };
                            setCurrentUser(sessionUser);
                            return { success: true, user: sessionUser, source: "supabase_db" };
                        }
                    }
                }
            } catch (dbErr) {
                console.warn("[CloudService] Supabase users table query error:", dbErr);
            }
        }

        // 3. Fallback Autentikasi Pengguna Demo Lokal (Offline Resilience)
        const localUsers = getLocalUsers();
        const found = localUsers.find((u) =>
            (u.username.toLowerCase() === cleanInput || u.email.toLowerCase() === cleanInput || (u.email && u.email.toLowerCase() === targetEmail)) &&
            (u.password_hash === cleanPass || u.password === cleanPass)
        );

        if (found) {
            const demoUser = {
                id: found.id,
                full_name: found.full_name || found.nama || found.username,
                username: found.username,
                email: found.email,
                role: (found.role || "peserta").toLowerCase(),
                status: found.status || "Aktif",
                avatar: found.avatar || (found.role === "admin" ? "👑" : found.role === "mentor" ? "👨‍🏫" : "👨‍🎓"),
                angkatan: found.angkatan || "2026",
                auth_source: "local_demo"
            };
            setCurrentUser(demoUser);
            return { success: true, user: demoUser, source: "local_demo" };
        }

        return { success: false, message: "Email/Username atau Kata Sandi salah." };
    }

    // Helper Hashing Password SHA-256 (Kriptografis Standar Web Crypto)
    async function hashPasswordSHA256(password) {
        if (!password) return "sha256_empty";
        try {
            if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
                const encoder = new TextEncoder();
                const data = encoder.encode(password);
                const hashBuffer = await crypto.subtle.digest("SHA-256", data);
                const hashArray = Array.from(new Uint8Array(hashBuffer));
                return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
            }
        } catch (e) {
            console.warn("[CloudService] WebCrypto SHA-256 fallback:", e);
        }
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        for (let i = 0; i < password.length; i++) {
            const ch = password.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
        h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
        h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
        return "sha256_" + hex.padStart(16, "0");
    }

    async function registerUser(userData) {
        const cleanUsername = (userData.username || "").trim().toLowerCase();
        const cleanEmail = (userData.email || "").trim().toLowerCase();
        const cleanPass = (userData.password || "123456").trim();
        const roleClean = (userData.role || "peserta").toLowerCase();
        const statusInitial = roleClean === "mentor" ? "Pending" : "Aktif";
        const passwordHash = await hashPasswordSHA256(cleanPass);

        const now = new Date();
        const chronologicalId = `usr_${now.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)}_${Math.random().toString(36).slice(2, 6).padEnd(4, "0").toUpperCase()}`;
        const newUser = {
            id: chronologicalId,
            full_name: userData.full_name || "Pengguna Baru",
            username: cleanUsername,
            email: cleanEmail,
            password: cleanPass,
            password_hash: passwordHash,
            phone: userData.phone || "",
            role: roleClean,
            angkatan: userData.angkatan || "2026",
            avatar: userData.avatar || (roleClean === "mentor" ? "👨‍🏫" : "👨‍🎓"),
            bio: userData.bio || `Pengguna HHI Academy Angkatan ${userData.angkatan || '2026'}`,
            status: statusInitial,
            portfolio_url: userData.portfolio_url || "",
            created_at: now.toISOString(),
            updated_at: now.toISOString()
        };

        // 1. Registrasi Akun ke Supabase Auth Resmi (Password terenkripsi kriptografis)
        const sb = getSupabaseClient();
        if (sb && sb.auth && typeof sb.auth.signUp === "function") {
            try {
                const { data: regAuth, error: regErr } = await sb.auth.signUp({
                    email: cleanEmail,
                    password: cleanPass,
                    options: {
                        data: {
                            full_name: newUser.full_name,
                            username: cleanUsername,
                            role: roleClean,
                            status: statusInitial,
                            angkatan: newUser.angkatan,
                            avatar: newUser.avatar,
                            portfolio_url: newUser.portfolio_url
                        }
                    }
                });

                if (regErr) {
                    let errMsg = regErr.message || "Supabase menolak pendaftaran.";
                    if (errMsg.toLowerCase().includes("after 15 seconds") || errMsg.toLowerCase().includes("rate limit") || errMsg.toLowerCase().includes("over_email_send_rate_limit") || errMsg.toLowerCase().includes("too many requests")) {
                        errMsg = "Terlalu banyak percobaan, silakan tunggu 15 detik lalu coba lagi.";
                    }
                    return { success: false, message: errMsg };
                }
                if (!regAuth || !regAuth.user) {
                    return { success: false, message: "Supabase tidak mengembalikan data akun baru." };
                }
                if (regAuth.user.identities && regAuth.user.identities.length === 0) {
                    return { success: false, message: "Email tersebut sudah terdaftar." };
                }
                if (regAuth && regAuth.user) {
                    // Simpan profil ke public.users (password_hash selalu terisi, jangan pernah null)
                    const { error: profileError } = await sb.from("users").upsert({
                            id: newUser.id,
                            full_name: newUser.full_name,
                            username: cleanUsername,
                            email: cleanEmail,
                            password_hash: passwordHash,
                            phone: newUser.phone,
                            role: roleClean,
                            angkatan: newUser.angkatan,
                            avatar: newUser.avatar,
                            bio: newUser.bio,
                            status: statusInitial,
                            portfolio_url: optimizeCloudinaryUrl(newUser.portfolio_url, "image"),
                            created_at: newUser.created_at,
                            updated_at: newUser.updated_at
                        });
                    if (profileError) {
                        console.warn("[CloudService] Upsert profile error:", profileError);
                        return { success: false, message: profileError.message || "Profil gagal disimpan ke Supabase." };
                    }
                } else {
                    return { success: false, message: "Pendaftaran Supabase gagal." };
                }
            } catch (authRegErr) {
                console.warn("[CloudService] Supabase signUp exception:", authRegErr);
                let catchMsg = authRegErr.message || "Koneksi pendaftaran Supabase gagal.";
                if (catchMsg.toLowerCase().includes("after 15 seconds") || catchMsg.toLowerCase().includes("rate limit") || catchMsg.toLowerCase().includes("over_email_send_rate_limit") || catchMsg.toLowerCase().includes("too many requests")) {
                    catchMsg = "Terlalu banyak percobaan, silakan tunggu 15 detik lalu coba lagi.";
                }
                return { success: false, message: catchMsg };
            }
        } else {
            return { success: false, message: "Layanan Supabase tidak tersedia. Periksa koneksi dan konfigurasi." };
        }

        // 2. Simpan ke Local State agar tetap sinkron offline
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
        if (!isSupabaseReady()) return false;
        try {
            const headers = getSupabaseHeaders();
            const sb = getSupabaseClient();
            if (sb && sb.auth && typeof sb.auth.getSession === "function") {
                const { data } = await sb.auth.getSession();
                if (data && data.session && data.session.access_token) {
                    headers.Authorization = `Bearer ${data.session.access_token}`;
                }
            }
            const res = await fetch(`${cfg.supabaseUrl}/rest/v1/users?id=eq.${encodeURIComponent(id)}`, {
                method: "PATCH",
                headers,
                body: JSON.stringify(updateData)
            });
            if (!res.ok) {
                console.warn("[CloudService] Gagal memperbarui pengguna Supabase:", res.status, await res.text());
                return false;
            }
            const updatedRows = await res.json();
            if (Array.isArray(updatedRows) && updatedRows.length === 0) return false;
        } catch (e) {
            console.warn("[CloudService] Gagal memperbarui pengguna Supabase:", e);
            return false;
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
        optimizeCloudinaryUrl,
        // Kurikulum & Kelas
        fetchClassesFromSupabase,
        saveClassToSupabase,
        updateClassInSupabase,
        deleteClassFromSupabase,
        fetchModulesFromSupabase,
        syncClassModulesToSupabase,
        fetchClassDiscussions,
        saveClassDiscussion,
        fetchChapterAssessments,
        fetchStudentEnrollments,
        saveChapterAssessment,
        deleteChapterAssessment,
        saveModuleToSupabase,
        updateModuleInSupabase,
        deleteModuleFromSupabase,
        // Reels & Komentar
        fetchVideosFromSupabase,
        fetchCommentsForVideo,
        saveVideoToSupabase,
        updateVideoInSupabase,
        deleteVideoFromSupabase,
        updateLikesInSupabase,
        addCommentToSupabase,
        fetchNotifsFromSupabase,
        initRealtimeNotificationListener,
        getRoleNotifications,
        markRoleNotificationsAsRead,
        addRoleNotification,
        // Persistensi Interaksi (Like, Save, Follow)
        fetchUserInteractions,
        fetchUserFollows,
        toggleUserFollow,
        toggleReelLike,
        toggleReelSave,
        toggleMentorFollow,
        escapeHTML,
        // Pengguna & Role
        getCurrentUser,
        setCurrentUser,
        logoutUser,
        loginUser,
        registerUser,
        verifyCurrentSession,
        fetchUsersFromSupabase,
        updateUserInSupabase,
        isZeroState: () => Boolean(window.IS_ZERO_STATE),
        getAppTarget: () => window.APP_TARGET || "CLIENT"
    };
})();

if (typeof window !== "undefined") {
    window.CloudService = CloudService;
}
