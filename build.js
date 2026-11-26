const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'www');

// Bersihkan atau buat direktori www
if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true, force: true });
}
fs.mkdirSync(targetDir, { recursive: true });

// Daftar file root yang akan disalin ke www
const filesToCopy = [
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
    'logo_hilal_full.png'
];

filesToCopy.forEach((file) => {
    const src = path.join(__dirname, file);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(targetDir, file));
    }
});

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
