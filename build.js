const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'www');

// Bersihkan atau buat direktori www
if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true, force: true });
}
fs.mkdirSync(targetDir, { recursive: true });

// Parse .env dan generate runtime env.js untuk peramban & Capacitor
const envPath = path.join(__dirname, '.env');
let envData = {
    VITE_SUPABASE_URL: "https://yqsdzobpntwxyhjlxcrh.supabase.co",
    VITE_SUPABASE_ANON_KEY: "sb_publishable_eULSdR8hp3wplh5u06elSQ_vC_Nf_Rj",
    VITE_CLOUDINARY_CLOUD_NAME: "f8yfccb6",
    VITE_CLOUDINARY_UPLOAD_PRESET: "hhi_academy_imy",
    VITE_ZERO_STATE_MODE: "true",
    VITE_APP_TARGET: "WEB"
};
if (fs.existsSync(envPath)) {
    const rawEnv = fs.readFileSync(envPath, 'utf8');
    rawEnv.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
            const [k, ...v] = trimmed.split('=');
            envData[k.trim()] = v.join('=').trim();
        }
    });
}

// Baca konfigurasi APP_TARGET & ZERO_STATE_MODE
// Deployment web (localhost / Vercel) default ke 'WEB' agar Admin/admin.html, Mentor, & Peserta dapat diakses.
// Mode khusus APK Android ('CLIENT') hanya aktif jika flag --apk / BUILD_APK=true diberikan (atau CAP_APK).
const isApkBuild = process.argv.includes('--apk') || String(process.env.BUILD_APK || '').toLowerCase() === 'true';
const isVercelEnv = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);

let appTarget = isApkBuild
    ? 'CLIENT'
    : (process.env.VITE_APP_TARGET || envData.VITE_APP_TARGET || 'WEB');

if (isVercelEnv && String(appTarget).toUpperCase() === 'CLIENT') {
    appTarget = 'WEB';
}
appTarget = String(appTarget).toUpperCase();

const zeroState = process.env.VITE_ZERO_STATE_MODE || envData.VITE_ZERO_STATE_MODE || 'true';
const isZeroState = String(zeroState).toLowerCase() === 'true';

// Sinkronkan nilai ke envData yang ditulis ke env.js
envData.VITE_APP_TARGET = appTarget;
envData.VITE_ZERO_STATE_MODE = zeroState;

const envJsContent = `window.__ENV__ = ${JSON.stringify(envData, null, 2)};\n`;
fs.writeFileSync(path.join(__dirname, 'env.js'), envJsContent);
fs.writeFileSync(path.join(targetDir, 'env.js'), envJsContent);

// Tag skrip konfigurasi global untuk diinjeksikan ke dalam setiap file HTML sebelum </head>
const configScriptTag = `<script>window.__APP_CONFIG__ = { APP_TARGET: "${appTarget}", ZERO_STATE_MODE: ${isZeroState} };</script>`;

function copyFileWithInjection(srcPath, destPath) {
    if (srcPath.toLowerCase().endsWith('.html')) {
        let content = fs.readFileSync(srcPath, 'utf8');
        if (/<head[^>]*>/i.test(content)) {
            content = content.replace(/<head([^>]*)>/i, `<head$1>\n    ${configScriptTag}`);
        } else if (content.includes('</head>')) {
            content = content.replace('</head>', `    ${configScriptTag}\n</head>`);
        } else {
            content = `${configScriptTag}\n${content}`;
        }
        fs.writeFileSync(destPath, content, 'utf8');
    } else {
        fs.copyFileSync(srcPath, destPath);
    }
}

// Daftar file root yang akan disalin ke www
const filesToCopy = [
    'env.js',
    'demoData.js',
    'favicon.png',
    'logo-hhi.png',
    'login.html',
    'login.js',
    'authGuard.js',
    'cloudService.js',
    'motion.js',
    'theme.css',
    'style.css',
    'tampilan.js',
    'app.js',
    'kurikulum.html',
    'kurikulum.css',
    'kurikulum.js',
    'reels_kurikulum.html',
    'reels_kurikulum.css',
    'reels_kurikulum.js',
    'preview.html',
    'preview.css',
    'preview.js',
    'explore.html',
    'logo_hilal.png',
    'logo_hilal_yellow.png',
    'logo_hilal_full.png',
    'vercel.json'
];

