use laravel::db;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::Project;
use crate::support::NavData;

#[laravel::input(fills = Project)]
#[validate(authenticated)]
pub struct ProjectForm {
    #[validate(
        required.message("Judul wajib diisi."),
        max_length(150).message("Judul maksimal :max karakter.")
    )]
    pub title: String,
    #[validate(
        required.message("Slug wajib diisi."),
        max_length(150).message("Slug maksimal :max karakter.")
    )]
    pub slug: String,
    #[validate(
        required.message("Kategori wajib diisi."),
        max_length(100).message("Kategori maksimal :max karakter.")
    )]
    pub category: String,
    #[validate(
        required.message("Ringkasan wajib diisi."),
        max_length(255).message("Ringkasan maksimal :max karakter.")
    )]
    pub summary: String,
    #[validate(required.message("Deskripsi wajib diisi."))]
    pub description: String,
    #[validate(
        required.message("Peran wajib diisi."),
        max_length(150).message("Peran maksimal :max karakter.")
    )]
    pub role: String,
    #[fill(skip)]
    #[validate(
        required.message("Daftar tools wajib diisi."),
        max_length(500).message("Daftar tools maksimal :max karakter.")
    )]
    pub tools: String,
    #[validate(max_length(255).message("URL proyek maksimal :max karakter."))]
    pub project_url: Option<String>,
    #[serde(default)]
    pub is_featured: bool,
    #[serde(default)]
    pub sort_order: i32,
}

pub async fn index() -> laravel::Result<Page> {
    head::merge(Head::new().title("Kelola Proyek"));

    let projects = Project::query()
        .order_by(Project::sort_order.asc())
        .order_by(Project::id.asc())
        .get()
        .await?;

    Ok(inertia::render("Admin/Projects/Index", props! { projects }))
}

pub async fn create() -> Page {
    head::merge(Head::new().title("Tambah Proyek"));

    inertia::render("Admin/Projects/Form", props! { project => Option::<Project>::None })
}

pub async fn store(Valid(form): Valid<ProjectForm>) -> laravel::Result<Redirect> {
    ensure_unique_slug(&form.slug, None).await?;

    let tools = parse_tools(&form.tools);
    let project_url = normalize_url(form.project_url.clone());

    create!(Project {
        tools,
        project_url,
        ..form
    })
    .await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/proyek").with("status", "Proyek berhasil ditambahkan."))
}

pub async fn edit(project: Project) -> Page {
    head::merge(Head::new().title("Ubah Proyek"));

    inertia::render("Admin/Projects/Form", props! { project })
}

pub async fn update(mut project: Project, Valid(form): Valid<ProjectForm>) -> laravel::Result<Redirect> {
    ensure_unique_slug(&form.slug, Some(project.id)).await?;

    let tools = parse_tools(&form.tools);
    let project_url = normalize_url(form.project_url.clone());

    update!(project {
        tools,
        project_url,
        ..form
    })
    .await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/proyek").with("status", "Proyek berhasil diperbarui."))
}

pub async fn destroy(project: Project) -> laravel::Result<Redirect> {
    let title = project.title.clone();

    project.delete().await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/proyek").with("status", format!("Proyek \"{title}\" dihapus.")))
}

async fn ensure_unique_slug(slug: &str, ignore: Option<i64>) -> laravel::Result<()> {
    let taken = match ignore {
        Some(id) => {
            Project::query()
                .filter(Project::slug.eq(slug))
                .filter(Project::id.ne(id))
                .exists()
                .await?
        }
        None => Project::query().filter(Project::slug.eq(slug)).exists().await?,
    };

    if taken {
        invalid!(slug => "Slug sudah dipakai proyek lain.");
    }

    Ok(())
}

fn normalize_url(url: Option<String>) -> Option<String> {
    url.map(|url| url.trim().to_owned()).filter(|url| !url.is_empty())
}

fn parse_tools(input: &str) -> db::Json<Vec<String>> {
    db::Json(
        input
            .split(',')
            .map(str::trim)
            .filter(|tool| !tool.is_empty())
            .map(String::from)
            .collect(),
    )
}
