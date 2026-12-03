import {
  SEED_BERANDA,
  SEED_INFO_PENDAFTARAN,
  SEED_KONTAK,
  SEED_PROFIL,
} from '@/lib/data/seed-fallback';
import { getPreviewStore } from '@/lib/preview/store';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  createPublicSupabaseClient,
  createServerSupabaseClient,
  isSupabaseSchemaReady,
} from '@/lib/supabase/server';
import type {
  ActivityItem,
  ChatLogEntry,
  ChatResultType,
  DashboardStats,
  KnowledgeEntry,
  NewsItem,
  Program,
  RegistrationRecord,
  SiteContentBeranda,
  SiteContentInfoPendaftaran,
  SiteContentKontak,
  SiteContentProfil,
  StaffProfile,
  UserRole,
} from '@/lib/types';

export async function getAdminDashboardStats(role: UserRole): Promise<DashboardStats> {
  if (!(await isSupabaseSchemaReady())) {
    const store = getPreviewStore();
    return {
      pendaftarBaru:
        role === 'admin'
          ? store.registrations.filter((r) => r.status === 'Baru').length
          : 0,
      totalPendaftar: role === 'admin' ? store.registrations.length : 0,
      beritaTerbit: store.news.filter((n) => n.status === 'terbit').length,
      beritaDraf: store.news.filter((n) => n.status === 'draf').length,
      kegiatanAktif: store.activities.length,
      programAktif: store.programs.filter((p) => p.aktif !== false).length,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      pendaftarBaru: 0,
      totalPendaftar: 0,
      beritaTerbit: 0,
      beritaDraf: 0,
      kegiatanAktif: 0,
      programAktif: 0,
    };
  }

  const [newsRes, actRes, progRes, regBaruRes, regTotalRes] = await Promise.all([
    supabase.from('news').select('status'),
    supabase.from('activities').select('id', { count: 'exact', head: true }),
    supabase.from('programs').select('aktif'),
    role === 'admin'
      ? supabase
          .from('registrations')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'Baru')
      : Promise.resolve({ count: 0 }),
    role === 'admin'
      ? supabase.from('registrations').select('id', { count: 'exact', head: true })
      : Promise.resolve({ count: 0 }),
  ]);

  const newsRows = (newsRes.data ?? []) as { status: string }[];
  const progRows = (progRes.data ?? []) as { aktif?: boolean }[];

  return {
    pendaftarBaru: regBaruRes.count ?? 0,
    totalPendaftar: regTotalRes.count ?? 0,
    beritaTerbit: newsRows.filter((n) => n.status === 'terbit').length,
    beritaDraf: newsRows.filter((n) => n.status === 'draf').length,
    kegiatanAktif: actRes.count ?? 0,
    programAktif: progRows.filter((p) => p.aktif !== false).length,
  };
}

