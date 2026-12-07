use laravel::console::{Console, command};
use laravel::model::create;

use crate::config::admin::Admin;
use crate::models::User;

/// Create or update the admin account from ADMIN_* environment variables.
#[command("admin:password")]
pub async fn admin_password(console: &mut Console) -> laravel::Result<()> {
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
            is_admin: true,
            password: &admin.password,
            ..
        }),
    )
    .await?;

    console.success(format!("Akun admin {} siap digunakan.", admin.email));

    Ok(())
}
