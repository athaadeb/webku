use app::models::{ContactMessage, Post, Project, SocialLink, User};
use laravel::model::create;
use laravel::testing::prelude::*;

const ADMIN_PASSWORD: &str = "rahasia-admin-123";

async fn admin() -> User {
    create!(User::factory().admin() {
        name: "Admin Portofolio",
        email: "admin@example.com",
        password: ADMIN_PASSWORD,
    })
    .await
    .expect("failed to create admin user")
}

#[laravel::test]
async fn guests_are_redirected_to_admin_login(app: Application) {
    app.get("/admin").await.assert_redirect_to("/admin/login");
    app.get("/admin/beranda").await.assert_redirect_to("/admin/login");
    app.get("/admin/proyek").await.assert_redirect_to("/admin/login");
    app.get("/admin/blog").await.assert_redirect_to("/admin/login");
    app.get("/admin/sosial").await.assert_redirect_to("/admin/login");
    app.get("/admin/pesan").await.assert_redirect_to("/admin/login");

    app.post("/admin/logout").await.assert_redirect_to("/admin/login");
}

#[laravel::test]
async fn admin_login_page_renders_for_guests_only(app: Application) -> laravel::Result<()> {
    app.get("/admin/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Login");

    let user = admin().await;

    app.get("/admin/login")
        .acting_as(&user)
        .await
        .assert_redirect_to("/admin");

    Ok(())
}

#[laravel::test]
async fn admin_can_log_in_and_reach_the_dashboard(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    let response = app
        .post("/admin/login")
        .form([("email", user.email.as_str()), ("password", ADMIN_PASSWORD)])
        .await;

    response.assert_redirect_to("/admin").assert_authenticated_as(&user);

    app.get("/admin")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Dashboard")
        .has("project_count")
        .has("post_count")
        .has("draft_count")
        .has("message_count")
        .has("recent_posts")
        .has("recent_messages")
        .has("profile");

    Ok(())
}

