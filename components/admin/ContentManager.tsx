'use client';

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2, Upload } from 'lucide-react';
import type {
  Program,
  RegistrationStep,
  SiteContentBeranda,
  SiteContentInfoPendaftaran,
  SiteContentKontak,
  SiteContentProfil,
} from '@/lib/types';

function slugifyClient(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

interface ContentManagerProps {
  initialBeranda: SiteContentBeranda;
  initialProfil: SiteContentProfil;
  initialInfo: SiteContentInfoPendaftaran;
  initialKontak: SiteContentKontak;
  initialPrograms: Program[];
}

type TabKey = 'beranda' | 'profil' | 'program' | 'info_pendaftaran' | 'kontak';

export function ContentManager({
  initialBeranda,
  initialProfil,
  initialInfo,
  initialKontak,
  initialPrograms,
}: ContentManagerProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('beranda');
  const [beranda, setBeranda] = useState<SiteContentBeranda>(initialBeranda);
  const [profil, setProfil] = useState<SiteContentProfil>(initialProfil);
  const [info, setInfo] = useState<SiteContentInfoPendaftaran>(initialInfo);
  const [kontak, setKontak] = useState<SiteContentKontak>(initialKontak);
  const [programs, setPrograms] = useState<Program[]>(initialPrograms);

  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Program editor state
  const [progEditingId, setProgEditingId] = useState<string | null>(null);
  const [progOpen, setProgOpen] = useState(false);
  const [progNama, setProgNama] = useState('');
  const [progSlug, setProgSlug] = useState('');
  const [progJenjang, setProgJenjang] = useState('');
  const [progDeskripsi, setProgDeskripsi] = useState('');
  const [progKurikulum, setProgKurikulum] = useState('Kurikulum Merdeka');
  const [progAkreditasi, setProgAkreditasi] = useState('B');
  const [progAktif, setProgAktif] = useState(true);
  const [progUrutan, setProgUrutan] = useState(1);

  async function uploadSiteImage(
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'beranda' | 'profil'
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(target);
    setFeedback(null);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const body = (await res.json()) as { ok?: boolean; url?: string; message?: string };
      if (!res.ok || !body.ok || !body.url) {
        setFeedback({ type: 'err', text: body.message || 'Gagal mengunggah gambar.' });
        return;
      }
      if (target === 'beranda') {
        setBeranda((prev) => ({ ...prev, foto_hero: body.url! }));
      } else {
        setProfil((prev) => ({ ...prev, foto_profil: body.url! }));
      }
      setFeedback({ type: 'ok', text: 'Foto berhasil diunggah. Klik Simpan Perubahan untuk menerapkannya.' });
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan saat mengunggah foto.' });
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  }

  async function saveSiteContent(kunci: 'beranda' | 'profil' | 'info_pendaftaran' | 'kontak', isi: unknown) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kunci, isi }),
      });
      const body = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !body.ok) {
        setFeedback({ type: 'err', text: body.message || 'Gagal menyimpan perubahan konten.' });
        return;
      }
      setFeedback({
        type: 'ok',
        text: 'Perubahan konten berhasil disimpan dan langsung tampil di halaman publik.',
      });
    } catch {
      setFeedback({ type: 'err', text: 'Gagal menghubungi server.' });
    } finally {
      setSaving(false);
    }
  }

  function openNewProgram() {
    setProgEditingId(null);
    setProgNama('');
    setProgSlug('');
    setProgJenjang('');
    setProgDeskripsi('');
    setProgKurikulum('Kurikulum Merdeka');
    setProgAkreditasi('B');
    setProgAktif(true);
    setProgUrutan(programs.length + 1);
    setProgOpen(true);
    setFeedback(null);
  }

  function openEditProgram(p: Program) {
    setProgEditingId(p.id);
    setProgNama(p.nama);
    setProgSlug(p.slug);
    setProgJenjang(p.jenjang);
    setProgDeskripsi(p.deskripsi);
    setProgKurikulum(p.kurikulum);
    setProgAkreditasi(p.akreditasi);
    setProgAktif(p.aktif !== false);
    setProgUrutan(p.urutan);
    setProgOpen(true);
    setFeedback(null);
  }

  async function handleSaveProgram(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      nama: progNama.trim(),
      slug: (progSlug.trim() || slugifyClient(progNama)).trim(),
      jenjang: progJenjang.trim(),
      deskripsi: progDeskripsi.trim(),
      kurikulum: progKurikulum.trim(),
      akreditasi: progAkreditasi.trim(),
      aktif: progAktif,
      urutan: Number(progUrutan) || 1,
    };

    try {
      const url = progEditingId ? `/api/admin/programs/${progEditingId}` : '/api/admin/programs';
      const method = progEditingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as { ok?: boolean; item?: Program; message?: string };
      if (!res.ok || !body.ok || !body.item) {
        setFeedback({ type: 'err', text: body.message || 'Gagal menyimpan data program.' });
        return;
      }

      if (progEditingId) {
        setPrograms((prev) =>
          prev
            .map((p) => (p.id === progEditingId ? body.item! : p))
            .sort((a, b) => a.urutan - b.urutan)
        );
      } else {
        setPrograms((prev) => [...prev, body.item!].sort((a, b) => a.urutan - b.urutan));
      }
      setProgOpen(false);
      setFeedback({ type: 'ok', text: `Program "${body.item.nama}" berhasil disimpan.` });
    } catch {
      setFeedback({ type: 'err', text: 'Gagal menghubungi server saat menyimpan program.' });
    } finally {
      setSaving(false);
    }
  }

  const tabs: { key: TabKey; label: string; testId: string }[] = [
    { key: 'beranda', label: 'Beranda', testId: 'content-tab-beranda' },
    { key: 'profil', label: 'Profil', testId: 'content-tab-profil' },
    { key: 'program', label: 'Program', testId: 'content-tab-program' },
    { key: 'info_pendaftaran', label: 'Info Pendaftaran', testId: 'content-tab-info' },
    { key: 'kontak', label: 'Kontak', testId: 'content-tab-kontak' },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-garis pb-5">
        <p className="text-xs font-semibold text-ungu">Pengaturan Informasi Resmi</p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta sm:text-3xl">
          Kelola Konten Situs &amp; Program
        </h1>
        <p className="mt-1 text-sm text-tinta-redup">
          Seluruh isi Beranda, Profil, daftar Program, Informasi Pendaftaran, dan Kontak dapat
          diperbarui di sini. Ganti bagian bertanda [ISI DATA RESMI] dengan data resmi lembaga.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-garis pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            data-testid={tab.testId}
            onClick={() => {
              setActiveTab(tab.key);
              setFeedback(null);
            }}
            className={`min-h-[44px] rounded-[4px] border px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === tab.key
                ? 'border-hijau bg-hijau text-kertas'
                : 'border-garis bg-white text-tinta hover:border-hijau hover:text-hijau'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          role="status"
          data-testid="content-feedback"
          className={`flex items-start gap-2.5 border p-3.5 text-sm font-medium ${
            feedback.type === 'ok'
              ? 'border-hijau bg-kertas-gelap text-hijau'
              : 'border-merah bg-white text-merah'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* TAB BERANDA */}
      {activeTab === 'beranda' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSiteContent('beranda', beranda);
          }}
          className="space-y-5 border border-garis border-t-2 border-t-hijau bg-white p-5 sm:p-7"
        >
          <h2 className="font-serif text-xl font-semibold text-tinta">Konten Beranda</h2>

          <div>
            <label htmlFor="br-judul" className="block text-sm font-semibold text-tinta">
              Judul Utama (Hero)
            </label>
            <input
              id="br-judul"
              type="text"
              required
              data-testid="content-beranda-judul"
              value={beranda.judul_hero}
              onChange={(e) => setBeranda({ ...beranda, judul_hero: e.target.value })}
              className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-base text-tinta"
            />
          </div>

          <div>
            <label htmlFor="br-subjudul" className="block text-sm font-semibold text-tinta">
              Subjudul Hero
            </label>
            <textarea
              id="br-subjudul"
              rows={3}
              required
              data-testid="content-beranda-subjudul"
              value={beranda.subjudul_hero}
              onChange={(e) => setBeranda({ ...beranda, subjudul_hero: e.target.value })}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="br-tombol" className="block text-sm font-semibold text-tinta">
                Teks Tombol Utama
              </label>
              <input
                id="br-tombol"
                type="text"
                required
                value={beranda.teks_tombol_utama}
                onChange={(e) => setBeranda({ ...beranda, teks_tombol_utama: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="br-wa" className="block text-sm font-semibold text-tinta">
                Teks Tautan Kontak
              </label>
              <input
                id="br-wa"
                type="text"
                required
                value={beranda.teks_tautan_wa}
                onChange={(e) => setBeranda({ ...beranda, teks_tautan_wa: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="br-prog-title" className="block text-sm font-semibold text-tinta">
                Judul Bagian Program
              </label>
              <input
                id="br-prog-title"
                type="text"
                required
                value={beranda.judul_bagian_program}
                onChange={(e) => setBeranda({ ...beranda, judul_bagian_program: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="br-alur-title" className="block text-sm font-semibold text-tinta">
                Judul Bagian Alur Pendaftaran
              </label>
              <input
                id="br-alur-title"
                type="text"
                required
                value={beranda.judul_bagian_alur}
                onChange={(e) => setBeranda({ ...beranda, judul_bagian_alur: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="br-foto" className="block text-sm font-semibold text-tinta">
                Tautan / Unggahan Foto Hero (Opsional)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="br-foto"
                  type="text"
                  value={beranda.foto_hero ?? ''}
                  onChange={(e) => setBeranda({ ...beranda, foto_hero: e.target.value || null })}
                  className="h-12 min-w-0 flex-1 rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
                />
                <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[4px] border border-ungu px-3.5 text-xs font-semibold text-ungu hover:bg-ungu hover:text-kertas">
                  <Upload className="h-4 w-4" />
                  <span>{uploadingField === 'beranda' ? 'Mengunggah...' : 'Unggah'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => uploadSiteImage(e, 'beranda')}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            <div>
              <label htmlFor="br-foto-ket" className="block text-sm font-semibold text-tinta">
                Keterangan Foto Hero
              </label>
              <input
                id="br-foto-ket"
                type="text"
                value={beranda.foto_hero_keterangan}
                onChange={(e) => setBeranda({ ...beranda, foto_hero_keterangan: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-garis pt-4">
            <button
              type="submit"
              disabled={saving}
              data-testid="content-save-beranda"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Konten Beranda'}
            </button>
          </div>
        </form>
      )}

      {/* TAB PROFIL */}
      {activeTab === 'profil' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSiteContent('profil', {
              ...profil,
              misi: profil.misi.map((m) => m.trim()).filter(Boolean),
            });
          }}
          className="space-y-5 border border-garis border-t-2 border-t-ungu bg-white p-5 sm:p-7"
        >
          <h2 className="font-serif text-xl font-semibold text-tinta">Profil Lembaga</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profil-nama-lembaga" className="block text-sm font-semibold text-tinta">Nama Lembaga</label>
              <input
                id="profil-nama-lembaga"
                type="text"
                required
                data-testid="content-profil-nama"
                value={profil.nama_lembaga}
                onChange={(e) => setProfil({ ...profil, nama_lembaga: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="profil-npsn" className="block text-sm font-semibold text-tinta">NPSN</label>
              <input
                id="profil-npsn"
                type="text"
                required
                value={profil.npsn}
                onChange={(e) => setProfil({ ...profil, npsn: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="profil-yayasan-penaung" className="block text-sm font-semibold text-tinta">Yayasan Penaung</label>
              <input
                id="profil-yayasan-penaung"
                type="text"
                required
                value={profil.yayasan}
                onChange={(e) => setProfil({ ...profil, yayasan: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="profil-izin-operasional" className="block text-sm font-semibold text-tinta">Izin Operasional</label>
              <input
                id="profil-izin-operasional"
                type="text"
                required
                data-testid="content-profil-izin"
                value={profil.izin_operasional}
                onChange={(e) => setProfil({ ...profil, izin_operasional: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="profil-status-lembaga" className="block text-sm font-semibold text-tinta">Status Lembaga</label>
              <input
                id="profil-status-lembaga"
                type="text"
                required
                value={profil.status_lembaga}
                onChange={(e) => setProfil({ ...profil, status_lembaga: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="profil-akreditasi" className="block text-sm font-semibold text-tinta">Akreditasi</label>
              <input
                id="profil-akreditasi"
                type="text"
                required
                value={profil.akreditasi}
                onChange={(e) => setProfil({ ...profil, akreditasi: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="profil-tahun-berdiri" className="block text-sm font-semibold text-tinta">Tahun Berdiri</label>
              <input
                id="profil-tahun-berdiri"
                type="text"
                required
                value={profil.tahun_berdiri}
                onChange={(e) => setProfil({ ...profil, tahun_berdiri: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="profil-ketua-pkbm" className="block text-sm font-semibold text-tinta">Ketua PKBM</label>
              <input
                id="profil-ketua-pkbm"
                type="text"
                required
                value={profil.ketua}
                onChange={(e) => setProfil({ ...profil, ketua: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="profil-foto-sekretariat-lembaga" className="block text-sm font-semibold text-tinta">Foto Sekretariat / Lembaga</label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="profil-foto-sekretariat-lembaga"
                  type="text"
                  value={profil.foto_profil ?? ''}
                  onChange={(e) => setProfil({ ...profil, foto_profil: e.target.value || null })}
                  className="h-12 min-w-0 flex-1 rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
                />
                <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[4px] border border-ungu px-3.5 text-xs font-semibold text-ungu hover:bg-ungu hover:text-kertas">
                  <Upload className="h-4 w-4" />
                  <span>{uploadingField === 'profil' ? 'Mengunggah...' : 'Unggah'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => uploadSiteImage(e, 'profil')}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            <div>
              <label htmlFor="profil-keterangan-foto-profil" className="block text-sm font-semibold text-tinta">Keterangan Foto Profil</label>
              <input
                id="profil-keterangan-foto-profil"
                type="text"
                value={profil.foto_profil_keterangan ?? ''}
                onChange={(e) =>
                  setProfil({ ...profil, foto_profil_keterangan: e.target.value })
                }
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profil-sejarah-singkat" className="block text-sm font-semibold text-tinta">Sejarah Singkat</label>
            <textarea
              id="profil-sejarah-singkat"
              rows={4}
              required
              data-testid="content-profil-sejarah"
              value={profil.sejarah}
              onChange={(e) => setProfil({ ...profil, sejarah: e.target.value })}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
          </div>

          <div>
            <label htmlFor="profil-visi-lembaga" className="block text-sm font-semibold text-tinta">Visi Lembaga</label>
            <textarea
              id="profil-visi-lembaga"
              rows={2}
              required
              data-testid="content-profil-visi"
              value={profil.visi}
              onChange={(e) => setProfil({ ...profil, visi: e.target.value })}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-tinta">Daftar Misi</h3>
              <button
                type="button"
                onClick={() => setProfil({ ...profil, misi: [...profil.misi, ''] })}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-[4px] border border-hijau px-3 text-xs font-semibold text-hijau hover:bg-hijau hover:text-kertas"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Misi</span>
              </button>
            </div>
            {profil.misi.map((misiItem, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  aria-label={`Misi ${idx + 1}`}
                  value={misiItem}
                  onChange={(e) => {
                    const next = [...profil.misi];
                    next[idx] = e.target.value;
                    setProfil({ ...profil, misi: next });
                  }}
                  className="h-11 flex-1 rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                />
                {profil.misi.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setProfil({
                        ...profil,
                        misi: profil.misi.filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Hapus butir misi"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-merah text-merah"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end border-t border-garis pt-4">
            <button
              type="submit"
              disabled={saving}
              data-testid="content-save-profil"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Profil Lembaga'}
            </button>
          </div>
        </form>
      )}

      {/* TAB PROGRAM */}
      {activeTab === 'program' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-garis bg-white p-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-tinta">
                Program Kesetaraan PKBM Bintang
              </h2>
              <p className="mt-1 text-xs text-tinta-redup">
                Ubah deskripsi, kurikulum, atau status aktif program (Paket A, Paket B, Paket C IPS).
              </p>
            </div>
            <button
              type="button"
              onClick={openNewProgram}
              data-testid="program-btn-create"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-hijau px-4 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Program</span>
            </button>
          </div>

          {progOpen && (
            <form
              onSubmit={handleSaveProgram}
              data-testid="program-editor-form"
              className="space-y-4 border border-garis border-t-2 border-t-hijau bg-white p-5 sm:p-6"
            >
              <h3 className="font-serif text-lg font-semibold text-tinta">
                {progEditingId ? `Ubah Program: ${progNama}` : 'Tambah Program Baru'}
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="konten-nama-program" className="block text-sm font-semibold text-tinta">Nama Program</label>
                  <input
                    id="konten-nama-program"
                    type="text"
                    required
                    data-testid="program-form-nama"
                    value={progNama}
                    onChange={(e) => {
                      const val = e.target.value;
                      setProgNama(val);
                      if (!progEditingId) setProgSlug(slugifyClient(val));
                    }}
                    className="mt-1 h-11 w-full rounded-[4px] border border-tinta bg-white px-3 text-sm text-tinta"
                  />
                </div>
                <div>
                  <label htmlFor="konten-slug" className="block text-sm font-semibold text-tinta">Slug</label>
                  <input
                    id="konten-slug"
                    type="text"
                    required
                    data-testid="program-form-slug"
                    value={progSlug}
                    onChange={(e) => setProgSlug(slugifyClient(e.target.value))}
                    className="mt-1 h-11 w-full rounded-[4px] border border-tinta bg-white px-3 font-mono text-sm text-tinta"
                  />
                </div>
                <div>
                  <label htmlFor="konten-jenjang-setara" className="block text-sm font-semibold text-tinta">Jenjang Setara</label>
                  <input
                    id="konten-jenjang-setara"
                    type="text"
                    required
                    value={progJenjang}
                    onChange={(e) => setProgJenjang(e.target.value)}
                    className="mt-1 h-11 w-full rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                  />
                </div>
                <div>
                  <label htmlFor="konten-kurikulum" className="block text-sm font-semibold text-tinta">Kurikulum</label>
                  <input
                    id="konten-kurikulum"
                    type="text"
                    required
                    value={progKurikulum}
                    onChange={(e) => setProgKurikulum(e.target.value)}
                    className="mt-1 h-11 w-full rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                  />
                </div>
                <div>
                  <label htmlFor="konten-akreditasi" className="block text-sm font-semibold text-tinta">Akreditasi</label>
                  <input
                    id="konten-akreditasi"
                    type="text"
                    required
                    value={progAkreditasi}
                    onChange={(e) => setProgAkreditasi(e.target.value)}
                    className="mt-1 h-11 w-full rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                  />
                </div>
                <div>
                  <label htmlFor="konten-urutan-tampil" className="block text-sm font-semibold text-tinta">Urutan Tampil</label>
                  <input
                    id="konten-urutan-tampil"
                    type="number"
                    min={1}
                    max={99}
                    required
                    value={progUrutan}
                    onChange={(e) => setProgUrutan(Number(e.target.value))}
                    className="mt-1 h-11 w-full rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="konten-deskripsi-program" className="block text-sm font-semibold text-tinta">Deskripsi Program</label>
                <textarea
                  id="konten-deskripsi-program"
                  rows={4}
                  required
                  data-testid="program-form-deskripsi"
                  value={progDeskripsi}
                  onChange={(e) => setProgDeskripsi(e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-tinta bg-white p-3 text-sm text-tinta"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-tinta">
                <input
                  type="checkbox"
                  checked={progAktif}
                  onChange={(e) => setProgAktif(e.target.checked)}
                  className="h-4 w-4 accent-hijau"
                />
                <span>Program aktif (tampil di halaman publik dan pilihan formulir pendaftaran)</span>
              </label>

              <div className="flex justify-end gap-3 border-t border-garis pt-4">
                <button
                  type="button"
                  onClick={() => setProgOpen(false)}
                  className="min-h-[40px] rounded-[4px] border border-garis px-4 py-2 text-sm font-semibold text-tinta"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  data-testid="program-form-submit"
                  className="min-h-[40px] rounded-[4px] bg-hijau px-5 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Program'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-garis bg-white">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-garis bg-kertas">
                  <th className="px-4 py-3 font-semibold text-tinta">Urutan</th>
                  <th className="px-4 py-3 font-semibold text-tinta">Program &amp; Jenjang</th>
                  <th className="px-4 py-3 font-semibold text-tinta">Akreditasi</th>
                  <th className="px-4 py-3 font-semibold text-tinta">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-tinta">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-garis">
                {programs.map((p) => (
                  <tr key={p.id} data-testid={`program-row-${p.slug}`}>
                    <td className="px-4 py-3.5 tabular-nums text-tinta-redup">{p.urutan}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-tinta">{p.nama}</p>
                      <p className="text-xs text-ungu">{p.jenjang}</p>
                    </td>
                    <td className="px-4 py-3.5 text-tinta">{p.akreditasi}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-semibold ${
                          p.aktif !== false ? 'text-hijau' : 'text-tinta-redup'
                        }`}
                      >
                        {p.aktif !== false ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        data-testid={`program-edit-${p.slug}`}
                        onClick={() => openEditProgram(p)}
                        className="min-h-[36px] rounded-[4px] border border-tinta px-3 py-1 text-xs font-semibold text-tinta hover:bg-kertas-gelap"
                      >
                        Ubah Program
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB INFO PENDAFTARAN */}
      {activeTab === 'info_pendaftaran' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSiteContent('info_pendaftaran', {
              ...info,
              syarat: info.syarat.map((s) => s.trim()).filter(Boolean),
              alur: info.alur.map((step, i) => ({ ...step, langkah: i + 1 })),
            });
          }}
          className="space-y-5 border border-garis border-t-2 border-t-hijau bg-white p-5 sm:p-7"
        >
          <h2 className="font-serif text-xl font-semibold text-tinta">Informasi Pendaftaran</h2>

          <div>
            <label htmlFor="konten-ringkasan-pendaftaran" className="block text-sm font-semibold text-tinta">Ringkasan Pendaftaran</label>
            <textarea
              id="konten-ringkasan-pendaftaran"
              rows={3}
              required
              data-testid="content-info-ringkasan"
              value={info.ringkasan}
              onChange={(e) => setInfo({ ...info, ringkasan: e.target.value })}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
          </div>

          <div>
            <label htmlFor="konten-jadwal-pendaftaran" className="block text-sm font-semibold text-tinta">Jadwal Pendaftaran</label>
            <textarea
              id="konten-jadwal-pendaftaran"
              rows={2}
              required
              data-testid="content-info-jadwal"
              value={info.jadwal_pendaftaran}
              onChange={(e) => setInfo({ ...info, jadwal_pendaftaran: e.target.value })}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-tinta">Syarat Pendaftaran</h3>
              <button
                type="button"
                onClick={() => setInfo({ ...info, syarat: [...info.syarat, ''] })}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-[4px] border border-hijau px-3 text-xs font-semibold text-hijau"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Syarat</span>
              </button>
            </div>
            {info.syarat.map((s, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  aria-label={`Syarat ${idx + 1}`}
                  value={s}
                  onChange={(e) => {
                    const next = [...info.syarat];
                    next[idx] = e.target.value;
                    setInfo({ ...info, syarat: next });
                  }}
                  className="h-11 flex-1 rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                />
                {info.syarat.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setInfo({ ...info, syarat: info.syarat.filter((_, i) => i !== idx) })
                    }
                    aria-label="Hapus syarat"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-merah text-merah"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t border-garis pt-4">
            <h3 className="block text-sm font-semibold text-tinta">
              Alur Pra-Pendaftaran Satu Pintu
            </h3>
            {info.alur.map((step: RegistrationStep, idx: number) => (
              <div key={idx} className="grid grid-cols-1 gap-3 border border-garis bg-kertas p-4 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <label htmlFor={`judul-langkah-${idx}`} className="block text-xs font-semibold text-tinta-redup">
                    Judul Langkah {idx + 1}
                  </label>
                  <input
                    id={`judul-langkah-${idx}`}
                    type="text"
                    required
                    value={step.judul}
                    onChange={(e) => {
                      const next = [...info.alur];
                      next[idx] = { ...step, judul: e.target.value };
                      setInfo({ ...info, alur: next });
                    }}
                    className="mt-1 h-11 w-full rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                  />
                </div>
                <div className="sm:col-span-8">
                  <label htmlFor={`deskripsi-langkah-${idx}`} className="block text-xs font-semibold text-tinta-redup">
                    Deskripsi Langkah {idx + 1}
                  </label>
                  <input
                    id={`deskripsi-langkah-${idx}`}
                    type="text"
                    required
                    value={step.deskripsi}
                    onChange={(e) => {
                      const next = [...info.alur];
                      next[idx] = { ...step, deskripsi: e.target.value };
                      setInfo({ ...info, alur: next });
                    }}
                    className="mt-1 h-11 w-full rounded-[4px] border border-garis bg-white px-3 text-sm text-tinta"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end border-t border-garis pt-4">
            <button
              type="submit"
              disabled={saving}
              data-testid="content-save-info"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Informasi Pendaftaran'}
            </button>
          </div>
        </form>
      )}

      {/* TAB KONTAK */}
      {activeTab === 'kontak' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSiteContent('kontak', kontak);
          }}
          className="space-y-5 border border-garis border-t-2 border-t-merah bg-white p-5 sm:p-7"
        >
          <h2 className="font-serif text-xl font-semibold text-tinta">Kontak &amp; Lokasi Resmi</h2>

          <div>
            <label htmlFor="konten-alamat-sekretariat" className="block text-sm font-semibold text-tinta">Alamat Sekretariat</label>
            <textarea
              id="konten-alamat-sekretariat"
              rows={2}
              required
              data-testid="content-kontak-alamat"
              value={kontak.alamat}
              onChange={(e) => setKontak({ ...kontak, alamat: e.target.value })}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="konten-email-pengurus" className="block text-sm font-semibold text-tinta">Email Pengurus</label>
              <input
                id="konten-email-pengurus"
                type="email"
                required
                value={kontak.email}
                onChange={(e) => setKontak({ ...kontak, email: e.target.value })}
                placeholder="nama@contoh.id"
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="konten-tampilan-nomor-whatsapp-pengurus-opsional" className="block text-sm font-semibold text-tinta">
                Tampilan Nomor WhatsApp Pengurus (Opsional)
              </label>
              <input
                id="konten-tampilan-nomor-whatsapp-pengurus-opsional"
                type="text"
                data-testid="content-kontak-wa-label"
                value={kontak.nomor_whatsapp}
                onChange={(e) => setKontak({ ...kontak, nomor_whatsapp: e.target.value })}
                placeholder="Kosongkan jika belum tersedia"
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="konten-nomor-tujuan-tautan-whatsapp-opsional" className="block text-sm font-semibold text-tinta">
                Nomor Tujuan Tautan WhatsApp (Opsional)
              </label>
              <input
                id="konten-nomor-tujuan-tautan-whatsapp-opsional"
                type="text"
                data-testid="content-kontak-wa-tautan"
                value={kontak.whatsapp_tautan}
                onChange={(e) => setKontak({ ...kontak, whatsapp_tautan: e.target.value })}
                placeholder="Kosongkan jika belum tersedia"
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 font-mono text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="konten-nama-akun-instagram" className="block text-sm font-semibold text-tinta">Nama Akun Instagram</label>
              <input
                id="konten-nama-akun-instagram"
                type="text"
                required
                value={kontak.instagram}
                onChange={(e) => setKontak({ ...kontak, instagram: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="konten-url-instagram-opsional" className="block text-sm font-semibold text-tinta">
                URL Instagram (Opsional)
              </label>
              <input
                id="konten-url-instagram-opsional"
                type="text"
                value={kontak.instagram_url}
                onChange={(e) => setKontak({ ...kontak, instagram_url: e.target.value })}
                placeholder="https://instagram.com/..."
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="konten-nama-akun-tiktok" className="block text-sm font-semibold text-tinta">Nama Akun TikTok</label>
              <input
                id="konten-nama-akun-tiktok"
                type="text"
                required
                value={kontak.tiktok}
                onChange={(e) => setKontak({ ...kontak, tiktok: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="konten-url-tiktok-opsional" className="block text-sm font-semibold text-tinta">URL TikTok (Opsional)</label>
              <input
                id="konten-url-tiktok-opsional"
                type="text"
                value={kontak.tiktok_url}
                onChange={(e) => setKontak({ ...kontak, tiktok_url: e.target.value })}
                placeholder="https://www.tiktok.com/@..."
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="konten-jam-layanan-sekretariat" className="block text-sm font-semibold text-tinta">Jam Layanan Sekretariat</label>
              <input
                id="konten-jam-layanan-sekretariat"
                type="text"
                required
                value={kontak.jam_layanan}
                onChange={(e) => setKontak({ ...kontak, jam_layanan: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
            <div>
              <label htmlFor="konten-label-peta-lokasi" className="block text-sm font-semibold text-tinta">Label Peta Lokasi</label>
              <input
                id="konten-label-peta-lokasi"
                type="text"
                required
                value={kontak.peta_label}
                onChange={(e) => setKontak({ ...kontak, peta_label: e.target.value })}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
          </div>

          <div>
            <label htmlFor="konten-url-google-maps-opsional" className="block text-sm font-semibold text-tinta">
              URL Google Maps (Opsional)
            </label>
            <input
              id="konten-url-google-maps-opsional"
              type="text"
              value={kontak.peta_url}
              onChange={(e) => setKontak({ ...kontak, peta_url: e.target.value })}
              placeholder="https://maps.google.com/..."
              className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
            />
          </div>

          <div className="flex justify-end border-t border-garis pt-4">
            <button
              type="submit"
              disabled={saving}
              data-testid="content-save-kontak"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Informasi Kontak'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
