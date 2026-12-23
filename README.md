# Website Pribadi Athaa Debian

Website portofolio pribadi saya, tersedia di **[athaadeb.fyi](https://athaadeb.fyi)**.

Saya Athaa Debian, siswa SMAS Islam Athirah Makassar yang aktif mengasah kemampuan komunikasi visual lewat Canva, keterampilan presentasi, kerja tim, dasar pemrograman Python, dan penggunaan bahasa Inggris dalam proyek belajar sehari-hari. Pada 2026 saya menjalani Summer Internship Program di Cobden Technical School, Victoria, Australia.

## Isi Website

- **Beranda**: perkenalan singkat dan sorotan terbaru
- **Tentang**: profil, keterampilan, dan tautan sosial
- **Proyek**: kumpulan proyek belajar dan portofolio
- **Blog**: catatan dan tulisan, ditulis dengan Markdown
- **Magang**: dokumentasi Summer Internship Program di Australia
- **Kontak**: formulir pesan untuk menghubungi saya
- **Mode terang/gelap**
- **Panel admin** untuk mengelola beranda, proyek, tulisan blog, pesan masuk, dan tautan sosial

## Teknologi

- [Laravel Rust](https://laravel.com/rust/docs) (beta) sebagai framework backend
- React + TypeScript dengan [Inertia](https://laravel.com/rust/docs/inertia) untuk frontend
- Vite untuk membangun aset
- Cloudflare untuk CDN dan caching

## Menjalankan di Komputer Sendiri

Prasyarat: Rust, Node.js (LTS), dan Git.

```bash
git clone git@github.com:athaadeb/webku.git
cd webku
cp .env.example .env
npm install
```

Isi file `.env` dengan konfigurasi database dan email milikmu, lalu jalankan migrasi sesuai [dokumentasi Laravel Rust](https://laravel.com/rust/docs/migrations).

Untuk menjalankan dalam mode produksi:

```bash
npm install
npm run build:ssr
cargo build --release
laravel migrate
laravel db:seed
./target/release/website-personal
```

Untuk menjalankan service SSR terpisah, jalankan `node bootstrap/ssr/app.js`. Pastikan aset production juga telah dibangun dengan `npm run build:ssr`, bukan hanya `npm run build`.

## Catatan

- Foto di folder `public/images/` merupakan aset deployment yang perlu disediakan pada server atau lingkungan hasil clone agar gambar tampil.
- File `.env` berisi data rahasia dan sengaja tidak diunggah.
- Laravel Rust masih beta, sehingga API-nya bisa berubah sebelum versi 1.0.

## Lisensi

Dibangun di atas Laravel Rust, perangkat lunak open source berlisensi [MIT](LICENSE.md).
