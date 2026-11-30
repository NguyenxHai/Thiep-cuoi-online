'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Button,
  Dialog,
  Field,
  FieldError,
  FieldHint,
  Input,
  Label,
  Notice,
  Select,
} from '@/components/ui';
import type { AdminMusicTrackItem } from '@/services/wedding-music.service';
import type { MusicTrackMoodTag, MusicTrackStatus } from '@/types/database.types';
import { validateMusicUploadFile } from '@/validators/music.validator';
import {
  extractTitleFromMp3Filename,
  formatAudioSizeLabel,
  formatSecondsToMmSs,
  MOOD_TAG_OPTIONS,
  TRACK_STATUS_OPTIONS,
} from './music-library-constants';

interface AdminMusicTrackModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  editingTrack: AdminMusicTrackItem | null;
  onClose: () => void;
  onSaved: (track: AdminMusicTrackItem, mode: 'create' | 'edit') => void;
}

interface UploadUrlApiResponse {
  signedUrl?: string;
  storagePath?: string;
  error?: string;
}

/**
 * Hộp thoại Thêm mới (4 bước tự động) và Chỉnh sửa thông tin bài hát trong Kho nhạc dùng chung.
 */
export function AdminMusicTrackModal({
  open,
  mode,
  editingTrack,
  onClose,
  onSaved,
}: AdminMusicTrackModalProps) {
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [objectPreviewUrl, setObjectPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileWarning, setFileWarning] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [moodTag, setMoodTag] = useState<MusicTrackMoodTag>('romantic');
  const [durationSeconds, setDurationSeconds] = useState<number | null>(null);
  const [defaultStartTime, setDefaultStartTime] = useState<number>(0);
  const [status, setStatus] = useState<MusicTrackStatus>('active');
  const [sortOrder, setSortOrder] = useState<number>(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitPhaseLabel, setSubmitPhaseLabel] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const revokeActiveObjectUrl = useCallback(() => {
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
  }, []);

  // Khởi tạo dữ liệu biểu mẫu mỗi lần mở modal và giải phóng bộ nhớ khi đóng
  useEffect(() => {
    if (!open) {
      if (audioPreviewRef.current) {
        audioPreviewRef.current.pause();
      }
      revokeActiveObjectUrl();
      setObjectPreviewUrl(null);
      setSelectedFile(null);
      setFileError(null);
      setFileWarning(null);
      setFormError(null);
      setSubmitPhaseLabel(null);
      return;
    }

    if (mode === 'edit' && editingTrack) {
      setTitle(editingTrack.title);
      setArtist(editingTrack.artist ?? '');
      setMoodTag(editingTrack.mood_tag ?? 'romantic');
      setDurationSeconds(editingTrack.duration_seconds ?? null);
      setDefaultStartTime(editingTrack.default_start_time ?? 0);
      setStatus(editingTrack.status);
      setSortOrder(editingTrack.sort_order ?? 0);
      setSelectedFile(null);
      setFileError(null);
      setFileWarning(null);
      setFormError(null);
      return;
    }

    setTitle('');
    setArtist('');
    setMoodTag('romantic');
    setDurationSeconds(null);
    setDefaultStartTime(0);
    setStatus('active');
    setSortOrder(0);
    setSelectedFile(null);
    setFileError(null);
    setFileWarning(null);
    setFormError(null);
  }, [open, mode, editingTrack, revokeActiveObjectUrl]);

  // Thu hồi URL tạm khi component bị gỡ bỏ khỏi cây giao diện
  useEffect(() => {
    return () => {
      revokeActiveObjectUrl();
    };
  }, [revokeActiveObjectUrl]);

  const previewAudioSrc =
    mode === 'create' ? objectPreviewUrl : editingTrack?.public_url || null;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0] ?? null;
    setFormError(null);
    setFileError(null);
    setFileWarning(null);

    if (audioPreviewRef.current) {
      audioPreviewRef.current.pause();
    }

    // Giải phóng URL tạm cũ ngay khi đổi file mới
    revokeActiveObjectUrl();
    setObjectPreviewUrl(null);
    setSelectedFile(null);
    setDurationSeconds(null);

    if (!picked) {
      return;
    }

    // Bước 1: Kiểm duyệt định dạng .mp3 và giới hạn dung lượng (chặn >5MB, cảnh báo >2.5MB)
    const validation = validateMusicUploadFile(picked);
    if (!validation.valid) {
      setFileError(validation.error || 'Tệp âm thanh không hợp lệ.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (validation.warning) {
      setFileWarning(validation.warning);
    }

    // Bước 2: Tạo URL tạm đọc thời lượng và cho nghe thử ngay trên trình duyệt
    const nextUrl = URL.createObjectURL(picked);
    activeObjectUrlRef.current = nextUrl;
    setSelectedFile(picked);
    setObjectPreviewUrl(nextUrl);

    if (!title.trim()) {
      setTitle(extractTitleFromMp3Filename(picked.name));
    }
  }

  function handleLoadedMetadata() {
    const audioEl = audioPreviewRef.current;
    if (!audioEl || !Number.isFinite(audioEl.duration) || audioEl.duration <= 0) {
      return;
    }
    setDurationSeconds(Math.max(1, Math.round(audioEl.duration)));
  }

  // Bước 3: Chốt điểm bắt đầu mặc định theo vị trí giây đang phát
  function handleCaptureCurrentSecond() {
    const audioEl = audioPreviewRef.current;
    if (!audioEl) {
      return;
    }
    const captured = Math.max(0, Math.floor(audioEl.currentTime));
    setDefaultStartTime(captured);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Vui lòng nhập tên bài hát.');
      return;
    }

    if (defaultStartTime < 0 || !Number.isFinite(defaultStartTime)) {
      setFormError('Giây bắt đầu mặc định phải từ 0 trở lên.');
      return;
    }

    if (durationSeconds && defaultStartTime >= durationSeconds) {
      setFormError('Giây bắt đầu mặc định cần nhỏ hơn tổng thời lượng của bài hát.');
      return;
    }

    if (mode === 'create' && !selectedFile) {
      setFormError('Vui lòng chọn một tệp âm thanh .mp3 trước khi lưu.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === 'edit' && editingTrack) {
        setSubmitPhaseLabel('Đang lưu thay đổi...');
        const patchRes = await fetch(`/api/admin/music/${encodeURIComponent(editingTrack.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: trimmedTitle,
            artist: artist.trim() || null,
            mood_tag: moodTag,
            duration_seconds: durationSeconds,
            default_start_time: Math.floor(defaultStartTime),
            status,
            sort_order: Number.isFinite(sortOrder) ? Math.floor(sortOrder) : 0,
          }),
        });
        const patchBody = (await patchRes.json()) as {
          track?: AdminMusicTrackItem;
          error?: string;
        };

        if (!patchRes.ok || !patchBody.track) {
          throw new Error(patchBody.error || 'Chưa thể cập nhật thông tin bài hát.');
        }

        onSaved(patchBody.track, 'edit');
        onClose();
        return;
      }

      // Bước 4 (Thêm mới): Xin liên kết tải trực tiếp -> PUT lên bộ nhớ lưu trữ -> Lưu bản ghi
      if (!selectedFile) {
        return;
      }

      setSubmitPhaseLabel('Đang khởi tạo đường dẫn tải tệp...');
      const uploadUrlRes = await fetch('/api/admin/music/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'library',
          fileSize: selectedFile.size,
          contentType: 'audio/mpeg',
        }),
      });
      const uploadUrlBody = (await uploadUrlRes.json()) as UploadUrlApiResponse;

      if (!uploadUrlRes.ok || !uploadUrlBody.signedUrl || !uploadUrlBody.storagePath) {
        throw new Error(uploadUrlBody.error || 'Không thể cấp quyền tải tệp âm thanh.');
      }

      setSubmitPhaseLabel('Đang tải tệp nhạc lên bộ nhớ lưu trữ...');
      const putRes = await fetch(uploadUrlBody.signedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'audio/mpeg',
          'x-upsert': 'false',
        },
        body: selectedFile,
      });

      if (!putRes.ok) {
        throw new Error('Quá trình tải tệp nhạc trực tiếp lên kho lưu trữ không thành công.');
      }

      setSubmitPhaseLabel('Đang hoàn tất lưu thông tin bài hát...');
      const createRes = await fetch('/api/admin/music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: trimmedTitle,
          artist: artist.trim() || null,
          mood_tag: moodTag,
          storage_path: uploadUrlBody.storagePath,
          duration_seconds: durationSeconds,
          default_start_time: Math.floor(defaultStartTime),
          file_size_bytes: selectedFile.size,
          status,
          sort_order: Number.isFinite(sortOrder) ? Math.floor(sortOrder) : 0,
        }),
      });
      const createBody = (await createRes.json()) as {
        track?: AdminMusicTrackItem;
        error?: string;
      };

      if (!createRes.ok || !createBody.track) {
        throw new Error(createBody.error || 'Tệp đã tải lên nhưng chưa thể lưu vào danh sách.');
      }

      onSaved(createBody.track, 'create');
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi lưu bài hát.');
    } finally {
      setIsSubmitting(false);
      setSubmitPhaseLabel(null);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? () => {} : onClose}
      closeOnBackdropClick={!isSubmitting}
      maxWidthClassName="sm:max-w-xl"
      title={mode === 'create' ? 'Thêm bài nhạc cưới mới' : 'Chỉnh sửa bài nhạc'}
      description={
        mode === 'create'
          ? 'Tải lên tệp .mp3 (tối đa 5MB), nghe thử và chốt giây bắt đầu đoạn điệp khúc mặc định.'
          : 'Cập nhật tên hiển thị, thể loại giai điệu hoặc mốc giây bắt đầu phát mặc định.'
      }
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {submitPhaseLabel && (
            <span className="mr-auto text-xs font-medium text-site-muted">
              {submitPhaseLabel}
            </span>
          )}
          <Button type="button" variant="secondary" disabled={isSubmitting} onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button type="submit" form="admin-music-track-form" variant="primary" disabled={isSubmitting}>
            {isSubmitting
              ? 'Đang xử lý...'
              : mode === 'create'
                ? 'Tải lên và lưu bài hát'
                : 'Lưu thay đổi'}
          </Button>
        </div>
      }
    >
      <form id="admin-music-track-form" onSubmit={handleSubmit} className="space-y-4">
        {formError && <Notice variant="danger">{formError}</Notice>}

        {/* Bước 1: Chọn tệp .mp3 khi thêm mới */}
        {mode === 'create' && (
          <Field>
            <Label htmlFor="music-file-input" required>
              Tệp âm thanh (.mp3, tối đa 5MB)
            </Label>
            <input
              ref={fileInputRef}
              id="music-file-input"
              type="file"
              accept="audio/mpeg,.mp3"
              onChange={handleFileChange}
              disabled={isSubmitting}
              className="block w-full cursor-pointer rounded-xl border border-site-line bg-site-bg px-3.5 py-2.5 text-sm text-site-ink file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-site-accent-soft file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-site-accent-soft-text hover:file:opacity-90"
            />
            {selectedFile && !fileError && (
              <FieldHint>
                Đã chọn: {selectedFile.name} ({formatAudioSizeLabel(selectedFile.size)})
                {durationSeconds !== null ? ` — Thời lượng: ${formatSecondsToMmSs(durationSeconds)}` : ''}
              </FieldHint>
            )}
            {fileError && <FieldError>{fileError}</FieldError>}
            {fileWarning && (
              <Notice variant="warning" className="mt-2">
                {fileWarning} Khuyến nghị nén ở mức 128kbps để tiết kiệm băng thông khi khách mở thiệp.
              </Notice>
            )}
          </Field>
        )}

        {/* Bước 2 & 3: Trình nghe thử + Nút chốt giây đang phát */}
        {previewAudioSrc && (
          <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface-soft p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-site-muted">
                Nghe thử &amp; Chọn điểm bắt đầu (điệp khúc)
              </p>
              {durationSeconds !== null && (
                <span className="text-xs font-medium text-site-ink">
                  Tổng thời lượng: {formatSecondsToMmSs(durationSeconds)} ({durationSeconds} giây)
                </span>
              )}
            </div>

            <audio
              ref={audioPreviewRef}
              controls
              src={previewAudioSrc}
              onLoadedMetadata={handleLoadedMetadata}
              className="w-full"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleCaptureCurrentSecond}
              >
                Lấy giây đang phát
              </Button>
              <span className="text-xs text-site-muted">
                Điểm bắt đầu hiện tại: <strong className="text-site-ink">{defaultStartTime} giây</strong> ({formatSecondsToMmSs(defaultStartTime)})
              </span>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <Label htmlFor="music-title-input" required>
              Tên bài hát
            </Label>
            <Input
              id="music-title-input"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Beautiful In White (Piano)"
            />
          </Field>

          <Field>
            <Label htmlFor="music-artist-input">Ca sĩ / Tác giả</Label>
            <Input
              id="music-artist-input"
              type="text"
              maxLength={100}
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Ví dụ: Shane Filan"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field>
            <Label htmlFor="music-mood-select" required>
              Phong cách
            </Label>
            <Select
              id="music-mood-select"
              value={moodTag}
              onChange={(e) => setMoodTag(e.target.value as MusicTrackMoodTag)}
            >
              {MOOD_TAG_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field>
            <Label htmlFor="music-start-input">Giây bắt đầu mặc định</Label>
            <Input
              id="music-start-input"
              type="number"
              min={0}
              step={1}
              value={defaultStartTime}
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value || '0', 10);
                setDefaultStartTime(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
              }}
            />
          </Field>

          <Field>
            <Label htmlFor="music-status-select">Trạng thái</Label>
            <Select
              id="music-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as MusicTrackStatus)}
            >
              {TRACK_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field>
          <Label htmlFor="music-sort-input">Thứ tự ưu tiên hiển thị (số nhỏ xếp trước)</Label>
          <Input
            id="music-sort-input"
            type="number"
            step={1}
            value={sortOrder}
            onChange={(e) => {
              const parsed = Number.parseInt(e.target.value || '0', 10);
              setSortOrder(Number.isNaN(parsed) ? 0 : parsed);
            }}
          />
        </Field>
      </form>
    </Dialog>
  );
}
