use laravel::head::{self, Head, Robots};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{HackingChallenge, HackingSession, User};

#[laravel::input]
#[validate(authenticated)]
pub struct SubmitChallengeForm {
    #[validate(
        required.message("Masukkan perintah atau jawaban terlebih dahulu."),
        max_length(500).message("Jawaban maksimal :max karakter.")
    )]
    pub answer: String,
    #[serde(default)]
    pub time_spent: i64,
    #[serde(default)]
    pub mistakes: i64,
}

#[derive(Serialize)]
struct ChallengeView {
    id: i64,
    level: i64,
    title: String,
    description: String,
    difficulty: String,
    tags: Vec<String>,
    target_score: i64,
    time_limit: i64,
    ui_mode: &'static str,
    starter_code: Option<&'static str>,
    artifact: Option<&'static str>,
    sample_output: &'static str,
    lab_url: Option<String>,
}

impl ChallengeView {
    fn from_model(ch: &HackingChallenge) -> Self {
        let tags = ch
            .tags
            .as_deref()
            .unwrap_or("")
            .split(',')
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string)
            .collect();

        Self {
            id: ch.id,
            level: ch.level,
            title: ch.title.clone(),
            description: ch.description.clone(),
            difficulty: ch.difficulty.clone(),
            tags,
            target_score: ch.target_score,
            time_limit: ch.time_limit,
            ui_mode: level_ui_mode(ch.level),
            starter_code: level_starter_code(ch.level),
            artifact: level_artifact(ch.level),
            sample_output: level_sample_output(ch.level),
            lab_url: level_lab_url(ch.level, ch.id),
        }
    }
}

pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    head::merge(
        Head::new()
            .title("Hacking Challenge")
            .robots([Robots::NoIndex, Robots::Follow]),
    );

    let challenges = HackingChallenge::query()
        .filter(HackingChallenge::is_locked.eq(false))
        .order_by(HackingChallenge::level.asc())
        .get()
        .await?;

    let sessions = HackingSession::query()
        .filter(HackingSession::user_id.eq(Some(user.id as i64)))
        .filter(HackingSession::is_completed.eq(true))
        .get()
        .await?;

    let mut completed_ids = Vec::new();
    let mut total_score = 0_i64;
    for session in &sessions {
        if !completed_ids.contains(&session.challenge_id) {
            completed_ids.push(session.challenge_id);
            total_score += session.score;
        }
    }

    let levels: Vec<ChallengeView> = challenges.iter().map(ChallengeView::from_model).collect();
    let current_level = user.hacking_level.unwrap_or(0);
    let next_level = levels.iter().find(|ch| ch.level > current_level).map(|ch| ch.id);

    Ok(inertia::render(
        "Hacking/Index",
        props! { user, levels, next_level, completed_ids, total_score },
    ))
}

