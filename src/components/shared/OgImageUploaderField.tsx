'use client';

import { useState, type ChangeEvent } from 'react';

interface OgImageUploaderFieldProps {
  ogImageUrl: string;
  onChange: (nextUrl: string) => void;
  weddingSlugHint?: string;
  coupleLabelHint?: string;
  portalPasscode?: string;
}

type CropFocusMode = 'upper-faces' | 'center';

const TARGET_OG_WIDTH = 1200;
const TARGET_OG_HEIGHT = 630;
const MAX_OG_BYTES = 290 * 1024; // Giữ an toàn dưới 300 KB cho bot Zalo / Facebook Messenger

function buildNormalizedOgFilename(coupleLabelHint?: string): string {
  const base = (coupleLabelHint || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return base ? `og-${base}.jpg` : 'og-anh-bia-chia-se.jpg';
}

function loadFileToImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Không thể giải mã tệp ảnh trên trình duyệt. Vui lòng chọn ảnh JPG hoặc PNG.'));
    };
    img.src = objectUrl;
  });
}

function encodeCanvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Không thể nén ảnh bìa chia sẻ.'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      quality,
    );
  });
}

/**
 * Dùng HTML5 Canvas cắt ảnh sang đúng khung ngang 1200x630 (JPG) và nén dần dưới 300 KB
 * để tránh cắt mất khuôn mặt cô dâu chú rể hoặc lỗi bot Zalo đọc ảnh .webp.
 */
async function processImageToOgJpeg(
  file: File,
  focusMode: CropFocusMode,
): Promise<{ blob: Blob; byteLength: number }> {
  const img = await loadFileToImage(file);
  const canvas = document.createElement('canvas');
  canvas.width = TARGET_OG_WIDTH;
  canvas.height = TARGET_OG_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ xử lý khung vẽ ảnh.');
  }

  // Tô nền sáng ấm trước khi vẽ để ảnh trong suốt (PNG) không bị nền đen khi chuyển JPG
  ctx.fillStyle = '#FAF6F4';
  ctx.fillRect(0, 0, TARGET_OG_WIDTH, TARGET_OG_HEIGHT);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const targetRatio = TARGET_OG_WIDTH / TARGET_OG_HEIGHT;
  const sourceRatio = img.naturalWidth / Math.max(1, img.naturalHeight);

  let sx = 0;
  let sy = 0;
  let sWidth = img.naturalWidth;
  let sHeight = img.naturalHeight;

  if (sourceRatio > targetRatio) {
    // Ảnh quá rộng: cắt hai bên, giữ trung tâm ngang
    sWidth = Math.round(img.naturalHeight * targetRatio);
    sx = Math.round((img.naturalWidth - sWidth) / 2);
  } else {
    // Ảnh dọc hoặc vuông: cắt chiều cao, mặc định giữ phần trên (22% từ đỉnh) để không mất khuôn mặt
    sHeight = Math.round(img.naturalWidth / targetRatio);
    const maxOffset = Math.max(0, img.naturalHeight - sHeight);
    sy = focusMode === 'upper-faces' ? Math.round(maxOffset * 0.22) : Math.round(maxOffset / 2);
  }

  ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, TARGET_OG_WIDTH, TARGET_OG_HEIGHT);

  const qualities = [0.88, 0.82, 0.76, 0.7, 0.62, 0.54, 0.45, 0.38];
  let bestBlob = await encodeCanvasToJpegBlob(canvas, qualities[0]!);

  for (const quality of qualities) {
    bestBlob = await encodeCanvasToJpegBlob(canvas, quality);
    if (bestBlob.size <= MAX_OG_BYTES) {
      return { blob: bestBlob, byteLength: bestBlob.size };
    }
  }

  throw new Error(
    `Ảnh có chi tiết quá phức tạp nên sau khi nén tối đa vẫn vượt ngưỡng 300 KB (${Math.ceil(bestBlob.size / 1024)} KB). Vui lòng chọn ảnh khác gọn hơn.`,
  );
}

