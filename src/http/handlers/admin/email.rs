use laravel::head::{self, Head};
use laravel::http::{Download, UploadedFile};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel_imap_client::{AccountConfig, Encryption, Imap};
use serde::Serialize;

use crate::config::mail::Smtp;
use crate::mail::{MailAttachmentUpload, OutgoingMail, send_account_mail};
use crate::models::MailAccount;

#[laravel::input]
#[validate(authenticated)]
pub struct MailAccountForm {
    #[validate(
        required.message("Nama kotak masuk wajib diisi."),
        max_length(120).message("Nama maksimal :max karakter.")
    )]
    pub name: String,
    #[validate(
        required.message("Alamat email wajib diisi."),
        email.message("Masukkan alamat email yang valid."),
        max_length(150).message("Email maksimal :max karakter.")
    )]
    pub email: String,
    #[validate(
        required.message("Host IMAP wajib diisi."),
        max_length(150).message("Host IMAP maksimal :max karakter.")
    )]
    pub imap_host: String,
    #[validate(
        min_value(1).message("Port IMAP minimal :min."),
        max_value(65535).message("Port IMAP maksimal :max.")
    )]
    pub imap_port: i64,
    #[validate(
        required.message("Enkripsi IMAP wajib dipilih."),
        one_of(["ssl", "starttls", "none"]).message("Enkripsi IMAP harus ssl, starttls, atau none.")
    )]
    pub imap_encryption: String,
    #[validate(
        required.message("Username IMAP wajib diisi."),
        max_length(150).message("Username IMAP maksimal :max karakter.")
    )]
    pub imap_username: String,
    #[serde(default)]
    #[validate(max_length(255).message("Password IMAP maksimal :max karakter."))]
    pub imap_password: Option<String>,
    #[validate(
        required.message("Host SMTP wajib diisi."),
        max_length(150).message("Host SMTP maksimal :max karakter.")
    )]
    pub smtp_host: String,
    #[validate(
        min_value(1).message("Port SMTP minimal :min."),
        max_value(65535).message("Port SMTP maksimal :max.")
    )]
    pub smtp_port: i64,
    #[validate(
        required.message("Enkripsi SMTP wajib dipilih."),
        one_of(["ssl", "starttls", "none"]).message("Enkripsi SMTP harus ssl, starttls, atau none.")
    )]
    pub smtp_encryption: String,
    #[validate(
        required.message("Username SMTP wajib diisi."),
        max_length(150).message("Username SMTP maksimal :max karakter.")
    )]
    pub smtp_username: String,
    #[serde(default)]
    #[validate(max_length(255).message("Password SMTP maksimal :max karakter."))]
    pub smtp_password: Option<String>,
    #[serde(default)]
    #[validate(max_length(120).message("Nama pengirim maksimal :max karakter."))]
    pub from_name: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct ComposeMailForm {
    #[validate(
        required.message("Penerima wajib diisi."),
        email.message("Masukkan alamat email penerima yang valid."),
        max_length(150).message("Penerima maksimal :max karakter.")
    )]
    pub to: String,
    #[validate(
        required.message("Subjek wajib diisi."),
        max_length(200).message("Subjek maksimal :max karakter.")
    )]
    pub subject: String,
    #[validate(
        required.message("Isi email wajib diisi."),
        max_length(50000).message("Isi email maksimal :max karakter.")
    )]
    pub body: String,
    #[serde(default)]
    pub format: Option<String>,
    #[serde(default)]
    #[validate(max_kilobytes(10240).message("Ukuran setiap lampiran maksimal 10 MB."))]
    pub attachments: Vec<UploadedFile>,
}

#[derive(Serialize)]
struct InboxMessage {
    uid: u32,
    subject: String,
    from: String,
    date: String,
    seen: bool,
}

#[derive(Serialize)]
struct MailAttachment {
    part_number: usize,
    filename: String,
    mime_type: String,
    size: usize,
}

