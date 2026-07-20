# KasirKu UMKM — Aplikasi Kasir untuk UMKM

Website kasir digital untuk UMKM, lengkap dengan sistem login dan
manajemen kasir (produk, transaksi/POS, dan laporan penjualan).

## Cara Menjalankan

1. Extract folder ini.
2. Buka file **`index.html`** langsung dua kali klik (pakai browser: Chrome/Edge/Firefox).
3. Tidak perlu install apa pun — semua sudah jalan langsung di browser (HTML, CSS, JavaScript murni).

## Login ke Dashboard

- Klik tombol **Login** di navbar.
- Akun **Admin** (akses penuh): username `admin`, password `admin123`
- Akun **Kasir** (akses terbatas — hanya Kasir, Pelanggan, Laporan): username `kasir1`, password `kasir123`

Data akun, produk, transaksi, dll disimpan otomatis di **localStorage**
browser (tanpa server/database), jadi datanya tetap tersimpan walau
browser ditutup, selama tidak menghapus cache/localStorage.

## Struktur Folder

```
kasirku-umkm/
├── index.html          → Halaman utama (landing page)
├── about.html          → Halaman tentang usaha
├── contact.html        → Halaman kontak
├── demo.html           → Simulasi hitung transaksi (tanpa login)
├── login.html           → Halaman login
├── dashboard.html      → Dashboard manajemen kasir (wajib login)
├── css/
│   └── style.css       → Semua styling web (1 file terpusat)
├── js/
│   ├── script.js       → Script halaman publik (navbar, AI chat, form)
│   ├── auth.js         → Login, session, role, manajemen pengguna
│   └── dashboard.js    → Logika seluruh modul manajemen dashboard
└── images/
    ├── hero.svg         → Ilustrasi halaman utama
    ├── basic.svg         → Ikon paket Basic
    ├── pro.svg           → Ikon paket Pro
    └── premium.svg       → Ikon paket Premium
```

## Daftar Fitur

**Halaman Publik**
- Landing page dengan fitur, AI chat rule-based (13 topik, deteksi kata kunci fleksibel), dan paket harga
- Halaman About & Contact (form kontak simulasi)
- Halaman Demo perhitungan transaksi

**Autentikasi & Pengguna**
- Login dengan validasi username/password
- Role **Admin** (akses penuh) dan **Kasir** (akses terbatas — hanya Kasir, Pelanggan, Laporan)
- Session tersimpan, halaman dashboard otomatis redirect ke login jika belum masuk
- Manajemen Pengguna (khusus admin) — tambah/hapus akun kasir

**Manajemen Kasir (Dashboard, setelah login)**
- **Ringkasan** — kartu statistik: penjualan hari ini, jumlah transaksi, jumlah produk, total stok
- **Kasir (POS)** — filter produk per kategori, pilih pelanggan (opsional), keranjang, bayar, stok otomatis berkurang, struk otomatis muncul & bisa dicetak
- **Produk & Kategori** — kelola kategori produk, tambah/edit/hapus produk, cari produk, indikator stok menipis
- **Pelanggan** — data pelanggan, riwayat total belanja & jumlah transaksi per pelanggan
- **Pengeluaran** (khusus admin) — catat biaya operasional untuk hitung laba
- **Laporan** — filter by rentang tanggal, grafik batang penjualan per hari, total pendapatan, total pengeluaran, estimasi laba, export ke CSV
- **Pengguna** (khusus admin) — kelola akun admin/kasir

## Catatan untuk Pengembangan Lanjutan

Ini adalah versi **front-end (client-side)** menggunakan localStorage,
cocok untuk demo/tugas. Untuk versi produksi sungguhan, data sebaiknya
dipindah ke database (misalnya MySQL) dengan backend (PHP/Node.js/dsb)
agar data bisa diakses dari banyak perangkat dan lebih aman.
