use laravel::crypt::Encrypted;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

#[model]
pub struct MailAccount {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub imap_host: String,
    pub imap_port: i64,
    pub imap_encryption: String,
    pub imap_username: String,
    #[serde(skip)]
    pub imap_password: Encrypted<String>,
    pub smtp_host: String,
    pub smtp_port: i64,
    pub smtp_encryption: String,
    pub smtp_username: String,
    #[serde(skip)]
    pub smtp_password: Encrypted<String>,
    pub from_name: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(MailAccount)]
pub struct MailAccountFactory;

impl MailAccountFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<MailAccount> {
        let email = fake.email();
        let imap_password = "rahasia-imap".to_string();
        let smtp_password = "rahasia-smtp".to_string();

        create!(MailAccount {
            name: "Kotak Masuk Utama",
            email: &email,
            imap_host: "imap.example.com",
            imap_port: 993i64,
            imap_encryption: "ssl",
            imap_username: &email,
            imap_password: &imap_password,
            smtp_host: "smtp.example.com",
            smtp_port: 465i64,
            smtp_encryption: "ssl",
            smtp_username: &email,
            smtp_password: &smtp_password,
            from_name: None,
        })
    }
}
