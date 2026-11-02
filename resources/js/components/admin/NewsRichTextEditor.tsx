import { useEffect, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import LinkExtension from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Image from '@tiptap/extension-image';
import {
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Heading1,
    Heading2,
    Heading3,
    List,
    ListOrdered,
    Quote,
    Link as LinkIcon,
    ImageIcon,
    Undo2,
    Redo2,
    X,
    Check,
} from 'lucide-react';

interface NewsRichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
}

interface MediaItem {
    id: number;
    url: string;
    filename?: string | null;
    original_name?: string | null;
    width?: number | null;
    height?: number | null;
}

interface MediaResponse {
    data: MediaItem[];
    current_page?: number;
    last_page?: number;
    total?: number;
}

export default function NewsRichTextEditor({
    value,
    onChange,
    disabled = false,
}: NewsRichTextEditorProps) {
    const [mediaOpen, setMediaOpen] = useState(false);
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [loadingMedia, setLoadingMedia] = useState(false);
    const [mediaError, setMediaError] = useState<string | null>(null);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                link: false,
                underline: false,
            }),

            Underline,

            LinkExtension.configure({
                openOnClick: false,
                defaultProtocol: 'https',
            }),

            Image.configure({
                inline: false,
                allowBase64: false,
            }),
        ],

        content: value || '',

        editable: !disabled,

        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
    });

    useEffect(() => {
        if (!editor) {
            return;
        }

        const current = editor.getHTML();

        if (value !== current && value !== '') {
            editor.commands.setContent(value, {
                emitUpdate: false,
            });
        }
    }, [editor, value]);

    const setLink = () => {
        if (!editor) {
            return;
        }

        const previousUrl = editor.getAttributes('link').href;

        const url = window.prompt(
            'Masukkan URL',
            previousUrl || 'https://',
        );

        if (url === null) {
            return;
        }

        if (url === '') {
            editor.chain().focus().unsetLink().run();
            return;
        }

        editor
            .chain()
            .focus()
            .extendMarkRange('link')
            .setLink({ href: url })
            .run();
    };

    const openMediaPicker = async () => {
        setMediaOpen(true);
        setLoadingMedia(true);
        setMediaError(null);

        try {
            const response = await fetch('/admin/media', {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                throw new Error('Gagal mengambil Media Library.');
            }

            const result: MediaResponse = await response.json();

            setMedia(result.data ?? []);
        } catch (error) {
            setMediaError(
                error instanceof Error
                    ? error.message
                    : 'Gagal mengambil Media Library.',
            );
        } finally {
            setLoadingMedia(false);
        }
    };

    const insertImage = (item: MediaItem) => {
        if (!editor || !item.url) {
            return;
        }

        editor
            .chain()
            .focus()
            .setImage({
                src: item.url,
                alt:
                    item.original_name ||
                    item.filename ||
                    'Gambar berita',
                title:
                    item.original_name ||
                    item.filename ||
                    undefined,
            })
            .run();

        setMediaOpen(false);
    };

    if (!editor) {
        return (
            <div className="min-h-[420px] rounded-b-xl bg-white p-5 text-sm text-slate-400">
                Memuat editor...
            </div>
        );
    }

    return (
        <>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
                    <ToolbarButton
                        label="Bold"
                        active={editor.isActive('bold')}
                        onClick={() =>
                            editor.chain().focus().toggleBold().run()
                        }
                    >
                        <Bold className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Italic"
                        active={editor.isActive('italic')}
                        onClick={() =>
                            editor.chain().focus().toggleItalic().run()
                        }
                    >
                        <Italic className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Underline"
                        active={editor.isActive('underline')}
                        onClick={() =>
                            editor.chain().focus().toggleUnderline().run()
                        }
                    >
                        <UnderlineIcon className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarDivider />

                    <ToolbarButton
                        label="Heading 1"
                        active={editor.isActive('heading', { level: 1 })}
                        onClick={() =>
                            editor
                                .chain()
                                .focus()
                                .toggleHeading({ level: 1 })
                                .run()
                        }
                    >
                        <Heading1 className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Heading 2"
                        active={editor.isActive('heading', { level: 2 })}
                        onClick={() =>
                            editor
                                .chain()
                                .focus()
                                .toggleHeading({ level: 2 })
                                .run()
                        }
                    >
                        <Heading2 className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Heading 3"
                        active={editor.isActive('heading', { level: 3 })}
                        onClick={() =>
                            editor
                                .chain()
                                .focus()
                                .toggleHeading({ level: 3 })
                                .run()
                        }
                    >
                        <Heading3 className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarDivider />

                    <ToolbarButton
                        label="Bullet List"
                        active={editor.isActive('bulletList')}
                        onClick={() =>
                            editor.chain().focus().toggleBulletList().run()
                        }
                    >
                        <List className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Numbered List"
                        active={editor.isActive('orderedList')}
                        onClick={() =>
                            editor.chain().focus().toggleOrderedList().run()
                        }
                    >
                        <ListOrdered className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Quote"
                        active={editor.isActive('blockquote')}
                        onClick={() =>
                            editor.chain().focus().toggleBlockquote().run()
                        }
                    >
                        <Quote className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarDivider />

                    <ToolbarButton
                        label="Link"
                        active={editor.isActive('link')}
                        onClick={setLink}
                    >
                        <LinkIcon className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Sisipkan gambar"
                        onClick={openMediaPicker}
                    >
                        <ImageIcon className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarDivider />

                    <ToolbarButton
                        label="Undo"
                        disabled={!editor.can().undo()}
                        onClick={() =>
                            editor.chain().focus().undo().run()
                        }
                    >
                        <Undo2 className="h-4 w-4" />
                    </ToolbarButton>

                    <ToolbarButton
                        label="Redo"
                        disabled={!editor.can().redo()}
                        onClick={() =>
                            editor.chain().focus().redo().run()
                        }
                    >
                        <Redo2 className="h-4 w-4" />
                    </ToolbarButton>
                </div>

                <div
                    className="
                        min-h-[420px]
                        bg-white
                        text-slate-900

                        [&_.ProseMirror]:min-h-[420px]
                        [&_.ProseMirror]:p-5
                        [&_.ProseMirror]:outline-none
                        [&_.ProseMirror]:text-[16px]
                        [&_.ProseMirror]:leading-8

                        [&_.ProseMirror_p]:mb-4

                        [&_.ProseMirror_h1]:mb-5
                        [&_.ProseMirror_h1]:text-3xl
                        [&_.ProseMirror_h1]:font-bold

                        [&_.ProseMirror_h2]:mb-4
                        [&_.ProseMirror_h2]:text-2xl
                        [&_.ProseMirror_h2]:font-bold

                        [&_.ProseMirror_h3]:mb-3
                        [&_.ProseMirror_h3]:text-xl
                        [&_.ProseMirror_h3]:font-semibold

                        [&_.ProseMirror_ul]:mb-4
                        [&_.ProseMirror_ul]:list-disc
                        [&_.ProseMirror_ul]:pl-6

                        [&_.ProseMirror_ol]:mb-4
                        [&_.ProseMirror_ol]:list-decimal
                        [&_.ProseMirror_ol]:pl-6

                        [&_.ProseMirror_blockquote]:my-5
                        [&_.ProseMirror_blockquote]:border-l-4
                        [&_.ProseMirror_blockquote]:border-slate-300
                        [&_.ProseMirror_blockquote]:pl-4
                        [&_.ProseMirror_blockquote]:italic
                        [&_.ProseMirror_blockquote]:text-slate-600

                        [&_.ProseMirror_a]:text-blue-600
                        [&_.ProseMirror_a]:underline

                        [&_.ProseMirror_img]:my-6
                        [&_.ProseMirror_img]:mx-auto
                        [&_.ProseMirror_img]:block
                        [&_.ProseMirror_img]:h-auto
                        [&_.ProseMirror_img]:max-w-full
                        [&_.ProseMirror_img]:rounded-xl
                    "
                >
                    <EditorContent editor={editor} />
                </div>
            </div>

            {mediaOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
                    <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                            <div>
                                <h3 className="font-semibold text-slate-900">
                                    Pilih Gambar
                                </h3>

                                <p className="mt-0.5 text-xs text-slate-500">
                                    Pilih gambar dari Media Library untuk
                                    disisipkan ke dalam berita.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setMediaOpen(false)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-5">
                            {loadingMedia ? (
                                <div className="py-16 text-center text-sm text-slate-400">
                                    Mengambil gambar...
                                </div>
                            ) : mediaError ? (
                                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-600">
                                    {mediaError}
                                </div>
                            ) : media.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400">
                                    Belum ada gambar di Media Library.
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                                    {media.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => insertImage(item)}
                                            className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:border-slate-400 hover:shadow-md"
                                        >
                                            <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                                                <img
                                                    src={item.url}
                                                    alt={
                                                        item.original_name ||
                                                        item.filename ||
                                                        'Media'
                                                    }
                                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                                />
                                            </div>

                                            <div className="flex items-center justify-between gap-2 p-3">
                                                <span className="truncate text-xs font-medium text-slate-700">
                                                    {item.original_name ||
                                                        item.filename ||
                                                        'Gambar'}
                                                </span>

                                                <Check className="h-4 w-4 shrink-0 text-transparent group-hover:text-blue-600" />
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function ToolbarButton({
    children,
    label,
    active = false,
    disabled = false,
    onClick,
}: {
    children: React.ReactNode;
    label: string;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            title={label}
            disabled={disabled}
            onClick={onClick}
            className={[
                'flex h-8 w-8 items-center justify-center rounded-md transition',
                active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200',
                disabled ? 'cursor-not-allowed opacity-30' : '',
            ].join(' ')}
        >
            {children}
        </button>
    );
}

function ToolbarDivider() {
    return (
        <div className="mx-1 h-6 w-px bg-slate-200" />
    );
}