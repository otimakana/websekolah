import { Head, Link, useForm } from '@inertiajs/react'
import { ArrowLeft, Save } from 'lucide-react'
import AdminLayout from '@/layouts/admin/AdminLayout'

type Page = {
    id: number
    title: string
    slug: string
    excerpt: string | null
    template: string
    status: string
    meta_title: string | null
    meta_description: string | null
}

export default function Edit({
    page,
}: {
    page: Page
}) {
    const { data, setData, put, processing, errors } =
        useForm({
            title: page.title,
            slug: page.slug,
            excerpt: page.excerpt ?? '',
            template: page.template,
            status: page.status,
            meta_title: page.meta_title ?? '',
            meta_description:
                page.meta_description ?? '',
        })

    const submit = (
        event: React.FormEvent,
    ) => {
        event.preventDefault()

        put(`/admin/pages/${page.id}`)
    }

    return (
        <AdminLayout>
            <Head title={`Edit - ${page.title}`} />

            <div className="mx-auto max-w-5xl space-y-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/pages"
                        className="rounded-xl p-2 text-slate-500 hover:bg-white"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Edit Halaman
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            {page.title}
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                    <div className="grid gap-5">
                        <Field label="Judul">
                            <input
                                value={data.title}
                                onChange={(e) =>
                                    setData(
                                        'title',
                                        e.target.value,
                                    )
                                }
                                className="input"
                            />
                        </Field>

                        <Field label="Slug">
                            <input
                                value={data.slug}
                                onChange={(e) =>
                                    setData(
                                        'slug',
                                        e.target.value,
                                    )
                                }
                                className="input"
                            />
                        </Field>

                        <Field label="Ringkasan">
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
                            />
                        </Field>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Template">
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

                            <Field label="Status">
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

                                    <option value="archived">
                                        Archived
                                    </option>
                                </select>
                            </Field>
                        </div>

                        <hr className="my-2 border-slate-100" />

                        <Field label="Meta Title">
                            <input
                                value={data.meta_title}
                                onChange={(e) =>
                                    setData(
                                        'meta_title',
                                        e.target.value,
                                    )
                                }
                                className="input"
                            />
                        </Field>

                        <Field label="Meta Description">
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

                    <div className="mt-8 flex justify-end gap-3">
                        <Link
                            href="/admin/pages"
                            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            Kembali
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            <Save size={17} />

                            {processing
                                ? 'Menyimpan...'
                                : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    )
}

function Field({
    label,
    children,
}: {
    label: string
    children: React.ReactNode
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
                {label}
            </label>

            {children}
        </div>
    )
}