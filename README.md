# eqsvsall

Alat web untuk mengirim magic link verifikasi ke email akun Alight Motion milik sendiri, lalu memeriksa status premium akun itu lewat API resmi Alight Motion. Tiga langkah: masukkan email → tempel link dari inbox → lihat hasil verifikasi.

## Tampilan

Didesain ulang dengan tema **soft brutalism**: border tebal dan bayangan keras khas neobrutalist, tapi sudut dibulatkan dan warnanya dilembutkan (linen, emas, hijau, biru, koral) alih-alih hitam-putih-saturasi penuh.

## Menjalankan secara lokal

**Prasyarat:** Node.js

1. Install dependensi:
   ```
   npm install
   ```
2. Jalankan:
   ```
   npm run dev
   ```

## Struktur

| Folder | Isi |
| --- | --- |
| `app/` | Halaman Next.js App Router dan API route (`send-link`, `verify-link`, `stats`). |
| `components/` | Navbar, kartu verifikasi, riwayat, terminal log, modal disclaimer. |
| `lib/` | Logika autentikasi Firebase/Alight Motion dan statistik. |

## Catatan

Alat ini hanya memverifikasi akun milik pengguna sendiri — link dikirim ke email yang dimasukkan, dan proses verifikasi baru berjalan setelah pengguna menempelkan link yang diterima di inboxnya sendiri.
