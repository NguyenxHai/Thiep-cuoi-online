import { z } from 'zod';
import { validateAlbumCountForPackage } from '../config/pricing-packages.js';
import type { TemplateDynamicConfig } from '../types/template.types.js';
import type { CreateWeddingInput, UpdateWeddingInput } from '../types/wedding.types.js';
import { musicConfigSchema } from './music.validator.js';

/**
 * Bộ kiểm tra tính hợp lệ cho dữ liệu Hồ sơ đám cưới (Weddings).
 */

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const weddingSlugSchema = z
  .string()
  .trim()
  .min(3, 'Đường dẫn riêng cần ít nhất 3 ký tự')
  .max(80, 'Đường dẫn riêng tối đa 80 ký tự')
  .regex(SLUG_REGEX, 'Đường dẫn riêng chỉ gồm chữ thường không dấu, số và dấu gạch ngang');

export const weddingPasscodeSchema = z
  .string()
  .trim()
  .min(4, 'Mã bảo mật quản lý thiệp cần ít nhất 4 ký tự')
  .max(50, 'Mã bảo mật quản lý thiệp tối đa 50 ký tự');

export const geoCoordinatesSchema = z.object({
  lat: z.number().min(-90, 'Vĩ độ không hợp lệ').max(90, 'Vĩ độ không hợp lệ'),
  lng: z.number().min(-180, 'Kinh độ không hợp lệ').max(180, 'Kinh độ không hợp lệ'),
});

const mediaPathOrUrlSchema = z
  .string()
  .trim()
  .min(1, 'Đường dẫn tệp đa phương tiện không được để trống')
  .refine(
    (val) => val.startsWith('/') || /^https?:\/\/.+/i.test(val),
    'Đường dẫn ảnh hoặc âm thanh phải là địa chỉ web hợp lệ hoặc đường dẫn nội bộ',
  );

export const personProfileSchema = z.object({
  full_name: z.string().trim().min(2, 'Họ tên không được để trống').max(120),
  short_name: z.string().trim().min(1, 'Tên gọi ngắn không được để trống').max(60),
  avatar_url: mediaPathOrUrlSchema.nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  birth_order: z.string().trim().max(50).nullable().optional(),
  father_name: z.string().trim().max(120).nullable().optional(),
  mother_name: z.string().trim().max(120).nullable().optional(),
  family_address: z.string().trim().max(255).nullable().optional(),
});

const optionalHttpUrlSchema = z.preprocess(
  (value) => {
    if (typeof value !== 'string') {
      return value ?? null;
    }
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  },
  z.string().url('Đường dẫn bản đồ không hợp lệ').nullable().optional(),
);

export const weddingEventDetailSchema = z
  .object({
    ceremony_name: z.string().trim().min(2, 'Tên nghi lễ không được để trống').max(120),
    solar_date: z.string().trim().min(4, 'Ngày dương lịch không hợp lệ').max(40),
    lunar_date: z.string().trim().min(4, 'Ngày âm lịch không được để trống').max(100),
    time_range: z.string().trim().min(2, 'Khung giờ tổ chức không hợp lệ').max(60),
    venue_name: z.string().trim().min(2, 'Tên địa điểm không được để trống').max(160),
    address: z.string().trim().max(300).optional(),
    address_text: z.string().trim().max(300).nullable().optional(),
    coordinates: geoCoordinatesSchema.nullable().optional(),
    map_url: optionalHttpUrlSchema,
  })
  .superRefine((event, ctx) => {
    const resolvedAddress = (event.address_text || event.address || '').trim();
    if (resolvedAddress.length < 4) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['address'],
        message: 'Địa chỉ ghi bằng chữ không được để trống',
      });
    }
  })
  .transform((event) => {
    const resolvedAddress = (event.address_text || event.address || '').trim();
    return {
      ...event,
      address: resolvedAddress,
      address_text: resolvedAddress,
    };
  });

export const albumPhotoSchema = z
  .object({
    thumb_url: mediaPathOrUrlSchema.nullable().optional(),
    full_url: mediaPathOrUrlSchema.nullable().optional(),
    url: mediaPathOrUrlSchema.nullable().optional(),
    caption: z.string().trim().max(200).nullable().optional(),
    order: z.number().int().min(0),
    type: z.enum(['cover', 'gallery']).optional(),
  })
  .refine(
    (photo) => Boolean(photo.thumb_url || photo.full_url || photo.url),
    'Mỗi ảnh cưới cần có ít nhất một đường dẫn ảnh xem trước hoặc ảnh gốc',
  );

