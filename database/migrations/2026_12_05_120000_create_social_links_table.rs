use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("social_links", |table| {
            table.id();
            table.string("platform");
            table.string("label");
            table.string("url");
            table.string("handle").nullable();
            table.integer("sort_order").default(0);
            table.timestamps();

            table.index(["sort_order"]);
        })
        .await
}
