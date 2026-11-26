'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AlbumManagerField } from '@/components/shared/AlbumManagerField';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { OgImageUploaderField } from '@/components/shared/OgImageUploaderField';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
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
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-12 text-[#2D2426]">
        <div className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-7 shadow-sm sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8C3B4A]">
            Cổng Quản Lý Của Cô Dâu &amp; Chú Rể
          </p>
          <h1
            className="mt-2 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            {coupleHint}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#2D2426]/75">
            {packageSummaryLabel}. Nhập mã PIN 6 số được cấp để mở khóa trang tự sửa nội dung thiệp và xem danh sách khách xác nhận tham dự.
          </p>

          {isExpired ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs leading-relaxed text-red-800">
              Liên kết thiệp cưới này đã hết thời hạn lưu trữ theo gói dịch vụ. Vui lòng liên hệ để được hỗ trợ gia hạn.
            </div>
          ) : (
            <form onSubmit={handleUnlockPortal} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="portal-passcode-input"
                  className="block text-xs font-semibold text-[#2D2426]"
                >
                  Mã PIN bảo mật (6 số)
                </label>
                <input
                  id="portal-passcode-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Nhập mã PIN 6 chữ số"
                  className="mt-1.5 w-full rounded-2xl border border-black/15 px-4 py-3 text-center text-lg font-semibold tracking-[0.35em] outline-none focus:border-[#8C3B4A]"
                />
              </div>

              {authError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full rounded-full bg-[#8C3B4A] py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {isAuthenticating ? 'Đang kiểm tra...' : 'Mở khóa quản lý thiệp'}
              </button>
            </form>
          )}

          <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-black/10 pt-4 sm:flex-row">
            <Link
              href={`/${slug}`}
              className="text-xs font-medium text-[#8C3B4A] underline hover:opacity-80"
            >
              Quay lại xem trang thiệp cưới
            </Link>
            <ZaloConsultButton
              variant="outline"
              className="px-4 py-2 text-[11px] normal-case tracking-normal"
            />
          </div>
        </div>
      </div>
    );
  }

  // -------------------- GIAO DIỆN TỰ CHỈNH SỬA SAU KHI MỞ KHÓA --------------------
  return (
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-8 text-[#2D2426] sm:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/10 bg-white px-6 py-5 shadow-xs">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C3B4A]">
              Trang Tự Chỉnh Sửa Thiệp Cưới
            </p>
            <h1
              className="mt-1 text-2xl font-semibold sm:text-3xl"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              {wedding.groom_info.short_name} &amp; {wedding.bride_info.short_name}
            </h1>
            <p className="mt-1 text-xs text-[#2D2426]/75">
              Đang sử dụng: <span className="font-semibold">{packageSpec.name}</span> (
              {packageSpec.photo_limit_label} - {packageSpec.retention_label})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ZaloConsultButton
              variant="outline"
              className="px-4 py-2.5 text-xs normal-case tracking-normal"
            />
            <Link
              href={`/${slug}`}
              target="_blank"
              className="rounded-full bg-[#8C3B4A] px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Xem thiệp của bạn
            </Link>
            <button
              type="button"
              onClick={() => {
                setVerifiedPasscode(null);
                setWedding(null);
                setPasscodeInput('');
              }}
              className="rounded-full border border-black/15 px-4 py-2.5 text-xs font-semibold text-[#2D2426] hover:bg-black/5"
            >
              Khóa lại
            </button>
          </div>
        </header>

        {/* Thanh chuyển mục */}
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('edit-info')}
            aria-pressed={activeTab === 'edit-info'}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${activeTab === 'edit-info'
              ? 'bg-[#8C3B4A] text-white'
              : 'border border-black/15 bg-white text-[#2D2426]'
              }`}
          >
            Tự sửa thông tin &amp; Album ảnh
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('invite-links')}
            aria-pressed={activeTab === 'invite-links'}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${activeTab === 'invite-links'
              ? 'bg-[#8C3B4A] text-white'
              : 'border border-black/15 bg-white text-[#2D2426]'
              }`}
          >
            Tạo link mời cá nhân hóa
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wishes-rsvp')}
            aria-pressed={activeTab === 'wishes-rsvp'}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${activeTab === 'wishes-rsvp'
              ? 'bg-[#8C3B4A] text-white'
              : 'border border-black/15 bg-white text-[#2D2426]'
              }`}
          >
            Khách xác nhận tham dự &amp; Lời chúc ({wishes.length})
          </button>
        </div>

        {/* TAB 2: TRÌNH TẠO LINK MỜI CÁ NHÂN HÓA */}
        {activeTab === 'invite-links' && <PersonalizedInviteGenerator slug={slug} />}

        {/* TAB 1: FORM TỰ CHỈNH SỬA THÔNG TIN CƠ BẢN + ALBUM GIỚI HẠN THEO GÓI */}
        {activeTab === 'edit-info' && (
          <form
            onSubmit={handleSaveChanges}
            className="space-y-8 rounded-3xl border border-black/10 bg-white p-6 shadow-xs sm:p-8"
          >
            {/* Công tắc Bật/Tắt thiệp */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-[#FAF8F5] p-4">
              <div>
                <p className="text-sm font-semibold">Trạng thái hiển thị thiệp công khai</p>
                <p className="mt-0.5 text-xs text-[#2D2426]/70">
                  {isActive
                    ? 'Thiệp đang mở để khách mời truy cập và gửi lời chúc.'
                    : 'Thiệp đang tạm đóng.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsActive((prev) => !prev)}
                className={`rounded-full px-5 py-2 text-xs font-semibold transition ${isActive
                  ? 'bg-emerald-700 text-white'
                  : 'border border-black/20 bg-white text-[#2D2426]'
                  }`}
              >
                {isActive ? 'Đang bật (Bấm để đóng thiệp)' : 'Đang đóng (Bấm để mở lại)'}
              </button>
            </div>

            {/* Tên cô dâu chú rể & tên bố mẹ hai bên */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h2 className="text-sm font-semibold text-[#8C3B4A]">Gia đình Nhà Trai</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">Tên gọi chú rể</label>
                    <input
                      type="text"
                      required
                      value={groomShortName}
                      onChange={(e) => setGroomShortName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">Họ tên đầy đủ</label>
                    <input
                      type="text"
                      required
                      value={groomFullName}
                      onChange={(e) => setGroomFullName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">Tên bố chú rể</label>
                    <input
                      type="text"
                      value={groomFatherName}
                      onChange={(e) => setGroomFatherName(e.target.value)}
                      placeholder="Ông Nguyễn Văn..."
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">Tên mẹ chú rể</label>
                    <input
                      type="text"
                      value={groomMotherName}
                      onChange={(e) => setGroomMotherName(e.target.value)}
                      placeholder="Bà Trần Thị..."
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">Địa chỉ gia đình</label>
                  <input
                    type="text"
                    value={groomFamilyAddress}
                    onChange={(e) => setGroomFamilyAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h2 className="text-sm font-semibold text-[#8C3B4A]">Gia đình Nhà Gái</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">Tên gọi cô dâu</label>
                    <input
                      type="text"
                      required
                      value={brideShortName}
                      onChange={(e) => setBrideShortName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">Họ tên đầy đủ</label>
                    <input
                      type="text"
                      required
                      value={brideFullName}
                      onChange={(e) => setBrideFullName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">Tên bố cô dâu</label>
                    <input
                      type="text"
                      value={brideFatherName}
                      onChange={(e) => setBrideFatherName(e.target.value)}
                      placeholder="Ông Lê Văn..."
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">Tên mẹ cô dâu</label>
                    <input
                      type="text"
                      value={brideMotherName}
                      onChange={(e) => setBrideMotherName(e.target.value)}
                      placeholder="Bà Phạm Thị..."
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">Địa chỉ gia đình</label>
                  <input
                    type="text"
                    value={brideFamilyAddress}
                    onChange={(e) => setBrideFamilyAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Giờ đón khách, ngày cưới, địa chỉ tổ chức */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h2 className="text-sm font-semibold">Thời gian &amp; Địa điểm Nhà Trai</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">
                      Ngày giờ khai tiệc chuẩn (chọn lịch)
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={toDateTimeLocalValue(groomSolarDate, groomTimeRange)}
                      onChange={(e) => {
                        const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                        setGroomSolarDate(solarDate);
                        setGroomTimeRange(
                          formatCeremonyTimeRange(startTime, extractEndTimeValue(groomTimeRange)),
                        );
                      }}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">
                      Giờ kết thúc dự kiến (tùy chọn)
                    </label>
                    <input
                      type="time"
                      value={extractEndTimeValue(groomTimeRange)}
                      onChange={(e) => {
                        const { startTime } = splitDateTimeLocalValue(
                          toDateTimeLocalValue(groomSolarDate, groomTimeRange),
                        );
                        setGroomTimeRange(formatCeremonyTimeRange(startTime, e.target.value));
                      }}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">Ngày âm lịch</label>
                  <input
                    type="text"
                    required
                    value={groomLunarDate}
                    onChange={(e) => setGroomLunarDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">Tên địa điểm</label>
                  <input
                    type="text"
                    required
                    value={groomVenueName}
                    onChange={(e) => setGroomVenueName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">Địa chỉ ghi bằng chữ</label>
                  <input
                    type="text"
                    required
                    value={groomAddress}
                    onChange={(e) => setGroomAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">
                    Link Google Maps (tùy chọn, gắn vào nút Mở bản đồ chỉ đường)
                  </label>
                  <input
                    type="url"
                    value={groomMapUrl}
                    onChange={(e) => setGroomMapUrl(e.target.value)}
                    placeholder="https://maps.app.goo.gl/... hoặc link Google Maps"
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h2 className="text-sm font-semibold">Thời gian &amp; Địa điểm Nhà Gái</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">
                      Ngày giờ khai tiệc chuẩn (chọn lịch)
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={toDateTimeLocalValue(brideSolarDate, brideTimeRange)}
                      onChange={(e) => {
                        const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                        setBrideSolarDate(solarDate);
                        setBrideTimeRange(
                          formatCeremonyTimeRange(startTime, extractEndTimeValue(brideTimeRange)),
                        );
                      }}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">
                      Giờ kết thúc dự kiến (tùy chọn)
                    </label>
                    <input
                      type="time"
                      value={extractEndTimeValue(brideTimeRange)}
                      onChange={(e) => {
                        const { startTime } = splitDateTimeLocalValue(
                          toDateTimeLocalValue(brideSolarDate, brideTimeRange),
                        );
                        setBrideTimeRange(formatCeremonyTimeRange(startTime, e.target.value));
                      }}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">Ngày âm lịch</label>
                  <input
                    type="text"
                    required
                    value={brideLunarDate}
                    onChange={(e) => setBrideLunarDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">Tên địa điểm</label>
                  <input
                    type="text"
                    required
                    value={brideVenueName}
                    onChange={(e) => setBrideVenueName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">Địa chỉ ghi bằng chữ</label>
                  <input
                    type="text"
                    required
                    value={brideAddress}
                    onChange={(e) => setBrideAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium opacity-75">
                    Link Google Maps (tùy chọn, gắn vào nút Mở bản đồ chỉ đường)
                  </label>
                  <input
                    type="url"
                    value={brideMapUrl}
                    onChange={(e) => setBrideMapUrl(e.target.value)}
                    placeholder="https://maps.app.goo.gl/... hoặc link Google Maps"
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Số tài khoản mừng cưới hai họ */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h2 className="text-sm font-semibold">Số tài khoản mừng cưới Chú rể</h2>
                <input
                  type="text"
                  value={groomBankName}
                  onChange={(e) => setGroomBankName(e.target.value)}
                  placeholder="Tên ngân hàng"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={groomAccountNumber}
                  onChange={(e) => setGroomAccountNumber(e.target.value)}
                  placeholder="Số tài khoản"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={groomAccountHolder}
                  onChange={(e) => setGroomAccountHolder(e.target.value)}
                  placeholder="Tên chủ tài khoản"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h2 className="text-sm font-semibold">Số tài khoản mừng cưới Cô dâu</h2>
                <input
                  type="text"
                  value={brideBankName}
                  onChange={(e) => setBrideBankName(e.target.value)}
                  placeholder="Tên ngân hàng"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={brideAccountNumber}
                  onChange={(e) => setBrideAccountNumber(e.target.value)}
                  placeholder="Số tài khoản"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={brideAccountHolder}
                  onChange={(e) => setBrideAccountHolder(e.target.value)}
                  placeholder="Tên chủ tài khoản"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* Nhạc nền từ kho chuẩn & Lời ngỏ */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-black/10 p-4">
                <MusicLibrarySelector
                  musicUrl={musicUrl}
                  musicTitle={musicTitle}
                  onChangeMusic={(nextUrl, nextTitle) => {
                    setMusicUrl(nextUrl);
                    setMusicTitle(nextTitle);
                  }}
                />
              </div>
              <div className="rounded-2xl border border-black/10 p-4">
                <label className="block text-xs font-semibold">Lời ngỏ trang trọng đầu thiệp</label>
                <textarea
                  rows={3}
                  value={invitationQuote}
                  onChange={(e) => setInvitationQuote(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-black/15 px-3.5 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
              </div>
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
              <div className="rounded-2xl border border-[#8C3B4A]/20 bg-[#FFF9FA] p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C3B4A]">
                  Video kỷ niệm dưới 30 giây (Gói Premium)
                </p>
                {wedding.custom_config?.video_url ? (
                  <div className="mt-2 space-y-2">
                    <p className="text-xs leading-relaxed text-[#2D2426]/80">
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
                  <p className="mt-1.5 text-xs leading-relaxed text-[#2D2426]/80">
                    Gói Premium cho phép gắn thêm 1 video kỷ niệm dưới 30 giây ngay bên trên phần gửi lời chúc và xác nhận tham dự. Bạn chỉ cần gửi video qua Zalo cho cửa hàng để quản trị viên trực tiếp gắn lên thiệp giúp bạn.
                  </p>
                )}
              </div>
            )}

            {saveError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {saveError}
              </p>
            )}
            {saveSuccess && (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                {saveSuccess}
              </p>
            )}

            <div className="flex justify-end border-t border-black/10 pt-5">
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-full bg-[#8C3B4A] px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {isSaving ? 'Đang lưu thay đổi...' : 'Lưu'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: BẢNG QUẢN LÝ LỜI CHÚC & ĐIỂM DANH RSVP */}
        {activeTab === 'wishes-rsvp' && (
          <RsvpWishesManager
            slug={slug}
            wishes={wishes}
            analytics={analytics}
            onToggleWishApproval={handleToggleWishApproval}
          />
        )}
      </div>
    </div>
  );
}