pub async fn show_challenge(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Page> {
    head::merge(
        Head::new()
            .title("Tantangan Hacking")
            .robots([Robots::NoIndex, Robots::Follow]),
    );

    let Some(model) = HackingChallenge::find(id).await? else {
        laravel::abort!(404);
    };

    if model.is_locked {
        laravel::abort!(403);
    }

    let current_level = user.hacking_level.unwrap_or(0);
    let is_completed = HackingSession::query()
        .filter(HackingSession::user_id.eq(Some(user.id as i64)))
        .filter(HackingSession::challenge_id.eq(model.id))
        .filter(HackingSession::is_completed.eq(true))
        .first()
        .await?
        .is_some();
    if model.level > current_level + 1 && !is_completed {
        laravel::abort!(403);
    }

    let next_challenge = HackingChallenge::query()
        .filter(HackingChallenge::is_locked.eq(false))
        .filter(HackingChallenge::level.gt(model.level))
        .order_by(HackingChallenge::level.asc())
        .first()
        .await?
        .map(|next| next.id);

    let challenge = ChallengeView::from_model(&model);

    Ok(inertia::render(
        "Hacking/Challenge",
        props! { user, challenge, is_completed, next_challenge },
    ))
}

pub async fn submit_challenge(
    Authenticated(mut user): Authenticated<User>,
    Params(id): Params<i64>,
    Valid(form): Valid<SubmitChallengeForm>,
) -> laravel::Result<Redirect> {
    let Some(challenge) = HackingChallenge::find(id).await? else {
        laravel::abort!(404);
    };

    if challenge.is_locked {
        laravel::abort!(403);
    }

    let current_level = user.hacking_level.unwrap_or(0);
    let already_completed = HackingSession::query()
        .filter(HackingSession::user_id.eq(Some(user.id as i64)))
        .filter(HackingSession::challenge_id.eq(challenge.id))
        .filter(HackingSession::is_completed.eq(true))
        .first()
        .await?
        .is_some();
    if challenge.level > current_level + 1 && !already_completed {
        laravel::abort!(403);
    }

    if !validate_level_answer(challenge.level, &form.answer) {
        let mut errors = laravel::validation::InvalidInput::new();
        errors.add(
            "answer",
            "Perintah atau jawaban belum tepat. Periksa petunjuk lalu coba lagi.",
        );
        return Err(errors.into());
    }

    if !already_completed {
        create!(HackingSession {
            user_id: Some(user.id as i64),
            challenge_id: challenge.id,
            score: challenge.target_score,
            mistakes: form.mistakes.max(0),
            time_spent: form.time_spent.max(0),
            is_completed: true,
        })
        .await?;
    }

    if challenge.level > user.hacking_level.unwrap_or(0) {
        update!(user {
            hacking_level: Some(challenge.level),
        })
        .await?;
    }

    let message = if already_completed {
        format!("Level {} berhasil diselesaikan ulang!", challenge.level)
    } else {
        format!(
            "Level {} selesai! +{} poin ditambahkan.",
            challenge.level, challenge.target_score
        )
    };

    Ok(Redirect::to(format!("/hacking/challenge/{}", challenge.id)).with("status", message))
}

fn level_lab_url(level: i64, id: i64) -> Option<String> {
    match level {
        31 | 32 | 34 => Some(format!("/hacking/challenge/{id}/lab")),
        _ => None,
    }
}

fn validate_level_answer(level: i64, raw: &str) -> bool {
    let cmd = raw.trim();
    let lower = cmd.to_ascii_lowercase();

    match level {
        1 => lower == "hello world" || (lower.starts_with("echo ") && lower.contains("hello world")),
        2 => lower == "pwd",
        3 => lower == "ls" || lower.starts_with("ls "),
        4 => lower.starts_with("du ") || lower == "du",
        5 => lower.contains("wc") && lower.contains("-l") && lower.contains("/etc/passwd"),
        6 => lower.contains("grep") && lower.contains("-n") && lower.contains("sudo") && lower.contains("/etc/sudoers"),
        7 => lower.contains("echo") && lower.contains("hello") && lower.contains('>') && lower.contains("test.txt"),
        8 => lower.contains("echo") && lower.contains("world") && lower.contains(">>") && lower.contains("test.txt"),
        9 => lower.starts_with("rm ") && lower.contains("test.txt"),
        10 => lower.contains('|') && lower.contains("wc") && lower.contains("-l"),
        11 => lower.contains('>'),
        12 => lower.starts_with("chmod ") && (lower.contains("+x") || lower.contains("755") || lower.contains("700")),
        13 => lower.contains("env") || lower.contains("printenv") || cmd.contains("$PATH"),
        14 => lower.contains("ps") && (lower.contains("grep") || lower.contains("http") || lower.contains("aux")),
        15 => lower.ends_with('&') || lower.contains("nohup") || lower.contains("bg"),
        16 => lower.contains("echo") && lower.contains("hello"),
        17 => cmd.contains("$1") || cmd.contains("$@") || cmd.contains("$*"),
        18 => lower.contains("tr ") || lower.contains("sed "),
        19 => lower.contains("for ") || (cmd.contains('(') && cmd.contains(')')),
        20 => lower.contains("wc") && lower.contains("-w"),
        21 => cmd == "open_sesame",
        22 => cmd == "hex_master",
        23 => cmd == "caesar_shift",
        24 => cmd == "cyber_lab",
        25 => cmd == "xor_unlock",
        26 => cmd == "sk_live_9942",
        27 => cmd == "10.0.0.88",
        28 => cmd == "debug_token_42",
        29 => cmd == "s3ss10n_k3y_88",
        30 => cmd == "OLD_API_KEY_77",
        31 => cmd == "vault_key_2026",
        32 => cmd == "nebula2026",
        33 => lower.contains("' or 1=1") || lower.contains("' or '1'='1") || lower.contains("or 1=1--"),
        34 => cmd == "admin_secret_404",
        35 => cmd == "super_admin",
        36 => cmd == "/usr/local/bin/readflag",
        37 => cmd == "/opt/scripts/backup.sh",
        38 => lower.contains("sudo") && lower.contains("less") && lower.contains("/root/secret.txt"),
        39 => cmd == "99",
        40 => cmd == "master_ctf_2026",
        _ => false,
    }
}

fn level_ui_mode(level: i64) -> &'static str {
    match level {
        1..=15 | 38 => "terminal",
        16..=20 => "code",
        21..=25 | 35 | 40 => "decoder",
        26..=30 | 36..=37 => "inspector",
        31 => "web_browser",
        32 => "web_login",
        33 => "web_sqli",
        34 => "web_api",
        39 => "code",
        _ => "terminal",
    }
}

