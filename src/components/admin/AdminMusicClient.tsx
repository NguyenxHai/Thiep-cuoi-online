'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Notice,
  SectionHeading,
  Select,
} from '@/components/ui';
import { PauseIcon, PlayIcon } from '@/components/wedding/ButtonIcons';
import type { AdminMusicTrackItem } from '@/services/wedding-music.service';
import type { MusicTrackMoodTag, MusicTrackStatus } from '@/types/database.types';
import { AdminMusicTrackModal } from './AdminMusicTrackModal';
import {
  formatAudioSizeLabel,
  formatSecondsToMmSs,
  MOOD_TAG_MAP,
  MOOD_TAG_OPTIONS,
} from './music-library-constants';

interface AdminMusicClientProps {
  initialTracks: AdminMusicTrackItem[];
  initialSchemaReady: boolean;
  initialLoadError: string | null;
}

type MoodFilterValue = 'all' | MusicTrackMoodTag;
type StatusFilterValue = 'all' | MusicTrackStatus;

/**
 * Trang Quản lý Kho nhạc cưới dùng chung (/admin/music):
 * - Bộ lọc theo nhóm cảm xúc và trạng thái
 * - Một trình phát duy nhất quản lý qua playingTrackId để không bao giờ phát chồng hai bài
 * - Thêm mới / Chỉnh sửa / Ẩn hoặc Xóa an toàn
 */
