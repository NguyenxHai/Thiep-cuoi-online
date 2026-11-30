'use client';

import { type ChangeEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  extractTitleFromMp3Filename,
  formatAudioSizeLabel,
  formatSecondsToMmSs,
  MOOD_TAG_MAP,
  MOOD_TAG_OPTIONS,
} from '@/components/admin/music-library-constants';
import { MusicSegmentEditor } from '@/components/shared/MusicSegmentEditor';
import { Badge, Button, Field, FieldError, Input, Label, Notice } from '@/components/ui';
import type { AdminMusicTrackItem } from '@/services/wedding-music.service';
import type { MusicTrackMoodTag } from '@/types/database.types';
import type { MusicConfig, MusicMode } from '@/types/music.types';
import { validateMusicUploadFile } from '@/validators/music.validator';

export interface MusicLibrarySelectorProps {
  value: MusicConfig;
  onChange: (next: MusicConfig) => void;
  allowCustomUpload: boolean;
  weddingSlug?: string;
  suggestedMoodTag?: MusicTrackMoodTag | null;
  onPreviewPlay?: () => void;
  disabled?: boolean;
  label?: string;
}

interface MusicCatalogResponse {
  tracks?: AdminMusicTrackItem[];
  archived_selected?: AdminMusicTrackItem | null;
  error?: string;
}

/**
 * Bộ chọn nhạc nền 3 luồng (Kho nhạc chung / Tải nhạc riêng / Không dùng nhạc) kèm khối cắt đoạn điệp khúc dùng chung.
 */
