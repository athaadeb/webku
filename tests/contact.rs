use app::mail::ContactMessageReceived;
use app::models::SocialLink;
use laravel::mail;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn contact_page_renders(app: Application) {
    app.get("/kontak")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Contact")
        .has("socialLinks")
        .has("contactEmail");
}

#[laravel::test]
async fn contact_form_stores_message_and_flashes_success(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();

    let response = app
        .post("/kontak")
        .from("/kontak")
        .form([
            ("name", "Budi Santoso"),
            ("email", "budi@example.com"),
            ("subject", "Ajakan Kolaborasi Presentasi"),
            (
                "message",
                "Halo Athaa, saya tertarik berkolaborasi membuat materi presentasi lomba minggu depan.",
            ),
        ])
        .await;

    response.assert_redirect_to("/kontak");

    app.assert_database_has(
        "contact_messages",
        json!({
            "name": "Budi Santoso",
            "email": "budi@example.com",
            "subject": "Ajakan Kolaborasi Presentasi",
        }),
    )
    .await;

    mail.assert_sent_where::<ContactMessageReceived>(|sent| {
        sent.has_to("noreply@athaadeb.fyi")
            && sent.subject() == "[Website] Pesan baru: Ajakan Kolaborasi Presentasi"
            && sent.mailable().email == "budi@example.com"
            && sent.mailable().name == "Budi Santoso"
    });

    app.get("/kontak")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Contact")
        .has_flash("success");

    Ok(())
}

#[laravel::test]
async fn contact_form_validates_empty_and_invalid_inputs(app: Application) -> laravel::Result<()> {
    app.post("/kontak")
        .from("/kontak")
        .form([
            ("name", ""),
            ("email", "bukan-email"),
            ("subject", "Hi"),
            ("message", "Pendek"),
        ])
        .await
        .assert_redirect_back_with_errors(&["name", "email", "subject", "message"]);

    app.post("/kontak")
        .json(json!({
            "name": "Siti",
            "email": "tidak-valid",
            "subject": "Pertanyaan Proyek",
            "message": "Pesan ini cukup panjang untuk lolos batas minimal.",
        }))
        .await
        .assert_status(422)
        .assert_invalid(&["email"])
        .assert_valid(&["name", "subject", "message"]);

    app.assert_database_count("contact_messages", 0).await;

    Ok(())
}

#[laravel::test]
async fn contact_form_is_rate_limited(app: Application) -> laravel::Result<()> {
    for i in 1..=5 {
        let sender = format!("Pengirim {i}");

        app.post("/kontak")
            .with_ip([203, 0, 113, 10])
            .from("/kontak")
            .form([
                ("name", sender.as_str()),
                ("email", "pengirim@example.com"),
                ("subject", "Uji Batas Kirim"),
                (
                    "message",
                    "Ini adalah pesan pengujian batas pengiriman formulir kontak.",
                ),
            ])
            .await
            .assert_redirect_to("/kontak");
    }

    app.post("/kontak")
        .with_ip([203, 0, 113, 10])
        .header("x-inertia", "true")
        .from("/kontak")
        .form([
            ("name", "Pengirim 6"),
            ("email", "pengirim@example.com"),
            ("subject", "Terlalu Banyak"),
            (
                "message",
                "Permintaan keenam dalam satu menit harus ditolak oleh rate limiter.",
            ),
        ])
        .await
        .assert_status(429)
        .assert_inertia()
        .component("Contact")
        .has("rateLimitMessage");

    Ok(())
}

#[laravel::test]
async fn contact_page_lists_social_links(app: Application) -> laravel::Result<()> {
    create!(SocialLink::factory() {
        platform: "github",
        label: "GitHub",
        url: "https://github.com/athaadeb",
        handle: Some("@athaadeb".to_string()),
        sort_order: 1,
    })
    .await?;

    app.get("/kontak")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Contact")
        .has_count("socialLinks", 1)
        .first("socialLinks", |link| {
            link.equals("platform", "github")
                .equals("label", "GitHub")
                .equals("url", "https://github.com/athaadeb")
                .etc()
        })
        .equals("contactEmail", "noreply@athaadeb.fyi");

    Ok(())
}
