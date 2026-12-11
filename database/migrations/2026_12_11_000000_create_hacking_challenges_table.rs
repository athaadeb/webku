use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("hacking_challenges", |table| {
            table.id();
            table.integer("level").unique();
            table.string("title");
            table.text("description");
            table.string("difficulty");
            table.string("tags").nullable();
            table.integer("target_score").default(100);
            table.integer("time_limit").default(30);
            table.string("question_pool_id");
            table.boolean("is_locked").default(false);
            table.timestamps();
        })
        .await
}
