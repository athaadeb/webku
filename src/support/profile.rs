use serde::{Deserialize, Serialize};

use crate::models::SiteProfile;

pub const DEFAULT_PORTRAIT: &str = "/images/profile-cobden.webp";

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Skill {
    pub name: String,
    pub category: String,
    pub description: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct Profile {
    pub name: String,
    pub role: String,
    pub location: String,
    pub tagline: String,
    pub summary: String,
    pub portrait: String,
    pub bio: Vec<String>,
    pub skills: Vec<Skill>,
    pub interests: Vec<String>,
    pub theme: String,
}

impl Profile {
    /// Load the editable homepage profile, falling back to the curated defaults
    /// until the admin saves the form for the first time.
    pub async fn load() -> laravel::Result<Self> {
        Ok(SiteProfile::query()
            .first()
            .await?
            .map(|profile| Profile::from_model(&profile))
            .unwrap_or_else(Profile::athaa))
    }

    pub fn from_model(profile: &SiteProfile) -> Self {
        Self {
            name: profile.name.clone(),
            role: profile.role.clone(),
            location: profile.location.clone(),
            tagline: profile.tagline.clone(),
            summary: profile.summary.clone(),
            portrait: profile.portrait.clone(),
            bio: profile.bio.0.clone(),
            skills: profile.skills.0.clone(),
            interests: profile.interests.0.clone(),
            theme: profile.theme.clone(),
        }
    }

    pub fn athaa() -> Self {
        Self {
            name: "Athaa Debian".into(),
            role: "Pelajar".into(),
            location: "Indonesia".into(),
            tagline: "Pelajar yang gemar merancang presentasi visual, belajar dasar Python, dan berkolaborasi dalam proyek tim.".into(),
            summary: "Saya Athaa Debian, seorang pelajar yang aktif mengasah kemampuan komunikasi visual lewat Canva, keterampilan presentasi, kerja tim di tugas sekolah maupun organisasi, dasar pemrograman Python, serta penggunaan bahasa Inggris dalam proyek belajar sehari-hari. Pada 2026 saya menjalani Summer Internship Program di Cobden Technical School, Victoria, Australia.".into(),
            portrait: DEFAULT_PORTRAIT.into(),
            bio: vec![
                "Sebagai pelajar, saya percaya keterampilan teknis dan komunikasi saling melengkapi. Saya menikmati proses mengubah topik pelajaran yang kompleks menjadi ringkasan visual yang mudah dipahami teman sekelas.".into(),
                "Di luar tugas harian sekolah, saya melatih logika pemrograman dengan membangun skrip CLI sederhana menggunakan Python, memperkaya kosakata bahasa Inggris melalui catatan harian dan klub belajar, serta aktif berlatih presentasi kelompok.".into(),
                "Pada Juli–Agustus 2026 saya berkesempatan mengikuti Summer Internship Program di Cobden Technical School, Victoria, Australia. Saya belajar di workshop sekolah, tinggal bersama host family, mengenalkan budaya Indonesia, dan mendokumentasikan seluruh perjalanan dalam sebuah field log selama 20 hari.".into(),
            ],
            skills: vec![
                Skill {
                    name: "Presentasi".into(),
                    category: "Komunikasi".into(),
                    description: "Menyusun alur materi yang runtut, mengelola durasi bicara, dan menyampaikan gagasan dengan jelas di depan kelas.".into(),
                },
                Skill {
                    name: "Kerja Tim".into(),
                    category: "Kolaborasi".into(),
                    description: "Membagi peran secara adil, menjaga komunikasi kelompok tetap terbuka, dan menuntaskan proyek bersama tepat waktu.".into(),
                },
                Skill {
                    name: "Desain Canva".into(),
                    category: "Visual".into(),
                    description: "Membuat slide presentasi, poster edukasi, dan infografis dengan tata letak bersih serta hirarki teks yang mudah dibaca.".into(),
                },
                Skill {
                    name: "Dasar Python".into(),
                    category: "Pemrograman".into(),
                    description: "Memahami variabel, percabangan, perulangan, fungsi, serta menulis program terminal sederhana untuk latihan sehari-hari.".into(),
                },
                Skill {
                    name: "Bahasa Inggris".into(),
                    category: "Bahasa".into(),
                    description: "Membaca sumber belajar berbahasa Inggris, menulis ringkasan dwibahasa, dan berlatih percakapan singkat dalam diskusi.".into(),
                },
            ],
            interests: vec![
                "Desain Slide & Infografis".into(),
                "Pemrograman Python Dasar".into(),
                "Public Speaking & Diskusi".into(),
                "Proyek Kolaborasi Pelajar".into(),
            ],
            theme: "clean".into(),
        }
    }
}
