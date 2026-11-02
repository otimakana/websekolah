export const NEWS_CATEGORIES = [
    "Berita Sekolah",
    "Kegiatan",
    "Prestasi",
    "Akademik",
    "Kesiswaan",
    "Guru & Tendik",
    "Pengumuman",
    "Sarana & Prasarana",
    "Kerja Sama",
    "Lainnya",
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];
