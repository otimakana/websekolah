import { Head } from '@inertiajs/react';

import {

    ArrowLeft,

    ExternalLink,

    Facebook,

    Instagram,

    Play,

    Trophy,

    Users,

    Youtube,

} from 'lucide-react';



type PageData = {

    id: number;

    title: string;

    slug: string;

    status: string;

};



type PageBlock = {

    id: number;

    page_id: number;

    type: string;

    content: Record<string, unknown> | null;

    sort_order: number;

    is_active: boolean;

};



type Props = {

    page: PageData;

    blocks: PageBlock[];

};



function text(value: unknown, fallback = '') {

    if (value === null || value === undefined) {

        return fallback;

    }



    return String(value);

}



function imageUrl(value: unknown) {

    const url = text(value);



    if (!url) {

        return '';

    }



    return url;

}



function Section({

    children,

    className = '',

}: {

    children: React.ReactNode;

    className?: string;

}) {

    return (

        <section className={`w-full py-16 md:py-20 ${className}`}>

            <div className="mx-auto w-full max-w-7xl px-5 md:px-8">

                {children}

            </div>

        </section>

    );

}



function SectionTitle({

    title,

    description,

}: {

    title: string;

    description?: string;

}) {

    return (

        <div className="mb-10 text-center">

            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">

                {title}

            </h2>



            {description && (

                <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-500">

                    {description}

                </p>

            )}

        </div>

    );

}



function Hero({ content }: { content: Record<string, unknown> }) {

    const title = text(content.title, 'Selamat Datang');

    const subtitle = text(

        content.subtitle,

        'Membangun generasi unggul untuk masa depan.',

    );

    const buttonText = text(content.button_text);

    const buttonUrl = text(content.button_url, '#');

    const image = imageUrl(content.image);



    return (

        <section

            className="relative flex min-h-[560px] items-center overflow-hidden bg-slate-950"

            style={

                image

                    ? {

                          backgroundImage: `linear-gradient(90deg, rgba(15,23,42,.92), rgba(15,23,42,.58), rgba(15,23,42,.18)), url("${image}")`,

                          backgroundPosition: 'center',

                          backgroundSize: 'cover',

                      }

                    : undefined

            }

        >

            {!image && (

                <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-800 to-slate-700" />

            )}



            <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-24 md:px-8">

                <div className="max-w-3xl">

                    <span className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur">

                        Website Sekolah

                    </span>



                    <h1 className="text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">

                        {title}

                    </h1>



                    <p className="mt-6 max-w-2xl text-lg leading-8 text-white/80 md:text-xl">

                        {subtitle}

                    </p>



                    {buttonText && (

                        <a

                            href={buttonUrl}

                            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"

                        >

                            {buttonText}

                            <ExternalLink size={17} />

                        </a>

                    )}

                </div>

            </div>

        </section>

    );

}



function TextBlock({

    content,

}: {

    content: Record<string, unknown>;

}) {

    const heading = text(content.heading);

    const body = text(content.body);



    return (

        <Section>

            <div className="mx-auto max-w-4xl">

                {heading && (

                    <h2 className="mb-5 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">

                        {heading}

                    </h2>

                )}



                <div className="whitespace-pre-line text-lg leading-8 text-slate-600">

                    {body}

                </div>

            </div>

        </Section>

    );

}



function ImageBlock({

    content,

}: {

    content: Record<string, unknown>;

}) {

    const image = imageUrl(content.image);

    const alt = text(content.alt, 'Gambar');

    const caption = text(content.caption);



    if (!image) {

        return null;

    }



    return (

        <Section>

            <figure className="mx-auto max-w-5xl">

                <img

                    src={image}

                    alt={alt}

                    className="w-full rounded-3xl object-cover shadow-xl"

                />



                {caption && (

                    <figcaption className="mt-3 text-center text-sm text-slate-500">

                        {caption}

                    </figcaption>

                )}

            </figure>

        </Section>

    );

}



