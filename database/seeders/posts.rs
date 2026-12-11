use laravel::db::{self, seeder};
use laravel::model::create;
use laravel::time::{Dates, ToSpan};

use crate::models::Post;

#[seeder]
pub async fn posts() -> laravel::Result<()> {
    let now = laravel::now();

    let items = [
        (
            "menyusun-slide-presentasi-jelas-dengan-canva",
            "Menyusun Slide Presentasi yang Jelas dengan Canva",
            "Presentasi & Desain",
            4,
            now.minus(21.days()),
            "Bagaimana memadatkan materi tugas sekolah ke dalam slide yang ringkas, mudah dibaca dari bangku belakang, dan nyaman dipresentasikan.",
            "Kesalahan paling sering saat membuat slide presentasi di sekolah adalah menempelkan satu paragraf penuh dari dokumen ke layar. Akibatnya audiens sibuk membaca teks panjang, bukan mendengarkan penjelasan pembicara.\n\nSaat mendesain di Canva, saya membiasakan aturan satu gagasan utama per slide. Gunakan ukuran huruf minimal 24 pt untuk isi, batasi dua hingga tiga warna utama, dan sisakan ruang kosong agar mata audiens langsung tertuju pada poin penting.\n\nSebelum hari presentasi, lakukan latihan singkat dengan timer bersama teman kelompok. Saat slide hanya berisi kata kunci dan diagram sederhana, penyampaian lisan terasa jauh lebih natural.",
        ),
        (
            "catatan-pertama-belajar-dasar-python-sebagai-pelajar",
            "Catatan Pertama Belajar Dasar Python sebagai Pelajar",
            "Dasar Python",
            5,
            now.minus(14.days()),
            "Pengalaman memahami variabel, percabangan if-else, perulangan, dan membuat program terminal kecil yang langsung berguna untuk belajar.",
            "Memulai belajar pemrograman sering terasa membingungkan jika hanya membaca teori tanpa mencoba mengetik kode sendiri. Dengan Python, sintaksnya relatif mudah dibaca sehingga pelajar bisa fokus memahami logika masalah.\n\nLatihan pertama yang paling membantu bagi saya adalah membuat kalkulator rata-rata nilai tugas dan pengingat jadwal belajar di terminal. Dari proyek kecil ini, saya belajar mengapa validasi input dan penamaan variabel yang jelas sangat penting.\n\nSetiap kali menemui pesan error, membaca baris kesalahan dari bawah ke atas membuat proses perbaikan jauh lebih cepat dibanding menebak-nebak.",
        ),
        (
            "cara-kerja-tim-tugas-kelompok-selesai-tepat-waktu",
            "Cara Kerja Tim di Tugas Kelompok Agar Selesai Tepat Waktu",
            "Kerja Tim",
            3,
            now.minus(8.days()),
            "Pembagian peran yang jelas, tenggat mini, dan komunikasi terbuka membuat pengerjaan proyek sekolah bersama tim terasa jauh lebih ringan.",
            "Dalam proyek kelompok, pekerjaan sering menumpuk di satu atau dua orang saja karena pembagian tugas di awal kurang spesifik. Menentukan siapa yang merangkum materi, siapa yang mendesain di Canva, dan siapa yang menyunting hasil akhir membantu semua anggota bergerak sejajar.\n\nTrik sederhana yang selalu kami pakai adalah menetapkan tenggat mini dua hari sebelum hari pengumpulan. Sisa waktu tersebut dipakai untuk memeriksa konsistensi isi dan latihan presentasi.\n\nKerja tim yang baik bukan berarti semua orang harus mengerjakan hal yang sama, melainkan saling melengkapi dan jujur memberi kabar bila ada bagian yang tersendat.",
        ),
        (
            "membiasakan-bahasa-inggris-lewat-proyek-kecil",
            "Membiasakan Bahasa Inggris Lewat Catatan dan Proyek Kecil",
            "Bahasa Inggris",
            4,
            now.minus(3.days()),
            "Mengapa menulis ringkasan singkat, label desain, dan latihan kuis kosakata membantu bahasa Inggris terasa lebih akrab dalam keseharian.",
            "Belajar bahasa Inggris tidak selalu harus menunggu jam pelajaran di kelas. Saat mengerjakan poster edukasi atau membaca dokumentasi dasar Python, kita sebenarnya terus bertemu istilah bahasa Inggris yang nyata dipakai.\n\nSaya membiasakan mencatat 5 sampai 10 kosakata baru setiap pekan beserta contoh kalimat pendek yang relevan dengan topik sekolah atau teknologi, lalu mengujinya kembali lewat kuis terminal sederhana.\n\nKebiasaan kecil yang konsisten membuat kita lebih percaya diri ketika harus menjelaskan ide atau membaca sumber belajar berbahasa Inggris.",
        ),
    ];

    for (slug, title, topic, reading_minutes, published_at, excerpt, body) in items {
        Post::update_or_create(
            Post::slug.eq(slug),
            create!(Post {
                title,
                topics: db::Json(vec![topic.to_string()]),
                reading_minutes,
                published_at: Some(published_at.timestamp()),
                excerpt,
                body,
                ..
            }),
        )
        .await?;
    }

    Ok(())
}