export async function getAllAdminNews(): Promise<NewsItem[]> {
  if (!(await isSupabaseSchemaReady())) {
    return [...getPreviewStore().news].sort((a, b) => {
      const aDate = a.tanggal_terbit ?? a.updated_at ?? '';
      const bDate = b.tanggal_terbit ?? b.updated_at ?? '';
      return bDate.localeCompare(aDate);
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('news')
    .select(
      'id, judul, slug, ringkasan, isi, gambar, gambar_keterangan, status, penulis_nama, tanggal_terbit, updated_at'
    )
    .order('updated_at', { ascending: false });

  if (error || !data) return [];
  return data as NewsItem[];
}

export async function getAllAdminActivities(): Promise<ActivityItem[]> {
  if (!(await isSupabaseSchemaReady())) {
    return [...getPreviewStore().activities].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('activities')
    .select('id, judul, slug, tanggal, lokasi, deskripsi, foto, foto_keterangan')
    .order('tanggal', { ascending: false });

  if (error || !data) return [];
  return data as ActivityItem[];
}

export async function getAllAdminPrograms(): Promise<Program[]> {
  if (!(await isSupabaseSchemaReady())) {
    return [...getPreviewStore().programs].sort((a, b) => a.urutan - b.urutan);
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('programs')
    .select('id, slug, nama, jenjang, deskripsi, kurikulum, akreditasi, aktif, urutan')
    .order('urutan', { ascending: true });

  if (error || !data) return [];
  return data as Program[];
}

export async function getAllAdminSiteContent(): Promise<{
  beranda: SiteContentBeranda;
  profil: SiteContentProfil;
  info_pendaftaran: SiteContentInfoPendaftaran;
  kontak: SiteContentKontak;
}> {
  if (!(await isSupabaseSchemaReady())) {
    return getPreviewStore().siteContent;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      beranda: SEED_BERANDA,
      profil: SEED_PROFIL,
      info_pendaftaran: SEED_INFO_PENDAFTARAN,
      kontak: SEED_KONTAK,
    };
  }

  const { data, error } = await supabase.from('site_content').select('kunci, isi');
  if (error || !data) {
    return {
      beranda: SEED_BERANDA,
      profil: SEED_PROFIL,
      info_pendaftaran: SEED_INFO_PENDAFTARAN,
      kontak: SEED_KONTAK,
    };
  }

  const map = new Map<string, unknown>();
  for (const row of data as { kunci: string; isi: unknown }[]) {
    map.set(row.kunci, row.isi);
  }

  return {
    beranda: { ...SEED_BERANDA, ...((map.get('beranda') as Partial<SiteContentBeranda>) ?? {}) },
    profil: { ...SEED_PROFIL, ...((map.get('profil') as Partial<SiteContentProfil>) ?? {}) },
    info_pendaftaran: {
      ...SEED_INFO_PENDAFTARAN,
      ...((map.get('info_pendaftaran') as Partial<SiteContentInfoPendaftaran>) ?? {}),
    },
    kontak: { ...SEED_KONTAK, ...((map.get('kontak') as Partial<SiteContentKontak>) ?? {}) },
  };
}

export async function getAdminRegistrations(filters?: {
  q?: string;
  program?: string;
  status?: string;
}): Promise<RegistrationRecord[]> {
  const q = filters?.q?.trim().toLowerCase() ?? '';
  const program = filters?.program?.trim() ?? '';
  const status = filters?.status?.trim() ?? '';

  let rows: RegistrationRecord[] = [];

  if (!(await isSupabaseSchemaReady())) {
    rows = [...getPreviewStore().registrations].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  } else {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [];

    let query = supabase
      .from('registrations')
      .select(
        'id, nomor_referensi, nama_calon, tanggal_lahir, program_id, program, nama_wali, no_whatsapp, alamat, persetujuan_data, status, catatan_admin, created_at, updated_at'
      )
      .order('created_at', { ascending: false });

    if (program && program !== 'Semua') {
      query = query.eq('program', program);
    }
    if (status && status !== 'Semua') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error || !data) return [];
    rows = data as RegistrationRecord[];
  }

  return rows.filter((item) => {
    if (program && program !== 'Semua' && item.program !== program) return false;
    if (status && status !== 'Semua' && item.status !== status) return false;
    if (q) {
      const hay = `${item.nomor_referensi} ${item.nama_calon} ${item.nama_wali} ${item.no_whatsapp} ${item.alamat}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function getAdminStaffAccounts(): Promise<StaffProfile[]> {
  if (!(await isSupabaseSchemaReady())) {
    return getPreviewStore().users.map((u) => ({
      id: u.id,
      nama: u.nama,
      email: u.email,
      peran: u.peran,
      aktif: u.aktif,
      created_at: u.created_at,
    }));
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('profiles')
    .select('id, nama, email, peran, aktif, created_at')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return (data as StaffProfile[]).map((p) => ({
    ...p,
    email: p.email || '-',
  }));
}

export async function getAdminKnowledgeEntries(): Promise<KnowledgeEntry[]> {
  if (!(await isSupabaseSchemaReady())) {
    return [...getPreviewStore().knowledgeEntries].sort((a, b) =>
      (b.updated_at ?? b.created_at ?? '').localeCompare(a.updated_at ?? a.created_at ?? '')
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('knowledge_entries')
    .select('id, kategori, topik, isi, status, created_at, updated_at')
    .order('updated_at', { ascending: false });

  if (error || !data) {
    return [...getPreviewStore().knowledgeEntries].sort((a, b) =>
      (b.updated_at ?? b.created_at ?? '').localeCompare(a.updated_at ?? a.created_at ?? '')
    );
  }
  return data as KnowledgeEntry[];
}

export async function getApprovedKnowledgeEntries(): Promise<KnowledgeEntry[]> {
  if (!(await isSupabaseSchemaReady())) {
    return getPreviewStore().knowledgeEntries.filter((entry) => entry.status === 'disetujui');
  }

  const supabase = createAdminSupabaseClient() ?? createPublicSupabaseClient();
  if (!supabase) {
    return getPreviewStore().knowledgeEntries.filter((entry) => entry.status === 'disetujui');
  }

  const { data, error } = await supabase
    .from('knowledge_entries')
    .select('id, kategori, topik, isi, status, created_at, updated_at')
    .eq('status', 'disetujui')
    .order('updated_at', { ascending: false });

  if (error || !data) {
    return getPreviewStore().knowledgeEntries.filter((entry) => entry.status === 'disetujui');
  }
  return data as KnowledgeEntry[];
}

export async function getAdminChatLogs(
  jenis?: ChatResultType | 'semua'
): Promise<ChatLogEntry[]> {
  const filterJenis = jenis && jenis !== 'semua' ? jenis : null;

  if (!(await isSupabaseSchemaReady())) {
    const logs = [...getPreviewStore().chatLogs].sort((a, b) =>
      b.waktu.localeCompare(a.waktu)
    );
    return filterJenis ? logs.filter((log) => log.jenis_hasil === filterJenis) : logs;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from('chat_logs')
    .select('id, waktu, pertanyaan, jenis_hasil')
    .order('waktu', { ascending: false })
    .limit(300);

  if (filterJenis) {
    query = query.eq('jenis_hasil', filterJenis);
  }

  const { data, error } = await query;
  if (error || !data) {
    const logs = [...getPreviewStore().chatLogs].sort((a, b) =>
      b.waktu.localeCompare(a.waktu)
    );
    return filterJenis ? logs.filter((log) => log.jenis_hasil === filterJenis) : logs;
  }
  return data as ChatLogEntry[];
}

function pushPreviewChatLog(pertanyaan: string, jenis_hasil: ChatResultType) {
  const store = getPreviewStore();
  store.chatLogs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    waktu: new Date().toISOString(),
    pertanyaan,
    jenis_hasil,
  });
  if (store.chatLogs.length > 500) {
    store.chatLogs.length = 500;
  }
}

export async function recordAnonymousChatLog(
  pertanyaan: string,
  jenis_hasil: ChatResultType
): Promise<void> {
  const sanitizedQuestion = pertanyaan.trim().slice(0, 500);
  if (!sanitizedQuestion) return;

  if (!(await isSupabaseSchemaReady())) {
    pushPreviewChatLog(sanitizedQuestion, jenis_hasil);
    return;
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    pushPreviewChatLog(sanitizedQuestion, jenis_hasil);
    return;
  }

  const { error } = await supabase.from('chat_logs').insert({
    pertanyaan: sanitizedQuestion,
    jenis_hasil,
  });
  if (error) {
    pushPreviewChatLog(sanitizedQuestion, jenis_hasil);
  }
}

