'use client';

import { useState, type FormEvent } from 'react';
import { AlbumManagerField } from '@/components/shared/AlbumManagerField';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { OgImageUploaderField } from '@/components/shared/OgImageUploaderField';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import {
  Button,
  ButtonLink,
  Card,
  Field,
  Input,
  Label,
  Notice,
  SectionHeading,
  TabPanel,
  Tabs,
  Textarea,
} from '@/components/ui';
import {
  resolveEffectiveWeddingPackageType,
  type PricingPackageSpec,
} from '@/config/pricing-packages';
import type { AlbumPhoto, BankAccountDetail, PublicWeddingRecord } from '@/types/wedding.types';
import type { RsvpAnalyticsSummary, WishRecord } from '@/types/wish.types';
import {
  extractEndTimeValue,
  formatCeremonyTimeRange,
  splitDateTimeLocalValue,
  toDateTimeLocalValue,
} from '@/utils/date-calendar';
import { PersonalizedInviteGenerator } from './PersonalizedInviteGenerator';
import { RsvpWishesManager } from './RsvpWishesManager';

interface ClientPortalViewProps {
  slug: string;
  coupleHint: string;
  packageSummaryLabel: string;
  isExpired: boolean;
}

type PortalTabKey = 'edit-info' | 'invite-links' | 'wishes-rsvp';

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
 * Bảo vệ bằng mã PIN 6 số, không yêu cầu tạo tài khoản và tự khóa giới hạn ảnh theo gói 199k / 399k.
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
  const [groomFullName, setGroomFullName] = useState('');
  const [groomShortName, setGroomShortName] = useState('');
  const [groomFatherName, setGroomFatherName] = useState('');
  const [groomMotherName, setGroomMotherName] = useState('');
  const [groomFamilyAddress, setGroomFamilyAddress] = useState('');

  const [brideFullName, setBrideFullName] = useState('');
  const [brideShortName, setBrideShortName] = useState('');
  const [brideFatherName, setBrideFatherName] = useState('');
  const [brideMotherName, setBrideMotherName] = useState('');
  const [brideFamilyAddress, setBrideFamilyAddress] = useState('');

  const [groomSolarDate, setGroomSolarDate] = useState('');
  const [groomLunarDate, setGroomLunarDate] = useState('');
  const [groomTimeRange, setGroomTimeRange] = useState('');
  const [groomVenueName, setGroomVenueName] = useState('');
  const [groomAddress, setGroomAddress] = useState('');
  const [groomMapUrl, setGroomMapUrl] = useState('');

  const [brideSolarDate, setBrideSolarDate] = useState('');
  const [brideLunarDate, setBrideLunarDate] = useState('');
  const [brideTimeRange, setBrideTimeRange] = useState('');
  const [brideVenueName, setBrideVenueName] = useState('');
  const [brideAddress, setBrideAddress] = useState('');
  const [brideMapUrl, setBrideMapUrl] = useState('');

  const [groomBankName, setGroomBankName] = useState('');
  const [groomAccountNumber, setGroomAccountNumber] = useState('');
  const [groomAccountHolder, setGroomAccountHolder] = useState('');
  const [groomQrUrl, setGroomQrUrl] = useState('');

  const [brideBankName, setBrideBankName] = useState('');
  const [brideAccountNumber, setBrideAccountNumber] = useState('');
  const [brideAccountHolder, setBrideAccountHolder] = useState('');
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
    setGroomFullName(record.groom_info.full_name || '');
    setGroomShortName(record.groom_info.short_name || '');
    setGroomFatherName(record.groom_info.father_name || '');
    setGroomMotherName(record.groom_info.mother_name || '');
    setGroomFamilyAddress(record.groom_info.family_address || '');

    setBrideFullName(record.bride_info.full_name || '');
    setBrideShortName(record.bride_info.short_name || '');
    setBrideFatherName(record.bride_info.father_name || '');
    setBrideMotherName(record.bride_info.mother_name || '');
    setBrideFamilyAddress(record.bride_info.family_address || '');

    setGroomSolarDate(record.groom_event.solar_date || '');
    setGroomLunarDate(record.groom_event.lunar_date || '');
    setGroomTimeRange(record.groom_event.time_range || '');
    setGroomVenueName(record.groom_event.venue_name || '');
    setGroomAddress(record.groom_event.address_text || record.groom_event.address || '');
    setGroomMapUrl(record.groom_event.map_url || '');

    setBrideSolarDate(record.bride_event.solar_date || '');
    setBrideLunarDate(record.bride_event.lunar_date || '');
    setBrideTimeRange(record.bride_event.time_range || '');
    setBrideVenueName(record.bride_event.venue_name || '');
    setBrideAddress(record.bride_event.address_text || record.bride_event.address || '');
    setBrideMapUrl(record.bride_event.map_url || '');

    const groomBank = findBankBySide(record.bank_info ?? [], 'groom');
    setGroomBankName(groomBank.bank_name || '');
    setGroomAccountNumber(groomBank.account_number || '');
    setGroomAccountHolder(groomBank.account_holder || '');
    setGroomQrUrl(groomBank.qr_image_url || '');

    const brideBank = findBankBySide(record.bank_info ?? [], 'bride');
    setBrideBankName(brideBank.bank_name || '');
    setBrideAccountNumber(brideBank.account_number || '');
    setBrideAccountHolder(brideBank.account_holder || '');
    setBrideQrUrl(brideBank.qr_image_url || '');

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

      // Tải danh sách RSVP đầy đủ từ API riêng có kiểm tra Header passcode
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
    if (groomBankName.trim() && groomAccountNumber.trim() && groomAccountHolder.trim()) {
      bankInfo.push({
        side: 'groom',
        bank_name: groomBankName.trim(),
        account_number: groomAccountNumber.trim(),
        account_holder: groomAccountHolder.trim(),
        qr_image_url: groomQrUrl.trim() || null,
      });
    }
    if (brideBankName.trim() && brideAccountNumber.trim() && brideAccountHolder.trim()) {
      bankInfo.push({
        side: 'bride',
        bank_name: brideBankName.trim(),
        account_number: brideAccountNumber.trim(),
        account_holder: brideAccountHolder.trim(),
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
            full_name: groomFullName,
            short_name: groomShortName,
            father_name: groomFatherName || null,
            mother_name: groomMotherName || null,
            family_address: groomFamilyAddress || null,
          },
          bride_info: {
            ...wedding.bride_info,
            full_name: brideFullName,
            short_name: brideShortName,
            father_name: brideFatherName || null,
            mother_name: brideMotherName || null,
            family_address: brideFamilyAddress || null,
          },
          groom_event: {
            ...wedding.groom_event,
            solar_date: groomSolarDate,
            lunar_date: groomLunarDate,
            time_range: groomTimeRange,
            venue_name: groomVenueName,
            address: groomAddress,
            address_text: groomAddress,
            map_url: groomMapUrl.trim() || null,
          },
          bride_event: {
            ...wedding.bride_event,
            solar_date: brideSolarDate,
            lunar_date: brideLunarDate,
            time_range: brideTimeRange,
            venue_name: brideVenueName,
            address: brideAddress,
            address_text: brideAddress,
            map_url: brideMapUrl.trim() || null,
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

  // -------------------- GIAO DIỆN MÀN HÌNH ĐĂNG NHẬP BẰNG MÃ PIN --------------------
  if (!wedding || !packageSpec) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-site-bg px-4 py-12 text-site-ink">
        <Card variant="surface" className="w-full max-w-md rounded-3xl p-6 sm:p-8">
          <SectionHeading
            as="h1"
            eyebrow="Cổng quản lý cặp đôi"
            title={coupleHint}
            description={`${packageSummaryLabel}. Nhập mã PIN 6 chữ số được cấp để mở khóa trang tự sửa nội dung thiệp và xem danh sách khách xác nhận tham dự.`}
          />

          {isExpired ? (
            <Notice variant="danger" className="mt-6">
              Liên kết thiệp cưới này đã hết thời hạn lưu trữ theo gói dịch vụ. Vui lòng liên hệ để được hỗ trợ gia hạn.
            </Notice>
          ) : (
            <form onSubmit={handleUnlockPortal} className="mt-6 space-y-4">
              <Field id="portal-passcode-input" required>
                <Label>Mã PIN (6 chữ số)</Label>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Nhập mã PIN 6 chữ số"
                  className={
                    passcodeInput.length > 0
                      ? 'h-12 text-center text-lg font-semibold tracking-[0.28em]'
                      : 'h-12 text-center'
                  }
                />
              </Field>

              {authError && <Notice variant="danger">{authError}</Notice>}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isAuthenticating}
                loadingLabel="Đang kiểm tra..."
              >
                Mở khóa quản lý thiệp
              </Button>
            </form>
          )}

          <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-site-line pt-4 sm:flex-row">
            <ButtonLink href={`/${slug}`} variant="ghost" size="sm">
              Quay lại xem trang thiệp cưới
            </ButtonLink>
            <ZaloConsultButton variant="outline" />
          </div>
        </Card>
      </div>
    );
  }

  // -------------------- GIAO DIỆN TỰ CHỈNH SỬA SAU KHI MỞ KHÓA --------------------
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
            <form
              onSubmit={handleSaveChanges}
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
                onClick={() => setIsActive((prev) => !prev)}
              >
                {isActive ? 'Đang bật (Bấm để đóng thiệp)' : 'Đang đóng (Bấm để mở lại)'}
              </Button>
            </div>

            {/* Tên cô dâu chú rể & tên bố mẹ hai bên */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card variant="surface" className="space-y-3 p-4">
                <h2 className="font-serifEditorial text-base font-semibold text-site-accent-text">
                  Gia đình Nhà Trai
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field required>
                    <Label>Tên gọi chú rể</Label>
                    <Input
                      type="text"
                      value={groomShortName}
                      onChange={(e) => setGroomShortName(e.target.value)}
                    />
                  </Field>
                  <Field required>
                    <Label>Họ tên đầy đủ</Label>
                    <Input
                      type="text"
                      value={groomFullName}
                      onChange={(e) => setGroomFullName(e.target.value)}
                    />
                  </Field>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field>
                    <Label>Tên bố chú rể</Label>
                    <Input
                      type="text"
                      value={groomFatherName}
                      onChange={(e) => setGroomFatherName(e.target.value)}
                      placeholder="Ông Nguyễn Văn..."
                    />
                  </Field>
                  <Field>
                    <Label>Tên mẹ chú rể</Label>
                    <Input
                      type="text"
                      value={groomMotherName}
                      onChange={(e) => setGroomMotherName(e.target.value)}
                      placeholder="Bà Trần Thị..."
                    />
                  </Field>
                </div>
                <Field>
                  <Label>Địa chỉ gia đình</Label>
                  <Input
                    type="text"
                    value={groomFamilyAddress}
                    onChange={(e) => setGroomFamilyAddress(e.target.value)}
                  />
                </Field>
              </Card>

              <Card variant="surface" className="space-y-3 p-4">
                <h2 className="font-serifEditorial text-base font-semibold text-site-accent-text">
                  Gia đình Nhà Gái
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field required>
                    <Label>Tên gọi cô dâu</Label>
                    <Input
                      type="text"
                      value={brideShortName}
                      onChange={(e) => setBrideShortName(e.target.value)}
                    />
                  </Field>
                  <Field required>
                    <Label>Họ tên đầy đủ</Label>
                    <Input
                      type="text"
                      value={brideFullName}
                      onChange={(e) => setBrideFullName(e.target.value)}
                    />
                  </Field>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field>
                    <Label>Tên bố cô dâu</Label>
                    <Input
                      type="text"
                      value={brideFatherName}
                      onChange={(e) => setBrideFatherName(e.target.value)}
                      placeholder="Ông Lê Văn..."
                    />
                  </Field>
                  <Field>
                    <Label>Tên mẹ cô dâu</Label>
                    <Input
                      type="text"
                      value={brideMotherName}
                      onChange={(e) => setBrideMotherName(e.target.value)}
                      placeholder="Bà Phạm Thị..."
                    />
                  </Field>
                </div>
                <Field>
                  <Label>Địa chỉ gia đình</Label>
                  <Input
                    type="text"
                    value={brideFamilyAddress}
                    onChange={(e) => setBrideFamilyAddress(e.target.value)}
                  />
                </Field>
              </Card>
            </div>

            {/* Giờ đón khách, ngày cưới, địa chỉ tổ chức */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card variant="surface" className="space-y-3 p-4">
                <h2 className="font-serifEditorial text-base font-semibold text-site-ink">
                  Thời gian &amp; Địa điểm Nhà Trai
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field required>
                    <Label>Ngày giờ khai tiệc</Label>
                    <Input
                      type="datetime-local"
                      value={toDateTimeLocalValue(groomSolarDate, groomTimeRange)}
                      onChange={(e) => {
                        const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                        setGroomSolarDate(solarDate);
                        setGroomTimeRange(
                          formatCeremonyTimeRange(startTime, extractEndTimeValue(groomTimeRange)),
                        );
                      }}
                    />
                  </Field>
                  <Field>
                    <Label>Giờ kết thúc dự kiến</Label>
                    <Input
                      type="time"
                      value={extractEndTimeValue(groomTimeRange)}
                      onChange={(e) => {
                        const { startTime } = splitDateTimeLocalValue(
                          toDateTimeLocalValue(groomSolarDate, groomTimeRange),
                        );
                        setGroomTimeRange(formatCeremonyTimeRange(startTime, e.target.value));
                      }}
                    />
                  </Field>
                </div>
                <Field required>
                  <Label>Ngày âm lịch</Label>
                  <Input
                    type="text"
                    value={groomLunarDate}
                    onChange={(e) => setGroomLunarDate(e.target.value)}
                  />
                </Field>
                <Field required>
                  <Label>Tên địa điểm</Label>
                  <Input
                    type="text"
                    value={groomVenueName}
                    onChange={(e) => setGroomVenueName(e.target.value)}
                  />
                </Field>
                <Field required>
                  <Label>Địa chỉ ghi bằng chữ</Label>
                  <Input
                    type="text"
                    value={groomAddress}
                    onChange={(e) => setGroomAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                  />
                </Field>
                <Field>
                  <Label>Liên kết bản đồ chỉ đường</Label>
                  <Input
                    type="url"
                    value={groomMapUrl}
                    onChange={(e) => setGroomMapUrl(e.target.value)}
                    placeholder="https://maps.app.goo.gl/..."
                  />
                </Field>
              </Card>

              <Card variant="surface" className="space-y-3 p-4">
                <h2 className="font-serifEditorial text-base font-semibold text-site-ink">
                  Thời gian &amp; Địa điểm Nhà Gái
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field required>
                    <Label>Ngày giờ khai tiệc</Label>
                    <Input
                      type="datetime-local"
                      value={toDateTimeLocalValue(brideSolarDate, brideTimeRange)}
                      onChange={(e) => {
                        const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                        setBrideSolarDate(solarDate);
                        setBrideTimeRange(
                          formatCeremonyTimeRange(startTime, extractEndTimeValue(brideTimeRange)),
                        );
                      }}
                    />
                  </Field>
                  <Field>
                    <Label>Giờ kết thúc dự kiến</Label>
                    <Input
                      type="time"
                      value={extractEndTimeValue(brideTimeRange)}
                      onChange={(e) => {
                        const { startTime } = splitDateTimeLocalValue(
                          toDateTimeLocalValue(brideSolarDate, brideTimeRange),
                        );
                        setBrideTimeRange(formatCeremonyTimeRange(startTime, e.target.value));
                      }}
                    />
                  </Field>
                </div>
                <Field required>
                  <Label>Ngày âm lịch</Label>
                  <Input
                    type="text"
                    value={brideLunarDate}
                    onChange={(e) => setBrideLunarDate(e.target.value)}
                  />
                </Field>
                <Field required>
                  <Label>Tên địa điểm</Label>
                  <Input
                    type="text"
                    value={brideVenueName}
                    onChange={(e) => setBrideVenueName(e.target.value)}
                  />
                </Field>
                <Field required>
                  <Label>Địa chỉ ghi bằng chữ</Label>
                  <Input
                    type="text"
                    value={brideAddress}
                    onChange={(e) => setBrideAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                  />
                </Field>
                <Field>
                  <Label>Liên kết bản đồ chỉ đường</Label>
                  <Input
                    type="url"
                    value={brideMapUrl}
                    onChange={(e) => setBrideMapUrl(e.target.value)}
                    placeholder="https://maps.app.goo.gl/..."
                  />
                </Field>
              </Card>
            </div>

            {/* Số tài khoản mừng cưới hai họ */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card variant="surface" className="space-y-3 p-4">
                <h2 className="font-serifEditorial text-base font-semibold text-site-ink">
                  Số tài khoản mừng cưới Chú rể
                </h2>
                <Field>
                  <Label>Tên ngân hàng</Label>
                  <Input
                    type="text"
                    value={groomBankName}
                    onChange={(e) => setGroomBankName(e.target.value)}
                    placeholder="Ví dụ: Vietcombank"
                  />
                </Field>
                <Field>
                  <Label>Số tài khoản</Label>
                  <Input
                    type="text"
                    value={groomAccountNumber}
                    onChange={(e) => setGroomAccountNumber(e.target.value)}
                    placeholder="Nhập số tài khoản"
                  />
                </Field>
                <Field>
                  <Label>Tên chủ tài khoản</Label>
                  <Input
                    type="text"
                    value={groomAccountHolder}
                    onChange={(e) => setGroomAccountHolder(e.target.value)}
                    placeholder="Nhập họ tên chủ tài khoản"
                  />
                </Field>
              </Card>

              <Card variant="surface" className="space-y-3 p-4">
                <h2 className="font-serifEditorial text-base font-semibold text-site-ink">
                  Số tài khoản mừng cưới Cô dâu
                </h2>
                <Field>
                  <Label>Tên ngân hàng</Label>
                  <Input
                    type="text"
                    value={brideBankName}
                    onChange={(e) => setBrideBankName(e.target.value)}
                    placeholder="Ví dụ: Techcombank"
                  />
                </Field>
                <Field>
                  <Label>Số tài khoản</Label>
                  <Input
                    type="text"
                    value={brideAccountNumber}
                    onChange={(e) => setBrideAccountNumber(e.target.value)}
                    placeholder="Nhập số tài khoản"
                  />
                </Field>
                <Field>
                  <Label>Tên chủ tài khoản</Label>
                  <Input
                    type="text"
                    value={brideAccountHolder}
                    onChange={(e) => setBrideAccountHolder(e.target.value)}
                    placeholder="Nhập họ tên chủ tài khoản"
                  />
                </Field>
              </Card>
            </div>

            {/* Nhạc nền từ kho chuẩn & Lời ngỏ */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card variant="surface" className="p-4">
                <MusicLibrarySelector
                  musicUrl={musicUrl}
                  musicTitle={musicTitle}
                  onChangeMusic={(nextUrl, nextTitle) => {
                    setMusicUrl(nextUrl);
                    setMusicTitle(nextTitle);
                  }}
                />
              </Card>
              <Card variant="surface" className="p-4">
                <Field>
                  <Label>Lời ngỏ trang trọng đầu thiệp</Label>
                  <Textarea
                    rows={3}
                    value={invitationQuote}
                    onChange={(e) => setInvitationQuote(e.target.value)}
                  />
                </Field>
              </Card>
            </div>

            {/* Ảnh bìa chia sẻ OpenGraph 1200x630 (.jpg < 300KB) khi gửi link qua Zalo / Messenger */}
            <OgImageUploaderField
              ogImageUrl={ogImageUrl}
              onChange={setOgImageUrl}
              weddingSlugHint={slug}
              coupleLabelHint={`${groomShortName} ${brideShortName}`.trim() || slug}
              portalPasscode={verifiedPasscode ?? undefined}
            />

            {/* Album ảnh - Tự động khóa giới hạn tối đa theo Gói dịch vụ */}
            <AlbumManagerField
              photos={albumPhotos}
              onChange={setAlbumPhotos}
              packageType={resolveEffectiveWeddingPackageType(
                wedding.package_type,
                wedding.custom_config,
              )}
              maxAlbumPhotos={packageSpec.max_album_photos}
              weddingSlugHint={slug}
              portalPasscode={verifiedPasscode ?? undefined}
            />

            {resolveEffectiveWeddingPackageType(
              wedding.package_type,
              wedding.custom_config,
            ) === 'vip' && (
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
          </TabPanel>

          {/* TAB 3: BẢNG QUẢN LÝ LỜI CHÚC & ĐIỂM DANH RSVP */}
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
