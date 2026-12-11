use lettre::message::header::ContentType;
use lettre::message::{Attachment, Mailbox, MultiPart, SinglePart};
use lettre::transport::smtp::authentication::Credentials;
use lettre::transport::smtp::client::{Tls, TlsParameters};
use lettre::{AsyncSmtpTransport, AsyncTransport, Message, Tokio1Executor};

pub struct OutgoingMail<'a> {
    pub host: &'a str,
    pub port: u16,
    pub encryption: &'a str,
    pub username: &'a str,
    pub password: &'a str,
    pub from_email: &'a str,
    pub from_name: Option<&'a str>,
}

pub struct MailAttachmentUpload {
    pub filename: String,
    pub content_type: String,
    pub bytes: Vec<u8>,
}

pub async fn send(
    settings: &OutgoingMail<'_>,
    to: &str,
    subject: &str,
    body: &str,
    as_markdown: bool,
    attachments: &[MailAttachmentUpload],
) -> laravel::Result<()> {
    let from = Mailbox::new(settings.from_name.map(str::to_string), settings.from_email.parse()?);

    let builder = Message::builder().from(from).to(to.parse()?).subject(subject);

    let html_body = if as_markdown {
        Some(render_markdown_email(body))
    } else {
        None
    };

    let message = if attachments.is_empty() {
        match html_body {
            Some(html) => builder.multipart(MultiPart::alternative_plain_html(body.to_string(), html))?,
            None => builder.body(body.to_string())?,
        }
    } else {
        let mut mixed = match html_body {
            Some(html) => MultiPart::mixed().multipart(MultiPart::alternative_plain_html(body.to_string(), html)),
            None => MultiPart::mixed().singlepart(SinglePart::plain(body.to_string())),
        };

        for file in attachments {
            let content_type = file
                .content_type
                .parse::<ContentType>()
                .unwrap_or(ContentType::TEXT_PLAIN);
            mixed = mixed.singlepart(Attachment::new(file.filename.clone()).body(file.bytes.clone(), content_type));
        }

        builder.multipart(mixed)?
    };

    let mut builder = AsyncSmtpTransport::<Tokio1Executor>::builder_dangerous(settings.host).port(settings.port);

    builder = match settings.encryption.to_ascii_lowercase().as_str() {
        "ssl" | "tls" | "wrapper" => builder.tls(Tls::Wrapper(TlsParameters::new(settings.host.to_string())?)),
        "starttls" => builder.tls(Tls::Required(TlsParameters::new(settings.host.to_string())?)),
        _ => builder.tls(Tls::None),
    };

    if !settings.username.is_empty() {
        builder = builder.credentials(Credentials::new(
            settings.username.to_string(),
            settings.password.to_string(),
        ));
    }

    builder.build().send(message).await?;

    Ok(())
}

