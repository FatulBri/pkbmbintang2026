'use client';

import React, { useState } from 'react';
import { AlertCircle, ChevronDown, Menu, Send, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandMark';
import { PhotoPlaceholder } from '@/components/PhotoPlaceholder';

interface ColorTokenItem {
  name: string;
  hex: string;
  cssVar: string;
  contrast: string;
  usage: string;
  bgStyle: string;
  fgStyle: string;
  borderClass: string;
}

const COLOR_GROUPS: { title: string; subtitle: string; items: ColorTokenItem[] }[] = [
  {
    title: 'Warna Identitas Logo PKBM Bintang (Hijau, Merah, Ungu & Emas)',
    subtitle:
      'Diambil langsung dari perisai resmi PKBM Bintang dan disesuaikan agar kontras memenuhi standar keterbacaan WCAG AA.',
    items: [
      {
        name: 'hijau (Utama)',
        hex: '#1B6B46',
        cssVar: '--pkbm-hijau',
        contrast: '5.9:1 dengan kertas',
        usage: 'Warna utama perisai: tombol aksi utama (Daftar), header chat, dan penanda aktif.',
        bgStyle: 'bg-hijau',
        fgStyle: 'text-kertas',
        borderClass: 'border border-hijau',
      },
      {
        name: 'ungu (Sekunder)',
        hex: '#522B83',
        cssVar: '--pkbm-ungu',
        contrast: '9.3:1 pada kertas',
        usage: 'Dari tulisan PKBM BINTANG: subjudul bagian, keterangan jenjang, dan tombol sekunder.',
        bgStyle: 'bg-ungu',
        fgStyle: 'text-kertas',
        borderClass: 'border border-ungu',
      },
      {
        name: 'merah (Aksen & Galat)',
        hex: '#B82826',
        cssVar: '--pkbm-merah',
        contrast: '5.6:1 pada kertas',
        usage: 'Dari bata fondasi logo: aksen garis lembaga, penanda penting, dan pesan galat formulir.',
        bgStyle: 'bg-merah',
        fgStyle: 'text-kertas',
        borderClass: 'border border-merah',
      },
      {
        name: 'emas (Sorotan)',
        hex: '#E5A910',
        cssVar: '--pkbm-emas',
        contrast: '7.4:1 dengan tinta',
        usage: 'Dari bintang & matahari logo: garis sorotan tipis atau penanda angka berlatar emas.',
        bgStyle: 'bg-emas',
        fgStyle: 'text-tinta',
        borderClass: 'border border-emas',
      },
    ],
  },
  {
    title: 'Permukaan Kertas & Teks Netral (60–30% Kanvas)',
    subtitle:
      'Latar gading hangat dan hijau-abu lembut menjaga warna hijau, merah, dan ungu tetap tenang dan mudah dibaca.',
    items: [
      {
        name: 'kertas',
        hex: '#FAF8F3',
        cssVar: '--pkbm-kertas',
        contrast: 'Latar Utama',
        usage: 'Kanvas utama halaman publik dan area baca panjang.',
        bgStyle: 'bg-kertas',
        fgStyle: 'text-tinta',
        borderClass: 'border border-garis',
      },
      {
        name: 'kertas-gelap',
        hex: '#EFF3EF',
        cssVar: '--pkbm-kertas-gelap',
        contrast: 'Blok Selang-seling',
        usage: 'Latar blok selang-seling, gelembung asisten, dan kotak foto.',
        bgStyle: 'bg-kertas-gelap',
        fgStyle: 'text-tinta',
        borderClass: 'border border-garis',
      },
      {
        name: 'tinta',
        hex: '#172B23',
        cssVar: '--pkbm-tinta',
        contrast: '13.8:1 pada kertas',
        usage: 'Judul, teks paragraf utama, dan batas input formulir.',
        bgStyle: 'bg-tinta',
        fgStyle: 'text-kertas',
        borderClass: 'border border-tinta',
      },
      {
        name: 'tinta-redup',
        hex: '#50615A',
        cssVar: '--pkbm-tinta-redup',
        contrast: '6.0:1 pada kertas',
        usage: 'Tanggal terbit, keterangan pendukung, dan penafian.',
        bgStyle: 'bg-tinta-redup',
        fgStyle: 'text-kertas',
        borderClass: 'border border-tinta-redup',
      },
      {
        name: 'garis',
        hex: '#D2DAD3',
        cssVar: '--pkbm-garis',
        contrast: 'Pemisah 1px',
        usage: 'Garis pemisah antarkolom, daftar, dan baris tabel.',
        bgStyle: 'bg-garis',
        fgStyle: 'text-tinta',
        borderClass: 'border border-garis',
      },
    ],
  },
];

const SAMPLE_PROGRAMS = [
  {
    num: '01',
    title: 'Paket A',
    level: 'Setara SD / MI · Akreditasi B · Kurikulum Merdeka',
    desc: 'Layanan pendidikan dasar kesetaraan bagi warga belajar yang belum menamatkan jenjang sekolah dasar.',
  },
  {
    num: '02',
    title: 'Paket B',
    level: 'Setara SMP / MTs · Akreditasi B · Kurikulum Merdeka',
    desc: 'Pendidikan menengah pertama kesetaraan dengan pendampingan tutor dan tugas terstruktur.',
  },
  {
    num: '03',
    title: 'Paket C IPS',
    level: 'Setara SMA / MA · Akreditasi B · Kurikulum Merdeka',
    desc: 'Pendidikan menengah atas peminatan Ilmu Pengetahuan Sosial dengan jadwal belajar yang tertata.',
  },
];

const SAMPLE_REGISTRANTS = [
  {
    ref: 'REG-20261202-0104',
    nama: 'Siti Aminah',
    program: 'Paket C IPS',
    tanggal: '02 Des 2026',
    status: 'Baru',
    markerClass: 'bg-emas border border-tinta/30',
    statusTextClass: 'text-tinta',
  },
  {
    ref: 'REG-20261202-0103',
    nama: 'Ahmad Fauzi',
    program: 'Paket B',
    tanggal: '01 Des 2026',
    status: 'Dihubungi',
    markerClass: 'bg-ungu',
    statusTextClass: 'text-ungu',
  },
  {
    ref: 'REG-20261201-0102',
    nama: 'Dewi Lestari',
    program: 'Paket C IPS',
    tanggal: '30 Nov 2026',
    status: 'Terverifikasi',
    markerClass: 'bg-hijau',
    statusTextClass: 'text-hijau',
  },
  {
    ref: 'REG-20261130-0101',
    nama: 'Rizky Pratama',
    program: 'Paket A',
    tanggal: '29 Nov 2026',
    status: 'Ditolak',
    markerClass: 'bg-merah',
    statusTextClass: 'text-merah',
  },
];

const STYLEGUIDE_NAV = [
  { href: '#warna', label: '01 Palet Logo' },
  { href: '#tipografi', label: '02 Tipografi' },
  { href: '#navigasi-tombol', label: '03 Header & Tombol' },
  { href: '#formulir', label: '04 Formulir' },
  { href: '#daftar-foto', label: '05 Daftar & Foto' },
  { href: '#widget-chat', label: '06 Widget Chat' },
  { href: '#tabel-admin', label: '07 Tabel Admin' },
];

export function StyleguideClient() {
  const [showFormErrors, setShowFormErrors] = useState(true);
  const [sampleNama, setSampleNama] = useState('Budi Santoso');
  const [sampleWa, setSampleWa] = useState('0812-salah');
  const [sampleConsent, setSampleConsent] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [showTyping, setShowTyping] = useState(false);

  return (
    <div id="top" className="min-h-screen bg-kertas text-tinta">
      {/* Pita Penanda Atas (Hijau Perisai + Garis Aksen Emas Tipis) */}
      <div className="border-b-2 border-emas bg-hijau text-kertas">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <p className="text-xs font-medium tracking-wide">
            STYLEGUIDE SISTEM DESAIN · LINGKUNGAN PENGEMBANGAN
          </p>
          <p className="text-xs text-kertas/90">
            PKBM Bintang Kabupaten Tangerang · NPSN P9996858
          </p>
        </div>
      </div>

      {/* Kepala Styleguide dengan Logo Resmi PKBM Bintang */}
      <header className="border-b border-garis bg-kertas">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <div className="flex items-center gap-3">
                <BrandLogo size="md" />
                <div>
                  <span className="block font-serif text-xl font-semibold text-ungu">
                    PKBM Bintang
                  </span>
                  <span className="text-xs font-medium text-tinta-redup">
                    Yayasan Bina Insan Ma'rif Tigaraksa
                  </span>
                </div>
              </div>
              <h1 className="mt-5 font-serif text-3xl font-semibold sm:text-5xl">
                Panduan Desain Resmi PKBM Bintang
              </h1>
              <p className="mt-4 max-w-[68ch] text-tinta-redup">
                Tata warna hijau perisai, merah bata, ungu tulisan, dan aksen emas diturunkan
                langsung dari logo PKBM Bintang di atas latar kertas hangat yang tenang, dengan
                garis tipis 1px dan tipografi editorial yang nyaman dibaca di ponsel.
              </p>
            </div>

            <div className="flex flex-col items-start border border-garis bg-kertas-gelap p-5 lg:col-span-3 lg:items-center lg:text-center">
              <BrandLogo size="lg" />
              <p className="mt-3 text-xs font-semibold text-tinta">Rujukan Palet Warna</p>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-4 w-4 bg-hijau" title="Hijau #1B6B46" />
                <span className="h-4 w-4 bg-merah" title="Merah #B82826" />
                <span className="h-4 w-4 bg-ungu" title="Ungu #522B83" />
                <span className="h-4 w-4 bg-emas" title="Emas #E5A910" />
              </div>
            </div>
          </div>

          <nav
            aria-label="Daftar bagian styleguide"
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-garis pt-4 text-sm font-medium text-tinta"
          >
            {STYLEGUIDE_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[40px] items-center whitespace-nowrap border-b-2 border-transparent transition-colors duration-150 hover:border-hijau hover:text-hijau"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* 01 Token Warna */}
      <section id="warna" className="border-b border-garis bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">01 · Palet Warna Logo</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Hijau, Merah, dan Ungu dalam Proporsi Rapi
              </h2>
              <p className="mt-3 text-sm text-tinta-redup">
                Agar tiga warna logo tidak saling bertabrakan, kanvas dijaga netral hangat (#FAF8F3),
                hijau menjadi warna aksi utama, ungu untuk struktur editorial, dan merah untuk
                penanda penting serta galat.
              </p>
            </div>

            <div className="space-y-8 lg:col-span-8">
              {COLOR_GROUPS.map((group) => (
                <div key={group.title} className="border border-garis bg-kertas">
                  <div className="border-b border-garis px-5 py-4">
                    <h3 className="font-serif text-lg font-semibold text-tinta">{group.title}</h3>
                    <p className="mt-1 text-sm text-tinta-redup">{group.subtitle}</p>
                  </div>

                  <div className="divide-y divide-garis">
                    {group.items.map((token) => (
                      <div
                        key={token.name}
                        className="grid grid-cols-1 items-center gap-4 px-5 py-4 sm:grid-cols-12"
                      >
                        <div className="sm:col-span-5">
                          <div
                            className={`flex h-12 items-center justify-between px-3.5 ${token.bgStyle} ${token.borderClass}`}
                          >
                            <span className={`text-sm font-semibold ${token.fgStyle}`}>
                              {token.name}
                            </span>
                            <span className={`font-mono text-xs font-medium ${token.fgStyle}`}>
                              {token.hex}
                            </span>
                          </div>
                        </div>
                        <div className="sm:col-span-7">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-mono text-xs text-tinta-redup">
                              {token.cssVar}
                            </span>
                            <span className="text-xs font-semibold text-tinta">
                              {token.contrast}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-tinta">{token.usage}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 02 Tipografi */}
      <section id="tipografi" className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">02 · Tipografi</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Fraunces &amp; Public Sans
              </h2>
              <p className="mt-3 text-sm text-tinta-redup">
                Ukuran teks isi 17px di ponsel dan 18px di laptop, jarak baris 1.65, lebar kolom
                baca dibatasi maksimal 68 karakter.
              </p>
            </div>

            <div className="divide-y divide-garis border-y border-garis lg:col-span-8">
              <div className="py-6">
                <p className="text-xs font-medium text-tinta-redup">
                  Judul Utama (H1 · Fraunces 600 · line-height 1.15)
                </p>
                <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
                  Belajar Paket A, B, dan C IPS di Tigaraksa.
                </h1>
              </div>

              <div className="py-6">
                <p className="text-xs font-medium text-tinta-redup">
                  Judul Bagian (H2 · Fraunces 600)
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold">
                  Informasi Pendaftaran Satu Pintu PKBM Bintang
                </h2>
              </div>

              <div className="py-6">
                <p className="text-xs font-medium text-tinta-redup">
                  Paragraf Isi (Public Sans 400 · maksimal 68 karakter per baris)
                </p>
                <p className="mt-2 max-w-[68ch] text-tinta">
                  Daftar dari rumah melalui formulir resmi, lalu pengurus kami menghubungi Anda
                  melalui WhatsApp untuk jadwal verifikasi berkas di sekretariat PKBM Bintang,
                  Kecamatan Tigaraksa.
                </p>
                <p className="mt-3 text-sm text-tinta-redup">
                  Metadata: 12 November 2026 ·{' '}
                  <span className="font-medium text-ungu">Yayasan Bina Insan Ma'rif Tigaraksa</span>{' '}
                  · NPSN <span className="tabular-nums font-medium text-tinta">P9996858</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 Navigasi Header & Tombol */}
      <section
        id="navigasi-tombol"
        className="border-b border-garis bg-kertas-gelap py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">03 · Header &amp; Tombol</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Navigasi 3 Zona &amp; Kontrol 4px
              </h2>
              <p className="mt-3 text-sm text-tinta-redup">
                Logo PKBM Bintang tampil di sisi kiri, tautan aktif diberi garis bawah hijau, dan
                tombol aksi utama memakai warna hijau lembaga atau ungu/merah sesuai tingkatannya.
              </p>
            </div>

            <div className="space-y-6 lg:col-span-8">
              {/* Spesimen Header Desktop */}
              <div className="border border-garis bg-kertas p-5">
                <p className="mb-3 text-xs font-medium text-tinta-redup">
                  Header Desktop (1 baris, garis bawah 1px)
                </p>
                <div className="flex flex-wrap items-center justify-between gap-6 border-b border-garis pb-4">
                  <span className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-serif text-xl font-semibold text-ungu">
                    <BrandLogo size="sm" />
                    <span>PKBM Bintang</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-tinta">
                    <span className="whitespace-nowrap border-b-2 border-hijau pb-0.5 text-hijau">
                      Beranda
                    </span>
                    <span className="whitespace-nowrap text-tinta-redup">Profil</span>
                    <span className="whitespace-nowrap text-tinta-redup">Program</span>
                    <span className="whitespace-nowrap text-tinta-redup">Berita</span>
                    <span className="whitespace-nowrap text-tinta-redup">Kontak</span>
                  </div>
                  <button
                    type="button"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[4px] bg-hijau px-5 py-2 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                  >
                    Daftar
                  </button>
                </div>

                {/* Spesimen Header Ponsel */}
                <div className="mt-6 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <p className="text-xs font-medium text-tinta-redup">
                      Header Ponsel (360px–390px)
                    </p>
                    <p className="mt-1 text-xs text-tinta-redup">
                      Tombol Daftar tetap terlihat di sebelah tombol menu hamburger.
                    </p>
                  </div>
                  <div className="border border-garis bg-kertas px-4 py-3 sm:col-span-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex shrink-0 items-center gap-2 whitespace-nowrap font-serif text-base font-semibold text-ungu">
                        <BrandLogo size="sm" />
                        <span>PKBM Bintang</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-3.5 py-2 text-sm font-semibold text-kertas"
                        >
                          Daftar
                        </button>
                        <button
                          type="button"
                          aria-label="Buka menu navigasi"
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-tinta text-tinta"
                        >
                          <Menu className="h-5 w-5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Variasi Tombol */}
              <div className="border border-garis bg-kertas p-5">
                <p className="mb-4 text-xs font-medium text-tinta-redup">
                  Hierarki Tombol &amp; Tautan Aksi
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-hijau px-6 py-2.5 text-base font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                  >
                    Daftar sekarang
                  </button>

                  <button
                    type="button"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-ungu bg-transparent px-6 py-2.5 text-base font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
                  >
                    Lihat program
                  </button>

                  <button
                    type="button"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-merah bg-transparent px-5 py-2.5 text-sm font-semibold text-merah transition-colors duration-150 hover:bg-merah hover:text-kertas"
                  >
                    Info pendaftaran
                  </button>

                  <a
                    href="#widget-chat"
                    className="inline-flex min-h-[44px] items-center px-2 text-base font-medium text-hijau underline underline-offset-4 transition-colors duration-150 hover:text-ungu"
                  >
                    Tanya lewat WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 Formulir & Validasi */}
      <section id="formulir" className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">04 · Formulir &amp; Galat</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Kolom 48px dengan Label Jelas
              </h2>
              <p className="mt-3 text-sm text-tinta-redup">
                Label selalu berada di atas kolom. Galat ditampilkan langsung di bawah kolom yang
                bermasalah memakai warna merah logo (#B82826) dan ikon garis.
              </p>
              <button
                type="button"
                onClick={() => setShowFormErrors((prev) => !prev)}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-[4px] border border-ungu px-4 py-2 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
              >
                {showFormErrors ? 'Tampilkan kondisi valid' : 'Simulasikan galat validasi'}
              </button>
            </div>

            <div className="lg:col-span-8">
              <form
                onSubmit={(e) => e.preventDefault()}
                className="space-y-6 border border-garis border-t-2 border-t-hijau bg-kertas p-5 sm:p-8"
              >
                <div className="border-b border-garis pb-3">
                  <h3 className="font-serif text-xl font-semibold text-tinta">
                    Bagian A · Data Calon Peserta Didik
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="sg-nama" className="block text-sm font-semibold text-tinta">
                      Nama lengkap calon peserta
                    </label>
                    <input
                      id="sg-nama"
                      type="text"
                      value={sampleNama}
                      onChange={(e) => setSampleNama(e.target.value)}
                      className="mt-2 h-12 w-full rounded-[4px] border border-tinta bg-white px-3.5 text-base text-tinta"
                    />
                  </div>

                  <div>
                    <label htmlFor="sg-program" className="block text-sm font-semibold text-tinta">
                      Program yang diminati
                    </label>
                    <div className="relative mt-2">
                      <select
                        id="sg-program"
                        defaultValue="Paket C IPS"
                        className="h-12 w-full appearance-none rounded-[4px] border border-tinta bg-white pl-3.5 pr-10 text-base text-tinta"
                      >
                        <option value="Paket A">Paket A (Setara SD)</option>
                        <option value="Paket B">Paket B (Setara SMP)</option>
                        <option value="Paket C IPS">Paket C IPS (Setara SMA)</option>
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-tinta"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="sg-wa" className="block text-sm font-semibold text-tinta">
                    Nomor WhatsApp aktif
                  </label>
                  <input
                    id="sg-wa"
                    type="tel"
                    value={sampleWa}
                    onChange={(e) => setSampleWa(e.target.value)}
                    aria-invalid={showFormErrors}
                    className={`mt-2 h-12 w-full rounded-[4px] border bg-white px-3.5 text-base text-tinta ${
                      showFormErrors ? 'border-merah' : 'border-tinta'
                    }`}
                  />
                  {showFormErrors && (
                    <p className="mt-2 flex items-start gap-2 text-sm font-medium text-merah">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                      <span>Nomor WhatsApp harus diawali 08 atau +62 tanpa huruf.</span>
                    </p>
                  )}
                </div>

                <div className="border-t border-garis pt-5">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={showFormErrors ? sampleConsent : true}
                      onChange={(e) => setSampleConsent(e.target.checked)}
                      className="mt-1 h-5 w-5 shrink-0 rounded-[4px] border border-tinta accent-hijau"
                    />
                    <span className="text-sm text-tinta">
                      Saya menyetujui penggunaan data ini untuk keperluan verifikasi pendaftaran di
                      PKBM Bintang Kabupaten Tangerang.
                    </span>
                  </label>
                  {showFormErrors && !sampleConsent && (
                    <p className="mt-2 flex items-start gap-2 text-sm font-medium text-merah">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                      <span>Centang persetujuan penggunaan data sebelum mengirim formulir.</span>
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 05 Daftar Bernomor & Placeholder Foto */}
      <section id="daftar-foto" className="border-b border-garis bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">05 · Daftar &amp; Bingkai Foto</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Daftar Bernomor Tanpa Kartu Berbayang
              </h2>
              <p className="mt-3 text-sm text-tinta-redup">
                Nomor program memakai warna hijau, keterangan jenjang memakai ungu, dan langkah
                pendaftaran 1–2–3 memadukan hijau, ungu, dan merah secara tertata.
              </p>
            </div>

            <div className="space-y-8 lg:col-span-8">
              <div className="border-t-2 border-hijau bg-kertas px-5">
                {SAMPLE_PROGRAMS.map((item) => (
                  <div
                    key={item.num}
                    className="grid grid-cols-1 gap-2 border-b border-garis py-5 sm:grid-cols-12 sm:gap-4"
                  >
                    <div className="font-serif text-2xl font-semibold tabular-nums text-hijau sm:col-span-2">
                      {item.num}
                    </div>
                    <div className="sm:col-span-10">
                      <h3 className="font-serif text-xl font-semibold text-tinta">{item.title}</h3>
                      <p className="mt-1 text-xs font-semibold text-ungu">{item.level}</p>
                      <p className="mt-2 text-sm text-tinta">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <PhotoPlaceholder
                    alt="kegiatan belajar Paket C"
                    caption="Foto: kegiatan belajar Paket C"
                    aspectRatio="4/3"
                  />
                </div>
                <div className="border border-garis border-t-2 border-t-ungu bg-kertas p-5 sm:col-span-6">
                  <h3 className="font-serif text-lg font-semibold text-tinta">
                    Alur Pendaftaran 1–2–3
                  </h3>
                  <ol className="mt-4 divide-y divide-garis">
                    <li className="flex items-start gap-3.5 py-3">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-hijau font-serif text-sm font-semibold tabular-nums text-kertas">
                        1
                      </span>
                      <span className="text-sm text-tinta">
                        Isi formulir dari rumah dan catat nomor referensi.
                      </span>
                    </li>
                    <li className="flex items-start gap-3.5 py-3">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-ungu font-serif text-sm font-semibold tabular-nums text-kertas">
                        2
                      </span>
                      <span className="text-sm text-tinta">
                        Pengurus menghubungi WhatsApp Anda untuk jadwal temu.
                      </span>
                    </li>
                    <li className="flex items-start gap-3.5 py-3">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-merah font-serif text-sm font-semibold tabular-nums text-kertas">
                        3
                      </span>
                      <span className="text-sm text-tinta">
                        Verifikasi berkas fisik resmi di sekretariat Tigaraksa.
                      </span>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 Spesimen Widget Chat */}
      <section id="widget-chat" className="border-b border-garis bg-kertas py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">06 · Spesimen Widget Chat</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Panel Asisten Informasi &amp; Eskalasi
              </h2>
              <p className="mt-3 text-sm text-tinta-redup">
                Header asisten memakai warna hijau lembaga dengan tombol tutup yang jelas, gelembung
                pengguna hijau, gelembung asisten kertas-gelap bergaris tipis, serta tombol sekunder
                ungu untuk eskalasi ke pengurus.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setChatOpen((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center rounded-[4px] bg-hijau px-4 py-2 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                >
                  {chatOpen ? 'Tutup panel contoh' : 'Tanya Asisten'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowTyping((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center rounded-[4px] border border-ungu px-4 py-2 text-sm font-semibold text-ungu"
                >
                  {showTyping ? 'Sembunyikan Mengetik...' : 'Simulasikan Mengetik...'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="border border-garis bg-kertas-gelap p-5 sm:p-6">
                {chatOpen ? (
                  <div className="mx-auto w-full max-w-md border border-tinta bg-kertas">
                    <div className="flex items-start justify-between gap-4 border-b-2 border-emas bg-hijau px-4 py-3 text-kertas">
                      <div>
                        <p className="font-serif text-base font-semibold text-kertas">
                          Asisten Informasi PKBM Bintang
                        </p>
                        <p className="mt-0.5 text-xs text-kertas/90">
                          Jawaban otomatis bisa keliru. Untuk kepastian, hubungi pengurus.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setChatOpen(false)}
                        aria-label="Tutup panel percakapan"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                      >
                        <X className="h-5 w-5" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="space-y-4 p-4 text-sm">
                      <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-[4px] bg-hijau px-3.5 py-2.5 text-kertas">
                          Program apa saja yang tersedia di PKBM Bintang?
                        </div>
                      </div>

                      <div className="flex justify-start">
                        <div className="max-w-[88%] rounded-[4px] border border-garis bg-kertas-gelap px-3.5 py-2.5 text-tinta">
                          PKBM Bintang menyelenggarakan program Paket A (setara SD), Paket B
                          (setara SMP), dan Paket C IPS (setara SMA) dengan Kurikulum Merdeka.
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-[4px] bg-hijau px-3.5 py-2.5 text-kertas">
                          Berapa biaya pendaftaran Paket C?
                        </div>
                      </div>

                      <div className="flex flex-col items-start gap-2.5">
                        <div className="max-w-[88%] rounded-[4px] border border-garis bg-kertas-gelap px-3.5 py-2.5 text-tinta">
                          Informasi rincian biaya tidak tersedia di asisten ini. Silakan hubungi
                          pengurus PKBM Bintang secara langsung melalui WhatsApp.
                        </div>
                        <button
                          type="button"
                          className="inline-flex min-h-[44px] items-center rounded-[4px] border border-ungu bg-transparent px-4 py-2 text-sm font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
                        >
                          Hubungi pengurus
                        </button>
                      </div>

                      {showTyping && (
                        <p className="text-xs font-medium text-tinta-redup">Mengetik...</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 border-t border-garis bg-kertas p-3">
                      <input
                        type="text"
                        readOnly
                        value="Tanya jadwal, syarat, atau kontak..."
                        aria-label="Contoh kolom pesan asisten"
                        className="h-11 flex-1 rounded-[4px] border border-tinta bg-white px-3 text-sm text-tinta-redup"
                      />
                      <button
                        type="button"
                        aria-label="Kirim pesan"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] bg-hijau text-kertas"
                      >
                        <Send className="h-4 w-4" strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[160px] flex-col items-end justify-end">
                    <p className="mb-3 text-xs text-tinta-redup">
                      Posisi tombol mengambang di pojok kanan bawah layar:
                    </p>
                    <button
                      type="button"
                      onClick={() => setChatOpen(true)}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-emas bg-hijau px-5 py-3 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                    >
                      Tanya Asisten
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 07 Spesimen Tabel Admin */}
      <section id="tabel-admin" className="bg-kertas-gelap py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-ungu">07 · Spesimen Tabel Admin</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Fungsional, Padat, dan Jelas
              </h2>
              <p className="mt-3 text-sm text-tinta-redup">
                Ringkasan angka memakai Fraunces dengan aksen garis atas terstruktur. Status
                pendaftar tampil sebagai teks jelas dengan penanda warna logo (emas, ungu, hijau,
                merah).
              </p>
            </div>

            <div className="space-y-6 lg:col-span-8">
              <div className="grid grid-cols-1 border border-garis bg-kertas sm:grid-cols-3 sm:divide-x sm:divide-garis">
                <div className="border-t-2 border-t-merah p-5">
                  <p className="font-serif text-4xl font-semibold tabular-nums text-tinta">4</p>
                  <p className="mt-1 text-xs font-medium text-tinta-redup">
                    Pendaftar pra-pendaftaran
                  </p>
                </div>
                <div className="border-t-2 border-t-hijau p-5">
                  <p className="font-serif text-4xl font-semibold tabular-nums text-tinta">3</p>
                  <p className="mt-1 text-xs font-medium text-tinta-redup">Berita status terbit</p>
                </div>
                <div className="border-t-2 border-t-ungu p-5">
                  <p className="font-serif text-4xl font-semibold tabular-nums text-tinta">3</p>
                  <p className="mt-1 text-xs font-medium text-tinta-redup">Agenda kegiatan aktif</p>
                </div>
              </div>

              <div className="overflow-x-auto border border-garis bg-white">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-garis bg-kertas">
                      <th className="px-4 py-3 font-semibold text-tinta">Nomor Referensi</th>
                      <th className="px-4 py-3 font-semibold text-tinta">Nama Calon</th>
                      <th className="px-4 py-3 font-semibold text-tinta">Program</th>
                      <th className="px-4 py-3 font-semibold text-tinta">Tanggal</th>
                      <th className="px-4 py-3 font-semibold text-tinta">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-garis">
                    {SAMPLE_REGISTRANTS.map((row) => (
                      <tr key={row.ref} className="transition-colors duration-150 hover:bg-kertas/60">
                        <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-tinta">
                          {row.ref}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-tinta">{row.nama}</td>
                        <td className="px-4 py-3.5 text-tinta">{row.program}</td>
                        <td className="px-4 py-3.5 tabular-nums text-tinta-redup">{row.tanggal}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-2 font-semibold ${row.statusTextClass}`}
                          >
                            <span
                              aria-hidden="true"
                              className={`inline-block h-2.5 w-2.5 rounded-[2px] ${row.markerClass}`}
                            />
                            <span>{row.status}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
