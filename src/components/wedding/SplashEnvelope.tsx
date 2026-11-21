'use client';

import { useState } from 'react';
import { ViewportAnimationPause } from '@/components/shared/ViewportAnimationPause';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { TemplateStyleCategory } from '@/types/template.types';
import { SealCrestIcon } from './ButtonIcons';

interface SplashEnvelopeProps {
  groomName: string;
  brideName: string;
  guestName: string;
  solarDate: string;
  lunarDate: string;
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
  onOpen: () => void;
}

/**
 * Màn hình chờ dạng phong bì và con dấu sáp.
 * Không chờ tệp âm thanh tải xong mới cho mở thiệp để tránh treo hiệu ứng trên trình duyệt In-App.
 */
export function SplashEnvelope({
  groomName,
  brideName,
  guestName,
  solarDate,
  lunarDate,
  theme,
  styleCategory,
  onOpen,
}: SplashEnvelopeProps) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenClick = () => {
    if (isOpening) {
      return;
    }
    setIsOpening(true);
    // Gọi trực tiếp hàm phát nhạc trong sự kiện onClick để hợp lệ chính sách trình duyệt
    onOpen();
  };

  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';

  return (
    <div
      className={`fixed inset-0 z-50 flex min-h-[100dvh] items-center justify-center overflow-y-auto overscroll-contain p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-all duration-700 ${
        isOpening ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
      style={{
        backgroundColor: isTraditional ? '#5A1016' : theme.background_color,
        color: isTraditional ? '#FFF7EC' : theme.text_color,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Màn hình chờ mở thiệp cưới"
    >
      <div
        className={`relative w-full max-w-md px-7 py-10 text-center shadow-2xl transition-all duration-700 ${
          isOpening ? '-translate-y-4 scale-[1.03]' : 'translate-y-0 scale-100'
        } ${
          isTraditional
            ? 'border-2 border-[#D4AF37]/70 bg-[#72141D]'
            : isMinimalist
              ? 'border border-[#D8D4CB] bg-[#FAFAF8]'
              : 'rounded-2xl border bg-white/95'
        }`}
        style={{
          borderColor: isTraditional ? '#D4AF37' : `${theme.primary_color}45`,
        }}
      >
        {isTraditional && (
          <div className="pointer-events-none absolute inset-3 border border-[#D4AF37]/40" />
        )}

        <p
          className="text-xs uppercase tracking-[0.28em]"
          style={{
            color: isTraditional ? '#F2D28B' : theme.primary_color,
          }}
        >
          Thiệp Mời Hôn Lễ
        </p>

        <h1
          className="mt-5 text-3xl font-semibold tracking-wide sm:text-4xl"
          style={{
            fontFamily:
              isTraditional
                ? 'var(--font-cormorant), Georgia, serif'
                : isMinimalist
                  ? 'var(--font-lora), Georgia, serif'
                  : 'var(--font-playfair), Georgia, serif',
          }}
        >
          {groomName}
          <span
            className="mx-3 inline-block text-xl font-normal italic"
            style={{ color: isTraditional ? '#F2D28B' : theme.primary_color }}
          >
            &amp;
          </span>
          {brideName}
        </h1>

        <div
          className="mx-auto my-6 h-px w-24"
          style={{ backgroundColor: isTraditional ? '#D4AF37' : `${theme.primary_color}55` }}
        />

        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-[0.2em] opacity-75">Trân trọng kính mời</p>
          <p
            className="break-words text-xl font-medium"
            style={{
              color: isTraditional ? '#FFF3DC' : theme.text_color,
            }}
          >
            {guestName}
          </p>
        </div>

        <div className="mt-5 space-y-1 text-xs opacity-80">
          <p>{solarDate}</p>
          <p>{lunarDate}</p>
        </div>

        <ViewportAnimationPause className="mt-8 flex flex-col items-center">
          <button
            type="button"
            onClick={handleOpenClick}
            className="group relative flex h-24 w-24 animate-seal-pulse select-none flex-col items-center justify-center rounded-full shadow-lg transition-transform duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{
              backgroundColor: isTraditional ? '#B8860B' : theme.primary_color,
              color: '#FFFFFF',
            }}
            aria-label="Chạm vào con dấu để mở thiệp và phát nhạc"
          >
            <span
              className="pointer-events-none absolute inset-1.5 rounded-full border border-white/45"
              aria-hidden="true"
            />
            <SealCrestIcon className="h-6 w-6 transition-transform duration-300 group-hover:-translate-y-0.5" />
            <span className="mt-1 text-[10px] font-medium uppercase tracking-widest">
              Mở thiệp
            </span>
          </button>
          <p className="mt-4 select-none text-xs opacity-70">
            Chạm vào con dấu để mở thiệp và thưởng thức âm nhạc
          </p>
        </ViewportAnimationPause>
      </div>
    </div>
  );
}
