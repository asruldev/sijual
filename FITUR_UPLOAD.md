# Daftar Fitur Upload pada Admin Frontend

## Total: 2 Fitur Upload

### 1. Upload Gambar Produk
**Lokasi:** `adminfe/src/pages/Products.jsx`

**Detail:**
- **Tipe Upload:** Image files
- **Komponen:** Ant Design Upload component
- **Fitur:**
  - Upload multiple gambar (maksimal 5 gambar)
  - Ukuran maksimal: 2MB per gambar
  - Format: image/* (semua format gambar)
  - Preview gambar sebelum upload
  - Konversi ke base64 sebelum dikirim ke backend
  - Dapat menghapus gambar yang sudah diupload
- **Validasi:**
  - Hanya file gambar yang diizinkan
  - Ukuran file maksimal 2MB
- **Penggunaan:** 
  - Saat membuat produk baru
  - Saat mengedit produk
- **Baris kode terkait:**
  - Line 12: Import Upload component
  - Line 32: Import UploadOutlined icon
  - Line 62: State imageList
  - Line 256-285: handleImageChange function
  - Line 287-291: handleImageRemove function
  - Line 293-305: beforeUpload validation
  - Line 307-314: getBase64 conversion
  - Line 775-798: Upload form item

---

### 2. Bulk Upload Produk (Import Excel/CSV)
**Lokasi:** `adminfe/src/pages/Products.jsx`

**Detail:**
- **Tipe Upload:** Excel/CSV files
- **Komponen:** Ant Design Upload component
- **Fitur:**
  - Upload file Excel (.xlsx, .xls) atau CSV
  - Download template Excel terlebih dahulu
  - Progress indicator saat upload
  - Hasil import (berhasil/gagal)
  - Validasi file sebelum import
- **Validasi:**
  - Format file: .xlsx, .xls, .csv
  - Maksimal 1 file per upload
- **Penggunaan:**
  - Tab "Bulk Upload" di halaman Products
  - Import banyak produk sekaligus
- **API Endpoint:**
  - `POST /api/admin/products/bulk-import` (multipart/form-data)
  - `GET /api/admin/products/import-template` (download template)
- **Baris kode terkait:**
  - Line 64: State uploadFile
  - Line 65: State importProgress
  - Line 66: State importResult
  - Line 431-445: handleDownloadTemplate function
  - Line 447-450: handleFileUpload function
  - Line 452-492: handleBulkImport function
  - Line 560-671: Bulk Upload tab UI
  - Line 606-619: Upload component untuk file Excel/CSV
- **Service API:**
  - `adminfe/src/services/adminApi.js` line 143-145: bulkImportProducts function

---

## Catatan

### Fitur yang TIDAK menggunakan upload file:
1. **Categories** - Hanya input URL gambar, tidak ada file upload
2. **StaticPages** - Menggunakan ReactQuill editor, gambar via URL
3. **Settings** - Hanya konfigurasi path upload directory
4. **Locations** - Tidak ada upload di frontend (meskipun API mendukung bulk import)

### Teknologi yang digunakan:
- **Library:** Ant Design Upload component (`rc-upload`)
- **Format Upload:** 
  - Multipart/form-data untuk bulk import
  - Base64 untuk image upload produk
- **File Handling:** FormData untuk bulk import, FileReader untuk image conversion

---

## Ringkasan

| No | Fitur | Tipe File | Lokasi File | Status |
|----|-------|-----------|-------------|--------|
| 1 | Upload Gambar Produk | Image (JPG, PNG, dll) | `Products.jsx` | ✅ Aktif |
| 2 | Bulk Import Produk | Excel/CSV | `Products.jsx` | ✅ Aktif |

**Total: 2 fitur upload aktif**


