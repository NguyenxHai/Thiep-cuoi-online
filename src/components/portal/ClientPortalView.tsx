'use client';

import { useState, type FormEvent } from 'react';
import { ZaloConsultButton } from '@/components/shared/ZaloConsultButton';
import {
  Button,
  ButtonLink,
  Card,
  Notice,
  SectionHeading,
  TabPanel,
  Tabs,
} from '@/components/ui';
import {
  resolveAllowedBasicSide,
  resolveEffectiveWeddingPackageType,
  type PricingPackageSpec,
} from '@/config/pricing-packages';
import type { PublicWeddingRecord } from '@/types/wedding.types';
import type { RsvpAnalyticsSummary, WishRecord } from '@/types/wish.types';
import { copyTextToClipboard } from '@/utils/clipboard';
import { PersonalizedInviteGenerator } from './PersonalizedInviteGenerator';
import { PortalLockScreen } from './PortalLockScreen';
import { RsvpWishesManager } from './RsvpWishesManager';

interface ClientPortalViewProps {
  slug: string;
  coupleHint: string;
  packageSummaryLabel: string;
  isExpired: boolean;
}

type PortalTabKey = 'invite-links' | 'wishes-rsvp';

/**
 * Cổng tạo liên kết mời cá nhân hóa và theo dõi khách tham dự dành cho Cô dâu & Chú rể (/quan-ly/[slug]).
 * Bảo vệ bằng mã PIN 6 số; toàn bộ nội dung và ảnh thiệp do Quản trị viên cập nhật trọn gói.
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
  const [activeTab, setActiveTab] = useState<PortalTabKey>('invite-links');
  const [copiedCommonLink, setCopiedCommonLink] = useState(false);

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

  const effectivePackage = resolveEffectiveWeddingPackageType(
    wedding.package_type,
    wedding.custom_config,
  );
  const lockedBasicSide = resolveAllowedBasicSide(wedding.package_type, wedding.custom_config);
  const lockedSideQuery = lockedBasicSide ? `?side=${lockedBasicSide === 'bride' ? 'gai' : 'trai'}` : '';
  const publicWeddingHref = `/${slug}${lockedSideQuery}`;

  async function handleCopyCommonLink() {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const ok = await copyTextToClipboard(`${origin}${publicWeddingHref}`);
    if (ok) {
      setCopiedCommonLink(true);
      setTimeout(() => setCopiedCommonLink(false), 2500);
    }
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
              eyebrow="Cổng gửi thiệp & Theo dõi khách mời"
              title={`${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`}
            />
            <p className="mt-1 text-sm text-site-muted">
              Đang sử dụng: <span className="font-semibold text-site-ink">{packageSpec.name}</span> (
              {packageSpec.photo_limit_label} - {packageSpec.retention_label})
              {lockedBasicSide && (
                <>
                  {' '}
                  • Nhánh thiệp:{' '}
                  <span className="font-semibold text-site-accent-text">
                    {lockedBasicSide === 'bride' ? 'Khách Nhà Gái' : 'Khách Nhà Trai'}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ZaloConsultButton label="Nhắn Zalo nhờ chỉnh sửa" variant="outline" />
            <ButtonLink href={publicWeddingHref} external variant="primary" size="md">
              Xem thiệp của bạn
            </ButtonLink>
            <Button variant="secondary" size="md" onClick={handleCopyCommonLink}>
              {copiedCommonLink ? 'Đã sao chép link chung' : 'Sao chép liên kết chung'}
            </Button>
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

        <Notice variant="info">
          Thông tin và hình ảnh trên thiệp đã được cửa hàng hoàn thiện. Nếu cần điều chỉnh nội dung, đổi ảnh hoặc cập nhật chi tiết tiệc, vui lòng bấm nút Nhắn Zalo nhờ chỉnh sửa ở trên.
        </Notice>

        {/* Thanh chuyển 2 mục dành cho khách hàng */}
        <Tabs
          value={activeTab}
          onChange={(tabId) => setActiveTab(tabId as PortalTabKey)}
          ariaLabel="Khu vực tạo liên kết và xem xác nhận tham dự"
          items={[
            { id: 'invite-links', label: 'Tạo liên kết mời cá nhân hóa' },
            { id: 'wishes-rsvp', label: 'Xác nhận tham dự & Lời chúc', badge: wishes.length },
          ]}
        >
          {/* TAB 1: TRÌNH TẠO LINK MỜI CÁ NHÂN HÓA */}
          <TabPanel id="invite-links">
            <PersonalizedInviteGenerator
              slug={slug}
              packageType={effectivePackage}
              lockedBasicSide={lockedBasicSide}
            />
          </TabPanel>

          {/* TAB 2: BẢNG QUẢN LÝ LỜI CHÚC & XÁC NHẬN THAM DỰ */}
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
