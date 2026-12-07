use laravel::head::{self, Head, Robots};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::User;

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> Page {
    head::merge(Head::new().title("Dasbor").robots([Robots::NoIndex, Robots::Follow]));

    inertia::render("Dashboard", props! { user })
}
