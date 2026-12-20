use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::Post;
use crate::support::{Profile, topic_slug};

pub async fn index() -> laravel::Result<Page> {
    head::merge(Head::new().title("Blog").description(
        "Catatan belajar Athaa Debian seputar presentasi, desain Canva, dasar Python, kerja tim, dan bahasa Inggris.",
    ));

    let posts = Post::query()
        .filter(Post::is_published())
        .order_by(Post::published_at.desc())
        .order_by(Post::id.desc())
        .get()
        .await?;

    Ok(inertia::render("Blog/Index", props! { posts }))
}

pub async fn topic(Params(topic): Params<String>) -> laravel::Result<Page> {
    let target_slug = topic_slug(&topic);
    if target_slug.is_empty() {
        laravel::abort!(404);
    }

    let posts = Post::query()
        .filter(Post::is_published())
        .order_by(Post::published_at.desc())
        .order_by(Post::id.desc())
        .get()
        .await?;

    let active_topic = posts
        .iter()
        .flat_map(|post| post.topics.0.iter())
        .map(|name| name.trim())
        .find(|name| !name.is_empty() && topic_slug(name) == target_slug)
        .map(str::to_string);

    let Some(active_topic) = active_topic else {
        laravel::abort!(404);
    };

    head::merge(
        Head::new()
            .title(format!("Topik: {active_topic} — Blog"))
            .description(format!(
                "Kumpulan tulisan dan catatan belajar seputar {active_topic} oleh Athaa Debian."
            )),
    );

    Ok(inertia::render(
        "Blog/Index",
        props! { posts, activeTopic => active_topic },
    ))
}

pub async fn show(post: Post) -> laravel::Result<Page> {
    if post.published_at.is_none() {
        laravel::abort!(404);
    }

    head::merge(Head::new().title(&post.title).description(&post.excerpt));

    let related_posts = Post::query()
        .filter(Post::is_published())
        .filter(Post::id.ne(post.id))
        .order_by(Post::published_at.desc())
        .order_by(Post::id.desc())
        .limit(3)
        .get()
        .await?;

    let profile = Profile::load().await?;

    Ok(inertia::render(
        "Blog/Show",
        props! { post, relatedPosts => related_posts, profile },
    ))
}
