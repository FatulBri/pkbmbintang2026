import crypto from 'node:crypto';
import {
  SEED_INFO_PENDAFTARAN,
  SEED_KONTAK,
  SEED_PROFIL,
} from '@/lib/data/seed-fallback';
import { getPreviewStore } from '@/lib/preview/store';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  createPublicSupabaseClient,
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import type {
  KnowledgeCategory,
  KnowledgeEntry,
  SiteContentInfoPendaftaran,
  SiteContentKontak,
  SiteContentProfil,
} from '@/lib/types';

type SyncedKnowledgeTarget = 'profil' | 'info_pendaftaran' | 'kontak';

export interface SyncedKnowledgeSpec {
  seedId: string;
  target: SyncedKnowledgeTarget;
  kategori: KnowledgeCategory;
  topik: string;
  isi: string;
}

export function buildSyncedKnowledgeSpecs(
  profil: SiteContentProfil,
  info: SiteContentInfoPendaftaran,
  kontak: SiteContentKontak
): SyncedKnowledgeSpec[] {
  const syaratLines = info.syarat.map((item) => `- ${item}`).join('\n');
  const alurLines = info.alur
    .map((step) => `${step.langkah}. ${step.judul}: ${step.deskripsi}`)
    .join('\n');
  const misiLines = profil.misi.map((item, index) => `${index + 1}. ${item}`).join('\n');

  return [
    {
      seedId: 'kb-seed-6',
      target: 'profil',
      kategori: 'faq',
      topik: 'Tahun berdiri dan profil PKBM Bintang',
      isi: `${profil.sejarah}\n\nTahun berdiri: ${profil.tahun_berdiri}.\n\nVisi: ${profil.visi}\n\nMisi utama:\n${misiLines}`,
    },
    {
      seedId: 'kb-seed-3',
      target: 'info_pendaftaran',
      kategori: 'jadwal',
      topik: 'Jadwal pendaftaran dan kegiatan belajar',
      isi: `${info.ringkasan}\n\nJadwal pendaftaran & pembelajaran: ${info.jadwal_pendaftaran}\n\nAlur pendaftaran:\n${alurLines}`,
    },
    {
      seedId: 'kb-seed-2',
      target: 'info_pendaftaran',
      kategori: 'syarat_pendaftaran',
      topik: 'Cara dan syarat pra-pendaftaran daring',
      isi: `Calon peserta didik mengisi formulir pra-pendaftaran di situs web resmi, lalu pengurus menghubungi untuk verifikasi berkas fisik.\n\nSyarat pendaftaran:\n${syaratLines}`,
    },
    {
      seedId: 'kb-seed-4',
      target: 'kontak',
      kategori: 'kontak',
      topik: 'Alamat dan kontak pengurus PKBM Bintang',
      isi: `Alamat sekretariat PKBM Bintang: ${kontak.alamat}. Jam layanan: ${kontak.jam_layanan}. Email pengurus: ${kontak.email}. Instagram resmi: ${kontak.instagram} (${kontak.instagram_url}). TikTok resmi: ${kontak.tiktok} (${kontak.tiktok_url}).`,
    },
  ];
}

export async function syncSiteContentToKnowledge(
  targets?: SyncedKnowledgeTarget[]
): Promise<{ ok: boolean; updatedCount: number; entries: KnowledgeEntry[] }> {
  const targetSet = new Set(targets ?? ['profil', 'info_pendaftaran', 'kontak']);

  if (!isSupabaseConfigured()) {
    const store = getPreviewStore();
    const specs = buildSyncedKnowledgeSpecs(
      store.siteContent.profil,
      store.siteContent.info_pendaftaran,
      store.siteContent.kontak
    ).filter((spec) => targetSet.has(spec.target));

    const nowIso = new Date().toISOString();
    let updatedCount = 0;

    for (const spec of specs) {
      const idx = store.knowledgeEntries.findIndex(
        (entry) => entry.id === spec.seedId || entry.topik === spec.topik
      );
      if (idx !== -1) {
        store.knowledgeEntries[idx] = {
          ...store.knowledgeEntries[idx],
          kategori: spec.kategori,
          topik: spec.topik,
          isi: spec.isi,
          status: 'disetujui',
          updated_at: nowIso,
        };
      } else {
        store.knowledgeEntries.unshift({
          id: `kb-${crypto.randomUUID().slice(0, 8)}`,
          kategori: spec.kategori,
          topik: spec.topik,
          isi: spec.isi,
          status: 'disetujui',
          created_at: nowIso,
          updated_at: nowIso,
        });
      }
      updatedCount += 1;
    }

    return {
      ok: true,
      updatedCount,
      entries: [...store.knowledgeEntries].sort((a, b) =>
        (b.updated_at ?? b.created_at ?? '').localeCompare(
          a.updated_at ?? a.created_at ?? ''
        )
      ),
    };
  }

  const supabase = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  const readClient = supabase ?? createPublicSupabaseClient();
  if (!supabase || !readClient) {
    return { ok: false, updatedCount: 0, entries: [] };
  }

  const { data: contentRows } = await readClient
    .from('site_content')
    .select('kunci, isi')
    .in('kunci', ['profil', 'info_pendaftaran', 'kontak']);

  if (!contentRows) return { ok: false, updatedCount: 0, entries: [] };

  let profil = SEED_PROFIL;
  let info = SEED_INFO_PENDAFTARAN;
  let kontak = SEED_KONTAK;

  for (const row of (contentRows ?? []) as { kunci: string; isi: unknown }[]) {
    if (row.kunci === 'profil' && row.isi) {
      profil = {
        ...SEED_PROFIL,
        ...(row.isi as Partial<SiteContentProfil>),
      };
    } else if (row.kunci === 'info_pendaftaran' && row.isi) {
      info = {
        ...SEED_INFO_PENDAFTARAN,
        ...(row.isi as Partial<SiteContentInfoPendaftaran>),
      };
    } else if (row.kunci === 'kontak' && row.isi) {
      kontak = {
        ...SEED_KONTAK,
        ...(row.isi as Partial<SiteContentKontak>),
      };
    }
  }

  const specs = buildSyncedKnowledgeSpecs(profil, info, kontak).filter((spec) =>
    targetSet.has(spec.target)
  );

  let updatedCount = 0;
  for (const spec of specs) {
    const { data: existing, error: lookupError } = await supabase
      .from('knowledge_entries')
      .select('id')
      .eq('topik', spec.topik)
      .maybeSingle();

    if (lookupError) continue;
    if (existing?.id) {
      const { error } = await supabase
        .from('knowledge_entries')
        .update({
          kategori: spec.kategori,
          topik: spec.topik,
          isi: spec.isi,
          status: 'disetujui',
        })
        .eq('id', existing.id);
      if (!error) updatedCount += 1;
    } else {
      const { error } = await supabase.from('knowledge_entries').insert({
        kategori: spec.kategori,
        topik: spec.topik,
        isi: spec.isi,
        status: 'disetujui',
      });
      if (!error) updatedCount += 1;
    }
  }

  const { data: allEntries } = await supabase
    .from('knowledge_entries')
    .select('id, kategori, topik, isi, status, created_at, updated_at')
    .order('updated_at', { ascending: false });

  return {
    ok: updatedCount === specs.length && allEntries !== null,
    updatedCount,
    entries: (allEntries ?? []) as KnowledgeEntry[],
  };
}
