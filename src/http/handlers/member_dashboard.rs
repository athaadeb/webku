use laravel::head::{self, Head, Robots};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{HackingChallenge, User};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    head::merge(Head::new().title("Dasbor").robots([Robots::NoIndex, Robots::Follow]));

    let total_challenges = HackingChallenge::query()
        .filter(HackingChallenge::is_locked.eq(false))
        .count()
        .await?;

    Ok(inertia::render("Dashboard", props! { user, total_challenges }))
}
