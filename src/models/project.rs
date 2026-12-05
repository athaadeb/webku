use laravel::db::{self, Condition};
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model(route_key = "slug")]
pub struct Project {
    pub id: i64,
    pub title: String,
    pub slug: String,
    pub category: String,
    pub summary: String,
    pub description: String,
    pub role: String,
    pub tools: db::Json<Vec<String>>,
    pub project_url: Option<String>,
    #[default]
    pub is_featured: bool,
    #[default]
    pub sort_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Project {
    pub fn featured() -> Condition {
        Project::is_featured.eq(true)
    }
}

#[factory(Project)]
pub struct ProjectFactory;

impl ProjectFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Project> {
        create!(Project {
            title: fake.sentence(),
            slug: fake.unique().slug(),
            category: *fake.pick(&["Desain Canva", "Python", "Presentasi", "Kolaborasi"]),
            summary: fake.paragraph(),
            description: fake.paragraphs(3),
            role: "Pelajar & Kontributor Utama",
            tools: db::Json(vec!["Canva".into(), "Presentasi".into()]),
            is_featured: false,
            sort_order: fake.number(1..=100),
        })
    }

    pub fn featured(self) -> Self {
        self.state(|project, _| project.is_featured(true))
    }
}
