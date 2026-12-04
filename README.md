# KantinFast

Aplikasi demo pemesanan makanan kantin kampus untuk proyek mata kuliah **Interaksi Manusia dan Komputer (IMK)**. Mahasiswa dapat memilih stan, memesan makanan, memantau status pesanan, dan melihat riwayat — semuanya tanpa antre.

> **Catatan penting:** proyek ini adalah prototipe front-end. Tidak ada server, database, atau pembayaran sungguhan. Seluruh data disimpan di `localStorage` browser.

## Fitur

- **Login & daftar akun** dengan NIM sebagai identitas masuk.
- **Profil otomatis** terisi dari akun yang sedang login (NIM tidak dapat diubah).
- **Pilih stan & menu** dengan pencarian, kategori, dan keranjang per stan.
- **Keranjang** dengan ubah jumlah, hapus item, waktu ambil, dan catatan pesanan.
- **Form identitas** yang otomatis terisi dari profil.
- **Tiket antrean** dengan status real-time: Diterima → Sedang Dimasak → Siap Diambil.
- **Riwayat per akun** dengan fitur “Lihat Tiket” dan “Pesan Lagi”.
- **Mode demo** untuk memajukan status pesanan secara manual.
- **Reset data demo** dari halaman Profil.
- **Responsif** untuk ponsel dan desktop, dengan dukungan keyboard serta focus trap pada dialog.

## Akun Demo

| NIM | Password |
| --- | --- |
| `2310512001` | `kantin123` |

Akun demo dibuat otomatis saat halaman login pertama kali dibuka. Tersedia juga tombol **“Isi otomatis akun demo”**.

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

1. Buka halaman login dan klik **“Isi otomatis akun demo”**, lalu masuk.
2. Pilih salah satu stan dan tambahkan menu ke keranjang.
3. Buka keranjang, pilih waktu ambil, lalu lanjut ke identitas.
4. Konfirmasi pesanan dan tunjukkan tiket antrean.
5. Status berubah otomatis:
   - **Ambil Sekarang:** ±45 detik sampai “Siap Diambil”.
   - **15 Menit Lagi:** ±15 menit (bisa dipercepat lewat tombol **Mode Demo**).
6. Buka **Riwayat** untuk melihat tiket lama dan mencoba **Pesan Lagi**.
7. Buka **Profil** untuk mengubah nama/WhatsApp atau melakukan **Reset Data Demo**.

## Penyimpanan Data (localStorage)

| Key | Isi |
| --- | --- |
| `kantinfast_accounts` | Daftar akun (nama, NIM, WhatsApp, hash password) |
| `kantinfast_session` | NIM akun yang sedang login |
| `kantinfast_demo_seed_v1` | Penanda akun demo sudah dibuat |
| `kantinfast_orders` | Semua pesanan demo |
| `kantinfast_history_<nim>` | Riwayat pesanan milik akun tertentu |
| `kantinfast_last_order_<nim>` | Kode antrean terakhir milik akun tertentu |

Data bersifat **per browser/perangkat**. Menghapus data situs juga akan menghapus akun dan riwayat.

## Batasan & Catatan Keamanan

- Tidak ada backend; data hanya ada di browser pengguna.
- Password disamarkan dengan hash demo (FNV-1a + salt), **bukan** algoritma produksi seperti bcrypt/Argon2. Jangan gunakan untuk data nyata.
- Pembayaran (tunai/QRIS) hanya label di antarmuka; tidak ada transaksi sungguhan.
- Status pesanan disimulasikan dengan timer, bukan dikendalikan dapur sungguhan.
- Kode antrean dibuat unik di perangkat yang sama (`KF-100` sampai `KF-999`).
- Sesi login tidak memakai token atau enkripsi; ini murni untuk kebutuhan demo kelas.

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
