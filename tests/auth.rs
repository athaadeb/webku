use app::models::User;
use laravel::auth::VerificationEmail;
use laravel::mail;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn visitor_can_register_and_verify_email_to_reach_dashboard(app: Application) -> laravel::Result<()> {
    let mail = mail::fake();

    app.get("/daftar")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Register");

    let response = app
        .post("/daftar")
        .form([
            ("name", "Pengunjung Baru"),
            ("email", "Pengunjung@Example.com"),
            ("password", "PasswordKuat123!"),
            ("password_confirmation", "PasswordKuat123!"),
        ])
        .await;

    response.assert_redirect_to("/verifikasi-email");

    app.assert_database_has(
        "users",
        json!({
            "name": "Pengunjung Baru",
            "email": "pengunjung@example.com",
            "is_admin": false,
        }),
    )
    .await;

    let user = User::query()
        .filter(User::email.eq("pengunjung@example.com"))
        .first()
        .await?
        .expect("registered user should exist");
    assert!(user.email_verified_at.is_none());

    let emails = mail.queued::<VerificationEmail>();
    assert_eq!(emails.len(), 1);
    let verification_link = emails[0].mailable().url.clone();

    app.get("/dasbor")
        .with_cookies_from(&response)
        .await
        .assert_redirect_to("/verifikasi-email");

    app.get("/verifikasi-email")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/VerifyEmail")
        .equals("email", "pengunjung@example.com");

    app.get(&verification_link)
        .with_cookies_from(&response)
        .await
        .assert_redirect_to("/dasbor");

    let verified_user = User::find_or_fail(user.id).await?;
    assert!(verified_user.email_verified_at.is_some());

    app.get("/dasbor")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard")
        .equals("user.email", "pengunjung@example.com");

    Ok(())
}

#[laravel::test]
async fn registration_validates_inputs(app: Application) -> laravel::Result<()> {
    create!(User::factory() {
        email: "terdaftar@example.com",
    })
    .await?;

    app.post("/daftar")
        .from("/daftar")
        .form([
            ("name", ""),
            ("email", "terdaftar@example.com"),
            ("password", "PasswordKuat123!"),
            ("password_confirmation", "beda"),
        ])
        .await
        .assert_redirect_back_with_errors(&["name", "email", "password"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn unverified_user_can_resend_verification_email_and_invalid_link_redirects_to_notice(
    app: Application,
) -> laravel::Result<()> {
    let mail = mail::fake();
    let user = User::factory().unverified().create().await?;

    app.post("/verifikasi-email")
        .acting_as(&user)
        .from("/verifikasi-email")
        .await
        .assert_redirect_to("/verifikasi-email");

    assert_eq!(mail.queued::<VerificationEmail>().len(), 1);

    app.get(format!("/verifikasi-email/{}/invalid-hash", user.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/verifikasi-email");

    let still_unverified = User::find_or_fail(user.id).await?;
    assert!(still_unverified.email_verified_at.is_none());

    Ok(())
}

#[laravel::test]
async fn verified_user_can_log_in_visit_dashboard_and_log_out(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "anggota@example.com",
        password: "PasswordKuat123!",
    })
    .await?;

    app.get("/masuk")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Login");

    let response = app
        .post("/masuk")
        .form([("email", user.email.as_str()), ("password", "PasswordKuat123!")])
        .await;

    response.assert_redirect_to("/dasbor").assert_authenticated_as(&user);

    app.get("/dasbor")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard");

    app.post("/keluar")
        .with_cookies_from(&response)
        .await
        .assert_redirect_to("/masuk")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn member_can_save_theme_preference(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.patch("/dasbor/tema")
        .acting_as(&user)
        .from("/dasbor")
        .form([("theme", "acid")])
        .await
        .assert_redirect_to("/dasbor");

    let updated = User::find_or_fail(user.id).await?;
    assert_eq!(updated.theme, "acid");

    Ok(())
}

#[laravel::test]
async fn theme_preference_rejects_unknown_value(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.patch("/dasbor/tema")
        .acting_as(&user)
        .from("/dasbor")
        .form([("theme", "neon")])
        .await
        .assert_redirect_back_with_errors(&["theme"]);

    Ok(())
}