/**
 * Khung chọn và tự động tối ưu Ảnh bìa chia sẻ Zalo / Messenger (1200x630 JPG, < 300KB) dùng HTML5 Canvas.
 */
export function OgImageUploaderField({
  ogImageUrl,
  onChange,
  weddingSlugHint = 'thiep-cuoi',
  coupleLabelHint = '',
  portalPasscode,
}: OgImageUploaderFieldProps) {
  const [focusMode, setFocusMode] = useState<CropFocusMode>('upper-faces');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setErrorMessage(null);
    setStatusMessage('Đang cắt khung 1200x630 và nén JPG dưới 300 KB...');
    setIsProcessing(true);

    try {
      const { blob, byteLength } = await processImageToOgJpeg(file, focusMode);
      const seoFilename = buildNormalizedOgFilename(coupleLabelHint || weddingSlugHint);

      const formData = new FormData();
      formData.append('file', blob, seoFilename);
      formData.append('media_kind', 'og');
      formData.append('wedding_slug', weddingSlugHint);
      if (portalPasscode) {
        formData.append('portal_passcode', portalPasscode);
      }
      formData.append('custom_filename', seoFilename);

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      const body = (await res.json()) as {
        url?: string;
        storage_path?: string;
        error?: string;
      };

      if (!res.ok || !body.url) {
        setErrorMessage(body.error || 'Chưa thể tải ảnh bìa chia sẻ lên hệ thống.');
        setStatusMessage(null);
        return;
      }

      onChange(body.url);
      setStatusMessage(
        `Đã chuẩn hóa xong ${seoFilename} (1200x630 JPG, ${Math.round(byteLength / 1024)} KB) và lưu công khai với bộ nhớ đệm dài hạn.`,
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể xử lý ảnh bìa chia sẻ lúc này.',
      );
      setStatusMessage(null);
    } finally {
      setIsProcessing(false);
      event.target.value = '';
    }
  }

  return (
    <div className="rounded-2xl border border-black/10 bg-[#FAF8F5] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-[#2D2426]">
            Ảnh bìa xem trước khi gửi link Zalo &amp; Messenger (Tùy chọn)
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[#2D2426]/70">
            Tự động cắt sang tỉ lệ ngang chuẩn 1200x630, chuyển định dạng JPG và nén gọn dưới 300 KB
            ngay trên trình duyệt để bot Zalo hiển thị sắc nét, không bị cắt mất khuôn mặt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={focusMode}
            onChange={(e) => setFocusMode(e.target.value as CropFocusMode)}
            className="rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
            aria-label="Vùng ưu tiên khi cắt ảnh ngang"
          >
            <option value="upper-faces">Ưu tiên giữ khuôn mặt (nửa trên)</option>
            <option value="center">Căn đều chính giữa ảnh</option>
          </select>

          <label
            className={`inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-2 text-xs font-semibold text-white transition ${
              isProcessing ? 'cursor-not-allowed bg-black/35' : 'bg-[#8C3B4A] hover:opacity-90'
            }`}
          >
            <span>{isProcessing ? 'Đang chuẩn hóa...' : 'Chọn & cắt ảnh chia sẻ'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic"
              disabled={isProcessing}
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {ogImageUrl && (
        <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center">
          <div className="aspect-[1200/630] w-full max-w-[260px] shrink-0 overflow-hidden rounded-xl border border-black/10 bg-[#FAF6F4]">
            <img
              src={ogImageUrl}
              alt="Ảnh bìa chia sẻ Zalo 1200x630"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-2 text-xs">
            <p className="font-semibold text-[#2D2426]">
              Đang áp dụng ảnh bìa chia sẻ chuẩn 1200x630 (.jpg)
            </p>
            <p className="break-all text-[11px] text-[#2D2426]/65">{ogImageUrl}</p>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setStatusMessage(null);
              }}
              className="rounded-full border border-red-200 px-3.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-50"
            >
              Xóa ảnh bìa riêng (dùng khung tự động)
            </button>
          </div>
        </div>
      )}

      {statusMessage && (
        <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-900">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
