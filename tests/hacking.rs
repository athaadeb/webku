use app::models::{HackingChallenge, HackingSession, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn hacking_routes_require_verified_member(app: Application) -> laravel::Result<()> {
    app.get("/hacking").await.assert_redirect_to("/masuk");

    let user = User::factory().unverified().create().await?;
    app.get("/hacking")
        .acting_as(&user)
        .await
        .assert_redirect_to("/verifikasi-email");

    Ok(())
}

#[laravel::test]
async fn locked_and_locked_level_challenges_cannot_be_accessed(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { hacking_level: Some(0) }).await?;
    let locked = create!(HackingChallenge::factory() {
        level: 1,
        is_locked: true,
    })
    .await?;
    let future = create!(HackingChallenge::factory() {
        level: 2,
        is_locked: false,
    })
    .await?;

    app.get(format!("/hacking/challenge/{}", locked.id))
        .acting_as(&user)
        .await
        .assert_forbidden();

    app.get(format!("/hacking/challenge/{}", future.id))
        .acting_as(&user)
        .await
        .assert_forbidden();

    app.post(format!("/hacking/challenge/{}/submit", future.id))
        .acting_as(&user)
        .form([("answer", "pwd"), ("time_spent", "1"), ("mistakes", "0")])
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn member_can_submit_complete_and_repeat_a_challenge(app: Application) -> laravel::Result<()> {
    let mut user = create!(User::factory() { hacking_level: Some(0) }).await?;
    let challenge = create!(HackingChallenge::factory() {
        level: 1,
        target_score: 125,
        is_locked: false,
    })
    .await?;

    app.post(format!("/hacking/challenge/{}/submit", challenge.id))
        .acting_as(&user)
        .form([("answer", "hello world"), ("time_spent", "12"), ("mistakes", "2")])
        .await
        .assert_redirect_to(format!("/hacking/challenge/{}", challenge.id));

    let session = HackingSession::query()
        .filter(HackingSession::user_id.eq(Some(user.id as i64)))
        .filter(HackingSession::challenge_id.eq(challenge.id))
        .filter(HackingSession::is_completed.eq(true))
        .first()
        .await?
        .expect("completed session should exist");

    assert_eq!(session.score, 125);
    assert_eq!(session.time_spent, 12);
    assert_eq!(session.mistakes, 2);

    user = User::find_or_fail(user.id).await?;
    assert_eq!(user.hacking_level, Some(1));

    app.post(format!("/hacking/challenge/{}/submit", challenge.id))
        .acting_as(&user)
        .form([("answer", "hello world"), ("time_spent", "8"), ("mistakes", "1")])
        .await
        .assert_redirect_to(format!("/hacking/challenge/{}", challenge.id));

    let repeated = HackingSession::query()
        .filter(HackingSession::user_id.eq(Some(user.id as i64)))
        .filter(HackingSession::challenge_id.eq(challenge.id))
        .first()
        .await?
        .expect("session should remain present");
    assert_eq!(repeated.score, 125);

    Ok(())
}

#[laravel::test]
async fn wrong_answer_is_rejected(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() { hacking_level: Some(0) }).await?;
    let challenge = create!(HackingChallenge::factory() {
        level: 1,
        is_locked: false,
    })
    .await?;

    let challenge_path = format!("/hacking/challenge/{}", challenge.id);
    app.post(format!("/hacking/challenge/{}/submit", challenge.id))
        .acting_as(&user)
        .from(&challenge_path)
        .form([("answer", "jawaban salah"), ("time_spent", "1"), ("mistakes", "1")])
        .await
        .assert_redirect_back_with_errors(&["answer"]);

    let session = HackingSession::query()
        .filter(HackingSession::user_id.eq(Some(user.id as i64)))
        .filter(HackingSession::challenge_id.eq(challenge.id))
        .first()
        .await?;
    assert!(session.is_none());

    Ok(())
}
