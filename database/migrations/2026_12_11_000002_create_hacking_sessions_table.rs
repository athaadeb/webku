use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("hacking_sessions", |table| {
            table.id();
            table.foreign_id("user_id").nullable().constrained();
            table.integer("challenge_id");
            table.integer("score").default(0);
            table.integer("mistakes").default(0);
            table.integer("time_spent").default(0);
            table.boolean("is_completed").default(false);
            table.timestamps();
        })
        .await
}
