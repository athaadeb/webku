use laravel::prelude::*;

use crate::http::handlers::sitemap;

pub async fn show() -> laravel::Result<Response> {
    let sitemap_url = route!(sitemap::show)?;
    let body = format!("User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: {sitemap_url}\n");

    Ok(body
        .with_header("content-type", "text/plain; charset=utf-8")
        .into_response())
}
