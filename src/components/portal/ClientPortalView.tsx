'use client';

import { useState, type FormEvent } from 'react';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import {
  Button,
  ButtonLink,
  Card,
  SectionHeading,
  TabPanel,
  Tabs,
} from '@/components/ui';
import type { PricingPackageSpec } from '@/config/pricing-packages';
import type { PublicWeddingRecord } from '@/types/wedding.types';
import type { RsvpAnalyticsSummary, WishRecord } from '@/types/wish.types';
import { MIN_LOOP_DURATION_SECONDS } from '@/validators/music.validator';
import {
  buildPortalSavePayload,
  EMPTY_PORTAL_FORM_VALUES,
  mapWeddingToPortalFormValues,
  type PortalWeddingFormValues,
} from './portal-wedding-mapper';
import { PersonalizedInviteGenerator } from './PersonalizedInviteGenerator';
import { PortalEditWeddingTab } from './PortalEditWeddingTab';
import { PortalLockScreen } from './PortalLockScreen';
import { RsvpWishesManager } from './RsvpWishesManager';

interface ClientPortalViewProps {
  slug: string;
  coupleHint: string;
  packageSummaryLabel: string;
  isExpired: boolean;
}

type PortalTabKey = 'edit-info' | 'invite-links' | 'wishes-rsvp';

/**
 * Cổng tự quản lý và chỉnh sửa thiệp cưới dành riêng cho Cô dâu & Chú rể (/quan-ly/[slug]).
 * Bảo vệ bằng mã PIN 6 số, không yêu cầu tạo tài khoản và tự khóa giới hạn ảnh theo gói 199k / 399k / 799k.
 */
