use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("site_profiles", |table| {
            table.string("theme").default("clean");
        })
        .await
}
