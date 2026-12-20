use std::collections::BTreeMap;
use std::fmt::Write;

use laravel::prelude::*;
use laravel::time::Timestamp;

use crate::http::handlers::{about, contact, home, internship, posts, projects};
use crate::models::{Post, Project};
use crate::support::topic_slug;

pub async fn show() -> laravel::Result<Response> {
    let projects = Project::query()
        .order_by(Project::sort_order.asc())
        .order_by(Project::id.asc())
        .get()
        .await?;

    let posts = Post::query()
        .filter(Post::is_published())
        .order_by(Post::published_at.desc())
        .order_by(Post::id.desc())
        .get()
        .await?;

    let mut xml = String::from(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n",
    );

    for loc in [
        route!(home::show)?,
        route!(about::show)?,
        route!(internship::show)?,
        route!(projects::index)?,
        route!(posts::index)?,
        route!(contact::create)?,
    ] {
        append_url(&mut xml, &loc, None);
    }

    for project in &projects {
        let loc = route!(projects::show, project)?;
        let lastmod = project.updated_at.format("%Y-%m-%dT%H:%M:%SZ");
        append_url(&mut xml, &loc, Some(&lastmod));
    }

    let mut topic_lastmod: BTreeMap<String, Timestamp> = BTreeMap::new();

    for post in &posts {
        let loc = route!(posts::show, post)?;
        let lastmod = post.updated_at.format("%Y-%m-%dT%H:%M:%SZ");
        append_url(&mut xml, &loc, Some(&lastmod));

        for topic in &post.topics.0 {
            let slug = topic_slug(topic);
            if slug.is_empty() {
                continue;
            }
            topic_lastmod
                .entry(slug)
                .and_modify(|current| {
                    if post.updated_at > *current {
                        *current = post.updated_at;
                    }
                })
                .or_insert(post.updated_at);
        }
    }

    for (slug, updated_at) in &topic_lastmod {
        let loc = route!(posts::topic, slug.as_str())?;
        let lastmod = updated_at.format("%Y-%m-%dT%H:%M:%SZ");
        append_url(&mut xml, &loc, Some(&lastmod));
    }

    xml.push_str("</urlset>\n");

    Ok(xml
        .with_header("content-type", "application/xml; charset=utf-8")
        .into_response())
}

fn append_url(xml: &mut String, loc: &str, lastmod: Option<&str>) {
    let escaped = escape_xml(loc);
    let _ = writeln!(xml, "  <url>");
    let _ = writeln!(xml, "    <loc>{escaped}</loc>");
    if let Some(lastmod) = lastmod {
        let _ = writeln!(xml, "    <lastmod>{lastmod}</lastmod>");
    }
    let _ = writeln!(xml, "  </url>");
}

fn escape_xml(value: &str) -> String {
    let mut escaped = String::with_capacity(value.len());
    for ch in value.chars() {
        match ch {
            '&' => escaped.push_str("&amp;"),
            '<' => escaped.push_str("&lt;"),
            '>' => escaped.push_str("&gt;"),
            '"' => escaped.push_str("&quot;"),
            '\'' => escaped.push_str("&apos;"),
            _ => escaped.push(ch),
        }
    }
    escaped
}
