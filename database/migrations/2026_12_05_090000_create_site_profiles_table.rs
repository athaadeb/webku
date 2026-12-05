use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("site_profiles", |table| {
            table.id();
            table.string("name");
            table.string("role");
            table.string("location");
            table.text("tagline");
            table.text("summary");
            table.string("portrait");
            table.json("bio");
            table.json("interests");
            table.json("skills");
            table.timestamps();
        })
        .await
}