export const loveStoryMilestoneSchema = z.object({
  date: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(600),
  image_url: mediaPathOrUrlSchema.nullable().optional(),
});

export const timelineItemSchema = z.object({
  time: z.string().trim().min(2).max(30),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(300).nullable().optional(),
  side: z.enum(['groom', 'bride', 'both']).optional(),
});

export const BANK_ACCOUNT_DIGITS_REGEX = /^\d+$/;

/**
 * Loại bỏ mọi ký tự không phải chữ số khỏi chuỗi số tài khoản ngân hàng.
 */
export function sanitizeBankAccountDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export const optionalBankAccountDigitsSchema = z
  .string()
  .trim()
  .max(40, 'Số tài khoản tối đa 40 chữ số')
  .refine(
    (value) => value === '' || BANK_ACCOUNT_DIGITS_REGEX.test(value),
    'Số tài khoản chỉ được nhập chữ số',
  )
  .optional();

export const bankAccountDetailSchema = z.object({
  side: z.enum(['groom', 'bride']),
  bank_name: z.string().trim().min(2).max(100),
  account_number: z
    .string()
    .trim()
    .min(4, 'Số tài khoản cần ít nhất 4 chữ số')
    .max(40, 'Số tài khoản tối đa 40 chữ số')
    .regex(BANK_ACCOUNT_DIGITS_REGEX, 'Số tài khoản chỉ được nhập chữ số'),
  account_holder: z.string().trim().min(2).max(120),
  branch: z.string().trim().max(120).nullable().optional(),
  qr_image_url: mediaPathOrUrlSchema.nullable().optional(),
});

export const weddingBankInfoSchema = z
  .array(bankAccountDetailSchema)
  .max(2, 'Thông tin mừng cưới tối đa gồm 2 tài khoản cho Chú rể và Cô dâu')
  .refine(
    (items) => {
      const sides = items.map((item) => item.side);
      return new Set(sides).size === sides.length;
    },
    { message: 'Mỗi bên Chú rể hoặc Cô dâu chỉ khai báo một tài khoản mừng cưới đại diện' },
  );

export const dresscodeColorItemSchema = z.object({
  name: z.string().trim().min(1).max(60),
  hex: z.string().trim().regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Mã màu trang phục không hợp lệ'),
});

export const dresscodeConfigSchema = z.object({
  title: z.string().trim().max(120).nullable().optional(),
  note: z.string().trim().max(300).nullable().optional(),
  colors: z.array(dresscodeColorItemSchema).max(8).default([]),
});

export const weddingSectionTitlesOverrideSchema = z.object({
  save_the_date: z.string().trim().max(80).nullable().optional(),
  our_story: z.string().trim().max(80).nullable().optional(),
  timeline: z.string().trim().max(80).nullable().optional(),
  dress_code: z.string().trim().max(80).nullable().optional(),
  countdown: z.string().trim().max(80).nullable().optional(),
  album: z.string().trim().max(80).nullable().optional(),
  rsvp: z.string().trim().max(80).nullable().optional(),
  thank_you: z.string().trim().max(80).nullable().optional(),
});

export const weddingCopyOverridesSchema = z.object({
  hero_invite_label: z.string().trim().max(240).nullable().optional(),
  love_story_text: z.string().trim().max(800).nullable().optional(),
  dresscode_gentleman_note: z.string().trim().max(240).nullable().optional(),
  dresscode_lady_note: z.string().trim().max(240).nullable().optional(),
  rsvp_subtitle: z.string().trim().max(320).nullable().optional(),
  thank_you_message: z.string().trim().max(400).nullable().optional(),
  vietnamese_titles_enabled: z.boolean().optional(),
  section_titles: weddingSectionTitlesOverrideSchema.nullable().optional(),
});

export const weddingSectionTogglesSchema = z.object({
  show_countdown: z.boolean().optional(),
  show_album: z.boolean().optional(),
  show_dresscode: z.boolean().optional(),
  show_love_story: z.boolean().optional(),
  show_timeline: z.boolean().optional(),
  show_bank_info: z.boolean().optional(),
  show_rsvp: z.boolean().optional(),
  show_map: z.boolean().optional(),
});

