use laravel::mail::{Address, Mailable, Message};

use crate::models::ContactMessage;

fn escape(text: &str) -> String {
    text.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&#39;")
}

pub struct ContactMessageReceived {
    pub name: String,
    pub email: String,
    pub subject: String,
    pub message: String,
}

impl From<&ContactMessage> for ContactMessageReceived {
    fn from(message: &ContactMessage) -> Self {
        Self {
            name: message.name.clone(),
            email: message.email.clone(),
            subject: message.subject.clone(),
            message: message.message.clone(),
        }
    }
}

impl Mailable for ContactMessageReceived {
    fn build(&self) -> laravel::Result<Message> {
        let name = escape(&self.name);
        let email = escape(&self.email);
        let subject = escape(&self.subject);
        let body = escape(&self.message).replace('\n', "<br>");

        let html = format!(
            r#"<div style="font-family:ui-sans-serif,system-ui,sans-serif;max-width:560px;margin:0 auto;color:#1c1917">
                <p style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#0f766e;margin:0 0 8px">Pesan Kontak Baru</p>
                <h1 style="font-size:22px;line-height:1.3;margin:0 0 20px">{subject}</h1>
                <table style="width:100%;border-collapse:collapse;font-size:14px">
                    <tr><td style="padding:8px 0;color:#78716c;width:88px">Nama</td><td style="padding:8px 0">{name}</td></tr>
                    <tr><td style="padding:8px 0;color:#78716c">Email</td><td style="padding:8px 0">{email}</td></tr>
                </table>
                <div style="margin-top:20px;padding:16px;border-radius:12px;background:#f5f5f4;font-size:14px;line-height:1.7">{body}</div>
                <p style="margin-top:24px;font-size:12px;color:#78716c">Dikirim dari formulir kontak athaadeb.fyi. Balas email ini untuk menghubungi pengirim.</p>
            </div>"#
        );

        let text = format!(
            "Pesan kontak baru\n\nNama: {}\nEmail: {}\nSubjek: {}\n\n{}\n",
            self.name, self.email, self.subject, self.message
        );

        Ok(Message::new()
            .subject(format!("[Website] Pesan baru: {}", self.subject))
            .reply_to(Address::new(&self.email).with_name(&self.name))
            .html(html)
            .text(text))
    }
}
