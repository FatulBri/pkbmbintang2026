'use client';

import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Trash2, Upload } from 'lucide-react';
import type { NewsItem } from '@/lib/types';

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

interface NewsManagerProps {
  initialItems: NewsItem[];
}

export function NewsManager({ initialItems }: NewsManagerProps) {
  const [items, setItems] = useState<NewsItem[]>(initialItems);
  const [statusFilter, setStatusFilter] = useState<'semua' | 'terbit' | 'draf'>('semua');
  const [searchQuery, setSearchQuery] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [judul, setJudul] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [ringkasan, setRingkasan] = useState('');
  const [isi, setIsi] = useState('');
  const [gambar, setGambar] = useState('');
  const [gambarKeterangan, setGambarKeterangan] = useState('');
  const [status, setStatus] = useState<'draf' | 'terbit'>('draf');

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'semua' && item.status !== statusFilter) return false;
      if (q && !`${item.judul} ${item.ringkasan}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, statusFilter, searchQuery]);

  function openCreateForm() {
    setEditingId(null);
    setJudul('');
    setSlug('');
    setSlugTouched(false);
    setRingkasan('');
    setIsi('');
    setGambar('');
    setGambarKeterangan('');
    setStatus('draf');
    setFieldErrors({});
    setFeedback(null);
    setEditorOpen(true);
  }

  function openEditForm(item: NewsItem) {
    setEditingId(item.id);
    setJudul(item.judul);
    setSlug(item.slug);
    setSlugTouched(true);
    setRingkasan(item.ringkasan);
    setIsi(item.isi);
    setGambar(item.gambar ?? '');
    setGambarKeterangan(item.gambar_keterangan ?? '');
    setStatus(item.status);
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
        setFeedback({ type: 'err', text: body.message || 'Gagal mengunggah gambar.' });
        return;
      }
      setGambar(body.url);
      setFeedback({ type: 'ok', text: 'Gambar sampul berhasil diunggah.' });
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan saat mengunggah gambar.' });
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
      ringkasan: ringkasan.trim(),
      isi: isi.trim(),
      gambar: gambar.trim() || null,
      gambar_keterangan: gambarKeterangan.trim() || null,
      status,
    };

    try {
      const url = editingId ? `/api/admin/news/${editingId}` : '/api/admin/news';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as {
        ok?: boolean;
        item?: NewsItem;
        message?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !body.ok || !body.item) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setFeedback({ type: 'err', text: body.message || 'Gagal menyimpan berita.' });
        return;
      }

      if (editingId) {
        setItems((prev) => prev.map((it) => (it.id === editingId ? body.item! : it)));
        setFeedback({ type: 'ok', text: 'Perubahan berita berhasil disimpan.' });
      } else {
        setItems((prev) => [body.item!, ...prev]);
        setFeedback({ type: 'ok', text: 'Berita baru berhasil dibuat.' });
      }
      setEditorOpen(false);
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi kesalahan jaringan saat menyimpan berita.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickToggleStatus(item: NewsItem) {
    const nextStatus = item.status === 'terbit' ? 'draf' : 'terbit';
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/news/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul: item.judul,
          slug: item.slug,
          ringkasan: item.ringkasan,
          isi: item.isi,
          gambar: item.gambar,
          gambar_keterangan: item.gambar_keterangan,
          status: nextStatus,
        }),
      });
      const body = (await res.json()) as { ok?: boolean; item?: NewsItem; message?: string };
      if (!res.ok || !body.ok || !body.item) {
        setFeedback({ type: 'err', text: body.message || 'Gagal mengubah status berita.' });
        return;
      }
      setItems((prev) => prev.map((it) => (it.id === item.id ? body.item! : it)));
      setFeedback({
        type: 'ok',
        text:
          nextStatus === 'terbit'
            ? `Berita "${item.judul}" telah diterbitkan ke publik.`
            : `Berita "${item.judul}" dikembalikan ke status draf.`,
      });
    } catch {
      setFeedback({ type: 'err', text: 'Gagal menghubungi server.' });
    }
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/news/${id}`, { method: 'DELETE' });
      const body = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !body.ok) {
        setFeedback({ type: 'err', text: body.message || 'Gagal menghapus berita.' });
        return;
      }
      setItems((prev) => prev.filter((it) => it.id !== id));
      setConfirmDeleteId(null);
      setFeedback({ type: 'ok', text: 'Berita berhasil dihapus.' });
    } catch {
      setFeedback({ type: 'err', text: 'Gagal menghubungi server.' });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-garis pb-5">
        <div>
          <p className="text-xs font-semibold text-ungu">Publikasi Lembaga</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta sm:text-3xl">
            Kelola Berita
          </h1>
          <p className="mt-1 text-sm text-tinta-redup">
            Berita berstatus Draf hanya tersimpan di panel admin; berita Terbit langsung tampil di
            halaman publik.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          data-testid="news-btn-create"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas hover:bg-hijau-gelap"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Berita</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          data-testid="news-feedback"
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
          data-testid="news-editor-form"
          className="space-y-5 border border-garis border-t-2 border-t-hijau bg-white p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-garis pb-3">
            <h2 className="font-serif text-xl font-semibold text-tinta">
              {editingId ? 'Ubah Berita' : 'Tambah Berita Baru'}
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
              <label htmlFor="news-judul" className="block text-sm font-semibold text-tinta">
                Judul Berita
              </label>
              <input
                id="news-judul"
                type="text"
                required
                data-testid="news-form-judul"
                value={judul}
                onChange={(e) => {
                  const val = e.target.value;
                  setJudul(val);
                  if (!slugTouched) {
                    setSlug(slugifyClient(val));
                  }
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
              <label htmlFor="news-slug" className="block text-sm font-semibold text-tinta">
                Slug URL
              </label>
              <input
                id="news-slug"
                type="text"
                required
                data-testid="news-form-slug"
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
          </div>

          <div>
            <label htmlFor="news-ringkasan" className="block text-sm font-semibold text-tinta">
              Ringkasan Singkat
            </label>
            <textarea
              id="news-ringkasan"
              rows={2}
              required
              data-testid="news-form-ringkasan"
              value={ringkasan}
              onChange={(e) => setRingkasan(e.target.value)}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
            {fieldErrors.ringkasan && (
              <p data-testid="error-ringkasan" className="mt-1.5 text-xs font-medium text-merah">
                {fieldErrors.ringkasan}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="news-isi" className="block text-sm font-semibold text-tinta">
              Isi Berita Lengkap
            </label>
            <textarea
              id="news-isi"
              rows={6}
              required
              data-testid="news-form-isi"
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              className="mt-1.5 w-full rounded-[4px] border border-tinta bg-white p-3.5 text-sm text-tinta"
            />
            {fieldErrors.isi && (
              <p data-testid="error-isi" className="mt-1.5 text-xs font-medium text-merah">
                {fieldErrors.isi}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="news-gambar" className="block text-sm font-semibold text-tinta">
                Tautan / Unggahan Gambar Sampul (Opsional)
              </label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <input
                  id="news-gambar"
                  type="text"
                  data-testid="news-form-gambar"
                  value={gambar}
                  onChange={(e) => setGambar(e.target.value)}
                  placeholder="https://... atau unggah berkas"
                  className="h-12 min-w-0 flex-1 rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
                />
                <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-[4px] border border-ungu px-3.5 text-xs font-semibold text-ungu hover:bg-ungu hover:text-kertas">
                  <Upload className="h-4 w-4" />
                  <span>{uploading ? 'Mengunggah...' : 'Unggah'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    data-testid="news-form-upload"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              {fieldErrors.gambar && (
                <p data-testid="error-gambar" className="mt-1.5 text-xs font-medium text-merah">
                  {fieldErrors.gambar}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="news-keterangan" className="block text-sm font-semibold text-tinta">
                Keterangan Gambar (Opsional)
              </label>
              <input
                id="news-keterangan"
                type="text"
                data-testid="news-form-keterangan"
                value={gambarKeterangan}
                onChange={(e) => setGambarKeterangan(e.target.value)}
                placeholder="Foto: suasana pembelajaran di PKBM Bintang"
                className="mt-1.5 h-12 w-full rounded-[4px] border border-garis bg-white px-3.5 text-sm text-tinta"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-garis pt-4">
            <div className="w-full sm:w-56">
              <label htmlFor="news-status" className="block text-sm font-semibold text-tinta">
                Status Publikasi
              </label>
              <select
                id="news-status"
                data-testid="news-form-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draf' | 'terbit')}
                className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3 text-sm font-medium text-tinta"
              >
                <option value="draf">Draf (Belum Tampil di Publik)</option>
                <option value="terbit">Terbit (Tampil di Publik)</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-3">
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
                data-testid="news-form-submit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Berita'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filter & Cari */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-garis bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['semua', 'terbit', 'draf'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              data-testid={`news-filter-${tab}`}
              onClick={() => setStatusFilter(tab)}
              className={`min-h-[40px] rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                statusFilter === tab
                  ? 'border-hijau bg-hijau text-kertas'
                  : 'border-garis bg-kertas text-tinta hover:border-hijau'
              }`}
            >
              {tab === 'semua' ? 'Semua' : tab === 'terbit' ? 'Terbit' : 'Draf'}
            </button>
          ))}
        </div>

        <input
          type="search"
          data-testid="news-search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari judul berita..."
          aria-label="Cari judul berita"
          className="h-11 w-full rounded-[4px] border border-garis bg-kertas px-3.5 text-sm text-tinta sm:w-72"
        />
      </div>

      {/* Daftar Berita */}
      <div className="overflow-x-auto border border-garis bg-white">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-tinta-redup">
            Belum ada berita yang cocok dengan filter ini.
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-garis bg-kertas">
                <th className="px-4 py-3 font-semibold text-tinta">Judul &amp; Slug</th>
                <th className="px-4 py-3 font-semibold text-tinta">Status</th>
                <th className="px-4 py-3 font-semibold text-tinta">Penulis</th>
                <th className="px-4 py-3 text-right font-semibold text-tinta">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {filteredItems.map((item) => (
                <tr key={item.id} data-testid={`news-row-${item.slug}`} className="hover:bg-kertas/50">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-tinta">{item.judul}</p>
                    <p className="mt-0.5 font-mono text-xs text-tinta-redup">/berita/{item.slug}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`font-semibold ${
                        item.status === 'terbit' ? 'text-hijau' : 'text-ungu'
                      }`}
                    >
                      {item.status === 'terbit' ? 'Terbit' : 'Draf'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-tinta-redup">{item.penulis_nama}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        data-testid={`news-toggle-${item.slug}`}
                        onClick={() => handleQuickToggleStatus(item)}
                        className="min-h-[36px] rounded-[4px] border border-ungu px-3 py-1 text-xs font-semibold text-ungu hover:bg-ungu hover:text-kertas"
                      >
                        {item.status === 'terbit' ? 'Jadikan Draf' : 'Terbitkan'}
                      </button>
                      <button
                        type="button"
                        data-testid={`news-edit-${item.slug}`}
                        onClick={() => openEditForm(item)}
                        className="min-h-[36px] rounded-[4px] border border-tinta px-3 py-1 text-xs font-semibold text-tinta hover:bg-kertas-gelap"
                      >
                        Ubah
                      </button>
                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-testid={`news-confirm-delete-${item.slug}`}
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
                          data-testid={`news-delete-${item.slug}`}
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
