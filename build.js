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
    VITE_APP_TARGET: "CLIENT"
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

// Baca konfigurasi APP_TARGET & ZERO_STATE_MODE dari process.env (Vercel) dengan fallback envData
const appTarget = process.env.VITE_APP_TARGET || envData.VITE_APP_TARGET || 'CLIENT';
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
        if (content.includes('</head>')) {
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
    'Index.html',
    'index.html',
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

// Pastikan selalu ada salinan index.html (huruf kecil) dan Index.html (kapital) di www/ sebagai cadangan
const indexCapitalSrc = path.join(__dirname, 'Index.html');
if (fs.existsSync(indexCapitalSrc)) {
    copyFileWithInjection(indexCapitalSrc, path.join(targetDir, 'Index.html'));
    copyFileWithInjection(indexCapitalSrc, path.join(targetDir, 'index.html'));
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

console.log(`✅ Berhasil mengemas aset web ke folder www/ [TARGET: ${appTarget}, ZERO_STATE: ${isZeroState}]`);
