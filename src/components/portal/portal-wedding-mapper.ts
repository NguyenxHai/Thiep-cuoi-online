import { DEFAULT_NONE_MUSIC_CONFIG, type MusicConfig } from '@/types/music.types';
import type {
  AlbumPhoto,
  BankAccountDetail,
  PublicWeddingRecord,
} from '@/types/wedding.types';
import { normalizeMusicConfig } from '@/validators/music.validator';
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
  musicConfig: MusicConfig;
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
  musicConfig: DEFAULT_NONE_MUSIC_CONFIG,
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

const SYSTEM_PLACEHOLDER_VALUES = new Set([
  'Đang cập nhật địa điểm',
  'Đang cập nhật địa chỉ',
  'Đang cập nhật ngày âm lịch',
  'Chú rể (Đang cập nhật)',
  'Cô dâu (Đang cập nhật)',
]);

const DEFAULT_SAMPLE_LUNAR_DATE = 'Ngày 12 tháng 11 năm Bính Ngọ';

function clearSystemPlaceholder(raw?: string | null): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || SYSTEM_PLACEHOLDER_VALUES.has(trimmed)) {
    return '';
  }
  return trimmed;
}

function mapEventSideToFormState(
  event: PublicWeddingRecord['groom_event'],
): EventSideFormState {
  const rawAddress = event.address_text || event.address || '';
  const cleanVenue = clearSystemPlaceholder(event.venue_name);
  const cleanAddress = clearSystemPlaceholder(rawAddress);
  let cleanLunar = clearSystemPlaceholder(event.lunar_date);

  // Trường hợp thiệp mới khởi tạo nhanh còn giữ ngày âm lịch mẫu mặc định của biểu mẫu Admin
  if (cleanLunar === DEFAULT_SAMPLE_LUNAR_DATE && !cleanVenue && !cleanAddress) {
    cleanLunar = '';
  }

  return {
    solarDate: event.solar_date || '',
    lunarDate: cleanLunar,
    timeRange: event.time_range || '',
    venueName: cleanVenue,
    address: cleanAddress,
    mapUrl: event.map_url || '',
  };
}

/**
 * Chuyển đổi hồ sơ đám cưới công khai sang bộ giá trị biểu mẫu chỉnh sửa cho Cổng cặp đôi.
 */
export function mapWeddingToPortalFormValues(
  record: PublicWeddingRecord,
): PortalWeddingFormValues {
  const foundGroomBank = findBankBySide(record.bank_info ?? [], 'groom');
  const foundBrideBank = findBankBySide(record.bank_info ?? [], 'bride');
  const cleanGroomFull = clearSystemPlaceholder(record.groom_info.full_name);
  const cleanBrideFull = clearSystemPlaceholder(record.bride_info.full_name);

  return {
    isActive: record.is_active,
    groomFamily: {
      shortName:
        !cleanGroomFull && record.groom_info.short_name?.trim() === 'Chú rể'
          ? ''
          : record.groom_info.short_name || '',
      fullName: cleanGroomFull,
      fatherName: record.groom_info.father_name || '',
      motherName: record.groom_info.mother_name || '',
      familyAddress: record.groom_info.family_address || '',
    },
    brideFamily: {
      shortName:
        !cleanBrideFull && record.bride_info.short_name?.trim() === 'Cô dâu'
          ? ''
          : record.bride_info.short_name || '',
      fullName: cleanBrideFull,
      fatherName: record.bride_info.father_name || '',
      motherName: record.bride_info.mother_name || '',
      familyAddress: record.bride_info.family_address || '',
    },
    groomEvent: mapEventSideToFormState(record.groom_event),
    brideEvent: mapEventSideToFormState(record.bride_event),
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
    musicConfig: normalizeMusicConfig(
      record.custom_config?.music_config ?? {
        music_url: record.music_url,
        music_title: record.music_title,
        show_music: record.custom_config?.show_music,
        autoplay_music: record.custom_config?.autoplay_music,
      },
    ),
    invitationQuote: record.custom_config?.invitation_quote || '',
    ogImageUrl: record.og_image_url || '',
    albumPhotos: [...(record.album_urls ?? [])].sort((a, b) => a.order - b.order),
  };
}

/**
 * Chuyển đổi thông tin tài khoản & mã QR từ biểu mẫu sang danh sách lưu trữ chuẩn.
 */
export function buildBankInfoFromForm(
  form: Pick<
    PortalWeddingFormValues,
    'groomBank' | 'brideBank' | 'groomQrUrl' | 'brideQrUrl'
  >,
): BankAccountDetail[] {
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

  return bankInfo;
}

/**
 * Đóng gói dữ liệu biểu mẫu chỉnh sửa thành phần thân gửi lên cổng cập nhật hồ sơ thiệp cưới.
 */
export function buildPortalSavePayload(
  wedding: PublicWeddingRecord,
  form: PortalWeddingFormValues,
) {
  const bankInfo = buildBankInfoFromForm(form);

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
    music_url: form.musicConfig.url,
    music_title: form.musicConfig.title || null,
    bank_info: bankInfo,
    og_image_url: form.ogImageUrl.trim() || null,
    album_urls: form.albumPhotos,
    custom_config: {
      ...wedding.custom_config,
      invitation_quote: form.invitationQuote || null,
      music_config: form.musicConfig,
      show_music: form.musicConfig.mode !== 'none' && Boolean(form.musicConfig.url),
      autoplay_music: form.musicConfig.autoplayOnOpen,
    },
  };
}
