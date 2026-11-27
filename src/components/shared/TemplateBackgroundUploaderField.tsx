'use client';

import { useId, useRef, useState, type ChangeEvent } from 'react';
import { Button, Card, Notice } from '@/components/ui';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

interface TemplateBackgroundUploaderFieldProps {
  /** Đường dẫn tương đối background_path hiện đang chọn trên biểu mẫu Studio. */
  backgroundPath: string;
  /** Đường dẫn background_path đang được lưu chính thức trong cơ sở dữ liệu (tuyệt đối không xóa trước khi bấm Lưu). */
  persistedBackgroundPath?: string | null;
  onChange: (nextPath: string, previewUrl?: string | null) => void;
  templateSlugHint?: string;
}

const MAX_TARGET_WIDTHS = [1200, 1080] as const;
const MAX_VERTICAL_HEIGHT = 2800;
const MAX_CLIENT_WEBP_BYTES = 248 * 1024; // Đảm bảo < 250 KB
const WEBP_QUALITY_STEPS = [0.86, 0.78, 0.7, 0.62, 0.54, 0.46, 0.38] as const;

function buildNormalizedWebpFilename(slugHint?: string): string {
  const base = (slugHint || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  return base ? `nen-${base}.webp` : 'nen-thiep-mau.webp';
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
      reject(
        new Error(
          'Không thể đọc tệp ảnh trên trình duyệt. Vui lòng chọn ảnh định dạng WebP, JPG hoặc PNG.',
        ),
      );
    };
    img.src = objectUrl;
  });
}

function encodeCanvasToWebpBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Trình duyệt không hỗ trợ xuất ảnh định dạng WebP.'));
          return;
        }
        if (blob.type !== 'image/webp') {
          reject(new Error('Trình duyệt hiện tại chưa hỗ trợ mã hóa WebP trên Canvas.'));
          return;
        }
        resolve(blob);
      },
      'image/webp',
      quality,
    );
  });
}

/**
 * Thu nhỏ ảnh phông nền bằng HTML5 Canvas về chiều rộng tối đa 1080px–1200px
 * (giữ nguyên tỉ lệ khung hình, tránh ép ảnh 4000px gây vỡ hạt) rồi nén sang WebP đạt < 250 KB.
 */
async function processBackgroundToWebp(
  file: File,
): Promise<{ blob: Blob; byteLength: number; width: number; height: number }> {
  const img = await loadFileToImage(file);
  const naturalW = Math.max(1, img.naturalWidth);
  const naturalH = Math.max(1, img.naturalHeight);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ xử lý khung vẽ ảnh.');
  }

  let bestResult: { blob: Blob; byteLength: number; width: number; height: number } | null = null;

  for (const widthCap of MAX_TARGET_WIDTHS) {
    let targetWidth = Math.min(naturalW, widthCap);
    let targetHeight = Math.max(1, Math.round((naturalH / naturalW) * targetWidth));

    if (targetHeight > MAX_VERTICAL_HEIGHT) {
      targetHeight = MAX_VERTICAL_HEIGHT;
      targetWidth = Math.max(1, Math.round((naturalW / naturalH) * targetHeight));
    }

    canvas.width = targetWidth;
    canvas.height = targetHeight;
    ctx.clearRect(0, 0, targetWidth, targetHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    for (const quality of WEBP_QUALITY_STEPS) {
      const blob = await encodeCanvasToWebpBlob(canvas, quality);
      bestResult = { blob, byteLength: blob.size, width: targetWidth, height: targetHeight };
      if (blob.size <= MAX_CLIENT_WEBP_BYTES) {
        return bestResult;
      }
    }
  }

  const finalKb = bestResult ? Math.ceil(bestResult.byteLength / 1024) : 0;
  throw new Error(
    `Ảnh phông nền quá phức tạp nên sau khi thu nhỏ và nén WebP vẫn vượt ngưỡng 250 KB (${finalKb} KB). Vui lòng chọn ảnh có họa tiết thoáng hơn.`,
  );
}

/**
 * Thành phần tải ảnh phông nền dành riêng cho Studio thiết kế mẫu (tách biệt hoàn toàn khỏi OgImageUploaderField JPG 1200x630):
 * - Thu nhỏ bề rộng tối đa 1080px–1200px và nén sang WebP < 250 KB trước khi gửi lên máy chủ.
 * - Chỉ xóa ngay các tệp tạm mới tải lên trong phiên hiện tại chưa lưu; bảo toàn nguyên vẹn đường dẫn đang lưu trong kho dữ liệu.
 */
