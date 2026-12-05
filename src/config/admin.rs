use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Admin {
    #[env("ADMIN_NAME", default = "Athaa Debian")]
    pub name: String,
    #[env("ADMIN_EMAIL", required)]
    pub email: String,
    #[env("ADMIN_PASSWORD", required)]
    pub password: String,
}
