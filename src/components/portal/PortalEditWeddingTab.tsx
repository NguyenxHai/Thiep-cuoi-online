'use client';

import type { FormEvent } from 'react';
import { AlbumManagerField } from '@/components/shared/AlbumManagerField';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { OgImageUploaderField } from '@/components/shared/OgImageUploaderField';
import { Button, Card, Field, Label, Notice, Textarea } from '@/components/ui';
import {
  resolveEffectiveWeddingPackageType,
  type PricingPackageSpec,
} from '@/config/pricing-packages';
import type { MusicConfig } from '@/types/music.types';
import type { AlbumPhoto, PublicWeddingRecord } from '@/types/wedding.types';
import {
  PortalWeddingFormSections,
  type BankSideFormState,
  type EventSideFormState,
  type FamilySideFormState,
} from './PortalWeddingFormSections';

interface PortalEditWeddingTabProps {
  slug: string;
  wedding: PublicWeddingRecord;
  packageSpec: PricingPackageSpec;
  verifiedPasscode: string | null;
  isActive: boolean;
  groomFamily: FamilySideFormState;
  brideFamily: FamilySideFormState;
  groomEvent: EventSideFormState;
  brideEvent: EventSideFormState;
  groomBank: BankSideFormState;
  brideBank: BankSideFormState;
  musicConfig: MusicConfig;
  invitationQuote: string;
  ogImageUrl: string;
  albumPhotos: AlbumPhoto[];
  isSaving: boolean;
  saveError: string | null;
  saveSuccess: string | null;
  onToggleActive: () => void;
  onChangeGroomFamily: (patch: Partial<FamilySideFormState>) => void;
  onChangeBrideFamily: (patch: Partial<FamilySideFormState>) => void;
  onChangeGroomEvent: (patch: Partial<EventSideFormState>) => void;
  onChangeBrideEvent: (patch: Partial<EventSideFormState>) => void;
  onChangeGroomBank: (patch: Partial<BankSideFormState>) => void;
  onChangeBrideBank: (patch: Partial<BankSideFormState>) => void;
  onChangeMusicConfig: (nextConfig: MusicConfig) => void;
  onChangeInvitationQuote: (value: string) => void;
  onChangeOgImageUrl: (value: string) => void;
  onChangeAlbumPhotos: (photos: AlbumPhoto[]) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * Thẻ tự chỉnh sửa nội dung thiệp cưới, âm nhạc, ảnh bìa và album ảnh theo giới hạn gói.
 */
export function PortalEditWeddingTab({
  slug,
  wedding,
  packageSpec,
  verifiedPasscode,
  isActive,
  groomFamily,
  brideFamily,
  groomEvent,
  brideEvent,
  groomBank,
  brideBank,
  musicConfig,
  invitationQuote,
  ogImageUrl,
  albumPhotos,
  isSaving,
  saveError,
  saveSuccess,
  onToggleActive,
  onChangeGroomFamily,
  onChangeBrideFamily,
  onChangeGroomEvent,
  onChangeBrideEvent,
  onChangeGroomBank,
  onChangeBrideBank,
  onChangeMusicConfig,
  onChangeInvitationQuote,
  onChangeOgImageUrl,
  onChangeAlbumPhotos,
  onSubmit,
}: PortalEditWeddingTabProps) {
  const effectivePackage = resolveEffectiveWeddingPackageType(
    wedding.package_type,
    wedding.custom_config,
  );

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-8 rounded-3xl border border-site-line bg-site-surface p-5 shadow-sm sm:p-8"
    >
      {/* Công tắc Bật/Tắt thiệp */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-site-line bg-site-surface-soft p-4">
        <div>
          <p className="text-sm font-semibold text-site-ink">Trạng thái hiển thị thiệp công khai</p>
          <p className="mt-0.5 text-sm text-site-muted">
            {isActive
              ? 'Thiệp đang mở để khách mời truy cập và gửi lời chúc.'
              : 'Thiệp đang tạm đóng.'}
          </p>
        </div>
        <Button
          type="button"
          variant={isActive ? 'primary' : 'secondary'}
          size="md"
          aria-pressed={isActive}
          onClick={onToggleActive}
        >
          {isActive ? 'Đang bật (Bấm để đóng thiệp)' : 'Đang đóng (Bấm để mở lại)'}
        </Button>
      </div>

      <PortalWeddingFormSections
        groomFamily={groomFamily}
        brideFamily={brideFamily}
        groomEvent={groomEvent}
        brideEvent={brideEvent}
        groomBank={groomBank}
        brideBank={brideBank}
        onChangeGroomFamily={onChangeGroomFamily}
        onChangeBrideFamily={onChangeBrideFamily}
        onChangeGroomEvent={onChangeGroomEvent}
        onChangeBrideEvent={onChangeBrideEvent}
        onChangeGroomBank={onChangeGroomBank}
        onChangeBrideBank={onChangeBrideBank}
      />

      {/* Nhạc nền từ kho chuẩn & Lời ngỏ */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card variant="surface" className="space-y-3 p-4">
          <MusicLibrarySelector
            value={musicConfig}
            onChange={onChangeMusicConfig}
            allowCustomUpload={false}
            weddingSlug={slug}
            disabled={isSaving}
          />
          <p className="text-xs leading-relaxed text-site-muted">
            Bạn có thể chọn bài trong kho nhạc chung, nghe thử, cắt đoạn điệp khúc yêu thích hoặc tắt nhạc nền. Nếu muốn dùng bài hát riêng ngoài kho, vui lòng gửi tệp nhạc qua Zalo để quản trị viên hỗ trợ gắn lên thiệp.
          </p>
        </Card>
        <Card variant="surface" className="p-4">
          <Field>
            <Label>Lời ngỏ trang trọng đầu thiệp</Label>
            <Textarea
              rows={3}
              value={invitationQuote}
              onChange={(e) => onChangeInvitationQuote(e.target.value)}
            />
          </Field>
        </Card>
      </div>

      {/* Ảnh bìa chia sẻ khi gửi liên kết qua Zalo / Messenger */}
      <OgImageUploaderField
        ogImageUrl={ogImageUrl}
        onChange={onChangeOgImageUrl}
        weddingSlugHint={slug}
        coupleLabelHint={`${groomFamily.shortName} ${brideFamily.shortName}`.trim() || slug}
        portalPasscode={verifiedPasscode ?? undefined}
      />

      {/* Album ảnh - Tự động khóa giới hạn tối đa theo Gói dịch vụ */}
      <AlbumManagerField
        photos={albumPhotos}
        onChange={onChangeAlbumPhotos}
        packageType={effectivePackage}
        maxAlbumPhotos={packageSpec.max_album_photos}
        weddingSlugHint={slug}
        portalPasscode={verifiedPasscode ?? undefined}
      />

      {effectivePackage === 'vip' && (
        <div className="rounded-2xl border border-site-line bg-site-accent-soft/40 p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-site-accent-text">
            Video kỷ niệm dưới 30 giây ({packageSpec.name})
          </p>
          {wedding.custom_config?.video_url ? (
            <div className="mt-2 space-y-2">
              <p className="text-sm leading-relaxed text-site-muted">
                Cửa hàng đã gắn video kỷ niệm lên thiệp (hiển thị ngay bên trên phần gửi lời chúc và xác nhận tham dự). Nếu muốn thay video khác dưới 30 giây, vui lòng gửi video qua Zalo cho quản trị viên cập nhật giúp bạn.
              </p>
              <video
                src={wedding.custom_config.video_url}
                controls
                playsInline
                preload="metadata"
                className="max-h-56 w-full rounded-xl bg-black object-contain"
              />
            </div>
          ) : (
            <p className="mt-1.5 text-sm leading-relaxed text-site-muted">
              Gói hiện tại cho phép gắn thêm 1 video kỷ niệm dưới 30 giây ngay bên trên phần gửi lời chúc và xác nhận tham dự. Bạn chỉ cần gửi video qua Zalo cho cửa hàng để quản trị viên trực tiếp gắn lên thiệp giúp bạn.
            </p>
          )}
        </div>
      )}

      {saveError && <Notice variant="danger">{saveError}</Notice>}
      {saveSuccess && <Notice variant="success">{saveSuccess}</Notice>}

      <div className="flex justify-end border-t border-site-line pt-5">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isSaving}
          loadingLabel="Đang lưu thay đổi..."
        >
          Lưu thay đổi
        </Button>
      </div>
    </form>
  );
}
