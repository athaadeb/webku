use laravel::cache;
use laravel::db;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::SiteProfile;
use crate::support::Profile;

#[laravel::input]
#[validate(authenticated)]
pub struct ThemeForm {
    #[validate(
        required.message("Tema wajib dipilih."),
        one_of(["clean", "dark", "acid"]).message("Tema tidak dikenal.")
    )]
    pub theme: String,
}

pub async fn edit() -> laravel::Result<Page> {
    head::merge(Head::new().title("Tampilan"));

    let theme = SiteProfile::query()
        .first()
        .await?
        .map(|profile| profile.theme)
        .unwrap_or_else(|| "clean".to_string());

    Ok(inertia::render("Admin/Appearance", props! { theme }))
}

pub async fn update(Valid(form): Valid<ThemeForm>) -> laravel::Result<Redirect> {
    match SiteProfile::query().first().await? {
        Some(mut profile) => {
            update!(profile { theme: form.theme }).await?;
        }
        None => {
            let defaults = Profile::athaa();

            create!(SiteProfile {
                name: defaults.name,
                role: defaults.role,
                location: defaults.location,
                tagline: defaults.tagline,
                summary: defaults.summary,
                portrait: defaults.portrait,
                bio: db::Json(defaults.bio),
                interests: db::Json(defaults.interests),
                skills: db::Json(defaults.skills),
                theme: form.theme,
            })
            .await?;
        }
    }

    cache::forget("nav:data:v2").await?;

    Ok(Redirect::to("/admin/tampilan").with("status", "Tema default berhasil disimpan."))
}