#[derive(Serialize)]
struct MailMessage {
    uid: u32,
    subject: String,
    from: String,
    to: String,
    date: String,
    body: String,
    html_body: Option<String>,
    attachments: Vec<MailAttachment>,
}

#[derive(Serialize)]
struct MailDefaults {
    name: String,
    email: String,
    imap_host: String,
    imap_port: i64,
    imap_encryption: String,
    imap_username: String,
    smtp_host: String,
    smtp_port: i64,
    smtp_encryption: String,
    smtp_username: String,
}

#[derive(serde::Deserialize)]
pub struct FolderMessageParams {
    pub folder: String,
    pub uid: u32,
}

#[derive(serde::Deserialize)]
pub struct InboxAttachmentParams {
    pub uid: u32,
    pub part: usize,
}

#[derive(serde::Deserialize)]
pub struct FolderAttachmentParams {
    pub folder: String,
    pub uid: u32,
    pub part: usize,
}

#[laravel::query]
pub struct ComposeQuery {
    pub to: Option<String>,
    pub subject: Option<String>,
    pub reply_uid: Option<u32>,
    pub reply_folder: Option<String>,
}

#[laravel::query]
pub struct AttachmentQuery {
    pub inline: Option<bool>,
}

#[derive(Serialize)]
struct ComposeInitial {
    to: String,
    subject: String,
    body: String,
}

#[derive(Serialize)]
struct FolderInfo {
    slug: &'static str,
    label: &'static str,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum MailFolder {
    Inbox,
    Sent,
    Junk,
    Drafts,
    Trash,
}

impl MailFolder {
    fn from_slug(slug: &str) -> Option<Self> {
        match slug {
            "kotak-masuk" => Some(Self::Inbox),
            "terkirim" => Some(Self::Sent),
            "junk" => Some(Self::Junk),
            "draf" => Some(Self::Drafts),
            "sampah" => Some(Self::Trash),
            _ => None,
        }
    }

    fn slug(self) -> &'static str {
        match self {
            Self::Inbox => "kotak-masuk",
            Self::Sent => "terkirim",
            Self::Junk => "junk",
            Self::Drafts => "draf",
            Self::Trash => "sampah",
        }
    }

    fn label(self) -> &'static str {
        match self {
            Self::Inbox => "Kotak Masuk",
            Self::Sent => "Terkirim",
            Self::Junk => "Junk/Spam",
            Self::Drafts => "Draf",
            Self::Trash => "Sampah",
        }
    }

    /// The folder paths mail servers commonly use, in the order we try them.
    fn candidates(self) -> &'static [&'static str] {
        match self {
            Self::Inbox => &["INBOX"],
            Self::Sent => &["Sent", "Sent Items", "Sent Messages", "Sent Mail", "[Gmail]/Sent Mail"],
            Self::Junk => &["Junk", "Spam", "Junk E-mail", "[Gmail]/Spam"],
            Self::Drafts => &["Drafts", "Draft", "[Gmail]/Drafts"],
            Self::Trash => &["Trash", "Deleted Items", "Deleted Messages", "[Gmail]/Trash"],
        }
    }

    fn list_path(self) -> String {
        format!("/admin/email/{}", self.slug())
    }

    fn info(self) -> FolderInfo {
        FolderInfo {
            slug: self.slug(),
            label: self.label(),
        }
    }
}

pub async fn index() -> laravel::Result<Page> {
    list(MailFolder::Inbox).await
}

pub async fn sent() -> laravel::Result<Page> {
    list(MailFolder::Sent).await
}

pub async fn junk() -> laravel::Result<Page> {
    list(MailFolder::Junk).await
}

pub async fn drafts() -> laravel::Result<Page> {
    list(MailFolder::Drafts).await
}

pub async fn trash() -> laravel::Result<Page> {
    list(MailFolder::Trash).await
}

