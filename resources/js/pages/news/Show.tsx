import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, User } from 'lucide-react';

interface NewsAuthor {
    id: number;
    name: string;
}

interface NewsMedia {
    id: number;
    url: string;
    original_name?: string | null;
    filename?: string | null;
    width?: number | null;
    height?: number | null;
}

interface NewsData {
    id: number;
    title: string;
    slug: string;
    category?: string | null;
    content?: string | null;
    published_at?: string | null;
    author?: NewsAuthor | null;
    featured_media?: NewsMedia | null;
}

interface Props {
    news: NewsData;
}

export default function Show({ news }: Props) {
    return (
        <>
            <Head title={`${news.title} — SMK Grafika`} />

            <main className="min-h-screen bg-white">
                {/* Header */}
                <header className="border-b border-slate-200 bg-white">
                    <div className="mx-auto flex max-w-6xl items-center px-5 py-4 sm:px-8">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-950"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Kembali ke Beranda
                        </Link>
                    </div>
                </header>

                <article className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
                    {/* Category */}
                    {news.category && (
                        <div className="mb-5">
                            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                                {news.category}
                            </span>
                        </div>
                    )}

                    {/* Title */}
                    <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                        {news.title}
                    </h1>

                    {/* Meta */}
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                        {news.published_at && (
                            <div className="flex items-center gap-2">
                                <CalendarDays className="h-4 w-4" />
                                <span>{news.published_at}</span>
                            </div>
                        )}

                        {news.author && (
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4" />
                                <span>{news.author.name}</span>
                            </div>
                        )}
                    </div>

                    {/* Featured Image */}
                    {news.featured_media?.url && (
                        <figure className="mt-9 overflow-hidden rounded-2xl bg-slate-100">
                            <img
                                src={news.featured_media.url}
                                alt={
                                    news.featured_media.original_name ||
                                    news.featured_media.filename ||
                                    news.title
                                }
                                className="mx-auto h-auto max-h-[620px] w-full object-contain"
                            />
                        </figure>
                    )}

                    {/* Article Content */}
                    <div
                        className="
                            mt-10
                            text-[17px]
                            leading-8
                            text-slate-700

                            [&_p]:mb-6

                            [&_h1]:mb-5
                            [&_h1]:mt-10
                            [&_h1]:text-3xl
                            [&_h1]:font-bold
                            [&_h1]:leading-tight
                            [&_h1]:text-slate-950

                            [&_h2]:mb-4
                            [&_h2]:mt-10
                            [&_h2]:text-2xl
                            [&_h2]:font-bold
                            [&_h2]:leading-tight
                            [&_h2]:text-slate-950

                            [&_h3]:mb-3
                            [&_h3]:mt-8
                            [&_h3]:text-xl
                            [&_h3]:font-semibold
                            [&_h3]:text-slate-950

                            [&_ul]:mb-6
                            [&_ul]:list-disc
                            [&_ul]:pl-7

                            [&_ol]:mb-6
                            [&_ol]:list-decimal
                            [&_ol]:pl-7

                            [&_li]:mb-2

                            [&_blockquote]:my-8
                            [&_blockquote]:border-l-4
                            [&_blockquote]:border-slate-300
                            [&_blockquote]:pl-5
                            [&_blockquote]:italic
                            [&_blockquote]:text-slate-500

                            [&_a]:text-blue-600
                            [&_a]:underline
                            [&_a]:underline-offset-2

                            [&_img]:mx-auto
                            [&_img]:my-8
                            [&_img]:block
                            [&_img]:h-auto
                            [&_img]:max-w-full
                            [&_img]:rounded-2xl
                        "
                        dangerouslySetInnerHTML={{
                            __html:
                                news.content ||
                                '<p>Belum ada isi berita.</p>',
                        }}
                    />
                </article>
            </main>
        </>
    );
}