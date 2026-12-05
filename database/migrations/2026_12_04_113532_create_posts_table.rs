use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("posts", |table| {
            table.id();
            table.string("title");
            table.string("slug").unique();
            table.string("topic");
            table.text("excerpt");
            table.long_text("body");
            table.integer("reading_minutes").default(3);
            table.timestamp("published_at").nullable().index();
            table.timestamps();
        })
        .await
}
