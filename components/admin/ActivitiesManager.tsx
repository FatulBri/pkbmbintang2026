'use client';

import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2, Upload } from 'lucide-react';
import type { ActivityItem } from '@/lib/types';

function slugifyClient(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

interface ActivitiesManagerProps {
  initialItems: ActivityItem[];
}

export function ActivitiesManager({ initialItems }: ActivitiesManagerProps) {
  const [items, setItems] = useState<ActivityItem[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [judul, setJudul] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [lokasi, setLokasi] = useState('PKBM Bintang, Kecamatan Tigaraksa');
  const [deskripsi, setDeskripsi] = useState('');
  const [foto, setFoto] = useState('');
  const [fotoKeterangan, setFotoKeterangan] = useState('');

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (!q) return true;
      return `${item.judul} ${item.lokasi} ${item.deskripsi}`.toLowerCase().includes(q);
    });
  }, [items, searchQuery]);

  function openCreateForm() {
    setEditingId(null);
    setJudul('');
    setSlug('');
    setSlugTouched(false);
    setTanggal(new Date().toISOString().slice(0, 10));
    setLokasi('PKBM Bintang, Kecamatan Tigaraksa');
    setDeskripsi('');
    setFoto('');
    setFotoKeterangan('');
    setFieldErrors({});
    setFeedback(null);
    setEditorOpen(true);
  }

  function openEditForm(item: ActivityItem) {
    setEditingId(item.id);
    setJudul(item.judul);
    setSlug(item.slug);
    setSlugTouched(true);
    setTanggal(item.tanggal);
    setLokasi(item.lokasi);
    setDeskripsi(item.deskripsi);
    setFoto(item.foto ?? '');
    setFotoKeterangan(item.foto_keterangan ?? '');
    setFieldErrors({});
    setFeedback(null);
    setEditorOpen(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const body = (await res.json()) as { ok?: boolean; url?: string; message?: string };
      if (!res.ok || !body.ok || !body.url) {
        setFeedback({ type: 'err', text: body.message || 'Gagal mengunggah foto kegiatan.' });
        return;
      }
      setFoto(body.url);
      setFeedback({ type: 'ok', text: 'Foto kegiatan berhasil diunggah.' });
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan saat mengunggah foto.' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFeedback(null);
    setSaving(true);

    const payload = {
      judul: judul.trim(),
      slug: (slug.trim() || slugifyClient(judul)).trim(),
      tanggal,
      lokasi: lokasi.trim(),
      deskripsi: deskripsi.trim(),
      foto: foto.trim() || null,
      foto_keterangan: fotoKeterangan.trim() || null,
    };

    try {
      const url = editingId ? `/api/admin/activities/${editingId}` : '/api/admin/activities';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as {
        ok?: boolean;
        item?: ActivityItem;
        message?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !body.ok || !body.item) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setFeedback({ type: 'err', text: body.message || 'Gagal menyimpan kegiatan.' });
        return;
      }

      if (editingId) {
        setItems((prev) => prev.map((it) => (it.id === editingId ? body.item! : it)));
        setFeedback({ type: 'ok', text: 'Perubahan kegiatan berhasil disimpan.' });
      } else {
        setItems((prev) => [body.item!, ...prev]);
        setFeedback({ type: 'ok', text: 'Agenda kegiatan baru berhasil ditambahkan.' });
      }
      setEditorOpen(false);
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi kesalahan jaringan saat menyimpan kegiatan.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/activities/${id}`, { method: 'DELETE' });
      const body = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !body.ok) {
        setFeedback({ type: 'err', text: body.message || 'Gagal menghapus kegiatan.' });
        return;
      }
      setItems((prev) => prev.filter((it) => it.id !== id));
      setConfirmDeleteId(null);
      setFeedback({ type: 'ok', text: 'Kegiatan berhasil dihapus.' });
    } catch {
      setFeedback({ type: 'err', text: 'Gagal menghubungi server.' });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-garis pb-5">
        <div>
          <p className="text-xs font-semibold text-ungu">Agenda Lembaga</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta sm:text-3xl">
            Kelola Kegiatan
          </h1>
          <p className="mt-1 text-sm text-tinta-redup">
            Tambah, ubah, atau hapus agenda kegiatan PKBM Bintang yang tampil di halaman publik.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          data-testid="activity-btn-create"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas hover:bg-hijau-gelap"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Kegiatan</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          data-testid="activity-feedback"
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

      {editorOpen && (
        <form
          onSubmit={handleSubmit}
          data-testid="activity-editor-form"
          className="space-y-5 border border-garis border-t-2 border-t-ungu bg-white p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-garis pb-3">
            <h2 className="font-serif text-xl font-semibold text-tinta">
              {editingId ? 'Ubah Kegiatan' : 'Tambah Kegiatan Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="text-sm font-medium text-tinta-redup underline underline-offset-4 hover:text-tinta"
            >
              Tutup Editor
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="act-judul" className="block text-sm font-semibold text-tinta">
                Judul Kegiatan
              </label>
              <input
                id="act-judul"
                type="text"
                required
                data-testid="activity-form-judul"
                value={judul}
                onChange={(e) => {
                  const val = e.target.value;
                  setJudul(val);
                  if (!slugTouched) setSlug(slugifyClient(val));
                }}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-base text-tinta"
              />
              {fieldErrors.judul && (
                <p data-testid="error-judul" className="mt-1.5 text-xs font-medium text-merah">
                  {fieldErrors.judul}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="act-slug" className="block text-sm font-semibold text-tinta">
                Slug URL
              </label>
              <input
                id="act-slug"
                type="text"
                required
                data-testid="activity-form-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugifyClient(e.target.value));
                }}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 font-mono text-sm text-tinta"
              />
              {fieldErrors.slug && (
                <p data-testid="error-slug" className="mt-1.5 text-xs font-medium text-merah">
                  {fieldErrors.slug}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="act-tanggal" className="block text-sm font-semibold text-tinta">
                Tanggal Kegiatan
              </label>
              <input
                id="act-tanggal"
                type="date"
                required
                data-testid="activity-form-tanggal"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-base text-tinta"
              />
              {fieldErrors.tanggal && (
                <p data-testid="error-tanggal" className="mt-1.5 text-xs font-medium text-merah">
                  {fieldErrors.tanggal}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="act-lokasi" className="block text-sm font-semibold text-tinta">
                Lokasi Kegiatan
              </label>
              <input
                id="act-lokasi"
                type="text"
                required
                data-testid="activity-form-lokasi"
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-base text-tinta"
              />
              {fieldErrors.lokasi && (
                <p data-testid="error-lokasi" className="mt-1.5 text-xs font-medium text-merah">
                  {fieldErrors.lokasi}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="act-deskripsi" className="block text-sm font-semibold text-tinta">
              Deskripsi Kegiatan
            </label>
            <textarea
              id="act-deskripsi"
              rows={5}
              required
              data-testid="activity-form-deskripsi"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
            {fieldErrors.deskripsi && (
              <p data-testid="error-deskripsi" className="mt-1.5 text-xs font-medium text-merah">
                {fieldErrors.deskripsi}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="act-foto" className="block text-sm font-semibold text-tinta">
                Tautan / Unggahan Foto Kegiatan (Opsional)
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <input
                  id="act-foto"
                  type="text"
                  data-testid="activity-form-foto"
                  value={foto}
                  onChange={(e) => setFoto(e.target.value)}
                  placeholder="https://... atau unggah berkas"
                  className="h-12 min-w-0 flex-1 rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
                />
                <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[4px] border border-ungu px-3.5 text-xs font-semibold text-ungu hover:bg-ungu hover:text-kertas">
                  <Upload className="h-4 w-4" />
                  <span>{uploading ? 'Mengunggah...' : 'Unggah'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    data-testid="activity-form-upload"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              {fieldErrors.foto && (
                <p data-testid="error-foto" className="mt-1.5 text-xs font-medium text-merah">
                  {fieldErrors.foto}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="act-keterangan" className="block text-sm font-semibold text-tinta">
                Keterangan Foto (Opsional)
              </label>
              <input
                id="act-keterangan"
                type="text"
                data-testid="activity-form-keterangan"
                value={fotoKeterangan}
                onChange={(e) => setFotoKeterangan(e.target.value)}
                placeholder="Foto: kegiatan belajar Paket C IPS bersama tutor"
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-garis pt-4">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-garis px-5 py-2 text-sm font-semibold text-tinta hover:bg-kertas-gelap"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              data-testid="activity-form-submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Kegiatan'}
            </button>
          </div>
        </form>
      )}

      {/* Pencarian */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-garis bg-white p-4">
        <p className="text-sm font-medium text-tinta-redup">
          Total <span className="tabular-nums font-semibold text-tinta">{filteredItems.length}</span>{' '}
          kegiatan tercatat
        </p>
        <input
          type="search"
          data-testid="activity-search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari kegiatan atau lokasi..."
          aria-label="Cari kegiatan"
          className="h-11 w-full rounded-[4px] border border-garis bg-kertas px-3.5 text-sm text-tinta sm:w-72"
        />
      </div>

      {/* Daftar Kegiatan */}
      <div className="overflow-x-auto border border-garis bg-white">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-tinta-redup">
            Belum ada kegiatan yang sesuai dengan pencarian.
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-garis bg-kertas">
                <th className="px-4 py-3 font-semibold text-tinta">Judul &amp; Lokasi</th>
                <th className="px-4 py-3 font-semibold text-tinta">Tanggal</th>
                <th className="px-4 py-3 text-right font-semibold text-tinta">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {filteredItems.map((item) => (
                <tr
                  key={item.id}
                  data-testid={`activity-row-${item.slug}`}
                  className="hover:bg-kertas/50"
                >
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-tinta">{item.judul}</p>
                    <p className="mt-0.5 text-xs text-tinta-redup">{item.lokasi}</p>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums text-tinta">{item.tanggal}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        data-testid={`activity-edit-${item.slug}`}
                        onClick={() => openEditForm(item)}
                        className="min-h-[36px] rounded-[4px] border border-tinta px-3 py-1 text-xs font-semibold text-tinta hover:bg-kertas-gelap"
                      >
                        Ubah
                      </button>
                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-testid={`activity-confirm-delete-${item.slug}`}
                            onClick={() => handleDelete(item.id)}
                            className="min-h-[36px] rounded-[4px] bg-merah px-3 py-1 text-xs font-semibold text-kertas"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] rounded-[4px] border border-garis px-2.5 py-1 text-xs text-tinta"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-testid={`activity-delete-${item.slug}`}
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Hapus ${item.judul}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[4px] border border-merah text-merah hover:bg-merah hover:text-kertas"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
