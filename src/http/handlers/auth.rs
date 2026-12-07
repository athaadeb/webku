use laravel::auth::{Auth, EmailVerification};
use laravel::hash::Password;
use laravel::head::{self, Head, Robots};
use laravel::inertia::{self, Inertia, Page};
use laravel::model::create;
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::ValidRequest;

use crate::http::handlers::{member_dashboard, verification};
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct SignUp {
    #[validate(required.message("Nama wajib diisi."), max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(
        required.message("Email wajib diisi."),
        email.message("Masukkan alamat email yang valid."),
        unique(User::email).message("Email ini sudah terdaftar.")
    )]
    pub email: String,
    #[validate(
        required.message("Password wajib diisi."),
        password,
        confirmed.message("Konfirmasi password tidak cocok.")
    )]
    pub password: Password,
}

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(
        required.message("Email wajib diisi."),
        email.message("Masukkan alamat email yang valid.")
    )]
    pub email: String,
    #[validate(required.message("Password wajib diisi."))]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

pub async fn show_register() -> Page {
    head::merge(
        Head::new()
            .title("Daftar Akun")
            .description("Daftar akun menggunakan email untuk mengakses ruang anggota athaadeb.fyi."),
    );

    inertia::render("Auth/Register", ())
}

pub async fn register(
    auth: Auth<User>,
    verification: EmailVerification<User>,
    Valid(form): Valid<SignUp>,
) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
        is_admin: false,
    })
    .await?;

    auth.login(&user).await?;

    verification.send_link(&user).await?;

    Ok(redirect!(verification::notice).with(
        "status",
        "Akun berhasil dibuat. Silakan cek email Anda untuk mengaktifkan akun.",
    ))
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    head::merge(
        Head::new()
            .title("Masuk Akun")
            .robots([Robots::NoIndex, Robots::Follow]),
    );

    inertia::render("Auth/Login", ())
}

pub async fn login(auth: Auth<User>, login: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("login:{}|{}", login.email, login.request().ip());

    rate_limit::check(&key, limit).await??;

    if let Err(error) = auth
        .attempt(&login.email, &login.password)
        .remember(login.remember)
        .await
    {
        rate_limit::hit(&key, limit).await?;

        return Err(error);
    }

    rate_limit::clear(&key).await?;

    Ok(Redirect::intended(member_dashboard::show, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/masuk").with("status", "Anda telah keluar dari akun."))
}
