use laravel::cache;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use std::collections::HashMap;

use crate::models::{Post, Project, SocialLink};
use crate::support::{Internship, Profile};

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavProfile {
    pub name: String,
    pub role: String,
    pub location: String,
    pub portrait: String,
    pub tagline: String,
    pub skills: Vec<NavSkill>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavSkill {
    pub name: String,
    pub category: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavInternship {
    pub title: String,
    pub school: String,
    pub location: String,
    pub country: String,
    pub period: String,
    pub duration: String,
    pub image: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavEducationItem {
    pub title: String,
    pub subtitle: String,
    pub period: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavProjectCard {
    pub id: i64,
    pub title: String,
    pub slug: String,
    pub category: String,
    pub summary: String,
    pub meta: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavPostCard {
    pub id: i64,
    pub title: String,
    pub slug: String,
    pub topic: String,
    pub excerpt: String,
    pub date: String,
    pub reading_minutes: i32,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavSocialLink {
    pub platform: String,
    pub label: String,
    pub url: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavSearchItem {
    pub title: String,
    pub subtitle: String,
    pub href: String,
    pub group: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavCategory {
    pub name: String,
    pub count: usize,
    pub href: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavTopic {
    pub name: String,
    pub count: usize,
    pub href: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NavData {
    pub profile: NavProfile,
    pub internship: NavInternship,
    pub education: Vec<NavEducationItem>,
    pub project_categories: Vec<NavCategory>,
    pub featured_projects: Vec<NavProjectCard>,
    pub latest_projects: Vec<NavProjectCard>,
    pub blog_topics: Vec<NavTopic>,
    pub recommended_posts: Vec<NavPostCard>,
    pub latest_posts: Vec<NavPostCard>,
    pub social_links: Vec<NavSocialLink>,
    pub search_items: Vec<NavSearchItem>,
    pub default_theme: String,
}

impl NavData {
    pub async fn load() -> laravel::Result<Self> {
        cache::remember("nav:data:v2", 2.minutes(), async || Self::query().await).await
    }

    pub async fn invalidate() -> laravel::Result<()> {
        match cache::forget("nav:data:v2").await {
            Ok(_) => Ok(()),
            Err(error) => Err(error),
        }
    }

    async fn query() -> laravel::Result<Self> {
        let profile = Profile::load().await?;
        let internship = Internship::cobden();

        let all_projects = Project::query()
            .order_by(Project::sort_order.asc())
            .order_by(Project::id.asc())
            .get()
            .await?;

        let featured_projects: Vec<NavProjectCard> = all_projects
            .iter()
            .filter(|project| project.is_featured)
            .take(3)
            .map(project_card)
            .collect();

        let featured_ids: std::collections::HashSet<i64> = featured_projects.iter().map(|p| p.id).collect();
        let mut latest_projects_source = all_projects.clone();
        latest_projects_source.sort_by(|a, b| b.updated_at.cmp(&a.updated_at).then(b.id.cmp(&a.id)));
        let latest_projects: Vec<NavProjectCard> = latest_projects_source
            .iter()
            .filter(|p| !featured_ids.contains(&p.id))
            .take(3)
            .map(project_card)
            .collect();

        let project_categories = collect_categories(&all_projects);

        let published_posts = Post::query()
            .filter(Post::is_published())
            .order_by(Post::published_at.desc())
            .order_by(Post::id.desc())
            .get()
            .await?;

        let latest_posts: Vec<NavPostCard> = published_posts.iter().take(3).map(post_card).collect();

        let latest_ids: std::collections::HashSet<i64> = latest_posts.iter().map(|p| p.id).collect();
        let mut recommended_source = published_posts.clone();
        recommended_source.sort_by(|a, b| b.reading_minutes.cmp(&a.reading_minutes).then(b.id.cmp(&a.id)));
        let recommended_posts: Vec<NavPostCard> = recommended_source
            .iter()
            .filter(|p| !latest_ids.contains(&p.id))
            .take(3)
            .map(post_card)
            .collect();

        let blog_topics = collect_topics(&published_posts);

        let social_links = SocialLink::query()
            .order_by(SocialLink::sort_order.asc())
            .order_by(SocialLink::id.asc())
            .get()
            .await?
            .into_iter()
            .map(|link| NavSocialLink {
                platform: link.platform,
                label: link.label,
                url: link.url,
            })
            .collect();

        let search_items = build_search_items(&all_projects, &published_posts, &project_categories, &blog_topics);

        // TODO: Ambil riwayat pendidikan & sertifikat dari database ketika model Education/Certificate sudah dibuat.
        let education = vec![
            NavEducationItem {
                title: "Summer Internship Program".into(),
                subtitle: "Cobden Technical School, Australia".into(),
                period: "2026".into(),
            },
            NavEducationItem {
                title: "Pengembangan Portofolio & Presentasi Visual".into(),
                subtitle: "Canva, Python Dasar & Komunikasi".into(),
                period: "Aktif".into(),
            },
        ];

        Ok(Self {
            profile: NavProfile {
                name: profile.name,
                role: profile.role,
                location: profile.location,
                portrait: profile.portrait,
                tagline: profile.tagline,
                skills: profile
                    .skills
                    .into_iter()
                    .take(5)
                    .map(|skill| NavSkill {
                        name: skill.name,
                        category: skill.category,
                    })
                    .collect(),
            },
            internship: NavInternship {
                title: internship.title.into(),
                school: internship.school.into(),
                location: internship.location.into(),
                country: internship.country.into(),
                period: internship.period.into(),
                duration: internship.duration.into(),
                image: internship
                    .hero_images
                    .first()
                    .copied()
                    .unwrap_or("/images/internship/week-03.webp")
                    .into(),
            },
            education,
            project_categories,
            featured_projects,
            latest_projects,
            blog_topics,
            recommended_posts,
            latest_posts,
            social_links,
            search_items,
            default_theme: profile.theme,
        })
    }
}

fn project_card(project: &Project) -> NavProjectCard {
    let meta = if project.tools.0.is_empty() {
        project.category.clone()
    } else {
        project.tools.0.iter().take(2).cloned().collect::<Vec<_>>().join(" · ")
    };

    NavProjectCard {
        id: project.id,
        title: project.title.clone(),
        slug: project.slug.clone(),
        category: project.category.clone(),
        summary: project.summary.clone(),
        meta,
    }
}

fn post_card(post: &Post) -> NavPostCard {
    let date = post
        .published_at
        .as_ref()
        .unwrap_or(&post.created_at)
        .format("%d %b %Y");

    NavPostCard {
        id: post.id,
        title: post.title.clone(),
        slug: post.slug.clone(),
        topic: post.topics.0.join(", "),
        excerpt: post.excerpt.clone(),
        date,
        reading_minutes: post.reading_minutes,
    }
}

fn collect_categories(projects: &[Project]) -> Vec<NavCategory> {
    let mut counts: std::collections::BTreeMap<String, usize> = std::collections::BTreeMap::new();
    for project in projects {
        let name = project.category.trim();
        if !name.is_empty() {
            *counts.entry(name.to_string()).or_insert(0) += 1;
        }
    }

    if counts.is_empty() {
        return ["Desain Canva", "Python", "Presentasi", "Kolaborasi"]
            .into_iter()
            .map(|name| NavCategory {
                name: name.into(),
                count: 0,
                href: format!("/proyek?kategori={}", url_encode(name)),
            })
            .collect();
    }

    counts
        .into_iter()
        .map(|(name, count)| NavCategory {
            href: format!("/proyek?kategori={}", url_encode(&name)),
            name,
            count,
        })
        .collect()
}

fn collect_topics(posts: &[Post]) -> Vec<NavTopic> {
    let mut counts: HashMap<String, usize> = HashMap::new();
    let mut latest: HashMap<String, Timestamp> = HashMap::new();

    for post in posts {
        let stamp = post.published_at.unwrap_or(post.created_at);

        for topic in &post.topics.0 {
            let name = topic.trim();
            if name.is_empty() {
                continue;
            }

            *counts.entry(name.to_string()).or_insert(0) += 1;
            latest
                .entry(name.to_string())
                .and_modify(|current| {
                    if stamp > *current {
                        *current = stamp;
                    }
                })
                .or_insert(stamp);
        }
    }

    let mut names: Vec<String> = counts.keys().cloned().collect();
    names.sort_by(|a, b| {
        counts[b]
            .cmp(&counts[a])
            .then_with(|| latest.get(b).cmp(&latest.get(a)))
            .then_with(|| a.cmp(b))
    });
    names.truncate(5);

    names
        .into_iter()
        .map(|name| NavTopic {
            href: format!("/blog/topik/{}", topic_slug(&name)),
            count: counts[&name],
            name,
        })
        .collect()
}

pub fn topic_slug(input: &str) -> String {
    let mut slug = String::with_capacity(input.len());
    let mut prev_dash = false;

    for ch in input.trim().chars() {
        if ch.is_ascii_alphanumeric() {
            slug.push(ch.to_ascii_lowercase());
            prev_dash = false;
        } else if !prev_dash && !slug.is_empty() {
            slug.push('-');
            prev_dash = true;
        }
    }

    if slug.ends_with('-') {
        slug.pop();
    }

    slug
}

fn url_encode(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for b in input.bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => out.push(b as char),
            b' ' => out.push_str("%20"),
            _ => out.push_str(&format!("%{:02X}", b)),
        }
    }
    out
}

fn build_search_items(
    projects: &[Project],
    posts: &[Post],
    categories: &[NavCategory],
    topics: &[NavTopic],
) -> Vec<NavSearchItem> {
    let mut items = vec![
        NavSearchItem {
            title: "Beranda".into(),
            subtitle: "Halaman utama portofolio Athaa Debian".into(),
            href: "/".into(),
            group: "Halaman".into(),
        },
        NavSearchItem {
            title: "Tentang Saya".into(),
            subtitle: "Profil, keahlian, dan minat belajar".into(),
            href: "/tentang".into(),
            group: "Halaman".into(),
        },
        NavSearchItem {
            title: "Field Log Magang Cobden".into(),
            subtitle: "Summer Internship Program di Australia".into(),
            href: "/magang".into(),
            group: "Halaman".into(),
        },
        NavSearchItem {
            title: "Semua Proyek".into(),
            subtitle: "Daftar karya dan proyek belajar".into(),
            href: "/proyek".into(),
            group: "Halaman".into(),
        },
        NavSearchItem {
            title: "Blog & Catatan".into(),
            subtitle: "Tulisan seputar belajar dan pengalaman".into(),
            href: "/blog".into(),
            group: "Halaman".into(),
        },
        NavSearchItem {
            title: "Hubungi Saya".into(),
            subtitle: "Kirim pesan lewat formulir kontak".into(),
            href: "/kontak".into(),
            group: "Halaman".into(),
        },
    ];

    for category in categories.iter().take(4) {
        items.push(NavSearchItem {
            title: format!("Kategori: {}", category.name),
            subtitle: format!("{} proyek", category.count),
            href: category.href.clone(),
            group: "Kategori Proyek".into(),
        });
    }

    for topic in topics.iter().take(4) {
        items.push(NavSearchItem {
            title: format!("Topik: {}", topic.name),
            subtitle: format!("{} artikel", topic.count),
            href: topic.href.clone(),
            group: "Topik Blog".into(),
        });
    }

    for project in projects.iter().take(6) {
        items.push(NavSearchItem {
            title: project.title.clone(),
            subtitle: project.summary.clone(),
            href: format!("/proyek/{}", project.slug),
            group: format!("Proyek · {}", project.category),
        });
    }

    for post in posts.iter().take(6) {
        items.push(NavSearchItem {
            title: post.title.clone(),
            subtitle: post.excerpt.clone(),
            href: format!("/blog/{}", post.slug),
            group: format!("Blog · {}", post.topics.0.join(", ")),
        });
    }

    items
}
