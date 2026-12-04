'use client';

import React, { useMemo, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type { ChatLogEntry, ChatResultType } from '@/lib/types';

const RESULT_LABELS: Record<ChatResultType, { label: string; dotClass: string }> = {
  terjawab: { label: 'Terjawab', dotClass: 'bg-hijau' },
  fallback: { label: 'Fallback', dotClass: 'bg-ungu' },
  biaya: { label: 'Biaya', dotClass: 'bg-emas' },
  galat: { label: 'Galat', dotClass: 'bg-merah' },
};

function formatWaktuWib(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(parsed);
}

interface ChatLogsViewerProps {
  initialLogs: ChatLogEntry[];
}

export function ChatLogsViewer({ initialLogs }: ChatLogsViewerProps) {
  const [logs, setLogs] = useState<ChatLogEntry[]>(initialLogs);
  const [filterJenis, setFilterJenis] = useState<'semua' | ChatResultType>('semua');
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const counts = useMemo(() => {
    const acc = {
      semua: logs.length,
      terjawab: 0,
      fallback: 0,
      biaya: 0,
      galat: 0,
    };
    for (const log of logs) {
      if (log.jenis_hasil in acc) {
        acc[log.jenis_hasil] += 1;
      }
    }
    return acc;
  }, [logs]);

  const filteredLogs = useMemo(() => {
    if (filterJenis === 'semua') return logs;
    return logs.filter((item) => item.jenis_hasil === filterJenis);
  }, [logs, filterJenis]);

  async function handleRefresh() {
    setRefreshing(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/chat-logs', { cache: 'no-store' });
      const body = (await res.json()) as {
        ok?: boolean;
        items?: ChatLogEntry[];
        message?: string;
      };
      if (!res.ok || !body.ok || !Array.isArray(body.items)) {
        setFeedback(body.message || 'Gagal memuat ulang log percakapan.');
        return;
      }
      setLogs(body.items);
    } catch {
      setFeedback('Terjadi gangguan jaringan saat memuat ulang log percakapan.');
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-garis pb-5">
        <div>
          <p className="text-xs font-semibold text-ungu">Evaluasi Pertanyaan Pengunjung</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-tinta sm:text-3xl">
            Log Percakapan Chatbot (Anonim)
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-tinta-redup">
            Catatan percakapan hanya merekam waktu, pertanyaan, dan klasifikasi hasil tanpa
            identitas, IP, nama, ataupun nomor WhatsApp pengunjung.
          </p>
        </div>

        <button
          type="button"
          data-testid="log-refresh-btn"
          disabled={refreshing}
          onClick={handleRefresh}
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[4px] border border-hijau bg-white px-4 py-2 text-sm font-semibold text-hijau hover:bg-hijau hover:text-kertas disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 shrink-0 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Memuat...' : 'Muat Ulang Log'}</span>
        </button>
      </div>

      {feedback && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-merah bg-white p-3.5 text-sm text-merah"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Ringkasan Klasifikasi */}
      <div className="grid grid-cols-2 border border-garis bg-white sm:grid-cols-5 sm:divide-x sm:divide-garis">
        <div className="border-t-2 border-t-tinta p-4">
          <p className="font-serif text-3xl font-semibold tabular-nums text-tinta">
            {counts.semua}
          </p>
          <p className="mt-0.5 text-xs font-medium text-tinta-redup">Total Log</p>
        </div>
        <div className="border-t-2 border-t-hijau p-4">
          <p className="font-serif text-3xl font-semibold tabular-nums text-tinta">
            {counts.terjawab}
          </p>
          <p className="mt-0.5 text-xs font-medium text-tinta-redup">Terjawab</p>
        </div>
        <div className="border-t-2 border-t-ungu p-4">
          <p className="font-serif text-3xl font-semibold tabular-nums text-tinta">
            {counts.fallback}
          </p>
          <p className="mt-0.5 text-xs font-medium text-tinta-redup">Fallback</p>
        </div>
        <div className="border-t-2 border-t-emas p-4">
          <p className="font-serif text-3xl font-semibold tabular-nums text-tinta">
            {counts.biaya}
          </p>
          <p className="mt-0.5 text-xs font-medium text-tinta-redup">Biaya</p>
        </div>
        <div className="col-span-2 border-t-2 border-t-merah p-4 sm:col-span-1">
          <p className="font-serif text-3xl font-semibold tabular-nums text-tinta">
            {counts.galat}
          </p>
          <p className="mt-0.5 text-xs font-medium text-tinta-redup">Galat</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-garis bg-white p-4">
        <p className="text-xs font-medium text-tinta-redup">
          Menampilkan <span className="font-semibold tabular-nums text-tinta">{filteredLogs.length}</span>{' '}
          percakapan anonim
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor="log-filter-jenis" className="text-xs font-semibold text-tinta">
            Jenis Hasil:
          </label>
          <select
            id="log-filter-jenis"
            data-testid="log-filter-jenis"
            value={filterJenis}
            onChange={(e) => setFilterJenis(e.target.value as 'semua' | ChatResultType)}
            className="min-h-[40px] rounded-[4px] border border-garis bg-kertas px-3 py-1.5 text-sm text-tinta focus:border-hijau focus:outline-none"
          >
            <option value="semua">Semua Hasil</option>
            <option value="terjawab">Terjawab</option>
            <option value="fallback">Fallback</option>
            <option value="biaya">Biaya</option>
            <option value="galat">Galat</option>
          </select>
        </div>
      </div>

      {/* Daftar Log */}
      {filteredLogs.length === 0 ? (
        <div className="border border-garis bg-white p-8 text-center text-sm text-tinta-redup">
          Belum ada catatan percakapan chatbot untuk saringan yang dipilih.
        </div>
      ) : (
        <div className="border border-garis bg-white">
          {/* Desktop Table */}
          <div className="hidden md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-garis bg-kertas-gelap text-xs font-semibold text-tinta">
                  <th className="w-48 px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Pertanyaan Pengunjung</th>
                  <th className="w-36 px-4 py-3">Jenis Hasil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-garis">
                {filteredLogs.map((log) => {
                  const meta = RESULT_LABELS[log.jenis_hasil];
                  return (
                    <tr key={log.id} data-testid={`chat-log-row-${log.id}`}>
                      <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-tinta-redup">
                        {formatWaktuWib(log.waktu)}
                      </td>
                      <td className="break-words px-4 py-3 text-tinta">{log.pertanyaan}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-tinta">
                          <span
                            aria-hidden="true"
                            className={`inline-block h-2 w-2 rounded-[2px] ${meta.dotClass}`}
                          />
                          <span>{meta.label}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-garis md:hidden">
            {filteredLogs.map((log) => {
              const meta = RESULT_LABELS[log.jenis_hasil];
              return (
                <article key={log.id} className="space-y-1.5 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="tabular-nums text-tinta-redup">
                      {formatWaktuWib(log.waktu)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-tinta">
                      <span
                        aria-hidden="true"
                        className={`inline-block h-2 w-2 rounded-[2px] ${meta.dotClass}`}
                      />
                      <span>{meta.label}</span>
                    </span>
                  </div>
                  <p className="break-words text-sm text-tinta">{log.pertanyaan}</p>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
