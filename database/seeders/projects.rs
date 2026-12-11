use laravel::db::{self, seeder};
use laravel::model::create;

use crate::models::Project;

#[seeder]
pub async fn projects() -> laravel::Result<()> {
    let items = [
        (
            "mini-game-tangkap-target",
            "Tangkap Target (Mini Game Pointer)",
            "Game Interaktif",
            "Pengembang Game & UI",
            vec!["React", "TypeScript", "Pointer Events"],
            "Mini game refleks berbasis mouse dan touchpad dengan mode tangkap bintang jatuh dan bidik target cepat.",
            "Game interaktif ringan yang dirancang khusus untuk memanfaatkan presisi gerak dan klik mouse maupun touchpad.\n\nTersedia dua mode permainan: **Tangkap Bintang** (menggerakkan penangkap secara halus mengikuti posisi pointer sambil menghindari bom) dan **Bidik Target** (melatih kecepatan klik dan menjaga combo beruntun selama 30 detik). Rekor skor tertinggi disimpan otomatis di browser.",
            true,
            1,
        ),
        (
            "asisten-jadwal-dan-nilai-belajar-python",
            "Asisten Jadwal & Nilai Belajar (CLI Python)",
            "Dasar Python",
            "Pengembang Mandiri",
            vec!["Python", "CLI", "JSON"],
            "Program terminal sederhana berbasis Python untuk menghitung rata-rata nilai tugas dan menyusun target belajar mingguan.",
            "Dibangun sebagai latihan dasar pemrograman Python menggunakan fungsi, list, dictionary, serta penyimpanan data sederhana ke berkas JSON lokal.\n\nPengguna dapat memasukkan nilai per mata pelajaran, melihat ringkasan rata-rata sementara, dan menandai target belajar harian yang sudah selesai untuk membantu persiapan ulangan.",
            true,
            2,
        ),
        (
            "poster-literasi-digital-dwibahasa",
            "Seri Poster & Infografis Literasi Digital Sekolah",
            "Desain Canva",
            "Desainer Visual & Koordinator Tim",
            vec!["Canva", "Kerja Tim", "Bahasa Inggris"],
            "Seri poster edukasi dwibahasa (Indonesia dan Inggris) mengenai keamanan akun, verifikasi informasi, dan etika berkomentar di ruang digital.",
            "Berkolaborasi dengan tim ekstrakurikuler untuk merangkum kebiasaan aman berinternet bagi pelajar ke dalam empat poster berukuran A3 dan format infografis ringkas.\n\nTeks utama ditulis dalam bahasa Indonesia dengan ringkasan istilah kunci berbahasa Inggris agar mudah dipahami sekaligus melatih kosakata teknologi sehari-hari.",
            true,
            3,
        ),
        (
            "english-study-club-flashcard-quiz",
            "Kuis Kosakata & Kartu Diskusi English Study Club",
            "Bahasa Inggris & Python",
            "Fasilitator & Pembuat Kuis",
            vec!["Python", "Bahasa Inggris", "Presentasi"],
            "Skrip kuis kosakata interaktif sederhana dengan Python dan dek kartu topik untuk sesi latihan berbicara bahasa Inggris mingguan.",
            "Dirancang untuk membantu teman sekelas berlatih kosakata dan penyusunan kalimat singkat sebelum sesi diskusi kelompok.\n\nSkrip Python mengacak daftar pertanyaan beserta contoh kalimatnya, sementara slide pendamping di Canva menampilkan petunjuk visual agar anggota klub lebih percaya diri saat tampil berbicara.",
            false,
            4,
        ),
    ];

    if let Some(old_project) = Project::query()
        .filter(Project::slug.eq("deck-presentasi-karya-ilmiah-remaja"))
        .first()
        .await?
    {
        old_project.delete().await?;
    }

    for (slug, title, category, role, tools, summary, description, is_featured, sort_order) in items {
        let tools = db::Json(tools.into_iter().map(String::from).collect());

        Project::update_or_create(
            Project::slug.eq(slug),
            create!(Project {
                title,
                category,
                role,
                tools,
                summary,
                description,
                project_url: None::<String>,
                is_featured,
                sort_order,
                ..
            }),
        )
        .await?;
    }

    Ok(())
}
