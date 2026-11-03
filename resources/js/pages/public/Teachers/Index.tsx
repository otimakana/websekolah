import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    GraduationCap,
    Mail,
    Phone,
    UserRound,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface Teacher {
    id: number;
    name: string;
    type: 'guru' | 'tendik' | string;
    position: string | null;
    subject: string | null;
    bio: string | null;
    photo: string | null;
}

interface Props {
    teachers: Teacher[];
}

type Filter = 'semua' | 'guru' | 'tendik';

const filterLabels: Record<Filter, string> = {
    semua: 'Semua',
    guru: 'Guru',
    tendik: 'Tendik',
};

export default function TeachersIndex({ teachers }: Props) {
    const [filter, setFilter] = useState<Filter>('semua');

    const filteredTeachers = useMemo(() => {
        if (filter === 'semua') {
            return teachers;
        }

        return teachers.filter((teacher) => teacher.type === filter);
    }, [filter, teachers]);

    return (
        <>
            <Head title="Guru & Tendik" />

            <div className="min-h-screen bg-white text-slate-900">
                {/* Header */}
                <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                                <GraduationCap className="h-5 w-5" />
                            </div>

                            <div>
                                <div className="text-sm font-bold tracking-tight text-slate-900">
                                    SCHOOL CMS
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    Website Sekolah
                                </div>
                            </div>
                        </Link>

                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                        >
                            Kembali ke Beranda
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </header>

                <main>
                    {/* Hero */}
                    <section className="relative overflow-hidden bg-slate-950">
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950" />

                        <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-24">
                            <div className="max-w-3xl">
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur">
                                    <UserRound className="h-4 w-4" />
                                    Profil Sekolah
                                </span>

                                <h1 className="mt-6 text-4xl font-bold tracking-tight text-white md:text-5xl">
                                    Guru & Tendik
                                </h1>

                                <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
                                    Mengenal para pendidik dan tenaga
                                    kependidikan yang menjadi bagian penting
                                    dalam perjalanan pendidikan di sekolah.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Directory */}
                    <section className="w-full py-16 md:py-20">
                        <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
                            <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                                        Pendidik & Tenaga Kependidikan
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        Temukan profil guru dan tenaga
                                        kependidikan sekolah.
                                    </p>
                                </div>

                                <div className="inline-flex w-fit rounded-xl border border-slate-200 bg-slate-50 p-1">
                                    {(
                                        Object.keys(filterLabels) as Filter[]
                                    ).map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => setFilter(item)}
                                            className={[
                                                'rounded-lg px-4 py-2 text-sm font-medium transition',
                                                filter === item
                                                    ? 'bg-white text-slate-900 shadow-sm'
                                                    : 'text-slate-500 hover:text-slate-900',
                                            ].join(' ')}
                                        >
                                            {filterLabels[item]}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {filteredTeachers.length > 0 ? (
                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {filteredTeachers.map((teacher) => (
                                        <article
                                            key={teacher.id}
                                            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                                        >
                                            <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                                                {teacher.photo ? (
                                                    <img
                                                        src={teacher.photo}
                                                        alt={teacher.name}
                                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100">
                                                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm">
                                                            <UserRound className="h-9 w-9" />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="p-5">
                                                <span
                                                    className={[
                                                        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
                                                        teacher.type === 'guru'
                                                            ? 'bg-blue-50 text-blue-700'
                                                            : 'bg-emerald-50 text-emerald-700',
                                                    ].join(' ')}
                                                >
                                                    {teacher.type === 'guru'
                                                        ? 'Guru'
                                                        : 'Tendik'}
                                                </span>

                                                <h3 className="mt-3 text-lg leading-6 font-bold text-slate-900">
                                                    {teacher.name}
                                                </h3>

                                                {teacher.position && (
                                                    <p className="mt-1 text-sm font-medium text-slate-500">
                                                        {teacher.position}
                                                    </p>
                                                )}

                                                {teacher.subject && (
                                                    <p className="mt-1 text-sm text-slate-500">
                                                        {teacher.subject}
                                                    </p>
                                                )}

                                                {(teacher.email ||
                                                    teacher.phone) && (
                                                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                                                        {teacher.email && (
                                                            <a
                                                                href={`mailto:${teacher.email}`}
                                                                className="flex items-center gap-2 text-xs text-slate-500 transition hover:text-blue-600"
                                                            >
                                                                <Mail className="h-3.5 w-3.5 shrink-0" />
                                                                <span className="truncate">
                                                                    {
                                                                        teacher.email
                                                                    }
                                                                </span>
                                                            </a>
                                                        )}

                                                        {teacher.phone && (
                                                            <a
                                                                href={`tel:${teacher.phone}`}
                                                                className="flex items-center gap-2 text-xs text-slate-500 transition hover:text-blue-600"
                                                            >
                                                                <Phone className="h-3.5 w-3.5 shrink-0" />
                                                                <span>
                                                                    {
                                                                        teacher.phone
                                                                    }
                                                                </span>
                                                            </a>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
                                    <UserRound className="mx-auto h-10 w-10 text-slate-300" />
                                    <h3 className="mt-4 font-semibold text-slate-900">
                                        Belum ada data
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Belum ada profil yang tersedia untuk
                                        kategori ini.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-slate-200 bg-slate-50">
                    <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between md:px-8">
                        <p>
                            © {new Date().getFullYear()} School CMS. Semua hak
                            dilindungi.
                        </p>

                        <Link
                            href="/"
                            className="font-medium text-slate-600 hover:text-blue-600"
                        >
                            Kembali ke Beranda
                        </Link>
                    </div>
                </footer>
            </div>
        </>
    );
}