export function TemplateBackgroundUploaderField({
  backgroundPath,
  persistedBackgroundPath = null,
  onChange,
  templateSlugHint = 'mau-studio',
}: TemplateBackgroundUploaderFieldProps) {
  const inputId = useId();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sessionTempPaths, setSessionTempPaths] = useState<string[]>([]);
  const [previewOverrideUrl, setPreviewOverrideUrl] = useState<string | null>(null);

  const sessionTempSetRef = useRef<Set<string>>(new Set());

  async function tryDeleteSessionTempFile(pathToRemove: string) {
    if (!pathToRemove || pathToRemove === persistedBackgroundPath) {
      return;
    }
    if (!sessionTempSetRef.current.has(pathToRemove)) {
      return;
    }

    try {
      await fetch('/api/media/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storage_path: pathToRemove }),
      });
    } catch {
      // Bỏ qua lỗi dọn tệp tạm ngoài ý muốn để không làm gián đoạn thao tác thiết kế
    } finally {
      sessionTempSetRef.current.delete(pathToRemove);
      setSessionTempPaths(Array.from(sessionTempSetRef.current));
    }
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setErrorMessage(null);
    setStatusMessage('Đang thu nhỏ kích thước (tối đa 1200px) và nén sang WebP dưới 250 KB...');
    setIsProcessing(true);

    try {
      const { blob, byteLength, width, height } = await processBackgroundToWebp(file);
      const normalizedFilename = buildNormalizedWebpFilename(templateSlugHint);

      const formData = new FormData();
      formData.append('file', blob, normalizedFilename);
      formData.append('media_kind', 'template_background');
      formData.append('wedding_slug', templateSlugHint || 'mau-studio');
      formData.append('custom_filename', normalizedFilename);

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      const body = (await res.json()) as {
        url?: string;
        storage_path?: string | null;
        error?: string;
      };

      if (!res.ok || !body.storage_path) {
        setErrorMessage(body.error || 'Chưa thể tải ảnh phông nền mẫu lên hệ thống.');
        setStatusMessage(null);
        return;
      }

      const previousPath = backgroundPath.trim();
      sessionTempSetRef.current.add(body.storage_path);
      setSessionTempPaths(Array.from(sessionTempSetRef.current));

      if (
        previousPath &&
        previousPath !== body.storage_path &&
        previousPath !== persistedBackgroundPath &&
        sessionTempSetRef.current.has(previousPath)
      ) {
        void tryDeleteSessionTempFile(previousPath);
      }

      setPreviewOverrideUrl(body.url ?? null);
      onChange(body.storage_path, body.url ?? null);
      setStatusMessage(
        `Đã tối ưu và tải xong ảnh phông nền WebP (${width}x${height}px, ${Math.round(
          byteLength / 1024,
        )} KB) vào thư mục nháp.`,
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể xử lý ảnh phông nền lúc này.',
      );
      setStatusMessage(null);
    } finally {
      setIsProcessing(false);
      event.target.value = '';
    }
  }

  async function handleRemoveSelectedBackground() {
    const currentPath = backgroundPath.trim();
    if (!currentPath) {
      return;
    }

    const isUnsavedSessionTemp =
      currentPath !== persistedBackgroundPath && sessionTempSetRef.current.has(currentPath);

    if (isUnsavedSessionTemp) {
      await tryDeleteSessionTempFile(currentPath);
      setStatusMessage('Đã xóa tệp ảnh nháp tạm thời vừa tải lên trong phiên làm việc.');
    } else {
      setStatusMessage(
        'Đã gỡ ảnh phông nền trên biểu mẫu. Tệp ảnh cũ đang lưu vẫn được giữ an toàn cho tới khi bạn bấm Lưu.',
      );
    }

    setPreviewOverrideUrl(null);
    setErrorMessage(null);
    onChange('', null);
  }

  const resolvedPreviewSrc =
    previewOverrideUrl || resolveTemplateAssetPublicUrl(backgroundPath) || null;
  const isCurrentUnsavedTemp =
    Boolean(backgroundPath) &&
    backgroundPath !== persistedBackgroundPath &&
    sessionTempPaths.includes(backgroundPath);

  return (
    <Card variant="soft" className="border border-site-line">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-site-ink">
            Ảnh phông nền mẫu thiết kế (Chuẩn WebP &lt; 250 KB)
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-site-muted">
            Tự động thu nhỏ bề rộng tối đa 1080px–1200px trên trình duyệt và nén định dạng WebP gọn
            nhẹ (hoàn toàn tách biệt với ảnh bìa chia sẻ Zalo JPG 1200x630).
          </p>
        </div>

        <label
          htmlFor={inputId}
          className={`inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full px-4 py-2 text-xs font-semibold text-site-accent-ink transition focus-within:ring-2 focus-within:ring-site-accent focus-within:ring-offset-2 ${
            isProcessing ? 'cursor-not-allowed bg-site-line-strong' : 'bg-site-accent hover:opacity-90'
          }`}
        >
          <span>{isProcessing ? 'Đang nén WebP...' : 'Chọn & tối ưu ảnh nền'}</span>
          <input
            id={inputId}
            type="file"
            accept="image/webp,image/jpeg,image/png"
            disabled={isProcessing}
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>
      </div>

      {backgroundPath && (
        <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-site-line bg-site-surface p-4 sm:flex-row sm:items-center">
          <div className="aspect-[3/4] w-full max-w-[140px] shrink-0 overflow-hidden rounded-xl border border-site-line bg-site-surface-soft">
            {resolvedPreviewSrc ? (
              <img
                src={resolvedPreviewSrc}
                alt="Xem trước ảnh phông nền mẫu thiệp"
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>

          <div className="min-w-0 flex-1 space-y-2 text-xs">
            <p className="font-semibold text-site-ink">
              {isCurrentUnsavedTemp
                ? 'Ảnh nền nháp mới tải lên (chưa lưu chính thức)'
                : 'Ảnh nền đang gắn với mẫu thiết kế'}
            </p>
            <p className="text-xs text-site-muted">
              Tệp hiện tại: {backgroundPath.split('/').pop() || 'Ảnh phông nền'}
            </p>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleRemoveSelectedBackground}
            >
              {isCurrentUnsavedTemp ? 'Xóa tệp tạm vừa tải' : 'Gỡ khỏi biểu mẫu'}
            </Button>
          </div>
        </div>
      )}

      {statusMessage && (
        <Notice variant="success" className="mt-3 text-xs">
          {statusMessage}
        </Notice>
      )}
      {errorMessage && (
        <Notice variant="danger" className="mt-3 text-xs">
          {errorMessage}
        </Notice>
      )}
    </Card>
  );
}
