use laravel::db;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::models::Post;
use crate::support::NavData;

#[laravel::input(fills = Post)]
#[validate(authenticated)]
pub struct PostForm {
    #[validate(
        required.message("Judul wajib diisi."),
        max_length(180).message("Judul maksimal :max karakter.")
    )]
    pub title: String,
    #[validate(
        required.message("Slug wajib diisi."),
        max_length(180).message("Slug maksimal :max karakter.")
    )]
    pub slug: String,
    #[fill(skip)]
    #[validate(
        required.message("Minimal satu topik."),
        min_items(1).message("Minimal satu topik."),
        max_items(5).message("Maksimal 5 topik."),
        distinct.message("Topik tidak boleh duplikat."),
        each(required, max_length(100).message("Topik maksimal :max karakter."))
    )]
    pub topics: Vec<String>,
    #[validate(
        required.message("Ringkasan wajib diisi."),
        max_length(500).message("Ringkasan maksimal :max karakter.")
    )]
    pub excerpt: String,
    #[validate(required.message("Isi tulisan wajib diisi."))]
    pub body: String,
    #[validate(
        min_value(1).message("Waktu baca minimal :min menit."),
        max_value(120).message("Waktu baca maksimal :max menit.")
    )]
    pub reading_minutes: i32,
    #[fill(skip)]
    #[validate(
        required.message("Status wajib diisi."),
        one_of(["draft", "published"]).message("Status harus draft atau published.")
    )]
    pub status: String,
}

pub async fn index() -> laravel::Result<Page> {
    head::merge(Head::new().title("Kelola Blog"));

    let posts = Post::query()
        .order_by(Post::created_at.desc())
        .order_by(Post::id.desc())
        .get()
        .await?;

    let topic_options = topic_options(&posts);

    Ok(inertia::render("Admin/Posts/Index", props! { posts, topic_options }))
}

pub async fn create() -> laravel::Result<Page> {
    head::merge(Head::new().title("Tambah Tulisan"));

    let topic_options = topic_options(&Post::query().get().await?);

    Ok(inertia::render(
        "Admin/Posts/Form",
        props! { post => Option::<Post>::None, topic_options },
    ))
}

pub async fn store(Valid(form): Valid<PostForm>) -> laravel::Result<Redirect> {
    ensure_unique_slug(&form.slug, None).await?;

    let published_at = published_at(&form.status, None);
    let topics = db::Json(form.topics.clone());

    create!(Post {
        published_at,
        topics,
        ..form
    })
    .await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/blog").with("status", "Tulisan berhasil ditambahkan."))
}

pub async fn edit(post: Post) -> laravel::Result<Page> {
    head::merge(Head::new().title("Ubah Tulisan"));

    let topic_options = topic_options(&Post::query().get().await?);

    Ok(inertia::render("Admin/Posts/Form", props! { post, topic_options }))
}

pub async fn update(mut post: Post, Valid(form): Valid<PostForm>) -> laravel::Result<Redirect> {
    ensure_unique_slug(&form.slug, Some(post.id)).await?;

    let published_at = published_at(&form.status, post.published_at);
    let topics = db::Json(form.topics.clone());

    update!(post {
        published_at,
        topics,
        ..form
    })
    .await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/blog").with("status", "Tulisan berhasil diperbarui."))
}

pub async fn destroy(post: Post) -> laravel::Result<Redirect> {
    let title = post.title.clone();

    post.delete().await?;

    NavData::invalidate().await?;

    Ok(Redirect::to("/admin/blog").with("status", format!("Tulisan \"{title}\" dihapus.")))
}

fn topic_options(posts: &[Post]) -> Vec<String> {
    let mut topics: Vec<String> = posts.iter().flat_map(|post| post.topics.0.iter().cloned()).collect();

    topics.sort_by_key(|topic| topic.to_lowercase());
    topics.dedup_by(|a, b| a.eq_ignore_ascii_case(b));

    topics
}

async fn ensure_unique_slug(slug: &str, ignore: Option<i64>) -> laravel::Result<()> {
    let taken = match ignore {
        Some(id) => {
            Post::query()
                .filter(Post::slug.eq(slug))
                .filter(Post::id.ne(id))
                .exists()
                .await?
        }
        None => Post::query().filter(Post::slug.eq(slug)).exists().await?,
    };

    if taken {
        invalid!(slug => "Slug sudah dipakai tulisan lain.");
    }

    Ok(())
}

fn published_at(status: &str, current: Option<Timestamp>) -> Option<Timestamp> {
    if status == "published" {
        Some(current.unwrap_or_else(|| laravel::now().timestamp()))
    } else {
        None
    }
}