async fn list(target: MailFolder) -> laravel::Result<Page> {
    head::merge(Head::new().title(format!("Email · {}", target.label())));

    let account = MailAccount::query().first().await?;
    let mut messages = Vec::new();
    let mut error = None;

    if let Some(account) = &account {
        match load_folder(account, target).await {
            Ok(items) => messages = items,
            Err(err) => error = Some(err.to_string()),
        }
    }

    let folder = target.info();

    Ok(inertia::render(
        "Admin/Email/Index",
        props! { account, messages, error, folder },
    ))
}

pub async fn compose(Query(query): Query<ComposeQuery>) -> laravel::Result<Page> {
    head::merge(Head::new().title("Tulis Email"));

    let account = MailAccount::query().first().await?;
    let mut initial = ComposeInitial {
        to: query.to.unwrap_or_default(),
        subject: query.subject.unwrap_or_default(),
        body: String::new(),
    };

    if let (Some(account), Some(reply_uid)) = (&account, query.reply_uid) {
        let target = query
            .reply_folder
            .as_deref()
            .and_then(MailFolder::from_slug)
            .unwrap_or(MailFolder::Inbox);

        if let Ok(original) = load_message_readonly(account, target, reply_uid).await {
            if initial.to.trim().is_empty() {
                initial.to = bare_email(&original.from);
            }
            if initial.subject.trim().is_empty() {
                initial.subject = if original.subject.to_ascii_lowercase().starts_with("re:") {
                    original.subject
                } else {
                    format!("Re: {}", original.subject)
                };
            }

            let quoted_lines = original
                .body
                .lines()
                .map(|line| format!("> {line}"))
                .collect::<Vec<_>>()
                .join("\n");

            initial.body = format!(
                "\n\n---\nPada {}, {} menulis:\n{}",
                original.date, original.from, quoted_lines
            );
        }
    }

    Ok(inertia::render("Admin/Email/Compose", props! { account, initial }))
}

pub async fn settings() -> laravel::Result<Page> {
    head::merge(Head::new().title("Pengaturan Email"));

    let account = MailAccount::query().first().await?;
    let defaults = mail_defaults();

    Ok(inertia::render("Admin/Email/Settings", props! { account, defaults }))
}

pub async fn save(Valid(form): Valid<MailAccountForm>) -> laravel::Result<Redirect> {
    let from_name = form
        .from_name
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_string);

    let account = MailAccount::query().first().await?;

    if account.is_none() {
        let mut errors = laravel::validation::InvalidInput::new();

        if form.imap_password.is_none() {
            errors.add(
                "imap_password",
                "Password IMAP wajib diisi saat pertama kali menyimpan.",
            );
        }

        if form.smtp_password.is_none() {
            errors.add(
                "smtp_password",
                "Password SMTP wajib diisi saat pertama kali menyimpan.",
            );
        }

        if !errors.is_empty() {
            return Err(errors.into());
        }
    }

    match account {
        Some(mut account) => {
            update!(account {
                name: form.name,
                email: form.email,
                imap_host: form.imap_host,
                imap_port: form.imap_port,
                imap_encryption: form.imap_encryption,
                imap_username: form.imap_username,
                smtp_host: form.smtp_host,
                smtp_port: form.smtp_port,
                smtp_encryption: form.smtp_encryption,
                smtp_username: form.smtp_username,
                from_name,
            })
            .await?;

            if let Some(password) = &form.imap_password {
                update!(account {
                    imap_password: password
                })
                .await?;
            }

            if let Some(password) = &form.smtp_password {
                update!(account {
                    smtp_password: password
                })
                .await?;
            }
        }
        None => {
            let imap_password = form.imap_password.clone().unwrap_or_default();
            let smtp_password = form.smtp_password.clone().unwrap_or_default();

            create!(MailAccount {
                name: form.name,
                email: form.email,
                imap_host: form.imap_host,
                imap_port: form.imap_port,
                imap_encryption: form.imap_encryption,
                imap_username: form.imap_username,
                imap_password: &imap_password,
                smtp_host: form.smtp_host,
                smtp_port: form.smtp_port,
                smtp_encryption: form.smtp_encryption,
                smtp_username: form.smtp_username,
                smtp_password: &smtp_password,
                from_name,
            })
            .await?;
        }
    }

    Ok(Redirect::to("/admin/email/pengaturan").with("status", "Kredensial email berhasil disimpan."))
}

