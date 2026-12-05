use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("contact_messages", |table| {
            table.id();
            table.string("name");
            table.string("email");
            table.string("subject");
            table.text("message");
            table.timestamps();
        })
        .await
}
