'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

type PreviewDevicePresetId = 'compact-375' | 'standard-390';

interface PreviewDevicePreset {
  id: PreviewDevicePresetId;
  label: string;
  viewportWidth: number;
  viewportHeight: number;
}

const PREVIEW_DEVICE_PRESETS: Record<PreviewDevicePresetId, PreviewDevicePreset> = {
  'compact-375': {
    id: 'compact-375',
    label: 'Cỡ nhỏ 375px',
    viewportWidth: 375,
    viewportHeight: 812,
  },
  'standard-390': {
    id: 'standard-390',
    label: 'Cỡ chuẩn 390px',
    viewportWidth: 390,
    viewportHeight: 844,
  },
};

const PHONE_BEZEL_HORIZONTAL_EXTRA = 24;
const PHONE_BEZEL_VERTICAL_EXTRA = 68;

interface StudioPhonePreviewPaneProps {
  iframeRef: RefObject<HTMLIFrameElement | null>;
  previewUrl: string;
  isIframeReady: boolean;
  /** Trạng thái bật/tắt màn hình chờ phong bì trong khung xem trước (false = bỏ qua để chỉnh nhanh bên dưới). */
  showSplash: boolean;
  onToggleShowSplash: (nextShowSplash: boolean) => void;
  onReplayAnimations: () => void;
  onIframeLoad: () => void;
}

/**
 * Khung điện thoại xem trước bên phải của Xưởng thiết kế:
 * - Đặt iframe /admin/studio/preview trong khung tỉ lệ điện thoại (375x812 / 390x844).
 * - Tự động co giãn tỉ lệ (transform: scale) theo chiều cao và chiều rộng màn hình máy tính
 *   để hiển thị trọn vẹn khung máy không bị cắt đáy trên laptop 13-14 inch.
 */
