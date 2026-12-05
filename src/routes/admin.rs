use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::head::{Head, Robots};
use laravel::prelude::*;

use crate::http::handlers::admin::{auth, dashboard, homepage, messages, posts, projects, social};

pub fn routes(route: &mut Router) {
    route
        .prefix("/admin")
        .with_head(Head::new().robots([Robots::NoIndex, Robots::Follow]))
        .group(|route| {
            route.middleware(RedirectIfAuthenticated).group(|route| {
                route.get("/login", auth::show_login);
                route.post("/login", auth::login);
            });

            route.middleware(Authenticate).group(|route| {
                route.post("/logout", auth::logout);
                route.get("/", dashboard::index);

                route.get("/beranda", homepage::edit);
                route.put("/beranda", homepage::update);

                route.get("/proyek", projects::index);
                route.get("/proyek/create", projects::create);
                route.post("/proyek", projects::store);
                route.get("/proyek/{project}/edit", projects::edit);
                route.put("/proyek/{project}", projects::update);
                route.delete("/proyek/{project}", projects::destroy);

                route.get("/blog", posts::index);
                route.get("/blog/create", posts::create);
                route.post("/blog", posts::store);
                route.get("/blog/{post}/edit", posts::edit);
                route.put("/blog/{post}", posts::update);
                route.delete("/blog/{post}", posts::destroy);

                route.get("/sosial", social::index);
                route.get("/sosial/create", social::create);
                route.post("/sosial", social::store);
                route.get("/sosial/{social_link}/edit", social::edit);
                route.put("/sosial/{social_link}", social::update);
                route.delete("/sosial/{social_link}", social::destroy);

                route.get("/pesan", messages::index);
                route.delete("/pesan/{contact_message}", messages::destroy);
            });
        });
}
