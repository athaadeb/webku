mod posts;
mod projects;

use laravel::db::seeder;
use laravel::model::create;

use crate::config::admin::Admin;
use crate::models::User;

pub use posts::posts;
pub use projects::projects;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let config = laravel::config();
    let admin = config.section::<Admin>();

    if admin.email.trim().is_empty() || admin.password.trim().is_empty() {
        return Err(std::io::Error::new(
            std::io::ErrorKind::InvalidInput,
            "ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi di .env",
        )
        .into());
    }

    User::update_or_create(
        User::email.eq(&admin.email),
        create!(User::factory() {
            name: &admin.name,
            email: &admin.email,
            password: &admin.password,
            ..
        }),
    )
    .await?;

    projects().await?;
    posts().await?;

    Ok(())
}
