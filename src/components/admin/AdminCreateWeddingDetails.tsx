'use client';

import {
  PortalWeddingFormSections,
  type BankSideFormState,
  type EventSideFormState,
  type FamilySideFormState,
} from '@/components/portal/PortalWeddingFormSections';
import { AlbumManagerField } from '@/components/shared/AlbumManagerField';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { OgImageUploaderField } from '@/components/shared/OgImageUploaderField';
import type { VideoManagerValue } from '@/components/shared/VideoManagerField';
import {
  AdminWeddingCustomizationFields,
  createEmptyWeddingCustomizationState,
  type WeddingCustomizationFormState,
} from '@/components/admin/AdminWeddingCustomizationFields';
import { Card } from '@/components/ui';
import type { PricingPackageSpec, PricingPackageType } from '@/config/pricing-packages';
import { DEFAULT_WEDDING_MUSIC_TRACK } from '@/config/wedding-music-library';
import type { MusicConfig } from '@/types/music.types';
import type { AlbumPhoto } from '@/types/wedding.types';
import { normalizeMusicConfig } from '@/validators/music.validator';

export interface CreateWeddingDraftState {
  basicInviteSide: 'groom' | 'bride';
  customerName: string;
  customerPhone: string;
  groomFullName: string;
  groomShortName: string;
  groomFatherName: string;
  groomMotherName: string;
  groomFamilyAddress: string;
  brideFullName: string;
  brideShortName: string;
  brideFatherName: string;
  brideMotherName: string;
  brideFamilyAddress: string;
  groomSolarDate: string;
  groomLunarDate: string;
  groomTimeRange: string;
  groomVenueName: string;
  groomAddress: string;
  groomMapUrl: string;
  brideSolarDate: string;
  brideLunarDate: string;
  brideTimeRange: string;
  brideVenueName: string;
  brideAddress: string;
  brideMapUrl: string;
  musicConfig: MusicConfig;
  invitationQuote: string;
  customization: WeddingCustomizationFormState;
  groomBankName: string;
  groomAccountNumber: string;
  groomAccountHolder: string;
  groomQrUrl: string;
  brideBankName: string;
  brideAccountNumber: string;
  brideAccountHolder: string;
  brideQrUrl: string;
  ogImageUrl: string;
  albumPhotos: AlbumPhoto[];
  customDesignIdea: string;
  videoValue: VideoManagerValue;
}

export function createInitialWeddingDraftState(): CreateWeddingDraftState {
  return {
    basicInviteSide: 'groom',
    customerName: '',
    customerPhone: '',
    groomFullName: '',
    groomShortName: '',
    groomFatherName: '',
    groomMotherName: '',
    groomFamilyAddress: '',
    brideFullName: '',
    brideShortName: '',
    brideFatherName: '',
    brideMotherName: '',
    brideFamilyAddress: '',
    groomSolarDate: '2026-12-20',
    groomLunarDate: '',
    groomTimeRange: '11:00 - 13:30',
    groomVenueName: '',
    groomAddress: '',
    groomMapUrl: '',
    brideSolarDate: '2026-12-20',
    brideLunarDate: '',
    brideTimeRange: '09:00 - 11:00',
    brideVenueName: '',
    brideAddress: '',
    brideMapUrl: '',
    musicConfig: normalizeMusicConfig({
      music_url: DEFAULT_WEDDING_MUSIC_TRACK.url,
      music_title: DEFAULT_WEDDING_MUSIC_TRACK.title,
      show_music: true,
      autoplay_music: true,
    }),
    invitationQuote: '',
    customization: createEmptyWeddingCustomizationState(),
    groomBankName: '',
    groomAccountNumber: '',
    groomAccountHolder: '',
    groomQrUrl: '',
    brideBankName: '',
    brideAccountNumber: '',
    brideAccountHolder: '',
    brideQrUrl: '',
    ogImageUrl: '',
    albumPhotos: [],
    customDesignIdea: '',
    videoValue: {
      video_url: null,
      video_title: 'Khoảnh khắc đáng nhớ',
      video_duration_seconds: null,
    },
  };
}

interface AdminCreateWeddingDetailsProps {
  draft: CreateWeddingDraftState;
  onPatch: (patch: Partial<CreateWeddingDraftState>) => void;
  selectedPackageType: PricingPackageType;
  selectedPackageSpec?: PricingPackageSpec;
}

