use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};

use crate::models::{Post, Project};
use crate::support::{Internship, Profile};

pub async fn show() -> laravel::Result<Page> {
    let profile = Profile::load().await?;
    let internship = Internship::cobden();

    head::merge(
        Head::new()
            .exact_title("Athaa Debian — Pelajar & Portofolio Personal")
            .description(profile.tagline.as_str()),
    );

    let featured_projects = Project::query()
        .filter(Project::featured())
        .order_by(Project::sort_order.asc())
        .order_by(Project::id.asc())
        .limit(3)
        .get()
        .await?;

    let recent_posts = Post::query()
        .filter(Post::is_published())
        .order_by(Post::published_at.desc())
        .order_by(Post::id.desc())
        .limit(2)
        .get()
        .await?;

    Ok(inertia::render(
        "Home",
        props! {
            profile,
            internship,
            featuredProjects => featured_projects,
            recentPosts => recent_posts,
        },
    ))
}
