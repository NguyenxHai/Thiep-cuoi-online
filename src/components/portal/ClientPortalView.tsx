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
import type { AlbumPhoto, BankAccountDetail, PublicWeddingRecord } from '@/types/wedding.types';
import type { RsvpAnalyticsSummary, WishRecord } from '@/types/wish.types';
import { PersonalizedInviteGenerator } from './PersonalizedInviteGenerator';
import { PortalEditWeddingTab } from './PortalEditWeddingTab';
import { PortalLockScreen } from './PortalLockScreen';
import type {
  BankSideFormState,
  EventSideFormState,
  FamilySideFormState,
} from './PortalWeddingFormSections';
import { RsvpWishesManager } from './RsvpWishesManager';

interface ClientPortalViewProps {
  slug: string;
  coupleHint: string;
  packageSummaryLabel: string;
  isExpired: boolean;
}

type PortalTabKey = 'edit-info' | 'invite-links' | 'wishes-rsvp';

const EMPTY_FAMILY: FamilySideFormState = {
  shortName: '',
  fullName: '',
  fatherName: '',
  motherName: '',
  familyAddress: '',
};

const EMPTY_EVENT: EventSideFormState = {
  solarDate: '',
  lunarDate: '',
  timeRange: '',
  venueName: '',
  address: '',
  mapUrl: '',
};

const EMPTY_BANK: BankSideFormState = {
  bankName: '',
  accountNumber: '',
  accountHolder: '',
};

