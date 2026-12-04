'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Program } from '@/lib/types';

interface InteractiveProgramSectionProps {
  programs: Program[];
}

export function InteractiveProgramSection({ programs }: InteractiveProgramSectionProps) {
  const [activeSlug, setActiveSlug] = useState<string>('semua');
  const [expandedId, setExpandedId] = useState<string | null>(programs[0]?.id ?? null);

  const visiblePrograms =
    activeSlug === 'semua'
      ? programs
      : programs.filter((program) => program.slug === activeSlug);

  return (
    <div>
      {/* Kontrol filter interaktif bersegmen (tanpa pill/kapsul dekoratif) */}
      <div
        role="tablist"
        aria-label="Filter program kesetaraan"
        className="mt-6 flex flex-wrap items-center gap-1.5 border border-garis bg-kertas p-1.5 sm:inline-flex"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSlug === 'semua'}
          data-testid="home-program-tab-semua"
          onClick={() => setActiveSlug('semua')}
          className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-[4px] px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
            activeSlug === 'semua'
              ? 'bg-hijau text-kertas'
              : 'text-tinta-redup hover:bg-kertas-gelap hover:text-tinta'
          }`}
        >
          Semua ({programs.length})
        </button>

        {programs.map((program) => {
          const active = activeSlug === program.slug;
          return (
            <button
              key={program.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`home-program-tab-${program.slug}`}
              onClick={() => {
                setActiveSlug(program.slug);
                setExpandedId(program.id);
              }}
              className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-[4px] px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                active
                  ? 'bg-ungu text-kertas'
                  : 'text-tinta-redup hover:bg-kertas-gelap hover:text-tinta'
              }`}
            >
              {program.nama}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border border-garis border-t-2 border-t-hijau bg-kertas px-5 sm:px-6">
        {visiblePrograms.map((program, idx) => {
          const isExpanded = expandedId === program.id || activeSlug !== 'semua';
          const orderNum = programs.findIndex((item) => item.id === program.id);
          const displayNum = String((orderNum >= 0 ? orderNum : idx) + 1).padStart(2, '0');

          return (
            <article
              key={program.id}
              className="border-b border-garis py-6 last:border-b-0"
            >
              <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-12 sm:gap-6">
                <div className="font-serif text-2xl font-semibold tabular-nums text-hijau sm:col-span-2">
                  {displayNum}
                </div>

                <div className="sm:col-span-7">
                  <h3 className="font-serif text-xl font-semibold text-tinta">{program.nama}</h3>
                  <p className="mt-1 text-xs font-semibold text-ungu">
                    {program.jenjang} · Akreditasi {program.akreditasi} · {program.kurikulum}
                  </p>
                  <p className="mt-2 max-w-[68ch] text-sm text-tinta">{program.deskripsi}</p>

                  {isExpanded && (
                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-garis pt-4 text-xs text-tinta-redup sm:grid-cols-3">
                      <div>
                        <p className="font-semibold text-tinta">Kesetaraan Ijazah</p>
                        <p className="mt-0.5">{program.jenjang}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-tinta">Status Akreditasi</p>
                        <p className="mt-0.5">Terakreditasi {program.akreditasi}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-tinta">Acuan Pembelajaran</p>
                        <p className="mt-0.5">{program.kurikulum}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:col-span-3 sm:flex-col sm:items-end">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedId((prev) => (prev === program.id ? null : program.id))
                    }
                    className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-[4px] border border-garis px-3 py-1.5 text-xs font-semibold text-tinta transition-colors duration-150 hover:bg-kertas-gelap"
                  >
                    <span>{isExpanded ? 'Tutup Ringkasan' : 'Lihat Ringkasan'}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <Link
                      href={`/program/${program.slug}`}
                      className="inline-flex min-h-[40px] items-center whitespace-nowrap text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                    >
                      Detail program
                    </Link>
                    <Link
                      href={`/daftar?program=${encodeURIComponent(program.nama)}`}
                      className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-[4px] bg-hijau px-3 py-1.5 text-xs font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
                    >
                      Daftar
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
