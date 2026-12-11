use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct HackingSession {
    pub id: i64,
    pub user_id: Option<i64>,
    pub challenge_id: i64,
    #[default]
    pub score: i64,
    #[default]
    pub mistakes: i64,
    #[default]
    pub time_spent: i64,
    #[default]
    pub is_completed: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
