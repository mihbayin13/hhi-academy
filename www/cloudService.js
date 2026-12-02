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

    // ================= 3. HELPER SCHEMA-SAFE SUPABASE & OPERASI KELAS/KURIKULUM =================
    const _missingColumnsByTable = {};

    function stripCachedMissingColumns(table, obj) {
        if (!obj || typeof obj !== "object") return obj;
        const missing = _missingColumnsByTable[table];
        if (!missing || missing.size === 0) return { ...obj };
        const copy = { ...obj };
        missing.forEach(col => { delete copy[col]; });
        return copy;
    }

    async function supabaseWrite(table, method, pathSuffix = "", payload = null, extraHeaders = {}) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return { ok: false, status: 0, data: null, error: "Supabase belum terkonfigurasi" };

        let bodyObj = payload ? stripCachedMissingColumns(table, payload) : null;
        for (let attempt = 0; attempt < 6; attempt++) {
            try {
                const url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/${table}${pathSuffix}`;
                const headers = { ...getSupabaseHeaders(), ...extraHeaders };
                const res = await fetch(url, {
                    method,
                    headers,
                    body: bodyObj !== null ? JSON.stringify(bodyObj) : undefined
                });
                if (res.ok) {
                    const text = await res.text();
                    let parsed = null;
                    try { parsed = text ? JSON.parse(text) : null; } catch (_) {}
                    return { ok: true, status: res.status, data: parsed, error: null };
                }
                const errText = await res.text();
                let errJson = null;
                try { errJson = JSON.parse(errText); } catch (_) {}
                const msg = (errJson && errJson.message) || errText || res.statusText;
                // Auto-strip kolom yang belum tersedia pada schema cache (PGRST204)
                const colMatch = res.status === 400 && msg && msg.match(/Could not find the '([^']+)' column/);
                if (colMatch && bodyObj && Object.prototype.hasOwnProperty.call(bodyObj, colMatch[1])) {
                    const missingCol = colMatch[1];
                    if (!_missingColumnsByTable[table]) _missingColumnsByTable[table] = new Set();
                    _missingColumnsByTable[table].add(missingCol);
                    delete bodyObj[missingCol];
                    continue;
                }
                console.warn(`[CloudService] ${method} ${table} gagal (${res.status}):`, msg);
                return { ok: false, status: res.status, data: null, error: msg };
            } catch (e) {
                console.warn(`[CloudService] ${method} ${table} exception:`, e);
                return { ok: false, status: 0, data: null, error: e.message || "Network error" };
            }
        }
        return { ok: false, status: 400, data: null, error: "Schema mismatch" };
    }

    async function fetchClassesFromSupabase() {
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/classes?select=*&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function saveClassToSupabase(classData) {
        if (!isSupabaseReady() || !classData) return false;
        const payload = {
            id: String(classData.id || `cls_${Date.now()}`),
            name: classData.name || "Kelas Tanpa Nama",
            description: classData.description || classData.desc || "",
            code: classData.code || `KLS-${Date.now().toString(36).toUpperCase()}`,
            category: classData.category || (Array.isArray(classData.categories) ? classData.categories[0] : "") || "Umum",
            thumbnail: classData.thumbnail ? optimizeCloudinaryUrl(classData.thumbnail, "image") : "",
            instructor_name: classData.mentor || classData.instructor_name || "Mentor",
            created_at: classData.created_at || new Date().toISOString()
        };
        const res = await supabaseWrite("classes", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateClassInSupabase(id, updateData) {
        if (!isSupabaseReady() || !id) return false;
        const payload = {
            ...updateData,
            ...(updateData.desc !== undefined && updateData.description === undefined ? { description: updateData.desc } : {}),
            ...(updateData.thumbnail ? { thumbnail: optimizeCloudinaryUrl(updateData.thumbnail, "image") } : {})
        };
        delete payload.desc;
        delete payload.chapters;
        delete payload.materi;
        delete payload.students;
        delete payload.categories;
        const res = await supabaseWrite("classes", "PATCH", `?id=eq.${encodeURIComponent(id)}`, payload);
        return res.ok;
    }

    async function deleteClassFromSupabase(id) {
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("classes", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return res.ok;
    }

    async function fetchModulesFromSupabase(classId = null) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            let url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/curriculum_modules?select=*&order=sort_order.asc`;
            if (classId) url += `&class_id=eq.${encodeURIComponent(classId)}`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function syncClassModulesToSupabase(classData) {
        if (!isSupabaseReady() || !classData || !classData.id) return false;
        // 1. Pastikan parent class terdaftar di public.classes agar FK curriculum_modules tidak gagal
        const existingClasses = await fetchClassesFromSupabase();
        const classExists = Array.isArray(existingClasses) && existingClasses.some(c => String(c.id) === String(classData.id));
        if (!classExists) {
            const clsSaved = await saveClassToSupabase(classData);
            if (!clsSaved) return false;
        }

        const chapters = Array.isArray(classData.chapters) ? classData.chapters : [];
        const existing = (await fetchModulesFromSupabase(classData.id)) || [];
        const keepIds = new Set();
        let ok = true;

        for (let i = 0; i < chapters.length; i++) {
            const chapter = chapters[i];
            if (!chapter.id || chapter.id === "bab_1") {
                chapter.id = `bab_${classData.id}_${Date.now()}_${i}`;
            }
            keepIds.add(String(chapter.id));

            const parts = Array.isArray(chapter.parts) ? chapter.parts : [];
            const normalizedParts = parts.map(p => ({
                ...p,
                ...(p.videoUrl || p.video_url ? {
                    videoUrl: optimizeCloudinaryUrl(p.videoUrl || p.video_url, "video"),
                    video_url: optimizeCloudinaryUrl(p.video_url || p.videoUrl, "video")
                } : {})
            }));
            const firstVideo = normalizedParts.find(p => p.videoUrl || p.video_url);
            const linkedPart = normalizedParts.find(p => p.linkedQuizId);

            const payload = {
                id: String(chapter.id),
                class_id: String(classData.id),
                title: chapter.title || `Bab ${i + 1}`,
                part: chapter.part || "Part 1",
                description: chapter.desc || chapter.description || "",
                video_url: firstVideo ? (firstVideo.videoUrl || firstVideo.video_url || "") : "",
                video_title: (firstVideo && firstVideo.title) || chapter.title || `Bab ${i + 1}`,
                videos_json: normalizedParts,
                linked_quiz_id: chapter.linkedQuizId || (linkedPart && linkedPart.linkedQuizId) || null,
                sort_order: i + 1
            };
            const saved = existing.some(row => String(row.id) === String(chapter.id))
                ? await updateModuleInSupabase(chapter.id, payload)
                : await saveModuleToSupabase(payload);
            if (!saved) ok = false;
        }

        for (const row of existing) {
            if (!keepIds.has(String(row.id))) {
                await deleteModuleFromSupabase(row.id);
            }
        }
        return ok;
    }

    async function fetchAllEnrollmentsFromSupabase(classId = null) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return [];
        try {
            let url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/student_enrollments?select=*&order=enrolled_at.desc`;
            if (classId) url += `&class_id=eq.${encodeURIComponent(classId)}`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            return res.ok ? await res.json() : [];
        } catch (_) {
            return [];
        }
    }

    async function enrollStudentInSupabase(classId, student) {
        if (!isSupabaseReady() || !classId || !student?.name) return false;
        const payload = {
            class_id: String(classId),
            student_name: String(student.name),
            student_email: String(student.email || ""),
            video_score: Number(student.videoPresensiScore || student.video_score || 0),
            quiz_score: Number(student.quizScore || student.quiz_score || 0),
            checkpoint_score: Number(student.checkpointScore || student.checkpoint_score || 0),
            tugas_score: Number(student.tugasScore || student.tugas_score || 0),
            final_score: Number(student.avgScore || student.final_score || 0),
            progress_percent: parseInt(String(student.progress_percent ?? student.progress ?? 0).replace(/[^\d]/g, ""), 10) || 0,
            status: student.status || "Aktif",
            mentoring_status: student.mentoringStatus || student.mentoring_status || "",
            mentoring_notes: student.mentoringNotes || student.mentoring_notes || ""
        };
        const res = await supabaseWrite("student_enrollments", "POST", "?on_conflict=class_id,student_name", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateEnrollmentInSupabase(classId, studentName, patch) {
        if (!isSupabaseReady() || !classId || !studentName) return false;
        const res = await supabaseWrite(
            "student_enrollments",
            "PATCH",
            `?class_id=eq.${encodeURIComponent(classId)}&student_name=eq.${encodeURIComponent(studentName)}`,
            patch
        );
        return res.ok;
    }

    async function fetchStudentSubmissions(classId = null, studentName = null) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return [];
        try {
            let url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/student_submissions?select=*&order=created_at.desc`;
            if (classId) url += `&class_id=eq.${encodeURIComponent(classId)}`;
            if (studentName) url += `&student_name=eq.${encodeURIComponent(studentName)}`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            return res.ok ? await res.json() : [];
        } catch (_) {
            return [];
        }
    }

    async function saveStudentSubmission(sub) {
        if (!isSupabaseReady() || !sub?.class_id || !sub?.student_name || !sub?.item_id) return false;
        const payload = {
            class_id: String(sub.class_id),
            student_name: String(sub.student_name),
            item_id: String(sub.item_id),
            item_type: String(sub.item_type || "checkpoint"),
            item_title: String(sub.item_title || ""),
            score: sub.score === null || sub.score === undefined ? 0 : Number(sub.score),
            submission_data: sub.submission_data || {},
            mentor_feedback: sub.mentor_feedback || ""
        };
        const res = await supabaseWrite("student_submissions", "POST", "", payload);
        return res.ok;
    }

    async function fetchComprehensionsFromSupabase() {
        const cfg = getConfig();
        if (!isSupabaseReady()) return [];
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/comprehensions?select=*&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return [];
            const rows = await res.json();
            return rows.map(r => {
                const cj = r.content_json || {};
                return {
                    id: r.id,
                    type: r.type,
                    typeLabel: r.type_label || r.type,
                    title: r.title,
                    desc: r.description || "",
                    question: cj.question || (cj.questions && cj.questions[0] && cj.questions[0].text) || r.description || "",
                    options: cj.options || (cj.questions && cj.questions[0] && cj.questions[0].options) || undefined,
                    correctIndex: cj.correctIndex ?? (cj.questions && cj.questions[0] && cj.questions[0].correctIndex) ?? 0,
                    questions: cj.questions || undefined,
                    cards: cj.cards || undefined,
                    flashcardBack: cj.flashcardBack || (cj.cards && cj.cards[0] && cj.cards[0].back) || "",
                    rubrik: cj.rubrik || "",
                    deadline: cj.deadline || "",
                    format: cj.format || "",
                    linkedBab: cj.linkedBab || "",
                    submissions: cj.submissions || [],
                    created_at: r.created_at
                };
            });
        } catch (_) {
            return [];
        }
    }

    async function saveComprehensionToSupabase(item) {
        if (!isSupabaseReady() || !item?.id) return false;
        const contentJson = {
            question: item.question || item.desc || "",
            options: item.options || undefined,
            correctIndex: item.correctIndex ?? 0,
            questions: item.questions || undefined,
            cards: item.cards || undefined,
            flashcardBack: item.flashcardBack || undefined,
            rubrik: item.rubrik || undefined,
            deadline: item.deadline || undefined,
            format: item.format || undefined,
            linkedBab: item.linkedBab || undefined,
            submissions: item.submissions || []
        };
        const payload = {
            id: String(item.id),
            type: String(item.type || "Checkpoint"),
            type_label: String(item.typeLabel || item.type || "Checkpoint"),
            title: String(item.title || "Evaluasi"),
            description: String(item.desc || item.description || ""),
            content_json: contentJson
        };
        const res = await supabaseWrite("comprehensions", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function deleteComprehensionFromSupabase(id) {
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("comprehensions", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return res.ok;
    }

    async function fetchClassesWithModulesFromSupabase() {
        const [rawClasses, rawModules, rawEnrollments, rawComprehensions, rawSubmissions] = await Promise.all([
            fetchClassesFromSupabase(),
            fetchModulesFromSupabase(),
            fetchAllEnrollmentsFromSupabase(),
            fetchComprehensionsFromSupabase(),
            fetchStudentSubmissions()
        ]);
        const classesList = Array.isArray(rawClasses) ? rawClasses : [];
        const modulesList = Array.isArray(rawModules) ? rawModules : [];
        const enrollList = Array.isArray(rawEnrollments) ? rawEnrollments : [];
        const compList = Array.isArray(rawComprehensions) ? rawComprehensions : [];
        const subsList = Array.isArray(rawSubmissions) ? rawSubmissions : [];
        const compMap = new Map(compList.map(c => [String(c.id), c]));

        const assembled = classesList.map(c => {
            const clsModules = modulesList
                .filter(m => String(m.class_id) === String(c.id))
                .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

            const chapters = clsModules.map((m, idx) => {
                let parts = Array.isArray(m.videos_json) ? m.videos_json : [];
                if (parts.length === 0 && m.video_url) {
                    parts = [{
                        id: `${m.id}_v1`,
                        type: "video",
                        title: m.video_title || m.title || `Bab ${idx + 1}`,
                        videoUrl: m.video_url,
                        duration: "1:15",
                        part: m.part || "Part 1",
                        linkedQuizId: m.linked_quiz_id || "",
                        linkedQuizTitle: (m.linked_quiz_id && compMap.get(String(m.linked_quiz_id))?.title) || ""
                    }];
                }
                const linkedPart = parts.find(p => p.linkedQuizId);
                const resolvedQuizId = m.linked_quiz_id || (linkedPart && linkedPart.linkedQuizId) || "";
                const resolvedQuizTitle = (resolvedQuizId && compMap.get(String(resolvedQuizId))?.title) || (linkedPart && linkedPart.linkedQuizTitle) || "";

                return {
                    id: m.id,
                    title: m.title || `Bab ${idx + 1}`,
                    desc: m.description || "",
                    part: m.part || "Part 1",
                    linkedQuizId: resolvedQuizId,
                    linkedQuizTitle: resolvedQuizTitle,
                    parts: parts.map((p, pIdx) => ({
                        id: p.id || `${m.id}_p${pIdx + 1}`,
                        type: p.type || (p.videoUrl || p.video_url ? "video" : "checkpoint"),
                        title: p.title || `${m.title} (Part ${pIdx + 1})`,
                        desc: p.desc || "",
                        videoUrl: p.videoUrl || p.video_url || "",
                        duration: p.duration || "1:15",
                        part: p.part || `Part ${pIdx + 1}`,
                        linkedQuizId: p.linkedQuizId || (pIdx === 0 ? resolvedQuizId : ""),
                        linkedQuizTitle: p.linkedQuizTitle || (pIdx === 0 ? resolvedQuizTitle : "")
                    }))
                };
            });

            const clsEnrolls = enrollList.filter(e => String(e.class_id) === String(c.id));
            const students = clsEnrolls.map(e => {
                const stdSubs = subsList.filter(s => String(s.class_id) === String(c.id) && (s.student_name || "").toLowerCase() === (e.student_name || "").toLowerCase());
                const completedVideos = stdSubs.filter(s => s.item_type === "video_watch").map(s => ({
                    videoId: s.item_id,
                    videoTitle: s.item_title,
                    watchedAt: s.created_at
                }));
                const completedEvaluations = stdSubs.filter(s => s.item_type !== "video_watch").map(s => ({
                    quizId: s.item_id,
                    title: s.item_title,
                    type: s.item_type,
                    score: s.score,
                    submittedAt: s.created_at
                }));
                return {
                    id: e.id,
                    name: e.student_name,
                    email: e.student_email || "",
                    videoPresensiScore: Number(e.video_score || 0),
                    quizScore: Number(e.quiz_score || 0),
                    checkpointScore: Number(e.checkpoint_score || 0),
                    tugasScore: Number(e.tugas_score || 0),
                    avgScore: Number(e.final_score || 0),
                    progress: `${e.progress_percent || 0}%`,
                    progress_percent: Number(e.progress_percent || 0),
                    status: e.status || "Aktif",
                    mentoringStatus: e.mentoring_status || "",
                    mentoringNotes: e.mentoring_notes || "",
                    completedVideos,
                    completedEvaluations
                };
            });

            const totalPartsCount = chapters.reduce((acc, ch) => acc + (ch.parts ? ch.parts.length : 0), 0);
            return {
                id: c.id,
                name: c.name,
                desc: c.description || "",
                description: c.description || "",
                code: c.code || "KLS",
                category: c.category || "Umum",
                categories: c.category ? [c.category] : ["Umum"],
                thumbnail: c.thumbnail || "",
                mentor: c.instructor_name || "Mentor HHI",
                status: "Published",
                chaptersCount: chapters.length,
                materialsCount: totalPartsCount,
                studentsCount: students.length,
                chapters,
                students,
                created_at: c.created_at
            };
        });

        return { classes: assembled, pemahaman: compList };
    }

    async function fetchClassDiscussions(classId) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !classId) return [];
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/class_discussions?select=*&class_id=eq.${encodeURIComponent(classId)}&order=created_at.asc`, {
                headers: getSupabaseHeaders()
            });
            return res.ok ? await res.json() : [];
        } catch (_) {
            return [];
        }
    }

    async function saveClassDiscussion(item) {
        if (!isSupabaseReady() || !item?.class_id || !item?.message) return false;
        const payload = {
            class_id: String(item.class_id),
            sender_name: String(item.sender_name || "Pengguna"),
            sender_role: String(item.sender_role || "siswa"),
            type: String(item.type || "biasa"),
            message: String(item.message)
        };
        const res = await supabaseWrite("class_discussions", "POST", "", payload);
        return res.ok;
    }

    // ================= NILAI PER BAB & ENROLLMENT =================
    async function fetchChapterAssessments(classId) {
        const cfg = getConfig();
        if (!isSupabaseReady() || !classId) return null;
        try {
            const url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/chapter_assessments?select=*&class_id=eq.${encodeURIComponent(classId)}&order=updated_at.desc`;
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
            const url = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/student_enrollments?select=student_name,student_email&class_id=eq.${encodeURIComponent(classId)}&order=student_name.asc`;
            const res = await fetch(url, { headers: getSupabaseHeaders() });
            if (!res.ok) return null;
            return await res.json();
        } catch (e) {
            return null;
        }
    }

    async function saveChapterAssessment(assessment) {
        if (!isSupabaseReady()) return false;
        const payload = {
            class_id: assessment.class_id,
            student_name: assessment.student_name,
            student_email: assessment.student_email || "",
            chapter_id: assessment.chapter_id,
            chapter_title: assessment.chapter_title || "",
            score: assessment.score === "" || assessment.score === null ? null : Number(assessment.score),
            feedback: assessment.feedback || "",
            updated_at: new Date().toISOString()
        };
        const res = await supabaseWrite("chapter_assessments", "POST", "?on_conflict=class_id,student_name,student_email,chapter_id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function deleteChapterAssessment(classId, studentEmail, chapterId) {
        if (!isSupabaseReady()) return false;
        const query = `?class_id=eq.${encodeURIComponent(classId)}&student_email=eq.${encodeURIComponent(studentEmail || "")}&chapter_id=eq.${encodeURIComponent(chapterId)}`;
        const res = await supabaseWrite("chapter_assessments", "DELETE", query);
        return res.ok;
    }

    async function saveModuleToSupabase(moduleData) {
        if (!isSupabaseReady()) return false;
        const payload = {
            ...moduleData,
            video_url: moduleData.video_url ? optimizeCloudinaryUrl(moduleData.video_url, "video") : "",
            videos_json: (moduleData.videos_json || []).map(v => ({
                ...v,
                ...(v.videoUrl || v.video_url ? {
                    videoUrl: optimizeCloudinaryUrl(v.videoUrl || v.video_url, "video"),
                    video_url: optimizeCloudinaryUrl(v.video_url || v.videoUrl, "video")
                } : {})
            }))
        };
        const res = await supabaseWrite("curriculum_modules", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateModuleInSupabase(id, updateData) {
        if (!isSupabaseReady()) return false;
        const payload = {
            ...updateData,
            ...(updateData.video_url !== undefined ? { video_url: updateData.video_url ? optimizeCloudinaryUrl(updateData.video_url, "video") : "" } : {}),
            ...(Array.isArray(updateData.videos_json) ? {
                videos_json: updateData.videos_json.map(v => ({
                    ...v,
                    ...(v.videoUrl || v.video_url ? {
                        videoUrl: optimizeCloudinaryUrl(v.videoUrl || v.video_url, "video"),
                        video_url: optimizeCloudinaryUrl(v.video_url || v.videoUrl, "video")
                    } : {})
                }))
            } : {})
        };
        const res = await supabaseWrite("curriculum_modules", "PATCH", `?id=eq.${encodeURIComponent(id)}`, payload);
        return res.ok;
    }

    async function deleteModuleFromSupabase(id) {
        if (!isSupabaseReady()) return false;
        const res = await supabaseWrite("curriculum_modules", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return res.ok;
    }

    // ================= 4. OPERASI TABEL VIDEO REELS & KOMENTAR (SUPABASE) =================
    function extractUserIdFromVideoId(vidId) {
        const str = String(vidId || "");
        const m = str.match(/^vid_u_([^_]+)_/);
        return m ? m[1] : "";
    }

    async function fetchCommentCountsMap() {
        const cfg = getConfig();
        if (!isSupabaseReady()) return {};
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/comments?select=video_id`, {
                headers: getSupabaseHeaders()
            });
            if (!res.ok) return {};
            const rows = await res.json();
            const map = {};
            rows.forEach(r => {
                const k = String(r.video_id || "");
                if (k) map[k] = (map[k] || 0) + 1;
            });
            return map;
        } catch (_) {
            return {};
        }
    }

    async function fetchVideosFromSupabase(limit = 50, offset = 0, options = {}) {
        const cfg = getConfig();
        if (!isSupabaseReady()) return null;
        try {
            let filterStr = "";
            if (options.publicOnly) {
                filterStr = "&or=(status.eq.approved,status.eq.published,status.is.null)";
            }
            const endpoint = `${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/videos?select=*${filterStr}&order=created_at.desc&limit=${limit}&offset=${offset}`;
            const [res, commentCounts, usersRows] = await Promise.all([
                fetch(endpoint, { method: "GET", headers: getSupabaseHeaders() }),
                options.withCommentCounts ? fetchCommentCountsMap() : Promise.resolve({}),
                options.resolveAuthors ? fetchUsersFromSupabase({ localFallback: false }) : Promise.resolve(null)
            ]);
            if (!res.ok) return null;
            const data = await res.json();
            const usersById = new Map();
            if (Array.isArray(usersRows)) {
                usersRows.forEach(u => usersById.set(String(u.id), u));
            }
            return data.map((v) => {
                const embeddedUid = v.user_id || extractUserIdFromVideoId(v.id);
                const owner = embeddedUid ? usersById.get(String(embeddedUid)) : null;
                const fallbackRole = v.author_role || (owner && owner.role) || (String(v.id || "").includes("_std_") ? "peserta" : "mentor");
                const rawAuthor = v.author || (owner && (owner.full_name || owner.username)) || (fallbackRole === "peserta" ? "Peserta HHI" : "Mentor HHI");
                const rawHandle = (owner && owner.username)
                    ? `@${owner.username}`
                    : (rawAuthor.startsWith("@") ? rawAuthor : `@${rawAuthor.toLowerCase().replace(/[^a-z0-9]/g, "_")}`);

                return {
                    id: v.id,
                    title: v.title || "Video Pembelajaran",
                    description: v.description || "",
                    videoUrl: v.video_url,
                    user_id: embeddedUid || "",
                    author: rawAuthor,
                    authorHandle: rawHandle,
                    authorRole: String(fallbackRole).toLowerCase(),
                    isStudentUpload: Boolean(v.is_student_upload || String(fallbackRole).toLowerCase() === "peserta" || String(v.id || "").includes("_std_")),
                    status: v.status || "approved",
                    takedown_expires_at: v.takedown_expires_at || null,
                    category: v.category || "Umum",
                    hashtag: v.hashtag || "#hhiacademy",
                    orientation: v.orientation || "portrait",
                    likes: Number(v.likes || 0),
                    views: Number(v.views || 0),
                    commentsCount: commentCounts[String(v.id)] || 0,
                    isLiked: false,
                    comments: [],
                    created_at: v.created_at,
                    createdAt: v.created_at ? new Date(v.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "Baru saja"
                };
            });
        } catch (e) {
            return null;
        }
    }

    async function fetchCommentsForVideo(videoId, limit = 50) {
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
                id: c.id,
                user: c.user_name || "Pengguna",
                text: c.comment_text,
                time: new Date(c.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
            }));
        } catch (e) {
            return [];
        }
    }

    async function saveVideoToSupabase(videoData) {
        if (!isSupabaseReady() || !videoData) return false;
        const payload = {
            id: String(videoData.id),
            title: String(videoData.title || "Video Pembelajaran"),
            description: String(videoData.description || ""),
            video_url: optimizeCloudinaryUrl(videoData.videoUrl || videoData.video_url, "video"),
            user_id: String(videoData.user_id || ""),
            author: String(videoData.author || ""),
            author_role: String(videoData.author_role || videoData.authorRole || "peserta"),
            is_student_upload: Boolean(videoData.is_student_upload ?? videoData.isStudentUpload),
            status: String(videoData.status || "approved"),
            category: String(videoData.category || "Umum"),
            hashtag: String(videoData.hashtag || "#hhiacademy"),
            orientation: String(videoData.orientation || "portrait"),
            likes: Number(videoData.likes || 0),
            views: Number(videoData.views || 0)
        };
        const res = await supabaseWrite("videos", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
    }

    async function updateVideoInSupabase(id, titleOrPatch, description = null, videoUrl = null) {
        if (!isSupabaseReady() || !id) return false;
        let payload = {};
        if (titleOrPatch && typeof titleOrPatch === "object") {
            payload = { ...titleOrPatch };
            if (payload.videoUrl && !payload.video_url) {
                payload.video_url = optimizeCloudinaryUrl(payload.videoUrl, "video");
                delete payload.videoUrl;
            }
        } else {
            if (titleOrPatch !== null && titleOrPatch !== undefined) payload.title = titleOrPatch;
            if (description !== null && description !== undefined) payload.description = description;
            if (videoUrl) payload.video_url = optimizeCloudinaryUrl(videoUrl, "video");
        }
        const res = await supabaseWrite("videos", "PATCH", `?id=eq.${encodeURIComponent(id)}`, payload);
        return res.ok;
    }

    async function deleteVideoFromSupabase(id) {
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("videos", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return res.ok;
    }

    async function updateLikesInSupabase(id, likesCount) {
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("videos", "PATCH", `?id=eq.${encodeURIComponent(id)}`, { likes: Number(likesCount || 0) });
        return res.ok;
    }

    async function incrementVideoViewsInSupabase(id, nextViews) {
        if (!isSupabaseReady() || !id) return false;
        const res = await supabaseWrite("videos", "PATCH", `?id=eq.${encodeURIComponent(id)}`, { views: Number(nextViews || 1) });
        return res.ok;
    }

    async function addCommentToSupabase(videoId, userName, commentText) {
        if (!isSupabaseReady() || !videoId || !commentText) return false;
        const res = await supabaseWrite("comments", "POST", "", {
            video_id: String(videoId),
            user_name: String(userName || "Pengguna"),
            comment_text: String(commentText)
        });
        return res.ok;
    }

    // ================= PENGUMUMAN REALTIME (ANNOUNCEMENTS + NOTIFICATIONS FALLBACK) =================
    async function fetchAnnouncementsFromSupabase() {
        const cfg = getConfig();
        if (!isSupabaseReady()) return [];
        try {
            const res = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/announcements?select=*&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (res.ok) {
                const rows = await res.json();
                return rows.map(r => ({
                    id: r.id,
                    title: r.title,
                    message: r.message,
                    target: r.target || "Semua Pengguna",
                    type: r.category || "Info Umum",
                    banner: Boolean(r.banner),
                    status: r.status || "Aktif",
                    author: r.author || "Super Admin",
                    time: r.created_at ? new Date(r.created_at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Baru saja",
                    created_at: r.created_at
                }));
            }
        } catch (_) {}

        // Fallback ke public.notifications (type = 'announcement') bila tabel announcements belum dibuat
        try {
            const res2 = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/notifications?type=eq.announcement&order=created_at.desc`, {
                headers: getSupabaseHeaders()
            });
            if (!res2.ok) return [];
            const rows2 = await res2.json();
            return rows2.map(n => {
                let parsed = null;
                try { parsed = JSON.parse(n.text); } catch (_) {}
                return {
                    id: n.id,
                    title: parsed?.title || "Pengumuman Sistem",
                    message: parsed?.message || n.text || "",
                    target: parsed?.target || "Semua Pengguna",
                    type: parsed?.category || "Info Umum",
                    banner: Boolean(parsed?.banner),
                    status: parsed?.status || "Aktif",
                    author: parsed?.author || "Super Admin",
                    time: n.created_at ? new Date(n.created_at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Baru saja",
                    created_at: n.created_at
                };
            });
        } catch (_) {
            return [];
        }
    }

    async function saveAnnouncementToSupabase(ann) {
        if (!isSupabaseReady() || !ann?.title || !ann?.message) return false;
        const id = String(ann.id || `ann_${Date.now()}`);
        const annPayload = {
            id,
            title: String(ann.title),
            message: String(ann.message),
            target: String(ann.target || "Semua Pengguna"),
            category: String(ann.type || ann.category || "Info Umum"),
            banner: Boolean(ann.banner),
            status: String(ann.status || "Aktif"),
            author: String(ann.author || "Super Admin")
        };
        const res = await supabaseWrite("announcements", "POST", "?on_conflict=id", annPayload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        // Selalu siarkan ke tabel public.notifications juga agar realtime listener di semua portal langsung menerima!
        const notifPayload = {
            id: id,
            type: "announcement",
            text: JSON.stringify({
                title: annPayload.title,
                message: annPayload.message,
                target: annPayload.target,
                category: annPayload.category,
                banner: annPayload.banner,
                status: annPayload.status,
                author: annPayload.author
            })
        };
        const resNotif = await supabaseWrite("notifications", "POST", "?on_conflict=id", notifPayload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok || resNotif.ok;
    }

    async function deleteAnnouncementFromSupabase(id) {
        if (!isSupabaseReady() || !id) return false;
        const r1 = await supabaseWrite("announcements", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        const r2 = await supabaseWrite("notifications", "DELETE", `?id=eq.${encodeURIComponent(id)}`);
        return r1.ok || r2.ok;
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
            return data.map((n) => {
                let parsed = null;
                if (n.type === "announcement") {
                    try { parsed = JSON.parse(n.text); } catch (_) {}
                }
                return {
                    id: n.id,
                    type: n.type,
                    title: parsed?.title || (n.type === "announcement" ? "Pengumuman Super Admin" : undefined),
                    text: parsed?.message || n.text,
                    target: parsed?.target || "Semua Pengguna",
                    banner: Boolean(parsed?.banner),
                    status: parsed?.status || "Aktif",
                    time: new Date(n.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
                };
            });
        } catch (e) {
            return null;
        }
    }

    // ================= PUSAT NOTIFIKASI TERPADU (MENTOR & PESERTA) =================
    async function getRoleNotifications(role) {
        const key = `hhi_notifs_${role}`;
        let localData = [];
        try {
            const raw = localStorage.getItem(key);
            if (raw) localData = JSON.parse(raw);
            if (!Array.isArray(localData)) localData = [];
        } catch (e) {
            localData = [];
        }

        // Bersihkan seed notif lama yang statis
        localData = localData.filter(n => !/^notif(?:_[mp])?_[1-7]$/.test(String(n.id || "")));

        try {
            const sbNotifs = await fetchNotifsFromSupabase();
            if (sbNotifs && Array.isArray(sbNotifs) && sbNotifs.length > 0) {
                const existingIds = new Set(localData.map(n => n.id));
                sbNotifs.filter(n => !/^notif(?:_[mp])?_[1-7]$/.test(String(n.id || ""))).forEach(n => {
                    if (!existingIds.has(n.id)) {
                        localData.unshift({
                            id: n.id,
                            role: role,
                            type: n.type || "system",
                            icon: n.type === "comment" ? "💬" : (n.type === "task" ? "📑" : (n.type === "announcement" ? "📢" : "🔔")),
                            title: n.title || (n.type === "announcement" ? "Pengumuman Resmi" : "Notifikasi Baru"),
                            message: n.text || n.message || "",
                            time: n.time || "Baru saja",
                            timestamp: Date.now(),
                            isRead: false
                        });
                        existingIds.add(n.id);
                    }
                });
                try { localStorage.setItem(key, JSON.stringify(localData.slice(0, 60))); } catch (e) {}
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
    function subscribeToTables(tableHandlersMap) {
        const sb = getSupabaseClient();
        if (!sb || !tableHandlersMap || typeof tableHandlersMap !== "object") return null;
        try {
            const channelName = `realtime_multi_${Math.random().toString(36).substring(2, 8)}`;
            let ch = sb.channel(channelName);
            Object.entries(tableHandlersMap).forEach(([table, cb]) => {
                if (typeof cb === "function") {
                    ch = ch.on("postgres_changes", { event: "*", schema: "public", table }, (payload) => {
                        cb(payload);
                    });
                }
            });
            ch.subscribe();
            return ch;
        } catch (err) {
            console.warn("[CloudService] subscribeToTables error:", err);
            return null;
        }
    }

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
                    const notif = payload.new || {};
                    let parsedTitle = notif.title || "Notifikasi Baru";
                    let parsedMsg = notif.text || notif.message || "Aktivitas baru tercatat di platform.";
                    if (notif.type === "announcement" && notif.text) {
                        try {
                            const parsed = JSON.parse(notif.text);
                            parsedTitle = parsed.title || "Pengumuman Super Admin";
                            parsedMsg = parsed.message || parsedMsg;
                        } catch (_) {}
                    }
                    if (typeof onNotifCallback === "function") {
                        onNotifCallback({
                            id: notif.id,
                            type: notif.type || "info",
                            title: parsedTitle,
                            message: parsedMsg,
                            timestamp: new Date()
                        });
                    }
                    window.dispatchEvent(new CustomEvent("hhi_realtime_notif", {
                        detail: { ...notif, title: parsedTitle, message: parsedMsg }
                    }));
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
            localStorage.removeItem("hhi_student_profile");
        } else {
            localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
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

        return { success: true, user: newUser };
    }

    async function createUserInSupabase(userData) {
        if (!isSupabaseReady() || !userData) return false;
        const cleanPass = String(userData.password || "123456").trim();
        const passwordHash = await hashPasswordSHA256(cleanPass);
        const now = new Date().toISOString();
        const payload = {
            id: String(userData.id || `usr_${Date.now()}`),
            full_name: String(userData.full_name || userData.nama || "Pengguna"),
            username: String(userData.username || "").trim().toLowerCase(),
            email: String(userData.email || "").trim().toLowerCase(),
            password_hash: passwordHash,
            phone: String(userData.phone || userData.noTlp || ""),
            role: String(userData.role || "peserta").toLowerCase(),
            angkatan: String(userData.angkatan || "2026"),
            avatar: String(userData.avatar || "👤"),
            bio: String(userData.bio || ""),
            status: String(userData.status || "Aktif"),
            portfolio_url: String(userData.portfolio_url || userData.cvLink || ""),
            created_at: now,
            updated_at: now
        };
        const res = await supabaseWrite("users", "POST", "?on_conflict=id", payload, {
            "Prefer": "resolution=merge-duplicates,return=representation"
        });
        return res.ok;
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
        return true;
    }

    async function updateUserProfile(id, updateData) {
        return updateUserInSupabase(id, updateData);
    }

    return {
        getConfig,
        saveConfig,
        isCloudinaryReady,
        isSupabaseReady,
        getSupabaseClient,
        subscribeToTable,
        subscribeToTables,
        uploadToCloudinary,
        optimizeCloudinaryUrl,
        // Kurikulum & Kelas
        fetchClassesFromSupabase,
        fetchClassesWithModulesFromSupabase,
        saveClassToSupabase,
        updateClassInSupabase,
        deleteClassFromSupabase,
        fetchModulesFromSupabase,
        syncClassModulesToSupabase,
        fetchClassDiscussions,
        saveClassDiscussion,
        fetchChapterAssessments,
        fetchStudentEnrollments,
        fetchAllEnrollmentsFromSupabase,
        enrollStudentInSupabase,
        updateEnrollmentInSupabase,
        fetchStudentSubmissions,
        saveStudentSubmission,
        fetchComprehensionsFromSupabase,
        saveComprehensionToSupabase,
        deleteComprehensionFromSupabase,
        saveChapterAssessment,
        deleteChapterAssessment,
        saveModuleToSupabase,
        updateModuleInSupabase,
        deleteModuleFromSupabase,
        // Pengumuman Realtime
        fetchAnnouncementsFromSupabase,
        saveAnnouncementToSupabase,
        deleteAnnouncementFromSupabase,
        // Reels & Komentar
        fetchVideosFromSupabase,
        fetchCommentCountsMap,
        fetchCommentsForVideo,
        saveVideoToSupabase,
        updateVideoInSupabase,
        deleteVideoFromSupabase,
        updateLikesInSupabase,
        incrementVideoViewsInSupabase,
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
        createUserInSupabase,
        updateUserInSupabase,
        updateUserProfile,
        isZeroState: () => Boolean(window.IS_ZERO_STATE),
        getAppTarget: () => window.APP_TARGET || "CLIENT"
    };
})();

if (typeof window !== "undefined") {
    window.CloudService = CloudService;
}
