import { Head, router } from '@inertiajs/react';
import {
    Check,
    ChevronDown,
    ChevronRight,
    ExternalLink,
    Eye,
    EyeOff,
    FolderTree,
    GripVertical,
    Link as LinkIcon,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import AdminLayout from '@/layouts/admin/AdminLayout';

type MenuType =
    | 'page'
    | 'news'
    | 'videos'
    | 'teachers'
    | 'programs'
    | 'achievements'
    | 'url';

interface PageItem {
    id: number;
    title: string;
    slug: string;
}

interface MenuItem {
    id: number;
    parent_id: number | null;
    title: string;
    type: MenuType;
    target_id: number | null;
    url: string | null;
    slug: string | null;
    sort_order: number;
    is_active: boolean;
    show_in_navigation: boolean;
    open_new_tab: boolean;
    children?: MenuItem[];
}

interface Props {
    menus: MenuItem[];
    pages: PageItem[];
}

interface MenuForm {
    title: string;
    type: MenuType;
    parent_id: number | null;
    target_id: number | null;
    url: string;
    slug: string;
    sort_order: number;
    is_active: boolean;
    show_in_navigation: boolean;
    open_new_tab: boolean;
}

const TYPE_OPTIONS: Array<{
    value: MenuType;
    label: string;
    description: string;
}> = [
    {
        value: 'page',
        label: 'Halaman',
        description: 'Menu menuju halaman dari Page Builder.',
    },
    {
        value: 'news',
        label: 'Berita',
        description: 'Menu menuju modul berita.',
    },
    {
        value: 'videos',
        label: 'Video',
        description: 'Menu menuju kumpulan video sekolah.',
    },
    {
        value: 'teachers',
        label: 'Guru & Tendik',
        description: 'Menu menuju data guru dan tenaga kependidikan.',
    },
    {
        value: 'programs',
        label: 'Program Keahlian',
        description: 'Menu menuju program keahlian sekolah.',
    },
    {
        value: 'achievements',
        label: 'Prestasi',
        description: 'Menu menuju data prestasi sekolah.',
    },
    {
        value: 'url',
        label: 'URL',
        description: 'Menu menuju alamat URL tertentu.',
    },
];

const emptyForm: MenuForm = {
    title: '',
    type: 'page',
    parent_id: null,
    target_id: null,
    url: '',
    slug: '',
    sort_order: 0,
    is_active: true,
    show_in_navigation: true,
    open_new_tab: false,
};

export default function Index({ menus, pages }: Props) {
    const [expanded, setExpanded] = useState<Record<number, boolean>>(() =>
        collectExpandableState(menus),
    );

    const [modalOpen, setModalOpen] = useState(false);
    const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
    const [form, setForm] = useState<MenuForm>(emptyForm);
    const [processing, setProcessing] = useState(false);

    const [openActionId, setOpenActionId] = useState<number | null>(null);

    const flatMenus = useMemo(() => flattenMenus(menus), [menus]);

    const openCreate = (parentId: number | null = null) => {
        setEditingMenu(null);

        const siblings = menusForParent(flatMenus, parentId);

        setForm({
            ...emptyForm,
            parent_id: parentId,
            sort_order: siblings.length,
        });

        setModalOpen(true);
        setOpenActionId(null);
    };

    const openEdit = (menu: MenuItem) => {
        setEditingMenu(menu);

        setForm({
            title: menu.title ?? '',
            type: menu.type ?? 'page',
            parent_id: menu.parent_id,
            target_id: menu.target_id,
            url: menu.url ?? '',
            slug: menu.slug ?? '',
            sort_order: menu.sort_order ?? 0,
            is_active: menu.is_active,
            show_in_navigation: menu.show_in_navigation,
            open_new_tab: menu.open_new_tab,
        });

        setModalOpen(true);
        setOpenActionId(null);
    };

    const closeModal = () => {
        if (processing) {
            return;
        }

        setModalOpen(false);
        setEditingMenu(null);
        setForm(emptyForm);
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        if (!form.title.trim()) {
            return;
        }

        setProcessing(true);

        const payload = {
            title: form.title.trim(),
            type: form.type,
            parent_id: form.parent_id || null,
            target_id:
                form.type === 'page' ||
                form.type === 'news' ||
                form.type === 'videos' ||
                form.type === 'teachers' ||
                form.type === 'programs' ||
                form.type === 'achievements'
                    ? form.target_id || null
                    : null,
            url: form.type === 'url' ? form.url.trim() || null : null,
            slug: form.slug.trim() || null,
            sort_order: Number(form.sort_order) || 0,
            is_active: form.is_active,
            show_in_navigation: form.show_in_navigation,
            open_new_tab: form.open_new_tab,
        };

        const options = {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                closeModal();
            },
        };

        if (editingMenu) {
            router.put(`/admin/menus/${editingMenu.id}`, payload, options);
        } else {
            router.post('/admin/menus', payload, options);
        }
    };

    const deleteMenu = (menu: MenuItem) => {
        const childCount = countDescendants(menu);

        const message =
            childCount > 0
                ? `Hapus menu "${menu.title}"?\n\nMenu ini memiliki ${childCount} submenu. Submenu akan dipindahkan menjadi menu utama.\n\nTindakan ini tidak dapat dibatalkan.`
                : `Hapus menu "${menu.title}"?\n\nTindakan ini tidak dapat dibatalkan.`;

        if (!confirm(message)) {
            return;
        }

        router.delete(`/admin/menus/${menu.id}`, {
            preserveScroll: true,
        });

        setOpenActionId(null);
    };

    const toggleActive = (menu: MenuItem) => {
        router.patch(
            `/admin/menus/${menu.id}/toggle`,
            {},
            {
                preserveScroll: true,
            },
        );

        setOpenActionId(null);
    };

    const moveMenu = (menu: MenuItem, direction: 'up' | 'down') => {
        const siblings = menusForParent(flatMenus, menu.parent_id);
        const currentIndex = siblings.findIndex((item) => item.id === menu.id);

        if (currentIndex === -1) {
            return;
        }

        const targetIndex =
            direction === 'up' ? currentIndex - 1 : currentIndex + 1;

        if (targetIndex < 0 || targetIndex >= siblings.length) {
            return;
        }

        const reordered = [...siblings];

        [reordered[currentIndex], reordered[targetIndex]] = [
            reordered[targetIndex],
            reordered[currentIndex],
        ];

        syncParentOrder(menu.parent_id, reordered);
        setOpenActionId(null);
    };

    const indentMenu = (menu: MenuItem) => {
        const siblings = menusForParent(flatMenus, menu.parent_id);
        const currentIndex = siblings.findIndex((item) => item.id === menu.id);

        if (currentIndex <= 0) {
            return;
        }

        const previousSibling = siblings[currentIndex - 1];

        if (isDescendant(previousSibling, menu.id)) {
            return;
        }

        const allItems = buildReorderPayload(
            menus,
            menu.id,
            previousSibling.id,
        );

        router.patch(
            '/admin/menus/reorder',
            {
                items: allItems,
            },
            {
                preserveScroll: true,
            },
        );

        setOpenActionId(null);
    };

    const outdentMenu = (menu: MenuItem) => {
        if (menu.parent_id === null) {
            return;
        }

        const parent = findMenu(menus, menu.parent_id);

        if (!parent) {
            return;
        }

        const grandParentId = parent.parent_id ?? null;

        const siblings = menusForParent(flatMenus, menu.parent_id);

        const currentIndex = siblings.findIndex((item) => item.id === menu.id);

        const parentSiblings = menusForParent(flatMenus, grandParentId);

        const parentIndex = parentSiblings.findIndex(
            (item) => item.id === parent.id,
        );

        const nextIndex = parentIndex + 1;

        const items = buildOutdentPayload(
            menus,
            menu.id,
            grandParentId,
            nextIndex,
            currentIndex,
        );

        router.patch(
            '/admin/menus/reorder',
            {
                items,
            },
            {
                preserveScroll: true,
            },
        );

        setOpenActionId(null);
    };

    const syncParentOrder = (
        parentId: number | null,
        orderedSiblings: MenuItem[],
    ) => {
        const siblingIds = new Set(orderedSiblings.map((item) => item.id));

        const items = flattenMenus(menus).map((item) => {
            if (siblingIds.has(item.id)) {
                const index = orderedSiblings.findIndex(
                    (sibling) => sibling.id === item.id,
                );

                return {
                    id: item.id,
                    parent_id: parentId,
                    sort_order: index,
                };
            }

            return {
                id: item.id,
                parent_id: item.parent_id,
                sort_order: item.sort_order,
            };
        });

        router.patch(
            '/admin/menus/reorder',
            { items },
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <AdminLayout>
            <Head title="Menu Navigasi" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <FolderTree className="h-5 w-5" />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold text-slate-950">
                                    Menu Navigasi
                                </h1>

                                <p className="text-sm text-slate-500">
                                    Atur struktur navigasi website sekolah.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => openCreate(null)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Menu
                    </button>
                </div>

                {/* Info */}
                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3">
                    <div className="flex items-start gap-3">
                        <FolderTree className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />

                        <div className="text-sm text-blue-900">
                            <p className="font-semibold">
                                Menu berbeda dengan Page Builder
                            </p>

                            <p className="mt-0.5 leading-6 text-blue-800">
                                Page Builder mengatur isi halaman, sedangkan
                                Menu Navigasi menentukan halaman atau modul
                                tersebut muncul di navigasi website.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Menu Tree */}
                <div className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Struktur Navigasi
                            </h2>

                            <p className="mt-0.5 text-xs text-slate-500">
                                {flatMenus.length} menu terdaftar
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => openCreate(null)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Menu Utama
                        </button>
                    </div>

                    {menus.length === 0 ? (
                        <EmptyState onCreate={() => openCreate(null)} />
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {menus.map((menu) => (
                                <MenuTreeRow
                                    key={menu.id}
                                    menu={menu}
                                    level={0}
                                    expanded={expanded}
                                    setExpanded={setExpanded}
                                    openActionId={openActionId}
                                    setOpenActionId={setOpenActionId}
                                    onCreateChild={(parentId) =>
                                        openCreate(parentId)
                                    }
                                    onEdit={openEdit}
                                    onDelete={deleteMenu}
                                    onToggle={toggleActive}
                                    onMove={moveMenu}
                                    onIndent={indentMenu}
                                    onOutdent={outdentMenu}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {modalOpen && (
                <MenuModal
                    form={form}
                    setForm={setForm}
                    editingMenu={editingMenu}
                    menus={menus}
                    pages={pages}
                    processing={processing}
                    onClose={closeModal}
                    onSubmit={submit}
                />
            )}
        </AdminLayout>
    );
}

/* -------------------------------------------------------------------------- */
/* Menu Tree Row                                                               */
/* -------------------------------------------------------------------------- */

interface MenuTreeRowProps {
    menu: MenuItem;
    level: number;
    expanded: Record<number, boolean>;
    setExpanded: React.Dispatch<React.SetStateAction<Record<number, boolean>>>;
    openActionId: number | null;
    setOpenActionId: React.Dispatch<React.SetStateAction<number | null>>;
    onCreateChild: (parentId: number) => void;
    onEdit: (menu: MenuItem) => void;
    onDelete: (menu: MenuItem) => void;
    onToggle: (menu: MenuItem) => void;
    onMove: (menu: MenuItem, direction: 'up' | 'down') => void;
    onIndent: (menu: MenuItem) => void;
    onOutdent: (menu: MenuItem) => void;
}

function MenuTreeRow({
    menu,
    level,
    expanded,
    setExpanded,
    openActionId,
    setOpenActionId,
    onCreateChild,
    onEdit,
    onDelete,
    onToggle,
    onMove,
    onIndent,
    onOutdent,
}: MenuTreeRowProps) {
    const hasChildren = Boolean(menu.children?.length);
    const isExpanded = expanded[menu.id] ?? true;

    const paddingLeft =
        level === 0
            ? 'px-5'
            : level === 1
              ? 'pl-12 pr-5'
              : level === 2
                ? 'pl-20 pr-5'
                : 'pl-28 pr-5';

    return (
        <>
            <div
                className={`group flex min-h-[72px] items-center gap-3 ${paddingLeft} py-3 transition hover:bg-slate-50`}
            >
                {/* Drag / hierarchy indicator */}
                <div className="flex shrink-0 items-center gap-1">
                    <GripVertical className="h-4 w-4 cursor-grab text-slate-300 transition group-hover:text-slate-400" />

                    {hasChildren ? (
                        <button
                            type="button"
                            onClick={() =>
                                setExpanded((current) => ({
                                    ...current,
                                    [menu.id]: !isExpanded,
                                }))
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            {isExpanded ? (
                                <ChevronDown className="h-4 w-4" />
                            ) : (
                                <ChevronRight className="h-4 w-4" />
                            )}
                        </button>
                    ) : (
                        <div className="w-7" />
                    )}
                </div>

                {/* Menu icon */}
                <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        level === 0
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-slate-50 text-slate-400'
                    }`}
                >
                    {level === 0 ? (
                        <FolderTree className="h-4 w-4" />
                    ) : (
                        <LinkIcon className="h-4 w-4" />
                    )}
                </div>

                {/* Main info */}
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span
                            className={`truncate ${
                                level === 0
                                    ? 'font-semibold text-slate-900'
                                    : 'text-sm font-medium text-slate-800'
                            }`}
                        >
                            {menu.title}
                        </span>

                        {level === 0 && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                                Menu Utama
                            </span>
                        )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>{getTypeLabel(menu.type)}</span>

                        {menu.type === 'url' && menu.url && (
                            <>
                                <span>•</span>
                                <span className="max-w-[280px] truncate">
                                    {menu.url}
                                </span>
                            </>
                        )}

                        {menu.children && menu.children.length > 0 && (
                            <>
                                <span>•</span>
                                <span>{menu.children.length} submenu</span>
                            </>
                        )}
                    </div>
                </div>

                {/* Status */}
                <div className="hidden shrink-0 items-center gap-2 sm:flex">
                    {menu.show_in_navigation ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                            <Eye className="h-3 w-3" />
                            Navigasi
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                            <EyeOff className="h-3 w-3" />
                            Disembunyikan
                        </span>
                    )}

                    {menu.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Aktif
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                            Nonaktif
                        </span>
                    )}
                </div>

                {/* Actions */}
                <div className="relative shrink-0">
                    <button
                        type="button"
                        onClick={() =>
                            setOpenActionId(
                                openActionId === menu.id ? null : menu.id,
                            )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {openActionId === menu.id && (
                        <ActionMenu
                            menu={menu}
                            onEdit={() => onEdit(menu)}
                            onDelete={() => onDelete(menu)}
                            onToggle={() => onToggle(menu)}
                            onCreateChild={() => onCreateChild(menu.id)}
                            onMove={onMove}
                            onIndent={() => onIndent(menu)}
                            onOutdent={() => onOutdent(menu)}
                        />
                    )}
                </div>
            </div>

            {hasChildren && isExpanded && (
                <div className="divide-y divide-slate-100">
                    {menu.children?.map((child) => (
                        <MenuTreeRow
                            key={child.id}
                            menu={child}
                            level={level + 1}
                            expanded={expanded}
                            setExpanded={setExpanded}
                            openActionId={openActionId}
                            setOpenActionId={setOpenActionId}
                            onCreateChild={onCreateChild}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onToggle={onToggle}
                            onMove={onMove}
                            onIndent={onIndent}
                            onOutdent={onOutdent}
                        />
                    ))}
                </div>
            )}
        </>
    );
}

/* -------------------------------------------------------------------------- */
/* Action Menu                                                                 */
/* -------------------------------------------------------------------------- */

interface ActionMenuProps {
    menu: MenuItem;
    onEdit: () => void;
    onDelete: () => void;
    onToggle: () => void;
    onCreateChild: () => void;
    onMove: (menu: MenuItem, direction: 'up' | 'down') => void;
    onIndent: () => void;
    onOutdent: () => void;
}

function ActionMenu({
    menu,
    onEdit,
    onDelete,
    onToggle,
    onCreateChild,
    onMove,
    onIndent,
    onOutdent,
}: ActionMenuProps) {
    return (
        <div className="absolute top-10 right-0 z-50 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
            <ActionButton
                icon={<Pencil className="h-3.5 w-3.5" />}
                label="Edit menu"
                onClick={onEdit}
            />

            <ActionButton
                icon={<Plus className="h-3.5 w-3.5" />}
                label="Tambah submenu"
                onClick={onCreateChild}
            />

            <div className="my-1 border-t border-slate-100" />

            <ActionButton
                icon={<ChevronDown className="h-3.5 w-3.5" />}
                label="Turunkan urutan"
                onClick={() => onMove(menu, 'down')}
            />

            <ActionButton
                icon={<ChevronDown className="h-3.5 w-3.5 rotate-180" />}
                label="Naikkan urutan"
                onClick={() => onMove(menu, 'up')}
            />

            <ActionButton
                icon={<ChevronRight className="h-3.5 w-3.5" />}
                label="Jadikan submenu"
                onClick={onIndent}
            />

            <ActionButton
                icon={<ChevronRight className="h-3.5 w-3.5 rotate-180" />}
                label="Naik menjadi menu"
                onClick={onOutdent}
            />

            <div className="my-1 border-t border-slate-100" />

            <ActionButton
                icon={
                    menu.is_active ? (
                        <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                        <Check className="h-3.5 w-3.5" />
                    )
                }
                label={menu.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                onClick={onToggle}
            />

            <ActionButton
                danger
                icon={<Trash2 className="h-3.5 w-3.5" />}
                label="Hapus menu"
                onClick={onDelete}
            />
        </div>
    );
}

function ActionButton({
    icon,
    label,
    onClick,
    danger = false,
}: {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    danger?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                danger
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-slate-700 hover:bg-slate-50'
            }`}
        >
            {icon}
            {label}
        </button>
    );
}

/* -------------------------------------------------------------------------- */
/* Modal                                                                       */
/* -------------------------------------------------------------------------- */

interface MenuModalProps {
    form: MenuForm;
    setForm: React.Dispatch<React.SetStateAction<MenuForm>>;
    editingMenu: MenuItem | null;
    menus: MenuItem[];
    pages: PageItem[];
    processing: boolean;
    onClose: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

function MenuModal({
    form,
    setForm,
    editingMenu,
    menus,
    pages,
    processing,
    onClose,
    onSubmit,
}: MenuModalProps) {
    const allMenus = flattenMenus(menus).filter(
        (menu) => menu.id !== editingMenu?.id,
    );

    const availableParents = allMenus.filter(
        (menu) => !editingMenu || !isDescendant(menu, editingMenu.id),
    );

    const currentType = TYPE_OPTIONS.find((item) => item.value === form.type);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
            <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <div>
                        <h2 className="font-semibold text-slate-950">
                            {editingMenu ? 'Edit Menu' : 'Tambah Menu'}
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Atur nama, tujuan, dan posisi menu navigasi.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={onSubmit} className="overflow-y-auto">
                    <div className="space-y-5 p-5">
                        {/* Title */}
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                Nama Menu
                            </label>

                            <input
                                type="text"
                                value={form.title}
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        title: event.target.value,
                                    }))
                                }
                                placeholder="Contoh: Profil Sekolah"
                                required
                                autoFocus
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            />
                        </div>

                        {/* Parent + Type */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Parent Menu
                                </label>

                                <select
                                    value={form.parent_id ?? ''}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            parent_id: event.target.value
                                                ? Number(event.target.value)
                                                : null,
                                        }))
                                    }
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                >
                                    <option value="">Menu Utama</option>

                                    {availableParents.map((menu) => (
                                        <option key={menu.id} value={menu.id}>
                                            {'— '.repeat(
                                                getMenuDepth(menu, allMenus),
                                            )}
                                            {menu.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Tipe Tujuan
                                </label>

                                <select
                                    value={form.type}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            type: event.target
                                                .value as MenuType,
                                            target_id: null,
                                            url: '',
                                        }))
                                    }
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                >
                                    {TYPE_OPTIONS.map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                                </select>

                                {currentType && (
                                    <p className="mt-1.5 text-[11px] text-slate-400">
                                        {currentType.description}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Target */}
                        {form.type === 'page' && (
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Halaman
                                </label>

                                <select
                                    value={form.target_id ?? ''}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            target_id: event.target.value
                                                ? Number(event.target.value)
                                                : null,
                                        }))
                                    }
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                >
                                    <option value="">Pilih halaman...</option>

                                    {pages.map((page) => (
                                        <option key={page.id} value={page.id}>
                                            {page.title}
                                        </option>
                                    ))}
                                </select>

                                {pages.length === 0 && (
                                    <p className="mt-1.5 text-[11px] text-amber-600">
                                        Belum ada halaman yang tersedia.
                                    </p>
                                )}
                            </div>
                        )}

                        {form.type !== 'page' && form.type !== 'url' && (
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    Target ID
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    value={form.target_id ?? ''}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            target_id: event.target.value
                                                ? Number(event.target.value)
                                                : null,
                                        }))
                                    }
                                    placeholder="Masukkan ID data"
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                />

                                <p className="mt-1.5 text-[11px] text-slate-400">
                                    Target ID digunakan untuk menghubungkan menu
                                    dengan modul terkait.
                                </p>
                            </div>
                        )}

                        {form.type === 'url' && (
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                    URL Tujuan
                                </label>

                                <div className="relative">
                                    <LinkIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                    <input
                                        type="text"
                                        value={form.url}
                                        onChange={(event) =>
                                            setForm((current) => ({
                                                ...current,
                                                url: event.target.value,
                                            }))
                                        }
                                        placeholder="https://contoh.com atau /kontak"
                                        className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Slug */}
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                Slug{' '}
                                <span className="font-normal text-slate-400">
                                    (opsional)
                                </span>
                            </label>

                            <input
                                type="text"
                                value={form.slug}
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        slug: event.target.value,
                                    }))
                                }
                                placeholder="profil-sekolah"
                                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            />
                        </div>

                        {/* Options */}
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <p className="mb-3 text-xs font-semibold text-slate-700">
                                Pengaturan
                            </p>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <Checkbox
                                    checked={form.is_active}
                                    onChange={(checked) =>
                                        setForm((current) => ({
                                            ...current,
                                            is_active: checked,
                                        }))
                                    }
                                    label="Menu aktif"
                                    description="Menu dapat digunakan oleh website."
                                />

                                <Checkbox
                                    checked={form.show_in_navigation}
                                    onChange={(checked) =>
                                        setForm((current) => ({
                                            ...current,
                                            show_in_navigation: checked,
                                        }))
                                    }
                                    label="Tampilkan di navigasi"
                                    description="Menu ditampilkan pada navigasi publik."
                                />

                                <Checkbox
                                    checked={form.open_new_tab}
                                    onChange={(checked) =>
                                        setForm((current) => ({
                                            ...current,
                                            open_new_tab: checked,
                                        }))
                                    }
                                    label="Buka tab baru"
                                    description="Cocok untuk menu eksternal."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={processing}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            Batal
                        </button>

                        <button
                            type="submit"
                            disabled={processing || !form.title.trim()}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing && (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            )}

                            {editingMenu ? 'Simpan Perubahan' : 'Tambah Menu'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* Checkbox                                                                    */
/* -------------------------------------------------------------------------- */

function Checkbox({
    checked,
    onChange,
    label,
    description,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    description: string;
}) {
    return (
        <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 transition hover:bg-white">
            <button
                type="button"
                onClick={() => onChange(!checked)}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    checked
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-300 bg-white text-transparent'
                }`}
            >
                <Check className="h-3 w-3" />
            </button>

            <span>
                <span className="block text-xs font-semibold text-slate-800">
                    {label}
                </span>

                <span className="mt-0.5 block text-[11px] leading-4 text-slate-400">
                    {description}
                </span>
            </span>
        </label>
    );
}

/* -------------------------------------------------------------------------- */
/* Empty State                                                                 */
/* -------------------------------------------------------------------------- */

function EmptyState({ onCreate }: { onCreate: () => void }) {
    return (
        <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FolderTree className="h-6 w-6" />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
                Belum ada menu navigasi
            </h3>

            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                Buat menu pertama untuk mulai menyusun navigasi website sekolah.
            </p>

            <button
                type="button"
                onClick={onCreate}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
                <Plus className="h-4 w-4" />
                Tambah Menu
            </button>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

function getTypeLabel(type: MenuType): string {
    return TYPE_OPTIONS.find((item) => item.value === type)?.label ?? type;
}

function flattenMenus(
    menus: MenuItem[],
    parentId: number | null = null,
): MenuItem[] {
    const result: MenuItem[] = [];

    const sorted = [...menus].sort((a, b) => a.sort_order - b.sort_order);

    for (const menu of sorted) {
        if (menu.parent_id === parentId) {
            result.push(menu);

            if (menu.children?.length) {
                result.push(...flattenMenus(menu.children, menu.id));
            }
        }
    }

    return result;
}

function collectExpandableState(menus: MenuItem[]): Record<number, boolean> {
    const state: Record<number, boolean> = {};

    const walk = (items: MenuItem[]) => {
        items.forEach((item) => {
            if (item.children?.length) {
                state[item.id] = true;
                walk(item.children);
            }
        });
    };

    walk(menus);

    return state;
}

function findMenu(menus: MenuItem[], id: number): MenuItem | null {
    for (const menu of menus) {
        if (menu.id === id) {
            return menu;
        }

        if (menu.children?.length) {
            const found = findMenu(menu.children, id);

            if (found) {
                return found;
            }
        }
    }

    return null;
}

function countDescendants(menu: MenuItem): number {
    if (!menu.children?.length) {
        return 0;
    }

    return menu.children.reduce(
        (total, child) => total + 1 + countDescendants(child),
        0,
    );
}

function isDescendant(menu: MenuItem, targetId: number): boolean {
    if (!menu.children?.length) {
        return false;
    }

    for (const child of menu.children) {
        if (child.id === targetId) {
            return true;
        }

        if (isDescendant(child, targetId)) {
            return true;
        }
    }

    return false;
}

function menusForParent(
    menus: MenuItem[],
    parentId: number | null,
): MenuItem[] {
    return menus
        .filter((menu) => menu.parent_id === parentId)
        .sort((a, b) => a.sort_order - b.sort_order);
}

function getMenuDepth(menu: MenuItem, allMenus: MenuItem[]): number {
    let depth = 0;
    let parentId = menu.parent_id;

    while (parentId !== null) {
        const parent = allMenus.find((item) => item.id === parentId);

        if (!parent) {
            break;
        }

        depth += 1;
        parentId = parent.parent_id;
    }

    return depth;
}

function buildReorderPayload(
    menus: MenuItem[],
    movedId: number,
    newParentId: number,
): Array<{
    id: number;
    parent_id: number | null;
    sort_order: number;
}> {
    const flat = flattenMenus(menus);

    const moved = flat.find((item) => item.id === movedId);

    if (!moved) {
        return flat.map((item) => ({
            id: item.id,
            parent_id: item.parent_id,
            sort_order: item.sort_order,
        }));
    }

    const oldParentId = moved.parent_id;

    const oldSiblings = menusForParent(flat, oldParentId).filter(
        (item) => item.id !== movedId,
    );

    const newParentSiblings = menusForParent(flat, newParentId).filter(
        (item) => item.id !== movedId,
    );

    newParentSiblings.push({
        ...moved,
        parent_id: newParentId,
    });

    const result = flat.map((item) => ({
        id: item.id,
        parent_id: item.parent_id,
        sort_order: item.sort_order,
    }));

    oldSiblings.forEach((item, index) => {
        const target = result.find((row) => row.id === item.id);

        if (target) {
            target.parent_id = oldParentId;
            target.sort_order = index;
        }
    });

    newParentSiblings.forEach((item, index) => {
        const target = result.find((row) => row.id === item.id);

        if (target) {
            target.parent_id = newParentId;
            target.sort_order = index;
        }
    });

    return result;
}

function buildOutdentPayload(
    menus: MenuItem[],
    movedId: number,
    newParentId: number | null,
    insertIndex: number,
    oldIndex: number,
) {
    const flat = flattenMenus(menus);

    const moved = flat.find((item) => item.id === movedId);

    if (!moved) {
        return flat.map((item) => ({
            id: item.id,
            parent_id: item.parent_id,
            sort_order: item.sort_order,
        }));
    }

    const oldParentId = moved.parent_id;

    const oldSiblings = menusForParent(flat, oldParentId).filter(
        (item) => item.id !== movedId,
    );

    const newSiblings = menusForParent(flat, newParentId).filter(
        (item) => item.id !== movedId,
    );

    newSiblings.splice(insertIndex, 0, {
        ...moved,
        parent_id: newParentId,
    });

    const result = flat.map((item) => ({
        id: item.id,
        parent_id: item.parent_id,
        sort_order: item.sort_order,
    }));

    oldSiblings.forEach((item, index) => {
        const target = result.find((row) => row.id === item.id);

        if (target) {
            target.parent_id = oldParentId;
            target.sort_order = index;
        }
    });

    newSiblings.forEach((item, index) => {
        const target = result.find((row) => row.id === item.id);

        if (target) {
            target.parent_id = newParentId;
            target.sort_order = index;
        }
    });

    return result;
}
