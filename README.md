# Admin Dashboard Frontend

Frontend aplikasi untuk admin dashboard menggunakan React, Vite, Ant Design, dan React Query.

## Fitur

- **Dashboard**: Statistik dan ringkasan data
- **Produk**: Manajemen produk (CRUD)
- **Kategori**: Manajemen kategori produk
- **Pesanan**: Manajemen pesanan dan status
- **Pengguna**: Manajemen pengguna
- **Ulasan**: Manajemen ulasan produk
- **Flash Sale**: Manajemen flash sale
- **Halaman Statis**: Manajemen halaman statis
- **Laporan**: Laporan penjualan, produk, dan pelanggan
- **Pengaturan**: Konfigurasi sistem
- **Lokasi**: Manajemen provinsi, kota, dan kecamatan

## Instalasi

```bash
npm install
```

## Menjalankan Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3002`

## Build untuk Production

```bash
npm run build
```

## Teknologi yang Digunakan

- React 18
- Vite
- Ant Design 5
- React Router DOM
- React Query
- Zustand (State Management)
- Axios
- Day.js

## Struktur Folder

```
adminfe/
├── src/
│   ├── components/      # Komponen reusable
│   │   ├── Layout/      # Layout dengan sidebar
│   │   └── ProtectedRoute.jsx
│   ├── pages/           # Halaman aplikasi
│   │   ├── auth/        # Halaman autentikasi
│   │   ├── Dashboard.jsx
│   │   ├── Products.jsx
│   │   ├── Categories.jsx
│   │   ├── Orders.jsx
│   │   ├── Users.jsx
│   │   ├── Reviews.jsx
│   │   ├── FlashSales.jsx
│   │   ├── StaticPages.jsx
│   │   ├── Reports.jsx
│   │   ├── Settings.jsx
│   │   └── Locations.jsx
│   ├── services/        # API services
│   │   ├── api.js
│   │   └── adminApi.js
│   ├── store/           # State management
│   │   └── authStore.js
│   ├── App.jsx          # Root component dengan routing
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── package.json
├── vite.config.js
└── index.html
```

## Environment Variables

Buat file `.env` di root folder:

```
VITE_API_URL=http://localhost:3000
```

## Catatan

- Pastikan backend API sudah berjalan di `http://localhost:3000`
- Token admin disimpan di `localStorage` dengan key `adminToken`
- Refresh token disimpan dengan key `adminRefreshToken`

## Deployment ke GitHub Pages

Aplikasi ini dikonfigurasi untuk deploy ke GitHub Pages menggunakan `gh-pages`.

⚠️ **PENTING: Repository Terpisah**
- **Repository root** (`belajar-express`) tetap menggunakan **GitLab**
- **Repository adminfe** akan menggunakan **GitHub** - hanya berisi folder adminfe saja
- Kedua repository terpisah dan tidak saling mempengaruhi

### Setup Repository GitHub (Hanya Adminfe)

Repository GitHub akan hanya berisi folder `adminfe` saja, terpisah dari repository utama (yang tetap di GitLab).

**Cara 1: Setup Git Repository Terpisah di Adminfe (Disarankan)**

1. Install dependencies (termasuk gh-pages):
```bash
cd adminfe
npm install
```

2. Inisialisasi git repository baru di folder adminfe:
```bash
cd adminfe
git init
git add .
git commit -m "Initial commit: adminfe only"
```

3. Tambahkan remote GitHub:
```bash
git remote add origin git@github.com:asruldev/sijual.git
```

4. Push ke GitHub:
```bash
git branch -M main
git push -u origin main
```

**Cara 2: Menggunakan Remote yang Sudah Ada dari Parent Directory**

Jika ingin tetap menggunakan git dari parent directory tapi deploy hanya adminfe:
```bash
cd adminfe
git remote add github git@github.com:asruldev/sijual.git
```

**Catatan:** Dengan cara ini, pastikan repository GitHub `sijual` sudah dibuat dan kosong, atau sudah berisi hanya konten adminfe.

### Deploy Manual

Untuk deploy ke GitHub Pages, jalankan:

```bash
npm run deploy
```

Command ini akan:
1. Build aplikasi untuk production (`npm run build`)
2. Deploy folder `dist` ke branch `gh-pages` di GitHub
3. Aplikasi akan tersedia di `https://sijual.asrul.dev`

### Catatan Penting

- **Repository GitHub hanya berisi folder adminfe saja**, terpisah dari repository utama
- **Custom Domain**: `sijual.asrul.dev` (file CNAME sudah dikonfigurasi)
- Base path dikonfigurasi ke `/` untuk custom domain
- Pastikan repository sudah dikonfigurasi untuk menggunakan GitHub Pages dari branch `gh-pages`
- Setelah deploy pertama kali, aktifkan GitHub Pages dan setup custom domain di repository settings:
  - Settings → Pages → Source: `gh-pages` branch
  - Root folder: `/ (root)`
  - Custom domain: `sijual.asrul.dev`

**Untuk panduan lengkap termasuk setup DNS, lihat [DEPLOY.md](./DEPLOY.md)**