pub async fn show(Params(uid): Params<u32>) -> laravel::Result<Page> {
    show_in_folder(MailFolder::Inbox, uid).await
}

pub async fn show_folder(Params(params): Params<FolderMessageParams>) -> laravel::Result<Page> {
    let Some(target) = MailFolder::from_slug(&params.folder) else {
        laravel::abort!(404);
    };

    show_in_folder(target, params.uid).await
}

async fn show_in_folder(target: MailFolder, uid: u32) -> laravel::Result<Page> {
    head::merge(Head::new().title("Baca Email"));

    let account = MailAccount::query().first().await?;
    let mut message = None;
    let mut error = None;

    if let Some(account) = &account {
        match load_message(account, target, uid).await {
            Ok(item) => message = Some(item),
            Err(err) => error = Some(err.to_string()),
        }
    }

    let folder = target.info();

    Ok(inertia::render("Admin/Email/Show", props! { message, error, folder }))
}

pub async fn destroy(Params(uid): Params<u32>) -> laravel::Result<Redirect> {
    destroy_in_folder(MailFolder::Inbox, uid, "/admin/email").await
}

pub async fn destroy_folder(Params(params): Params<FolderMessageParams>) -> laravel::Result<Redirect> {
    let Some(target) = MailFolder::from_slug(&params.folder) else {
        laravel::abort!(404);
    };

    let redirect_to = target.list_path();
    destroy_in_folder(target, params.uid, &redirect_to).await
}

async fn destroy_in_folder(target: MailFolder, uid: u32, redirect_to: &str) -> laravel::Result<Redirect> {
    let Some(account) = MailAccount::query().first().await? else {
        return Ok(Redirect::to("/admin/email/pengaturan"));
    };

    let client = imap_client(&account)?;
    let (_, mut message) = open_message_in_folder(&client, target, uid).await?;

    message.delete(true).await?;

    Ok(Redirect::to(redirect_to).with("status", "Email dihapus."))
}

pub async fn download_attachment(
    Params(params): Params<InboxAttachmentParams>,
    Query(query): Query<AttachmentQuery>,
) -> laravel::Result<Response> {
    download_in_folder(MailFolder::Inbox, params.uid, params.part, query.inline == Some(true)).await
}

pub async fn download_folder_attachment(
    Params(params): Params<FolderAttachmentParams>,
    Query(query): Query<AttachmentQuery>,
) -> laravel::Result<Response> {
    let Some(target) = MailFolder::from_slug(&params.folder) else {
        laravel::abort!(404);
    };

    download_in_folder(target, params.uid, params.part, query.inline == Some(true)).await
}

async fn download_in_folder(target: MailFolder, uid: u32, part: usize, inline: bool) -> laravel::Result<Response> {
    let Some(account) = MailAccount::query().first().await? else {
        laravel::abort!(404);
    };

    let client = imap_client(&account)?;
    let (_, message) = open_message_in_folder(&client, target, uid).await?;

    let Some(attachment) = message.attachments().iter().find(|item| item.part_number() == part) else {
        laravel::abort!(404);
    };

    let filename = if attachment.filename().trim().is_empty() {
        format!("lampiran-{part}")
    } else {
        attachment.filename().to_string()
    };

    let mime_type = attachment.mime_type();
    let can_inline =
        inline && ((mime_type.starts_with("image/") && mime_type != "image/svg+xml") || mime_type == "application/pdf");

    if can_inline {
        let safe_name = filename.replace(['"', '\r', '\n'], "_");
        return Ok(attachment
            .content()
            .to_vec()
            .with_header("content-type", mime_type)
            .with_header("content-disposition", format!("inline; filename=\"{safe_name}\"")));
    }

    Ok(Download::new(filename, attachment.content().to_vec()).into_response())
}

