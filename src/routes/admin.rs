use laravel::head::{Head, Robots};
use laravel::prelude::*;

use crate::http::handlers::admin::{appearance, auth, dashboard, email, homepage, messages, posts, projects, social};
use crate::http::middleware::require_admin;

pub fn routes(route: &mut Router) {
    route
        .prefix("/admin")
        .with_head(Head::new().robots([Robots::NoIndex, Robots::Follow]))
        .group(|route| {
            route.get("/login", auth::show_login);
            route.post("/login", auth::login);

            route.middleware(require_admin).group(|route| {
                route.post("/logout", auth::logout);
                route.get("/", dashboard::index);

                route.get("/beranda", homepage::edit);
                route.put("/beranda", homepage::update);

                route.get("/tampilan", appearance::edit);
                route.put("/tampilan", appearance::update);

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

                route.get("/email", email::index);
                route.get("/email/tulis", email::compose);
                route.get("/email/kotak-masuk", email::index);
                route.get("/email/terkirim", email::sent);
                route.get("/email/junk", email::junk);
                route.get("/email/draf", email::drafts);
                route.get("/email/sampah", email::trash);
                route.get("/email/pengaturan", email::settings);
                route.put("/email/pengaturan", email::save);
                route.post("/email/kirim", email::send);
                route.get("/email/{uid}", email::show);
                route.get("/email/{uid}/lampiran/{part}", email::download_attachment);
                route.delete("/email/{uid}", email::destroy);
                route.get("/email/{folder}/{uid}", email::show_folder);
                route.get(
                    "/email/{folder}/{uid}/lampiran/{part}",
                    email::download_folder_attachment,
                );
                route.delete("/email/{folder}/{uid}", email::destroy_folder);
            });
        });
}
