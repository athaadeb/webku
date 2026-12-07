use laravel::auth::{Authenticate, RedirectIfAuthenticated, RequireVerifiedEmail};
use laravel::http::middleware::{PreventRequestForgery, Throttle};
use laravel::prelude::*;

use crate::http::handlers::{
    about, auth, contact, home, internship, member_dashboard, posts, projects, robots, sitemap, verification,
};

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

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/daftar", auth::show_register);
        route
            .post("/daftar", auth::register)
            .middleware(Throttle::per_minute(10).bucket("register"));
        route.get("/masuk", auth::show_login);
        route.post("/masuk", auth::login);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/keluar", auth::logout);
        route.get("/verifikasi-email", verification::notice);
        route
            .post("/verifikasi-email", verification::resend)
            .middleware(Throttle::per_minute(6).bucket("verification-resend"));
        route
            .get("/verifikasi-email/{id}/{hash}", verification::verify)
            .middleware(Throttle::per_minute(6).bucket("verification-verify"));
    });

    route
        .middleware(Authenticate)
        .middleware(RequireVerifiedEmail)
        .group(|route| {
            route.get("/dasbor", member_dashboard::show);
        });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
