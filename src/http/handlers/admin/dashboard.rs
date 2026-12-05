use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};

use crate::models::{ContactMessage, Post, Project};
use crate::support::Profile;

#[laravel::auth::page(home)]
pub async fn index() -> laravel::Result<Page> {
    head::merge(Head::new().title("Dashboard Admin"));

    let project_count = Project::query().count().await?;
    let post_count = Post::query().count().await?;
    let draft_count = Post::query().filter(Post::published_at.is_null()).count().await?;
    let message_count = ContactMessage::query().count().await?;

    let recent_posts = Post::query()
        .order_by(Post::created_at.desc())
        .order_by(Post::id.desc())
        .limit(3)
        .get()
        .await?;

    let recent_messages = ContactMessage::query()
        .order_by(ContactMessage::created_at.desc())
        .order_by(ContactMessage::id.desc())
        .limit(3)
        .get()
        .await?;

    let profile = Profile::load().await?;

    Ok(inertia::render(
        "Admin/Dashboard",
        props! { project_count, post_count, draft_count, message_count, recent_posts, recent_messages, profile },
    ))
}
