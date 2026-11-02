import { X } from 'lucide-react';

interface PreviewMedia {
    id: number;
    url: string;
    original_name?: string | null;
    filename?: string | null;
}

interface NewsPreviewModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    category: string;
    content: string;
    media: PreviewMedia | null;
    isPublished: boolean;
}

export default function NewsPreviewModal({
    open,
    onClose,
    title,
    category,
    content,
    media,
    isPublished,
}: NewsPreviewModalProps) {
    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
            <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Preview Berita
                        </p>

                        <p className="mt-0.5 text-sm text-slate-500">
                            Tampilan sebelum berita disimpan
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="overflow-y-auto">
                    <article className="mx-auto max-w-4xl px-6 py-10 sm:px-10">
                        <div className="mb-5 flex flex-wrap items-center gap-2">
                            {category && (
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                    {category}
                                </span>
                            )}

                            <span
                                className={[
                                    'rounded-full px-3 py-1 text-xs font-semibold',
                                    isPublished
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-amber-50 text-amber-700',
                                ].join(' ')}
                            >
                                {isPublished ? 'Akan diterbitkan' : 'Draft'}
                            </span>
                        </div>

                        <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                            {title || 'Judul berita'}
                        </h1>

                        <p className="mt-3 text-sm text-slate-400">
                            Preview · Berita Sekolah
                        </p>

                        {media?.url && (
                            <div className="mt-8 overflow-hidden rounded-2xl bg-slate-100">
                                <img
                                    src={media.url}
                                    alt={
                                        media.original_name ||
                                        media.filename ||
                                        title
                                    }
                                    className="h-auto max-h-[560px] w-full object-contain"
                                />
                            </div>
                        )}

                        <div
                            className="
    text-[17px]
    leading-8
    text-slate-700

    [&_p]:mb-5

    [&_h1]:mb-5
    [&_h1]:text-3xl
    [&_h1]:font-bold
    [&_h1]:text-slate-950

    [&_h2]:mb-4
    [&_h2]:text-2xl
    [&_h2]:font-bold
    [&_h2]:text-slate-950

    [&_h3]:mb-3
    [&_h3]:text-xl
    [&_h3]:font-semibold
    [&_h3]:text-slate-950

    [&_ul]:mb-5
    [&_ul]:list-disc
    [&_ul]:pl-6

    [&_ol]:mb-5
    [&_ol]:list-decimal
    [&_ol]:pl-6

    [&_blockquote]:my-6
    [&_blockquote]:border-l-4
    [&_blockquote]:border-slate-300
    [&_blockquote]:pl-5
    [&_blockquote]:italic
    [&_blockquote]:text-slate-500

    [&_a]:text-blue-600
    [&_a]:underline

    [&_img]:my-8
    [&_img]:mx-auto
    [&_img]:block
    [&_img]:h-auto
    [&_img]:max-w-full
    [&_img]:rounded-2xl
"
                            dangerouslySetInnerHTML={{
                                __html:
                                    content ||
                                    '<p class="text-slate-400">Belum ada isi berita.</p>',
                            }}
                        />
                    </article>
                </div>
            </div>
        </div>
    );
}