'use client';

import { useState, type ChangeEvent, type DragEvent } from 'react';
import type { PricingPackageType } from '@/config/pricing-packages';
import type { AlbumPhoto } from '@/types/wedding.types';

interface AlbumManagerFieldProps {
  photos: AlbumPhoto[];
  onChange: (nextPhotos: AlbumPhoto[]) => void;
  packageType: PricingPackageType;
  maxAlbumPhotos: number | null;
  weddingSlugHint?: string;
  portalPasscode?: string;
}

const MAX_CLIENT_PHOTO_BYTES = 5 * 1024 * 1024; // Chặn ngay ở trình duyệt nếu ảnh vượt quá 5 MB

/**
 * Khung quản lý Album ảnh cưới dùng chung cho Admin và Cổng chủ thiệp:
 * - Chặn ảnh vượt quá 5 MB/tấm ngay tại trình duyệt và kiểm tra tiếp phía máy chủ.
 * - Tải ảnh lên Supabase Storage (hoặc lưu tạm cục bộ khi thử nghiệm).
 * - Hỗ trợ xóa lẻ từng tấm, kéo thả sắp xếp thứ tự ảnh và chọn vai trò Ảnh bìa / Ảnh giữa.
 * - Tự động khóa hạn mức số lượng ảnh theo gói dịch vụ (10 ảnh Gói 199k / 30 ảnh Gói 399k).
 */
