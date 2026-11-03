import { Head, Link, router } from '@inertiajs/react';


import {


    ArrowLeft,


    Eye,


    GripVertical,


    Image as ImageIcon,


    LayoutTemplate,


    Menu,


    Newspaper,


    PlaySquare,


    Plus,


    Save,


    Settings2,


    Share2,


    Sparkles,


    Trash2,


    Users,


    Trophy,


    X,


    FileText,


    Images,

    Upload,

    Search,

    Check,

    Loader2,


} from 'lucide-react';


import { useEffect, useMemo, useState } from 'react';


import AdminLayout from '@/layouts/admin/AdminLayout';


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


type BlockDefinition = {


    type: string;


    label: string;


    description: string;


    icon: React.ElementType;


};


const BLOCKS: BlockDefinition[] = [


    {


        type: 'hero',


        label: 'Hero',


        description: 'Banner utama halaman',


        icon: LayoutTemplate,


    },


    {


        type: 'text',


        label: 'Text',


        description: 'Judul dan teks konten',


        icon: FileText,


    },


    {


        type: 'image',


        label: 'Image',


        description: 'Gambar tunggal',


        icon: ImageIcon,


    },


    {


        type: 'gallery',


        label: 'Gallery',


        description: 'Galeri foto',


        icon: Images,


    },


    {


        type: 'latest_news',


        label: 'Latest News',


        description: 'Berita terbaru',


        icon: Newspaper,


    },


    {


        type: 'latest_videos',


        label: 'Latest Videos',


        description: 'Video terbaru',


        icon: PlaySquare,


    },


    {


        type: 'programs',


        label: 'Programs',


        description: 'Program sekolah',


        icon: LayoutTemplate,


    },


    {


        type: 'teachers',


        label: 'Teachers',


        description: 'Data guru',


        icon: Users,


    },


    {


        type: 'achievements',


        label: 'Achievements',


        description: 'Prestasi sekolah',


        icon: Trophy,


    },


    {


        type: 'social_links',


        label: 'Social Links',


        description: 'Media sosial',


        icon: Share2,


    },


];


function blockTitle(type: string): string {


    return (


        BLOCKS.find((block) => block.type === type)?.label ??


        type.replaceAll('_', ' ')


    );


}


function blockIcon(type: string): React.ElementType {


    return (


        BLOCKS.find((block) => block.type === type)?.icon ??


LayoutTemplate


    );


}


function defaultContent(type: string): Record<string, unknown> {


    switch (type) {


        case 'hero':


            return {


                title: 'Selamat Datang',


                subtitle: 'Membangun generasi unggul untuk masa depan.',


                button_text: 'Selengkapnya',


                button_url: '#',


                image: '',


            };


        case 'text':


            return {


                heading: 'Judul Section',


                body: 'Tulis konten halaman di sini.',


            };


        case 'image':


            return {


                image: '',


                alt: '',


                caption: '',


            };


        case 'gallery':


            return {


                title: 'Galeri Sekolah',


                items: [],


            };


        case 'latest_news':


            return {


                title: 'Berita Terbaru',


                limit: 6,


            };


        case 'latest_videos':


            return {


                title: 'Video Terbaru',


                limit: 6,


            };


        case 'programs':


            return {


                title: 'Program Keahlian',


                limit: 6,


            };


        case 'teachers':


            return {


                title: 'Guru dan Tenaga Kependidikan',


                limit: 8,


            };


        case 'achievements':


            return {


                title: 'Prestasi Sekolah',


                limit: 6,


            };


        case 'social_links':


            return {


                title: 'Ikuti Kami',


            };


        default:


            return {};


    }


}


