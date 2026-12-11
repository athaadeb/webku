use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct HackingChallenge {
    pub id: i64,
    pub level: i64,
    pub title: String,
    pub description: String,
    pub difficulty: String,
    pub tags: Option<String>,
    #[default]
    pub target_score: i64,
    #[default]
    pub time_limit: i64,
    pub question_pool_id: String,
    #[default]
    pub is_locked: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(HackingChallenge)]
pub struct HackingChallengeFactory;

impl HackingChallengeFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<HackingChallenge> {
        let level = fake.number(1..=1000);

        create!(HackingChallenge {
            level,
            title: fake.sentence(),
            description: fake.paragraph(),
            difficulty: *fake.pick(&["Beginner", "Intermediate", "Advanced", "Expert"]),
            tags: Some("terminal,basic".to_string()),
            target_score: 100,
            time_limit: 30,
            question_pool_id: format!("pool_{level}"),
            is_locked: false,
        })
    }
}