export function AlbumManagerField({
  photos,
  onChange,
  packageType,
  maxAlbumPhotos,
  weddingSlugHint = 'wedding-album',
  portalPasscode,
}: AlbumManagerFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [manualUrlInput, setManualUrlInput] = useState('');

  const isLimitReached = maxAlbumPhotos !== null && photos.length >= maxAlbumPhotos;

  function reindexPhotos(list: AlbumPhoto[]): AlbumPhoto[] {
    return list.map((item, index) => ({
      ...item,
      order: index,
    }));
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) {
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    const workingList = [...photos];
    const files = Array.from(fileList);

    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        if (!file) {
          continue;
        }
        if (maxAlbumPhotos !== null && workingList.length >= maxAlbumPhotos) {
          setUploadError(
            `Đã đạt giới hạn tối đa ${maxAlbumPhotos} ảnh cưới của gói đang sử dụng. Vui lòng xóa bớt ảnh cũ nếu muốn thay tấm mới.`,
          );
          break;
        }

        if (file.size > MAX_CLIENT_PHOTO_BYTES) {
          setUploadError(
            `Ảnh "${file.name}" vượt quá dung lượng tối đa 5 MB mỗi tấm. Vui lòng nén nhẹ ảnh trước khi tải lên.`,
          );
          continue;
        }

        setUploadStatusText(`Đang tải ảnh ${i + 1}/${files.length}...`);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('media_kind', 'photo');
        formData.append('wedding_slug', weddingSlugHint);
        if (portalPasscode) {
          formData.append('portal_passcode', portalPasscode);
        }
        formData.append('package_type', packageType);
        formData.append('current_photo_count', String(workingList.length));

        const res = await fetch('/api/media/upload', {
          method: 'POST',
          body: formData,
        });

        const body = (await res.json()) as {
          url?: string;
          thumb_url?: string;
          full_url?: string;
          error?: string;
        };

        if (!res.ok || (!body.full_url && !body.url)) {
          setUploadError(body.error || `Tải ảnh ${file.name} chưa thành công.`);
          continue;
        }

        const hasCoverAlready = workingList.some((p) => p.type === 'cover');
        workingList.push({
          url: body.url || body.full_url,
          thumb_url: body.thumb_url || body.url || body.full_url,
          full_url: body.full_url || body.url || body.thumb_url,
          caption: null,
          order: workingList.length,
          type: hasCoverAlready ? 'gallery' : 'cover',
        });
      }

      onChange(reindexPhotos(workingList));
    } catch {
      setUploadError('Quá trình tải ảnh bị gián đoạn. Vui lòng thử lại.');
    } finally {
      setIsUploading(false);
      setUploadStatusText(null);
      event.target.value = '';
    }
  }

  function handleAddManualUrl() {
    const trimmed = manualUrlInput.trim();
    if (!trimmed) {
      return;
    }
    if (!trimmed.startsWith('/') && !/^https?:\/\/.+/i.test(trimmed)) {
      setUploadError('Đường dẫn ảnh phải bắt đầu bằng https:// hoặc /');
      return;
    }
    if (maxAlbumPhotos !== null && photos.length >= maxAlbumPhotos) {
      setUploadError(`Đã đạt giới hạn tối đa ${maxAlbumPhotos} ảnh của gói đang sử dụng.`);
      return;
    }

    setUploadError(null);
    const hasCoverAlready = photos.some((p) => p.type === 'cover');
    const next = reindexPhotos([
      ...photos,
      {
        url: trimmed,
        thumb_url: trimmed,
        full_url: trimmed,
        caption: null,
        order: photos.length,
        type: hasCoverAlready ? 'gallery' : 'cover',
      },
    ]);
    onChange(next);
    setManualUrlInput('');
  }

  function handleDeletePhoto(targetIndex: number) {
    const remaining = photos.filter((_, idx) => idx !== targetIndex);
    const firstRemaining = remaining[0];
    if (firstRemaining && !remaining.some((p) => p.type === 'cover')) {
      remaining[0] = { ...firstRemaining, type: 'cover' };
    }
    onChange(reindexPhotos(remaining));
  }

  function handleSetPhotoRole(targetIndex: number, role: 'cover' | 'gallery') {
    const next = photos.map((item, idx) => {
      if (role === 'cover') {
        if (idx === targetIndex) {
          return { ...item, type: 'cover' as const };
        }
        return item.type === 'cover' ? { ...item, type: 'gallery' as const } : item;
      }
      return idx === targetIndex ? { ...item, type: 'gallery' as const } : item;
    });
    onChange(reindexPhotos(next));
  }

  function handleMoveOrder(fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= photos.length || fromIndex === toIndex) {
      return;
    }
    const next = [...photos];
    const [moved] = next.splice(fromIndex, 1);
    if (!moved) {
      return;
    }
    next.splice(toIndex, 0, moved);
    onChange(reindexPhotos(next));
  }

  function handleDragStart(index: number) {
    setDraggedIndex(index);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
  }

  function handleDrop(targetIndex: number) {
    if (draggedIndex === null) {
      return;
    }
    handleMoveOrder(draggedIndex, targetIndex);
    setDraggedIndex(null);
  }

  return (
    <div className="rounded-2xl border border-black/10 bg-[#FAF8F5] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-[#2D2426]">
            Quản lý Album ảnh cưới (Kéo thả sắp xếp thứ tự)
          </h4>
          <p className="mt-0.5 text-xs text-[#2D2426]/70">
            {maxAlbumPhotos === null
              ? `Đang có ${photos.length} ảnh (${
                  packageType === 'vip'
                    ? 'Gói Premium - Số lượng ảnh tùy chọn không giới hạn'
                    : 'Không giới hạn số ảnh'
                } - Tối đa 5 MB/ảnh)`
              : `Đang có ${photos.length} / ${maxAlbumPhotos} ảnh (${
                  packageType === 'premium' ? 'Hạn mức Gói Nâng cao' : 'Hạn mức Gói Cơ bản'
                } - Tối đa 5 MB/ảnh)`}
          </p>
        </div>

        <label
          className={`inline-flex cursor-pointer items-center justify-center rounded-full px-5 py-2 text-xs font-semibold text-white transition ${
            isLimitReached || isUploading ? 'cursor-not-allowed bg-black/30' : 'bg-[#8C3B4A] hover:opacity-90'
          }`}
        >
          <span>
            {isUploading
              ? uploadStatusText || 'Đang tải lên...'
              : isLimitReached
                ? `Đã đủ ${maxAlbumPhotos}/${maxAlbumPhotos} ảnh`
                : 'Tải ảnh lên'}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            multiple
            disabled={isLimitReached || isUploading}
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>

      {/* Thêm nhanh bằng đường dẫn nếu đã có ảnh sẵn */}
      <div className="mt-4 flex flex-wrap gap-2">
        <input
          type="text"
          value={manualUrlInput}
          onChange={(e) => setManualUrlInput(e.target.value)}
          disabled={isLimitReached}
          placeholder="Hoặc dán đường dẫn ảnh có sẵn (https://... hoặc /assets/...)"
          className="min-w-[240px] flex-1 rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs outline-none focus:border-[#8C3B4A] disabled:bg-black/5"
        />
        <button
          type="button"
          onClick={handleAddManualUrl}
          disabled={isLimitReached}
          className="rounded-xl border border-[#8C3B4A] bg-white px-4 py-2 text-xs font-semibold text-[#8C3B4A] transition hover:bg-[#FFF9FA] disabled:opacity-40"
        >
          Thêm đường dẫn ảnh
        </button>
      </div>

      {uploadError && (
        <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
          {uploadError}
        </p>
      )}

      {photos.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-black/20 bg-white py-8 text-center text-xs text-[#2D2426]/65">
          Chưa có ảnh nào trong album. Hãy tải ảnh lên để chọn Ảnh bìa và sắp xếp thứ tự Ảnh giữa.
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => {
            const previewSrc = photo.thumb_url || photo.url || photo.full_url || '';
            const isCover = photo.type === 'cover';
            const isDragging = draggedIndex === index;

            return (
              <div
                key={`${previewSrc}-${index}`}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(index)}
                onDragEnd={() => setDraggedIndex(null)}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-3 shadow-xs transition ${
                  isDragging ? 'border-[#8C3B4A] opacity-60' : 'border-black/10'
                }`}
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F2ECE6]">
                    <img
                      src={previewSrc}
                      alt={`Ảnh cưới thứ ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#2D2426]">Thứ tự #{index + 1}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        isCover
                          ? 'bg-[#8C3B4A] text-white'
                          : 'bg-[#F3EFEA] text-[#2D2426]/80'
                      }`}
                    >
                      {isCover ? 'Ảnh bìa' : 'Ảnh giữa'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 space-y-2 border-t border-black/5 pt-2.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSetPhotoRole(index, isCover ? 'gallery' : 'cover')}
                      className="rounded-lg border border-black/15 px-2 py-1.5 text-[11px] font-medium text-[#2D2426] transition hover:border-[#8C3B4A] hover:text-[#8C3B4A]"
                    >
                      {isCover ? 'Chuyển ảnh giữa' : 'Đặt ảnh bìa'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(index)}
                      className="rounded-lg border border-red-200 bg-red-50 px-2 py-1.5 text-[11px] font-medium text-red-700 transition hover:bg-red-100"
                    >
                      Xóa tấm này
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveOrder(index, index - 1)}
                      className="rounded-lg bg-[#FAF8F5] px-2 py-1 text-[11px] text-[#2D2426] disabled:opacity-35"
                    >
                      Đưa lên trước
                    </button>
                    <button
                      type="button"
                      disabled={index === photos.length - 1}
                      onClick={() => handleMoveOrder(index, index + 1)}
                      className="rounded-lg bg-[#FAF8F5] px-2 py-1 text-[11px] text-[#2D2426] disabled:opacity-35"
                    >
                      Đưa ra sau
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
