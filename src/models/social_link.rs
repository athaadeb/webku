use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct SocialLink {
    pub id: i64,
    pub platform: String,
    pub label: String,
    pub url: String,
    pub handle: Option<String>,
    #[default]
    pub sort_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(SocialLink)]
pub struct SocialLinkFactory;

impl SocialLinkFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<SocialLink> {
        let platform = *fake.pick(&["instagram", "x", "github", "linkedin"]);

        create!(SocialLink {
            platform,
            label: platform.to_owned(),
            url: fake.url(),
            handle: Some(format!("@{}", fake.user_name())),
            sort_order: fake.number(1..=20),
        })
    }
}
