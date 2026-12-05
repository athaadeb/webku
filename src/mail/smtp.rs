use laravel::mail::{Email, SentMessage, Transport};
use lettre::address::Envelope;
use lettre::transport::smtp::authentication::Credentials;
use lettre::transport::smtp::client::{Tls, TlsParameters};
use lettre::{AsyncSmtpTransport, AsyncTransport, Tokio1Executor};

use crate::config::mail::Smtp;

pub struct SmtpTransport {
    mailer: AsyncSmtpTransport<Tokio1Executor>,
}

impl SmtpTransport {
    pub fn new(config: &Smtp) -> laravel::Result<Self> {
        let mut builder = AsyncSmtpTransport::<Tokio1Executor>::builder_dangerous(&config.host)
            .port(config.port)
            .timeout(Some(*config.timeout));

        builder = match config.encryption.to_ascii_lowercase().as_str() {
            "ssl" | "tls" | "wrapper" => builder.tls(Tls::Wrapper(TlsParameters::new(config.host.clone())?)),
            "starttls" => builder.tls(Tls::Required(TlsParameters::new(config.host.clone())?)),
            _ => builder.tls(Tls::None),
        };

        if let (Some(username), Some(password)) = (&config.username, &config.password) {
            builder = builder.credentials(Credentials::new(username.clone(), password.clone()));
        }

        Ok(Self {
            mailer: builder.build(),
        })
    }
}

impl Transport for SmtpTransport {
    async fn send(&self, email: &Email) -> laravel::Result<SentMessage> {
        let recipients = email
            .to()
            .iter()
            .chain(email.cc())
            .chain(email.bcc())
            .map(|address| address.email().parse())
            .collect::<Result<Vec<_>, _>>()?;

        let envelope = Envelope::new(Some(email.from().email().parse()?), recipients)?;
        let mime = email.to_mime().await?;

        self.mailer.send_raw(&envelope, &mime).await?;

        Ok(SentMessage::new(email.id()))
    }
}
