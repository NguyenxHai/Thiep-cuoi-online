'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  AdminCreateWeddingDetails,
  createInitialWeddingDraftState,
  type CreateWeddingDraftState,
} from '@/components/admin/AdminCreateWeddingDetails';
import { VideoManagerField } from '@/components/shared/VideoManagerField';
import {
  Button,
  ButtonLink,
  Card,
  Field,
  Input,
  Label,
  Select,
  Textarea,
} from '@/components/ui';
import {
  buildCustomizationApiPayload,
  validateCustomizationState,
} from '@/components/admin/AdminWeddingCustomizationFields';
import type { PricingPackageSpec, PricingPackageType } from '@/config/pricing-packages';
import type { OrderRecord, OrderStatus } from '@/types/order.types';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';
import { copyTextToClipboard } from '@/utils/clipboard';
import { MIN_LOOP_DURATION_SECONDS } from '@/validators/music.validator';

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Tối giản',
};

interface PublishedWeddingOutcome {
  slug: string;
  passcode: string;
  wedding_url: string;
}

interface AdminCreateWeddingTabProps {
  templates: TemplateRecord[];
  pricingPackages: PricingPackageSpec[];
  linkedOrder: OrderRecord | null;
  onClearLinkedOrder: () => void;
  onCompleteLinkedOrder: (orderId: string, status: OrderStatus) => Promise<void>;
  onPublishedRefresh: () => Promise<void>;
  onNotice: (message: string | null) => void;
  onError: (message: string | null) => void;
}

/**
 * Tab khởi tạo & xuất bản thiệp cưới mới trong Bảng điều khiển quản trị.
 */