filesToCopy.forEach((file) => {
    const src = path.join(__dirname, file);
    if (fs.existsSync(src)) {
        copyFileWithInjection(src, path.join(targetDir, file));
    }
});

// Pastikan HANYA ada SATU file index.html (huruf kecil) di www/ agar tidak terjadi duplicate resources pada Gradle Android
const indexSrc = fs.existsSync(path.join(__dirname, 'Index.html'))
    ? path.join(__dirname, 'Index.html')
    : path.join(__dirname, 'index.html');
if (fs.existsSync(indexSrc)) {
    copyFileWithInjection(indexSrc, path.join(targetDir, 'index.html'));
}

// Fungsi salin direktori rekursif dengan injeksi konfigurasi pada file HTML
function copyDirRecursive(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    const entries = fs.readdirSync(src, { withFileTypes: true });
    for (let entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            copyDirRecursive(srcPath, destPath);
        } else {
            copyFileWithInjection(srcPath, destPath);
        }
    }
}

// Salin folder Peserta, Mentor, Admin, dan Picture jika ada
const dirsToCopy = ['Peserta', 'Mentor', 'Admin', 'Picture'];
dirsToCopy.forEach((dirName) => {
    const srcDir = path.join(__dirname, dirName);
    if (fs.existsSync(srcDir)) {
        copyDirRecursive(srcDir, path.join(targetDir, dirName));
    }
});

// Sinkronkan juga ke android assets public jika ada
const androidPublicDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'assets', 'public');
if (fs.existsSync(androidPublicDir)) {
    copyDirRecursive(targetDir, androidPublicDir);
    console.log('✅ Berhasil menyelaraskan aset web ke android/app/src/main/assets/public/');
}

// Konfigurasi Identitas Aplikasi (APK DEMO vs APK LIVE ZERO STATE)
const targetAppName = isZeroState ? 'HHI Academy' : 'HHI Academy (DEMO)';
const targetAppId = isZeroState ? 'com.hhi.academy' : 'com.hhi.academy.demo';

// 1. Perbarui capacitor.config.json
const capConfigFile = path.join(__dirname, 'capacitor.config.json');
if (fs.existsSync(capConfigFile)) {
    try {
        const capConfig = JSON.parse(fs.readFileSync(capConfigFile, 'utf8'));
        capConfig.appName = targetAppName;
        capConfig.appId = targetAppId;
        fs.writeFileSync(capConfigFile, JSON.stringify(capConfig, null, 2), 'utf8');
        console.log(`📱 Capacitor config diselaraskan: "${targetAppName}" [${targetAppId}]`);
    } catch (e) {
        console.warn('⚠️ Gagal sinkronisasi capacitor.config.json:', e);
    }
}

// 2. Perbarui android strings.xml
const stringsXmlFile = path.join(__dirname, 'android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsXmlFile)) {
    try {
        const stringsXml = `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">${targetAppName}</string>
    <string name="title_activity_main">${targetAppName}</string>
    <string name="package_name">${targetAppId}</string>
    <string name="custom_url_scheme">${targetAppId}</string>
</resources>\n`;
        fs.writeFileSync(stringsXmlFile, stringsXml, 'utf8');
        console.log(`📱 Android strings.xml diselaraskan: "${targetAppName}" [${targetAppId}]`);
    } catch (e) {
        console.warn('⚠️ Gagal sinkronisasi strings.xml:', e);
    }
}

// 3. Perbarui android build.gradle (applicationId)
const buildGradleFile = path.join(__dirname, 'android', 'app', 'build.gradle');
if (fs.existsSync(buildGradleFile)) {
    try {
        let gradleContent = fs.readFileSync(buildGradleFile, 'utf8');
        gradleContent = gradleContent.replace(
            /applicationId\s+["'][^"']+["']/,
            `applicationId "${targetAppId}"`
        );
        fs.writeFileSync(buildGradleFile, gradleContent, 'utf8');
        console.log(`📱 Android build.gradle applicationId diselaraskan: "${targetAppId}"`);
    } catch (e) {
        console.warn('⚠️ Gagal sinkronisasi build.gradle:', e);
    }
}

console.log(`✅ Berhasil mengemas aset web ke folder www/ [TARGET: ${appTarget}, ZERO_STATE: ${isZeroState}]`);