pub async fn send(Valid(form): Valid<ComposeMailForm>) -> laravel::Result<Redirect> {
    if form.attachments.len() > 5 {
        laravel::validation::invalid!(attachments => "Maksimal 5 lampiran dapat dikirim dalam satu email.");
    }

    let Some(account) = MailAccount::query().first().await? else {
        return Ok(Redirect::to("/admin/email/pengaturan").with("status", "Isi kredensial email terlebih dahulu."));
    };

    let settings = OutgoingMail {
        host: &account.smtp_host,
        port: account.smtp_port as u16,
        encryption: &account.smtp_encryption,
        username: &account.smtp_username,
        password: account.smtp_password.as_str(),
        from_email: &account.email,
        from_name: account.from_name.as_deref(),
    };

    let mut uploads = Vec::with_capacity(form.attachments.len());
    let mut total_attachment_bytes = 0usize;
    for file in &form.attachments {
        let bytes = file.bytes().await?;
        total_attachment_bytes = total_attachment_bytes.saturating_add(bytes.len());
        if total_attachment_bytes > 25 * 1024 * 1024 {
            laravel::validation::invalid!(attachments => "Total ukuran lampiran maksimal 25 MB.");
        }
        let filename = file.client_name().trim();
        let filename = if filename.is_empty() {
            "lampiran".to_string()
        } else {
            filename.to_string()
        };
        let content_type = file
            .content_type()
            .or_else(|| file.client_content_type())
            .unwrap_or("application/octet-stream")
            .to_string();

        uploads.push(MailAttachmentUpload {
            filename,
            content_type,
            bytes,
        });
    }

    let as_markdown = form.format.as_deref() != Some("plain");

    send_account_mail(&settings, &form.to, &form.subject, &form.body, as_markdown, &uploads).await?;

    Ok(Redirect::to("/admin/email").with("status", "Email berhasil dikirim."))
}

async fn load_folder(account: &MailAccount, target: MailFolder) -> laravel::Result<Vec<InboxMessage>> {
    let client = imap_client(account)?;
    let mut last_error = None;

    for candidate in target.candidates() {
        match client.folder(candidate).await {
            Ok(folder) => {
                let mut overviews = folder.overview("1:*").await?;
                overviews.sort_by_key(|message| std::cmp::Reverse(message.date));

                return Ok(overviews
                    .into_iter()
                    .take(30)
                    .map(|message| InboxMessage {
                        uid: message.uid,
                        subject: if message.subject.trim().is_empty() {
                            "(tanpa subjek)".to_string()
                        } else {
                            message.subject
                        },
                        from: message.from,
                        date: format_date(message.date),
                        seen: message.seen,
                    })
                    .collect());
            }
            Err(err) => last_error = Some(err),
        }
    }

    match last_error {
        Some(err) => Err(err.into()),
        None => Ok(Vec::new()),
    }
}

async fn open_message_in_folder(
    client: &laravel_imap_client::Client,
    target: MailFolder,
    uid: u32,
) -> laravel::Result<(&'static str, laravel_imap_client::Message)> {
    let mut last_error = None;

    for candidate in target.candidates() {
        match client.folder(candidate).await {
            Ok(folder) => {
                let message = folder.query().get_message_by_uid(uid).await?;
                return Ok((*candidate, message));
            }
            Err(err) => last_error = Some(err),
        }
    }

    Err(last_error.unwrap_or(laravel_imap_client::Error::NotRegistered).into())
}

async fn load_message(account: &MailAccount, target: MailFolder, uid: u32) -> laravel::Result<MailMessage> {
    load_message_inner(account, target, uid, true).await
}

async fn load_message_readonly(account: &MailAccount, target: MailFolder, uid: u32) -> laravel::Result<MailMessage> {
    load_message_inner(account, target, uid, false).await
}

