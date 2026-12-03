'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type {
  KnowledgeCategory,
  KnowledgeEntry,
  KnowledgeStatus,
} from '@/lib/types';

const CATEGORY_OPTIONS: Array<{ value: KnowledgeCategory; label: string }> = [
  { value: 'faq', label: 'FAQ' },
  { value: 'jadwal', label: 'Jadwal' },
  { value: 'syarat_pendaftaran', label: 'Syarat Pendaftaran' },
  { value: 'kontak', label: 'Kontak' },
];

const CATEGORY_LABELS: Record<KnowledgeCategory, string> = {
  faq: 'FAQ',
  jadwal: 'Jadwal',
  syarat_pendaftaran: 'Syarat Pendaftaran',
  kontak: 'Kontak',
};

interface KnowledgeManagerProps {
  initialItems: KnowledgeEntry[];
}

export function KnowledgeManager({ initialItems }: KnowledgeManagerProps) {
  const [items, setItems] = useState<KnowledgeEntry[]>(initialItems);
  const [categoryFilter, setCategoryFilter] = useState<'semua' | KnowledgeCategory>('semua');
  const [statusFilter, setStatusFilter] = useState<'semua' | KnowledgeStatus>('semua');
  const [searchQuery, setSearchQuery] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kategori, setKategori] = useState<KnowledgeCategory>('faq');
  const [topik, setTopik] = useState('');
  const [isi, setIsi] = useState('');
  const [status, setStatus] = useState<KnowledgeStatus>('draf');

  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'semua' && item.kategori !== categoryFilter) return false;
      if (statusFilter !== 'semua' && item.status !== statusFilter) return false;
      if (q && !`${item.topik} ${item.isi}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, categoryFilter, statusFilter, searchQuery]);

  const approvedCount = useMemo(
    () => items.filter((item) => item.status === 'disetujui').length,
    [items]
  );

  function openCreateForm() {
    setEditingId(null);
    setKategori('faq');
    setTopik('');
    setIsi('');
    setStatus('draf');
    setFieldErrors({});
    setFeedback(null);
    setEditorOpen(true);
  }

  function openEditForm(item: KnowledgeEntry) {
    setEditingId(item.id);
    setKategori(item.kategori);
    setTopik(item.topik);
    setIsi(item.isi);
    setStatus(item.status);
    setFieldErrors({});
    setFeedback(null);
    setEditorOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFeedback(null);
    setSaving(true);

    const payload = {
      kategori,
      topik: topik.trim(),
      isi: isi.trim(),
      status,
    };

    try {
      const url = editingId ? `/api/admin/knowledge/${editingId}` : '/api/admin/knowledge';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await res.json()) as {
        ok?: boolean;
        item?: KnowledgeEntry;
        message?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !body.ok || !body.item) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setFeedback({ type: 'err', text: body.message || 'Gagal menyimpan entri pengetahuan.' });
        return;
      }

      if (editingId) {
        setItems((prev) => prev.map((it) => (it.id === editingId ? body.item! : it)));
        setFeedback({ type: 'ok', text: 'Entri pengetahuan berhasil diperbarui.' });
      } else {
        setItems((prev) => [body.item!, ...prev]);
        setFeedback({ type: 'ok', text: 'Entri pengetahuan baru berhasil ditambahkan.' });
      }
      setEditorOpen(false);
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi kesalahan jaringan saat menyimpan entri.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickToggleStatus(item: KnowledgeEntry) {
    setTogglingId(item.id);
    setFeedback(null);
    const nextStatus: KnowledgeStatus = item.status === 'disetujui' ? 'draf' : 'disetujui';

    try {
      const res = await fetch(`/api/admin/knowledge/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kategori: item.kategori,
          topik: item.topik,
          isi: item.isi,
          status: nextStatus,
        }),
      });
      const body = (await res.json()) as {
        ok?: boolean;
        item?: KnowledgeEntry;
        message?: string;
      };

      if (!res.ok || !body.ok || !body.item) {
        setFeedback({ type: 'err', text: body.message || 'Gagal mengubah status entri.' });
        return;
      }

      setItems((prev) => prev.map((it) => (it.id === item.id ? body.item! : it)));
      setFeedback({
        type: 'ok',
        text:
          nextStatus === 'disetujui'
            ? 'Entri disetujui dan langsung dipakai oleh chatbot.'
            : 'Entri dikembalikan ke draf dan tidak dipakai chatbot.',
      });
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan saat mengubah status entri.' });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/knowledge/${id}`, { method: 'DELETE' });
      const body = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !body.ok) {
        setFeedback({ type: 'err', text: body.message || 'Gagal menghapus entri pengetahuan.' });
        return;
      }
      setItems((prev) => prev.filter((it) => it.id !== id));
      setConfirmDeleteId(null);
      setFeedback({ type: 'ok', text: 'Entri pengetahuan berhasil dihapus.' });
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan jaringan saat menghapus entri.' });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSyncFromSiteContent() {
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/knowledge/sync', { method: 'POST' });
      const body = (await res.json()) as {
        ok?: boolean;
        items?: KnowledgeEntry[];
        message?: string;
      };
      if (!res.ok || !body.ok || !body.items) {
        setFeedback({
          type: 'err',
          text: body.message || 'Gagal menyinkronkan data pendaftaran dan kontak.',
        });
        return;
      }
      setItems(body.items);
      setFeedback({
        type: 'ok',
        text:
          body.message ||
          'Entri jadwal, syarat pendaftaran, dan kontak berhasil disinkronkan dari konten resmi situs.',
      });
    } catch {
      setFeedback({
        type: 'err',
        text: 'Terjadi kesalahan jaringan saat menyinkronkan konten resmi.',
      });
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-garis pb-5">
        <div>
          <p className="text-xs font-semibold text-ungu">Pengelolaan Asisten Informasi</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta sm:text-3xl">
            Basis Pengetahuan Chatbot
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-tinta-redup">
            Hanya entri berstatus <strong className="text-tinta">Disetujui</strong> yang dipakai
            chatbot untuk menjawab pengunjung. Kategori biaya tidak tersedia karena pertanyaan biaya
            selalu diarahkan ke pengurus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="kb-sync-btn"
            disabled={syncing}
            onClick={handleSyncFromSiteContent}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[4px] border border-ungu bg-white px-4 py-2 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 shrink-0 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Menyinkronkan...' : 'Sinkronkan Info Pendaftaran & Kontak'}</span>
          </button>

          <button
            type="button"
            data-testid="kb-btn-create"
            onClick={openCreateForm}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[4px] bg-hijau px-4 py-2 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Tambah Entri</span>
          </button>
        </div>
      </div>

      {/* Ringkasan & Umpan Balik */}
      <div className="grid grid-cols-1 border border-garis bg-white sm:grid-cols-3 sm:divide-x sm:divide-garis">
        <div className="border-t-2 border-t-hijau p-4">
          <p className="font-serif text-3xl font-semibold tabular-nums text-tinta">
            {approvedCount}
          </p>
          <p className="mt-0.5 text-xs font-medium text-tinta-redup">
            Entri Disetujui (Aktif di Chatbot)
          </p>
        </div>
        <div className="border-t-2 border-t-ungu p-4">
          <p className="font-serif text-3xl font-semibold tabular-nums text-tinta">
            {items.length - approvedCount}
          </p>
          <p className="mt-0.5 text-xs font-medium text-tinta-redup">
            Entri Draf (Belum Dipakai Chatbot)
          </p>
        </div>
        <div className="border-t-2 border-t-emas p-4">
          <p className="font-serif text-3xl font-semibold tabular-nums text-tinta">
            {items.length}
          </p>
          <p className="mt-0.5 text-xs font-medium text-tinta-redup">Total Entri Pengetahuan</p>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          data-testid="kb-feedback"
          className={`flex items-start gap-2.5 rounded-[4px] border p-3.5 text-sm ${
            feedback.type === 'ok'
              ? 'border-hijau bg-kertas-gelap text-tinta'
              : 'border-merah bg-white text-merah'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-hijau" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-merah" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Formulir Tambah/Edit */}
      {editorOpen && (
        <form
          onSubmit={handleSubmit}
          data-testid="kb-form"
          className="space-y-4 border border-garis border-t-2 border-t-hijau bg-white p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-garis pb-3">
            <h2 className="font-serif text-lg font-semibold text-tinta">
              {editingId ? 'Ubah Entri Pengetahuan' : 'Tambah Entri Pengetahuan Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="text-xs font-semibold text-tinta-redup underline underline-offset-4 hover:text-merah"
            >
              Batal
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kb-kategori" className="block text-xs font-semibold text-tinta">
                Kategori (Tanpa Kategori Biaya)
              </label>
              <select
                id="kb-kategori"
                data-testid="kb-input-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as KnowledgeCategory)}
                className="mt-1.5 block min-h-[44px] w-full rounded-[4px] border border-garis bg-kertas px-3 py-2 text-sm text-tinta focus:border-hijau focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {fieldErrors.kategori && (
                <p className="mt-1 text-xs text-merah">{fieldErrors.kategori}</p>
              )}
            </div>

            <div>
              <label htmlFor="kb-status" className="block text-xs font-semibold text-tinta">
                Status Persetujuan
              </label>
              <select
                id="kb-status"
                data-testid="kb-input-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as KnowledgeStatus)}
                className="mt-1.5 block min-h-[44px] w-full rounded-[4px] border border-garis bg-kertas px-3 py-2 text-sm text-tinta focus:border-hijau focus:outline-none"
              >
                <option value="draf">Draf (Belum dipakai chatbot)</option>
                <option value="disetujui">Disetujui (Dipakai chatbot)</option>
              </select>
              {fieldErrors.status && (
                <p className="mt-1 text-xs text-merah">{fieldErrors.status}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="kb-topik" className="block text-xs font-semibold text-tinta">
              Topik atau Pertanyaan
            </label>
            <input
              id="kb-topik"
              type="text"
              data-testid="kb-input-topik"
              value={topik}
              onChange={(e) => setTopik(e.target.value)}
              placeholder="Contoh: Jadwal verifikasi berkas pendaftaran"
              className="mt-1.5 block min-h-[44px] w-full rounded-[4px] border border-garis bg-kertas px-3 py-2 text-sm text-tinta focus:border-hijau focus:outline-none"
            />
            {fieldErrors.topik && <p className="mt-1 text-xs text-merah">{fieldErrors.topik}</p>}
          </div>

          <div>
            <label htmlFor="kb-isi" className="block text-xs font-semibold text-tinta">
              Isi Jawaban Resmi
            </label>
            <textarea
              id="kb-isi"
              data-testid="kb-input-isi"
              rows={4}
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              placeholder="Tulis informasi resmi lembaga yang jelas dan ringkas dalam Bahasa Indonesia..."
              className="mt-1.5 block w-full rounded-[4px] border border-garis bg-kertas px-3 py-2 text-sm text-tinta focus:border-hijau focus:outline-none"
            />
            {fieldErrors.isi && <p className="mt-1 text-xs text-merah">{fieldErrors.isi}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              data-testid="kb-submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-5 py-2 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Entri'}
            </button>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-garis px-4 py-2 text-sm font-semibold text-tinta hover:bg-kertas-gelap"
            >
              Tutup
            </button>
          </div>
        </form>
      )}

      {/* Filter & Pencarian */}
      <div className="grid grid-cols-1 gap-3 border border-garis bg-white p-4 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <label htmlFor="kb-search" className="sr-only">
            Cari topik atau isi basis pengetahuan
          </label>
          <input
            id="kb-search"
            type="search"
            data-testid="kb-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari topik atau kata kunci jawaban..."
            className="block min-h-[44px] w-full rounded-[4px] border border-garis bg-kertas px-3 py-2 text-sm text-tinta focus:border-hijau focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="kb-filter-kategori" className="sr-only">
            Saring kategori
          </label>
          <select
            id="kb-filter-kategori"
            data-testid="kb-filter-kategori"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'semua' | KnowledgeCategory)}
            className="block min-h-[44px] w-full rounded-[4px] border border-garis bg-kertas px-3 py-2 text-sm text-tinta focus:border-hijau focus:outline-none"
          >
            <option value="semua">Semua Kategori</option>
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="kb-filter-status" className="sr-only">
            Saring status
          </label>
          <select
            id="kb-filter-status"
            data-testid="kb-filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'semua' | KnowledgeStatus)}
            className="block min-h-[44px] w-full rounded-[4px] border border-garis bg-kertas px-3 py-2 text-sm text-tinta focus:border-hijau focus:outline-none"
          >
            <option value="semua">Semua Status</option>
            <option value="disetujui">Disetujui</option>
            <option value="draf">Draf</option>
          </select>
        </div>
      </div>

      {/* Daftar Entri */}
      {filteredItems.length === 0 ? (
        <div className="border border-garis bg-white p-8 text-center text-sm text-tinta-redup">
          Belum ada entri pengetahuan yang sesuai dengan saringan saat ini.
        </div>
      ) : (
        <div className="divide-y divide-garis border border-garis bg-white">
          {filteredItems.map((item) => (
            <article key={item.id} data-testid={`kb-item-${item.id}`} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <span className="text-ungu">{CATEGORY_LABELS[item.kategori]}</span>
                    <span className="text-garis">·</span>
                    <span className="inline-flex items-center gap-1.5 text-tinta">
                      <span
                        aria-hidden="true"
                        className={`inline-block h-2 w-2 rounded-[2px] ${
                          item.status === 'disetujui' ? 'bg-hijau' : 'bg-emas'
                        }`}
                      />
                      <span>{item.status === 'disetujui' ? 'Disetujui' : 'Draf'}</span>
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-tinta">{item.topik}</h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-tinta-redup">
                    {item.isi}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid={`kb-toggle-${item.id}`}
                    disabled={togglingId === item.id}
                    onClick={() => handleQuickToggleStatus(item)}
                    className={`inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 disabled:opacity-60 ${
                      item.status === 'disetujui'
                        ? 'border-garis text-tinta hover:bg-kertas-gelap'
                        : 'border-hijau text-hijau hover:bg-hijau hover:text-kertas'
                    }`}
                  >
                    {togglingId === item.id
                      ? 'Memproses...'
                      : item.status === 'disetujui'
                        ? 'Jadikan Draf'
                        : 'Setujui Entri'}
                  </button>

                  <button
                    type="button"
                    data-testid={`kb-edit-${item.id}`}
                    onClick={() => openEditForm(item)}
                    className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-[4px] border border-ungu px-3 py-1.5 text-xs font-semibold text-ungu hover:bg-ungu hover:text-kertas"
                  >
                    Ubah
                  </button>

                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`kb-delete-confirm-${item.id}`}
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-[4px] bg-merah px-3 py-1.5 text-xs font-semibold text-kertas hover:opacity-90 disabled:opacity-60"
                      >
                        {deletingId === item.id ? 'Menghapus...' : 'Konfirmasi Hapus'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-[4px] border border-garis px-2.5 py-1.5 text-xs font-semibold text-tinta"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      data-testid={`kb-delete-${item.id}`}
                      aria-label={`Hapus entri ${item.topik}`}
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-[4px] border border-merah px-3 py-1.5 text-xs font-semibold text-merah hover:bg-merah hover:text-kertas"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