export const adminWeddingCustomizationFieldsSchema = z.object({
  timeline: z.array(timelineItemSchema).max(20).optional(),
  dresscode: dresscodeConfigSchema.nullable().optional(),
  copy_overrides: weddingCopyOverridesSchema.nullable().optional(),
  section_toggles: weddingSectionTogglesSchema.optional(),
});

export const weddingCustomConfigSchema = z.object({
  customer_name: z.string().trim().max(120).nullable().optional(),
  customer_phone: z.string().trim().max(30).nullable().optional(),
  custom_design_idea: z.string().trim().max(1000).nullable().optional(),
  package_tier_override: z.enum(['basic', 'premium', 'vip']).nullable().optional(),
  video_url: mediaPathOrUrlSchema.nullable().optional(),
  video_title: z.string().trim().max(120).nullable().optional(),
  video_duration_seconds: z.number().min(0).max(30.5).nullable().optional(),
  invitation_quote: z.string().trim().max(400).nullable().optional(),
  primary_color_override: z.string().trim().max(30).nullable().optional(),
  secondary_color_override: z.string().trim().max(30).nullable().optional(),
  countdown_target_side: z.enum(['groom', 'bride']).optional(),
  basic_invite_side: z.enum(['groom', 'bride']).nullable().optional(),
  dresscode: dresscodeConfigSchema.nullable().optional(),
  copy_overrides: weddingCopyOverridesSchema.nullable().optional(),
  show_countdown: z.boolean().optional(),
  show_album: z.boolean().optional(),
  show_dresscode: z.boolean().optional(),
  show_love_story: z.boolean().optional(),
  show_timeline: z.boolean().optional(),
  show_bank_info: z.boolean().optional(),
  show_rsvp: z.boolean().optional(),
  show_music: z.boolean().optional(),
  autoplay_music: z.boolean().optional(),
  music_config: musicConfigSchema.optional(),
  show_map: z.boolean().optional(),
});

const baseCreateWeddingSchema = z.object({
  slug: weddingSlugSchema,
  template_id: z.string().uuid('Định danh mẫu thiệp không hợp lệ'),
  package_type: z.enum(['basic', 'premium', 'vip']).optional(),
  passcode: weddingPasscodeSchema,
  is_active: z.boolean().optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  groom_info: personProfileSchema,
  bride_info: personProfileSchema,
  groom_event: weddingEventDetailSchema,
  bride_event: weddingEventDetailSchema,
  cover_image_url: mediaPathOrUrlSchema.nullable().optional(),
  og_image_url: mediaPathOrUrlSchema.nullable().optional(),
  album_urls: z.array(albumPhotoSchema).optional(),
  music_url: mediaPathOrUrlSchema.nullable().optional(),
  music_title: z.string().trim().max(120).nullable().optional(),
  love_story: z.array(loveStoryMilestoneSchema).optional(),
  timeline: z.array(timelineItemSchema).optional(),
  bank_info: weddingBankInfoSchema.optional(),
  custom_config: weddingCustomConfigSchema.optional(),
  template_config_snapshot: z.custom<TemplateDynamicConfig>().nullable().optional(),
});

export const createWeddingSchema = baseCreateWeddingSchema.superRefine((data, ctx) => {
  const packageType = data.package_type ?? 'basic';
  const albumCount = data.album_urls?.length ?? 0;
  const check = validateAlbumCountForPackage(packageType, albumCount, data.custom_config);
  if (!check.valid) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['album_urls'],
      message: check.error,
    });
  }
});

export const updateWeddingSchema = baseCreateWeddingSchema.partial().superRefine((data, ctx) => {
  if (data.package_type && data.album_urls) {
    const check = validateAlbumCountForPackage(
      data.package_type,
      data.album_urls.length,
      data.custom_config,
    );
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['album_urls'],
        message: check.error,
      });
    }
  }
});

/**
 * Kiểm tra nhanh định dạng đường dẫn riêng của đám cưới.
 */
export function isValidWeddingSlug(slug: string): boolean {
  return weddingSlugSchema.safeParse(slug).success;
}

/**
 * Kiểm tra dữ liệu tạo mới hồ sơ đám cưới.
 */
export function validateCreateWeddingInput(input: CreateWeddingInput): CreateWeddingInput {
  return createWeddingSchema.parse(input);
}

/**
 * Kiểm tra dữ liệu cập nhật hồ sơ đám cưới.
 */
export function validateUpdateWeddingInput(input: UpdateWeddingInput): UpdateWeddingInput {
  return updateWeddingSchema.parse(input);
}
