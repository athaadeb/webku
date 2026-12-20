use laravel::model::update;
use laravel::prelude::*;

use crate::models::User;

#[laravel::input]
#[validate(authenticated)]
pub struct ThemeForm {
    #[validate(one_of(["clean", "dark", "acid"]).message("Tema tidak dikenal."))]
    pub theme: String,
}

pub async fn update_theme(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<ThemeForm>,
) -> laravel::Result<Redirect> {
    let mut user = user;
    update!(user { theme: form.theme }).await?;

    Ok(Redirect::back())
}
