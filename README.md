# FlipPlay — Panduan Alur & Hasil Penggunaan Web

FlipPlay adalah aplikasi katalog hiburan berbasis arsitektur terpisah antara **frontend statis** (`index.html`, `login.html`, `creator-studio.html` + `js/*` + `css/style.css`) dan **backend REST API** Laravel (`flipplay-backend`), dengan autentikasi JWT, RBAC (`user`, `creator`, `admin`), serta unggah cover berbasis `FormData`.

---

## Ringkasan Hasil Penggunaan per Halaman

### 1. Homepage & Katalog (`index.html`)
- **Navbar**: Menampilkan logo **FlipPlay**, tautan **Katalog** & **Keunggulan**, badge status sesi (`Guest` atau `<Nama> (<role>)`), tombol **Login/Logout**, serta menu **+ Creator Studio** yang hanya muncul untuk `creator`/`admin`.
- **Hero & Keunggulan**: Menyajikan ringkasan platform, tombol CTA ke katalog atau halaman masuk, serta kartu fitur.
- **Katalog Konten**: Memuat daftar item dari `GET /api/media?page=...` lengkap dengan border kartu, badge kategori, gambar cover dari `file_url` (dengan fallback otomatis jika belum ada file), serta paginasi.
- **Aksi Kartu**: Tombol **Edit** (`creator-studio.html?edit={id}`) dan **Hapus** hanya muncul saat sesi `creator`/`admin` aktif.
- **Footer**: Navigasi cepat, tautan akun/studio, dan informasi aplikasi.

### 2. Autentikasi (`login.html`)
- **Form Login**: Mengirim kredensial ke API, menyimpan `token`, `userRole`, dan `userName` ke `localStorage`, menampilkan status/loading saat proses, lalu mengarahkan ke `index.html`.
- **Form Register**: Membuat akun baru dengan peran default `user`, menampilkan pesan sukses atau error validasi `422` per field.

### 3. Creator Studio (`creator-studio.html`)
- **Route Guard**: Menolak akses langsung jika belum login (redirect ke `login.html`) atau jika peran bukan `creator`/`admin` (redirect ke `index.html`).
- **Mode Tambah (`POST /api/media`)**: Mengirim judul, metadata, dan file gambar via `FormData` dengan tombol terkunci saat mengunggah.
- **Mode Edit (`?edit={id}`)**: Memuat data lama dari `GET /api/media/{id}` lalu memperbarui konten (termasuk penggantian cover) menggunakan `POST` + `_method=PATCH`.

---

## Alur Penggunaan End-to-End (Skenario Nyata)

### Alur A — Pengunjung Belum Login (Guest)
1. Buka `index.html` melalui Live Server (`http://127.0.0.1:5500` atau `http://localhost:5500`).
2. **Hasil**: Katalog konten dan gambar tampil; badge menunjukkan `Guest`; menu **Creator Studio** dan tombol **Edit/Hapus** tersembunyi.
3. Coba buka `creator-studio.html` secara langsung.
4. **Hasil**: Route guard mengalihkan pengguna ke `login.html`.

### Alur B — Pengguna Biasa (`role = user`)
1. Buka `login.html`, lakukan **Register** atau **Login** dengan akun `user`.
2. **Hasil**: `token` dan `userRole: "user"` tersimpan di `localStorage`; kembali ke `index.html` dengan badge `<nama> (user)`.
3. Periksa navigasi dan kartu katalog.
4. **Hasil**: Akses tetap terbatas pada pembacaan katalog; **Creator Studio** tidak muncul dan aksi mutasi ditolak (`403` jika dipaksa di API).

### Alur C — Kreator (`role = creator`)
1. Logout dari akun `user`, lalu **Login** memakai akun ber-role `creator`.
2. **Hasil**: Badge berubah menjadi `<nama> (creator)`, menu **+ Creator Studio** muncul, dan tombol **Edit/Hapus** tampil di tiap kartu.
3. Buka **Creator Studio**, uji submit kosong/tidak valid terlebih dahulu.
4. **Hasil**: Error `422` tampil per field tanpa merusak halaman.
5. Isi data valid + pilih gambar cover -> **Simpan**, lalu kembali ke `index.html`.
6. **Hasil**: Item baru masuk ke katalog dan gambar ter-render dari storage backend.
7. Klik **Edit** pada salah satu kartu (perbarui metadata/cover) lalu uji **Hapus** dengan konfirmasi.
8. **Hasil**: Perubahan langsung tercermin di katalog; item yang dihapus hilang dari daftar dan paginasi menyesuaikan.

### Alur D — Sesi Kedaluwarsa (401) & Logout
1. Saat login sebagai `creator`, hapus `token` di `localStorage` lewat DevTools lalu coba buka/hapus item terproteksi.
2. **Hasil**: Muncul notifikasi sesi berakhir, `localStorage` dibersihkan, dan browser redirect ke `login.html`.
3. Login kembali, lalu klik **Logout**.
4. **Hasil**: `token`, `userRole`, dan `userName` terhapus; akses ke halaman/endpoint terproteksi terputus.

---

## Prasyarat Singkat Menjalankan

1. **Backend (`flipplay-backend`)**: Salin `.env.example` ke `.env`, pastikan `APP_URL=http://127.0.0.1:8000` dan `FILESYSTEM_DISK=public`, jalankan database/migrasi, buat symlink `php artisan storage:link`, lalu `php artisan serve`.
2. **Frontend (`flipplay-frontend`)**: Pastikan `API_BASE_URL` di `js/config.js` mengarah ke `http://127.0.0.1:8000/api`, lalu jalankan dengan Live Server.
3. **CORS & Dokumentasi**: Pastikan origin Live Server ada di `config/cors.php`, `.env` tidak di-commit, dan sertakan koleksi Postman/referensi endpoint jika diperlukan.

---

## Akun Demo (User & Creator)

Gunakan akun berikut untuk pengujian fitur sesuai peran (**RBAC**). *(Sesuaikan jika email/password di database lokal Anda berbeda.)*

| Role | Email | Password | Hak Akses |
| :--- | :--- | :--- | :--- |
| **Creator** | `creator@flipplay.test` | `password123` | Melihat katalog, akses **Creator Studio**, tambah/edit/hapus konten & upload gambar |
| **User** | `user@flipplay.test` | `password123` | Melihat katalog saja; tidak bisa mengakses **Creator Studio** (ditolak `403` / redirect) |

> **Cara membuat/reset akun lewat Tinker** (jika akun di atas belum ada di database lokal):
> ```bash
> php artisan tinker
> ```
> ```php
> // Akun Creator
> \App\Models\User::updateOrCreate(
>     ['email' => 'creator@flipplay.test'],
>     ['name' => 'Creator FlipPlay', 'password' => bcrypt('password123'), 'role' => 'creator']
> );
>
> // Akun User
> \App\Models\User::updateOrCreate(
>     ['email' => 'user@flipplay.test'],
>     ['name' => 'User FlipPlay', 'password' => bcrypt('password123'), 'role' => 'user']
> );
> ```
> *(Ketik `exit` untuk keluar dari Tinker.)*

## Tutorial Menjalankan Aplikasi

### 1. Menyalakan Database & Backend (`flipplay-backend`)

1. Nyalakan database (jika menggunakan MySQL di Homebrew):
   ```bash
   brew services start mysql
