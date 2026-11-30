'use client';

import { useState } from 'react';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { VideoManagerField, type VideoManagerValue } from '@/components/shared/VideoManagerField';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  Field,
  Label,
  Notice,
  Select,
  Textarea,
} from '@/components/ui';
import {
  resolveEffectiveWeddingPackageType,
  type PricingPackageSpec,
  type PricingPackageType,
} from '@/config/pricing-packages';
import { DEFAULT_NONE_MUSIC_CONFIG, type MusicConfig } from '@/types/music.types';
import type { WeddingRecord } from '@/types/wedding.types';
import { copyTextToClipboard } from '@/utils/clipboard';
import { MIN_LOOP_DURATION_SECONDS, normalizeMusicConfig } from '@/validators/music.validator';

interface AdminWeddingsListTabProps {
  weddings: WeddingRecord[];
  pricingPackages: PricingPackageSpec[];
  onWeddingsChange: (updater: (prev: WeddingRecord[]) => WeddingRecord[]) => void;
  onNotice: (message: string | null) => void;
  onError: (message: string | null) => void;
}

/**
 * Tab danh sách thiệp đã xuất bản: theo dõi liên kết, mã PIN, bật/tắt trạng thái, gắn video và dọn tệp lưu trữ dư thừa.
 */
export function AdminWeddingsListTab({
  weddings,
  pricingPackages,
  onWeddingsChange,
  onNotice,
  onError,
}: AdminWeddingsListTabProps) {
  // ---------------- STATE HỘP THOẠI GẮN VIDEO / ĐỔI GÓI TRÊN THIỆP ĐÃ XUẤT BẢN ----------------
  const [editingVideoWedding, setEditingVideoWedding] = useState<WeddingRecord | null>(null);
  const [modalPackageType, setModalPackageType] = useState<PricingPackageType>('vip');
  const [modalCustomIdea, setModalCustomIdea] = useState('');
  const [modalMusicConfig, setModalMusicConfig] = useState<MusicConfig>(DEFAULT_NONE_MUSIC_CONFIG);
  const [modalVideoValue, setModalVideoValue] = useState<VideoManagerValue>({
    video_url: null,
    video_title: 'Khoảnh khắc đáng nhớ',
    video_duration_seconds: null,
  });
  const [isSavingModalVideo, setIsSavingModalVideo] = useState(false);
  const [cleanupConfirmWedding, setCleanupConfirmWedding] = useState<WeddingRecord | null>(null);
  const [isCleaningStorage, setIsCleaningStorage] = useState(false);

  function handleOpenWeddingVideoModal(wedding: WeddingRecord) {
    const effectivePkg = resolveEffectiveWeddingPackageType(
      wedding.package_type,
      wedding.custom_config,
    );
    setEditingVideoWedding(wedding);
    setModalPackageType(effectivePkg);
    setModalCustomIdea(wedding.custom_config?.custom_design_idea || '');
    setModalMusicConfig(
      normalizeMusicConfig(
        wedding.custom_config?.music_config ?? {
          music_url: wedding.music_url,
          music_title: wedding.music_title,
          show_music: wedding.custom_config?.show_music,
          autoplay_music: wedding.custom_config?.autoplay_music,
        },
      ),
    );
    setModalVideoValue({
      video_url: wedding.custom_config?.video_url || null,
      video_title: wedding.custom_config?.video_title || 'Khoảnh khắc đáng nhớ',
      video_duration_seconds: wedding.custom_config?.video_duration_seconds ?? null,
    });
  }

  async function handleSaveWeddingVideoModal() {
    if (!editingVideoWedding) {
      return;
    }
    onError(null);
    onNotice(null);

    if (
      modalMusicConfig.mode !== 'none' &&
      modalMusicConfig.endTime !== null &&
      modalMusicConfig.endTime < modalMusicConfig.startTime + MIN_LOOP_DURATION_SECONDS
    ) {
      onError(
        `Giây kết thúc nhạc nền phải lớn hơn giây bắt đầu ít nhất ${MIN_LOOP_DURATION_SECONDS} giây (hoặc để trống).`,
      );
      return;
    }

    setIsSavingModalVideo(true);

    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingVideoWedding.id,
          package_type: modalPackageType,
          custom_design_idea: modalCustomIdea.trim() || null,
          music_config: modalMusicConfig,
          music_url: modalMusicConfig.url,
          music_title: modalMusicConfig.title || null,
          video_url: modalPackageType === 'vip' ? modalVideoValue.video_url : null,
          video_title:
            modalPackageType === 'vip' ? modalVideoValue.video_title.trim() || null : null,
          video_duration_seconds:
            modalPackageType === 'vip' ? modalVideoValue.video_duration_seconds : null,
        }),
      });

      const body = (await res.json()) as { wedding?: WeddingRecord; error?: string };
      if (!res.ok || !body.wedding) {
        onError(body.error || 'Chưa thể cập nhật gói dịch vụ, nhạc nền và video cho thiệp.');
        return;
      }

      onWeddingsChange((prev) =>
        prev.map((item) => (item.id === body.wedding!.id ? body.wedding! : item)),
      );
      onNotice('Đã cập nhật cấu hình gói, nhạc nền và video cho thiệp.');
      setEditingVideoWedding(null);
    } catch {
      onError('Lỗi kết nối khi lưu thay đổi thiệp.');
    } finally {
      setIsSavingModalVideo(false);
    }
  }

  async function handleToggleWeddingActive(wedding: WeddingRecord) {
    onError(null);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: wedding.id, is_active: !wedding.is_active }),
      });
      if (!res.ok) {
        return;
      }
      onWeddingsChange((prev) =>
        prev.map((item) =>
          item.id === wedding.id ? { ...item, is_active: !item.is_active } : item,
        ),
      );
    } catch {
      onError('Không thể cập nhật trạng thái thiệp.');
    }
  }

  async function handleConfirmCleanupStorage() {
    if (!cleanupConfirmWedding) {
      return;
    }
    onError(null);
    onNotice(null);
    setIsCleaningStorage(true);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: cleanupConfirmWedding.slug }),
      });
      const body = (await res.json()) as { deleted_files?: number; error?: string };
      if (!res.ok) {
        onError(body.error || 'Chưa thể dọn thư mục tệp của thiệp cưới này.');
        return;
      }
      onNotice(
        `Đã dọn sạch ${body.deleted_files ?? 0} tệp ảnh và nhạc dư thừa trong kho lưu trữ ảnh của thiệp.`,
      );
      setCleanupConfirmWedding(null);
    } catch {
      onError('Lỗi kết nối khi dọn thư mục lưu trữ.');
    } finally {
      setIsCleaningStorage(false);
    }
  }

  return (
    <>
      <Card variant="surface" className="rounded-3xl p-5 sm:p-8">
        <h2 className="font-serifEditorial text-xl font-semibold text-site-ink">
          Danh sách thiệp cưới đã xuất bản
        </h2>
        <p className="mt-1 text-sm text-site-muted">
          Theo dõi liên kết, mã PIN bảo mật 6 số của từng cặp đôi và bật/tắt trạng thái hiển thị thiệp.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-site-line bg-site-surface-soft">
                <th className="px-3.5 py-3 font-semibold text-site-ink">Cặp đôi</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Liên kết nhanh</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Gói &amp; Số ảnh</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Mã PIN (6 số)</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Trạng thái</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-site-line">
              {weddings.map((w) => {
                const effectivePkg = resolveEffectiveWeddingPackageType(
                  w.package_type,
                  w.custom_config,
                );
                const hasVideo = Boolean(w.custom_config?.video_url);
                const matchedPkgSpec = pricingPackages.find((p) => p.code === effectivePkg);

                return (
                  <tr key={w.id}>
                    <td className="px-3.5 py-3.5 font-medium text-site-ink">
                      <div>
                        {w.groom_info.short_name} &amp; {w.bride_info.short_name}
                      </div>
                      {(w.custom_config?.customer_name || w.custom_config?.customer_phone) && (
                        <div className="mt-0.5 text-xs font-normal text-site-muted">
                          Khách: {w.custom_config.customer_name || 'Chưa rõ'}
                          {w.custom_config.customer_phone
                            ? ` - ${w.custom_config.customer_phone}`
                            : ''}
                        </div>
                      )}
                      {w.custom_config?.custom_design_idea && (
                        <div
                          className="mt-1 max-w-[230px] truncate text-xs font-normal text-site-accent-text"
                          title={w.custom_config.custom_design_idea}
                        >
                          Ý tưởng: {w.custom_config.custom_design_idea}
                        </div>
                      )}
                    </td>
                    <td className="px-3.5 py-3.5">
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink href={`/${w.slug}`} external variant="secondary" size="sm">
                          Mở thiệp
                        </ButtonLink>
                        <ButtonLink
                          href={`/quan-ly/${w.slug}`}
                          external
                          variant="secondary"
                          size="sm"
                        >
                          Trang quản lý
                        </ButtonLink>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const origin =
                              typeof window !== 'undefined' ? window.location.origin : '';
                            void copyTextToClipboard(`${origin}/${w.slug}`);
                            onNotice('Đã sao chép liên kết thiệp cưới.');
                          }}
                        >
                          Sao chép liên kết
                        </Button>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 text-site-ink">
                      <div>
                        {matchedPkgSpec?.name ?? effectivePkg} ({w.album_urls.length} ảnh)
                      </div>
                      {effectivePkg === 'vip' && (
                        <div className="mt-1 text-xs font-medium text-site-accent-text">
                          {hasVideo ? 'Đã gắn video (<30s)' : 'Chưa gắn video'}
                        </div>
                      )}
                    </td>
                    <td className="px-3.5 py-3.5 font-mono font-bold tracking-widest text-site-ink">
                      {w.passcode}
                    </td>
                    <td className="px-3.5 py-3.5">
                      <Badge variant={w.is_active ? 'success' : 'neutral'}>
                        {w.is_active ? 'Đang hoạt động' : 'Đã đóng'}
                      </Badge>
                    </td>
                    <td className="px-3.5 py-3.5">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenWeddingVideoModal(w)}
                        >
                          Sửa nhạc, video &amp; gói
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleToggleWeddingActive(w)}
                        >
                          {w.is_active ? 'Tạm đóng thiệp' : 'Mở lại thiệp'}
                        </Button>
                        <Button
                          variant="danger-outline"
                          size="sm"
                          onClick={() => setCleanupConfirmWedding(w)}
                        >
                          Dọn ảnh lưu trữ
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Hộp thoại quản trị gắn/sửa video <30s & nâng cấp gói trên thiệp đã xuất bản */}
      <Dialog
        open={Boolean(editingVideoWedding)}
        onClose={() => {
          if (!isSavingModalVideo) {
            setEditingVideoWedding(null);
          }
        }}
        closeOnBackdropClick={!isSavingModalVideo}
        maxWidthClassName="sm:max-w-2xl"
        title={
          editingVideoWedding
            ? `${editingVideoWedding.groom_info.short_name} & ${editingVideoWedding.bride_info.short_name}`
            : ''
        }
        description="Quản trị gói dịch vụ, nhạc nền & Video kỷ niệm"
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={isSavingModalVideo}
              onClick={() => setEditingVideoWedding(null)}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={isSavingModalVideo}
              loadingLabel="Đang lưu..."
              onClick={handleSaveWeddingVideoModal}
            >
              Lưu thay đổi
            </Button>
          </div>
        }
      >
        {editingVideoWedding && (
          <div className="space-y-5">
            <Field>
              <Label>Gói dịch vụ áp dụng</Label>
              <Select
                value={modalPackageType}
                disabled={isSavingModalVideo}
                onChange={(e) => setModalPackageType(e.target.value as PricingPackageType)}
              >
                {pricingPackages.map((pkg) => (
                  <option key={pkg.code} value={pkg.code}>
                    {pkg.name} ({pkg.price_display}) - {pkg.photo_limit_label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field>
              <Label>Ghi chú ý tưởng làm thiệp theo yêu cầu (tùy chọn)</Label>
              <Textarea
                rows={2}
                maxLength={1000}
                disabled={isSavingModalVideo}
                value={modalCustomIdea}
                onChange={(e) => setModalCustomIdea(e.target.value)}
                placeholder="Ghi chú riêng của khách hàng về số lượng ảnh hoặc bố cục thiệp..."
              />
            </Field>

            <MusicLibrarySelector
              label="Nhạc nền của thiệp cưới"
              value={modalMusicConfig}
              onChange={setModalMusicConfig}
              allowCustomUpload={true}
              weddingSlug={editingVideoWedding.slug}
              disabled={isSavingModalVideo}
            />

            {modalPackageType === 'vip' ? (
              <VideoManagerField
                weddingSlug={editingVideoWedding.slug}
                value={modalVideoValue}
                onChange={setModalVideoValue}
                disabled={isSavingModalVideo}
              />
            ) : (
              <Notice variant="info">
                Chuyển sang gói cao cấp kèm video để gắn video kỷ niệm dưới 30 giây và mở tùy chọn số lượng ảnh không giới hạn.
              </Notice>
            )}
          </div>
        )}
      </Dialog>

      {/* Hộp thoại xác nhận dọn tệp lưu trữ dư thừa của thiệp cưới */}
      <Dialog
        open={Boolean(cleanupConfirmWedding)}
        onClose={() => {
          if (!isCleaningStorage) {
            setCleanupConfirmWedding(null);
          }
        }}
        closeOnBackdropClick={!isCleaningStorage}
        title="Xác nhận dọn kho lưu trữ ảnh"
        description={
          cleanupConfirmWedding
            ? `Thao tác này sẽ xóa toàn bộ tệp ảnh và nhạc không còn sử dụng của thiệp ${cleanupConfirmWedding.groom_info.short_name} & ${cleanupConfirmWedding.bride_info.short_name}.`
            : undefined
        }
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={isCleaningStorage}
              onClick={() => setCleanupConfirmWedding(null)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={isCleaningStorage}
              loadingLabel="Đang dọn..."
              onClick={handleConfirmCleanupStorage}
            >
              Xác nhận dọn ảnh
            </Button>
          </div>
        }
      >
        <Notice variant="warning">
          Các tệp đang hiển thị trên thiệp sẽ được giữ nguyên, chỉ các tệp cũ dư thừa bị xóa khỏi kho lưu trữ ảnh.
        </Notice>
      </Dialog>
    </>
  );
}
