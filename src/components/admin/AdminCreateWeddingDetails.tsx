'use client';

import { AlbumManagerField } from '@/components/shared/AlbumManagerField';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { OgImageUploaderField } from '@/components/shared/OgImageUploaderField';
import type { VideoManagerValue } from '@/components/shared/VideoManagerField';
import { Card, Field, Input, Label, Textarea } from '@/components/ui';
import type { PricingPackageSpec, PricingPackageType } from '@/config/pricing-packages';
import { DEFAULT_WEDDING_MUSIC_TRACK } from '@/config/wedding-music-library';
import type { MusicTrackMoodTag } from '@/types/database.types';
import type { MusicConfig } from '@/types/music.types';
import type { AlbumPhoto } from '@/types/wedding.types';
import { normalizeMusicConfig } from '@/validators/music.validator';
import {
  extractEndTimeValue,
  formatCeremonyTimeRange,
  splitDateTimeLocalValue,
  toDateTimeLocalValue,
} from '@/utils/date-calendar';

export interface CreateWeddingDraftState {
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
  groomBankName: string;
  groomAccountNumber: string;
  groomAccountHolder: string;
  brideBankName: string;
  brideAccountNumber: string;
  brideAccountHolder: string;
  ogImageUrl: string;
  albumPhotos: AlbumPhoto[];
  customDesignIdea: string;
  videoValue: VideoManagerValue;
}

