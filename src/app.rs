use laravel::foundation::ApplicationBuilder;
use laravel::head::{Head, OgType, Robots};
use laravel::inertia::props;
use laravel::prelude::*;
use laravel::rate_limit::TooManyAttempts;
use laravel::{Application, inertia, model};
use laravel_imap_client::ImapServiceProvider;

use crate::config::mail::Smtp;
use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::mail::SmtpTransport;
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_providers(|providers| {
            providers.add(ImapServiceProvider);
        })
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_head(|head, config| {
            head.defaults(
                Head::new()
                    .description("Website portofolio personal Athaa Debian, pelajar dengan minat pada presentasi, kerja tim, desain Canva, dasar Python, dan bahasa Inggris.")
                    .og_type(OgType::Website)
                    .og_site_name(&config.app.name),
            );
            head.errors(Head::new().robots([Robots::NoIndex, Robots::Follow]));
            head.error(
                404,
                Head::new()
                    .title("Halaman Tidak Ditemukan")
                    .description("Halaman yang Anda cari tidak tersedia atau telah dipindahkan."),
            );
            head.error(
                429,
                Head::new()
                    .title("Terlalu Banyak Permintaan")
                    .description("Anda mengirim terlalu banyak permintaan dalam waktu singkat. Silakan tunggu sebentar."),
            );
        })
        .with_errors(|errors, _| {
            errors.render(|error: &TooManyAttempts, request, status| {
                if request.wants_json() {
                    return None;
                }

                let seconds = error.retry_after().as_secs().max(1);

                if request.path() == "/kontak" {
                    let page = request.inertia()?.render(
                        "Contact",
                        props! {
                            rateLimitMessage => format!(
                                "Terlalu banyak pengiriman pesan dalam satu menit. Silakan tunggu {seconds} detik sebelum mengirim lagi."
                            )
                        },
                    );

                    return Some((status, page).into_response());
                }

                None
            });
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::admin::routes)
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.trust_proxies(["127.0.0.1", "::1"]);
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
        .with_services(|app| {
            app.mail().extend("smtp", async |app, _| {
                SmtpTransport::new(app.config().section::<Smtp>())
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
