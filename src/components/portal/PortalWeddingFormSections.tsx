'use client';

import { type ChangeEvent, useId, useState } from 'react';
import { Button, Card, Field, FieldError, Input, Label } from '@/components/ui';
import {
  extractEndTimeValue,
  formatCeremonyTimeRange,
  splitDateTimeLocalValue,
  toDateTimeLocalValue,
} from '@/utils/date-calendar';
import { sanitizeBankAccountDigits } from '@/validators/wedding.validator';

export interface FamilySideFormState {
  shortName: string;
  fullName: string;
  fatherName: string;
  motherName: string;
  familyAddress: string;
}

export interface EventSideFormState {
  solarDate: string;
  lunarDate: string;
  timeRange: string;
  venueName: string;
  address: string;
  mapUrl: string;
}

export interface BankSideFormState {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

interface PortalWeddingFormSectionsProps {
  groomFamily: FamilySideFormState;
  brideFamily: FamilySideFormState;
  groomEvent: EventSideFormState;
  brideEvent: EventSideFormState;
  groomBank: BankSideFormState;
  brideBank: BankSideFormState;
  groomQrUrl?: string;
  brideQrUrl?: string;
  qrUploadSlug?: string;
  requiredFields?: boolean;
  onChangeGroomFamily: (patch: Partial<FamilySideFormState>) => void;
  onChangeBrideFamily: (patch: Partial<FamilySideFormState>) => void;
  onChangeGroomEvent: (patch: Partial<EventSideFormState>) => void;
  onChangeBrideEvent: (patch: Partial<EventSideFormState>) => void;
  onChangeGroomBank: (patch: Partial<BankSideFormState>) => void;
  onChangeBrideBank: (patch: Partial<BankSideFormState>) => void;
  onChangeGroomQrUrl?: (url: string) => void;
  onChangeBrideQrUrl?: (url: string) => void;
}

const MAX_QR_PHOTO_BYTES = 5 * 1024 * 1024;

function FamilySideCard({
  heading,
  roleLabel,
  requiredFields,
  state,
  onChange,
}: {
  heading: string;
  roleLabel: string;
  requiredFields: boolean;
  state: FamilySideFormState;
  onChange: (patch: Partial<FamilySideFormState>) => void;
}) {
  return (
    <Card variant="surface" className="space-y-3 p-4">
      <h2 className="font-siteSans text-base font-semibold text-site-accent-text">
        {heading}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field required={requiredFields}>
          <Label>Tên gọi {roleLabel}</Label>
          <Input
            type="text"
            value={state.shortName}
            onChange={(e) => onChange({ shortName: e.target.value })}
            placeholder={roleLabel === 'chú rể' ? 'Ví dụ: Văn Huấn' : 'Ví dụ: Thu Phương'}
          />
        </Field>
        <Field required={requiredFields}>
          <Label>Họ tên đầy đủ</Label>
          <Input
            type="text"
            value={state.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
            placeholder={
              roleLabel === 'chú rể' ? 'Ví dụ: Nguyễn Văn Huấn' : 'Ví dụ: Lê Thu Phương'
            }
          />
        </Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field>
          <Label>Tên bố {roleLabel}</Label>
          <Input
            type="text"
            value={state.fatherName}
            onChange={(e) => onChange({ fatherName: e.target.value })}
            placeholder="Ông Nguyễn Văn..."
          />
        </Field>
        <Field>
          <Label>Tên mẹ {roleLabel}</Label>
          <Input
            type="text"
            value={state.motherName}
            onChange={(e) => onChange({ motherName: e.target.value })}
            placeholder="Bà Trần Thị..."
          />
        </Field>
      </div>
      <Field>
        <Label>Địa chỉ gia đình</Label>
        <Input
          type="text"
          value={state.familyAddress}
          onChange={(e) => onChange({ familyAddress: e.target.value })}
          placeholder="Số nhà, thôn/xóm, xã/phường, tỉnh/thành phố..."
        />
      </Field>
    </Card>
  );
}

function EventSideCard({
  heading,
  requiredFields,
  state,
  onChange,
}: {
  heading: string;
  requiredFields: boolean;
  state: EventSideFormState;
  onChange: (patch: Partial<EventSideFormState>) => void;
}) {
  return (
    <Card variant="surface" className="space-y-3 p-4">
      <h2 className="font-siteSans text-base font-semibold text-site-ink">{heading}</h2>
      <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Field required={requiredFields}>
          <Label>Ngày giờ khai tiệc</Label>
          <Input
            type="datetime-local"
            className="px-3"
            value={toDateTimeLocalValue(state.solarDate, state.timeRange)}
            onChange={(e) => {
              const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
              onChange({
                solarDate,
                timeRange: formatCeremonyTimeRange(
                  startTime,
                  extractEndTimeValue(state.timeRange),
                ),
              });
            }}
          />
        </Field>
        <Field>
          <Label>Giờ kết thúc dự kiến</Label>
          <Input
            type="time"
            className="px-3"
            value={extractEndTimeValue(state.timeRange)}
            onChange={(e) => {
              const { startTime } = splitDateTimeLocalValue(
                toDateTimeLocalValue(state.solarDate, state.timeRange),
              );
              onChange({
                timeRange: formatCeremonyTimeRange(startTime, e.target.value),
              });
            }}
          />
        </Field>
      </div>
      <Field required={requiredFields}>
        <Label>Ngày âm lịch</Label>
        <Input
          type="text"
          value={state.lunarDate}
          onChange={(e) => onChange({ lunarDate: e.target.value })}
          placeholder="Ví dụ: Ngày 12 tháng 11 năm Bính Ngọ"
        />
      </Field>
      <Field required={requiredFields}>
        <Label>Tên địa điểm</Label>
        <Input
          type="text"
          value={state.venueName}
          onChange={(e) => onChange({ venueName: e.target.value })}
          placeholder="Ví dụ: Trung tâm Tiệc cưới Diamond Place hoặc Tư gia"
        />
      </Field>
      <Field required={requiredFields}>
        <Label>Địa chỉ ghi bằng chữ</Label>
        <Input
          type="text"
          value={state.address}
          onChange={(e) => onChange({ address: e.target.value })}
          placeholder="Ví dụ: Số nhà, tên đường, phường/xã, quận/huyện..."
        />
      </Field>
      <Field>
        <Label>Liên kết bản đồ chỉ đường</Label>
        <Input
          type="url"
          value={state.mapUrl}
          onChange={(e) => onChange({ mapUrl: e.target.value })}
          placeholder="https://maps.app.goo.gl/..."
        />
      </Field>
    </Card>
  );
}

function BankSideCard({
  heading,
  bankPlaceholder,
  state,
  qrUrl,
  qrUploadSlug,
  onChange,
  onChangeQrUrl,
}: {
  heading: string;
  bankPlaceholder: string;
  state: BankSideFormState;
  qrUrl?: string;
  qrUploadSlug?: string;
  onChange: (patch: Partial<BankSideFormState>) => void;
  onChangeQrUrl?: (url: string) => void;
}) {
  const qrInputId = useId();
  const [isUploadingQr, setIsUploadingQr] = useState(false);
  const [qrUploadError, setQrUploadError] = useState<string | null>(null);

  async function handleQrFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !onChangeQrUrl) {
      return;
    }

    setQrUploadError(null);
    if (file.size > MAX_QR_PHOTO_BYTES) {
      setQrUploadError('Ảnh mã QR vượt quá dung lượng tối đa 5 MB.');
      return;
    }

    setIsUploadingQr(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('media_kind', 'photo');
      formData.append('wedding_slug', qrUploadSlug?.trim() || 'wedding-qr');

      const res = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });
      const body = (await res.json()) as { url?: string; full_url?: string; error?: string };
      const uploadedUrl = body.full_url || body.url || '';
      if (!res.ok || !uploadedUrl) {
        setQrUploadError(body.error || 'Chưa thể tải ảnh mã QR lên lúc này.');
        return;
      }
      onChangeQrUrl(uploadedUrl);
    } catch {
      setQrUploadError('Lỗi kết nối khi tải ảnh mã QR.');
    } finally {
      setIsUploadingQr(false);
    }
  }

  return (
    <Card variant="surface" className="space-y-3 p-4">
      <h2 className="font-siteSans text-base font-semibold text-site-ink">{heading}</h2>
      <Field>
        <Label>Tên ngân hàng</Label>
        <Input
          type="text"
          value={state.bankName}
          onChange={(e) => onChange({ bankName: e.target.value })}
          placeholder={bankPlaceholder}
        />
      </Field>
      <Field>
        <Label>Số tài khoản</Label>
        <Input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={40}
          value={state.accountNumber}
          onChange={(e) => onChange({ accountNumber: sanitizeBankAccountDigits(e.target.value) })}
          placeholder="Nhập số tài khoản (chỉ gồm chữ số)"
        />
      </Field>
      <Field>
        <Label>Tên chủ tài khoản</Label>
        <Input
          type="text"
          value={state.accountHolder}
          onChange={(e) => onChange({ accountHolder: e.target.value })}
          placeholder="Nhập họ tên chủ tài khoản"
        />
      </Field>

      {onChangeQrUrl && (
        <div className="space-y-2 border-t border-site-line pt-3">
          <Label htmlFor={qrInputId}>Ảnh mã QR chuyển khoản (tùy chọn)</Label>
          <input
            id={qrInputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic"
            className="hidden"
            onChange={(e) => void handleQrFileChange(e)}
          />
          <div className="flex flex-wrap items-center gap-3">
            {qrUrl ? (
              <div className="h-16 w-16 overflow-hidden rounded-xl border border-site-line bg-white p-1">
                <img
                  src={qrUrl}
                  alt={`Mã QR ${heading}`}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={isUploadingQr}
                loadingLabel="Đang tải QR..."
                onClick={() => document.getElementById(qrInputId)?.click()}
              >
                {qrUrl ? 'Đổi ảnh mã QR' : 'Tải ảnh mã QR'}
              </Button>
              {qrUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isUploadingQr}
                  onClick={() => onChangeQrUrl('')}
                >
                  Xóa QR
                </Button>
              )}
            </div>
          </div>
          {qrUploadError && <FieldError>{qrUploadError}</FieldError>}
        </div>
      )}
    </Card>
  );
}

