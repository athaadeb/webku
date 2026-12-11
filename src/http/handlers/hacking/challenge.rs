use crate::models::HackingChallenge;

pub async fn find_unlocked(challenge_id: i64) -> laravel::Result<HackingChallenge> {
    let Some(challenge) = HackingChallenge::find(challenge_id).await? else {
        laravel::abort!(404);
    };

    if challenge.is_locked {
        laravel::abort!(403);
    }

    Ok(challenge)
}
