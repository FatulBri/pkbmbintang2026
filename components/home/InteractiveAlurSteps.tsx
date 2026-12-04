'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { RegistrationStep } from '@/lib/types';

interface InteractiveAlurStepsProps {
  steps: RegistrationStep[];
  syarat: string[];
  jadwal: string;
}

const STEP_BG_CLASSES = ['bg-hijau', 'bg-ungu', 'bg-merah'];

export function InteractiveAlurSteps({
  steps,
  syarat,
  jadwal,
}: InteractiveAlurStepsProps) {
  const [activeStep, setActiveStep] = useState<number>(steps[0]?.langkah ?? 1);

  return (
    <div className="lg:col-span-8">
      <ol className="divide-y divide-garis border-y border-garis">
        {steps.map((step, index) => {
          const isSelected = activeStep === step.langkah;
          return (
            <li key={step.langkah}>
              <button
                type="button"
                onClick={() => setActiveStep(step.langkah)}
                aria-expanded={isSelected}
                className={`grid w-full grid-cols-1 items-start gap-4 px-2 py-6 text-left transition-colors duration-150 sm:grid-cols-12 sm:px-4 ${
                  isSelected ? 'bg-kertas-gelap/65' : 'hover:bg-kertas-gelap/40'
                }`}
              >
                <div className="sm:col-span-2">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-[4px] font-serif text-xl font-semibold tabular-nums text-kertas ${
                      STEP_BG_CLASSES[index % STEP_BG_CLASSES.length]
                    }`}
                  >
                    {step.langkah}
                  </span>
                </div>
                <div className="sm:col-span-10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-xl font-semibold text-tinta">{step.judul}</h3>
                    <span className="text-xs font-semibold text-ungu">
                      {isSelected ? 'Sedang dipilih' : 'Klik untuk detail'}
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-[68ch] text-sm text-tinta">{step.deskripsi}</p>

                  {isSelected && step.langkah === 1 && (
                    <div className="mt-4 border-t border-garis pt-3 text-xs text-tinta-redup">
                      <p className="font-semibold text-tinta">Jadwal Pra-Pendaftaran:</p>
                      <p className="mt-0.5">{jadwal}</p>
                    </div>
                  )}

                  {isSelected && step.langkah === 2 && (
                    <div className="mt-4 border-t border-garis pt-3 text-xs text-tinta-redup">
                      <p className="font-semibold text-tinta">Berkas Verifikasi Fisik:</p>
                      <ul className="mt-1 list-disc space-y-1 pl-4">
                        {syarat.slice(0, 4).map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {isSelected && step.langkah >= 3 && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-3 text-xs text-tinta-redup">
                      <span>Siap memulai? Pengurus siap membantu verifikasi melalui WhatsApp.</span>
                      <Link
                        href="/daftar"
                        onClick={(e) => e.stopPropagation()}
                        className="font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
                      >
                        Buka Formulir →
                      </Link>
                    </div>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
