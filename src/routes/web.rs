use laravel::http::middleware::{PreventRequestForgery, Throttle};
use laravel::prelude::*;

use crate::http::handlers::{about, contact, home, internship, posts, projects, robots, sitemap};

pub fn routes(route: &mut Router) {
    route.get("/robots.txt", robots::show);
    route.get("/sitemap.xml", sitemap::show);

    route.get("/", home::show);
    route.get("/tentang", about::show);
    route.get("/magang", internship::show);
    route.get("/proyek", projects::index);
    route.get("/proyek/{project}", projects::show);
    route.get("/blog", posts::index);
    route.get("/blog/{post}", posts::show);
    route.get("/kontak", contact::create);
    route
        .post("/kontak", contact::store)
        .middleware(Throttle::per_minute(5).bucket("contact"));

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
