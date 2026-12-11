use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("mail_accounts", |table| {
            table.id();
            table.string("name");
            table.string("email");
            table.string("imap_host");
            table.integer("imap_port").default(993);
            table.string("imap_encryption").default("ssl");
            table.string("imap_username");
            table.text("imap_password");
            table.string("smtp_host");
            table.integer("smtp_port").default(465);
            table.string("smtp_encryption").default("ssl");
            table.string("smtp_username");
            table.text("smtp_password");
            table.string("from_name").nullable();
            table.timestamps();
        })
        .await
}