export function AdminMusicClient({
  initialTracks,
  initialSchemaReady,
  initialLoadError,
}: AdminMusicClientProps) {
  const [tracks, setTracks] = useState<AdminMusicTrackItem[]>(initialTracks);
  const [schemaReady, setSchemaReady] = useState(initialSchemaReady);
  const [moodFilter, setMoodFilter] = useState<MoodFilterValue>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [busyTrackId, setBusyTrackId] = useState<string | null>(null);

  // Quản lý duy nhất 1 state playingTrackId để chỉ có 1 bài phát nghe thử tại một thời điểm
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const playerRef = useRef<HTMLAudioElement | null>(null);

  const [notice, setNotice] = useState<{
    variant: 'success' | 'warning' | 'info';
    text: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialLoadError);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingTrack, setEditingTrack] = useState<AdminMusicTrackItem | null>(null);
  const [confirmDeleteTrack, setConfirmDeleteTrack] = useState<AdminMusicTrackItem | null>(null);

  useEffect(() => {
    return () => {
      if (playerRef.current) {
        playerRef.current.pause();
        playerRef.current = null;
      }
    };
  }, []);

  function stopParentPreview() {
    if (playerRef.current) {
      playerRef.current.pause();
    }
    setPlayingTrackId(null);
  }

  async function fetchTracks(nextMood: MoodFilterValue, nextStatus: StatusFilterValue) {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const params = new URLSearchParams();
      if (nextMood !== 'all') {
        params.set('mood_tag', nextMood);
      }
      if (nextStatus !== 'all') {
        params.set('status', nextStatus);
      }
      const queryStr = params.toString();
      const res = await fetch(`/api/admin/music${queryStr ? `?${queryStr}` : ''}`);
      const body = (await res.json()) as { tracks?: AdminMusicTrackItem[]; error?: string };

      if (!res.ok) {
        if (body.error && /music_tracks|schema cache/i.test(body.error)) {
          setSchemaReady(false);
        }
        setErrorMessage(body.error || 'Chưa thể tải danh sách bài nhạc.');
        return;
      }

      setSchemaReady(true);
      setTracks(body.tracks ?? []);
    } catch {
      setErrorMessage('Không thể kết nối máy chủ khi tải danh sách nhạc.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleChangeMoodFilter(nextMood: MoodFilterValue) {
    setMoodFilter(nextMood);
    void fetchTracks(nextMood, statusFilter);
  }

  function handleChangeStatusFilter(nextStatus: StatusFilterValue) {
    setStatusFilter(nextStatus);
    void fetchTracks(moodFilter, nextStatus);
  }

  async function handleTogglePlayTrack(track: AdminMusicTrackItem) {
    setErrorMessage(null);

    // Nếu bấm lại đúng bài đang phát -> tạm dừng
    if (playingTrackId === track.id && playerRef.current) {
      playerRef.current.pause();
      setPlayingTrackId(null);
      return;
    }

    if (!track.public_url) {
      setErrorMessage(`Bài "${track.title}" chưa có liên kết âm thanh hợp lệ.`);
      return;
    }

    // Dừng bài A trước khi phát bài B
    if (playerRef.current) {
      playerRef.current.pause();
    }

    try {
      const audio = playerRef.current ?? new Audio();
      if (!playerRef.current) {
        playerRef.current = audio;
        audio.onended = () => setPlayingTrackId(null);
        audio.onerror = () => {
          setPlayingTrackId(null);
          setErrorMessage(`Không thể phát tệp âm thanh của bài "${track.title}".`);
        };
      }

      if (audio.getAttribute('data-track-id') !== track.id) {
        audio.src = track.public_url;
        audio.setAttribute('data-track-id', track.id);
      }

      const startAt =
        track.default_start_time > 0 &&
        (!track.duration_seconds || track.default_start_time < track.duration_seconds)
          ? track.default_start_time
          : 0;

      if (startAt > 0) {
        const seekToDefault = () => {
          audio.currentTime = startAt;
        };
        if (audio.readyState >= 1) {
          seekToDefault();
        } else {
          audio.addEventListener('loadedmetadata', seekToDefault, { once: true });
        }
      }

      await audio.play();
      setPlayingTrackId(track.id);
    } catch {
      setPlayingTrackId(null);
      setErrorMessage(`Trình duyệt chưa phát được bài "${track.title}". Vui lòng kiểm tra lại tệp nguồn.`);
    }
  }

  function openCreateModal() {
    stopParentPreview();
    setModalMode('create');
    setEditingTrack(null);
    setModalOpen(true);
  }

  function openEditModal(track: AdminMusicTrackItem) {
    stopParentPreview();
    setModalMode('edit');
    setEditingTrack(track);
    setModalOpen(true);
  }

  function handleTrackSaved(savedTrack: AdminMusicTrackItem, savedMode: 'create' | 'edit') {
    setErrorMessage(null);
    setNotice({
      variant: 'success',
      text:
        savedMode === 'create'
          ? `Đã thêm bài "${savedTrack.title}" vào Kho nhạc dùng chung.`
          : `Đã cập nhật thông tin bài "${savedTrack.title}".`,
    });
    void fetchTracks(moodFilter, statusFilter);
  }

  async function handleToggleArchiveStatus(track: AdminMusicTrackItem) {
    const nextStatus: MusicTrackStatus = track.status === 'active' ? 'archived' : 'active';
    setBusyTrackId(track.id);
    setErrorMessage(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/admin/music/${encodeURIComponent(track.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const body = (await res.json()) as { track?: AdminMusicTrackItem; error?: string };

      if (!res.ok || !body.track) {
        setErrorMessage(body.error || 'Chưa thể cập nhật trạng thái bài hát.');
        return;
      }

      setNotice({
        variant: 'info',
        text:
          nextStatus === 'archived'
            ? `Đã chuyển bài "${track.title}" sang mục Lưu trữ.`
            : `Đã khôi phục bài "${track.title}" về trạng thái Đang dùng.`,
      });
      void fetchTracks(moodFilter, statusFilter);
    } catch {
      setErrorMessage('Lỗi kết nối khi cập nhật trạng thái bài hát.');
    } finally {
      setBusyTrackId(null);
    }
  }

  async function handleConfirmDeleteTrack() {
    if (!confirmDeleteTrack) {
      return;
    }

    const target = confirmDeleteTrack;
    if (playingTrackId === target.id) {
      stopParentPreview();
    }

    setBusyTrackId(target.id);
    setErrorMessage(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/admin/music/${encodeURIComponent(target.id)}`, {
        method: 'DELETE',
      });
      const body = (await res.json()) as {
        action?: 'archived' | 'deleted';
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setErrorMessage(body.error || 'Chưa thể xử lý xóa bài hát.');
        return;
      }

      setConfirmDeleteTrack(null);

      if (body.action === 'archived') {
        setNotice({
          variant: 'warning',
          text: 'Bài hát đang được dùng trên thiệp hiện có nên đã được chuyển sang mục Lưu trữ thay vì xóa hẳn',
        });
      } else {
        setNotice({
          variant: 'success',
          text: `Đã xóa vĩnh viễn bài "${target.title}" khỏi kho nhạc dùng chung.`,
        });
      }

      void fetchTracks(moodFilter, statusFilter);
    } catch {
      setErrorMessage('Lỗi kết nối khi xóa bài hát.');
    } finally {
      setBusyTrackId(null);
    }
  }

  const activeCount = useMemo(
    () => tracks.filter((item) => item.status === 'active').length,
    [tracks],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Tiêu đề & nút thêm bài mới */}
      <Card
        as="section"
        variant="surface"
        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl"
      >
        <div>
          <SectionHeading
            as="h1"
            eyebrow="Thư viện âm thanh"
            title="Quản lý Kho nhạc dùng chung"
          />
          <p className="mt-1 text-sm text-site-muted">
            Quản lý danh sách nhạc cưới tuyển chọn, nghe thử và chốt sẵn điểm bắt đầu đoạn điệp khúc.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={isLoading}
            onClick={() => void fetchTracks(moodFilter, statusFilter)}
          >
            {isLoading ? 'Đang tải...' : 'Làm mới'}
          </Button>
          <Button type="button" variant="primary" size="md" onClick={openCreateModal}>
            Thêm bài nhạc mới
          </Button>
        </div>
      </Card>

      {!schemaReady && (
        <Notice variant="warning">
          Hệ thống lưu trữ kho nhạc dùng chung chưa được kích hoạt trên máy chủ trực tuyến. Vui lòng hoàn tất bước khởi tạo gói 054 trước khi thêm bài hát mới.
        </Notice>
      )}

      {notice && <Notice variant={notice.variant}>{notice.text}</Notice>}
      {errorMessage && <Notice variant="danger">{errorMessage}</Notice>}

      {/* Thanh công cụ lọc nhanh theo phong cách (mood_tag) & trạng thái */}
      <Card variant="surface" className="space-y-4 rounded-3xl p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-site-muted">
              Phong cách:
            </span>
            <Button
              type="button"
              size="sm"
              variant={moodFilter === 'all' ? 'primary' : 'secondary'}
              onClick={() => handleChangeMoodFilter('all')}
            >
              Tất cả
            </Button>
            {MOOD_TAG_OPTIONS.map((opt) => (
              <Button
                key={opt.value}
                type="button"
                size="sm"
                variant={moodFilter === opt.value ? 'primary' : 'secondary'}
                onClick={() => handleChangeMoodFilter(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="music-status-filter"
              className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-site-muted"
            >
              Trạng thái:
            </label>
            <Select
              id="music-status-filter"
              value={statusFilter}
              onChange={(e) => handleChangeStatusFilter(e.target.value as StatusFilterValue)}
              className="min-w-[155px]"
            >
              <option value="all">Tất cả ({tracks.length})</option>
              <option value="active">Đang dùng ({activeCount})</option>
              <option value="archived">Lưu trữ</option>
            </Select>
          </div>
        </div>

        {/* Bảng danh sách bài hát trên máy tính */}
        {tracks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-site-line py-12 text-center">
            <p className="text-sm font-medium text-site-ink">
              Chưa có bài nhạc nào khớp bộ lọc hiện tại.
            </p>
            <p className="mt-1 text-xs text-site-muted">
              Nhấn &ldquo;Thêm bài nhạc mới&rdquo; để tải lên tệp .mp3 và cắt đoạn mặc định.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-site-line text-xs font-semibold uppercase tracking-wider text-site-muted">
                  <th className="py-3 pr-3">Nghe thử</th>
                  <th className="px-3 py-3">Tên bài hát &amp; Ca sĩ</th>
                  <th className="px-3 py-3">Phong cách</th>
                  <th className="px-3 py-3">Thời lượng</th>
                  <th className="px-3 py-3">Bắt đầu mặc định</th>
                  <th className="px-3 py-3">Trạng thái</th>
                  <th className="py-3 pl-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-site-line/70">
                {tracks.map((track) => {
                  const isPlaying = playingTrackId === track.id;
                  const isBusy = busyTrackId === track.id;
                  const moodSpec = track.mood_tag ? MOOD_TAG_MAP[track.mood_tag] : null;

                  return (
                    <tr
                      key={track.id}
                      className={`transition hover:bg-site-surface-soft/50 ${
                        track.status === 'archived' ? 'opacity-75' : ''
                      }`}
                    >
                      <td className="py-3.5 pr-3">
                        <Button
                          type="button"
                          variant={isPlaying ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => void handleTogglePlayTrack(track)}
                          aria-label={isPlaying ? `Tạm dừng ${track.title}` : `Nghe thử ${track.title}`}
                          className="min-w-[96px] gap-1.5"
                        >
                          {isPlaying ? (
                            <>
                              <PauseIcon className="h-3.5 w-3.5" />
                              <span>Tạm dừng</span>
                            </>
                          ) : (
                            <>
                              <PlayIcon className="h-3.5 w-3.5" />
                              <span>Nghe thử</span>
                            </>
                          )}
                        </Button>
                      </td>

                      <td className="px-3 py-3.5">
                        <p className="font-semibold text-site-ink">{track.title}</p>
                        <p className="mt-0.5 text-xs text-site-muted">
                          {track.artist || 'Chưa rõ ca sĩ'} · {formatAudioSizeLabel(track.file_size_bytes)}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        {moodSpec ? (
                          <Badge variant={moodSpec.badgeVariant}>{moodSpec.label}</Badge>
                        ) : (
                          <Badge variant="neutral">Khác</Badge>
                        )}
                      </td>

                      <td className="px-3 py-3.5 font-medium text-site-ink">
                        {formatSecondsToMmSs(track.duration_seconds)}
                      </td>

                      <td className="px-3 py-3.5 text-site-muted">
                        <span className="font-medium text-site-ink">
                          {track.default_start_time}s
                        </span>{' '}
                        ({formatSecondsToMmSs(track.default_start_time)})
                      </td>

                      <td className="px-3 py-3.5">
                        <Badge variant={track.status === 'active' ? 'success' : 'neutral'}>
                          {track.status === 'active' ? 'Đang dùng' : 'Lưu trữ'}
                        </Badge>
                      </td>

                      <td className="py-3.5 pl-3">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => openEditModal(track)}
                          >
                            Sửa
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => void handleToggleArchiveStatus(track)}
                          >
                            {track.status === 'active' ? 'Ẩn' : 'Hiện lại'}
                          </Button>
                          <Button
                            type="button"
                            variant="danger-outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteTrack(track)}
                          >
                            Xóa
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal thêm / sửa bài hát */}
      <AdminMusicTrackModal
        open={modalOpen}
        mode={modalMode}
        editingTrack={editingTrack}
        onClose={() => setModalOpen(false)}
        onSaved={handleTrackSaved}
      />

      {/* Hộp thoại xác nhận xóa an toàn */}
      <Dialog
        open={Boolean(confirmDeleteTrack)}
        onClose={() => (busyTrackId ? undefined : setConfirmDeleteTrack(null))}
        title="Xác nhận xóa bài nhạc"
        description={
          confirmDeleteTrack
            ? `Bạn muốn xóa bài "${confirmDeleteTrack.title}" khỏi kho nhạc dùng chung? Nếu bài đang được dùng trên thiệp cưới hoặc mẫu thiệp hiện có, hệ thống sẽ tự chuyển sang mục Lưu trữ để bảo toàn âm thanh.`
            : undefined
        }
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(busyTrackId)}
              onClick={() => setConfirmDeleteTrack(null)}
            >
              Giữ lại
            </Button>
            <Button
              type="button"
              variant="danger-outline"
              disabled={Boolean(busyTrackId)}
              onClick={() => void handleConfirmDeleteTrack()}
            >
              {busyTrackId ? 'Đang xử lý...' : 'Xác nhận xóa'}
            </Button>
          </div>
        }
      >
        <p className="text-sm text-site-muted">
          Thao tác này kiểm tra mức độ sử dụng trước khi quyết định ẩn lưu trữ hoặc gỡ bỏ hoàn toàn tệp âm thanh.
        </p>
      </Dialog>
    </div>
  );
}
