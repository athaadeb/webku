use laravel::db;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::SiteProfile;
use crate::support::{NavData, Profile, Skill};

#[laravel::input]
pub struct SkillForm {
    #[validate(
        required.message("Nama keahlian wajib diisi."),
        max_length(80).message("Nama keahlian maksimal :max karakter.")
    )]
    pub name: String,
    #[validate(
        required.message("Kategori wajib diisi."),
        max_length(80).message("Kategori maksimal :max karakter.")
    )]
    pub category: String,
    #[validate(
        required.message("Deskripsi wajib diisi."),
        max_length(300).message("Deskripsi maksimal :max karakter.")
    )]
    pub description: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct HomepageForm {
    #[validate(
        required.message("Nama wajib diisi."),
        max_length(120).message("Nama maksimal :max karakter.")
    )]
    pub name: String,
    #[validate(
        required.message("Peran wajib diisi."),
        max_length(80).message("Peran maksimal :max karakter.")
    )]
    pub role: String,
    #[validate(
        required.message("Lokasi wajib diisi."),
        max_length(80).message("Lokasi maksimal :max karakter.")
    )]
    pub location: String,
    #[validate(
        required.message("Tagline wajib diisi."),
        max_length(240).message("Tagline maksimal :max karakter.")
    )]
    pub tagline: String,
    #[validate(
        required.message("Ringkasan wajib diisi."),
        max_length(1200).message("Ringkasan maksimal :max karakter.")
    )]
    pub summary: String,
    #[validate(
        required.message("Path foto profil wajib diisi."),
        max_length(255).message("Path foto profil maksimal :max karakter.")
    )]
    pub portrait: String,
    #[serde(default)]
    #[validate(max_items(10), each(required, max_length(900)))]
    pub bio: Vec<String>,
    #[serde(default)]
    #[validate(max_items(12), each(required, max_length(80)))]
    pub interests: Vec<String>,
    #[serde(default)]
    #[validate(max_items(12))]
    pub skills: Vec<SkillForm>,
}

pub async fn edit() -> laravel::Result<Page> {
    head::merge(Head::new().title("Kelola Beranda"));

    let profile = Profile::load().await?;

    Ok(inertia::render("Admin/Homepage", props! { profile }))
}

pub async fn update(Valid(form): Valid<HomepageForm>) -> laravel::Result<Redirect> {
    let portrait = form.portrait.trim();
    if !portrait.starts_with("/images/")
        || portrait.contains("..")
        || portrait.contains('\\')
        || portrait.contains('?')
        || portrait.contains('#')
    {
        invalid!(portrait => "Foto profil harus menggunakan path aset lokal yang aman.");
    }

    let relative_path = portrait.trim_start_matches('/');
    if !std::path::Path::new("public").join(relative_path).is_file() {
        invalid!(portrait => "Foto profil tidak ditemukan di folder public/images.");
    }

    let bio = db::Json(form.bio);
    let interests = db::Json(form.interests);
    let skills = db::Json(
        form.skills
            .into_iter()
            .map(|skill| Skill {
                name: skill.name,
                category: skill.category,
                description: skill.description,
            })
            .collect::<Vec<_>>(),
    );

    match SiteProfile::query().first().await? {
        Some(mut profile) => {
            update!(profile {
                name: form.name,
                role: form.role,
                location: form.location,
                tagline: form.tagline,
                summary: form.summary,
                portrait: form.portrait,
                bio,
                interests,
                skills,
            })
            .await?;
        }
        None => {
            create!(SiteProfile {
                name: form.name,
                role: form.role,
                location: form.location,
                tagline: form.tagline,
                summary: form.summary,
                portrait: form.portrait,
                bio,
                interests,
                skills,
            })
            .await?;
        }
    }

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/beranda").with("status", "Konten beranda berhasil disimpan."))
}
