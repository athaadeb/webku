use laravel::db;
use laravel::model::model;
use laravel::time::Timestamp;

use crate::support::Skill;

#[model]
pub struct SiteProfile {
    pub id: i64,
    pub name: String,
    pub role: String,
    pub location: String,
    pub tagline: String,
    pub summary: String,
    pub portrait: String,
    pub bio: db::Json<Vec<String>>,
    pub interests: db::Json<Vec<String>>,
    pub skills: db::Json<Vec<Skill>>,
    #[default]
    pub theme: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
