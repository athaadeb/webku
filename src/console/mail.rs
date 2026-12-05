use laravel::console::{Console, command};
use laravel::mail::{self, Message};

use crate::config::mail::Smtp;

/// Send a test email through the configured SMTP server.
#[command("mail:test")]
pub async fn mail_test(console: &mut Console) -> laravel::Result<()> {
    let recipient = laravel::config().section::<Smtp>().contact_to.clone();

    mail::to(&recipient)
        .send(
            Message::new()
                .subject("Uji SMTP athaadeb.fyi")
                .text("Konfigurasi SMTP berhasil. Email ini dikirim dari website athaadeb.fyi."),
        )
        .await?;

    console.success(format!("Email uji terkirim ke {recipient}."));

    Ok(())
}
