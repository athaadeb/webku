use laravel::auth::{EmailVerification, InvalidVerificationLink, MustVerifyEmail};
use laravel::head::{self, Head, Robots};
use laravel::inertia::{self, props};
use laravel::prelude::*;
use laravel::url::InvalidSignature;

use crate::http::handlers::member_dashboard;
use crate::models::User;

#[laravel::auth::page(verification_notice)]
pub async fn notice(user: Authenticated<User>) -> Response {
    if user.has_verified_email() {
        return Redirect::intended(member_dashboard::show, ()).into_response();
    }

    head::merge(
        Head::new()
            .title("Aktivasi Email")
            .robots([Robots::NoIndex, Robots::Follow]),
    );

    inertia::render("Auth/VerifyEmail", props! { "email" => &user.email }).into_response()
}

pub async fn resend(user: Authenticated<User>, verification: EmailVerification<User>) -> laravel::Result<Redirect> {
    if user.has_verified_email() {
        return Ok(Redirect::intended(member_dashboard::show, ()));
    }

    verification.send_link(&user).await?;

    Ok(Redirect::back().with("status", "Link aktivasi baru telah dikirim ke email Anda."))
}

#[laravel::auth::page(verify_email)]
pub async fn verify(verification: EmailVerification<User>) -> laravel::Result<Redirect> {
    if let Err(error) = verification.verify().await {
        if error.is::<InvalidSignature>() || error.is::<InvalidVerificationLink>() {
            return Ok(redirect!(notice).with(
                "status",
                "Link aktivasi sudah kedaluwarsa atau tidak valid. Silakan minta link baru.",
            ));
        }

        return Err(error);
    }

    Ok(Redirect::intended(member_dashboard::show, ())
        .with("status", "Email Anda berhasil dikonfirmasi. Akun Anda sekarang aktif."))
}
