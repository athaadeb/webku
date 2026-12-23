use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::SocialLink;
use crate::support::NavData;

#[laravel::input]
#[validate(authenticated)]
pub struct SocialLinkForm {
    #[validate(
        required.message("Platform wajib dipilih."),
        one_of([
            "instagram",
            "x",
            "github",
            "linkedin",
            "youtube",
            "tiktok",
            "facebook",
            "email",
            "website",
            "other"
        ])
        .message("Platform tidak dikenal.")
    )]
    pub platform: String,
    #[validate(
        required.message("Label wajib diisi."),
        max_length(80).message("Label maksimal :max karakter.")
    )]
    pub label: String,
    #[validate(
        required.message("URL atau alamat wajib diisi."),
        max_length(255).message("URL maksimal :max karakter.")
    )]
    pub url: String,
    #[validate(max_length(120).message("Handle maksimal :max karakter."))]
    pub handle: Option<String>,
    #[serde(default)]
    pub sort_order: i32,
}

pub async fn index() -> laravel::Result<Page> {
    head::merge(Head::new().title("Kelola Sosial Media"));

    let links = SocialLink::query()
        .order_by(SocialLink::sort_order.asc())
        .order_by(SocialLink::id.asc())
        .get()
        .await?;

    Ok(inertia::render("Admin/Social/Index", props! { links }))
}

pub async fn create() -> Page {
    head::merge(Head::new().title("Tambah Tautan Sosial"));

    inertia::render("Admin/Social/Form", props! { link => Option::<SocialLink>::None })
}

pub async fn store(Valid(form): Valid<SocialLinkForm>) -> laravel::Result<Redirect> {
    let url = normalize_url(&form.platform, &form.url);
    let handle = normalize_handle(form.handle);

    create!(SocialLink {
        platform: form.platform,
        label: form.label,
        url,
        handle,
        sort_order: form.sort_order,
    })
    .await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/sosial").with("status", "Tautan sosial berhasil ditambahkan."))
}

pub async fn edit(link: SocialLink) -> Page {
    head::merge(Head::new().title("Ubah Tautan Sosial"));

    inertia::render("Admin/Social/Form", props! { link })
}

pub async fn update(mut link: SocialLink, Valid(form): Valid<SocialLinkForm>) -> laravel::Result<Redirect> {
    let url = normalize_url(&form.platform, &form.url);
    let handle = normalize_handle(form.handle);

    update!(link {
        platform: form.platform,
        label: form.label,
        url,
        handle,
        sort_order: form.sort_order,
    })
    .await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/sosial").with("status", "Tautan sosial berhasil diperbarui."))
}

pub async fn destroy(link: SocialLink) -> laravel::Result<Redirect> {
    let label = link.label.clone();

    link.delete().await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/sosial").with("status", format!("Tautan \"{label}\" dihapus.")))
}

fn normalize_handle(handle: Option<String>) -> Option<String> {
    handle
        .map(|handle| handle.trim().to_owned())
        .filter(|handle| !handle.is_empty())
}

fn normalize_url(platform: &str, input: &str) -> String {
    let value = input.trim();

    if value.starts_with("http://") || value.starts_with("https://") || value.starts_with("mailto:") {
        return value.to_owned();
    }

    if platform == "email" {
        return format!("mailto:{value}");
    }

    if let Some(handle) = value.strip_prefix('@') {
        let base = match platform {
            "instagram" => "https://instagram.com/",
            "x" => "https://x.com/",
            "github" => "https://github.com/",
            "linkedin" => "https://linkedin.com/in/",
            "youtube" => "https://youtube.com/@",
            "tiktok" => "https://tiktok.com/@",
            "facebook" => "https://facebook.com/",
            _ => return format!("https://{handle}"),
        };

        return format!("{base}{handle}");
    }

    format!("https://{value}")
}
