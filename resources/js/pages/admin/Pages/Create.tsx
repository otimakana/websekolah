import { Head, Link, useForm } from '@inertiajs/react'
import { ArrowLeft, Save } from 'lucide-react'
import AdminLayout from '@/layouts/admin/AdminLayout'

export default function Create() {
    const { data, setData, post, processing, errors } =
        useForm({
            title: '',
            slug: '',
            excerpt: '',
            template: 'default',
            status: 'draft',
            meta_title: '',
            meta_description: '',
        })

    const submit = (
        event: React.FormEvent,
    ) => {
        event.preventDefault()

        post('/admin/pages')
    }

    return (
        <AdminLayout>
            <Head title="Tambah Halaman" />

            <div className="mx-auto max-w-5xl space-y-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/pages"
                        className="rounded-xl p-2 text-slate-500 hover:bg-white hover:text-slate-800"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Tambah Halaman
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Buat halaman baru untuk website.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-6"
                >
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="font-semibold text-slate-900">
                            Informasi Halaman
                        </h2>

                        <div className="mt-6 grid gap-5">
                            <Field
                                label="Judul"
                                required
                                error={errors.title}
                            >
                                <input
                                    value={data.title}
                                    onChange={(e) =>
                                        setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    className="input"
                                    placeholder="Contoh: Profil Sekolah"
                                />
                            </Field>

                            <Field
                                label="Slug"
                                error={errors.slug}
                            >
                                <input
                                    value={data.slug}
                                    onChange={(e) =>
                                        setData(
                                            'slug',
                                            e.target.value,
                                        )
                                    }
                                    className="input"
                                    placeholder="profil-sekolah"
                                />
                            </Field>

                            <Field
                                label="Ringkasan"
                                error={errors.excerpt}
                            >
                                <textarea
                                    value={data.excerpt}
                                    onChange={(e) =>
                                        setData(
                                            'excerpt',
                                            e.target.value,
                                        )
                                    }
                                    rows={4}
                                    className="input resize-none"
                                    placeholder="Ringkasan singkat halaman..."
                                />
                            </Field>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="font-semibold text-slate-900">
                            Pengaturan
                        </h2>

                        <div className="mt-6 grid gap-5 sm:grid-cols-2">
                            <Field
                                label="Template"
                                error={errors.template}
                            >
                                <select
                                    value={data.template}
                                    onChange={(e) =>
                                        setData(
                                            'template',
                                            e.target.value,
                                        )
                                    }
                                    className="input"
                                >
                                    <option value="default">
                                        Default
                                    </option>

                                    <option value="landing">
                                        Landing Page
                                    </option>

                                    <option value="full-width">
                                        Full Width
                                    </option>
                                </select>
                            </Field>

                            <Field
                                label="Status"
                                error={errors.status}
                            >
                                <select
                                    value={data.status}
                                    onChange={(e) =>
                                        setData(
                                            'status',
                                            e.target.value,
                                        )
                                    }
                                    className="input"
                                >
                                    <option value="draft">
                                        Draft
                                    </option>

                                    <option value="review">
                                        Review
                                    </option>

                                    <option value="published">
                                        Published
                                    </option>
                                </select>
                            </Field>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="font-semibold text-slate-900">
                            SEO
                        </h2>

                        <div className="mt-6 grid gap-5">
                            <Field
                                label="Meta Title"
                                error={errors.meta_title}
                            >
                                <input
                                    value={
                                        data.meta_title
                                    }
                                    onChange={(e) =>
                                        setData(
                                            'meta_title',
                                            e.target.value,
                                        )
                                    }
                                    className="input"
                                />
                            </Field>

                            <Field
                                label="Meta Description"
                                error={
                                    errors.meta_description
                                }
                            >
                                <textarea
                                    value={
                                        data.meta_description
                                    }
                                    onChange={(e) =>
                                        setData(
                                            'meta_description',
                                            e.target.value,
                                        )
                                    }
                                    rows={4}
                                    className="input resize-none"
                                />
                            </Field>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3">
                        <Link
                            href="/admin/pages"
                            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            <Save size={17} />

                            {processing
                                ? 'Menyimpan...'
                                : 'Simpan Halaman'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    )
}

function Field({
    label,
    required,
    error,
    children,
}: {
    label: string
    required?: boolean
    error?: string
    children: React.ReactNode
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
                {label}

                {required && (
                    <span className="ml-1 text-red-500">
                        *
                    </span>
                )}
            </label>

            {children}

            {error && (
                <p className="mt-1.5 text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    )
}