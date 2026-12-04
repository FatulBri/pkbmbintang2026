import { getPreviewStore } from '@/lib/preview/store';
import {
  createPublicSupabaseClient,
  isSupabaseSchemaReady,
} from '@/lib/supabase/server';
import {
  SEED_ACTIVITIES,
  SEED_BERANDA,
  SEED_INFO_PENDAFTARAN,
  SEED_KONTAK,
  SEED_NEWS,
  SEED_PROFIL,
  SEED_PROGRAMS,
} from '@/lib/data/seed-fallback';
import type {
  ActivityItem,
  NewsItem,
  Program,
  SiteContentBeranda,
  SiteContentInfoPendaftaran,
  SiteContentKontak,
  SiteContentProfil,
} from '@/lib/types';

export async function getPrograms(): Promise<Program[]> {
  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) {
    return getPreviewStore()
      .programs.filter((item) => item.aktif !== false)
      .sort((a, b) => a.urutan - b.urutan);
  }

  const { data, error } = await supabase
    .from('programs')
    .select('id, slug, nama, jenjang, deskripsi, kurikulum, akreditasi, aktif, urutan')
    .eq('aktif', true)
    .order('urutan', { ascending: true });

  if (error || !data || data.length === 0) {
    return [...SEED_PROGRAMS].sort((a, b) => a.urutan - b.urutan);
  }
  return data as Program[];
}

export async function getProgramBySlug(slug: string): Promise<Program | null> {
  const programs = await getPrograms();
  return programs.find((item) => item.slug === slug) ?? null;
}

export async function getPublishedNews(
  page = 1,
  pageSize = 5
): Promise<{
  items: NewsItem[];
  total: number;
  page: number;
  totalPages: number;
}> {
  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const from = (safePage - 1) * pageSize;
  const to = from + pageSize - 1;

  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) {
    const published = getPreviewStore()
      .news.filter((item) => item.status === 'terbit')
      .sort((a, b) => (b.tanggal_terbit ?? '').localeCompare(a.tanggal_terbit ?? ''));
    const total = published.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const current = Math.min(safePage, totalPages);
    const start = (current - 1) * pageSize;
    return {
      items: published.slice(start, start + pageSize),
      total,
      page: current,
      totalPages,
    };
  }

  const { data, count, error } = await supabase
    .from('news')
    .select(
      'id, judul, slug, ringkasan, isi, gambar, gambar_keterangan, status, penulis_nama, tanggal_terbit',
      { count: 'exact' }
    )
    .eq('status', 'terbit')
    .order('tanggal_terbit', { ascending: false })
    .range(from, to);

  if (error || !data) {
    const published = SEED_NEWS.filter((item) => item.status === 'terbit');
    return {
      items: published.slice(0, pageSize),
      total: published.length,
      page: 1,
      totalPages: Math.max(1, Math.ceil(published.length / pageSize)),
    };
  }

  const total = count ?? data.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    items: data as NewsItem[],
    total,
    page: Math.min(safePage, totalPages),
    totalPages,
  };
}

export async function getPublishedNewsBySlug(slug: string): Promise<NewsItem | null> {
  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) {
    return (
      getPreviewStore().news.find((item) => item.slug === slug && item.status === 'terbit') ?? null
    );
  }

  const { data, error } = await supabase
    .from('news')
    .select(
      'id, judul, slug, ringkasan, isi, gambar, gambar_keterangan, status, penulis_nama, tanggal_terbit'
    )
    .eq('slug', slug)
    .eq('status', 'terbit')
    .maybeSingle();

  if (error || !data) {
    return null;
  }
  return data as NewsItem;
}

export async function getActivities(limit?: number): Promise<ActivityItem[]> {
  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) {
    const sorted = [...getPreviewStore().activities].sort((a, b) =>
      b.tanggal.localeCompare(a.tanggal)
    );
    return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
  }

  let query = supabase
    .from('activities')
    .select('id, judul, slug, tanggal, lokasi, deskripsi, foto, foto_keterangan')
    .order('tanggal', { ascending: false });

  if (typeof limit === 'number') {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error || !data) {
    const sorted = [...SEED_ACTIVITIES].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
  }
  return data as ActivityItem[];
}

export async function getActivityBySlug(slug: string): Promise<ActivityItem | null> {
  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) {
    return getPreviewStore().activities.find((item) => item.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from('activities')
    .select('id, judul, slug, tanggal, lokasi, deskripsi, foto, foto_keterangan')
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) {
    return null;
  }
  return data as ActivityItem;
}

export async function getBerandaContent(): Promise<SiteContentBeranda> {
  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) return getPreviewStore().siteContent.beranda;

  const { data, error } = await supabase
    .from('site_content')
    .select('isi')
    .eq('kunci', 'beranda')
    .maybeSingle();

  if (error || !data?.isi) return SEED_BERANDA;
  return { ...SEED_BERANDA, ...(data.isi as Partial<SiteContentBeranda>) };
}

export async function getProfilContent(): Promise<SiteContentProfil> {
  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) return getPreviewStore().siteContent.profil;

  const { data, error } = await supabase
    .from('site_content')
    .select('isi')
    .eq('kunci', 'profil')
    .maybeSingle();

  if (error || !data?.isi) return SEED_PROFIL;
  return { ...SEED_PROFIL, ...(data.isi as Partial<SiteContentProfil>) };
}

export async function getKontakContent(): Promise<SiteContentKontak> {
  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) return getPreviewStore().siteContent.kontak;

  const { data, error } = await supabase
    .from('site_content')
    .select('isi')
    .eq('kunci', 'kontak')
    .maybeSingle();

  if (error || !data?.isi) return SEED_KONTAK;
  return { ...SEED_KONTAK, ...(data.isi as Partial<SiteContentKontak>) };
}

export async function getInfoPendaftaranContent(): Promise<SiteContentInfoPendaftaran> {
  const supabase = (await isSupabaseSchemaReady()) ? createPublicSupabaseClient() : null;
  if (!supabase) return getPreviewStore().siteContent.info_pendaftaran;

  const { data, error } = await supabase
    .from('site_content')
    .select('isi')
    .eq('kunci', 'info_pendaftaran')
    .maybeSingle();

  if (error || !data?.isi) return SEED_INFO_PENDAFTARAN;
  return { ...SEED_INFO_PENDAFTARAN, ...(data.isi as Partial<SiteContentInfoPendaftaran>) };
}

export { formatTanggalIndonesia } from '@/lib/utils/format';

export function buildWhatsAppUrl(rawPhone?: string | null, prefillText?: string): string | null {
  const envPhone = process.env.WHATSAPP_PENGURUS;

  const normalizePhone = (value: string) => {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
    if (digits.length < 8 || digits.length > 15 || digits === '6280000000000') return null;
    return digits;
  };
  const digits = normalizePhone(rawPhone ?? '') ?? normalizePhone(envPhone ?? '');
  if (!digits) return null;

  const base = `https://wa.me/${digits}`;
  if (prefillText && prefillText.trim().length > 0) {
    return `${base}?text=${encodeURIComponent(prefillText.trim())}`;
  }
  return base;
}

export function buildEmailUrl(email?: string | null, subject?: string, body?: string): string | null {
  const normalizedEmail = email?.trim() ?? '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return null;

  const params = new URLSearchParams();
  if (subject?.trim()) params.set('subject', subject.trim());
  if (body?.trim()) params.set('body', body.trim());
  const query = params.toString();
  return `mailto:${normalizedEmail}${query ? `?${query}` : ''}`;
}
