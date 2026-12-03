import type { RegistrationRecord } from '@/lib/types';

function neutralizeFormulaInjection(raw: string): string {
  if (!raw) return '';
  if (/^[=+\-@\t\r]/.test(raw)) {
    return `'${raw}`;
  }
  return raw;
}

export function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = neutralizeFormulaInjection(str);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildRegistrationsCsv(records: RegistrationRecord[]): string {
  const headers = [
    'Nomor Referensi',
    'Nama Calon Peserta',
    'Tanggal Lahir',
    'Program',
    'Nama Orang Tua / Wali',
    'Nomor WhatsApp',
    'Alamat',
    'Status',
    'Catatan Admin',
    'Waktu Pendaftaran',
  ];

  const lines: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const row of records) {
    lines.push(
      [
        row.nomor_referensi,
        row.nama_calon,
        row.tanggal_lahir,
        row.program,
        row.nama_wali,
        row.no_whatsapp,
        row.alamat,
        row.status,
        row.catatan_admin ?? '',
        row.created_at,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return `\uFEFF${lines.join('\r\n')}`;
}
