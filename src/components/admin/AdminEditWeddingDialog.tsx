'use client';

import { useEffect, useState } from 'react';
import {
  buildBankInfoFromForm,
  EMPTY_PORTAL_FORM_VALUES,
  mapWeddingToPortalFormValues,
  type PortalWeddingFormValues,
} from '@/components/portal/portal-wedding-mapper';
import { PortalWeddingFormSections } from '@/components/portal/PortalWeddingFormSections';
import {
  AdminWeddingCustomizationFields,
  buildCustomizationApiPayload,
  cleanSystemDefaultQuote,
  createEmptyWeddingCustomizationState,
  mapWeddingToCustomizationState,
  validateCustomizationState,
  type WeddingCustomizationFormState,
} from '@/components/admin/AdminWeddingCustomizationFields';
import { AlbumManagerField } from '@/components/shared/AlbumManagerField';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { OgImageUploaderField } from '@/components/shared/OgImageUploaderField';
import { VideoManagerField, type VideoManagerValue } from '@/components/shared/VideoManagerField';
import {
  Button,
  Card,
  Dialog,
  Field,
  Input,
  Label,
  Notice,
  Select,
  Textarea,
} from '@/components/ui';
import {
  resolveAllowedBasicSide,
  resolveEffectiveWeddingPackageType,
  type PricingPackageSpec,
  type PricingPackageType,
} from '@/config/pricing-packages';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';
import type { WeddingRecord } from '@/types/wedding.types';
import { MIN_LOOP_DURATION_SECONDS } from '@/validators/music.validator';

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Tối giản',
};

interface AdminEditWeddingDialogProps {
  wedding: WeddingRecord | null;
  templates: TemplateRecord[];
  pricingPackages: PricingPackageSpec[];
  onClose: () => void;
  onSaved: (updatedWedding: WeddingRecord) => void;
  onNotice: (message: string | null) => void;
}

function validatePartialBankSide(
  label: string,
  bank: PortalWeddingFormValues['groomBank'],
  qrUrl: string,
): string | null {
  const hasAny =
    Boolean(bank.bankName.trim()) ||
    Boolean(bank.accountNumber.trim()) ||
    Boolean(bank.accountHolder.trim()) ||
    Boolean(qrUrl.trim());
  if (!hasAny) {
    return null;
  }
  if (!bank.bankName.trim() || !bank.accountNumber.trim() || !bank.accountHolder.trim()) {
    return `Vui lòng điền đủ tên ngân hàng, số tài khoản và chủ tài khoản ${label} (hoặc xóa trống để ẩn).`;
  }
  return null;
}

/**
 * Hộp thoại Quản trị viên chỉnh sửa trọn gói toàn bộ nội dung, mẫu giao diện,
 * gói dịch vụ, ảnh, nhạc nền và video của thiệp cưới đã xuất bản.
 */