function findBankBySide(
  bankInfo: BankAccountDetail[],
  side: 'groom' | 'bride',
): BankAccountDetail {
  return (
    bankInfo.find((item) => item.side === side) ?? {
      side,
      bank_name: '',
      account_number: '',
      account_holder: '',
      qr_image_url: '',
    }
  );
}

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
  const [isActive, setIsActive] = useState(true);
  const [groomFamily, setGroomFamily] = useState<FamilySideFormState>(EMPTY_FAMILY);
  const [brideFamily, setBrideFamily] = useState<FamilySideFormState>(EMPTY_FAMILY);
  const [groomEvent, setGroomEvent] = useState<EventSideFormState>(EMPTY_EVENT);
  const [brideEvent, setBrideEvent] = useState<EventSideFormState>(EMPTY_EVENT);
  const [groomBank, setGroomBank] = useState<BankSideFormState>(EMPTY_BANK);
  const [brideBank, setBrideBank] = useState<BankSideFormState>(EMPTY_BANK);
  const [groomQrUrl, setGroomQrUrl] = useState('');
  const [brideQrUrl, setBrideQrUrl] = useState('');

  const [musicUrl, setMusicUrl] = useState('');
  const [musicTitle, setMusicTitle] = useState('');
  const [invitationQuote, setInvitationQuote] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [albumPhotos, setAlbumPhotos] = useState<AlbumPhoto[]>([]);

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  function hydrateFormFromWedding(record: PublicWeddingRecord) {
    setIsActive(record.is_active);
    setGroomFamily({
      shortName: record.groom_info.short_name || '',
      fullName: record.groom_info.full_name || '',
      fatherName: record.groom_info.father_name || '',
      motherName: record.groom_info.mother_name || '',
      familyAddress: record.groom_info.family_address || '',
    });
    setBrideFamily({
      shortName: record.bride_info.short_name || '',
      fullName: record.bride_info.full_name || '',
      fatherName: record.bride_info.father_name || '',
      motherName: record.bride_info.mother_name || '',
      familyAddress: record.bride_info.family_address || '',
    });
    setGroomEvent({
      solarDate: record.groom_event.solar_date || '',
      lunarDate: record.groom_event.lunar_date || '',
      timeRange: record.groom_event.time_range || '',
      venueName: record.groom_event.venue_name || '',
      address: record.groom_event.address_text || record.groom_event.address || '',
      mapUrl: record.groom_event.map_url || '',
    });
    setBrideEvent({
      solarDate: record.bride_event.solar_date || '',
      lunarDate: record.bride_event.lunar_date || '',
      timeRange: record.bride_event.time_range || '',
      venueName: record.bride_event.venue_name || '',
      address: record.bride_event.address_text || record.bride_event.address || '',
      mapUrl: record.bride_event.map_url || '',
    });

    const foundGroomBank = findBankBySide(record.bank_info ?? [], 'groom');
    setGroomBank({
      bankName: foundGroomBank.bank_name || '',
      accountNumber: foundGroomBank.account_number || '',
      accountHolder: foundGroomBank.account_holder || '',
    });
    setGroomQrUrl(foundGroomBank.qr_image_url || '');

    const foundBrideBank = findBankBySide(record.bank_info ?? [], 'bride');
    setBrideBank({
      bankName: foundBrideBank.bank_name || '',
      accountNumber: foundBrideBank.account_number || '',
      accountHolder: foundBrideBank.account_holder || '',
    });
    setBrideQrUrl(foundBrideBank.qr_image_url || '');

    setMusicUrl(record.music_url || '');
    setMusicTitle(record.music_title || '');
    setInvitationQuote(record.custom_config?.invitation_quote || '');
    setOgImageUrl(record.og_image_url || '');
    setAlbumPhotos([...(record.album_urls ?? [])].sort((a, b) => a.order - b.order));
  }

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
      hydrateFormFromWedding(body.wedding);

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
    setIsSaving(true);

    const bankInfo: BankAccountDetail[] = [];
    if (
      groomBank.bankName.trim() &&
      groomBank.accountNumber.trim() &&
      groomBank.accountHolder.trim()
    ) {
      bankInfo.push({
        side: 'groom',
        bank_name: groomBank.bankName.trim(),
        account_number: groomBank.accountNumber.trim(),
        account_holder: groomBank.accountHolder.trim(),
        qr_image_url: groomQrUrl.trim() || null,
      });
    }
    if (
      brideBank.bankName.trim() &&
      brideBank.accountNumber.trim() &&
      brideBank.accountHolder.trim()
    ) {
      bankInfo.push({
        side: 'bride',
        bank_name: brideBank.bankName.trim(),
        account_number: brideBank.accountNumber.trim(),
        account_holder: brideBank.accountHolder.trim(),
        qr_image_url: brideQrUrl.trim() || null,
      });
    }

    try {
      const res = await fetch(`/api/weddings/${encodeURIComponent(wedding.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-wedding-passcode': verifiedPasscode,
        },
        body: JSON.stringify({
          is_active: isActive,
          groom_info: {
            ...wedding.groom_info,
            full_name: groomFamily.fullName,
            short_name: groomFamily.shortName,
            father_name: groomFamily.fatherName || null,
            mother_name: groomFamily.motherName || null,
            family_address: groomFamily.familyAddress || null,
          },
          bride_info: {
            ...wedding.bride_info,
            full_name: brideFamily.fullName,
            short_name: brideFamily.shortName,
            father_name: brideFamily.fatherName || null,
            mother_name: brideFamily.motherName || null,
            family_address: brideFamily.familyAddress || null,
          },
          groom_event: {
            ...wedding.groom_event,
            solar_date: groomEvent.solarDate,
            lunar_date: groomEvent.lunarDate,
            time_range: groomEvent.timeRange,
            venue_name: groomEvent.venueName,
            address: groomEvent.address,
            address_text: groomEvent.address,
            map_url: groomEvent.mapUrl.trim() || null,
          },
          bride_event: {
            ...wedding.bride_event,
            solar_date: brideEvent.solarDate,
            lunar_date: brideEvent.lunarDate,
            time_range: brideEvent.timeRange,
            venue_name: brideEvent.venueName,
            address: brideEvent.address,
            address_text: brideEvent.address,
            map_url: brideEvent.mapUrl.trim() || null,
          },
          music_url: musicUrl.trim() || null,
          music_title: musicTitle || null,
          bank_info: bankInfo,
          og_image_url: ogImageUrl.trim() || null,
          album_urls: albumPhotos,
          custom_config: {
            ...wedding.custom_config,
            invitation_quote: invitationQuote || null,
          },
        }),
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
              isActive={isActive}
              groomFamily={groomFamily}
              brideFamily={brideFamily}
              groomEvent={groomEvent}
              brideEvent={brideEvent}
              groomBank={groomBank}
              brideBank={brideBank}
              musicUrl={musicUrl}
              musicTitle={musicTitle}
              invitationQuote={invitationQuote}
              ogImageUrl={ogImageUrl}
              albumPhotos={albumPhotos}
              isSaving={isSaving}
              saveError={saveError}
              saveSuccess={saveSuccess}
              onToggleActive={() => setIsActive((prev) => !prev)}
              onChangeGroomFamily={(patch) => setGroomFamily((prev) => ({ ...prev, ...patch }))}
              onChangeBrideFamily={(patch) => setBrideFamily((prev) => ({ ...prev, ...patch }))}
              onChangeGroomEvent={(patch) => setGroomEvent((prev) => ({ ...prev, ...patch }))}
              onChangeBrideEvent={(patch) => setBrideEvent((prev) => ({ ...prev, ...patch }))}
              onChangeGroomBank={(patch) => setGroomBank((prev) => ({ ...prev, ...patch }))}
              onChangeBrideBank={(patch) => setBrideBank((prev) => ({ ...prev, ...patch }))}
              onChangeMusic={(nextUrl, nextTitle) => {
                setMusicUrl(nextUrl);
                setMusicTitle(nextTitle);
              }}
              onChangeInvitationQuote={setInvitationQuote}
              onChangeOgImageUrl={setOgImageUrl}
              onChangeAlbumPhotos={setAlbumPhotos}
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
