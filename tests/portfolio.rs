use app::models::{Post, Project};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn home_page_renders_profile_featured_projects_and_published_posts(app: Application) -> laravel::Result<()> {
    create!(Project::factory().featured() {
        title: "Dek Presentasi KIR",
        slug: "dek-presentasi-kir",
        sort_order: 1,
    })
    .await?;

    create!(Project::factory() {
        title: "Proyek Tidak Unggulan",
        slug: "proyek-biasa",
        is_featured: false,
        sort_order: 2,
    })
    .await?;

    create!(Post::factory() {
        title: "Catatan Belajar Python",
        slug: "catatan-python",
    })
    .await?;

    create!(Post::factory().draft() {
        title: "Draft Belum Terbit",
        slug: "draft-belum-terbit",
    })
    .await?;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .equals("profile.name", "Athaa Debian")
        .equals("profile.role", "Pelajar")
        .equals("internship.school", "Cobden Technical School")
        .has_count("internship.days", 20)
        .has_count("featuredProjects", 1)
        .first("featuredProjects", |project| {
            project.equals("slug", "dek-presentasi-kir").etc()
        })
        .has_count("recentPosts", 1)
        .first("recentPosts", |post| post.equals("slug", "catatan-python").etc());

    Ok(())
}

#[laravel::test]
async fn about_page_renders_athaa_debian_profile_and_skills(app: Application) -> laravel::Result<()> {
    app.get("/tentang")
        .await
        .assert_ok()
        .assert_inertia()
        .component("About")
        .equals("profile.name", "Athaa Debian")
        .equals("profile.role", "Pelajar")
        .equals("internship.school", "Cobden Technical School")
        .has_count("profile.skills", 5);

    Ok(())
}

#[laravel::test]
async fn internship_page_renders_cobden_field_log(app: Application) -> laravel::Result<()> {
    app.get("/magang")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Internship")
        .equals("internship.title", "Summer Internship Program")
        .equals("internship.school", "Cobden Technical School")
        .equals("internship.country", "Australia")
        .has_count("internship.stats", 4)
        .has_count("internship.weeks", 3)
        .has_count("internship.days", 20)
        .has_count("internship.steps", 5)
        .has_count("internship.gallery", 12)
        .first("internship.days", |day| day.equals("day", 20).etc());

    Ok(())
}

#[laravel::test]
async fn projects_index_and_detail_render_and_missing_slug_returns_404(app: Application) -> laravel::Result<()> {
    let project = create!(Project::factory() {
        title: "Poster Literasi Digital",
        slug: "poster-literasi-digital",
    })
    .await?;

    app.get("/proyek")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Projects/Index")
        .has_count("projects", 1);

    app.get(format!("/proyek/{}", project.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Projects/Show")
        .equals("project.title", "Poster Literasi Digital")
        .equals("project.slug", "poster-literasi-digital")
        .has("relatedProjects");

    app.get("/proyek/proyek-yang-tidak-ada").await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn blog_shows_only_published_posts_and_hides_drafts_and_missing_slugs(app: Application) -> laravel::Result<()> {
    let published = create!(Post::factory() {
        title: "Tips Presentasi Canva",
        slug: "tips-presentasi-canva",
        topics: laravel::db::Json(vec!["Desain Canva".to_string()]),
    })
    .await?;

    let draft = create!(Post::factory().draft() {
        title: "Catatan Internal",
        slug: "catatan-internal",
        topics: laravel::db::Json(vec!["Topik Draft".to_string()]),
    })
    .await?;

    app.get("/blog")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Blog/Index")
        .has_count("posts", 1)
        .first("posts", |post| post.equals("slug", "tips-presentasi-canva").etc());

    app.get("/blog/topik/desain-canva")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Blog/Index")
        .equals("activeTopic", "Desain Canva")
        .has_count("posts", 1);

    app.get("/blog/topik/topik-draft").await.assert_not_found();
    app.get("/blog/topik/tidak-ada").await.assert_not_found();

    app.get(format!("/blog/{}", published.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Blog/Show")
        .equals("post.title", "Tips Presentasi Canva")
        .has("relatedPosts")
        .has("profile");

    app.get(format!("/blog/{}", draft.slug)).await.assert_not_found();

    app.get("/blog/artikel-yang-tidak-ada").await.assert_not_found();

    app.get("/halaman-tidak-ada")
        .await
        .assert_not_found()
        .assert_inertia()
        .component("Error")
        .equals("error.status", 404);

    Ok(())
}
