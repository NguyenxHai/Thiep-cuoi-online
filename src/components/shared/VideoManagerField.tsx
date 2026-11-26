'use client';

import { useRef, useState } from 'react';
import {
  MAX_VIDEO_BYTES,
  MAX_VIDEO_DURATION_SECONDS,
} from '@/config/media-limits';

export interface VideoManagerValue {
  video_url: string | null;
  video_title: string;
  video_duration_seconds: number | null;
}

interface VideoManagerFieldProps {
  weddingSlug?: string;
  value: VideoManagerValue;
  onChange: (next: VideoManagerValue) => void;
  disabled?: boolean;
}

function readLocalVideoDurationSeconds(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const videoEl = document.createElement('video');
    videoEl.preload = 'metadata';

    const cleanup = () => {
      URL.revokeObjectURL(objectUrl);
      videoEl.removeAttribute('src');
      videoEl.load();
    };

    videoEl.onloadedmetadata = () => {
      const duration = videoEl.duration;
      cleanup();
      if (!Number.isFinite(duration) || duration <= 0) {
        reject(new Error('Không đọc được thời lượng video.'));
        return;
      }
      resolve(Number(duration.toFixed(1)));
    };

    videoEl.onerror = () => {
      cleanup();
      reject(new Error('Tệp video không hợp lệ hoặc trình duyệt không đọc được.'));
    };

    videoEl.src = objectUrl;
  });
}

/**
 * Bộ tải lên video kỷ niệm dưới 30 giây dành riêng cho Quản trị viên.
 */
export function VideoManagerField({
  weddingSlug,
  value,
  onChange,
  disabled = false,
}: VideoManagerFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setErrorMessage(null);

    if (file.size > MAX_VIDEO_BYTES) {
      setErrorMessage(
        `Video vượt quá dung lượng tối đa ${Math.round(MAX_VIDEO_BYTES / (1024 * 1024))} MB.`,
      );
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isAllowedExt =
      lowerName.endsWith('.mp4') || lowerName.endsWith('.webm') || lowerName.endsWith('.mov');
    const isAllowedType =
      file.type === 'video/mp4' ||
      file.type === 'video/webm' ||
      file.type === 'video/quicktime' ||
      isAllowedExt;

    if (!isAllowedType) {
      setErrorMessage('Chỉ hỗ trợ định dạng video MP4, WebM hoặc MOV.');
      return;
    }

    setIsUploading(true);
    try {
      const durationSeconds = await readLocalVideoDurationSeconds(file);
      if (durationSeconds > MAX_VIDEO_DURATION_SECONDS) {
        setErrorMessage(
          `Video dài ${durationSeconds} giây, vượt quá giới hạn tối đa ${MAX_VIDEO_DURATION_SECONDS} giây.`,
        );
        return;
      }

      const mimeType = file.type || (lowerName.endsWith('.webm') ? 'video/webm' : 'video/mp4');
      const ticketRes = await fetch('/api/media/video-upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mime_type: mimeType,
          content_type: mimeType,
          size_bytes: file.size,
          duration_seconds: durationSeconds,
          wedding_slug: weddingSlug?.trim() || 'custom-vip',
        }),
      });

      const ticketJson = (await ticketRes.json().catch(() => null)) as {
        mode?: 'signed' | 'signed_supabase' | 'local' | 'local_fallback';
        upload_url?: string;
        public_url?: string;
        error?: string;
      } | null;

      if (!ticketRes.ok || !ticketJson?.upload_url) {
        setErrorMessage(ticketJson?.error || 'Không thể khởi tạo phiên tải video.');
        return;
      }

      let finalUrl = '';
      if (
        (ticketJson.mode === 'signed' || ticketJson.mode === 'signed_supabase') &&
        ticketJson.public_url
      ) {
        const putRes = await fetch(ticketJson.upload_url, {
          method: 'PUT',
          headers: {
            'Content-Type': mimeType,
            'x-upsert': 'false',
          },
          body: file,
        });

        if (!putRes.ok) {
          setErrorMessage('Không thể đẩy tệp video lên kho lưu trữ trực tuyến. Vui lòng thử lại.');
          return;
        }
        finalUrl = ticketJson.public_url;
      } else {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('media_kind', 'video');
        formData.append('wedding_slug', weddingSlug?.trim() || 'custom-vip');
        formData.append('duration_seconds', String(durationSeconds));

        const localRes = await fetch(ticketJson.upload_url, {
          method: 'POST',
          body: formData,
        });
        const localJson = (await localRes.json().catch(() => null)) as {
          url?: string;
          full_url?: string;
          error?: string;
        } | null;

        const uploadedUrl = localJson?.url || localJson?.full_url;
        if (!localRes.ok || !uploadedUrl) {
          setErrorMessage(localJson?.error || 'Không thể lưu video tải lên.');
          return;
        }
        finalUrl = uploadedUrl;
      }

      onChange({
        video_url: finalUrl,
        video_title: value.video_title.trim() || 'Khoảnh khắc đáng nhớ',
        video_duration_seconds: durationSeconds,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Có lỗi xảy ra khi kiểm tra và tải lên video.',
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-stone-900">
            Video kỷ niệm dưới {MAX_VIDEO_DURATION_SECONDS} giây (chỉ quản trị viên gắn giúp khách)
          </p>
          <p className="text-xs text-stone-600">
            Hỗ trợ MP4, WebM, MOV, tối đa {MAX_VIDEO_DURATION_SECONDS} giây và{' '}
            {Math.round(MAX_VIDEO_BYTES / (1024 * 1024))} MB. Video hiển thị ngay trên phần gửi lời chúc.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
          onChange={handleFileChange}
          disabled={disabled || isUploading}
          className="hidden"
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={disabled || isUploading}
            onClick={() => inputRef.current?.click()}
            className="rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
          >
            {isUploading
              ? 'Đang tải video...'
              : value.video_url
                ? 'Đổi video khác'
                : 'Chọn video từ máy'}
          </button>

          {value.video_url && (
            <button
              type="button"
              disabled={disabled || isUploading}
              onClick={() =>
                onChange({
                  video_url: null,
                  video_title: value.video_title,
                  video_duration_seconds: null,
                })
              }
              className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
            >
              Gỡ video
            </button>
          )}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-stone-700">
          Tiêu đề khối video (hiển thị trên thiệp)
        </label>
        <input
          type="text"
          value={value.video_title}
          disabled={disabled || isUploading}
          maxLength={120}
          placeholder="Ví dụ: Khoảnh khắc đáng nhớ"
          onChange={(e) =>
            onChange({
              ...value,
              video_title: e.target.value,
            })
          }
          className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-stone-500"
        />
      </div>

      {errorMessage && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {errorMessage}
        </p>
      )}

      {value.video_url && (
        <div className="space-y-2 rounded-lg border border-stone-200 bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
            <span>Xem trước video sẽ gắn trên thiệp</span>
            {typeof value.video_duration_seconds === 'number' && (
              <span className="font-medium text-stone-800">
                Thời lượng: {value.video_duration_seconds} giây
              </span>
            )}
          </div>
          <video
            src={value.video_url}
            controls
            playsInline
            preload="metadata"
            className="max-h-60 w-full rounded-lg bg-black object-contain"
          />
        </div>
      )}
    </div>
  );
}
