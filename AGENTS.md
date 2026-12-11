# Laravel for Rust Application

This is a full-stack Laravel for Rust application with an Inertia + React + TypeScript + Tailwind frontend.

## Project Layout

- `src/app.rs` — Application configuration (`Application::configure()`), migrations, auth, routing, and middleware.
- `src/routes/` — Route definitions (`web.rs`, `api.rs`, `channels.rs`).
- `src/http/handlers/` — Request handlers organized by resource.
- `src/http/middleware/` — Application middleware (including `HandleInertiaRequests`).
- `src/models/` — Database models and factories.
- `src/config/` — Application configuration structs.
- `src/console/` — Console commands.
- `src/events/` & `src/listeners/` — Application events and listeners.
- `database/migrations/` — Rust schema migrations (`pub async fn migrate(...)`).
- `database/seeders/` — Rust database seeders (`#[seeder]`).
- `resources/js/pages/` — Inertia React page components.
- `tests/` — Feature and direct component tests (`#[laravel::test]`).

## Commands

- Run tests: `cargo test` (filter by name, e.g. `cargo test posts`)
- Run app commands: `laravel <command>` (e.g. `laravel route:list`, `laravel list`, `laravel migrate`), or `cargo run -- <command>` (or `./target/release/website-personal <command>`)
- Lint Rust: `cargo clippy --all-targets`
- Format Rust: `cargo fmt`
- Typecheck frontend: `npm run types:check`
- Lint/format frontend: `npm run check` / `npm run check:fix`
- Build frontend assets (production with SSR): `npm run build:ssr`
- Build Rust release binary: `cargo build --release`

## Strict Rules (Non-Negotiable)

1. **NEVER guess or invent `laravel-rust` APIs, macros, or traits.**
   - Do NOT invent Laravel PHP patterns or imaginary Rust macros. Before writing any backend code, read sibling files in `src/` and `database/`, and consult `.agents/skills/` plus the installed `laravel-rust` Markdown docs.
2. **Migrations (`database/migrations/`):**
   - Every migration file MUST export `pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()>` using `tx.schema().create(...)` or `tx.schema().alter(...)`.
   - NEVER use `migrations! { ... }`, `Integer::primary_key()`, `Enum::new(...)`, or `use super::*;` in migration files.
   - Migrations are forward-only; never add a column that was already created in an earlier migration.
3. **Seeders (`database/seeders/`):**
   - Every seeder MUST use `#[seeder]` on `pub async fn <name>() -> laravel::Result<()>` with `Model::update_or_create(...)` and `create!(Model { ... })`.
   - `database/seeders/mod.rs` MUST only declare `mod <name>;` and `pub use <name>::*;` for `.rs` files that actually exist in `database/seeders/`.
   - NEVER write synchronous `pub fn seed()` or call `Model::trashed().delete()`.
4. **Models & Factories (`src/models/`):**
   - Use `#[model]` and `#[factory(Model)]` **in the same file as the model** (see `src/models/project.rs`).
   - NEVER create a `database/factories/` directory, and NEVER manually write `impl Model for ...`, `impl Factory for ...`, or `table!("...")`.
5. **Handlers & Inertia Frontend (`src/http/handlers/`, `resources/js/`):**
   - Handlers MUST use `laravel-rust` extractors (`Authenticated(user): Authenticated<User>`, `Params(id): Params<i64>`, `Valid(form): Valid<T>`, `Query(q): Query<T>`) and return `laravel::Result<Page>` (`inertia::render(...)`) or `laravel::Result<Redirect>`.
   - NEVER use `#[handler]`, `req: &mut Request`, `Response::builder()`, `HttpException::for_not_found`, or raw HTML `format!` strings in handlers.
   - Every `inertia::render("Dir/Page", ...)` MUST have a matching React component at `resources/js/pages/Dir/Page.tsx`.
   - Avoid SSR hydration mismatches: never format dates/times with `Intl.DateTimeFormat` without an explicit `timeZone`, and never read `window`/`localStorage` during initial render.
6. **Docker (`ubuntu-ssh2`) & Production Deploy:**
   - Verify Rust with `cargo check` / `cargo test`, and frontend with `npm run types:check` and `npm run check:fix`.
   - Because SSR is active (`webAthaa-ssr` runs `bootstrap/ssr/app.js`), ALWAYS use `npm run build:ssr` (not `npm run build` alone).
   - Never leave `public/hot` or background `vp dev` / `concurrently` processes running in production.
   - After backend/migration changes, run `cargo build --release`, run `migrate` / `db:seed` if applicable, and restart PM2 (`pm2 restart webAthaa webAthaa-queue webAthaa-ssr`).

## Conventions

- Check sibling files before adding new code and match the application's existing patterns. Be disciplined about creating new folders—organize cleanly by domain, keep a model's factory and policy in the same file as the model, and group small sets of events or listeners together rather than splitting every type into its own file.
- Keep handlers lean and resource-oriented, using standard CRUD actions (`index`, `show`, `create`, `store`, `edit`, `update`, `destroy`). When an operation doesn't fit those verbs, create a focused sub-resource handler module rather than adding custom verb functions to an existing resource.
- Write expressive, direct, idiomatic Rust. Favor clear domain names, short cohesive functions, and shallow structure over layers of indirection (no speculative repositories or abstract wrappers). Use comments sparingly—only for a non-obvious *why*, never to narrate what the code does.
- Keep tests straightforward and focused on app behavior. Write HTTP feature tests (`app.get`, `app.post`, etc.) with subsystem fakes (`queue::fake`, `mail::fake`, etc.), and test jobs, listeners, and scheduled logic directly in their own test files. Verify changes with real tests rather than throwaway scripts, and do not test framework behavior itself.

## Skills

Load the relevant skill under `.agents/skills/` when working on these areas:

- `writing-laravel-rust-apps` — Locating version-matched framework docs, application structure, resource handlers, action functions, and Rust style.
- `database-and-models` — Models, typed queries, relationships, forward-only migrations, schema builder, and factories.
- `validation-and-input` — Typed request bodies (`Valid<T>`), query structs (`Query<T>`), authorization hooks, and custom rules.
- `auth-and-authorization` — Session/request authentication, auth pages, `#[policy]` structs, and permission checks.
- `queues-and-workflows` — Queued jobs, durable workflows, events, listeners, and scheduled tasks.
- `testing-laravel-rust-apps` — Writing feature tests, database/factory/seeder setup, faking subsystems, and testing jobs and scheduled code directly.
- `inertia-frontend` — Building Inertia v3 + React + TypeScript pages, forms, shared props, and Vite Plus assets.
- `upgrading-laravel-rust` — Upgrading `laravel-rust` to the latest release and applying applicable changes from the bundled `docs/upgrade.md`.
