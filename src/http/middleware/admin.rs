use laravel::http::{Next, middleware};
use laravel::prelude::*;

use crate::models::User;

#[middleware]
pub async fn require_admin(request: Request, next: Next) -> laravel::Result<Response> {
    let user: Option<User> = request.user().await?;

    let Some(user) = user else {
        if request.wants_json() {
            return Ok(StatusCode::UNAUTHORIZED.into_response());
        }

        return Ok(Redirect::to("/admin/login").into_response());
    };

    if !user.is_admin {
        laravel::abort!(403);
    }

    Ok(next.run(request).await)
}
