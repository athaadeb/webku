use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};

use crate::support::{Internship, Profile};

pub async fn show() -> laravel::Result<Page> {
    let profile = Profile::load().await?;
    let internship = Internship::cobden();

    head::merge(Head::new().title("Tentang Saya").description(profile.summary.as_str()));

    Ok(inertia::render("About", props! { profile, internship }))
}
