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
const envJsContent = `window.__ENV__ = ${JSON.stringify(envData, null, 2)};\n`;
fs.writeFileSync(path.join(__dirname, 'env.js'), envJsContent);
fs.writeFileSync(path.join(targetDir, 'env.js'), envJsContent);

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
        fs.copyFileSync(src, path.join(targetDir, file));
    }
});

// Pastikan selalu ada salinan index.html (huruf kecil) dan Index.html (kapital) di www/ sebagai cadangan
const indexCapitalSrc = path.join(__dirname, 'Index.html');
if (fs.existsSync(indexCapitalSrc)) {
    fs.copyFileSync(indexCapitalSrc, path.join(targetDir, 'Index.html'));
    fs.copyFileSync(indexCapitalSrc, path.join(targetDir, 'index.html'));
}

// Fungsi salin direktori rekursif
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
            fs.copyFileSync(srcPath, destPath);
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

console.log('✅ Berhasil mengemas aset web ke folder www/ (termasuk Admin, Mentor, Peserta)');
