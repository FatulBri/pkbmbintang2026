'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, Layers, RotateCcw } from 'lucide-react';
import { BrandLogo } from '@/components/BrandMark';
import {
  mountBintangMonumentScene,
  type MonumentController,
  type MonumentFocusKey,
} from '@/lib/three/bintang-monument-scene';
import type { Program } from '@/lib/types';

interface BintangMonument3DProps {
  programs: Program[];
}

const FOCUS_TABS: Array<{ key: MonumentFocusKey; label: string }> = [
  { key: 'all', label: 'Semua' },
  { key: 'paket-a', label: 'Paket A' },
  { key: 'paket-b', label: 'Paket B' },
  { key: 'paket-c-ips', label: 'Paket C IPS' },
];

export function BintangMonument3D({ programs }: BintangMonument3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<MonumentController | null>(null);

  const [focusKey, setFocusKey] = useState<MonumentFocusKey>('all');
  const [exploded, setExploded] = useState(false);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const activeProgram =
    focusKey === 'all'
      ? null
      : programs.find((p) => p.slug === focusKey) ?? null;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const controller = mountBintangMonumentScene(container, {
        reducedMotion: prefersReduced,
        onSelectProgram: (key) => {
          setFocusKey(key);
        },
        onContextLost: () => {
          setWebglFailed(true);
        },
      });
      controllerRef.current = controller;
      return () => {
        controller.dispose();
        controllerRef.current = null;
      };
    } catch {
      setWebglFailed(true);
      return undefined;
    }
  }, []);

  function handleFocusChange(key: MonumentFocusKey) {
    setFocusKey(key);
    controllerRef.current?.setFocus(key);
  }

  function handleExplodedToggle() {
    const next = !exploded;
    setExploded(next);
    controllerRef.current?.setExploded(next);
  }

  function handleReset() {
    setFocusKey('all');
    setExploded(false);
    controllerRef.current?.resetView();
  }

  return (
    <div
      data-testid="bintang-3d-showcase"
      className="flex h-full flex-col border border-garis bg-kertas-gelap"
    >
      {/* Viewport 3D utama dengan pusat 100% bebas gangguan */}
      <div className="relative min-h-[360px] flex-1 overflow-hidden sm:min-h-[420px]">
        {!webglFailed ? (
          <div
            ref={mountRef}
            className="h-full min-h-[360px] w-full sm:min-h-[420px]"
            aria-label="Visualisasi 3D interaktif tiga pilar program PKBM Bintang"
          />
        ) : (
          <div className="flex h-full min-h-[360px] flex-col items-center justify-center bg-kertas-gelap p-6 text-center sm:min-h-[420px]">
            <BrandLogo size="lg" />
            <p className="mt-4 font-serif text-lg font-semibold text-tinta">
              Tiga Pilar Kesetaraan PKBM Bintang
            </p>
            <p className="mt-1 max-w-sm text-sm text-tinta-redup">
              Pilih program di bawah untuk melihat ringkasan Paket A, Paket B, dan Paket C IPS.
            </p>
          </div>
        )}

        {/* Label judul minimalis di sudut kiri atas (tidak menutupi objek) */}
        <div className="pointer-events-none absolute left-3 top-3 border border-garis bg-kertas/95 px-2.5 py-1 text-xs font-semibold text-ungu">
          Model 3D Pilar Kesetaraan · Geser &amp; Klik Buku
        </div>

        {/* Dok kontrol bawah yang dapat dilipat agar viewport tetap lapang */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center px-3">
          <button
            type="button"
            onClick={() => setHudCollapsed((prev) => !prev)}
            data-testid="3d-hud-toggle"
            className="pointer-events-auto inline-flex min-h-[32px] items-center gap-1 rounded-t-[4px] border border-b-0 border-garis bg-kertas px-3 py-1 text-xs font-semibold text-tinta-redup transition-colors duration-150 hover:text-tinta"
          >
            {hudCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>Tampilkan Kontrol 3D</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>Sembunyikan Kontrol</span>
              </>
            )}
          </button>

          {!hudCollapsed && (
            <div
              data-testid="3d-bottom-dock"
              className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-[4px] border border-garis bg-kertas p-1.5"
            >
              {FOCUS_TABS.map((tab) => {
                const active = focusKey === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    data-testid={`3d-tab-${tab.key}`}
                    onClick={() => handleFocusChange(tab.key)}
                    className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-[4px] px-2.5 py-1 text-xs font-semibold transition-colors duration-150 ${
                      active
                        ? 'bg-hijau text-kertas'
                        : 'bg-kertas-gelap text-tinta hover:bg-garis'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              <span className="mx-0.5 hidden h-5 w-px bg-garis sm:inline-block" aria-hidden="true" />

              <button
                type="button"
                data-testid="3d-btn-explode"
                onClick={handleExplodedToggle}
                aria-pressed={exploded}
                className={`inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap shrink-0 rounded-[4px] px-2.5 py-1 text-xs font-semibold transition-colors duration-150 ${
                  exploded
                    ? 'bg-ungu text-kertas'
                    : 'border border-garis bg-kertas text-tinta hover:bg-kertas-gelap'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{exploded ? 'Rapatkan' : 'Bentang'}</span>
              </button>

              <button
                type="button"
                data-testid="3d-btn-reset"
                onClick={handleReset}
                aria-label="Reset sudut pandang 3D"
                className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap shrink-0 rounded-[4px] border border-garis bg-kertas px-2.5 py-1 text-xs font-semibold text-tinta-redup transition-colors duration-150 hover:text-tinta"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Strip keterangan terstruktur di luar kanvas (anti-AI-slop, mudah dibaca) */}
      <div
        data-testid="3d-info-strip"
        className="border-t border-garis bg-kertas px-4 py-3.5 sm:px-5"
      >
        {activeProgram ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-tinta-redup">
                {activeProgram.jenjang} · Akreditasi {activeProgram.akreditasi} ·{' '}
                {activeProgram.kurikulum}
              </p>
              <p className="mt-0.5 font-serif text-base font-semibold text-tinta">
                {activeProgram.nama}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={`/program/${activeProgram.slug}`}
                className="inline-flex min-h-[38px] items-center whitespace-nowrap rounded-[4px] border border-ungu px-3 py-1.5 text-xs font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
              >
                Detail Program
              </Link>
              <Link
                href={`/daftar?program=${encodeURIComponent(activeProgram.nama)}`}
                className="inline-flex min-h-[38px] items-center whitespace-nowrap rounded-[4px] bg-hijau px-3 py-1.5 text-xs font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
              >
                Daftar
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-tinta-redup">
              Putar model dengan kursor atau klik salah satu buku program (Paket A, B, atau C IPS)
              untuk melihat ringkasannya.
            </p>
            <Link
              href="/program"
              className="whitespace-nowrap text-xs font-semibold text-hijau underline underline-offset-4 hover:text-ungu"
            >
              Jelajahi Kurikulum →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
