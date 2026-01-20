# Panduan Deploy ke GitHub Pages

Repository ini akan di-deploy ke GitHub Pages di repository: `https://github.com/asruldev/sijual`

## Catatan Penting: Repository Terpisah

⚠️ **Repository GitHub ini TERPISAH dari repository utama.**

- **Repository root** (`belajar-express`) tetap menggunakan **GitLab** (`git@gitlab.sicepat.tech:asrul.harahap/belajar-express.git`)
- **Repository adminfe** menggunakan **GitHub** (`git@github.com:asruldev/sijual.git`) - **hanya berisi folder adminfe saja**
- Kedua repository tidak saling mempengaruhi dan dapat digunakan bersamaan

## Setup Repository GitHub (Hanya Adminfe)

Repository GitHub ini **hanya berisi folder adminfe saja**, terpisah dari repository utama.

### Step 1: Setup Git Repository Terpisah

Jika folder `adminfe` belum memiliki git repository sendiri:

```bash
cd adminfe

# Inisialisasi git repository baru
git init

# Tambahkan semua file
git add .

# Commit pertama
git commit -m "Initial commit: adminfe"

# Tambahkan remote GitHub
git remote add origin git@github.com:asruldev/sijual.git

# Push ke GitHub
git branch -M main
git push -u origin main
```

### Step 2: Install Dependencies

```bash
npm install
```

Ini akan menginstall semua dependencies termasuk `gh-pages`.

### Step 3: Deploy ke GitHub Pages

```bash
npm run deploy
```

Command ini akan:
1. Build aplikasi untuk production (`npm run build`)
2. Push folder `dist` ke branch `gh-pages` di repository GitHub
3. File `CNAME` (berisi `sijual.asrul.dev`) akan otomatis ter-deploy

### Step 4: Aktifkan GitHub Pages & Custom Domain

Setelah deploy pertama kali:

1. Buka repository di GitHub: `https://github.com/asruldev/sijual`
2. Klik **Settings** → **Pages**
3. Di bagian **Source**, pilih:
   - Branch: `gh-pages`
   - Folder: `/ (root)`
4. Di bagian **Custom domain**, masukkan: `sijual.asrul.dev`
5. Centang **Enforce HTTPS** (setelah DNS selesai)
6. Klik **Save**

### Step 5: Setup DNS

Tambahkan CNAME record di DNS provider untuk domain `asrul.dev`:

```
Type: CNAME
Name: sijual
Value: asruldev.github.io
TTL: 3600 (atau default)
```

Setelah DNS propagate (bisa sampai 24 jam, biasanya 1-2 jam), aplikasi akan live di:
- **Custom Domain**: `https://sijual.asrul.dev`
- **GitHub Pages**: `https://asruldev.github.io/sijual` (akan redirect ke custom domain)

## Deploy Selanjutnya

Setiap kali ada perubahan, cukup jalankan:

```bash
npm run deploy
```

## Konfigurasi

- **Custom Domain**: `sijual.asrul.dev` (file CNAME di `public/CNAME`)
- **Base Path**: `/` (untuk custom domain, tidak perlu subpath)
- **Build Output**: Folder `dist/`
- **GitHub Branch**: `gh-pages`
- **Repository**: `git@github.com:asruldev/sijual.git`

## Troubleshooting

### Error: Remote origin already exists
Jika remote origin sudah ada, gunakan:
```bash
git remote set-url origin git@github.com:asruldev/sijual.git
```

### Error: Repository tidak kosong
Jika repository GitHub sudah ada isinya, pastikan isinya hanya konten adminfe atau buat repository baru yang kosong.

### Build berhasil tapi GitHub Pages tidak update
1. Cek apakah branch `gh-pages` sudah ada di GitHub
2. Pastikan GitHub Pages sudah diaktifkan di Settings
3. Tunggu beberapa menit (bisa sampai 10 menit untuk pertama kali)

