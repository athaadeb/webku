use laravel::config::mail::{Mail, MailerConfig};
use laravel::config::{self, Env, Section};
use laravel::time::ExactDuration;

#[derive(Clone, Debug, Section)]
pub struct Smtp {
    #[env("MAIL_HOST", default = "localhost")]
    pub host: String,
    #[env("MAIL_PORT", default = 465)]
    pub port: u16,
    #[env("MAIL_USERNAME")]
    pub username: Option<String>,
    #[env("MAIL_PASSWORD")]
    pub password: Option<String>,
    #[env("MAIL_ENCRYPTION", default = "ssl")]
    pub encryption: String,
    #[env("MAIL_TIMEOUT", seconds, default = 15)]
    pub timeout: ExactDuration,
    #[env("MAIL_CONTACT_TO", default = "noreply@athaadeb.fyi")]
    pub contact_to: String,
}

#[config::section]
fn mail(env: &Env) -> Mail {
    let mut mail = Mail::from_env(env);

    mail.add_mailer("smtp", MailerConfig::custom("smtp"));

    mail
}
