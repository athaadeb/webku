use laravel::db::{self, seeder};
use laravel::model::create;

use crate::models::Post;

#[seeder]
pub async fn ssr_post() -> laravel::Result<()> {
    Post::update_or_create(
        Post::slug.eq("mengaktifkan-ssr-laravel-rust"),
        create!(Post {
            title: "Mengaktifkan SSR di Website Laravel Rust Agar Konten Terbaca Tanpa JavaScript",
            topics: db::Json(vec!["Pengembangan Web".to_string()]),
            reading_minutes: 6,
            published_at: None,
            excerpt: "Catatan mengaktifkan server-side rendering Inertia di website Laravel Rust: dari HTML yang hanya berisi metadata menjadi halaman utuh yang bisa dibaca crawler, fetcher, dan pengunjung tanpa menunggu JavaScript.",
            body: r#"Selama beberapa waktu, website ini mengirim HTML yang isinya hampir kosong. Judul dan meta description sudah benar, tetapi isi halaman baru muncul setelah JavaScript selesai dijalankan.

Akibatnya, alat seperti `curl`, fetcher AI, dan sebagian crawler hanya melihat metadata. Mereka tidak menemukan teks, tautan, atau struktur halaman di dalam body.

## Kenapa bisa terjadi

Website ini memakai Inertia dan React. Tanpa server-side rendering, server hanya mengirim kerangka halaman:

```html
<div id="app"></div>
```

Data halaman disimpan di dalam `<script type="application/json" data-page="app">`. Browser kemudian menjalankan bundle JavaScript, merender React, dan baru setelah itu mengisi `<div id="app">`.

Pola ini nyaman untuk aplikasi interaktif, tetapi kurang ramah untuk pembaca yang tidak mengeksekusi JavaScript.

## Apa yang diubah

Saya mengaktifkan server-side rendering (SSR) di Laravel for Rust. Sekarang server Node merender komponen React lebih dulu, lalu mengirim HTML yang sudah terisi ke browser.

Perubahan utamanya:

1. Mengaktifkan SSR lewat konfigurasi `INERTIA_SSR=true`.
2. Membangun dua keluaran sekaligus: aset client dan bundle SSR.
3. Menjalankan server SSR di samping aplikasi utama.
4. Mengikat server SSR ke `127.0.0.1` agar tidak terbuka ke publik.
5. Merestart aplikasi agar memakai konfigurasi dan manifest aset yang baru.

Perintah build yang dipakai:

```bash
npm run build:ssr
```

Setelah bundle tersedia, server SSR dijalankan dengan:

```bash
node bootstrap/ssr/app.js
```

Aplikasi utama tetap berjalan seperti biasa. Jika server SSR tidak tersedia, Laravel otomatis kembali ke rendering di browser, jadi halaman tidak langsung rusak.

## Hasilnya

HTML mentah sekarang sudah berisi konten:

```html
<div data-server-rendered="true" id="app">
  ...
  <h1>...</h1>
  ...
</div>
```

Beberapa hal yang saya verifikasi:

- Judul, deskripsi, dan meta Open Graph tetap hanya muncul satu kali.
- Halaman beranda, tentang, magang, proyek, blog, dan kontak semuanya merender body.
- Artikel blog juga terkirim lengkap, bukan hanya kerangka halaman.
- `curl` dan fetcher teks sekarang bisa membaca isi halaman tanpa menjalankan JavaScript.
- Server SSR merespons health check dan tidak mencatat error render.

## Catatan untuk deploy berikutnya

SSR menambah satu proses yang harus ikut dijalankan. Saat deploy, urutannya kira-kira:

1. Pasang dependensi.
2. Jalankan `npm run build:ssr`.
3. Pastikan proses SSR aktif.
4. Restart aplikasi utama.

Bundle SSR tidak disimpan di git, jadi harus dibangun di server. Konfigurasi `INERTIA_SSR` juga perlu di-set di environment server karena file `.env` tidak ikut ter-commit.

Yang penting, tidak ada kredensial atau nilai rahasia yang perlu ditulis di sini. Konfigurasi yang dibahas hanya sakelar fitur dan perintah build.

Dengan SSR aktif, website ini tidak lagi bergantung pada JavaScript untuk menampilkan konten utama. Itu membuat halaman lebih mudah dibaca, dibagikan, dan diindeks."#,
            ..
        }),
    )
    .await?;

    Ok(())
}