/**
 * Nhóm các khối nhập thông tin gia đình, lịch trình buổi lễ và tài khoản mừng cưới hai họ.
 */
export function PortalWeddingFormSections({
  groomFamily,
  brideFamily,
  groomEvent,
  brideEvent,
  groomBank,
  brideBank,
  groomQrUrl,
  brideQrUrl,
  qrUploadSlug,
  requiredFields = true,
  onChangeGroomFamily,
  onChangeBrideFamily,
  onChangeGroomEvent,
  onChangeBrideEvent,
  onChangeGroomBank,
  onChangeBrideBank,
  onChangeGroomQrUrl,
  onChangeBrideQrUrl,
}: PortalWeddingFormSectionsProps) {
  return (
    <>
      {/* Tên cô dâu chú rể & tên bố mẹ hai bên */}
      <div className="grid gap-6 md:grid-cols-2">
        <FamilySideCard
          heading="Gia đình Nhà Trai"
          roleLabel="chú rể"
          requiredFields={requiredFields}
          state={groomFamily}
          onChange={onChangeGroomFamily}
        />
        <FamilySideCard
          heading="Gia đình Nhà Gái"
          roleLabel="cô dâu"
          requiredFields={requiredFields}
          state={brideFamily}
          onChange={onChangeBrideFamily}
        />
      </div>

      {/* Giờ đón khách, ngày cưới, địa chỉ tổ chức */}
      <div className="grid gap-6 md:grid-cols-2">
        <EventSideCard
          heading="Thời gian & Địa điểm Nhà Trai"
          requiredFields={requiredFields}
          state={groomEvent}
          onChange={onChangeGroomEvent}
        />
        <EventSideCard
          heading="Thời gian & Địa điểm Nhà Gái"
          requiredFields={requiredFields}
          state={brideEvent}
          onChange={onChangeBrideEvent}
        />
      </div>

      {/* Số tài khoản mừng cưới hai họ */}
      <div className="grid gap-6 md:grid-cols-2">
        <BankSideCard
          heading="Số tài khoản mừng cưới Chú rể"
          bankPlaceholder="Ví dụ: Vietcombank"
          state={groomBank}
          qrUrl={groomQrUrl}
          qrUploadSlug={qrUploadSlug}
          onChange={onChangeGroomBank}
          onChangeQrUrl={onChangeGroomQrUrl}
        />
        <BankSideCard
          heading="Số tài khoản mừng cưới Cô dâu"
          bankPlaceholder="Ví dụ: Techcombank"
          state={brideBank}
          qrUrl={brideQrUrl}
          qrUploadSlug={qrUploadSlug}
          onChange={onChangeBrideBank}
          onChangeQrUrl={onChangeBrideQrUrl}
        />
      </div>
    </>
  );
}
