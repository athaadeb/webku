use laravel::db::{self, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("posts", |table| {
            table.json("topics").default("[]");
        })
        .await?;

    db::query!("UPDATE posts SET topics = json_array(topic) WHERE trim(topic) <> ''")
        .update()
        .await?;

    tx.schema()
        .alter("posts", |table| {
            table.drop_column("topic");
        })
        .await
}
