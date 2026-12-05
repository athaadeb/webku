use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::mail;
use laravel::model::create;
use laravel::prelude::*;

use crate::config::mail::Smtp;
use crate::mail::ContactMessageReceived;
use crate::models::{ContactMessage, SocialLink};

#[laravel::input(fills = ContactMessage)]
#[validate(anyone)]
pub struct StoreContactMessage {
    #[validate(
        required.message("Nama wajib diisi."),
        min_length(2).message("Nama minimal :min karakter."),
        max_length(100).message("Nama maksimal :max karakter.")
    )]
    pub name: String,
    #[validate(
        required.message("Email wajib diisi."),
        email.message("Masukkan alamat email yang valid."),
        max_length(150).message("Email maksimal :max karakter.")
    )]
    pub email: String,
    #[validate(
        required.message("Subjek wajib diisi."),
        min_length(3).message("Subjek minimal :min karakter."),
        max_length(150).message("Subjek maksimal :max karakter.")
    )]
    pub subject: String,
    #[validate(
        required.message("Pesan wajib diisi."),
        min_length(10).message("Pesan minimal :min karakter."),
        max_length(2000).message("Pesan maksimal :max karakter.")
    )]
    pub message: String,
}

pub async fn create() -> laravel::Result<Page> {
    head::merge(
        Head::new()
            .title("Kontak")
            .description("Kirim pesan atau ajakan kolaborasi kepada Athaa Debian melalui formulir kontak."),
    );

    let social_links = SocialLink::query()
        .order_by(SocialLink::sort_order.asc())
        .order_by(SocialLink::id.asc())
        .get()
        .await?;

    let contact_email = laravel::config().section::<Smtp>().contact_to.clone();

    Ok(inertia::render(
        "Contact",
        props! { socialLinks => social_links, contactEmail => contact_email },
    ))
}

pub async fn store(Valid(form): Valid<StoreContactMessage>) -> laravel::Result<Redirect> {
    let message = create!(ContactMessage { ..form }).await?;
    let recipient = laravel::config().section::<Smtp>().contact_to.clone();

    mail::to(recipient).send_background(ContactMessageReceived::from(&message))?;

    inertia::flash(
        "success",
        "Pesan berhasil dikirim. Terima kasih telah menghubungi Athaa Debian!",
    )?;

    Ok(redirect!(create))
}
