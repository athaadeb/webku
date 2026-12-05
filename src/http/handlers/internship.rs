use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};

use crate::support::Internship;

pub async fn show() -> Page {
    let internship = Internship::cobden();

    head::merge(
        Head::new()
            .title("Summer Internship di Cobden Technical School")
            .description(internship.summary),
    );

    inertia::render("Internship", props! { internship })
}