fn render_markdown_email(input: &str) -> String {
    let mut out = String::from(
        "<!doctype html><html><body style=\"font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1c1917;max-width:680px;margin:0 auto;padding:16px;\">",
    );
    let mut in_code_block = false;
    let mut in_ul = false;
    let mut in_ol = false;

    for raw_line in input.lines() {
        let line = raw_line.trim_end();

        if line.starts_with("```") {
            close_lists(&mut out, &mut in_ul, &mut in_ol);
            if in_code_block {
                out.push_str("</code></pre>");
                in_code_block = false;
            } else {
                out.push_str("<pre style=\"background:#f5f5f4;padding:12px;border-radius:8px;overflow:auto;\"><code>");
                in_code_block = true;
            }
            continue;
        }

        if in_code_block {
            out.push_str(&escape_html(line));
            out.push('\n');
            continue;
        }

        let trimmed = line.trim();
        if trimmed.is_empty() {
            close_lists(&mut out, &mut in_ul, &mut in_ol);
            continue;
        }

        if let Some(rest) = trimmed.strip_prefix("### ") {
            close_lists(&mut out, &mut in_ul, &mut in_ol);
            out.push_str(&format!("<h3>{}</h3>", render_inline(rest)));
        } else if let Some(rest) = trimmed.strip_prefix("## ") {
            close_lists(&mut out, &mut in_ul, &mut in_ol);
            out.push_str(&format!("<h2>{}</h2>", render_inline(rest)));
        } else if let Some(rest) = trimmed.strip_prefix("# ") {
            close_lists(&mut out, &mut in_ul, &mut in_ol);
            out.push_str(&format!("<h1>{}</h1>", render_inline(rest)));
        } else if let Some(rest) = trimmed.strip_prefix("> ") {
            close_lists(&mut out, &mut in_ul, &mut in_ol);
            out.push_str(&format!(
                "<blockquote style=\"border-left:3px solid #0f766e;margin:8px 0;padding-left:12px;color:#57534e;\">{}</blockquote>",
                render_inline(rest)
            ));
        } else if let Some(rest) = trimmed.strip_prefix("- ").or_else(|| trimmed.strip_prefix("* ")) {
            if in_ol {
                out.push_str("</ol>");
                in_ol = false;
            }
            if !in_ul {
                out.push_str("<ul>");
                in_ul = true;
            }
            out.push_str(&format!("<li>{}</li>", render_inline(rest)));
        } else if let Some(rest) = strip_ordered_prefix(trimmed) {
            if in_ul {
                out.push_str("</ul>");
                in_ul = false;
            }
            if !in_ol {
                out.push_str("<ol>");
                in_ol = true;
            }
            out.push_str(&format!("<li>{}</li>", render_inline(rest)));
        } else {
            close_lists(&mut out, &mut in_ul, &mut in_ol);
            out.push_str(&format!("<p>{}</p>", render_inline(trimmed)));
        }
    }

    if in_code_block {
        out.push_str("</code></pre>");
    }
    close_lists(&mut out, &mut in_ul, &mut in_ol);
    out.push_str("</body></html>");
    out
}

fn close_lists(out: &mut String, in_ul: &mut bool, in_ol: &mut bool) {
    if *in_ul {
        out.push_str("</ul>");
        *in_ul = false;
    }
    if *in_ol {
        out.push_str("</ol>");
        *in_ol = false;
    }
}

fn strip_ordered_prefix(line: &str) -> Option<&str> {
    let dot = line.find(". ")?;
    let prefix = &line[..dot];
    if !prefix.is_empty() && prefix.chars().all(|c| c.is_ascii_digit()) {
        Some(&line[dot + 2..])
    } else {
        None
    }
}

fn render_inline(text: &str) -> String {
    let escaped = escape_html(text);
    let with_code = replace_delimited(
        &escaped,
        "`",
        "<code style=\"background:#f5f5f4;padding:1px 4px;border-radius:4px;\">",
        "</code>",
    );
    let with_bold = replace_delimited(&with_code, "**", "<strong>", "</strong>");
    let with_italic = replace_delimited(&with_bold, "*", "<em>", "</em>");
    replace_links(&with_italic)
}

fn replace_delimited(input: &str, marker: &str, open: &str, close: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let mut rest = input;
    while let Some(start) = rest.find(marker) {
        out.push_str(&rest[..start]);
        let after_open = &rest[start + marker.len()..];
        if let Some(end) = after_open.find(marker) {
            out.push_str(open);
            out.push_str(&after_open[..end]);
            out.push_str(close);
            rest = &after_open[end + marker.len()..];
        } else {
            out.push_str(marker);
            rest = after_open;
        }
    }
    out.push_str(rest);
    out
}

fn replace_links(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    let mut rest = input;
    while let Some(open_bracket) = rest.find('[') {
        let after_bracket = &rest[open_bracket + 1..];
        if let Some(close_bracket) = after_bracket.find("](") {
            let label = &after_bracket[..close_bracket];
            let after_paren = &after_bracket[close_bracket + 2..];
            if let Some(close_paren) = after_paren.find(')') {
                let url = &after_paren[..close_paren];
                if url.starts_with("https://") || url.starts_with("http://") || url.starts_with("mailto:") {
                    out.push_str(&rest[..open_bracket]);
                    out.push_str(&format!("<a href=\"{url}\" style=\"color:#0f766e;\">{label}</a>"));
                    rest = &after_paren[close_paren + 1..];
                    continue;
                }
            }
        }
        out.push_str(&rest[..open_bracket + 1]);
        rest = after_bracket;
    }
    out.push_str(rest);
    out
}

fn escape_html(value: &str) -> String {
    value
        .replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&#39;")
}
