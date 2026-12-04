# KantinFast

Aplikasi demo pemesanan makanan kantin kampus untuk proyek mata kuliah **Interaksi Manusia dan Komputer (IMK)**. Mahasiswa dapat memilih stan, memesan makanan, memantau status pesanan, dan melihat riwayat — semuanya tanpa antre.

> **Catatan penting:** proyek ini adalah prototipe front-end. Tidak ada server, database, atau pembayaran sungguhan. Seluruh data disimpan di `localStorage` browser.

## Fitur

- **Login & daftar akun** dengan NIM sebagai identitas masuk.
- **Akun demo khusus audit** dengan tombol simulasi status; akun pelanggan dibuat sendiri lewat tombol **Daftar**.
- **Profil otomatis** terisi dari akun yang sedang login (NIM tidak dapat diubah).
- **Pilih stan & menu** dengan pencarian, kategori, dan keranjang per stan.
- **Keranjang** dengan ubah jumlah, hapus item, waktu ambil, dan catatan pesanan.
- **Form identitas** yang otomatis terisi dari profil.
- **Pembayaran Tunai atau QRIS** dengan QR code yang bisa dipindai (bukan transaksi nyata).
- **Tiket antrean** dengan status real-time: Diterima → Sedang Dimasak → Siap Diambil.
- **Notifikasi siap diambil** berupa pop-up dan bunyi lonceng saat status pesanan berubah menjadi “Siap Diambil”.
- **Riwayat per akun** dengan fitur “Lihat Tiket” dan “Pesan Lagi”.
- **Mode demo** untuk memajukan status pesanan secara manual (khusus akun Demo).
- **Reset data demo** dari halaman Profil (khusus akun Demo).
- **Responsif** untuk ponsel dan desktop, dengan dukungan keyboard serta focus trap pada dialog.

## Akun Demo

Aplikasi otomatis menyiapkan satu akun demo khusus audit. **Kredensial akun demo diberikan langsung oleh penguji dan tidak ditampilkan di halaman login.**

Akun demo punya tombol simulasi status di halaman tiket.

**Akun pelanggan tidak dibuat otomatis.** Pengguna atau auditor membuat akun sendiri lewat tombol **Daftar**. Akun tersebut otomatis mendapat role **Pelanggan**: status pesanan mengikuti waktu nyata dan tidak ada tombol simulasi.

Perbedaan waktu:

| Role | Ambil Sekarang | 15 Menit Lagi |
| --- | --- | --- |
| Demo | ±45 detik (bisa dipercepat tombol simulasi) | ±15 menit (bisa dipercepat tombol simulasi) |
| Pelanggan | ±5 menit | benar-benar ±15 menit |

## Cara Menjalankan

Prasyarat: **Node.js 20.19+ atau 22.12+** dan npm (dibutuhkan Vite 7).

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite (biasanya `http://localhost:5173`).

### Build produksi

```bash
npm run build
npm run preview
```

### Pemeriksaan kode

```bash
npm run typecheck
npm run lint
```

## Alur Demo 5 Menit

1. Buka halaman login, masuk dengan akun **Demo** yang diberikan penguji. Untuk mencoba sebagai pelanggan, klik **Daftar** dan buat akun sendiri.
2. Pilih salah satu stan dan tambahkan menu ke keranjang.
3. Buka keranjang, pilih waktu ambil, lalu lanjut ke identitas.
4. Pilih pembayaran **Tunai** atau **QRIS**. Jika memilih QRIS, QR pembayaran langsung muncul dan nominalnya mengikuti total.
5. Konfirmasi pesanan dan tunjukkan tiket antrean. QRIS juga tetap terlihat di halaman tiket.
6. Status berubah otomatis:
   - **Akun Demo:** “Ambil Sekarang” ±45 detik, “15 Menit Lagi” ±15 menit.
   - **Akun Pelanggan:** “Ambil Sekarang” ±5 menit, “15 Menit Lagi” benar-benar ±15 menit.
7. Untuk akun **Demo**, gunakan tombol **“Simulasikan Status Berubah”** di halaman tiket agar tidak perlu menunggu.
8. Untuk akun **Pelanggan**, tombol simulasi tidak muncul.
9. Buka **Riwayat** untuk melihat tiket lama dan mencoba **Pesan Lagi**.
10. Buka **Profil** untuk mengubah nama/WhatsApp. Reset data demo hanya muncul untuk akun Demo.

## Penyimpanan Data (localStorage)

| Key | Isi |
| --- | --- |
| `kantinfast_accounts` | Daftar akun (nama, NIM, WhatsApp, role, hash password) |
| `kantinfast_session` | NIM akun yang sedang login |
| `kantinfast_demo_seed_v3` | Penanda akun Demo sudah dibuat |
| `kantinfast_orders` | Semua pesanan di perangkat ini |
| `kantinfast_history_<nim>` | Riwayat pesanan milik akun tertentu |
| `kantinfast_last_order_<nim>` | Kode antrean terakhir milik akun tertentu |

Data bersifat **per browser/perangkat**. Menghapus data situs juga akan menghapus akun dan riwayat.

## Batasan & Catatan Keamanan

- Tidak ada backend; data hanya ada di browser pengguna.
- Password disamarkan dengan hash demo (FNV-1a + salt), **bukan** algoritma produksi seperti bcrypt/Argon2. Jangan gunakan untuk data nyata.
- Pembayaran (tunai/QRIS) hanya simulasi. QR code QRIS berisi teks demo dan **tidak** memproses transaksi sungguhan.
- Status pesanan dihitung dari waktu pembuatan pesanan, bukan dikendalikan dapur sungguhan.
- Tombol simulasi status hanya tersedia untuk akun dengan role **Demo**. Akun **Pelanggan** harus menunggu waktu sebenarnya. Pembatasan ini bersifat UI; data localStorage tetap bisa dimodifikasi lewat DevTools seperti biasa.
- Kode antrean dibuat unik di perangkat yang sama (`KF-100` sampai `KF-999`).
- Sesi login tidak memakai token atau enkripsi; ini murni untuk kebutuhan demo kelas.
- Notifikasi suara memakai Web Audio API. Browser dapat memblokir bunyi jika belum ada interaksi pengguna dengan halaman; pop-up tetap muncul.

## Struktur Proyek

```
src/
├── components/       # Komponen UI (keranjang, dialog, navigasi, dsb.)
├── lib/
│   ├── auth.ts       # Akun, hash demo, sesi, akun demo
│   ├── data.ts       # Data stan dan menu
│   ├── orders.ts     # CRUD pesanan + kode antrean unik
│   ├── simulation.ts # Aturan waktu simulasi status
│   ├── types.ts      # Tipe TypeScript bersama
│   └── useFocusTrap.ts
├── pages/            # Halaman aplikasi (Auth, Home, Menu, Tracking, Riwayat, Profil)
├── store.tsx         # State global + Provider
├── store-context.ts  # Context dan hook useApp
└── App.tsx           # Gerbang login + timer status global
```

## Teknologi

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Lucide React (ikon)

## Lisensi

Dibuat untuk keperluan pembelajaran. Bebas digunakan dan dimodifikasi untuk tugas kuliah.
