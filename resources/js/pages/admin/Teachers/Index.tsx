import { Head, router } from '@inertiajs/react';
import {
 Check,
 ChevronLeft,
 ChevronRight,
 Image as ImageIcon,
 Pencil,
 Plus,
 Search,
 Trash2,
 UserRound,
 X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

import AdminLayout from '../../../layouts/admin/AdminLayout.tsx';

interface MediaItem {
 id: number;
 url: string;
 filename: string;
 original_name: string;
 alt: string | null;
}

interface Teacher {
 id: number;
 name: string;
 nip: string | null;
 type: 'guru' | 'tendik';
 position: string | null;
 subject: string | null;
 photo_media_id: number | null;
 email: string | null;
 phone: string | null;
 bio: string | null;
 sort_order: number;
 is_active: boolean;
 photo_media?: MediaItem | null;
}

interface PaginatedTeachers {
 data: Teacher[];
 current_page: number;
 last_page: number;
 per_page: number;
 total: number;
}

interface Props {
 teachers: PaginatedTeachers;
 media: MediaItem[];
 filters?: {
 search?: string | null;
 type?: string | null;
 active?: boolean | null;
 };
}

interface TeacherForm {
 name: string;
 nip: string;
 type: 'guru' | 'tendik';
 position: string;
 subject: string;
 photo_media_id: string;
 email: string;
 phone: string;
 bio: string;
 sort_order: string;
 is_active: boolean;
}

function emptyForm(): TeacherForm {
 return {
 name: '',
 nip: '',
 type: 'guru',
 position: '',
 subject: '',
 photo_media_id: '',
 email: '',
 phone: '',
 bio: '',
 sort_order: '0',
 is_active: true,
 };
}

function formatNumber(value: number): string {
 return new Intl.NumberFormat('id-ID').format(value);
}

export default function Index({ teachers, media, filters }: Props) {
 const [modalOpen, setModalOpen] = useState(false);
 const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

 const [form, setForm] = useState<TeacherForm>(emptyForm());

 const [processing, setProcessing] = useState(false);

 const [search, setSearch] = useState(filters?.search ?? '');

 const [typeFilter, setTypeFilter] = useState(filters?.type ?? '');

 const [mediaModalOpen, setMediaModalOpen] = useState(false);

 const [mediaSearch, setMediaSearch] = useState('');

 const filteredMedia = useMemo(() => {
 const keyword = mediaSearch.trim().toLowerCase();

 if (!keyword) {
 return media;
 }

 return media.filter((item) => {
 return (
 item.original_name.toLowerCase().includes(keyword) ||
 item.filename.toLowerCase().includes(keyword) ||
 item.alt?.toLowerCase().includes(keyword)
 );
 });
 }, [media, mediaSearch]);

 const selectedMedia = useMemo(() => {
 if (!form.photo_media_id) {
 return null;
 }

 return (
 media.find((item) => String(item.id) === form.photo_media_id) ??
 null
 );
 }, [form.photo_media_id, media]);

 function openCreateModal() {
 setEditingTeacher(null);
 setForm(emptyForm());
 setModalOpen(true);
 }

 function openEditModal(teacher: Teacher) {
 setEditingTeacher(teacher);

 setForm({
 name: teacher.name ?? '',
 nip: teacher.nip ?? '',
 type: teacher.type ?? 'guru',
 position: teacher.position ?? '',
 subject: teacher.subject ?? '',
 photo_media_id: teacher.photo_media_id
 ? String(teacher.photo_media_id)
 : '',
 email: teacher.email ?? '',
 phone: teacher.phone ?? '',
 bio: teacher.bio ?? '',
 sort_order: String(teacher.sort_order ?? 0),
 is_active: Boolean(teacher.is_active),
 });

 setModalOpen(true);
 }

 function closeModal() {
 if (processing) {
 return;
 }

 setModalOpen(false);
 setEditingTeacher(null);
 setForm(emptyForm());
 }

 function updateForm<K extends keyof TeacherForm>(
 key: K,
 value: TeacherForm[K],
 ) {
 setForm((current) => ({
 ...current,
 [key]: value,
 }));
 }

 function handleSubmit(event: FormEvent<HTMLFormElement>) {
 event.preventDefault();

 setProcessing(true);

 const payload = {
 name: form.name.trim(),
 nip: form.nip.trim() || null,
 type: form.type,
 position: form.position.trim() || null,
 subject: form.subject.trim() || null,
 photo_media_id: form.photo_media_id
 ? Number(form.photo_media_id)
 : null,
 email: form.email.trim() || null,
 phone: form.phone.trim() || null,
 bio: form.bio.trim() || null,
 sort_order: Number(form.sort_order || 0),
 is_active: form.is_active,
 };

 const options = {
 preserveScroll: true,
 onFinish: () => {
 setProcessing(false);
 },
 onSuccess: () => {
 setModalOpen(false);
 setEditingTeacher(null);
 setForm(emptyForm());
 },
 };

 if (editingTeacher) {
 router.put(
 `/admin/teachers/${editingTeacher.id}`,
 payload,
 options,
 );
 } else {
 router.post('/admin/teachers', payload, options);
 }
 }

 function handleDelete(teacher: Teacher) {
 const confirmed = window.confirm(`Hapus data "${teacher.name}"?`);

 if (!confirmed) {
 return;
 }

 router.delete(`/admin/teachers/${teacher.id}`, {
 preserveScroll: true,
 });
 }

 function handleToggle(teacher: Teacher) {
 router.patch(
 `/admin/teachers/${teacher.id}/toggle`,
 {},
 {
 preserveScroll: true,
 },
 );
 }

 function applyFilters(nextSearch = search, nextType = typeFilter) {
 router.get(
 '/admin/teachers',
 {
 search: nextSearch || undefined,
 type: nextType || undefined,
 },
 {
 preserveState: true,
 preserveScroll: true,
 },
 );
 }

 function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
 event.preventDefault();

 applyFilters();
 }

 function goToPage(page: number) {
 if (page < 1 || page > teachers.last_page) {
 return;
 }

 router.get(
 '/admin/teachers',
 {
 search: search || undefined,
 type: typeFilter || undefined,
 page,
 },
 {
 preserveState: true,
 preserveScroll: true,
 },
 );
 }

 function clearFilters() {
 setSearch('');
 setTypeFilter('');

 router.get(
 '/admin/teachers',
 {},
 {
 preserveState: true,
 preserveScroll: true,
 },
 );
 }

 function selectMedia(item: MediaItem) {
 updateForm('photo_media_id', String(item.id));

 setMediaModalOpen(false);
 setMediaSearch('');
 }

 return (
 <AdminLayout>
 <Head title="Guru & Tendik" />

 <div className="space-y-5">
 {/* HEADER */}
 <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
 <div className="flex items-center gap-3">
 <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
 <UserRound className="h-5 w-5" />
 </div>

 <div>
 <h1 className="text-xl font-bold tracking-tight text-slate-900">
 Guru & Tendik
 </h1>

 <p className="text-sm text-slate-500">
 Kelola profil guru dan tenaga kependidikan
 sekolah.
 </p>
 </div>
 </div>

 <button
 type="button"
 onClick={openCreateModal}
 className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
 >
 <Plus className="h-4 w-4" />
 Tambah Guru / Tendik
 </button>
 </div>

 {/* FILTER */}
 <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
 <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
 <form
 onSubmit={handleSearchSubmit}
 className="flex flex-1 flex-col gap-2 sm:flex-row"
 >
 <div className="relative flex-1">
 <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />

 <input
 type="text"
 value={search}
 onChange={(event) =>
 setSearch(event.target.value)
 }
 placeholder="Cari nama, NIP, jabatan, atau mata pelajaran..."
 className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-10 text-sm text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-200"
 />
 </div>

 <select
 value={typeFilter}
 onChange={(event) => {
 setTypeFilter(event.target.value);

 applyFilters(search, event.target.value);
 }}
 className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 >
 <option value="">Semua</option>

 <option value="guru">Guru</option>

 <option value="tendik">Tendik</option>
 </select>

 <button
 type="submit"
 className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
 >
 <Search className="h-4 w-4" />
 Cari
 </button>
 </form>

 {(search || typeFilter) && (
 <button
 type="button"
 onClick={clearFilters}
 className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
 >
 <X className="h-4 w-4" />
 Reset
 </button>
 )}
 </div>
 </div>

 {/* SUMMARY */}
 <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
 <div className="rounded-2xl border border-slate-200 bg-white p-4">
 <div className="text-xs font-medium text-slate-400">
 Total Data
 </div>

 <div className="mt-1 text-2xl font-bold text-slate-900">
 {formatNumber(teachers.total)}
 </div>
 </div>

 <div className="rounded-2xl border border-slate-200 bg-white p-4">
 <div className="text-xs font-medium text-slate-400">
 Guru
 </div>

 <div className="mt-1 text-2xl font-bold text-slate-900">
 {formatNumber(
 teachers.data.filter(
 (item) => item.type === 'guru',
 ).length,
 )}
 </div>
 </div>

 <div className="rounded-2xl border border-slate-200 bg-white p-4">
 <div className="text-xs font-medium text-slate-400">
 Tendik
 </div>

 <div className="mt-1 text-2xl font-bold text-slate-900">
 {formatNumber(
 teachers.data.filter(
 (item) => item.type === 'tendik',
 ).length,
 )}
 </div>
 </div>
 </div>

 {/* TABLE */}
 <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
 <div className="overflow-x-auto">
 <table className="w-full min-w-[900px] text-sm">
 <thead>
 <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
 <th className="w-16 px-4 py-3">#</th>

 <th className="px-4 py-3">Profil</th>

 <th className="px-4 py-3">Jenis</th>

 <th className="px-4 py-3">Jabatan</th>

 <th className="px-4 py-3">
 Mata Pelajaran
 </th>

 <th className="px-4 py-3">Status</th>

 <th className="w-32 px-4 py-3 text-right">
 Aksi
 </th>
 </tr>
 </thead>

 <tbody>
 {teachers.data.length > 0 ? (
 teachers.data.map((teacher, index) => (
 <tr
 key={teacher.id}
 className="border-b border-slate-100 transition hover:bg-slate-50"
 >
 <td className="px-4 py-3 text-xs text-slate-400">
 {(teachers.current_page - 1) *
 teachers.per_page +
 index +
 1}
 </td>

 <td className="px-4 py-3">
 <div className="flex items-center gap-3">
 {teacher.photo_media
 ?.url ? (
 <img
 src={
 teacher
 .photo_media
 .url
 }
 alt={
 teacher
 .photo_media
 .alt ??
 teacher.name
 }
 className="h-10 w-10 rounded-xl object-cover"
 />
 ) : (
 <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
 <UserRound className="h-5 w-5" />
 </div>
 )}

 <div className="min-w-0">
 <div className="truncate font-semibold text-slate-800">
 {teacher.name}
 </div>

 {teacher.nip && (
 <div className="mt-0.5 text-xs text-slate-400">
 NIP:{' '}
 {teacher.nip}
 </div>
 )}
 </div>
 </div>
 </td>

 <td className="px-4 py-3">
 <span
 className={[
 'inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold',
 teacher.type === 'guru'
 ? 'bg-blue-50 text-blue-600 '
 : 'bg-violet-50 text-violet-600 ',
 ].join(' ')}
 >
 {teacher.type === 'guru'
 ? 'Guru'
 : 'Tendik'}
 </span>
 </td>

 <td className="px-4 py-3 text-slate-600">
 {teacher.position || '—'}
 </td>

 <td className="px-4 py-3 text-slate-600">
 {teacher.subject || '—'}
 </td>

 <td className="px-4 py-3">
 <button
 type="button"
 onClick={() =>
 handleToggle(teacher)
 }
 className={[
 'rounded-full px-2.5 py-1 text-[11px] font-semibold transition',
 teacher.is_active
 ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 '
 : 'bg-slate-100 text-slate-500 hover:bg-slate-200 ',
 ].join(' ')}
 >
 {teacher.is_active
 ? 'Aktif'
 : 'Nonaktif'}
 </button>
 </td>

 <td className="px-4 py-3">
 <div className="flex items-center justify-end gap-1">
 <button
 type="button"
 onClick={() =>
 openEditModal(
 teacher,
 )
 }
 className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
 title="Edit"
 >
 <Pencil className="h-4 w-4" />
 </button>

 <button
 type="button"
 onClick={() =>
 handleDelete(
 teacher,
 )
 }
 className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
 title="Hapus"
 >
 <Trash2 className="h-4 w-4" />
 </button>
 </div>
 </td>
 </tr>
 ))
 ) : (
 <tr>
 <td
 colSpan={7}
 className="px-6 py-16 text-center"
 >
 <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
 <UserRound className="h-5 w-5" />
 </div>

 <h3 className="mt-4 text-sm font-semibold text-slate-800">
 Belum ada data
 </h3>

 <p className="mt-1 text-xs text-slate-500">
 Tambahkan guru atau tenaga
 kependidikan pertama.
 </p>

 <button
 type="button"
 onClick={openCreateModal}
 className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white"
 >
 <Plus className="h-4 w-4" />
 Tambah Data
 </button>
 </td>
 </tr>
 )}
 </tbody>
 </table>
 </div>

 {/* PAGINATION */}
 {teachers.last_page > 1 && (
 <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
 <div className="text-xs text-slate-400">
 Menampilkan{' '}
 <span className="font-semibold text-slate-600">
 {(teachers.current_page - 1) *
 teachers.per_page +
 1}
 </span>{' '}
 —{' '}
 <span className="font-semibold text-slate-600">
 {Math.min(
 teachers.current_page *
 teachers.per_page,
 teachers.total,
 )}
 </span>{' '}
 dari{' '}
 <span className="font-semibold text-slate-600">
 {teachers.total}
 </span>
 </div>

 <div className="flex items-center gap-1">
 <button
 type="button"
 disabled={teachers.current_page <= 1}
 onClick={() =>
 goToPage(teachers.current_page - 1)
 }
 className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-30"
 >
 <ChevronLeft className="h-4 w-4" />
 </button>

 <span className="px-2 text-xs font-medium text-slate-500">
 {teachers.current_page} /{' '}
 {teachers.last_page}
 </span>

 <button
 type="button"
 disabled={
 teachers.current_page >=
 teachers.last_page
 }
 onClick={() =>
 goToPage(teachers.current_page + 1)
 }
 className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-30"
 >
 <ChevronRight className="h-4 w-4" />
 </button>
 </div>
 </div>
 )}
 </div>
 </div>

 {/* ADD / EDIT MODAL */}
 {modalOpen && (
 <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]">
 <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
 {/* HEADER */}
 <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
 <div>
 <h2 className="text-lg font-bold text-slate-900">
 {editingTeacher
 ? 'Edit Guru / Tendik'
 : 'Tambah Guru / Tendik'}
 </h2>

 <p className="mt-0.5 text-sm text-slate-500">
 Lengkapi informasi profil untuk ditampilkan
 di website.
 </p>
 </div>

 <button
 type="button"
 onClick={closeModal}
 className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
 >
 <X className="h-5 w-5" />
 </button>
 </div>

 {/* BODY */}
 <div className="min-h-0 flex-1 overflow-y-auto">
 <form
 id="teacher-form"
 onSubmit={handleSubmit}
 className="space-y-5 px-6 py-5"
 >
 {/* FOTO + IDENTITAS */}
 <div className="grid gap-5 md:grid-cols-[150px_1fr]">
 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 Foto
 </label>

 <button
 type="button"
 onClick={() =>
 setMediaModalOpen(true)
 }
 className="group relative flex aspect-square w-full overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50 transition hover:border-slate-400 hover:bg-slate-100"
 >
 {selectedMedia ? (
 <>
 <img
 src={selectedMedia.url}
 alt={
 selectedMedia.alt ??
 form.name
 }
 className="h-full w-full object-cover"
 />

 <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
 <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-900">
 Ganti Foto
 </span>
 </div>
 </>
 ) : (
 <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
 <ImageIcon className="h-7 w-7" />

 <span className="text-xs font-medium">
 Pilih Foto
 </span>
 </div>
 )}
 </button>
 </div>

 <div className="space-y-5">
 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 Nama Lengkap
 </label>

 <input
 type="text"
 value={form.name}
 onChange={(event) =>
 updateForm(
 'name',
 event.target.value,
 )
 }
 required
 placeholder="Contoh: Budi Santoso, S.Pd."
 className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 transition outline-none placeholder:text-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>

 <div className="grid gap-4 sm:grid-cols-2">
 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 Jenis
 </label>

 <select
 value={form.type}
 onChange={(event) =>
 updateForm(
 'type',
 event.target
 .value as
 | 'guru'
 | 'tendik',
 )
 }
 className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 >
 <option value="guru">
 Guru
 </option>

 <option value="tendik">
 Tenaga Kependidikan
 </option>
 </select>
 </div>

 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 NIP
 </label>

 <input
 type="text"
 value={form.nip}
 onChange={(event) =>
 updateForm(
 'nip',
 event.target.value,
 )
 }
 placeholder="Opsional"
 className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none placeholder:text-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>
 </div>
 </div>
 </div>

 {/* POSITION */}
 <div className="grid gap-5 md:grid-cols-2">
 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 Jabatan
 </label>

 <input
 type="text"
 value={form.position}
 onChange={(event) =>
 updateForm(
 'position',
 event.target.value,
 )
 }
 placeholder="Contoh: Guru Produktif DKV"
 className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none placeholder:text-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>

 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 Mata Pelajaran
 </label>

 <input
 type="text"
 value={form.subject}
 onChange={(event) =>
 updateForm(
 'subject',
 event.target.value,
 )
 }
 placeholder="Contoh: Desain Grafis"
 className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none placeholder:text-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>
 </div>

 {/* CONTACT */}
 <div className="grid gap-5 md:grid-cols-2">
 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 Email
 </label>

 <input
 type="email"
 value={form.email}
 onChange={(event) =>
 updateForm(
 'email',
 event.target.value,
 )
 }
 placeholder="nama@sekolah.sch.id"
 className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none placeholder:text-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>

 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 No. HP
 </label>

 <input
 type="text"
 value={form.phone}
 onChange={(event) =>
 updateForm(
 'phone',
 event.target.value,
 )
 }
 placeholder="08xxxxxxxxxx"
 className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none placeholder:text-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>
 </div>

 {/* BIO */}
 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 Bio Singkat
 </label>

 <textarea
 value={form.bio}
 onChange={(event) =>
 updateForm(
 'bio',
 event.target.value,
 )
 }
 rows={4}
 placeholder="Tuliskan profil singkat..."
 className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-300 focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>

 {/* SETTINGS */}
 <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
 <div className="grid gap-4 md:grid-cols-[180px_1fr] md:items-center">
 <div>
 <label className="mb-2 block text-sm font-semibold text-slate-700">
 Urutan
 </label>

 <input
 type="number"
 min="0"
 value={form.sort_order}
 onChange={(event) =>
 updateForm(
 'sort_order',
 event.target.value,
 )
 }
 className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>

 <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-white">
 <input
 type="checkbox"
 checked={form.is_active}
 onChange={(event) =>
 updateForm(
 'is_active',
 event.target.checked,
 )
 }
 className="mt-0.5 h-5 w-5 rounded-md border-slate-300 text-slate-900 focus:ring-slate-400"
 />

 <div>
 <div className="text-sm font-semibold text-slate-700">
 Tampilkan di website
 </div>

 <div className="mt-0.5 text-xs leading-5 text-slate-400">
 Jika dinonaktifkan, data
 tetap tersimpan tetapi tidak
 akan ditampilkan pada
 halaman publik.
 </div>
 </div>
 </label>
 </div>
 </div>
 </form>
 </div>

 {/* FOOTER */}
 <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 bg-white px-6 py-4">
 <button
 type="button"
 onClick={closeModal}
 disabled={processing}
 className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
 >
 Batal
 </button>

 <button
 type="submit"
 form="teacher-form"
 disabled={processing}
 className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
 >
 {processing ? (
 <>
 <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
 Menyimpan...
 </>
 ) : (
 <>
 <Check className="h-4 w-4" />
 {editingTeacher
 ? 'Simpan Perubahan'
 : 'Simpan'}
 </>
 )}
 </button>
 </div>
 </div>
 </div>
 )}

 {/* MEDIA PICKER */}
 {mediaModalOpen && (
 <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]">
 <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
 <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
 <div>
 <h2 className="text-base font-bold text-slate-900">
 Pilih Foto
 </h2>

 <p className="mt-0.5 text-xs text-slate-500">
 Pilih gambar dari Media Library.
 </p>
 </div>

 <button
 type="button"
 onClick={() => setMediaModalOpen(false)}
 className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
 >
 <X className="h-5 w-5" />
 </button>
 </div>

 <div className="border-b border-slate-200 p-4">
 <div className="relative">
 <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />

 <input
 type="text"
 value={mediaSearch}
 onChange={(event) =>
 setMediaSearch(event.target.value)
 }
 placeholder="Cari foto..."
 className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-10 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
 />
 </div>
 </div>

 <div className="min-h-0 flex-1 overflow-y-auto p-4">
 {filteredMedia.length > 0 ? (
 <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
 {filteredMedia.map((item) => {
 const selected =
 String(item.id) ===
 form.photo_media_id;

 return (
 <button
 key={item.id}
 type="button"
 onClick={() =>
 selectMedia(item)
 }
 className={[
 'group relative overflow-hidden rounded-xl border bg-slate-50 text-left transition ',
 selected
 ? 'border-slate-900 ring-2 ring-slate-900 '
 : 'border-slate-200 hover:border-slate-400 ',
 ].join(' ')}
 >
 <div className="aspect-square overflow-hidden">
 <img
 src={item.url}
 alt={
 item.alt ??
 item.original_name
 }
 className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
 />
 </div>

 <div className="truncate px-2.5 py-2 text-[11px] font-medium text-slate-600">
 {item.original_name}
 </div>

 {selected && (
 <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white">
 <Check className="h-3.5 w-3.5" />
 </div>
 )}
 </button>
 );
 })}
 </div>
 ) : (
 <div className="flex min-h-64 flex-col items-center justify-center text-center">
 <ImageIcon className="h-8 w-8 text-slate-300" />

 <p className="mt-3 text-sm font-semibold text-slate-700">
 Foto tidak ditemukan
 </p>

 <p className="mt-1 text-xs text-slate-400">
 Upload foto terlebih dahulu melalui
 Media Library.
 </p>
 </div>
 )}
 </div>

 <div className="flex shrink-0 justify-end border-t border-slate-200 px-5 py-3">
 <button
 type="button"
 onClick={() => setMediaModalOpen(false)}
 className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 hover:bg-slate-50"
 >
 Tutup
 </button>
 </div>
 </div>
 </div>
 )}
 </AdminLayout>
 );
}
