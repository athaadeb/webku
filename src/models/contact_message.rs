use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct ContactMessage {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub subject: String,
    pub message: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(ContactMessage)]
pub struct ContactMessageFactory;

impl ContactMessageFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<ContactMessage> {
        create!(ContactMessage {
            name: fake.name(),
            email: fake.email(),
            subject: fake.sentence(),
            message: fake.paragraph(),
        })
    }
}
