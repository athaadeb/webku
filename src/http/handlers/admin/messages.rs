use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::ContactMessage;

pub async fn index() -> laravel::Result<Page> {
    head::merge(Head::new().title("Pesan Kontak"));

    let messages = ContactMessage::query()
        .order_by(ContactMessage::created_at.desc())
        .order_by(ContactMessage::id.desc())
        .get()
        .await?;

    Ok(inertia::render("Admin/Messages/Index", props! { messages }))
}

pub async fn destroy(message: ContactMessage) -> laravel::Result<Redirect> {
    message.delete().await?;

    Ok(Redirect::to("/admin/pesan").with("status", "Pesan berhasil dihapus."))
}
