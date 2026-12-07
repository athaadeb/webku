use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::head::{self, Head, Robots};
use laravel::inertia::{self, Inertia};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{InvalidInput, ValidRequest};

use crate::http::handlers::admin::dashboard;
use crate::models::User;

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

pub async fn show_login(auth: Auth<User>) -> laravel::Result<Response> {
    if auth.user().await?.is_some_and(|user| user.is_admin) {
        return Ok(Redirect::to("/admin").into_response());
    }

    head::merge(
        Head::new()
            .title("Masuk Panel Admin")
            .robots([Robots::NoIndex, Robots::Follow]),
    );

    Ok(inertia::render("Admin/Login", ()).into_response())
}

pub async fn login(auth: Auth<User>, login: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("admin-login:{}|{}", login.email, login.request().ip());

    rate_limit::check(&key, limit).await??;

    let user = match auth
        .attempt(&login.email, &login.password)
        .remember(login.remember)
        .await
    {
        Ok(user) => user,
        Err(error) => {
            rate_limit::hit(&key, limit).await?;

            return Err(error);
        }
    };

    if !user.is_admin {
        auth.logout().await?;
        rate_limit::hit(&key, limit).await?;

        return Err(InvalidInput::new()
            .with("email", "Akun ini tidak memiliki akses ke panel admin.")
            .into());
    }

    rate_limit::clear(&key).await?;

    Ok(Redirect::intended(dashboard::index, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/admin/login").with("status", "Anda telah keluar dari panel admin."))
}