#[laravel::test]
async fn wrong_admin_password_fails_without_logging_in(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    app.post("/admin/login")
        .from("/admin/login")
        .form([("email", user.email.as_str()), ("password", "password-yang-salah")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn admin_login_is_rate_limited_after_five_failed_attempts(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    for _ in 0..5 {
        app.post("/admin/login")
            .from("/admin/login")
            .form([("email", user.email.as_str()), ("password", "salah-terus")])
            .await
            .assert_redirect_back_with_errors(&["email"]);
    }

    app.post("/admin/login")
        .from("/admin/login")
        .form([("email", user.email.as_str()), ("password", ADMIN_PASSWORD)])
        .await
        .assert_status(429)
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn admin_can_log_out(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    let login = app
        .post("/admin/login")
        .form([("email", user.email.as_str()), ("password", ADMIN_PASSWORD)])
        .await;

    login.assert_authenticated_as(&user);

    let logout = app.post("/admin/logout").with_cookies_from(&login).await;

    logout.assert_redirect_to("/admin/login").assert_guest();

    app.get("/admin")
        .with_cookies_from(&logout)
        .await
        .assert_redirect_to("/admin/login");

    Ok(())
}

#[laravel::test]
async fn public_registration_is_not_available(app: Application) {
    app.get("/register").await.assert_not_found();
    app.post("/register").await.assert_not_found();
}

#[laravel::test]
async fn non_admin_users_cannot_access_admin_panel_or_login_as_admin(app: Application) -> laravel::Result<()> {
    let visitor = create!(User::factory() {
        email: "visitor@example.com",
        password: ADMIN_PASSWORD,
    })
    .await?;

    app.get("/admin").acting_as(&visitor).await.assert_forbidden();

    app.post("/admin/login")
        .from("/admin/login")
        .form([("email", visitor.email.as_str()), ("password", ADMIN_PASSWORD)])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_projects(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    app.get("/admin/proyek")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Projects/Index")
        .has_count("projects", 0);

    let create = [
        ("title", "Poster Literasi Digital"),
        ("slug", "poster-literasi-digital"),
        ("category", "Desain"),
        ("summary", "Poster edukasi literasi digital untuk kelas."),
        (
            "description",
            "Poster dibuat dengan Canva dan dipakai saat presentasi kelas.",
        ),
        ("role", "Desainer"),
        ("tools", "Canva, Presentasi"),
        ("project_url", ""),
        ("is_featured", "on"),
        ("sort_order", "1"),
    ];

    app.post("/admin/proyek")
        .acting_as(&user)
        .form(create)
        .await
        .assert_redirect_to("/admin/proyek");

    app.assert_database_has(
        "projects",
        json!({
            "title": "Poster Literasi Digital",
            "slug": "poster-literasi-digital",
            "is_featured": true,
        }),
    )
    .await;

    let project = Project::query().first().await?.expect("project was not created");

    assert_eq!(project.tools.0, vec!["Canva", "Presentasi"]);

    app.get(format!("/admin/proyek/{}/edit", project.slug))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Projects/Form")
        .equals("project.slug", "poster-literasi-digital");

    let update = [
        ("title", "Poster Literasi Digital (Revisi)"),
        ("slug", "poster-literasi-digital"),
        ("category", "Desain"),
        ("summary", "Poster edukasi literasi digital versi revisi."),
        (
            "description",
            "Poster dibuat dengan Canva dan dipakai saat presentasi kelas.",
        ),
        ("role", "Desainer & Penyunting"),
        ("tools", "Canva, Presentasi, Kerja Tim"),
        ("project_url", "https://example.com/poster"),
        ("sort_order", "2"),
    ];

    app.put(format!("/admin/proyek/{}", project.slug))
        .acting_as(&user)
        .form(update)
        .await
        .assert_redirect_to("/admin/proyek");

    app.assert_database_has(
        "projects",
        json!({
            "title": "Poster Literasi Digital (Revisi)",
            "role": "Desainer & Penyunting",
            "project_url": "https://example.com/poster",
            "is_featured": false,
        }),
    )
    .await;

    app.delete(format!("/admin/proyek/{}", project.slug))
        .acting_as(&user)
        .await
        .assert_redirect_to("/admin/proyek");

    app.assert_database_count("projects", 0).await;

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_posts_and_their_status(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    let create = [
        ("title", "Belajar Presentasi dari Nol"),
        ("slug", "belajar-presentasi-dari-nol"),
        ("topic", "Presentasi"),
        ("excerpt", "Catatan belajar menyusun presentasi yang jelas."),
        ("body", "Paragraf pertama.\n\nParagraf kedua."),
        ("reading_minutes", "4"),
        ("status", "draft"),
    ];

    app.post("/admin/blog")
        .acting_as(&user)
        .form(create)
        .await
        .assert_redirect_to("/admin/blog");

    let post = Post::query().first().await?.expect("post was not created");

    assert!(
        post.published_at.is_none(),
        "a draft must not have a published timestamp"
    );

    app.get("/admin/blog")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Posts/Index")
        .has_count("posts", 1);

    let update = [
        ("title", "Belajar Presentasi dari Nol"),
        ("slug", "belajar-presentasi-dari-nol"),
        ("topic", "Presentasi"),
        ("excerpt", "Catatan belajar menyusun presentasi yang jelas."),
        ("body", "Paragraf pertama.\n\nParagraf kedua."),
        ("reading_minutes", "4"),
        ("status", "published"),
    ];

    app.put(format!("/admin/blog/{}", post.slug))
        .acting_as(&user)
        .form(update)
        .await
        .assert_redirect_to("/admin/blog");

    let published = Post::query().first().await?.expect("post disappeared after update");

    assert!(
        published.published_at.is_some(),
        "a published post must have a published timestamp"
    );

    app.delete(format!("/admin/blog/{}", published.slug))
        .acting_as(&user)
        .await
        .assert_redirect_to("/admin/blog");

    app.assert_database_count("posts", 0).await;

    Ok(())
}

#[laravel::test]
async fn admin_can_list_and_delete_contact_messages(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    let message = create!(ContactMessage::factory() {
        name: "Budi Santoso",
        subject: "Ajakan Kolaborasi",
    })
    .await?;

    app.get("/admin/pesan")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Messages/Index")
        .has_count("messages", 1)
        .first("messages", |item| item.equals("subject", "Ajakan Kolaborasi").etc());

    app.delete(format!("/admin/pesan/{}", message.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/admin/pesan");

    app.assert_database_count("contact_messages", 0).await;

    Ok(())
}

#[laravel::test]
async fn admin_can_edit_homepage_content_and_it_appears_on_the_site(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    app.get("/admin/beranda")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Homepage")
        .equals("profile.name", "Athaa Debian")
        .has_count("profile.skills", 5);

    let payload = json!({
        "name": "Athaa Debian",
        "role": "Pelajar & Kreator",
        "location": "Cobden, Australia",
        "tagline": "Belajar sambil membuat hal yang berguna.",
        "summary": "Ringkasan baru untuk halaman tentang.",
        "portrait": "/images/profile-cobden.webp",
        "bio": ["Paragraf pertama.", "Paragraf kedua."],
        "interests": ["Desain", "Python"],
        "skills": [
            {
                "name": "Presentasi",
                "category": "Komunikasi",
                "description": "Menyusun materi yang runtut."
            },
            {
                "name": "Python",
                "category": "Teknis",
                "description": "Menulis skrip dasar."
            }
        ]
    });

    app.put("/admin/beranda")
        .acting_as(&user)
        .json(payload)
        .await
        .assert_redirect_to("/admin/beranda");

    app.assert_database_has(
        "site_profiles",
        json!({
            "name": "Athaa Debian",
            "role": "Pelajar & Kreator",
        }),
    )
    .await;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Home")
        .equals("profile.role", "Pelajar & Kreator")
        .equals("profile.location", "Cobden, Australia")
        .has_count("profile.skills", 2)
        .has_count("profile.bio", 2);

    app.get("/tentang")
        .await
        .assert_ok()
        .assert_inertia()
        .component("About")
        .equals("profile.summary", "Ringkasan baru untuk halaman tentang.");

    app.put("/admin/beranda")
        .acting_as(&user)
        .json(json!({
            "name": "Athaa Debian",
            "role": "Pelajar",
            "location": "Indonesia",
            "tagline": "Belajar sambil membuat hal yang berguna.",
            "summary": "Ringkasan baru untuk halaman tentang.",
            "portrait": "/images/profile-cobden.webp",
            "bio": ["Paragraf pertama."],
            "interests": ["Desain"],
            "skills": [
                {
                    "name": "Presentasi",
                    "category": "Komunikasi",
                    "description": "Menyusun materi yang runtut."
                }
            ]
        }))
        .await
        .assert_redirect_to("/admin/beranda");

    app.assert_database_count("site_profiles", 1).await;

    Ok(())
}

#[laravel::test]
async fn homepage_admin_form_validates_required_fields(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    app.put("/admin/beranda")
        .acting_as(&user)
        .json(json!({
            "name": "",
            "role": "",
            "location": "",
            "tagline": "",
            "summary": "",
            "portrait": "",
            "bio": [],
            "interests": [],
            "skills": []
        }))
        .await
        .assert_status(422)
        .assert_invalid(&["name", "role", "location", "tagline", "summary", "portrait"]);

    app.assert_database_count("site_profiles", 0).await;

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_social_links(app: Application) -> laravel::Result<()> {
    let user = admin().await;

    app.get("/admin/sosial")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Social/Index")
        .has_count("links", 0);

    app.post("/admin/sosial")
        .acting_as(&user)
        .form([
            ("platform", "instagram"),
            ("label", "Instagram"),
            ("url", "@athaadeb"),
            ("handle", "@athaadeb"),
            ("sort_order", "1"),
        ])
        .await
        .assert_redirect_to("/admin/sosial");

    app.assert_database_has(
        "social_links",
        json!({
            "platform": "instagram",
            "label": "Instagram",
            "url": "https://instagram.com/athaadeb",
        }),
    )
    .await;

    let link = SocialLink::query().first().await?.expect("social link was not created");

    app.get(format!("/admin/sosial/{}/edit", link.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Social/Form")
        .equals("link.platform", "instagram");

    app.put(format!("/admin/sosial/{}", link.id))
        .acting_as(&user)
        .form([
            ("platform", "github"),
            ("label", "GitHub"),
            ("url", "https://github.com/athaadeb"),
            ("handle", "athaadeb"),
            ("sort_order", "2"),
        ])
        .await
        .assert_redirect_to("/admin/sosial");

    app.assert_database_has(
        "social_links",
        json!({
            "platform": "github",
            "label": "GitHub",
            "url": "https://github.com/athaadeb",
        }),
    )
    .await;

    app.delete(format!("/admin/sosial/{}", link.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/admin/sosial");

    app.assert_database_count("social_links", 0).await;

    Ok(())
}