export function AdminCreateWeddingTab({
  templates,
  pricingPackages,
  linkedOrder,
  onClearLinkedOrder,
  onCompleteLinkedOrder,
  onPublishedRefresh,
  onNotice,
  onError,
}: AdminCreateWeddingTabProps) {
  const activeTemplates = templates.filter((t) => t.status === 'published');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    activeTemplates[0]?.id ?? templates[0]?.id ?? '',
  );
  const [selectedPackageType, setSelectedPackageType] = useState<PricingPackageType>('basic');
  const [draft, setDraft] = useState<CreateWeddingDraftState>(createInitialWeddingDraftState);
  const [isPublishingWedding, setIsPublishingWedding] = useState(false);
  const [publishedOutcome, setPublishedOutcome] = useState<PublishedWeddingOutcome | null>(null);
  const [copiedHandover, setCopiedHandover] = useState(false);

  useEffect(() => {
    if (!linkedOrder) {
      return;
    }

    const matchedTemplate =
      templates.find((t) => t.id === linkedOrder.template_id) ??
      templates.find((t) => t.slug === linkedOrder.template_slug) ??
      templates[0];

    if (matchedTemplate) {
      setSelectedTemplateId(matchedTemplate.id);
    }
    setSelectedPackageType(linkedOrder.package_type);
    setDraft((prev) => ({
      ...prev,
      customerName: linkedOrder.customer_name,
      customerPhone: linkedOrder.customer_zalo_phone,
      customDesignIdea: linkedOrder.custom_idea || '',
      groomFullName: linkedOrder.customer_name,
      groomShortName:
        linkedOrder.customer_name.split(' ').slice(-2).join(' ') || linkedOrder.customer_name,
    }));
    setPublishedOutcome(null);
  }, [linkedOrder, templates]);

  const selectedPackageSpec =
    pricingPackages.find((p) => p.code === selectedPackageType) ?? pricingPackages[0];

  function patchDraft(patch: Partial<CreateWeddingDraftState>) {
    setDraft((prev) => ({ ...prev, ...patch }));
  }

  async function handlePublishWedding(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError(null);
    onNotice(null);
    setPublishedOutcome(null);

    if (
      draft.musicConfig.mode !== 'none' &&
      draft.musicConfig.endTime !== null &&
      draft.musicConfig.endTime < draft.musicConfig.startTime + MIN_LOOP_DURATION_SECONDS
    ) {
      onError(
        `Giây kết thúc nhạc nền phải lớn hơn giây bắt đầu ít nhất ${MIN_LOOP_DURATION_SECONDS} giây (hoặc để trống).`,
      );
      return;
    }

    const customizationError = validateCustomizationState(draft.customization);
    if (customizationError) {
      onError(customizationError);
      return;
    }

    const customPayload = buildCustomizationApiPayload(draft.customization);

    setIsPublishingWedding(true);

    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_id: selectedTemplateId,
          package_type: selectedPackageType,
          customer_name: draft.customerName,
          customer_phone: draft.customerPhone,
          groom_full_name: draft.groomFullName,
          groom_short_name: draft.groomShortName,
          groom_father_name: draft.groomFatherName,
          groom_mother_name: draft.groomMotherName,
          groom_family_address: draft.groomFamilyAddress,
          bride_full_name: draft.brideFullName,
          bride_short_name: draft.brideShortName,
          bride_father_name: draft.brideFatherName,
          bride_mother_name: draft.brideMotherName,
          bride_family_address: draft.brideFamilyAddress,
          groom_solar_date: draft.groomSolarDate,
          groom_lunar_date: draft.groomLunarDate,
          groom_time_range: draft.groomTimeRange,
          groom_venue_name: draft.groomVenueName,
          groom_address: draft.groomAddress,
          groom_map_url: draft.groomMapUrl,
          groom_ceremony_name: customPayload.groomCeremonyName,
          bride_solar_date: draft.brideSolarDate,
          bride_lunar_date: draft.brideLunarDate,
          bride_time_range: draft.brideTimeRange,
          bride_venue_name: draft.brideVenueName,
          bride_address: draft.brideAddress,
          bride_map_url: draft.brideMapUrl,
          bride_ceremony_name: customPayload.brideCeremonyName,
          basic_invite_side: selectedPackageType === 'basic' ? draft.basicInviteSide : null,
          music_title: draft.musicConfig.title,
          music_url: draft.musicConfig.url ?? '',
          music_config: draft.musicConfig,
          invitation_quote: draft.invitationQuote,
          timeline: customPayload.timeline,
          dresscode: customPayload.dresscode,
          copy_overrides: customPayload.copy_overrides,
          section_toggles: customPayload.section_toggles,
          groom_bank_name: draft.groomBankName,
          groom_account_number: draft.groomAccountNumber,
          groom_account_holder: draft.groomAccountHolder,
          groom_qr_url: draft.groomQrUrl.trim() || undefined,
          bride_bank_name: draft.brideBankName,
          bride_account_number: draft.brideAccountNumber,
          bride_account_holder: draft.brideAccountHolder,
          bride_qr_url: draft.brideQrUrl.trim() || undefined,
          og_image_url: draft.ogImageUrl.trim() || null,
          album_urls: draft.albumPhotos,
          custom_design_idea: draft.customDesignIdea.trim() || null,
          ...(selectedPackageType === 'vip'
            ? {
                video_url: draft.videoValue.video_url,
                video_title: draft.videoValue.video_title.trim() || null,
                video_duration_seconds: draft.videoValue.video_duration_seconds,
              }
            : {}),
        }),
      });

      const body = (await res.json()) as {
        slug?: string;
        passcode?: string;
        wedding_url?: string;
        error?: string;
      };

      if (!res.ok || !body.slug || !body.passcode) {
        onError(body.error || 'Chưa thể xuất bản thiệp cưới.');
        return;
      }

      setPublishedOutcome({
        slug: body.slug,
        passcode: body.passcode,
        wedding_url: body.wedding_url || `/${body.slug}`,
      });
      if (linkedOrder) {
        await onCompleteLinkedOrder(linkedOrder.id, 'completed');
        onClearLinkedOrder();
      }
      onNotice('Đã xuất bản thiệp cưới thành công.');
      await onPublishedRefresh();
    } catch {
      onError('Lỗi kết nối khi xuất bản thiệp.');
    } finally {
      setIsPublishingWedding(false);
    }
  }

  async function handleCopyHandoverInfo(outcome: PublishedWeddingOutcome) {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const fullUrl = `${origin}${outcome.wedding_url}`;
    const portalUrl = `${origin}/quan-ly/${outcome.slug}`;
    const text = `Liên kết thiệp cưới của bạn: ${fullUrl}\nCổng tạo lời mời cá nhân hóa & theo dõi khách tham dự: ${portalUrl}\nMã PIN bảo mật (6 số): ${outcome.passcode}`;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedHandover(true);
      setTimeout(() => setCopiedHandover(false), 2500);
    }
  }

  return (
    <form
      onSubmit={handlePublishWedding}
      className="space-y-8 rounded-3xl border border-site-line bg-site-surface p-5 shadow-sm sm:p-8"
    >
      <div className="border-b border-site-line pb-4">
        <h2 className="font-siteSans text-xl font-semibold text-site-ink sm:text-2xl">
          Khởi tạo &amp; xuất bản thiệp cưới mới
        </h2>
        <p className="mt-1 text-sm text-site-muted">
          Khi bấm Xuất bản, hệ thống tự sinh đường dẫn riêng không trùng lặp và một mã PIN bảo mật 6 số.
        </p>
        {linkedOrder && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-site-line bg-site-accent-soft/40 px-4 py-2.5 text-sm">
            <span>
              Đang tạo thiệp từ yêu cầu của <strong>{linkedOrder.customer_name}</strong> (Zalo:{' '}
              <strong>{linkedOrder.customer_zalo_phone}</strong>)
            </span>
            <Button variant="ghost" size="sm" onClick={onClearLinkedOrder}>
              Hủy liên kết đơn
            </Button>
          </div>
        )}
      </div>

      {publishedOutcome && (
        <Card variant="highlight" className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-site-accent-text">
            Đã xuất bản thiệp cưới hoàn chỉnh
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-site-line bg-site-surface-soft p-3.5">
              <p className="text-xs text-site-muted">Trạng thái thiệp</p>
              <p className="mt-1 text-sm font-semibold text-site-accent-text">
                Sẵn sàng gửi tới khách mời
              </p>
            </div>
            <div className="rounded-xl border border-site-line bg-site-surface-soft p-3.5">
              <p className="text-xs text-site-muted">Mã PIN bảo mật (6 số)</p>
              <p className="mt-1 text-lg font-bold tracking-[0.25em] text-site-ink">
                {publishedOutcome.passcode}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={publishedOutcome.wedding_url} external variant="primary" size="md">
              Mở xem thiệp vừa xuất bản
            </ButtonLink>
            <Button
              variant="secondary"
              size="md"
              onClick={() => handleCopyHandoverInfo(publishedOutcome)}
            >
              {copiedHandover ? 'Đã sao chép thông tin bàn giao' : 'Sao chép liên kết và mã PIN'}
            </Button>
          </div>
        </Card>
      )}

      {/* Chọn mẫu & gói */}
      <div className="grid gap-5 md:grid-cols-2">
        <Field>
          <Label>Chọn mẫu giao diện áp dụng</Label>
          <Select
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
          >
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name} ({STYLE_LABELS[tpl.style_category]}
                {tpl.status === 'draft'
                  ? ' - Bản nháp'
                  : tpl.status === 'archived'
                    ? ' - Đang ẩn'
                    : ''}
                )
              </option>
            ))}
          </Select>
        </Field>

        <Field>
          <Label>Chọn gói dịch vụ áp dụng</Label>
          <Select
            value={selectedPackageType}
            onChange={(e) => setSelectedPackageType(e.target.value as PricingPackageType)}
          >
            {pricingPackages.map((pkg) => (
              <option key={pkg.code} value={pkg.code}>
                {pkg.name} ({pkg.price_display}) - {pkg.photo_limit_label} - {pkg.retention_label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {/* Nhánh xuất liên kết mời theo gói dịch vụ */}
      {selectedPackageType === 'basic' ? (
        <Card variant="soft" className="space-y-3 border border-site-line">
          <div>
            <h3 className="text-sm font-semibold text-site-accent-text">
              Nhánh xuất liên kết mời (Gói Cơ bản chỉ chọn 1 bên)
            </h3>
            <p className="mt-0.5 text-sm text-site-muted">
              Khách hàng dùng Gói Cơ bản chỉ được tạo liên kết mời cá nhân hóa cho duy nhất một bên gia đình đã chọn. Thiệp công khai vẫn hiển thị đầy đủ thông tin hai họ.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {([
              { value: 'groom' as const, label: 'Khách Nhà Trai' },
              { value: 'bride' as const, label: 'Khách Nhà Gái' },
            ]).map((option) => {
              const active = draft.basicInviteSide === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => patchDraft({ basicInviteSide: option.value })}
                  aria-pressed={active}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-site-accent text-white shadow-sm'
                      : 'border border-site-line bg-site-surface text-site-ink hover:border-site-accent/50'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </Card>
      ) : (
        <div className="rounded-2xl border border-site-line bg-site-surface-soft/70 px-4 py-3 text-sm text-site-muted">
          <strong className="text-site-ink">{selectedPackageSpec?.name ?? 'Gói đã chọn'}:</strong>{' '}
          Mở khóa xuất liên kết mời cá nhân hóa cho cả{' '}
          <strong className="text-site-ink">Khách Nhà Trai</strong> và{' '}
          <strong className="text-site-ink">Khách Nhà Gái</strong> trong trang quản lý khách hàng.
        </div>
      )}

      {/* Thông tin khách hàng (bắt buộc) */}
      <Card variant="soft" className="border border-site-line">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-site-accent-text">
            Thông tin khách hàng (Bắt buộc)
          </h3>
          <p className="mt-0.5 text-sm text-site-muted">
            Sau khi xuất bản thiệp hoàn chỉnh, bạn gửi liên kết thiệp, cổng tạo lời mời cá nhân hóa và mã PIN 6 số cho khách.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field required>
            <Label>Họ tên khách hàng</Label>
            <Input
              type="text"
              minLength={2}
              value={draft.customerName}
              onChange={(e) => patchDraft({ customerName: e.target.value })}
              placeholder="Ví dụ: Nguyễn Văn Huấn"
            />
          </Field>
          <Field required>
            <Label>Số điện thoại / Zalo khách hàng</Label>
            <Input
              type="tel"
              minLength={6}
              value={draft.customerPhone}
              onChange={(e) => patchDraft({ customerPhone: e.target.value })}
              placeholder="Ví dụ: 0912345678"
            />
          </Field>
        </div>
      </Card>

      {/* Tùy biến theo ý tưởng riêng & Video kỷ niệm <30s cho Gói Premium (799k) */}
      {selectedPackageType === 'vip' && (
        <Card variant="soft" className="space-y-4 border border-site-line">
          <div>
            <h3 className="text-sm font-semibold text-site-accent-text">
              Yêu cầu thiết kế riêng &amp; Video kỷ niệm (&lt;30s)
            </h3>
            <p className="mt-0.5 text-sm text-site-muted">
              Gói cao cấp hỗ trợ số lượng ảnh cưới tùy chọn không giới hạn và 1 video dưới 30 giây gắn phía trên phần lời chúc.
            </p>
          </div>

          <Field>
            <Label>Ghi chú ý tưởng làm thiệp theo yêu cầu (tùy chọn)</Label>
            <Textarea
              rows={2}
              maxLength={1000}
              value={draft.customDesignIdea}
              onChange={(e) => patchDraft({ customDesignIdea: e.target.value })}
              placeholder="Ghi chú số lượng ảnh dự kiến, phong cách màu sắc, yêu cầu đặc biệt từ khách..."
            />
          </Field>

          <VideoManagerField
            weddingSlug={`${draft.groomShortName || draft.customerName || 'wedding'}-${draft.brideShortName || 'vip'}`}
            value={draft.videoValue}
            onChange={(nextVideo) => patchDraft({ videoValue: nextVideo })}
          />
        </Card>
      )}

      {/* Thông tin chi tiết thiệp (Không bắt buộc - khách tự điền sau bằng mã PIN) */}
      <AdminCreateWeddingDetails
        draft={draft}
        onPatch={patchDraft}
        selectedPackageType={selectedPackageType}
        selectedPackageSpec={selectedPackageSpec}
      />

      <div className="flex justify-end border-t border-site-line pt-5">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={isPublishingWedding}
          loadingLabel="Đang xuất bản thiệp..."
        >
          Xuất bản
        </Button>
      </div>
    </form>
  );
}
