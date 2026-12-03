'use client';

import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Eye, X } from 'lucide-react';
import { formatTanggalIndonesia } from '@/lib/utils/format';
import type { RegistrationRecord, RegistrationStatus } from '@/lib/types';

interface RegistrationsManagerProps {
  initialItems: RegistrationRecord[];
  programOptions: string[];
}

const STATUS_OPTIONS: RegistrationStatus[] = [
  'Baru',
  'Dihubungi',
  'Terverifikasi',
  'Ditolak',
];

function statusStyle(status: RegistrationStatus): {
  text: string;
  marker: string;
} {
  switch (status) {
    case 'Baru':
      return { text: 'text-tinta', marker: 'bg-emas border border-tinta/30' };
    case 'Dihubungi':
      return { text: 'text-ungu', marker: 'bg-ungu' };
    case 'Terverifikasi':
      return { text: 'text-hijau', marker: 'bg-hijau' };
    case 'Ditolak':
      return { text: 'text-merah', marker: 'bg-merah' };
  }
}

export function RegistrationsManager({
  initialItems,
  programOptions,
}: RegistrationsManagerProps) {
  const [items, setItems] = useState<RegistrationRecord[]>(initialItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [programFilter, setProgramFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<RegistrationStatus>('Baru');
  const [draftNote, setDraftNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (programFilter !== 'Semua' && item.program !== programFilter) return false;
      if (statusFilter !== 'Semua' && item.status !== statusFilter) return false;
      if (q) {
        const hay = `${item.nomor_referensi} ${item.nama_calon} ${item.nama_wali} ${item.no_whatsapp} ${item.alamat}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, searchQuery, programFilter, statusFilter]);

  const selectedItem = useMemo(
    () => items.find((it) => it.id === selectedId) ?? null,
    [items, selectedId]
  );

  function openDetail(item: RegistrationRecord) {
    setSelectedId(item.id);
    setDraftStatus(item.status);
    setDraftNote(item.catatan_admin ?? '');
    setFeedback(null);
  }

  async function handleSaveStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedItem) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/registrations/${selectedItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: draftStatus,
          catatan_admin: draftNote.trim() || null,
        }),
      });

      const body = (await res.json()) as {
        ok?: boolean;
        item?: RegistrationRecord;
        message?: string;
      };

      if (!res.ok || !body.ok || !body.item) {
        setFeedback({ type: 'err', text: body.message || 'Gagal memperbarui status pendaftar.' });
        return;
      }

      setItems((prev) => prev.map((it) => (it.id === selectedItem.id ? body.item! : it)));
      setFeedback({
        type: 'ok',
        text: `Status ${body.item.nama_calon} (${body.item.nomor_referensi}) diperbarui menjadi ${body.item.status}.`,
      });
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan saat menyimpan status pendaftar.' });
    } finally {
      setSaving(false);
    }
  }

  const exportUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (programFilter !== 'Semua') params.set('program', programFilter);
    if (statusFilter !== 'Semua') params.set('status', statusFilter);
    const qs = params.toString();
    return qs ? `/api/admin/registrations/export?${qs}` : '/api/admin/registrations/export';
  }, [searchQuery, programFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-garis pb-5">
        <div>
          <p className="text-xs font-semibold text-ungu">Pendaftaran Satu Pintu</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta sm:text-3xl">
            Daftar Pendaftar
          </h1>
          <p className="mt-1 text-sm text-tinta-redup">
            Cari, saring berdasarkan program atau status, tinjau detail, perbarui status
            verifikasi, dan ekspor data ke CSV.
          </p>
        </div>

        <a
          href={exportUrl}
          data-testid="reg-export-csv"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-hijau bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas hover:bg-hijau-gelap"
        >
          <Download className="h-4 w-4" />
          <span>Ekspor CSV</span>
        </a>
      </div>

      {feedback && (
        <div
          role="status"
          data-testid="reg-feedback"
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

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 border border-garis bg-white p-4 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <label htmlFor="reg-search" className="block text-xs font-semibold text-tinta-redup">
            Cari Nama, Wali, No. Referensi, atau WhatsApp
          </label>
          <input
            id="reg-search"
            type="search"
            data-testid="reg-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Contoh: Siti atau REG-2026..."
            className="mt-1 h-11 w-full rounded-[4px] border border-tinta bg-kertas px-3 text-sm text-tinta"
          />
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="reg-filter-program"
            className="block text-xs font-semibold text-tinta-redup"
          >
            Filter Program
          </label>
          <select
            id="reg-filter-program"
            data-testid="reg-filter-program"
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="mt-1 h-11 w-full rounded-[4px] border border-tinta bg-white px-3 text-sm text-tinta"
          >
            <option value="Semua">Semua Program</option>
            {programOptions.map((prog) => (
              <option key={prog} value={prog}>
                {prog}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="reg-filter-status"
            className="block text-xs font-semibold text-tinta-redup"
          >
            Filter Status
          </label>
          <select
            id="reg-filter-status"
            data-testid="reg-filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mt-1 h-11 w-full rounded-[4px] border border-tinta bg-white px-3 text-sm text-tinta"
          >
            <option value="Semua">Semua Status</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Panel Detail & Ubah Status */}
      {selectedItem && (
        <section
          data-testid="reg-detail-panel"
          className="border border-garis border-t-2 border-t-ungu bg-white p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-garis pb-4">
            <div>
              <p className="font-mono text-xs font-semibold text-ungu">
                {selectedItem.nomor_referensi}
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-tinta">
                Detail Pendaftar: {selectedItem.nama_calon}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Tutup panel detail"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[4px] border border-garis text-tinta hover:bg-kertas-gelap"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:col-span-7">
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Nama Calon Peserta</dt>
                <dd className="mt-0.5 font-semibold text-tinta">{selectedItem.nama_calon}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Tanggal Lahir</dt>
                <dd className="mt-0.5 tabular-nums text-tinta">{selectedItem.tanggal_lahir}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Program Pilihan</dt>
                <dd className="mt-0.5 font-semibold text-hijau">{selectedItem.program}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Nama Orang Tua / Wali</dt>
                <dd className="mt-0.5 text-tinta">{selectedItem.nama_wali}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Nomor WhatsApp</dt>
                <dd className="mt-0.5 font-mono text-tinta">{selectedItem.no_whatsapp}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-tinta-redup">Waktu Pengiriman</dt>
                <dd className="mt-0.5 tabular-nums text-tinta">
                  {formatTanggalIndonesia(selectedItem.created_at)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-tinta-redup">Alamat Singkat</dt>
                <dd className="mt-0.5 text-tinta">{selectedItem.alamat}</dd>
              </div>
            </dl>

            <form
              onSubmit={handleSaveStatus}
              className="space-y-4 border-t border-garis pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0"
            >
              <div>
                <label htmlFor="reg-status-select" className="block text-sm font-semibold text-tinta">
                  Ubah Status Pendaftaran
                </label>
                <select
                  id="reg-status-select"
                  data-testid="reg-status-select"
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as RegistrationStatus)}
                  className="mt-1.5 h-12 w-full rounded-[4px] border border-tinta bg-white px-3 text-sm font-semibold text-tinta"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reg-catatan-input" className="block text-sm font-semibold text-tinta">
                  Catatan Verifikasi Pengurus
                </label>
                <textarea
                  id="reg-catatan-input"
                  rows={3}
                  data-testid="reg-catatan-input"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Contoh: Sudah dihubungi, jadwal bawa berkas hari Sabtu pukul 10.00."
                  className="mt-1.5 w-full rounded-[4px] border border-garis bg-kertas p-3 text-sm text-tinta"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                data-testid="reg-status-save"
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-hijau px-5 py-2.5 text-sm font-semibold text-kertas hover:bg-hijau-gelap disabled:opacity-60"
              >
                {saving ? 'Menyimpan Status...' : 'Simpan Status Pendaftar'}
              </button>
            </form>
          </div>
        </section>
      )}

      {/* Tabel Pendaftar */}
      <div className="overflow-x-auto border border-garis bg-white">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-tinta-redup">
            Tidak ada pendaftar yang sesuai dengan filter pencarian.
          </div>
        ) : (
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-garis bg-kertas">
                <th className="px-4 py-3 font-semibold text-tinta">No. Referensi</th>
                <th className="px-4 py-3 font-semibold text-tinta">Calon Peserta</th>
                <th className="px-4 py-3 font-semibold text-tinta">Program</th>
                <th className="px-4 py-3 font-semibold text-tinta">WhatsApp</th>
                <th className="px-4 py-3 font-semibold text-tinta">Status</th>
                <th className="px-4 py-3 text-right font-semibold text-tinta">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {filteredItems.map((item) => {
                const stStyle = statusStyle(item.status);
                return (
                  <tr
                    key={item.id}
                    data-testid={`reg-row-${item.nomor_referensi}`}
                    className="hover:bg-kertas/50"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-tinta">
                      {item.nomor_referensi}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-tinta">{item.nama_calon}</p>
                      <p className="text-xs text-tinta-redup">Wali: {item.nama_wali}</p>
                    </td>
                    <td className="px-4 py-3.5 text-tinta">{item.program}</td>
                    <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-tinta-redup">
                      {item.no_whatsapp}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-2 font-semibold ${stStyle.text}`}>
                        <span
                          aria-hidden="true"
                          className={`inline-block h-2.5 w-2.5 rounded-[2px] ${stStyle.marker}`}
                        />
                        <span>{item.status}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        data-testid={`reg-detail-btn-${item.nomor_referensi}`}
                        onClick={() => openDetail(item)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border border-ungu px-3 py-1 text-xs font-semibold text-ungu hover:bg-ungu hover:text-kertas"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Detail / Status</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