fn level_starter_code(level: i64) -> Option<&'static str> {
    match level {
        16 => Some("#!/bin/bash\n# Cetak 'Hello, World!' di bawah ini\n"),
        17 => Some("#!/bin/bash\n# Cetak argumen pertama yang dikirim ke script\n"),
        18 => Some("#!/bin/bash\n# Hapus semua karakter non-alfanumerik dari input\necho \"Hello@#123!\" | "),
        19 => Some("#!/bin/bash\nnums=(2 4 6 8)\nsum=0\n# Lengkapi loop for di bawah ini\n"),
        20 => Some("#!/bin/bash\ncount_words() {\n    # Hitung jumlah kata pada file $1\n}\n"),
        39 => Some(
            "fn check(pin: u32) -> &'static str {\n    // Ubah atau hitung nilai pin agar kondisi di bawah terpenuhi\n    if pin * 2 + 2 == 200 {\n        \"ACCESS_GRANTED\"\n    } else {\n        \"DENIED\"\n    }\n}\n\n// Masukkan angka PIN pada kolom jawaban di bawah.",
        ),
        _ => None,
    }
}

fn level_artifact(level: i64) -> Option<&'static str> {
    match level {
        21 => Some("Base64 String:\nb3Blbl9zZXNhbWU="),
        22 => Some("Hex Bytes:\n68 65 78 5f 6d 61 73 74 65 72"),
        23 => Some("ROT13 Ciphertext:\npnrfne_fuvsg"),
        24 => Some(
            "Target Hash: 5f4dcc3b5aa765d61d8327deb882cf99\n\nKandidat:\n- admin123  -> 240be518fabd2724ddb6f04eeb1da596\n- cyber_lab -> 5f4dcc3b5aa765d61d8327deb882cf99\n- guest2026 -> 9f86d081884c7d659a2feaa0c55ad015",
        ),
        25 => Some("XOR Key: 0x20\nHex Ciphertext: 58 4f 52 7f 55 4e 4c 4f 43 4b"),
        26 => Some(
            "$ ls -la /var/www/app\n-rw-r--r-- 1 www www  412 Dec 10 09:00 index.html\n-rw------- 1 www www   48 Dec 10 09:01 .env.bak\n\n$ cat /var/www/app/.env.bak\nAPP_ENV=staging\nBACKUP_KEY=sk_live_9942",
        ),
        27 => Some(
            "10.0.0.14 - - [11/Dec/2026:10:01:02 +0700] \"GET / HTTP/1.1\" 200 1842\n10.0.0.88 - - [11/Dec/2026:10:02:19 +0700] \"GET /api/debug?dump=1 HTTP/1.1\" 200 64\n10.0.0.14 - - [11/Dec/2026:10:03:45 +0700] \"GET /blog HTTP/1.1\" 200 2410",
        ),
        28 => Some(
            "00000000: 7f45 4c46 0201 0100 0000 0000 0000 0000  .ELF............\n00000010: x9!kQ#password=debug_token_42;zP8@mL\n00000030: 0000 0000 4000 3800 0900 4000 1c00 1b00  ....@.8...@.....",
        ),
        29 => Some(
            "HTTP/1.1 200 OK\nContent-Type: application/json\nSet-Cookie: session=czNzczEwbl9rM3lfODg=; HttpOnly; Path=/\n\n{\"status\":\"ok\"}",
        ),
        30 => Some(
            "$ git log -p -n 1\ncommit 8a3f91c (HEAD -> main)\nAuthor: dev <dev@lab.local>\n\n    Remove temporary API key\n\n- const API_KEY = \"OLD_API_KEY_77\";\n+ const API_KEY = \"\";",
        ),
        32 => Some(
            "<form onsubmit=\"return verify()\">\n  <input id=\"pwd\" type=\"password\" />\n</form>\n<script>\nfunction verify() {\n  const secret = ['nebula', '2026'].join('');\n  return document.getElementById('pwd').value === secret;\n}\n</script>",
        ),
        35 => Some(
            "JWT Token:\neyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJ1c2VyIjoiZ3VlIiwic2VjcmV0X3JvbGUiOiJzdXBlcl9hZG1pbiJ9.",
        ),
        36 => Some("$ find / -perm -4000 2>/dev/null\n/usr/bin/passwd\n/usr/bin/sudo\n/usr/local/bin/readflag"),
        37 => Some("$ cat /etc/crontab\n*/5 * * * * root /opt/scripts/backup.sh\n0 2 * * * root /usr/sbin/logrotate"),
        38 => Some(
            "$ sudo -l\nUser player may run the following commands on sandbox:\n    (root) NOPASSWD: /usr/bin/less /root/secret.txt",
        ),
        40 => Some(
            "Stage 1 (Base64): bWFzdGVyXw==\nStage 2 (ROT13): pgs_2026\n\nGabungkan hasil dekode Stage 1 + Stage 2 tanpa spasi.",
        ),
        _ => None,
    }
}

fn level_sample_output(level: i64) -> &'static str {
    match level {
        1 => "hello world",
        2 => "/home/player",
        3 => "Documents  Downloads  sandbox-notes",
        4 => "14280   /home/player",
        5 => "34 /etc/passwd",
        6 => "20:%sudo   ALL=(ALL:ALL) ALL",
        7 => "(file test.txt dibuat dengan isi: Hello)",
        8 => "(isi test.txt sekarang: Hello World)",
        9 => "(file test.txt dihapus)",
        10 => "42",
        11 => "(output tersimpan ke file tujuan)",
        12 => "-rwxr-xr-x 1 player player 120 script.sh",
        13 => "PATH=/usr/local/bin:/usr/bin:/bin",
        14 => "www-data   4120  0.1  0.3  nginx: worker",
        15 => "[1] 164912",
        16 => "Hello, World!",
        17 => "Argumen 1: belajar",
        18 => "Hello123",
        19 => "Total: 20",
        20 => "128 words",
        21..=40 => "Tantangan berhasil diselesaikan!",
        _ => "OK",
    }
}