export default function Builder({ page, blocks: initialBlocks }: Props) {


    const [blocks, setBlocks] = useState<PageBlock[]>(initialBlocks);


    const [selectedId, setSelectedId] = useState<number | null>(


        initialBlocks[0]?.id ?? null,


    );


    const [draggedId, setDraggedId] = useState<number | null>(null);


    const [saving, setSaving] = useState(false);


    const [adding, setAdding] = useState(false);


    const selectedBlock = useMemo(


        () => blocks.find((block) => block.id === selectedId) ?? null,


        [blocks, selectedId],


    );


    const addBlock = (type: string) => {


        setAdding(true);


        router.post(


            `/admin/pages/${page.id}/builder/blocks`,


            {


                type,


                content: defaultContent(type),


            },


            {


                preserveScroll: true,


                onSuccess: () => {


                    router.reload({


                        only: ['blocks'],


                        preserveScroll: true,


                        onSuccess: (visit) => {


                            const freshBlocks =


                                (visit.props.blocks as PageBlock[]) ?? [];


                            setBlocks(freshBlocks);


                            const newest =


                                [...freshBlocks].sort(


                                    (a, b) => b.id - a.id,


                                )[0];


                            if (newest) {


                                setSelectedId(newest.id);


                            }


                        },


                    });


                },


                onFinish: () => setAdding(false),


            },


        );


    };


    const updateBlockLocal = (


id: number,


content: Record<string, unknown>,


    ) => {


        setBlocks((current) =>


            current.map((block) =>


                block.id === id


                    ? {


                          ...block,


                          content,


                      }


                    : block,


            ),


        );


    };


    const saveBlock = (block: PageBlock) => {


        setSaving(true);


        router.patch(


            `/admin/page-blocks/${block.id}`,


            {


                content: block.content ?? {},


                type: block.type,


                is_active: block.is_active,


            },


            {


                preserveScroll: true,


                onFinish: () => setSaving(false),


            },


        );


    };


    const toggleBlock = (block: PageBlock) => {


        router.patch(


            `/admin/page-blocks/${block.id}/toggle`,


            {},


            {


                preserveScroll: true,


                onSuccess: () => {


                    setBlocks((current) =>


                        current.map((item) =>


                            item.id === block.id


                                ? {


                                      ...item,


                                      is_active: !item.is_active,


                                  }


                                : item,


                        ),


                    );


                },


            },


        );


    };


    const deleteBlock = (block: PageBlock) => {


        if (


            !window.confirm(


                `Hapus block "${blockTitle(block.type)}"?`,


            )


        ) {


            return;


        }


        router.delete(


            `/admin/page-blocks/${block.id}`,


            {


                preserveScroll: true,


                onSuccess: () => {


                    setBlocks((current) =>


                        current.filter(


                            (item) => item.id !== block.id,


                        ),


                    );


                    if (selectedId === block.id) {


                        setSelectedId(null);


                    }


                },


            },


        );


    };


    const reorderBlocks = (fromId: number, toId: number) => {


        const current = [...blocks];


        const fromIndex = current.findIndex(


            (item) => item.id === fromId,


        );


        const toIndex = current.findIndex(


            (item) => item.id === toId,


        );


        if (fromIndex === -1 || toIndex === -1) {


            return;


        }


        const [moved] = current.splice(fromIndex, 1);


        current.splice(toIndex, 0, moved);


        const reordered = current.map((block, index) => ({


            ...block,


            sort_order: index,


        }));


        setBlocks(reordered);


        router.patch(
            `/admin/pages/${page.id}/builder/blocks/reorder`,


            {


                blocks: reordered.map((block) => ({


                    id: block.id,


                    sort_order: block.sort_order,


                })),


            },


            {


                preserveScroll: true,


            },


        );


    };


    return (


        <>


            <Head title={`Builder - ${page.title}`} />


            <AdminLayout>


                <div className="flex h-[calc(100vh-64px)] min-h-0 flex-col overflow-hidden bg-slate-100">


                    {/* HEADER */}


                    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5">


                        <div className="flex items-center gap-4">


                            <Link


                                href={'/admin/pages'}


                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"


                            >


                                <ArrowLeft size={18} />


                            </Link>


                            <div>


                                <div className="flex items-center gap-2">


                                    <h1 className="text-base font-semibold text-slate-900">


                                        {page.title}


                                    </h1>


                                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">


                                        Page Builder


                                    </span>


                                </div>


                                <p className="text-xs text-slate-500">


                                    /{page.slug}


                                </p>


                            </div>


                        </div>


                        <div className="flex items-center gap-2">


                            <Link


                                href={`/admin/pages/${page.id}/preview`}


                                target="_blank"


                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"


                            >


                                <Eye size={16} />


                                Preview


                            </Link>


                            <button


                                type="button"


                                className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-sm font-medium text-white transition hover:bg-blue-700"


                                onClick={() => {


                                    if (selectedBlock) {


                                        saveBlock(selectedBlock);


                                    }


                                }}


                                disabled={!selectedBlock || saving}


                            >


                                <Save size={16} />


                                {saving ? 'Menyimpan...' : 'Simpan'}


                            </button>


                        </div>


                    </header>


                    {/* BUILDER */}


                    <div className="flex min-h-0 flex-1">


                        {/* LEFT SIDEBAR */}


                        <aside className="w-[260px] shrink-0 overflow-y-auto border-r border-slate-200 bg-white">


                            <div className="border-b border-slate-200 px-4 py-4">


                                <div className="flex items-center gap-2">


                                    <Sparkles


                                        size={17}


                                        className="text-blue-600"


                                    />


                                    <div>


                                        <h2 className="text-sm font-semibold text-slate-900">


                                            Tambahkan Block


                                        </h2>


                                        <p className="text-[11px] text-slate-500">


                                            Pilih komponen halaman


                                        </p>


                                    </div>


                                </div>


                            </div>


                            <div className="space-y-2 p-3">


                                {BLOCKS.map((block) => {


                                    const Icon = block.icon;


                                    return (


                                        <button


                                            key={block.type}


                                            type="button"


                                            disabled={adding}


                                            onClick={() =>


                                                addBlock(block.type)


                                            }


                                            className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-blue-300 hover:bg-blue-50/40"


                                        >


                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-blue-100 group-hover:text-blue-600">


                                                <Icon size={17} />


                                            </span>


                                            <span className="min-w-0 flex-1">


                                                <span className="block text-sm font-medium text-slate-800">


                                                    {block.label}


                                                </span>


                                                <span className="block truncate text-[11px] text-slate-500">


                                                    {block.description}


                                                </span>


                                            </span>


                                            <Plus


                                                size={15}


                                                className="text-slate-400 group-hover:text-blue-600"


                                            />


                                        </button>


                                    );


                                })}


                            </div>


                        </aside>


                        {/* CANVAS */}


                        <main className="min-w-0 flex-1 overflow-y-auto bg-slate-100 p-6">


                            <div className="mx-auto max-w-4xl">


                                <div className="mb-4 flex items-center justify-between">


                                    <div>


                                        <h2 className="text-sm font-semibold text-slate-800">


                                            Canvas


                                        </h2>


                                        <p className="text-xs text-slate-500">


                                            Susun block sesuai kebutuhan


                                            halaman.


                                        </p>


                                    </div>


                                    <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-500 shadow-sm">


                                        {blocks.length} block


                                    </span>


                                </div>


                                <div className="space-y-3">


                                    {blocks.length === 0 ? (


                                        <div className="flex min-h-[500px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white">


                                            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">


                                                <LayoutTemplate


                                                    size={25}


                                                />


                                            </div>


                                            <h3 className="text-sm font-semibold text-slate-800">


                                                Halaman masih kosong


                                            </h3>


                                            <p className="mt-1 text-xs text-slate-500">


                                                Pilih block dari panel sebelah


                                                kiri.


                                            </p>


                                        </div>


                                    ) : (


                                        blocks.map((block) => {


                                            const Icon = blockIcon(


                                                block.type,


                                            );


                                            const selected =


                                                selectedId === block.id;


                                            return (


                                                <div


                                                    key={block.id}


                                                    draggable


                                                    onDragStart={() =>


                                                        setDraggedId(


                                                            block.id,


                                                        )


                                                    }


                                                    onDragOver={(event) =>


                                                        event.preventDefault()


                                                    }


                                                    onDrop={() => {


                                                        if (


                                                            draggedId &&


                                                            draggedId !==


                                                                block.id


                                                        ) {


                                                            reorderBlocks(


                                                                draggedId,


                                                                block.id,


                                                            );


                                                        }


                                                        setDraggedId(null);


                                                    }}


                                                    onClick={() =>


                                                        setSelectedId(


                                                            block.id,


                                                        )


                                                    }


                                                    className={`group relative cursor-pointer rounded-2xl border bg-white transition ${


                                                        selected


                                                            ? 'border-blue-500 ring-2 ring-blue-100'


                                                            : 'border-slate-200 hover:border-slate-300'


                                                    } ${


                                                        !block.is_active


                                                            ? 'opacity-60'


                                                            : ''


                                                    }`}


                                                >


                                                    {/* BLOCK TOOLBAR */}


                                                    <div className="flex h-11 items-center justify-between border-b border-slate-100 px-3">


                                                        <div className="flex items-center gap-2">


                                                            <button


                                                                type="button"


                                                                className="cursor-grab text-slate-400 hover:text-slate-700"


                                                                title="Drag untuk memindahkan"


                                                                onClick={(


                                                                    event,


                                                                ) =>


                                                                    event.stopPropagation()


                                                                }


                                                            >


                                                                <GripVertical


                                                                    size={


                                                                        17


                                                                    }


                                                                />


                                                            </button>


                                                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">


                                                                <Icon


                                                                    size={


                                                                        14


                                                                    }


                                                                />


                                                            </span>


                                                            <span className="text-xs font-semibold text-slate-700">


                                                                {blockTitle(


                                                                    block.type,


                                                                )}


                                                            </span>


                                                            {!block.is_active && (


                                                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">


                                                                    Nonaktif


                                                                </span>


                                                            )}


                                                        </div>


                                                        <div


                                                            className="flex items-center gap-1"


                                                            onClick={(


                                                                event,


                                                            ) =>


                                                                event.stopPropagation()


                                                            }


                                                        >


                                                            <button


                                                                type="button"


                                                                onClick={() =>


                                                                    toggleBlock(


                                                                        block,


                                                                    )


                                                                }


                                                                className="rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100"


                                                            >


                                                                {block.is_active


                                                                    ? 'Nonaktifkan'


                                                                    : 'Aktifkan'}


                                                            </button>


                                                            <button


                                                                type="button"


                                                                onClick={() =>


                                                                    deleteBlock(


                                                                        block,


                                                                    )


                                                                }


                                                                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"


                                                                title="Hapus"


                                                            >


                                                                <Trash2


                                                                    size={


                                                                        14


                                                                    }


                                                                />


                                                            </button>


                                                        </div>


                                                    </div>


                                                    {/* BLOCK PREVIEW */}


                                                    <BlockPreview


                                                        block={block}


                                                    />


                                                </div>


                                            );


                                        })


                                    )}


                                </div>


                            </div>


                        </main>


                        {/* RIGHT PANEL */}


                        <aside className="w-[320px] shrink-0 overflow-y-auto border-l border-slate-200 bg-white">


                            <div className="border-b border-slate-200 px-4 py-4">


                                <div className="flex items-center gap-2">


                                    <Settings2


                                        size={17}


                                        className="text-slate-600"


                                    />


                                    <div>


                                        <h2 className="text-sm font-semibold text-slate-900">


                                            Pengaturan Block


                                        </h2>


                                        <p className="text-[11px] text-slate-500">


                                            Edit konten block terpilih


                                        </p>


                                    </div>


                                </div>


                            </div>


                            {!selectedBlock ? (


                                <div className="flex min-h-[400px] flex-col items-center justify-center px-6 text-center">


                                    <Menu


                                        size={28}


                                        className="mb-3 text-slate-300"


                                    />


                                    <p className="text-sm font-medium text-slate-700">


                                        Belum ada block dipilih


                                    </p>


                                    <p className="mt-1 text-xs text-slate-500">


                                        Klik salah satu block pada canvas.


                                    </p>


                                </div>


                            ) : (


                                <BlockEditor


                                    block={selectedBlock}


                                    onChange={(content) =>


                                        updateBlockLocal(


                                            selectedBlock.id,


                                            content,


                                        )


                                    }


                                    onSave={() =>


                                        saveBlock(selectedBlock)


                                    }


                                />


                            )}


                        </aside>


                    </div>


                </div>


            </AdminLayout>


        </>


    );


}


