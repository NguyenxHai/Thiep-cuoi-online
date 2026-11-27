import type {
  AlbumPhoto,
  BankAccountDetail,
  PublicWeddingRecord,
} from '@/types/wedding.types';
import type {
  BankSideFormState,
  EventSideFormState,
  FamilySideFormState,
} from './PortalWeddingFormSections';

export interface PortalWeddingFormValues {
  isActive: boolean;
  groomFamily: FamilySideFormState;
  brideFamily: FamilySideFormState;
  groomEvent: EventSideFormState;
  brideEvent: EventSideFormState;
  groomBank: BankSideFormState;
  brideBank: BankSideFormState;
  groomQrUrl: string;
  brideQrUrl: string;
  musicUrl: string;
  musicTitle: string;
  invitationQuote: string;
  ogImageUrl: string;
  albumPhotos: AlbumPhoto[];
}

export const EMPTY_PORTAL_FORM_VALUES: PortalWeddingFormValues = {
  isActive: true,
  groomFamily: {
    shortName: '',
    fullName: '',
    fatherName: '',
    motherName: '',
    familyAddress: '',
  },
  brideFamily: {
    shortName: '',
    fullName: '',
    fatherName: '',
    motherName: '',
    familyAddress: '',
  },
  groomEvent: {
    solarDate: '',
    lunarDate: '',
    timeRange: '',
    venueName: '',
    address: '',
    mapUrl: '',
  },
  brideEvent: {
    solarDate: '',
    lunarDate: '',
    timeRange: '',
    venueName: '',
    address: '',
    mapUrl: '',
  },
  groomBank: {
    bankName: '',
    accountNumber: '',
    accountHolder: '',
  },
  brideBank: {
    bankName: '',
    accountNumber: '',
    accountHolder: '',
  },
  groomQrUrl: '',
  brideQrUrl: '',
  musicUrl: '',
  musicTitle: '',
  invitationQuote: '',
  ogImageUrl: '',
  albumPhotos: [],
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
 * Chuyển đổi hồ sơ đám cưới công khai sang bộ giá trị biểu mẫu chỉnh sửa cho Cổng cặp đôi.
 */
export function mapWeddingToPortalFormValues(
  record: PublicWeddingRecord,
): PortalWeddingFormValues {
  const foundGroomBank = findBankBySide(record.bank_info ?? [], 'groom');
  const foundBrideBank = findBankBySide(record.bank_info ?? [], 'bride');

  return {
    isActive: record.is_active,
    groomFamily: {
      shortName: record.groom_info.short_name || '',
      fullName: record.groom_info.full_name || '',
      fatherName: record.groom_info.father_name || '',
      motherName: record.groom_info.mother_name || '',
      familyAddress: record.groom_info.family_address || '',
    },
    brideFamily: {
      shortName: record.bride_info.short_name || '',
      fullName: record.bride_info.full_name || '',
      fatherName: record.bride_info.father_name || '',
      motherName: record.bride_info.mother_name || '',
      familyAddress: record.bride_info.family_address || '',
    },
    groomEvent: {
      solarDate: record.groom_event.solar_date || '',
      lunarDate: record.groom_event.lunar_date || '',
      timeRange: record.groom_event.time_range || '',
      venueName: record.groom_event.venue_name || '',
      address: record.groom_event.address_text || record.groom_event.address || '',
      mapUrl: record.groom_event.map_url || '',
    },
    brideEvent: {
      solarDate: record.bride_event.solar_date || '',
      lunarDate: record.bride_event.lunar_date || '',
      timeRange: record.bride_event.time_range || '',
      venueName: record.bride_event.venue_name || '',
      address: record.bride_event.address_text || record.bride_event.address || '',
      mapUrl: record.bride_event.map_url || '',
    },
    groomBank: {
      bankName: foundGroomBank.bank_name || '',
      accountNumber: foundGroomBank.account_number || '',
      accountHolder: foundGroomBank.account_holder || '',
    },
    brideBank: {
      bankName: foundBrideBank.bank_name || '',
      accountNumber: foundBrideBank.account_number || '',
      accountHolder: foundBrideBank.account_holder || '',
    },
    groomQrUrl: foundGroomBank.qr_image_url || '',
    brideQrUrl: foundBrideBank.qr_image_url || '',
    musicUrl: record.music_url || '',
    musicTitle: record.music_title || '',
    invitationQuote: record.custom_config?.invitation_quote || '',
    ogImageUrl: record.og_image_url || '',
    albumPhotos: [...(record.album_urls ?? [])].sort((a, b) => a.order - b.order),
  };
}

/**
 * Đóng gói dữ liệu biểu mẫu chỉnh sửa thành phần thân gửi lên cổng cập nhật hồ sơ thiệp cưới.
 */
export function buildPortalSavePayload(
  wedding: PublicWeddingRecord,
  form: PortalWeddingFormValues,
) {
  const bankInfo: BankAccountDetail[] = [];

  if (
    form.groomBank.bankName.trim() &&
    form.groomBank.accountNumber.trim() &&
    form.groomBank.accountHolder.trim()
  ) {
    bankInfo.push({
      side: 'groom',
      bank_name: form.groomBank.bankName.trim(),
      account_number: form.groomBank.accountNumber.trim(),
      account_holder: form.groomBank.accountHolder.trim(),
      qr_image_url: form.groomQrUrl.trim() || null,
    });
  }

  if (
    form.brideBank.bankName.trim() &&
    form.brideBank.accountNumber.trim() &&
    form.brideBank.accountHolder.trim()
  ) {
    bankInfo.push({
      side: 'bride',
      bank_name: form.brideBank.bankName.trim(),
      account_number: form.brideBank.accountNumber.trim(),
      account_holder: form.brideBank.accountHolder.trim(),
      qr_image_url: form.brideQrUrl.trim() || null,
    });
  }

  return {
    is_active: form.isActive,
    groom_info: {
      ...wedding.groom_info,
      full_name: form.groomFamily.fullName,
      short_name: form.groomFamily.shortName,
      father_name: form.groomFamily.fatherName || null,
      mother_name: form.groomFamily.motherName || null,
      family_address: form.groomFamily.familyAddress || null,
    },
    bride_info: {
      ...wedding.bride_info,
      full_name: form.brideFamily.fullName,
      short_name: form.brideFamily.shortName,
      father_name: form.brideFamily.fatherName || null,
      mother_name: form.brideFamily.motherName || null,
      family_address: form.brideFamily.familyAddress || null,
    },
    groom_event: {
      ...wedding.groom_event,
      solar_date: form.groomEvent.solarDate,
      lunar_date: form.groomEvent.lunarDate,
      time_range: form.groomEvent.timeRange,
      venue_name: form.groomEvent.venueName,
      address: form.groomEvent.address,
      address_text: form.groomEvent.address,
      map_url: form.groomEvent.mapUrl.trim() || null,
    },
    bride_event: {
      ...wedding.bride_event,
      solar_date: form.brideEvent.solarDate,
      lunar_date: form.brideEvent.lunarDate,
      time_range: form.brideEvent.timeRange,
      venue_name: form.brideEvent.venueName,
      address: form.brideEvent.address,
      address_text: form.brideEvent.address,
      map_url: form.brideEvent.mapUrl.trim() || null,
    },
    music_url: form.musicUrl.trim() || null,
    music_title: form.musicTitle || null,
    bank_info: bankInfo,
    og_image_url: form.ogImageUrl.trim() || null,
    album_urls: form.albumPhotos,
    custom_config: {
      ...wedding.custom_config,
      invitation_quote: form.invitationQuote || null,
    },
  };
}