export function MusicLibrarySelector({
  value,
  onChange,
  allowCustomUpload,
  weddingSlug,
  suggestedMoodTag,
  onPreviewPlay,
  disabled = false,
  label = 'Nhạc nền thiệp cưới',
}: MusicLibrarySelectorProps) {
  const uid = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [activeTab, setActiveTab] = useState<MusicMode>(
    !allowCustomUpload && value.mode === 'custom' ? 'library' : value.mode,
  );
  const [tracks, setTracks] = useState<AdminMusicTrackItem[]>([]);
  const [archivedSelectedTrack, setArchivedSelectedTrack] = useState<AdminMusicTrackItem | null>(
    null,
  );
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(true);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<MusicTrackMoodTag | 'all'>('all');

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [customTitleDraft, setCustomTitleDraft] = useState(
    value.mode === 'custom' ? value.title : '',
  );

  // Đồng bộ tab hiển thị khi giá trị MusicConfig thay đổi từ bên ngoài (ví dụ AI tự chọn nhạc trong Studio)
  useEffect(() => {
    setActiveTab(!allowCustomUpload && value.mode === 'custom' ? 'library' : value.mode);
    if (value.mode === 'custom') {
      setCustomTitleDraft(value.title);
    }
  }, [allowCustomUpload, value.mode, value.title]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const includeTrackId = value.mode === 'library' && value.trackId ? value.trackId : '';

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function loadMusicCatalog() {
      setIsLoadingLibrary(true);
      setLibraryError(null);
      try {
        const params = new URLSearchParams();
        if (includeTrackId) {
          params.set('includeTrackId', includeTrackId);
        }
        const qs = params.toString();
        const res = await fetch(`/api/music${qs ? `?${qs}` : ''}`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        const body = (await res.json()) as MusicCatalogResponse;
        if (ignore) return;
        if (!res.ok) {
          setLibraryError(body.error || 'Không tải được danh sách kho nhạc.');
          return;
        }
        setTracks(body.tracks ?? []);
        setArchivedSelectedTrack(body.archived_selected ?? null);
      } catch {
        if (!ignore && !controller.signal.aborted) {
          setLibraryError('Kết nối gián đoạn khi tải kho nhạc cưới.');
        }
      } finally {
        if (!ignore) {
          setIsLoadingLibrary(false);
        }
      }
    }

    void loadMusicCatalog();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [includeTrackId]);

  const filteredActiveTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tracks.filter((track) => {
      if (moodFilter !== 'all' && track.mood_tag !== moodFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = `${track.title} ${track.artist || ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [tracks, moodFilter, searchQuery]);

  function handleSelectTab(nextMode: MusicMode) {
    if (disabled) {
      return;
    }
    setActiveTab(nextMode);
    if (nextMode === 'none') {
      onChange({
        ...value,
        mode: 'none',
        trackId: null,
        storagePath: null,
        url: null,
        title: '',
        artist: '',
        startTime: 0,
        endTime: null,
      });
    }
  }

  function handlePickLibraryTrack(track: AdminMusicTrackItem) {
    if (disabled) {
      return;
    }
    onChange({
      mode: 'library',
      trackId: track.id,
      storagePath: track.storage_path || null,
      url: track.public_url,
      title: track.title,
      artist: track.artist || '',
      startTime: track.default_start_time ?? 0,
      endTime: null,
      autoplayOnOpen: value.mode === 'none' ? true : value.autoplayOnOpen,
      loop: value.loop ?? true,
    });
  }

  async function inspectLocalAudioDuration(file: File): Promise<number> {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    const objUrl = URL.createObjectURL(file);
    objectUrlRef.current = objUrl;

    return new Promise((resolve) => {
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      const cleanup = (seconds: number) => {
        if (objectUrlRef.current === objUrl) {
          URL.revokeObjectURL(objUrl);
          objectUrlRef.current = null;
        }
        resolve(seconds);
      };
      audio.onloadedmetadata = () => {
        const raw = Number.isFinite(audio.duration) ? Math.round(audio.duration) : 0;
        cleanup(raw);
      };
      audio.onerror = () => cleanup(0);
      audio.src = objUrl;
    });
  }

  async function handleCustomFileSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || disabled) {
      return;
    }

    setUploadError(null);
    setUploadWarning(null);

    const validation = validateMusicUploadFile({
      size: file.size,
      type: file.type,
      name: file.name,
    });

    if (!validation.valid) {
      setUploadError(validation.error || 'Tệp nhạc tải lên không hợp lệ.');
      return;
    }
    if (validation.warning) {
      setUploadWarning(validation.warning);
    }

    setIsUploading(true);
    try {
      await inspectLocalAudioDuration(file);

      const signRes = await fetch('/api/admin/music/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'wedding',
          weddingSlug: weddingSlug?.trim() || 'wedding-custom',
          fileSize: file.size,
          contentType: 'audio/mpeg',
        }),
      });

      const signBody = (await signRes.json()) as {
        signedUrl?: string;
        storagePath?: string;
        publicUrl?: string;
        error?: string;
      };

      if (!signRes.ok || !signBody.signedUrl || !signBody.storagePath || !signBody.publicUrl) {
        setUploadError(signBody.error || 'Chưa thể khởi tạo phiên tải nhạc riêng lên hệ thống.');
        return;
      }

      const putRes = await fetch(signBody.signedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'audio/mpeg',
          'x-upsert': 'false',
        },
        body: file,
      });

      if (!putRes.ok) {
        setUploadError('Tải tệp nhạc riêng lên kho lưu trữ thất bại. Vui lòng thử lại.');
        return;
      }

      const resolvedTitle =
        customTitleDraft.trim() || extractTitleFromMp3Filename(file.name) || 'Nhạc nền riêng';
      setCustomTitleDraft(resolvedTitle);

      onChange({
        mode: 'custom',
        trackId: null,
        storagePath: signBody.storagePath,
        url: signBody.publicUrl,
        title: resolvedTitle,
        artist: 'Nhạc tải riêng',
        startTime: 0,
        endTime: null,
        autoplayOnOpen: value.mode === 'none' ? true : value.autoplayOnOpen,
        loop: value.loop ?? true,
      });
    } catch {
      setUploadError('Kết nối gián đoạn trong lúc tải tệp nhạc riêng.');
    } finally {
      setIsUploading(false);
    }
  }

  const tabs: Array<{ id: MusicMode; label: string }> = [
    { id: 'library', label: 'Kho nhạc chung' },
    ...(allowCustomUpload ? [{ id: 'custom' as const, label: 'Tải nhạc riêng' }] : []),
    { id: 'none', label: 'Không dùng nhạc' },
  ];

  const showSegmentEditor =
    activeTab !== 'none' &&
    value.mode !== 'none' &&
    Boolean(value.url) &&
    (activeTab === value.mode || (!allowCustomUpload && value.mode === 'custom'));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label>{label}</Label>
        {suggestedMoodTag && MOOD_TAG_MAP[suggestedMoodTag] && (
          <Badge variant={MOOD_TAG_MAP[suggestedMoodTag].badgeVariant}>
            Gợi ý phong cách: {MOOD_TAG_MAP[suggestedMoodTag].label}
          </Badge>
        )}
      </div>

      {/* Thanh chuyển 3 chế độ nhạc */}
      <div
        role="tablist"
        aria-label="Chế độ nhạc nền"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-site-line bg-site-surface-soft p-1.5"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              disabled={disabled}
              onClick={() => handleSelectTab(tab.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected
                  ? 'bg-site-surface text-site-ink shadow-sm ring-1 ring-site-line'
                  : 'text-site-muted hover:text-site-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: KHO NHẠC CHUNG */}
      {activeTab === 'library' && (
        <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface p-3.5">
          {!allowCustomUpload && value.mode === 'custom' && value.url && (
            <Notice variant="info">
              Thiệp đang phát bản nhạc riêng do studio thiết lập ({value.title || 'Nhạc riêng'}).
              Bạn có thể cắt đoạn bên dưới hoặc chọn bài khác trong kho nhạc chung để thay thế.
            </Notice>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                type="search"
                value={searchQuery}
                disabled={disabled}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên bài hát hoặc ca sĩ..."
                aria-label="Tìm kiếm bài hát trong kho nhạc chung"
              />
            </div>
            {suggestedMoodTag && moodFilter !== suggestedMoodTag && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={disabled}
                onClick={() => setMoodFilter(suggestedMoodTag)}
              >
                Lọc gợi ý: {MOOD_TAG_MAP[suggestedMoodTag].label}
              </Button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              disabled={disabled}
              onClick={() => setMoodFilter('all')}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                moodFilter === 'all'
                  ? 'border-site-accent bg-site-accent text-site-accent-contrast'
                  : 'border-site-line bg-site-surface-soft text-site-muted hover:text-site-ink'
              }`}
            >
              Tất cả
            </button>
            {MOOD_TAG_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={disabled}
                onClick={() => setMoodFilter(opt.value)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                  moodFilter === opt.value
                    ? 'border-site-accent bg-site-accent text-site-accent-contrast'
                    : 'border-site-line bg-site-surface-soft text-site-muted hover:text-site-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {libraryError && <FieldError>{libraryError}</FieldError>}

          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {/* Ngoại lệ đơn cũ đang dùng bài hát đã lưu trữ: luôn giữ dòng đầu danh sách */}
            {archivedSelectedTrack && value.mode === 'library' && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => handlePickLibraryTrack(archivedSelectedTrack)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                  value.trackId === archivedSelectedTrack.id
                    ? 'border-site-accent bg-site-accent-soft/40'
                    : 'border-warning/40 bg-warning-soft/40 hover:border-site-line-strong'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold text-site-ink">
                      {archivedSelectedTrack.title}
                    </span>
                    <Badge variant="warning">Đang dùng (đã lưu trữ)</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-site-muted">
                    {archivedSelectedTrack.artist || 'Nhạc cưới'} • Thời lượng{' '}
                    {formatSecondsToMmSs(archivedSelectedTrack.duration_seconds)}
                  </p>
                </div>
                {value.trackId === archivedSelectedTrack.id && (
                  <Badge variant="accent">Đang chọn</Badge>
                )}
              </button>
            )}

            {isLoadingLibrary ? (
              <div className="rounded-xl border border-site-line bg-site-surface-soft px-3 py-4 text-center text-xs text-site-muted">
                Đang tải danh sách bài hát trong kho...
              </div>
            ) : filteredActiveTracks.length === 0 ? (
              <div className="rounded-xl border border-site-line bg-site-surface-soft px-3 py-4 text-center text-xs text-site-muted">
                Không tìm thấy bài hát phù hợp bộ lọc hiện tại.
              </div>
            ) : (
              filteredActiveTracks.map((track) => {
                const isSelected =
                  value.mode === 'library' &&
                  (value.trackId === track.id || (value.url && value.url === track.public_url));
                const moodMeta = track.mood_tag ? MOOD_TAG_MAP[track.mood_tag] : null;

                return (
                  <button
                    key={track.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => handlePickLibraryTrack(track)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                      isSelected
                        ? 'border-site-accent bg-site-accent-soft/45'
                        : 'border-site-line bg-site-surface-soft/50 hover:border-site-line-strong hover:bg-site-surface-soft'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-site-ink">
                          {track.title}
                        </span>
                        {moodMeta && (
                          <Badge variant={moodMeta.badgeVariant}>{moodMeta.label}</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-site-muted">
                        {track.artist || 'Kho nhạc cưới'} •{' '}
                        {formatSecondsToMmSs(track.duration_seconds)}
                        {track.default_start_time > 0
                          ? ` • Điệp khúc mặc định: ${formatSecondsToMmSs(track.default_start_time)}`
                          : ''}
                        {track.file_size_bytes
                          ? ` • ${formatAudioSizeLabel(track.file_size_bytes)}`
                          : ''}
                      </p>
                    </div>
                    {isSelected && <Badge variant="accent">Đang chọn</Badge>}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TẢI NHẠC RIÊNG */}
      {allowCustomUpload && activeTab === 'custom' && (
        <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface p-3.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/mpeg,.mp3"
            className="hidden"
            onChange={(e) => void handleCustomFileSelected(e)}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-site-line-strong bg-site-surface-soft/60 p-3.5">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-site-ink">
                Tải tệp nhạc riêng định dạng MP3 (tối đa 5MB)
              </p>
              <p className="text-xs text-site-muted">
                Khuyến nghị nén ở mức 96–128kbps (&le; 2.5MB) để thiệp mở tức thì trên di động.
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={disabled || isUploading}
              loading={isUploading}
              loadingLabel="Đang tải lên..."
              onClick={() => fileInputRef.current?.click()}
            >
              {value.mode === 'custom' && value.url ? 'Chọn tệp MP3 khác' : 'Chọn tệp MP3 tải lên'}
            </Button>
          </div>

          {uploadError && <FieldError>{uploadError}</FieldError>}
          {uploadWarning && <Notice variant="warning">{uploadWarning}</Notice>}

          <Field>
            <Label htmlFor={`${uid}-custom-title`}>Tên hiển thị trên nút nhạc</Label>
            <Input
              id={`${uid}-custom-title`}
              type="text"
              maxLength={120}
              disabled={disabled || isUploading}
              value={customTitleDraft}
              onChange={(e) => {
                const nextTitle = e.target.value;
                setCustomTitleDraft(nextTitle);
                if (value.mode === 'custom' && value.url) {
                  onChange({
                    ...value,
                    title: nextTitle,
                  });
                }
              }}
              placeholder="Ví dụ: Bản tình ca riêng của chúng mình"
            />
          </Field>
        </div>
      )}

      {/* TAB 3: KHÔNG DÙNG NHẠC */}
      {activeTab === 'none' && (
        <Notice variant="info">
          Thiệp cưới đang tắt nhạc nền và sẽ ẩn biểu tượng phát nhạc trên giao diện khách mời.
        </Notice>
      )}

      {/* KHỐI CẮT ĐOẠN ĐIỆP KHÚC & CÀI ĐẶT PHÁT */}
      {showSegmentEditor && (
        <MusicSegmentEditor
          value={value}
          onChange={onChange}
          onPreviewPlay={onPreviewPlay}
          disabled={disabled}
        />
      )}
    </div>
  );
}
