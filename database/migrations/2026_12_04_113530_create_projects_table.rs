use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("projects", |table| {
            table.id();
            table.string("title");
            table.string("slug").unique();
            table.string("category");
            table.text("summary");
            table.long_text("description");
            table.string("role");
            table.json("tools");
            table.string("project_url").nullable();
            table.boolean("is_featured").default(false);
            table.integer("sort_order").default(0);
            table.timestamps();

            table.index(["is_featured", "sort_order"]);
        })
        .await
}