export function ClientPortalView({
  slug,
  coupleHint,
  packageSummaryLabel,
  isExpired,
}: ClientPortalViewProps) {
  const [passcodeInput, setPasscodeInput] = useState('');
  const [verifiedPasscode, setVerifiedPasscode] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [wedding, setWedding] = useState<PublicWeddingRecord | null>(null);
  const [packageSpec, setPackageSpec] = useState<PricingPackageSpec | null>(null);
  const [wishes, setWishes] = useState<WishRecord[]>([]);
  const [analytics, setAnalytics] = useState<RsvpAnalyticsSummary | null>(null);
  const [activeTab, setActiveTab] = useState<PortalTabKey>('edit-info');

  // Form states sau khi mở khóa
  const [formValues, setFormValues] = useState<PortalWeddingFormValues>(EMPTY_PORTAL_FORM_VALUES);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function handleUnlockPortal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    setIsAuthenticating(true);

    try {
      const res = await fetch(`/api/client-portal/${encodeURIComponent(slug)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-wedding-passcode': passcodeInput.trim(),
        },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });

      const body = (await res.json()) as {
        wedding?: PublicWeddingRecord;
        package_spec?: PricingPackageSpec;
        wishes?: WishRecord[];
        analytics?: RsvpAnalyticsSummary;
        error?: string;
      };

      if (!res.ok || !body.wedding || !body.package_spec) {
        setAuthError(body.error || 'Mã PIN không đúng hoặc thiệp đã ngừng hoạt động.');
        return;
      }

      const trimmedPin = passcodeInput.trim();
      setVerifiedPasscode(trimmedPin);
      setWedding(body.wedding);
      setPackageSpec(body.package_spec);
      setFormValues(mapWeddingToPortalFormValues(body.wedding));

      // Tải danh sách xác nhận tham dự đầy đủ từ cổng kiểm tra Header passcode
      try {
        const rsvpRes = await fetch(`/api/weddings/${encodeURIComponent(body.wedding.id)}/rsvp`, {
          headers: { 'x-wedding-passcode': trimmedPin },
        });
        if (rsvpRes.ok) {
          const rsvpJson = (await rsvpRes.json()) as {
            wishes?: WishRecord[];
            analytics?: RsvpAnalyticsSummary;
          };
          setWishes(rsvpJson.wishes ?? body.wishes ?? []);
          setAnalytics(rsvpJson.analytics ?? body.analytics ?? null);
          return;
        }
      } catch {
        // Dùng dữ liệu đã trả về ở bước mở khóa nếu gọi bổ sung gián đoạn
      }

      setWishes(body.wishes ?? []);
      setAnalytics(body.analytics ?? null);
    } catch {
      setAuthError('Kết nối tạm gián đoạn. Vui lòng thử lại.');
    } finally {
      setIsAuthenticating(false);
    }
  }

  async function handleSaveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!wedding || !verifiedPasscode) {
      return;
    }

    setSaveError(null);
    setSaveSuccess(null);

    if (
      formValues.musicConfig.mode !== 'none' &&
      formValues.musicConfig.endTime !== null &&
      formValues.musicConfig.endTime <
        formValues.musicConfig.startTime + MIN_LOOP_DURATION_SECONDS
    ) {
      setSaveError(
        `Giây kết thúc nhạc nền phải lớn hơn giây bắt đầu ít nhất ${MIN_LOOP_DURATION_SECONDS} giây (hoặc để trống).`,
      );
      return;
    }

    setIsSaving(true);

    try {
      const res = await fetch(`/api/weddings/${encodeURIComponent(wedding.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-wedding-passcode': verifiedPasscode,
        },
        body: JSON.stringify(buildPortalSavePayload(wedding, formValues)),
      });

      const body = (await res.json()) as {
        wedding?: PublicWeddingRecord;
        error?: string;
      };

      if (!res.ok || !body.wedding) {
        setSaveError(body.error || 'Chưa thể lưu thông tin lúc này.');
        return;
      }

      setWedding(body.wedding);
      setSaveSuccess('Đã lưu mọi thay đổi thành công! Thiệp công khai đã tự động cập nhật.');
    } catch {
      setSaveError('Lỗi kết nối khi lưu thay đổi.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleWishApproval(wish: WishRecord) {
    if (!verifiedPasscode) {
      return;
    }

    try {
      const res = await fetch(`/api/wishes/${encodeURIComponent(wish.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-wedding-passcode': verifiedPasscode,
        },
        body: JSON.stringify({
          is_approved: !wish.is_approved,
        }),
      });
      if (!res.ok) {
        return;
      }
      setWishes((prev) =>
        prev.map((item) =>
          item.id === wish.id ? { ...item, is_approved: !item.is_approved } : item,
        ),
      );
    } catch {
      // Bỏ qua nếu kết nối gián đoạn
    }
  }

  if (!wedding || !packageSpec) {
    return (
      <PortalLockScreen
        slug={slug}
        coupleHint={coupleHint}
        packageSummaryLabel={packageSummaryLabel}
        isExpired={isExpired}
        passcodeInput={passcodeInput}
        isAuthenticating={isAuthenticating}
        authError={authError}
        onPasscodeChange={setPasscodeInput}
        onSubmit={handleUnlockPortal}
      />
    );
  }

  return (
    <div className="min-h-screen bg-site-bg px-4 py-8 text-site-ink sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <Card
          as="header"
          variant="surface"
          className="flex flex-wrap items-center justify-between gap-4 rounded-3xl"
        >
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Trang tự chỉnh sửa thiệp cưới"
              title={`${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`}
            />
            <p className="mt-1 text-sm text-site-muted">
              Đang sử dụng: <span className="font-semibold text-site-ink">{packageSpec.name}</span> (
              {packageSpec.photo_limit_label} - {packageSpec.retention_label})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ZaloConsultButton variant="outline" />
            <ButtonLink href={`/${slug}`} external variant="primary" size="md">
              Xem thiệp của bạn
            </ButtonLink>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setVerifiedPasscode(null);
                setWedding(null);
                setPasscodeInput('');
              }}
            >
              Khóa lại
            </Button>
          </div>
        </Card>

        {/* Thanh chuyển mục */}
        <Tabs
          value={activeTab}
          onChange={(tabId) => setActiveTab(tabId as PortalTabKey)}
          ariaLabel="Khu vực tự quản lý thiệp cưới"
          items={[
            { id: 'edit-info', label: 'Tự sửa thông tin & Album ảnh' },
            { id: 'invite-links', label: 'Tạo liên kết mời cá nhân hóa' },
            { id: 'wishes-rsvp', label: 'Xác nhận tham dự & Lời chúc', badge: wishes.length },
          ]}
        >
          {/* TAB 2: TRÌNH TẠO LINK MỜI CÁ NHÂN HÓA */}
          <TabPanel id="invite-links">
            <PersonalizedInviteGenerator slug={slug} />
          </TabPanel>

          {/* TAB 1: FORM TỰ CHỈNH SỬA THÔNG TIN CƠ BẢN + ALBUM GIỚI HẠN THEO GÓI */}
          <TabPanel id="edit-info">
            <PortalEditWeddingTab
              slug={slug}
              wedding={wedding}
              packageSpec={packageSpec}
              verifiedPasscode={verifiedPasscode}
              isActive={formValues.isActive}
              groomFamily={formValues.groomFamily}
              brideFamily={formValues.brideFamily}
              groomEvent={formValues.groomEvent}
              brideEvent={formValues.brideEvent}
              groomBank={formValues.groomBank}
              brideBank={formValues.brideBank}
              musicConfig={formValues.musicConfig}
              invitationQuote={formValues.invitationQuote}
              ogImageUrl={formValues.ogImageUrl}
              albumPhotos={formValues.albumPhotos}
              isSaving={isSaving}
              saveError={saveError}
              saveSuccess={saveSuccess}
              onToggleActive={() =>
                setFormValues((prev) => ({ ...prev, isActive: !prev.isActive }))
              }
              onChangeGroomFamily={(patch) =>
                setFormValues((prev) => ({
                  ...prev,
                  groomFamily: { ...prev.groomFamily, ...patch },
                }))
              }
              onChangeBrideFamily={(patch) =>
                setFormValues((prev) => ({
                  ...prev,
                  brideFamily: { ...prev.brideFamily, ...patch },
                }))
              }
              onChangeGroomEvent={(patch) =>
                setFormValues((prev) => ({
                  ...prev,
                  groomEvent: { ...prev.groomEvent, ...patch },
                }))
              }
              onChangeBrideEvent={(patch) =>
                setFormValues((prev) => ({
                  ...prev,
                  brideEvent: { ...prev.brideEvent, ...patch },
                }))
              }
              onChangeGroomBank={(patch) =>
                setFormValues((prev) => ({
                  ...prev,
                  groomBank: { ...prev.groomBank, ...patch },
                }))
              }
              onChangeBrideBank={(patch) =>
                setFormValues((prev) => ({
                  ...prev,
                  brideBank: { ...prev.brideBank, ...patch },
                }))
              }
              onChangeMusicConfig={(nextMusicConfig) =>
                setFormValues((prev) => ({
                  ...prev,
                  musicConfig: nextMusicConfig,
                }))
              }
              onChangeInvitationQuote={(value) =>
                setFormValues((prev) => ({ ...prev, invitationQuote: value }))
              }
              onChangeOgImageUrl={(value) =>
                setFormValues((prev) => ({ ...prev, ogImageUrl: value }))
              }
              onChangeAlbumPhotos={(photos) =>
                setFormValues((prev) => ({ ...prev, albumPhotos: photos }))
              }
              onSubmit={handleSaveChanges}
            />
          </TabPanel>

          {/* TAB 3: BẢNG QUẢN LÝ LỜI CHÚC & XÁC NHẬN THAM DỰ */}
          <TabPanel id="wishes-rsvp">
            <RsvpWishesManager
              slug={slug}
              wishes={wishes}
              analytics={analytics}
              onToggleWishApproval={handleToggleWishApproval}
            />
          </TabPanel>
        </Tabs>
      </div>
    </div>
  );
}
