'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';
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
      <ol className="divide-y divide-garis border-y border-garis bg-kertas">
        {steps.map((step, index) => {
          const isSelected = activeStep === step.langkah;
          return (
            <li key={step.langkah}>
              <button
                type="button"
                data-testid={`home-alur-step-${step.langkah}`}
                onClick={() => setActiveStep(step.langkah)}
                aria-expanded={isSelected}
                className={`grid w-full grid-cols-1 items-start gap-4 px-4 py-6 text-left transition-colors duration-150 sm:grid-cols-12 sm:px-5 ${
                  isSelected ? 'bg-kertas-gelap/65' : 'hover:bg-kertas-gelap/35'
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
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-xl font-semibold text-tinta">{step.judul}</h3>
                    <span className="mt-1 shrink-0 text-ungu" aria-hidden="true">
                      {isSelected ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-tinta-redup">
                    {step.deskripsi}
                  </p>

                  {isSelected && step.langkah === 1 && (
                    <div className="mt-4 border-t border-garis pt-3 text-xs text-tinta-redup">
                      <p className="font-semibold text-tinta">Jadwal Pra-Pendaftaran:</p>
                      <p className="mt-0.5 leading-relaxed">{jadwal}</p>
                    </div>
                  )}

                  {isSelected && step.langkah === 2 && (
                    <div className="mt-4 border-t border-garis pt-3 text-xs text-tinta-redup">
                      <p className="font-semibold text-tinta">Berkas Verifikasi Fisik:</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 leading-relaxed">
                        {syarat.slice(0, 4).map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {isSelected && step.langkah >= 3 && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-3 text-xs text-tinta-redup">
                      <span>Siap memulai? Pengurus akan menghubungi Anda untuk membantu proses verifikasi.</span>
                      <Link
                        href="/daftar"
                        onClick={(e) => e.stopPropagation()}
                        className="whitespace-nowrap font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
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
