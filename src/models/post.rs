use laravel::db::{self, Condition};
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model(route_key = "slug")]
pub struct Post {
    pub id: i64,
    pub title: String,
    pub slug: String,
    pub topics: db::Json<Vec<String>>,
    pub excerpt: String,
    pub body: String,
    #[default]
    pub reading_minutes: i32,
    pub published_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Post {
    pub fn is_published() -> Condition {
        Post::published_at.is_not_null()
    }
}

#[factory(Post)]
pub struct PostFactory;

impl PostFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Post> {
        create!(Post {
            title: fake.sentence(),
            slug: fake.unique().slug(),
            topics: db::Json(vec![
                (*fake.pick(&["Python", "Desain Canva", "Presentasi", "Bahasa Inggris"])).to_string()
            ]),
            excerpt: fake.paragraph(),
            body: fake.paragraphs(3),
            reading_minutes: fake.number(2..=7),
            published_at: Some(laravel::now()),
        })
    }

    pub fn draft(self) -> Self {
        self.state(|post, _| post.published_at(None::<Timestamp>))
    }
}
