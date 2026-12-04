'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Program } from '@/lib/types';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/preferences';

interface InteractiveProgramSectionProps {
  programs: Program[];
  locale: Locale;
}

export function InteractiveProgramSection({ programs, locale }: InteractiveProgramSectionProps) {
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
        aria-label={t(locale, 'programFilterLabel')}
        className="mt-6 flex flex-wrap items-center gap-1.5 rounded-2xl border border-garis bg-kertas p-2 shadow-sm sm:inline-flex"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSlug === 'semua'}
          data-testid="home-program-tab-semua"
          onClick={() => setActiveSlug('semua')}
          className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
            activeSlug === 'semua'
              ? 'bg-hijau text-kertas'
              : 'text-tinta-redup hover:bg-kertas-gelap hover:text-tinta'
          }`}
        >
          {t(locale, 'programAll')} ({programs.length})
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
              className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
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

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {visiblePrograms.map((program) => {
          const isExpanded = expandedId === program.id || activeSlug !== 'semua';
          const orderNum = programs.findIndex((item) => item.id === program.id);
          const displayNum = String((orderNum >= 0 ? orderNum : 0) + 1).padStart(2, '0');

          return (
            <article
              key={program.id}
              className="flex h-full flex-col rounded-3xl border border-garis bg-kertas p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-hijau/10 font-serif text-xl font-semibold tabular-nums text-hijau">
                  {displayNum}
                </span>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedId((prev) => (prev === program.id ? null : program.id))
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-garis px-3 py-1.5 text-xs font-semibold text-tinta-redup transition-colors duration-150 hover:bg-kertas-gelap hover:text-tinta"
                >
                  <span>
                    {t(locale, isExpanded ? 'programCloseSummary' : 'programViewSummary')}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="mt-5">
                <h3 className="font-serif text-2xl font-semibold text-tinta">{program.nama}</h3>
                <p className="mt-2 text-xs font-semibold text-ungu">
                  {program.jenjang} · Akreditasi {program.akreditasi} · {program.kurikulum}
                </p>
                <p className="mt-4 text-sm leading-7 text-tinta-redup">{program.deskripsi}</p>

                {isExpanded && (
                  <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-garis bg-kertas-gelap p-4 text-xs text-tinta-redup sm:grid-cols-3">
                    <div>
                      <p className="font-semibold text-tinta">{t(locale, 'programCertificateEquivalency')}</p>
                      <p className="mt-1">{program.jenjang}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-tinta">{t(locale, 'programAccreditationStatus')}</p>
                      <p className="mt-1">
                        {locale === 'en' ? 'Accredited' : 'Terakreditasi'} {program.akreditasi}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-tinta">{t(locale, 'programLearningReference')}</p>
                      <p className="mt-1">{program.kurikulum}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                <Link
                  href={`/program/${program.slug}`}
                  className="inline-flex min-h-[42px] items-center gap-2 text-sm font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                >
                  {t(locale, 'programDetail')}
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href={`/daftar?program=${encodeURIComponent(program.nama)}`}
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl bg-hijau px-4 py-2 text-sm font-semibold text-kertas shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-hijau-gelap hover:shadow-md"
                >
                  {t(locale, 'programApply')}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