function BlockPreview({ block }: { block: PageBlock }) {


    const content = block.content ?? {};


    switch (block.type) {


        case 'hero':


            return (


                <div className="relative overflow-hidden rounded-b-2xl bg-slate-900 px-8 py-12">


                    <div className="relative z-10 max-w-xl">


                        <span className="mb-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-[10px] font-medium text-white/70">


                            HERO SECTION


                        </span>


                        <h3 className="text-2xl font-bold text-white">


                            {String(


                                content.title ||


                                    'Selamat Datang di Sekolah',


                            )}


                        </h3>


                        <p className="mt-2 text-sm leading-6 text-slate-300">


                            {String(


                                content.subtitle ||


                                    'Deskripsi singkat hero section.',


                            )}


                        </p>


                        <button


                            type="button"


                            className="mt-5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900"


                        >


                            {String(


                                content.button_text ||


                                    'Selengkapnya',


                            )}


                        </button>


                    </div>


                </div>


            );


        case 'text':


            return (


                <div className="px-8 py-8">


                    <h3 className="text-xl font-bold text-slate-900">


                        {String(


                            content.heading || 'Judul Section',


                        )}


                    </h3>


                    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">


                        {String(


                            content.body ||


                                'Tulis konten halaman di sini.',


                        )}


                    </p>


                </div>


            );


        case 'image':


            return (


                <div className="p-5">


                    <div className="flex h-48 items-center justify-center rounded-xl bg-slate-100">


                        <ImageIcon


                            size={36}


                            className="text-slate-300"


                        />


                    </div>


                    <p className="mt-2 text-center text-[11px] text-slate-400">


                        Gambar akan ditampilkan di sini


                    </p>


                </div>


            );


        case 'gallery': {
            const items = Array.isArray(content.items)
                ? (content.items as GalleryItem[])
                : [];

            return (
                <div className="p-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-slate-900">
                            {String(content.title || 'Galeri Sekolah')}
                        </h3>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-500">
                            {items.length} foto
                        </span>
                    </div>
                    {items.length === 0 ? (
                        <div className="mt-4 flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
                            <Images size={25} className="mb-2 text-slate-300" />
                            <p className="text-xs text-slate-400">Belum ada foto gallery</p>
                        </div>
                    ) : (
                        <div className="mt-4 grid grid-cols-3 gap-3">
                            {items.map((item, index) => (
                                <div key={item.media_id ?? item.id ?? index} className="overflow-hidden rounded-xl bg-slate-100">
                                    <img src={item.url} alt={item.original_name} className="aspect-[3/2] w-full object-cover" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );
        }

        case 'latest_news':


            return (


                <ContentPreview


                    icon={Newspaper}


                    title={String(


                        content.title || 'Berita Terbaru',


                    )}


                    description="Daftar berita terbaru akan ditampilkan pada website."


                />


            );


        case 'latest_videos':


            return (


                <ContentPreview


                    icon={PlaySquare}


                    title={String(


                        content.title || 'Video Terbaru',


                    )}


                    description="Video terbaru dari sekolah."


                />


            );


        case 'programs':


            return (


                <ContentPreview


                    icon={LayoutTemplate}


                    title={String(


                        content.title || 'Program Keahlian',


                    )}


                    description="Program sekolah atau program keahlian."


                />


            );


        case 'teachers':


            return (


                <ContentPreview


                    icon={Users}


                    title={String(


                        content.title ||


                            'Guru dan Tenaga Kependidikan',


                    )}


                    description="Data guru akan ditampilkan otomatis."


                />


            );


        case 'achievements':


            return (


                <ContentPreview


                    icon={Trophy}


                    title={String(


                        content.title || 'Prestasi Sekolah',


                    )}


                    description="Daftar prestasi sekolah."


                />


            );


        case 'social_links':


            return (


                <ContentPreview


                    icon={Share2}


                    title={String(


                        content.title || 'Ikuti Kami',


                    )}


                    description="Link media sosial sekolah."


                />


            );


        default:


            return (


                <div className="p-6">


                    <p className="text-sm text-slate-500">


                        Block {block.type}


                    </p>


                </div>


            );


    }


}


function ContentPreview({


    icon: Icon,


title,


description,


}: {


    icon: React.ElementType;


    title: string;


    description: string;


}) {


    return (


        <div className="p-6">


            <div className="mb-4 flex items-center gap-3">


                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">


                    <Icon size={19} />


                </span>


                <h3 className="text-lg font-bold text-slate-900">


                    {title}


                </h3>


            </div>


            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center">


                <p className="text-xs text-slate-500">


                    {description}


                </p>


            </div>


        </div>


    );


}


function BlockEditor({


block,


onChange,


onSave,


}: {


    block: PageBlock;


    onChange: (content: Record<string, unknown>) => void;


    onSave: () => void;


}) {


    const content = block.content ?? {};


    const setValue = (key: string, value: unknown) => {


        onChange({


            ...content,


            [key]: value,


        });


    };


    return (


        <div className="space-y-5 p-4">


            <div>


                <label className="mb-1.5 block text-xs font-semibold text-slate-700">


                    Jenis Block


                </label>


                <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">


                    {blockTitle(block.type)}


                </div>


            </div>


            {['hero', 'text', 'gallery', 'latest_news', 'latest_videos', 'programs', 'teachers', 'achievements', 'social_links'].includes(


block.type,


            ) && (


                <Field


                    label="Judul"


                    value={String(content.title ?? content.heading ?? '')}


                    onChange={(value) =>


                        setValue(


block.type === 'text'


                                ? 'heading'


                                : 'title',


value,


                        )


                    }


                />


            )}


            {block.type === 'gallery' && (
                <GalleryField
                    value={content.items ?? []}
                    onChange={(items) => setValue('items', items)}
                />
            )}

            {block.type === 'hero' && (


                <>


                    <Field


                        label="Subtitle"


                        value={String(


                            content.subtitle ?? '',


                        )}


                        onChange={(value) =>


                            setValue('subtitle', value)


                        }


                    />


                    <Field


                        label="Teks Tombol"


                        value={String(


                            content.button_text ?? '',


                        )}


                        onChange={(value) =>


                            setValue('button_text', value)


                        }


                    />


                    <Field


                        label="URL Tombol"


                        value={String(


                            content.button_url ?? '',


                        )}


                        onChange={(value) =>


                            setValue('button_url', value)


                        }


                    />


                </>


            )}


            {block.type === 'text' && (


                <div>


                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">


                        Isi


                    </label>


                    <textarea


                        value={String(content.body ?? '')}


                        onChange={(event) =>


                            setValue(


                                'body',


event.target.value,


                            )


                        }


                        rows={8}


                        className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"


                        placeholder="Tulis isi konten..."


                    />


                </div>


            )}


            {block.type === 'image' && (


                <>


                    <ImageField

                        label="Gambar"

                        value={String(content.image ?? '')}

                        onChange={(value) => setValue('image', value)}

                        preset="image"

                    />


                    <Field


                        label="Alt Text"


                        value={String(


                            content.alt ?? '',


                        )}


                        onChange={(value) =>


                            setValue('alt', value)


                        }


                    />


                    <Field


                        label="Caption"


                        value={String(


                            content.caption ?? '',


                        )}


                        onChange={(value) =>


                            setValue('caption', value)


                        }


                    />


                </>


            )}


            {[


                'latest_news',


                'latest_videos',


                'programs',


                'teachers',


                'achievements',


            ].includes(block.type) && (


                <Field


                    label="Jumlah Item"


                    type="number"


                    value={String(


                        content.limit ?? 6,


                    )}


                    onChange={(value) =>


                        setValue(


                            'limit',


                            Number(value),


                        )


                    }


                />


            )}


            <button


                type="button"


                onClick={onSave}


                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"


            >


                <Save size={16} />


                Simpan Block


            </button>


        </div>


    );


}


const IMAGE_PRESETS = {

    hero: {

        label: 'Hero / Banner',

        width: 1920,

        height: 720,

        ratio: '8:3',

    },

    image: {

        label: 'Gambar Konten',

        width: 1200,

        height: 800,

        ratio: '3:2',

    },

    news: {

        label: 'Berita',

        width: 1200,

        height: 675,

        ratio: '16:9',

    },

    gallery: {

        label: 'Gallery',

        width: 1200,

        height: 800,

        ratio: '3:2',

    },

    teacher: {

        label: 'Guru',

        width: 600,

        height: 800,

        ratio: '3:4',

    },

    video: {

        label: 'Video',

        width: 1280,

        height: 720,

        ratio: '16:9',

    },

    logo: {

        label: 'Logo',

        width: 800,

        height: 800,

        ratio: '1:1',

    },

} as const;


type ImagePresetKey = keyof typeof IMAGE_PRESETS;


type MediaItem = {
    id: number;
    url: string;
    filename: string;
    original_name: string;
    width: number | null;
    height: number | null;
    size: number;
};

type GalleryItem = MediaItem & {
    media_id?: number;
    alt?: string;
};

function ImageField({

label,

value,

onChange,

preset,

}: {

    label: string;

    value: string;

    onChange: (value: string) => void;

    preset: ImagePresetKey;

}) {

    const [open, setOpen] = useState(false);

    const [media, setMedia] = useState<MediaItem[]>([]);

    const [loading, setLoading] = useState(false);

    const [uploading, setUploading] = useState(false);

    const [search, setSearch] = useState('');

    const spec = IMAGE_PRESETS[preset];


    const loadMedia = async () => {

        setLoading(true);

        try {

            const response = await fetch('/admin/media/data', {

                headers: { Accept: 'application/json' },

                credentials: 'same-origin',

            });

            if (!response.ok) throw new Error('Gagal mengambil media.');

            const data = await response.json();

            setMedia(Array.isArray(data.data) ? data.data : data);

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        if (open) loadMedia();

    }, [open]);


    const upload = async (file: File) => {

        setUploading(true);

        try {

            const form = new FormData();

            form.append('file', file);

            form.append('preset', preset);


            const csrf = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;

            const response = await fetch('/admin/media/upload', {

                method: 'POST',

                body: form,

                credentials: 'same-origin',

                headers: {

                    Accept: 'application/json',

                    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),

                },

            });


            const data = await response.json();

            if (!response.ok) {

                throw new Error(data.message ?? 'Upload gagal.');

            }


            const item = data.data ?? data;

            onChange(item.url);

            setOpen(false);

        } catch (error) {

            alert(error instanceof Error ? error.message : 'Upload gagal.');

        } finally {

            setUploading(false);

        }

    };


    const filtered = media.filter((item) =>

        `${item.original_name} ${item.filename}`.toLowerCase().includes(search.toLowerCase()),

    );


    return (

        <div>

            <div className="mb-1.5 flex items-center justify-between">

                <label className="block text-xs font-semibold text-slate-700">{label}</label>

                <span className="text-[10px] font-medium text-slate-400">

                    {spec.width} × {spec.height} px · {spec.ratio}

                </span>

            </div>


            {value ? (

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">

                    <img src={value} alt="Preview" className={`w-full object-cover ${preset === 'hero' ? 'aspect-[8/3]' : 'aspect-[3/2]'}`} />

                    <div className="flex gap-2 p-2">

                        <button type="button" onClick={() => setOpen(true)} className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">

                            Ganti Gambar

                        </button>

                        <button type="button" onClick={() => onChange('')} className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50">

                            Hapus

                        </button>

                    </div>

                </div>

            ) : (

                <button type="button" onClick={() => setOpen(true)} className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-slate-500 hover:border-blue-400 hover:bg-blue-50/40">

                    <Upload size={20} />

                    <span className="mt-2 text-xs font-semibold">Pilih / Upload Gambar</span>

                    <span className="mt-1 text-[10px]">Rekomendasi {spec.width} × {spec.height} px</span>

                </button>

            )}


            {open && (

                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">

                    <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">

                            <div>

                                <h3 className="font-semibold text-slate-900">Pilih Media</h3>

                                <p className="text-xs text-slate-500">{spec.label} · {spec.width} × {spec.height} px · {spec.ratio}</p>

                            </div>

                            <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">Tutup</button>

                        </div>


                        <div className="flex flex-wrap gap-2 border-b border-slate-200 p-4">

                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">

                                {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}

                                Upload Baru

                                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); event.currentTarget.value = ''; }} />

                            </label>

                            <div className="relative min-w-[220px] flex-1">

                                <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />

                                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari media..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-blue-500" />

                            </div>

                        </div>


                        <div className="min-h-0 flex-1 overflow-y-auto p-4">

                            {loading ? (

                                <div className="flex justify-center py-12 text-slate-400"><Loader2 className="animate-spin" /></div>

                            ) : filtered.length === 0 ? (

                                <div className="py-12 text-center text-sm text-slate-500">Belum ada media.</div>

                            ) : (

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">

                                    {filtered.map((item) => (

                                        <button key={item.id} type="button" onClick={() => { onChange(item.url); setOpen(false); }} className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left hover:border-blue-400 hover:ring-2 hover:ring-blue-100">

                                            <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">

                                                <img src={item.url} alt={item.original_name} className="h-full w-full object-cover" />

                                                {value === item.url && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white"><Check size={15} /></span>}

                                            </div>

                                            <div className="p-2">

                                                <p className="truncate text-[11px] font-medium text-slate-700">{item.original_name}</p>

                                                <p className="mt-0.5 text-[10px] text-slate-400">{item.width ?? '-'} × {item.height ?? '-'}</p>

                                            </div>

                                        </button>

                                    ))}

                                </div>

                            )}

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}


function GalleryField({
    value,
    onChange,
}: {
    value: unknown;
    onChange: (items: GalleryItem[]) => void;
}) {
    const [open, setOpen] = useState(false);
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [selected, setSelected] = useState<GalleryItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [search, setSearch] = useState('');
    const [dragIndex, setDragIndex] = useState<number | null>(null);

    useEffect(() => {
        const raw = Array.isArray(value) ? value : [];
        const normalized = raw
            .map((item: any) => ({
                id: Number(item.media_id ?? item.id ?? 0),
                media_id: Number(item.media_id ?? item.id ?? 0),
                url: String(item.url ?? item ?? ''),
                filename: String(item.filename ?? ''),
                original_name: String(item.original_name ?? item.filename ?? ''),
                width: item.width == null ? null : Number(item.width),
                height: item.height == null ? null : Number(item.height),
                size: Number(item.size ?? 0),
                alt: item.alt ? String(item.alt) : undefined,
            }))
            .filter((item) => item.url);
        setSelected(normalized);
    }, [value]);

    const loadMedia = async () => {
        setLoading(true);
        try {
            const response = await fetch('/admin/media/data', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            if (!response.ok) throw new Error('Gagal mengambil media.');
            const data = await response.json();
            setMedia(Array.isArray(data.data) ? data.data : data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) void loadMedia();
    }, [open]);

    const filteredMedia = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return media;
        return media.filter((item) =>
            `${item.original_name} ${item.filename}`.toLowerCase().includes(query),
        );
    }, [media, search]);

    const emit = (items: GalleryItem[]) => {
        setSelected(items);
        onChange(items);
    };

    const isSelected = (item: MediaItem) =>
        selected.some((selectedItem) =>
            selectedItem.media_id === item.id || selectedItem.id === item.id,
        );

    const toggleMedia = (item: MediaItem) => {
        if (isSelected(item)) {
            emit(selected.filter(
                (selectedItem) =>
                    selectedItem.media_id !== item.id && selectedItem.id !== item.id,
            ));
            return;
        }
        emit([...selected, { ...item, media_id: item.id }]);
    };

    const removeSelected = (mediaId: number) => {
        emit(selected.filter(
            (item) => item.media_id !== mediaId && item.id !== mediaId,
        ));
    };

    const reorder = (from: number, to: number) => {
        if (from === to || from < 0 || to < 0 || to >= selected.length) return;
        const next = [...selected];
        const [moved] = next.splice(from, 1);
        if (!moved) return;
        next.splice(to, 0, moved);
        emit(next);
    };

    const upload = async (file: File) => {
        setUploading(true);
        try {
            const form = new FormData();
            form.append('file', file);
            form.append('preset', 'gallery');
            const csrf = document.querySelector<HTMLMetaElement>(
                'meta[name="csrf-token"]',
            )?.content;
            const response = await fetch('/admin/media/upload', {
                method: 'POST',
                body: form,
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
                },
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message ?? 'Upload gagal.');
            const item = (data.data ?? data) as MediaItem;
            emit([...selected, { ...item, media_id: item.id }]);
            await loadMedia();
        } catch (error) {
            alert(error instanceof Error ? error.message : 'Upload gagal.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">Gambar Gallery</label>
                <span className="text-[10px] font-medium text-slate-400">{selected.length} foto</span>
            </div>

            {selected.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                    <Images size={27} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-xs text-slate-500">Belum ada gambar gallery</p>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-2">
                    {selected.map((item, index) => (
                        <div
                            key={`${item.media_id ?? item.id}-${index}`}
                            draggable
                            onDragStart={() => setDragIndex(index)}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={() => {
                                if (dragIndex !== null) reorder(dragIndex, index);
                                setDragIndex(null);
                            }}
                            onDragEnd={() => setDragIndex(null)}
                            className="group relative cursor-grab overflow-hidden rounded-lg border border-slate-200 bg-slate-100 active:cursor-grabbing"
                            title="Tarik untuk mengubah urutan"
                        >
                            <img src={item.url} alt={item.original_name} className="aspect-square w-full object-cover" />
                            <button
                                type="button"
                                onClick={() => removeSelected(item.media_id ?? item.id)}
                                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm hover:bg-red-50 hover:text-red-600"
                                title="Hapus gambar"
                            >
                                <X size={13} />
                            </button>
                            <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-medium text-white">{index + 1}</span>
                        </div>
                    ))}
                </div>
            )}

            <button
                type="button"
                onClick={() => setOpen(true)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-blue-300 bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
            >
                <Plus size={15} />
                Tambah Gambar
            </button>
            <p className="mt-2 text-[10px] text-slate-400">Tarik gambar untuk mengubah urutan tampil.</p>

            {open && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
                    <div className="flex max-h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                            <div>
                                <h3 className="font-semibold text-slate-900">Pilih Gambar Gallery</h3>
                                <p className="mt-0.5 text-xs text-slate-500">Pilih beberapa gambar sekaligus untuk gallery.</p>
                            </div>
                            <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">Tutup</button>
                        </div>

                        <div className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                                {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                                Upload Baru
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    disabled={uploading}
                                    onChange={(event) => {
                                        const file = event.target.files?.[0];
                                        if (file) void upload(file);
                                        event.currentTarget.value = '';
                                    }}
                                />
                            </label>
                            <div className="relative min-w-[220px] flex-1">
                                <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
                                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari gambar..." className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-blue-500" />
                            </div>
                        </div>

                        <div className="min-h-0 flex-1 overflow-y-auto p-4">
                            {loading ? (
                                <div className="flex justify-center py-12 text-slate-400"><Loader2 className="animate-spin" /></div>
                            ) : filteredMedia.length === 0 ? (
                                <div className="py-12 text-center text-sm text-slate-500">Belum ada media.</div>
                            ) : (
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                    {filteredMedia.map((item) => {
                                        const active = isSelected(item);
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => toggleMedia(item)}
                                                className={`group overflow-hidden rounded-xl border-2 bg-white text-left transition ${active ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200 hover:border-blue-400'}`}
                                            >
                                                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                                                    <img src={item.url} alt={item.original_name} className="h-full w-full object-cover" />
                                                    {active && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white shadow"><Check size={15} /></span>}
                                                </div>
                                                <div className="p-2">
                                                    <p className="truncate text-[11px] font-medium text-slate-700">{item.original_name}</p>
                                                    <p className="mt-0.5 text-[10px] text-slate-400">{item.width ?? '-'} × {item.height ?? '-'}</p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
                            <span className="text-xs text-slate-500">{selected.length} gambar dipilih</span>
                            <button type="button" onClick={() => setOpen(false)} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">Selesai</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


function Field({


label,


value,


onChange,


type = 'text',


}: {


    label: string;


    value: string;


    onChange: (value: string) => void;


    type?: string;


}) {


    return (


        <div>


            <label className="mb-1.5 block text-xs font-semibold text-slate-700">


                {label}


            </label>


            <input


                type={type}


                value={value}


                onChange={(event) =>


                    onChange(event.target.value)


                }


                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"


            />


        </div>


    );


}