function GalleryBlock({
    content,
}: {
    content: Record<string, unknown>;
}) {
    const title = text(content.title, 'Galeri Sekolah');

    const items = Array.isArray(content.items)
        ? content.items
        : [];

    const getGalleryImage = (item: unknown): {
        url: string;
        alt: string;
    } => {
        if (typeof item === 'string') {
            return {
                url: imageUrl(item),
                alt: 'Galeri Sekolah',
            };
        }

        if (typeof item !== 'object' || item === null) {
            return {
                url: '',
                alt: 'Galeri Sekolah',
            };
        }

        const data = item as Record<string, unknown>;

        // Builder menyimpan URL sebagai `url`.
        // `image` dan `path` tetap didukung untuk kompatibilitas data lama.
        const url = imageUrl(
            data.url ?? data.image ?? data.path ?? '',
        );

        const alt = text(
            data.original_name ?? data.filename ?? data.alt,
            'Galeri Sekolah',
        );

        return {
            url,
            alt,
        };
    };

    const images = items
        .map(getGalleryImage)
        .filter((item) => Boolean(item.url));

    return (
        <Section className="bg-slate-50">
            <SectionTitle title={title} />

            {images.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {images.map((item, index) => (
                        <figure
                            key={`${item.url}-${index}`}
                            className="group overflow-hidden rounded-2xl bg-white shadow-sm"
                        >
                            <img
                                src={item.url}
                                alt={item.alt}
                                className="aspect-[3/2] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                            />
                        </figure>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-400">
                    Belum ada gambar galeri.
                </div>
            )}
        </Section>
    );
}

function DynamicSection({

    type,

    content,

}: {

    type: string;

    content: Record<string, unknown>;

}) {

    const titleMap: Record<string, string> = {

        latest_news: 'Berita Terbaru',

        latest_videos: 'Video Terbaru',

        programs: 'Program Keahlian',

        teachers: 'Guru dan Tenaga Kependidikan',

        achievements: 'Prestasi Sekolah',

        social_links: 'Ikuti Kami',

    };



    const title = text(

        content.title,

        titleMap[type] ?? 'Section',

    );



    const icons: Record<string, React.ElementType> = {

        latest_videos: Play,

        programs: Users,

        teachers: Users,

        achievements: Trophy,

    };



    const Icon = icons[type] ?? ExternalLink;



    return (

        <Section className="bg-white">

            <SectionTitle title={title} />



            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                {Array.from({

                    length: Math.min(

                        Number(content.limit) || 6,

                        6,

                    ),

                }).map((_, index) => (

                    <div

                        key={index}

                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"

                    >

                        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">

                            <Icon size={21} />

                        </div>



                        <div className="h-4 w-3/4 rounded bg-slate-100" />

                        <div className="mt-3 h-3 w-full rounded bg-slate-100" />

                        <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />

                    </div>

                ))}

            </div>

        </Section>

    );

}



function SocialLinks({

    content,

}: {

    content: Record<string, unknown>;

}) {

    const title = text(content.title, 'Ikuti Kami');



    return (

        <Section className="bg-slate-950">

            <div className="text-center">

                <h2 className="text-3xl font-bold text-white">

                    {title}

                </h2>



                <div className="mt-7 flex justify-center gap-3">

                    {[Facebook, Instagram, Youtube].map(

                        (Icon, index) => (

                            <a

                                key={index}

                                href="#"

                                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"

                            >

                                <Icon size={20} />

                            </a>

                        ),

                    )}

                </div>

            </div>

        </Section>

    );

}



function RenderBlock({

    block,

}: {

    block: PageBlock;

}) {

    if (!block.is_active) {

        return null;

    }



    const content = block.content ?? {};



    switch (block.type) {

        case 'hero':

            return <Hero content={content} />;



        case 'text':

            return <TextBlock content={content} />;



        case 'image':

            return <ImageBlock content={content} />;



        case 'gallery':

            return <GalleryBlock content={content} />;



        case 'social_links':

            return <SocialLinks content={content} />;



        case 'latest_news':

        case 'latest_videos':

        case 'programs':

        case 'teachers':

        case 'achievements':

            return (

                <DynamicSection

                    type={block.type}

                    content={content}

                />

            );



        default:

            return null;

    }

}



export default function PagePreview({

    page,

    blocks,

}: Props) {

    return (

        <>

            <Head title={`Preview — ${page.title}`} />



            <div className="min-h-screen bg-white">

                {/* Preview Toolbar */}

                <div className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">

                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">

                        <div className="flex min-w-0 items-center gap-3">

                            <a

                                href={`/admin/pages/${page.id}/builder`}

                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50"

                                title="Kembali ke Builder"

                            >

                                <ArrowLeft size={17} />

                            </a>



                            <div className="min-w-0">

                                <div className="flex items-center gap-2">

                                    <h1 className="truncate text-sm font-semibold text-slate-900">

                                        {page.title}

                                    </h1>



                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">

                                        PREVIEW

                                    </span>

                                </div>



                                <p className="text-xs text-slate-400">

                                    Draft halaman • belum dipublikasikan

                                </p>

                            </div>

                        </div>



                        <a

                            href={`/admin/pages/${page.id}/builder`}

                            className="hidden rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 sm:inline-flex"

                        >

                            Kembali ke Builder

                        </a>

                    </div>

                </div>



                {/* Page */}

                <main>

                    {blocks.length > 0 ? (

                        blocks.map((block) => (

                            <RenderBlock

                                key={block.id}

                                block={block}

                            />

                        ))

                    ) : (

                        <div className="flex min-h-[70vh] items-center justify-center px-6">

                            <div className="text-center">

                                <h2 className="text-2xl font-bold text-slate-900">

                                    Halaman belum memiliki blok

                                </h2>



                                <p className="mt-2 text-slate-500">

                                    Tambahkan blok dari Page Builder

                                    untuk melihat preview.

                                </p>

                            </div>

                        </div>

                    )}

                </main>

            </div>

        </>

    );

}