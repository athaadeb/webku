use crate::models::HackingSession;

pub async fn find_session(result_id: i64) -> laravel::Result<HackingSession> {
    let Some(session) = HackingSession::find(result_id).await? else {
        laravel::abort!(404);
    };

    Ok(session)
}
