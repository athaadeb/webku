use app::models::{Post, Project};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn robots_txt_allows_public_routes_disallows_admin_and_links_sitemap(app: Application) -> laravel::Result<()> {
    app.get("/robots.txt")
        .await
        .assert_ok()
        .assert_header_contains("content-type", "text/plain")
        .assert_see("User-agent: *")
        .assert_see("Allow: /")
        .assert_see("Disallow: /admin")
        .assert_see("Sitemap:")
        .assert_see("/sitemap.xml");

    Ok(())
}

#[laravel::test]
async fn sitemap_xml_includes_public_pages_projects_and_published_posts_only(app: Application) -> laravel::Result<()> {
    let project = create!(Project::factory() {
        slug: "poster-literasi-digital",
    })
    .await?;

    let published_post = create!(Post::factory() {
        slug: "catatan-belajar-python",
        topics: laravel::db::Json(vec!["Python Dasar".to_string()]),
    })
    .await?;

    let draft_post = create!(Post::factory().draft() {
        slug: "draft-rahasia",
        topics: laravel::db::Json(vec!["Topik Rahasia".to_string()]),
    })
    .await?;

    let project_loc = format!("/proyek/{}</loc>", project.slug);
    let post_loc = format!("/blog/{}</loc>", published_post.slug);

    app.get("/sitemap.xml")
        .await
        .assert_ok()
        .assert_header_contains("content-type", "application/xml")
        .assert_see("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">")
        .assert_see("/tentang</loc>")
        .assert_see("/magang</loc>")
        .assert_see("/proyek</loc>")
        .assert_see("/blog</loc>")
        .assert_see("/blog/topik/python-dasar</loc>")
        .assert_see("/kontak</loc>")
        .assert_see(&project_loc)
        .assert_see(&post_loc)
        .assert_dont_see(&draft_post.slug)
        .assert_dont_see("topik-rahasia")
        .assert_dont_see("/admin");

    Ok(())
}
