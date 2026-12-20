use laravel::prelude::*;

use crate::http::handlers::hacking::challenge;
use crate::models::User;

pub async fn show(Authenticated(user): Authenticated<User>, Params(id): Params<i64>) -> laravel::Result<Response> {
    let model = challenge::find_unlocked(id).await?;

    // Enforce the same level progression as the challenge page.
    let current_level = user.hacking_level.unwrap_or(0);
    let is_completed = crate::models::HackingSession::query()
        .filter(crate::models::HackingSession::user_id.eq(Some(user.id as i64)))
        .filter(crate::models::HackingSession::challenge_id.eq(model.id))
        .filter(crate::models::HackingSession::is_completed.eq(true))
        .first()
        .await?
        .is_some();
    if model.level > current_level + 1 && !is_completed {
        laravel::abort!(403);
    }

    let html = match model.level {
        31 => level31_html(),
        32 => level32_html(),
        34 => level34_html(),
        _ => {
            laravel::abort!(404);
        }
    };

    Ok(html
        .with_header("content-type", "text/html; charset=utf-8")
        .with_header("cache-control", "no-store")
        .with_header("x-content-type-options", "nosniff")
        .into_response())
}

fn level31_html() -> String {
    // A small simulated site: /robots.txt points to an internal path.
    // The "secret" is only visible when the query path is the internal one.
    let body = r##"<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Lab 31 - Mini Browser</title>
  <style>
    body{font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0c0a09;color:#e7e5e4;margin:0;padding:24px}
    .wrap{max-width:860px;margin:0 auto}
    .card{background:#1c1917;border:1px solid #292524;border-radius:14px;overflow:hidden}
    .bar{display:flex;gap:8px;align-items:center;padding:10px 14px;background:#171412;border-bottom:1px solid #292524}
    .bar .origin{color:#a8a29e;font-size:12px;white-space:nowrap}
    .bar input{flex:1;min-width:0;background:#0c0a09;border:1px solid #44403c;color:#e7e5e4;border-radius:8px;padding:6px 10px;font:12px ui-monospace,SFMono-Regular,monospace}
    .bar button{background:#14b8a6;color:#042f2e;border:0;border-radius:8px;padding:7px 12px;font-weight:600;font-size:12px;cursor:pointer}
    .bar button:hover{background:#2dd4bf}
    pre{margin:0;padding:18px;font:13px/1.6 ui-monospace,SFMono-Regular,monospace;white-space:pre-wrap;word-break:break-word;color:#d6d3d1;min-height:160px}
    .hint{margin-top:12px;color:#a8a29e;font-size:12px}
    .badge{display:inline-block;background:#134e4a;color:#99f6e4;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:600;margin-bottom:10px}
  </style>
</head>
<body>
  <div class="wrap">
    <span class="badge">LAB LEVEL 31 · SIMULASI (TERISOLASI)</span>
    <h1 style="margin:0 0 6px;font-size:22px">Direktori Tersembunyi</h1>
    <p style="margin:0 0 16px;color:#a8a29e;font-size:14px">Ini halaman lab yang disimulasikan. Gunakan address bar di bawah untuk menjelajah path.</p>
    <div class="card">
      <div class="bar">
        <span class="origin">https://lab.local</span>
        <input id="path" value="/robots.txt" spellcheck="false" autocomplete="off">
        <button id="go" type="button">Buka</button>
      </div>
      <pre id="out"></pre>
    </div>
    <p class="hint">Petunjuk: file <code>robots.txt</code> sering membocorkan path internal.</p>
  </div>
  <script>
    (function () {
      var pathInput = document.getElementById('path');
      var out = document.getElementById('out');
      function render() {
        var p = (pathInput.value || '').trim();
        if (p === '/robots.txt') {
          out.textContent = 'User-agent: *\nDisallow: /internal-vault-99';
        } else if (p === '/internal-vault-99') {
          out.textContent = '{\n  "status": "restricted",\n  "access_code": "vault_key_2026"\n}';
        } else if (p === '/' || p === '') {
          out.textContent = '<html><body><h1>Lab Home</h1><p>Nothing to see here.</p></body></html>';
        } else {
          out.textContent = '404 Not Found\n\nPath "' + p + '" tidak ditemukan.';
        }
      }
      document.getElementById('go').addEventListener('click', render);
      pathInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); render(); } });
      render();
    })();
  </script>
</body>
</html>
"##;
    body.to_string()
}

fn level32_html() -> String {
    // Password is intentionally hidden in source (client-side) for the exercise.
    let body = r##"<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Lab 32 - Admin Portal Login</title>
  <style>
    body{font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fafaf9;color:#1c1917;margin:0;padding:24px}
    .wrap{max-width:520px;margin:40px auto}
    .card{background:#fff;border:1px solid #e7e5e4;border-radius:16px;padding:28px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
    h1{margin:0 0 6px;font-size:22px}
    p{margin:0 0 18px;color:#57534e;font-size:14px}
    label{display:block;font-size:13px;font-weight:600;margin-bottom:6px}
    input{width:100%;box-sizing:border-box;border:1px solid #d6d3d1;border-radius:10px;padding:10px 12px;font-size:14px}
    button{margin-top:14px;background:#0f766e;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-weight:600;cursor:pointer}
    button:hover{background:#115e59}
    .msg{margin-top:14px;font-size:13px;min-height:1.2em}
    .ok{color:#0f766e;font-weight:600}
    .err{color:#b91c1c}
    .hint{margin-top:18px;color:#78716c;font-size:12px}
    code{background:#f5f5f4;padding:1px 5px;border-radius:4px}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <h1>Admin Portal</h1>
      <p>Masuk untuk melanjutkan. (Halaman lab simulasi)</p>
      <form id="login-form">
        <label for="pwd">Password Admin</label>
        <input id="pwd" type="password" autocomplete="off" placeholder="Masukkan password...">
        <button type="submit">Masuk</button>
        <div id="msg" class="msg"></div>
      </form>
      <p class="hint">Petunjuk: coba <strong>View Page Source</strong> atau DevTools untuk melihat bagaimana verifikasi dilakukan.</p>
    </div>
  </div>
  <script>
    // DEV NOTE: jangan hardcode password di produksi.
    function verify() {
      var secret = ['nebula', '2026'].join('');
      var input = document.getElementById('pwd').value;
      var msg = document.getElementById('msg');
      if (input === secret) {
        msg.className = 'msg ok';
        msg.textContent = 'Login berhasil. Kode akses: ' + secret + ' (salin dan submit di halaman challenge).';
        return false;
      }
      msg.className = 'msg err';
      msg.textContent = 'Password salah.';
      return false;
    }
    document.getElementById('login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      verify();
    });
  </script>
</body>
</html>
"##;
    body.to_string()
}

fn level34_html() -> String {
    // Simulated API explorer: changing user_id reveals the admin secret.
    let body = r##"<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Lab 34 - API Explorer</title>
  <style>
    body{font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0c0a09;color:#e7e5e4;margin:0;padding:24px}
    .wrap{max-width:860px;margin:0 auto}
    .card{background:#1c1917;border:1px solid #292524;border-radius:14px;overflow:hidden}
    .bar{display:flex;gap:8px;align-items:center;padding:10px 14px;background:#171412;border-bottom:1px solid #292524;flex-wrap:wrap}
    .method{background:#134e4a;color:#99f6e4;border-radius:6px;padding:3px 8px;font:700 11px ui-monospace,monospace}
    .path{color:#a8a29e;font:12px ui-monospace,monospace}
    input{width:90px;background:#0c0a09;border:1px solid #44403c;color:#e7e5e4;border-radius:8px;padding:6px 10px;font:12px ui-monospace,monospace}
    button{background:#14b8a6;color:#042f2e;border:0;border-radius:8px;padding:7px 12px;font-weight:600;font-size:12px;cursor:pointer}
    pre{margin:0;padding:18px;font:13px/1.6 ui-monospace,SFMono-Regular,monospace;white-space:pre-wrap;color:#d6d3d1;min-height:160px}
    .hint{margin-top:12px;color:#a8a29e;font-size:12px}
    .badge{display:inline-block;background:#134e4a;color:#99f6e4;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:600;margin-bottom:10px}
  </style>
</head>
<body>
  <div class="wrap">
    <span class="badge">LAB LEVEL 34 · SIMULASI (TERISOLASI)</span>
    <h1 style="margin:0 0 6px;font-size:22px">IDOR pada API</h1>
    <p style="margin:0 0 16px;color:#a8a29e;font-size:14px">Endpoint profil mengembalikan data berdasarkan <code>user_id</code>. Coba ubah nilainya.</p>
    <div class="card">
      <div class="bar">
        <span class="method">GET</span>
        <span class="path">/api/profile?user_id=</span>
        <input id="uid" type="text" value="102">
        <button id="send" type="button">Kirim</button>
      </div>
      <pre id="out"></pre>
    </div>
    <p class="hint">Petunjuk: bagaimana kalau kamu memeriksa akun dengan ID kecil seperti <code>1</code>?</p>
  </div>
  <script>
    (function () {
      var uid = document.getElementById('uid');
      var out = document.getElementById('out');
      function render() {
        var v = (uid.value || '').trim();
        if (v === '1') {
          out.textContent = JSON.stringify({id:1, username:'admin', role:'administrator', secret:'admin_secret_404'}, null, 2);
        } else {
          var n = parseInt(v, 10);
          if (!n || n < 1) n = 102;
          out.textContent = JSON.stringify({id:n, username:'member_' + n, role:'user', secret:null}, null, 2);
        }
      }
      document.getElementById('send').addEventListener('click', render);
      uid.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); render(); } });
      render();
    })();
  </script>
</body>
</html>
"##;
    body.to_string()
}