/**
 * Khối nhập toàn bộ thông tin chi tiết thiệp cưới dành cho Quản trị viên (gia đình hai họ,
 * thời gian - địa điểm, nhạc nền, lời ngỏ, hộp mừng cưới, mã QR, ảnh bìa chia sẻ và album).
 */
export function AdminCreateWeddingDetails({
  draft,
  onPatch,
  selectedPackageType,
  selectedPackageSpec,
}: AdminCreateWeddingDetailsProps) {
  const uploadSlugHint = `${draft.groomShortName || draft.customerName || 'wedding'}-${draft.brideShortName || 'new'}`;

  function patchFamily(side: 'groom' | 'bride', patch: Partial<FamilySideFormState>) {
    if (side === 'groom') {
      onPatch({
        ...(patch.shortName !== undefined ? { groomShortName: patch.shortName } : {}),
        ...(patch.fullName !== undefined ? { groomFullName: patch.fullName } : {}),
        ...(patch.fatherName !== undefined ? { groomFatherName: patch.fatherName } : {}),
        ...(patch.motherName !== undefined ? { groomMotherName: patch.motherName } : {}),
        ...(patch.familyAddress !== undefined ? { groomFamilyAddress: patch.familyAddress } : {}),
      });
      return;
    }

    onPatch({
      ...(patch.shortName !== undefined ? { brideShortName: patch.shortName } : {}),
      ...(patch.fullName !== undefined ? { brideFullName: patch.fullName } : {}),
      ...(patch.fatherName !== undefined ? { brideFatherName: patch.fatherName } : {}),
      ...(patch.motherName !== undefined ? { brideMotherName: patch.motherName } : {}),
      ...(patch.familyAddress !== undefined ? { brideFamilyAddress: patch.familyAddress } : {}),
    });
  }

  function patchEvent(side: 'groom' | 'bride', patch: Partial<EventSideFormState>) {
    if (side === 'groom') {
      onPatch({
        ...(patch.solarDate !== undefined ? { groomSolarDate: patch.solarDate } : {}),
        ...(patch.lunarDate !== undefined ? { groomLunarDate: patch.lunarDate } : {}),
        ...(patch.timeRange !== undefined ? { groomTimeRange: patch.timeRange } : {}),
        ...(patch.venueName !== undefined ? { groomVenueName: patch.venueName } : {}),
        ...(patch.address !== undefined ? { groomAddress: patch.address } : {}),
        ...(patch.mapUrl !== undefined ? { groomMapUrl: patch.mapUrl } : {}),
      });
      return;
    }

    onPatch({
      ...(patch.solarDate !== undefined ? { brideSolarDate: patch.solarDate } : {}),
      ...(patch.lunarDate !== undefined ? { brideLunarDate: patch.lunarDate } : {}),
      ...(patch.timeRange !== undefined ? { brideTimeRange: patch.timeRange } : {}),
      ...(patch.venueName !== undefined ? { brideVenueName: patch.venueName } : {}),
      ...(patch.address !== undefined ? { brideAddress: patch.address } : {}),
      ...(patch.mapUrl !== undefined ? { brideMapUrl: patch.mapUrl } : {}),
    });
  }

  function patchBank(side: 'groom' | 'bride', patch: Partial<BankSideFormState>) {
    if (side === 'groom') {
      onPatch({
        ...(patch.bankName !== undefined ? { groomBankName: patch.bankName } : {}),
        ...(patch.accountNumber !== undefined ? { groomAccountNumber: patch.accountNumber } : {}),
        ...(patch.accountHolder !== undefined ? { groomAccountHolder: patch.accountHolder } : {}),
      });
      return;
    }

    onPatch({
      ...(patch.bankName !== undefined ? { brideBankName: patch.bankName } : {}),
      ...(patch.accountNumber !== undefined ? { brideAccountNumber: patch.accountNumber } : {}),
      ...(patch.accountHolder !== undefined ? { brideAccountHolder: patch.accountHolder } : {}),
    });
  }

  return (
    <div className="space-y-6 rounded-2xl border border-site-line bg-site-surface-soft/50 p-4 sm:p-6">
      <div className="border-b border-site-line pb-3">
        <h3 className="text-base font-semibold text-site-ink">
          Nội dung thiệp cưới chi tiết (Quản trị viên nhập &amp; quản lý trọn gói)
        </h3>
        <p className="mt-1 text-sm text-site-muted">
          Điền đầy đủ thông tin hai họ, lịch tổ chức, tài khoản mừng cưới và bộ ảnh để xuất bản thiệp hoàn chỉnh ngay.
        </p>
      </div>

      <PortalWeddingFormSections
        groomFamily={{
          shortName: draft.groomShortName,
          fullName: draft.groomFullName,
          fatherName: draft.groomFatherName,
          motherName: draft.groomMotherName,
          familyAddress: draft.groomFamilyAddress,
        }}
        brideFamily={{
          shortName: draft.brideShortName,
          fullName: draft.brideFullName,
          fatherName: draft.brideFatherName,
          motherName: draft.brideMotherName,
          familyAddress: draft.brideFamilyAddress,
        }}
        groomEvent={{
          solarDate: draft.groomSolarDate,
          lunarDate: draft.groomLunarDate,
          timeRange: draft.groomTimeRange,
          venueName: draft.groomVenueName,
          address: draft.groomAddress,
          mapUrl: draft.groomMapUrl,
        }}
        brideEvent={{
          solarDate: draft.brideSolarDate,
          lunarDate: draft.brideLunarDate,
          timeRange: draft.brideTimeRange,
          venueName: draft.brideVenueName,
          address: draft.brideAddress,
          mapUrl: draft.brideMapUrl,
        }}
        groomBank={{
          bankName: draft.groomBankName,
          accountNumber: draft.groomAccountNumber,
          accountHolder: draft.groomAccountHolder,
        }}
        brideBank={{
          bankName: draft.brideBankName,
          accountNumber: draft.brideAccountNumber,
          accountHolder: draft.brideAccountHolder,
        }}
        groomQrUrl={draft.groomQrUrl}
        brideQrUrl={draft.brideQrUrl}
        qrUploadSlug={uploadSlugHint}
        requiredFields={false}
        onChangeGroomFamily={(patch) => patchFamily('groom', patch)}
        onChangeBrideFamily={(patch) => patchFamily('bride', patch)}
        onChangeGroomEvent={(patch) => patchEvent('groom', patch)}
        onChangeBrideEvent={(patch) => patchEvent('bride', patch)}
        onChangeGroomBank={(patch) => patchBank('groom', patch)}
        onChangeBrideBank={(patch) => patchBank('bride', patch)}
        onChangeGroomQrUrl={(url) => onPatch({ groomQrUrl: url })}
        onChangeBrideQrUrl={(url) => onPatch({ brideQrUrl: url })}
      />

      {/* Nhạc nền */}
      <Card variant="surface" className="space-y-4 p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-site-ink">Nhạc nền của thiệp cưới</h3>
        <MusicLibrarySelector
          value={draft.musicConfig}
          onChange={(nextMusicConfig) => onPatch({ musicConfig: nextMusicConfig })}
          allowCustomUpload={true}
          weddingSlug={uploadSlugHint}
        />
      </Card>

      {/* Bật/Tắt từng mục & Tùy chỉnh câu chữ riêng theo cặp đôi */}
      <AdminWeddingCustomizationFields
        state={draft.customization}
        invitationQuote={draft.invitationQuote}
        onChangeInvitationQuote={(value) => onPatch({ invitationQuote: value })}
        onChangeState={(nextCustomization) => onPatch({ customization: nextCustomization })}
      />

      {/* Ảnh bìa chia sẻ liên kết 1200x630 khi gửi qua Zalo / Messenger */}
      <OgImageUploaderField
        ogImageUrl={draft.ogImageUrl}
        onChange={(nextUrl) => onPatch({ ogImageUrl: nextUrl })}
        weddingSlugHint={uploadSlugHint}
        coupleLabelHint={`${draft.groomShortName} ${draft.brideShortName}`.trim()}
      />

      {/* Khung quản lý Album ảnh (tải lên kho lưu trữ ảnh, xóa lẻ, kéo thả, chọn ảnh bìa / ảnh giữa) */}
      <AlbumManagerField
        photos={draft.albumPhotos}
        onChange={(nextPhotos) => onPatch({ albumPhotos: nextPhotos })}
        packageType={selectedPackageType}
        maxAlbumPhotos={selectedPackageSpec?.max_album_photos ?? null}
        weddingSlugHint={uploadSlugHint}
      />
    </div>
  );
}