async fn load_message_inner(
    account: &MailAccount,
    target: MailFolder,
    uid: u32,
    mark_seen: bool,
) -> laravel::Result<MailMessage> {
    let client = imap_client(account)?;
    let (_, mut message) = open_message_in_folder(&client, target, uid).await?;

    if mark_seen && !message.is_seen() {
        message.set_flag("\\Seen").await?;
    }

    let has_html = message.has_html_body();
    let html_body = if has_html {
        let html = message.html_body_with_embedded_images();
        (!html.trim().is_empty()).then_some(html)
    } else {
        None
    };

    let attachments = message
        .attachments()
        .iter()
        .filter(|attachment| !has_html || !attachment.is_inline())
        .map(|attachment| MailAttachment {
            part_number: attachment.part_number(),
            filename: if attachment.filename().trim().is_empty() {
                format!("lampiran-{}", attachment.part_number())
            } else {
                attachment.filename().to_string()
            },
            mime_type: attachment.mime_type(),
            size: attachment.size(),
        })
        .collect();

    Ok(MailMessage {
        uid,
        subject: if message.subject().trim().is_empty() {
            "(tanpa subjek)".to_string()
        } else {
            message.subject().to_string()
        },
        from: join_addresses(message.from()),
        to: join_addresses(message.to()),
        date: format_date(message.date()),
        body: plain_body(&message),
        html_body,
        attachments,
    })
}

fn imap_client(account: &MailAccount) -> laravel::Result<laravel_imap_client::Client> {
    let imap = Imap::current().ok_or(laravel_imap_client::Error::NotRegistered)?;

    let config = AccountConfig::new(
        account.imap_host.clone(),
        account.imap_username.clone(),
        account.imap_password.as_str(),
    )
    .port(account.imap_port as u16)
    .encryption(imap_encryption(&account.imap_encryption));

    Ok(imap.make(config))
}

fn imap_encryption(value: &str) -> Encryption {
    match value.to_ascii_lowercase().as_str() {
        "starttls" => Encryption::StartTls,
        "none" | "notls" | "false" => Encryption::None,
        _ => Encryption::Tls,
    }
}

fn join_addresses(addresses: &[laravel_imap_client::Address]) -> String {
    addresses.iter().map(ToString::to_string).collect::<Vec<_>>().join(", ")
}

fn bare_email(value: &str) -> String {
    if let (Some(start), Some(end)) = (value.find('<'), value.rfind('>'))
        && start < end
    {
        return value[start + 1..end].trim().to_string();
    }

    value.trim().to_string()
}

fn format_date(date: Option<laravel::time::Timestamp>) -> String {
    date.map(|value| value.format("%d %b %Y %H:%M")).unwrap_or_default()
}

fn plain_body(message: &laravel_imap_client::Message) -> String {
    if message.has_text_body() {
        return message.text_body().trim().to_string();
    }

    if !message.has_html_body() {
        return String::new();
    }

    strip_html(message.html_body())
}

fn strip_html(html: &str) -> String {
    let mut text = String::with_capacity(html.len());
    let mut inside_tag = false;

    for character in html.chars() {
        match character {
            '<' => inside_tag = true,
            '>' => {
                inside_tag = false;
                text.push(' ');
            }
            _ if !inside_tag => text.push(character),
            _ => {}
        }
    }

    text.replace("&nbsp;", " ")
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

fn mail_defaults() -> MailDefaults {
    let config = laravel::config();
    let smtp = config.section::<Smtp>();
    let username = smtp.username.clone().unwrap_or_default();
    let email = if smtp.contact_to.is_empty() {
        username.clone()
    } else {
        smtp.contact_to.clone()
    };

    MailDefaults {
        name: "Kotak Masuk Utama".to_string(),
        email,
        imap_host: smtp.host.clone(),
        imap_port: 993,
        imap_encryption: "ssl".to_string(),
        imap_username: username.clone(),
        smtp_host: smtp.host.clone(),
        smtp_port: smtp.port as i64,
        smtp_encryption: smtp.encryption.clone(),
        smtp_username: username,
    }
}