export function StudioPhonePreviewPane({
  iframeRef,
  previewUrl,
  isIframeReady,
  showSplash,
  onToggleShowSplash,
  onReplayAnimations,
  onIframeLoad,
}: StudioPhonePreviewPaneProps) {
  const [devicePreset, setDevicePreset] = useState<PreviewDevicePresetId>('compact-375');
  const [scale, setScale] = useState(0.76);

  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const cardTopRef = useRef<HTMLDivElement | null>(null);

  const preset = PREVIEW_DEVICE_PRESETS[devicePreset];
  const rawBezelWidth = preset.viewportWidth + PHONE_BEZEL_HORIZONTAL_EXTRA;
  const rawBezelHeight = preset.viewportHeight + PHONE_BEZEL_VERTICAL_EXTRA;

  useEffect(() => {
    function recalculateScale() {
      if (typeof window === 'undefined') {
        return;
      }

      const hostWidth = stageHostRef.current?.clientWidth ?? rawBezelWidth;
      const topBarHeight = cardTopRef.current?.offsetHeight ?? 150;

      // Chừa khoảng dính top-6 (24px), đệm card trên/dưới (40px) và mép an toàn đáy màn hình (24px)
      const reservedVerticalSpace = topBarHeight + 88;
      const availableHeight = Math.max(360, window.innerHeight - reservedVerticalSpace);
      const availableWidth = Math.max(260, hostWidth);

      const scaleByHeight = availableHeight / rawBezelHeight;
      const scaleByWidth = availableWidth / rawBezelWidth;
      const nextScale = Math.max(0.45, Math.min(1, scaleByHeight, scaleByWidth));

      setScale((prev) => (Math.abs(prev - nextScale) < 0.005 ? prev : Number(nextScale.toFixed(3))));
    }

    recalculateScale();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => recalculateScale())
        : null;

    if (resizeObserver) {
      if (stageHostRef.current) {
        resizeObserver.observe(stageHostRef.current);
      }
      if (cardTopRef.current) {
        resizeObserver.observe(cardTopRef.current);
      }
    }

    window.addEventListener('resize', recalculateScale);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', recalculateScale);
    };
  }, [rawBezelWidth, rawBezelHeight]);

  const scaledHeightPx = Math.round(rawBezelHeight * scale);
  const scaledWidthPx = Math.round(rawBezelWidth * scale);
  const scalePercent = Math.round(scale * 100);

  return (
    <div className="lg:col-span-5">
      <div className="sticky top-4 flex flex-col items-center rounded-2xl border border-site-line bg-site-surface p-4 shadow-sm sm:p-5">
        <div ref={cardTopRef} className="w-full space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-site-accent-text">
              Xem Trước Trực Tiếp
            </p>
            <span className="rounded-full bg-site-surface-soft px-2.5 py-1 text-xs font-medium text-site-muted">
              {preset.viewportWidth} x {preset.viewportHeight} ({scalePercent}%)
            </span>
          </div>

          {/* Thanh công cụ điều khiển khung xem trước */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-site-line bg-site-surface-soft px-3 py-2.5">
            {/* Bộ chọn kích thước nhanh */}
            <div
              role="group"
              aria-label="Chọn kích thước màn hình xem trước"
              className="inline-flex rounded-full border border-site-line bg-site-surface p-0.5"
            >
              {(Object.keys(PREVIEW_DEVICE_PRESETS) as PreviewDevicePresetId[]).map((presetId) => {
                const item = PREVIEW_DEVICE_PRESETS[presetId];
                const isActive = devicePreset === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    onClick={() => setDevicePreset(presetId)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-1 ${
                      isActive
                        ? 'bg-site-accent text-site-accent-ink'
                        : 'text-site-muted hover:text-site-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Công tắc Xem màn hình chờ */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={showSplash}
                onClick={() => onToggleShowSplash(!showSplash)}
                className="inline-flex items-center gap-2 rounded-full border border-site-line bg-site-surface px-2.5 py-1 text-xs font-medium text-site-ink transition hover:border-site-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-1"
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition ${
                    showSplash ? 'bg-site-accent' : 'bg-site-line-strong'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 rounded-full bg-white transition-transform ${
                      showSplash ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
                <span>Xem màn hình chờ</span>
              </button>

              {/* Nút Chạy lại hiệu ứng */}
              <button
                type="button"
                disabled={!isIframeReady}
                onClick={onReplayAnimations}
                className="rounded-full border border-site-accent/40 bg-site-surface px-3 py-1 text-xs font-semibold text-site-accent-text transition hover:bg-site-accent hover:text-site-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-accent focus-visible:ring-offset-1 disabled:opacity-45"
              >
                Chạy lại hiệu ứng
              </button>
            </div>
          </div>
        </div>

        {/* Sân khấu tự co giãn giữ đúng chiều cao thực tế sau thu phóng */}
        <div
          ref={stageHostRef}
          className="mt-3 flex w-full items-start justify-center overflow-hidden"
          style={{ height: `${scaledHeightPx}px` }}
        >
          <div
            style={{
              width: `${scaledWidthPx}px`,
              height: `${scaledHeightPx}px`,
            }}
            className="flex justify-center"
          >
            <div
              style={{
                width: `${rawBezelWidth}px`,
                height: `${rawBezelHeight}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top center',
              }}
              className="shrink-0 rounded-[2.6rem] border-[6px] border-phone-frame bg-phone-frame p-1.5 shadow-xl"
            >
              <div className="mx-auto mb-2 flex w-20 items-center justify-center gap-1.5 rounded-full bg-phone-notch py-1">
                <span className="h-1 w-8 rounded-full bg-white/25" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
              </div>

              <div
                style={{
                  width: `${preset.viewportWidth}px`,
                  height: `${preset.viewportHeight}px`,
                }}
                className="overflow-hidden rounded-[2rem] bg-white"
              >
                <iframe
                  ref={iframeRef}
                  src={previewUrl}
                  onLoad={onIframeLoad}
                  title="Khung xem trước thiệp cưới trong Xưởng"
                  className="h-full w-full border-0 bg-white"
                />
              </div>

              <div className="mx-auto mt-2.5 h-1 w-24 rounded-full bg-white/30" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
