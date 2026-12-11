import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { AdminLayout } from '@/layouts/AdminLayout';

interface MailAccount {
    id: number;
    name: string;
    email: string;
    imap_host: string;
    imap_port: number;
    imap_encryption: string;
    imap_username: string;
    smtp_host: string;
    smtp_port: number;
    smtp_encryption: string;
    smtp_username: string;
    from_name: string | null;
}

interface MailDefaults {
    name: string;
    email: string;
    imap_host: string;
    imap_port: number;
    imap_encryption: string;
    imap_username: string;
    smtp_host: string;
    smtp_port: number;
    smtp_encryption: string;
    smtp_username: string;
}

interface EmailSettingsProps {
    account: MailAccount | null;
    defaults: MailDefaults;
}

const ENCRYPTION_OPTIONS = [
    { value: 'ssl', label: 'SSL/TLS' },
    { value: 'starttls', label: 'STARTTLS' },
    { value: 'none', label: 'Tanpa enkripsi' },
];

interface TextFieldProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    hint?: string;
    placeholder?: string;
    type?: 'text' | 'password' | 'number' | 'email';
    onChange: (value: string) => void;
}

function TextField({ id, label, value, error, hint, placeholder, type = 'text', onChange }: TextFieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <input
                id={id}
                name={id}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            {hint && !error && <p className="text-xs text-stone-500 dark:text-zinc-500">{hint}</p>}
            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

interface SelectFieldProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
}

function SelectField({ id, label, value, error, options, onChange }: SelectFieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <select
                id={id}
                name={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={Boolean(error)}
                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

export default function EmailSettings({ account, defaults }: EmailSettingsProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: account?.name ?? defaults.name,
        email: account?.email ?? defaults.email,
        imap_host: account?.imap_host ?? defaults.imap_host,
        imap_port: account?.imap_port ?? defaults.imap_port,
        imap_encryption: account?.imap_encryption ?? defaults.imap_encryption,
        imap_username: account?.imap_username ?? defaults.imap_username,
        imap_password: '',
        smtp_host: account?.smtp_host ?? defaults.smtp_host,
        smtp_port: account?.smtp_port ?? defaults.smtp_port,
        smtp_encryption: account?.smtp_encryption ?? defaults.smtp_encryption,
        smtp_username: account?.smtp_username ?? defaults.smtp_username,
        smtp_password: '',
        from_name: account?.from_name ?? '',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put('/admin/email/pengaturan', { preserveScroll: true });
    }

    return (
        <AdminLayout
            title="Pengaturan Email"
            description="Kredensial kotak masuk IMAP dan pengirim SMTP. Password disimpan terenkripsi di database."
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <section className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                    <header className="space-y-1">
                        <h2 className="text-base font-semibold tracking-tight">Identitas kotak masuk</h2>
                        <p className="text-sm text-stone-600 dark:text-zinc-400">
                            Nama ini hanya tampil di panel admin. Alamat email dipakai sebagai pengirim.
                        </p>
                    </header>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                            id="name"
                            label="Nama kotak masuk"
                            value={data.name}
                            error={errors.name}
                            onChange={(value) => setData('name', value)}
                        />
                        <TextField
                            id="email"
                            label="Alamat email"
                            type="email"
                            value={data.email}
                            error={errors.email}
                            placeholder="nama@contoh.com"
                            onChange={(value) => setData('email', value)}
                        />
                        <TextField
                            id="from_name"
                            label="Nama pengirim"
                            value={data.from_name}
                            error={errors.from_name}
                            hint="Opsional, tampil sebagai nama pengirim pada email keluar."
                            onChange={(value) => setData('from_name', value)}
                        />
                    </div>
                </section>

                <section className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                    <header className="space-y-1">
                        <h2 className="text-base font-semibold tracking-tight">Server IMAP</h2>
                        <p className="text-sm text-stone-600 dark:text-zinc-400">
                            Dipakai untuk membaca dan menghapus email dari kotak masuk.
                        </p>
                    </header>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                            id="imap_host"
                            label="Host IMAP"
                            value={data.imap_host}
                            error={errors.imap_host}
                            placeholder="imap.contoh.com"
                            onChange={(value) => setData('imap_host', value)}
                        />
                        <TextField
                            id="imap_port"
                            label="Port IMAP"
                            type="number"
                            value={String(data.imap_port)}
                            error={errors.imap_port}
                            onChange={(value) => setData('imap_port', Number(value))}
                        />
                        <SelectField
                            id="imap_encryption"
                            label="Enkripsi IMAP"
                            value={data.imap_encryption}
                            error={errors.imap_encryption}
                            options={ENCRYPTION_OPTIONS}
                            onChange={(value) => setData('imap_encryption', value)}
                        />
                        <TextField
                            id="imap_username"
                            label="Username IMAP"
                            value={data.imap_username}
                            error={errors.imap_username}
                            onChange={(value) => setData('imap_username', value)}
                        />
                        <TextField
                            id="imap_password"
                            label="Password IMAP"
                            type="password"
                            value={data.imap_password}
                            error={errors.imap_password}
                            hint={
                                account
                                    ? 'Kosongkan jika tidak ingin mengubah password.'
                                    : 'Wajib diisi saat pertama menyimpan.'
                            }
                            onChange={(value) => setData('imap_password', value)}
                        />
                    </div>
                </section>

                <section className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                    <header className="space-y-1">
                        <h2 className="text-base font-semibold tracking-tight">Server SMTP</h2>
                        <p className="text-sm text-stone-600 dark:text-zinc-400">
                            Dipakai untuk mengirim email dari panel admin.
                        </p>
                    </header>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                            id="smtp_host"
                            label="Host SMTP"
                            value={data.smtp_host}
                            error={errors.smtp_host}
                            placeholder="smtp.contoh.com"
                            onChange={(value) => setData('smtp_host', value)}
                        />
                        <TextField
                            id="smtp_port"
                            label="Port SMTP"
                            type="number"
                            value={String(data.smtp_port)}
                            error={errors.smtp_port}
                            onChange={(value) => setData('smtp_port', Number(value))}
                        />
                        <SelectField
                            id="smtp_encryption"
                            label="Enkripsi SMTP"
                            value={data.smtp_encryption}
                            error={errors.smtp_encryption}
                            options={ENCRYPTION_OPTIONS}
                            onChange={(value) => setData('smtp_encryption', value)}
                        />
                        <TextField
                            id="smtp_username"
                            label="Username SMTP"
                            value={data.smtp_username}
                            error={errors.smtp_username}
                            onChange={(value) => setData('smtp_username', value)}
                        />
                        <TextField
                            id="smtp_password"
                            label="Password SMTP"
                            type="password"
                            value={data.smtp_password}
                            error={errors.smtp_password}
                            hint={
                                account
                                    ? 'Kosongkan jika tidak ingin mengubah password.'
                                    : 'Wajib diisi saat pertama menyimpan.'
                            }
                            onChange={(value) => setData('smtp_password', value)}
                        />
                    </div>
                </section>

                <div className="flex items-center justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan kredensial'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
