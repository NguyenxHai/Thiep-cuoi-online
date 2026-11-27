'use client';

import { Card, Field, Input, Label } from '@/components/ui';
import {
  extractEndTimeValue,
  formatCeremonyTimeRange,
  splitDateTimeLocalValue,
  toDateTimeLocalValue,
} from '@/utils/date-calendar';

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
  onChangeGroomFamily: (patch: Partial<FamilySideFormState>) => void;
  onChangeBrideFamily: (patch: Partial<FamilySideFormState>) => void;
  onChangeGroomEvent: (patch: Partial<EventSideFormState>) => void;
  onChangeBrideEvent: (patch: Partial<EventSideFormState>) => void;
  onChangeGroomBank: (patch: Partial<BankSideFormState>) => void;
  onChangeBrideBank: (patch: Partial<BankSideFormState>) => void;
}

function FamilySideCard({
  heading,
  roleLabel,
  state,
  onChange,
}: {
  heading: string;
  roleLabel: string;
  state: FamilySideFormState;
  onChange: (patch: Partial<FamilySideFormState>) => void;
}) {
  return (
    <Card variant="surface" className="space-y-3 p-4">
      <h2 className="font-serifEditorial text-base font-semibold text-site-accent-text">
        {heading}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field required>
          <Label>Tên gọi {roleLabel}</Label>
          <Input
            type="text"
            value={state.shortName}
            onChange={(e) => onChange({ shortName: e.target.value })}
          />
        </Field>
        <Field required>
          <Label>Họ tên đầy đủ</Label>
          <Input
            type="text"
            value={state.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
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
        />
      </Field>
    </Card>
  );
}

function EventSideCard({
  heading,
  state,
  onChange,
}: {
  heading: string;
  state: EventSideFormState;
  onChange: (patch: Partial<EventSideFormState>) => void;
}) {
  return (
    <Card variant="surface" className="space-y-3 p-4">
      <h2 className="font-serifEditorial text-base font-semibold text-site-ink">{heading}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field required>
          <Label>Ngày giờ khai tiệc</Label>
          <Input
            type="datetime-local"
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
      <Field required>
        <Label>Ngày âm lịch</Label>
        <Input
          type="text"
          value={state.lunarDate}
          onChange={(e) => onChange({ lunarDate: e.target.value })}
        />
      </Field>
      <Field required>
        <Label>Tên địa điểm</Label>
        <Input
          type="text"
          value={state.venueName}
          onChange={(e) => onChange({ venueName: e.target.value })}
        />
      </Field>
      <Field required>
        <Label>Địa chỉ ghi bằng chữ</Label>
        <Input
          type="text"
          value={state.address}
          onChange={(e) => onChange({ address: e.target.value })}
          placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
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
  onChange,
}: {
  heading: string;
  bankPlaceholder: string;
  state: BankSideFormState;
  onChange: (patch: Partial<BankSideFormState>) => void;
}) {
  return (
    <Card variant="surface" className="space-y-3 p-4">
      <h2 className="font-serifEditorial text-base font-semibold text-site-ink">{heading}</h2>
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
          value={state.accountNumber}
          onChange={(e) => onChange({ accountNumber: e.target.value })}
          placeholder="Nhập số tài khoản"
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
  onChangeGroomFamily,
  onChangeBrideFamily,
  onChangeGroomEvent,
  onChangeBrideEvent,
  onChangeGroomBank,
  onChangeBrideBank,
}: PortalWeddingFormSectionsProps) {
  return (
    <>
      {/* Tên cô dâu chú rể & tên bố mẹ hai bên */}
      <div className="grid gap-6 md:grid-cols-2">
        <FamilySideCard
          heading="Gia đình Nhà Trai"
          roleLabel="chú rể"
          state={groomFamily}
          onChange={onChangeGroomFamily}
        />
        <FamilySideCard
          heading="Gia đình Nhà Gái"
          roleLabel="cô dâu"
          state={brideFamily}
          onChange={onChangeBrideFamily}
        />
      </div>

      {/* Giờ đón khách, ngày cưới, địa chỉ tổ chức */}
      <div className="grid gap-6 md:grid-cols-2">
        <EventSideCard
          heading="Thời gian & Địa điểm Nhà Trai"
          state={groomEvent}
          onChange={onChangeGroomEvent}
        />
        <EventSideCard
          heading="Thời gian & Địa điểm Nhà Gái"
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
          onChange={onChangeGroomBank}
        />
        <BankSideCard
          heading="Số tài khoản mừng cưới Cô dâu"
          bankPlaceholder="Ví dụ: Techcombank"
          state={brideBank}
          onChange={onChangeBrideBank}
        />
      </div>
    </>
  );
}