export function AdminEditWeddingDialog({
  wedding,
  templates,
  pricingPackages,
  onClose,
  onSaved,
  onNotice,
}: AdminEditWeddingDialogProps) {
  const [templateId, setTemplateId] = useState('');
  const [packageType, setPackageType] = useState<PricingPackageType>('basic');
  const [basicInviteSide, setBasicInviteSide] = useState<'groom' | 'bride'>('groom');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customDesignIdea, setCustomDesignIdea] = useState('');
  const [form, setForm] = useState<PortalWeddingFormValues>(EMPTY_PORTAL_FORM_VALUES);
  const [customization, setCustomization] = useState<WeddingCustomizationFormState>(
    createEmptyWeddingCustomizationState,
  );
  const [videoValue, setVideoValue] = useState<VideoManagerValue>({
    video_url: null,
    video_title: 'Khoảnh khắc đáng nhớ',
    video_duration_seconds: null,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!wedding) {
      return;
    }

    const effectivePkg = resolveEffectiveWeddingPackageType(
      wedding.package_type,
      wedding.custom_config,
    );
    const resolvedSide =
      resolveAllowedBasicSide(effectivePkg, wedding.custom_config) ??
      (wedding.custom_config?.countdown_target_side === 'bride' ? 'bride' : 'groom');

    setTemplateId(wedding.template_id);
    setPackageType(effectivePkg);
    setBasicInviteSide(resolvedSide);
    setCustomerName(wedding.custom_config?.customer_name || '');
    setCustomerPhone(wedding.custom_config?.customer_phone || '');
    setCustomDesignIdea(wedding.custom_config?.custom_design_idea || '');
    const mappedForm = mapWeddingToPortalFormValues(wedding);
    setForm({
      ...mappedForm,
      invitationQuote: cleanSystemDefaultQuote(mappedForm.invitationQuote),
    });
    setCustomization(mapWeddingToCustomizationState(wedding));
    setVideoValue({
      video_url: wedding.custom_config?.video_url || null,
      video_title: wedding.custom_config?.video_title || 'Khoảnh khắc đáng nhớ',
      video_duration_seconds: wedding.custom_config?.video_duration_seconds ?? null,
    });
    setSaveError(null);
  }, [wedding]);

  const selectedPackageSpec =
    pricingPackages.find((pkg) => pkg.code === packageType) ?? pricingPackages[0];

  async function handleSave() {
    if (!wedding) {
      return;
    }

    setSaveError(null);
    onNotice(null);

    const groomBankError = validatePartialBankSide('Chú rể', form.groomBank, form.groomQrUrl);
    if (groomBankError) {
      setSaveError(groomBankError);
      return;
    }

    const brideBankError = validatePartialBankSide('Cô dâu', form.brideBank, form.brideQrUrl);
    if (brideBankError) {
      setSaveError(brideBankError);
      return;
    }

    if (
      form.musicConfig.mode !== 'none' &&
      form.musicConfig.endTime !== null &&
      form.musicConfig.endTime < form.musicConfig.startTime + MIN_LOOP_DURATION_SECONDS
    ) {
      setSaveError(
        `Giây kết thúc nhạc nền phải lớn hơn giây bắt đầu ít nhất ${MIN_LOOP_DURATION_SECONDS} giây (hoặc để trống).`,
      );
      return;
    }

    const customizationError = validateCustomizationState(customization);
    if (customizationError) {
      setSaveError(customizationError);
      return;
    }

    const customPayload = buildCustomizationApiPayload(customization);

    const groomFullName = form.groomFamily.fullName.trim() || 'Chú rể (Đang cập nhật)';
    const groomShortName =
      form.groomFamily.shortName.trim() ||
      (form.groomFamily.fullName.trim()
        ? groomFullName.split(' ').slice(-2).join(' ')
        : 'Chú rể');
    const brideFullName = form.brideFamily.fullName.trim() || 'Cô dâu (Đang cập nhật)';
    const brideShortName =
      form.brideFamily.shortName.trim() ||
      (form.brideFamily.fullName.trim()
        ? brideFullName.split(' ').slice(-2).join(' ')
        : 'Cô dâu');

    const groomAddress = form.groomEvent.address.trim() || 'Đang cập nhật địa chỉ';
    const brideAddress = form.brideEvent.address.trim() || 'Đang cập nhật địa chỉ';
    const bankInfo = buildBankInfoFromForm(form);

    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: wedding.id,
          template_id: templateId,
          package_type: packageType,
          basic_invite_side: packageType === 'basic' ? basicInviteSide : null,
          customer_name: customerName.trim() || null,
          customer_phone: customerPhone.trim() || null,
          custom_design_idea: customDesignIdea.trim() || null,
          groom_info: {
            ...wedding.groom_info,
            full_name: groomFullName,
            short_name: groomShortName,
            father_name: form.groomFamily.fatherName.trim() || null,
            mother_name: form.groomFamily.motherName.trim() || null,
            family_address: form.groomFamily.familyAddress.trim() || null,
          },
          bride_info: {
            ...wedding.bride_info,
            full_name: brideFullName,
            short_name: brideShortName,
            father_name: form.brideFamily.fatherName.trim() || null,
            mother_name: form.brideFamily.motherName.trim() || null,
            family_address: form.brideFamily.familyAddress.trim() || null,
          },
          groom_event: {
            ...wedding.groom_event,
            ceremony_name: customPayload.groomCeremonyName,
            solar_date: form.groomEvent.solarDate.trim() || wedding.groom_event.solar_date || '2026-12-20',
            lunar_date: form.groomEvent.lunarDate.trim() || 'Đang cập nhật ngày âm lịch',
            time_range: form.groomEvent.timeRange.trim() || wedding.groom_event.time_range || '11:00 - 13:30',
            venue_name: form.groomEvent.venueName.trim() || 'Đang cập nhật địa điểm',
            address: groomAddress,
            address_text: groomAddress,
            map_url: form.groomEvent.mapUrl.trim() || null,
          },
          bride_event: {
            ...wedding.bride_event,
            ceremony_name: customPayload.brideCeremonyName,
            solar_date: form.brideEvent.solarDate.trim() || wedding.bride_event.solar_date || '2026-12-20',
            lunar_date: form.brideEvent.lunarDate.trim() || 'Đang cập nhật ngày âm lịch',
            time_range: form.brideEvent.timeRange.trim() || wedding.bride_event.time_range || '09:00 - 11:00',
            venue_name: form.brideEvent.venueName.trim() || 'Đang cập nhật địa điểm',
            address: brideAddress,
            address_text: brideAddress,
            map_url: form.brideEvent.mapUrl.trim() || null,
          },
          invitation_quote: form.invitationQuote.trim() || null,
          timeline: customPayload.timeline,
          dresscode: customPayload.dresscode,
          copy_overrides: customPayload.copy_overrides,
          section_toggles: customPayload.section_toggles,
          bank_info: bankInfo,
          og_image_url: form.ogImageUrl.trim() || null,
          album_urls: form.albumPhotos,
          music_config: form.musicConfig,
          music_url: form.musicConfig.url,
          music_title: form.musicConfig.title || null,
          video_url: packageType === 'vip' ? videoValue.video_url : null,
          video_title: packageType === 'vip' ? videoValue.video_title.trim() || null : null,
          video_duration_seconds:
            packageType === 'vip' ? videoValue.video_duration_seconds : null,
        }),
      });

      const body = (await res.json()) as { wedding?: WeddingRecord; error?: string };
      if (!res.ok || !body.wedding) {
        setSaveError(body.error || 'Chưa thể lưu thay đổi cho thiệp cưới này.');
        return;
      }

      onSaved(body.wedding);
      onNotice('Đã cập nhật toàn bộ thông tin, hình ảnh và cấu hình thiệp thành công.');
      onClose();
    } catch {
      setSaveError('Lỗi kết nối khi lưu thay đổi thiệp cưới.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open={Boolean(wedding)}
      onClose={() => {
        if (!isSaving) {
          onClose();
        }
      }}
      closeOnBackdropClick={!isSaving}
      maxWidthClassName="sm:max-w-5xl"
      title={
        wedding
          ? `Chỉnh sửa thiệp: ${wedding.groom_info.short_name} & ${wedding.bride_info.short_name}`
          : ''
      }
      description="Cập nhật mẫu thiệp, gói dịch vụ, thông tin hai họ, lịch tổ chức, ảnh cưới, nhạc nền và video."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {saveError ? (
            <p className="text-sm font-medium text-red-600">{saveError}</p>
          ) : (
            <span className="text-xs text-site-muted">
              Mọi thay đổi sẽ hiển thị ngay trên thiệp của cặp đôi sau khi lưu.
            </span>
          )}
          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="md" disabled={isSaving} onClick={onClose}>
              Hủy
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={isSaving}
              loadingLabel="Đang lưu..."
              onClick={handleSave}
            >
              Lưu tất cả thay đổi
            </Button>
          </div>
        </div>
      }
    >
      {wedding && (
        <div className="space-y-6">
          {saveError && <Notice variant="danger">{saveError}</Notice>}

          {/* Mẫu giao diện, Gói dịch vụ & Thông tin khách hàng */}
          <Card variant="soft" className="space-y-4 border border-site-line p-4 sm:p-5">
            <div className="grid gap-4 md:grid-cols-2">
              <Field>
                <Label>Mẫu giao diện đang áp dụng</Label>
                <Select
                  value={templateId}
                  disabled={isSaving}
                  onChange={(e) => setTemplateId(e.target.value)}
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
                <Label>Gói dịch vụ áp dụng</Label>
                <Select
                  value={packageType}
                  disabled={isSaving}
                  onChange={(e) => setPackageType(e.target.value as PricingPackageType)}
                >
                  {pricingPackages.map((pkg) => (
                    <option key={pkg.code} value={pkg.code}>
                      {pkg.name} ({pkg.price_display}) - {pkg.photo_limit_label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {packageType === 'basic' ? (
              <div className="rounded-xl border border-site-line bg-site-surface p-3.5">
                <p className="text-sm font-semibold text-site-accent-text">
                  Nhánh xuất liên kết mời (Gói Cơ bản chỉ chọn 1 bên)
                </p>
                <p className="mt-0.5 text-xs text-site-muted">
                  Khách hàng chỉ được tạo liên kết mời cá nhân hóa cho bên được chọn; thiệp công khai vẫn hiển thị đầy đủ hai họ.
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {([
                    { value: 'groom' as const, label: 'Khách Nhà Trai' },
                    { value: 'bride' as const, label: 'Khách Nhà Gái' },
                  ]).map((option) => {
                    const active = basicInviteSide === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={isSaving}
                        onClick={() => setBasicInviteSide(option.value)}
                        aria-pressed={active}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                          active
                            ? 'bg-site-accent text-white shadow-sm'
                            : 'border border-site-line bg-site-surface-soft text-site-ink hover:border-site-accent/50'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-site-line bg-site-surface px-3.5 py-2.5 text-xs text-site-muted">
                <strong className="text-site-ink">{selectedPackageSpec?.name ?? 'Gói đã chọn'}:</strong>{' '}
                Mở khóa xuất liên kết mời cho cả <strong className="text-site-ink">Khách Nhà Trai</strong> và{' '}
                <strong className="text-site-ink">Khách Nhà Gái</strong>.
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <Field>
                <Label>Họ tên khách hàng</Label>
                <Input
                  type="text"
                  disabled={isSaving}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn Huấn"
                />
              </Field>
              <Field>
                <Label>Số điện thoại / Zalo khách hàng</Label>
                <Input
                  type="tel"
                  disabled={isSaving}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Ví dụ: 0912345678"
                />
              </Field>
            </div>

            <Field>
              <Label>Ghi chú ý tưởng làm thiệp theo yêu cầu (tùy chọn)</Label>
              <Textarea
                rows={2}
                maxLength={1000}
                disabled={isSaving}
                value={customDesignIdea}
                onChange={(e) => setCustomDesignIdea(e.target.value)}
                placeholder="Ghi chú riêng của khách hàng về số lượng ảnh hoặc bố cục thiệp..."
              />
            </Field>
          </Card>

          {/* Gia đình hai họ, Thời gian & Địa điểm, Ngân hàng & Mã QR */}
          <PortalWeddingFormSections
            groomFamily={form.groomFamily}
            brideFamily={form.brideFamily}
            groomEvent={form.groomEvent}
            brideEvent={form.brideEvent}
            groomBank={form.groomBank}
            brideBank={form.brideBank}
            groomQrUrl={form.groomQrUrl}
            brideQrUrl={form.brideQrUrl}
            qrUploadSlug={wedding.slug}
            requiredFields={false}
            onChangeGroomFamily={(patch) =>
              setForm((prev) => ({ ...prev, groomFamily: { ...prev.groomFamily, ...patch } }))
            }
            onChangeBrideFamily={(patch) =>
              setForm((prev) => ({ ...prev, brideFamily: { ...prev.brideFamily, ...patch } }))
            }
            onChangeGroomEvent={(patch) =>
              setForm((prev) => ({ ...prev, groomEvent: { ...prev.groomEvent, ...patch } }))
            }
            onChangeBrideEvent={(patch) =>
              setForm((prev) => ({ ...prev, brideEvent: { ...prev.brideEvent, ...patch } }))
            }
            onChangeGroomBank={(patch) =>
              setForm((prev) => ({ ...prev, groomBank: { ...prev.groomBank, ...patch } }))
            }
            onChangeBrideBank={(patch) =>
              setForm((prev) => ({ ...prev, brideBank: { ...prev.brideBank, ...patch } }))
            }
            onChangeGroomQrUrl={(url) => setForm((prev) => ({ ...prev, groomQrUrl: url }))}
            onChangeBrideQrUrl={(url) => setForm((prev) => ({ ...prev, brideQrUrl: url }))}
          />

          {/* Nhạc nền */}
          <Card variant="surface" className="space-y-4 p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-site-ink">Nhạc nền của thiệp cưới</h3>
            <MusicLibrarySelector
              label="Nhạc nền của thiệp cưới"
              value={form.musicConfig}
              onChange={(nextMusicConfig) =>
                setForm((prev) => ({ ...prev, musicConfig: nextMusicConfig }))
              }
              allowCustomUpload={true}
              weddingSlug={wedding.slug}
              disabled={isSaving}
            />
          </Card>

          {/* Bật/Tắt từng mục & Tùy chỉnh câu chữ riêng */}
          <AdminWeddingCustomizationFields
            state={customization}
            invitationQuote={form.invitationQuote}
            disabled={isSaving}
            onChangeInvitationQuote={(value) =>
              setForm((prev) => ({ ...prev, invitationQuote: value }))
            }
            onChangeState={setCustomization}
          />

          {/* Ảnh bìa chia sẻ Zalo / Messenger */}
          <OgImageUploaderField
            ogImageUrl={form.ogImageUrl}
            onChange={(nextUrl) => setForm((prev) => ({ ...prev, ogImageUrl: nextUrl }))}
            weddingSlugHint={wedding.slug}
            coupleLabelHint={`${form.groomFamily.shortName} ${form.brideFamily.shortName}`.trim()}
          />

          {/* Album ảnh cưới */}
          <AlbumManagerField
            photos={form.albumPhotos}
            onChange={(nextPhotos) => setForm((prev) => ({ ...prev, albumPhotos: nextPhotos }))}
            packageType={packageType}
            maxAlbumPhotos={selectedPackageSpec?.max_album_photos ?? null}
            weddingSlugHint={wedding.slug}
          />

          {/* Video kỷ niệm cho Gói Premium (799k) */}
          {packageType === 'vip' ? (
            <VideoManagerField
              weddingSlug={wedding.slug}
              value={videoValue}
              onChange={setVideoValue}
              disabled={isSaving}
            />
          ) : (
            <Notice variant="info">
              Chuyển sang Gói Premium (799.000 đ) để gắn video kỷ niệm dưới 30 giây và mở số lượng ảnh không giới hạn.
            </Notice>
          )}
        </div>
      )}
    </Dialog>
  );
}