export function createInitialWeddingDraftState(): CreateWeddingDraftState {
  return {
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
    groomLunarDate: 'Ngày 12 tháng 11 năm Bính Ngọ',
    groomTimeRange: '11:00 - 13:30',
    groomVenueName: '',
    groomAddress: '',
    groomMapUrl: '',
    brideSolarDate: '2026-12-20',
    brideLunarDate: 'Ngày 12 tháng 11 năm Bính Ngọ',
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
    groomBankName: '',
    groomAccountNumber: '',
    groomAccountHolder: '',
    brideBankName: '',
    brideAccountNumber: '',
    brideAccountHolder: '',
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
  suggestedMoodTag?: MusicTrackMoodTag | null;
}

/**
 * Khối nhập thông tin chi tiết tùy chọn khi khởi tạo thiệp mới (gia đình hai họ, sự kiện, nhạc nền, hộp mừng cưới, ảnh bìa và album).
 */
export function AdminCreateWeddingDetails({
  draft,
  onPatch,
  selectedPackageType,
  selectedPackageSpec,
  suggestedMoodTag,
}: AdminCreateWeddingDetailsProps) {
  return (
    <details className="rounded-2xl border border-site-line bg-site-surface-soft/50 p-4 sm:p-5">
      <summary className="cursor-pointer select-none text-sm font-semibold text-site-ink">
        Thông tin chi tiết thiệp (Tùy chọn — bỏ qua nếu để khách tự điền)
      </summary>
      <div className="mt-5 space-y-6">
        {/* Thông tin Chú rể & Cô dâu */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card variant="soft" className="space-y-3 border border-site-line p-4">
            <h3 className="text-sm font-semibold text-site-accent-text">
              Thông tin Chú rể &amp; Nhà Trai
            </h3>
            <Field>
              <Label>Họ tên đầy đủ chú rể</Label>
              <Input
                type="text"
                value={draft.groomFullName}
                onChange={(e) => onPatch({ groomFullName: e.target.value })}
                placeholder="Ví dụ: Nguyễn Văn Huấn"
              />
            </Field>
            <Field>
              <Label>Tên gọi ngắn chú rể</Label>
              <Input
                type="text"
                value={draft.groomShortName}
                onChange={(e) => onPatch({ groomShortName: e.target.value })}
                placeholder="Ví dụ: Văn Huấn"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <Label>Tên thân phụ</Label>
                <Input
                  type="text"
                  value={draft.groomFatherName}
                  onChange={(e) => onPatch({ groomFatherName: e.target.value })}
                  placeholder="Ông..."
                />
              </Field>
              <Field>
                <Label>Tên thân mẫu</Label>
                <Input
                  type="text"
                  value={draft.groomMotherName}
                  onChange={(e) => onPatch({ groomMotherName: e.target.value })}
                  placeholder="Bà..."
                />
              </Field>
            </div>
            <Field>
              <Label>Địa chỉ gia đình Nhà Trai</Label>
              <Input
                type="text"
                value={draft.groomFamilyAddress}
                onChange={(e) => onPatch({ groomFamilyAddress: e.target.value })}
                placeholder="Địa chỉ gia đình Nhà Trai"
              />
            </Field>
          </Card>

          <Card variant="soft" className="space-y-3 border border-site-line p-4">
            <h3 className="text-sm font-semibold text-site-accent-text">
              Thông tin Cô dâu &amp; Nhà Gái
            </h3>
            <Field>
              <Label>Họ tên đầy đủ cô dâu</Label>
              <Input
                type="text"
                value={draft.brideFullName}
                onChange={(e) => onPatch({ brideFullName: e.target.value })}
                placeholder="Ví dụ: Lê Thu Phương"
              />
            </Field>
            <Field>
              <Label>Tên gọi ngắn cô dâu</Label>
              <Input
                type="text"
                value={draft.brideShortName}
                onChange={(e) => onPatch({ brideShortName: e.target.value })}
                placeholder="Ví dụ: Thu Phương"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <Label>Tên thân phụ</Label>
                <Input
                  type="text"
                  value={draft.brideFatherName}
                  onChange={(e) => onPatch({ brideFatherName: e.target.value })}
                  placeholder="Ông..."
                />
              </Field>
              <Field>
                <Label>Tên thân mẫu</Label>
                <Input
                  type="text"
                  value={draft.brideMotherName}
                  onChange={(e) => onPatch({ brideMotherName: e.target.value })}
                  placeholder="Bà..."
                />
              </Field>
            </div>
            <Field>
              <Label>Địa chỉ gia đình Nhà Gái</Label>
              <Input
                type="text"
                value={draft.brideFamilyAddress}
                onChange={(e) => onPatch({ brideFamilyAddress: e.target.value })}
                placeholder="Địa chỉ gia đình Nhà Gái"
              />
            </Field>
          </Card>
        </div>

        {/* Sự kiện Lễ Thành Hôn & Lễ Vu Quy */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card variant="surface" className="space-y-3 p-4">
            <h3 className="text-sm font-semibold text-site-ink">Lễ Thành Hôn (Nhà Trai)</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <Label>Ngày giờ khai tiệc Nhà Trai</Label>
                <Input
                  type="datetime-local"
                  value={toDateTimeLocalValue(draft.groomSolarDate, draft.groomTimeRange)}
                  onChange={(e) => {
                    const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                    onPatch({
                      groomSolarDate: solarDate,
                      groomTimeRange: formatCeremonyTimeRange(
                        startTime,
                        extractEndTimeValue(draft.groomTimeRange),
                      ),
                    });
                  }}
                />
              </Field>
              <Field>
                <Label>Giờ kết thúc (tùy chọn)</Label>
                <Input
                  type="time"
                  value={extractEndTimeValue(draft.groomTimeRange)}
                  onChange={(e) => {
                    const { startTime } = splitDateTimeLocalValue(
                      toDateTimeLocalValue(draft.groomSolarDate, draft.groomTimeRange),
                    );
                    onPatch({
                      groomTimeRange: formatCeremonyTimeRange(startTime, e.target.value),
                    });
                  }}
                />
              </Field>
            </div>
            <Field>
              <Label>Ngày âm lịch</Label>
              <Input
                type="text"
                value={draft.groomLunarDate}
                onChange={(e) => onPatch({ groomLunarDate: e.target.value })}
                placeholder="Ngày âm lịch"
              />
            </Field>
            <Field>
              <Label>Tên địa điểm Nhà Trai</Label>
              <Input
                type="text"
                value={draft.groomVenueName}
                onChange={(e) => onPatch({ groomVenueName: e.target.value })}
                placeholder="Tên nhà hàng hoặc tư gia Nhà Trai"
              />
            </Field>
            <Field>
              <Label>Địa chỉ Nhà Trai</Label>
              <Input
                type="text"
                value={draft.groomAddress}
                onChange={(e) => onPatch({ groomAddress: e.target.value })}
                placeholder="Địa chỉ ghi bằng chữ (Nhà Trai)"
              />
            </Field>
            <Field>
              <Label>Liên kết bản đồ Nhà Trai</Label>
              <Input
                type="url"
                value={draft.groomMapUrl}
                onChange={(e) => onPatch({ groomMapUrl: e.target.value })}
                placeholder="https://maps.app.goo.gl/..."
              />
            </Field>
          </Card>

          <Card variant="surface" className="space-y-3 p-4">
            <h3 className="text-sm font-semibold text-site-ink">Lễ Vu Quy (Nhà Gái)</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <Label>Ngày giờ khai tiệc Nhà Gái</Label>
                <Input
                  type="datetime-local"
                  value={toDateTimeLocalValue(draft.brideSolarDate, draft.brideTimeRange)}
                  onChange={(e) => {
                    const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                    onPatch({
                      brideSolarDate: solarDate,
                      brideTimeRange: formatCeremonyTimeRange(
                        startTime,
                        extractEndTimeValue(draft.brideTimeRange),
                      ),
                    });
                  }}
                />
              </Field>
              <Field>
                <Label>Giờ kết thúc (tùy chọn)</Label>
                <Input
                  type="time"
                  value={extractEndTimeValue(draft.brideTimeRange)}
                  onChange={(e) => {
                    const { startTime } = splitDateTimeLocalValue(
                      toDateTimeLocalValue(draft.brideSolarDate, draft.brideTimeRange),
                    );
                    onPatch({
                      brideTimeRange: formatCeremonyTimeRange(startTime, e.target.value),
                    });
                  }}
                />
              </Field>
            </div>
            <Field>
              <Label>Ngày âm lịch</Label>
              <Input
                type="text"
                value={draft.brideLunarDate}
                onChange={(e) => onPatch({ brideLunarDate: e.target.value })}
                placeholder="Ngày âm lịch"
              />
            </Field>
            <Field>
              <Label>Tên địa điểm Nhà Gái</Label>
              <Input
                type="text"
                value={draft.brideVenueName}
                onChange={(e) => onPatch({ brideVenueName: e.target.value })}
                placeholder="Tên nhà hàng hoặc tư gia Nhà Gái"
              />
            </Field>
            <Field>
              <Label>Địa chỉ Nhà Gái</Label>
              <Input
                type="text"
                value={draft.brideAddress}
                onChange={(e) => onPatch({ brideAddress: e.target.value })}
                placeholder="Địa chỉ ghi bằng chữ (Nhà Gái)"
              />
            </Field>
            <Field>
              <Label>Liên kết bản đồ Nhà Gái</Label>
              <Input
                type="url"
                value={draft.brideMapUrl}
                onChange={(e) => onPatch({ brideMapUrl: e.target.value })}
                placeholder="https://maps.app.goo.gl/..."
              />
            </Field>
          </Card>
        </div>

        {/* Nhạc nền, lời mời & ngân hàng mừng cưới */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card variant="surface" className="space-y-3 p-4">
            <h3 className="text-sm font-semibold text-site-ink">Nhạc nền &amp; Lời ngỏ</h3>
            <MusicLibrarySelector
              value={draft.musicConfig}
              onChange={(nextMusicConfig) => onPatch({ musicConfig: nextMusicConfig })}
              allowCustomUpload={true}
              weddingSlug={`${draft.groomShortName || draft.customerName || 'wedding'}-${draft.brideShortName || 'new'}`}
              suggestedMoodTag={suggestedMoodTag}
            />
            <Field>
              <Label>Lời mời trang trọng đầu thiệp</Label>
              <Textarea
                rows={2}
                value={draft.invitationQuote}
                onChange={(e) => onPatch({ invitationQuote: e.target.value })}
                placeholder="Câu trích dẫn hoặc lời mời trân trọng hiển thị đầu thiệp"
              />
            </Field>
          </Card>

          <Card variant="surface" className="space-y-3 p-4">
            <h3 className="text-sm font-semibold text-site-ink">
              Hộp mừng cưới hai họ (Tùy chọn)
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field>
                <Label>Ngân hàng Chú rể</Label>
                <Input
                  type="text"
                  value={draft.groomBankName}
                  onChange={(e) => onPatch({ groomBankName: e.target.value })}
                  placeholder="Vietcombank"
                />
              </Field>
              <Field>
                <Label>Số tài khoản</Label>
                <Input
                  type="text"
                  value={draft.groomAccountNumber}
                  onChange={(e) => onPatch({ groomAccountNumber: e.target.value })}
                  placeholder="Số tài khoản"
                />
              </Field>
              <Field>
                <Label>Chủ tài khoản</Label>
                <Input
                  type="text"
                  value={draft.groomAccountHolder}
                  onChange={(e) => onPatch({ groomAccountHolder: e.target.value })}
                  placeholder="Họ và tên"
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field>
                <Label>Ngân hàng Cô dâu</Label>
                <Input
                  type="text"
                  value={draft.brideBankName}
                  onChange={(e) => onPatch({ brideBankName: e.target.value })}
                  placeholder="Techcombank"
                />
              </Field>
              <Field>
                <Label>Số tài khoản</Label>
                <Input
                  type="text"
                  value={draft.brideAccountNumber}
                  onChange={(e) => onPatch({ brideAccountNumber: e.target.value })}
                  placeholder="Số tài khoản"
                />
              </Field>
              <Field>
                <Label>Chủ tài khoản</Label>
                <Input
                  type="text"
                  value={draft.brideAccountHolder}
                  onChange={(e) => onPatch({ brideAccountHolder: e.target.value })}
                  placeholder="Họ và tên"
                />
              </Field>
            </div>
          </Card>
        </div>

        {/* Ảnh bìa chia sẻ liên kết 1200x630 khi gửi qua Zalo / Messenger */}
        <OgImageUploaderField
          ogImageUrl={draft.ogImageUrl}
          onChange={(nextUrl) => onPatch({ ogImageUrl: nextUrl })}
          weddingSlugHint={`${draft.groomShortName || 'wedding'}-${draft.brideShortName || 'new'}`}
          coupleLabelHint={`${draft.groomShortName} ${draft.brideShortName}`.trim()}
        />

        {/* Khung quản lý Album ảnh (tải lên kho lưu trữ ảnh, xóa lẻ, kéo thả, chọn ảnh bìa / ảnh giữa) */}
        <AlbumManagerField
          photos={draft.albumPhotos}
          onChange={(nextPhotos) => onPatch({ albumPhotos: nextPhotos })}
          packageType={selectedPackageType}
          maxAlbumPhotos={selectedPackageSpec?.max_album_photos ?? null}
          weddingSlugHint={`${draft.groomShortName || draft.customerName || 'wedding'}-${draft.brideShortName || 'new'}`}
        />
      </div>
    </details>
  );
}
