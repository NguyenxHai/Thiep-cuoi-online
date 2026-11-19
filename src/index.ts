// Cấu hình kết nối
export {
  calculatePackageExpiresAt,
  getPricingPackageSpec,
  isWeddingLinkExpired,
  PRICING_PACKAGE_LIST,
  PRICING_PACKAGES,
  type PricingPackageSpec,
  type PricingPackageType,
  validateAlbumCountForPackage,
} from './config/pricing-packages.js';
export {
  getAdminAccessConfig,
  getAdminEnv,
  getGmailNotifierEnv,
  getPublicEnv,
  getSupabaseStorageBucket,
  getTelegramBotEnv,
  getZaloConsultUrl,
  isSupabaseStorageConfigured,
  type GmailNotifierEnv,
  type SupabaseAdminEnv,
  type SupabasePublicEnv,
  type TelegramBotEnv,
} from './config/env.js';
export {
  createSupabaseAdminClient,
  type TypedSupabaseClient,
} from './config/supabase-client.js';

// Kiểu dữ liệu dùng chung và mô hình dữ liệu
export type {
  EventSide,
  GeoCoordinates,
  GuestSide,
  MapCoordinates,
  PaginationOptions,
  ServiceResult,
} from './types/common.types.js';
export type { Database } from './types/database.types.js';
export type { CreateOrderInput, OrderRecord, OrderStatus } from './types/order.types.js';
export type {
  TemplateDefaultConfig,
  TemplateFeatureCode,
  TemplateFilterOptions,
  TemplateRecord,
  TemplateStyleCategory,
} from './types/template.types.js';
export type {
  AlbumPhoto,
  BankAccountDetail,
  CreateWeddingInput,
  DresscodeColorItem,
  DresscodeConfig,
  LoveStoryMilestone,
  PersonProfile,
  PublicWeddingRecord,
  PublicWeddingWithTemplate,
  TimelineItem,
  UpdateWeddingInput,
  WeddingBankInfo,
  WeddingCustomConfig,
  WeddingEventDetail,
  WeddingRecord,
  WeddingStatus,
  WeddingWithTemplate,
} from './types/wedding.types.js';
export type {
  AttendanceStatus,
  CreateWishInput,
  PaginatedPublicWishes,
  PublicWishDto,
  RsvpAnalyticsSummary,
  SideAttendanceBreakdown,
  WishPaginationMeta,
  WishQueryOptions,
  WishRecord,
} from './types/wish.types.js';

// Kiểm tra tính hợp lệ đầu vào
export {
  albumPhotoSchema,
  bankAccountDetailSchema,
  createWeddingSchema,
  dresscodeColorItemSchema,
  dresscodeConfigSchema,
  geoCoordinatesSchema,
  isValidWeddingSlug,
  loveStoryMilestoneSchema,
  personProfileSchema,
  timelineItemSchema,
  updateWeddingSchema,
  validateCreateWeddingInput,
  validateUpdateWeddingInput,
  weddingBankInfoSchema,
  weddingCustomConfigSchema,
  weddingEventDetailSchema,
  weddingPasscodeSchema,
  weddingSlugSchema,
} from './validators/wedding.validator.js';
export {
  createWishSchema,
  MAX_WISH_GUEST_NAME_LENGTH,
  MAX_WISH_MESSAGE_LENGTH,
  validateCreateWishInput,
} from './validators/wish.validator.js';
export { createOrderSchema, validateCreateOrderInput } from './validators/order.validator.js';

// Lớp truy xuất dữ liệu
export { buildOrderClipboardMessage, OrderRepository } from './repositories/order.repository.js';
export { TemplateRepository } from './repositories/template.repository.js';
export { WeddingRepository } from './repositories/wedding.repository.js';
export { toPublicWishDto, WishRepository } from './repositories/wish.repository.js';

// Lớp xử lý nghiệp vụ
export {
  submitOrderPipeline,
  type OrderSubmissionOutcome,
} from './services/order-submission.service.js';
export {
  sendOrderTelegramNotification,
  type TelegramNotifyResult,
} from './services/telegram-notifier.service.js';
export {
  computeRsvpAnalytics,
  RsvpAnalyticsService,
} from './services/rsvp-analytics.service.js';
export {
  buildRenderedWeddingPayload,
  WeddingRendererService,
  type RenderedWeddingPayload,
  type RenderWeddingOptions,
  type ResolvedWeddingTheme,
  type WeddingSectionVisibility,
} from './services/wedding-renderer.service.js';
export {
  fetchWeddingWishesPipeline,
  resolveWeddingIdentifier,
  submitWishPipeline,
  type WishListOutcome,
  type WishSubmissionOutcome,
} from './services/wish-submission.service.js';

// Bảo vệ chống spam và lọc nội dung nhạy cảm
export {
  checkSensitiveContent,
  validateWishContentSafety,
  type SensitiveContentCheckResult,
} from './security/profanity-filter.js';
export {
  checkRateLimit,
  DEFAULT_WISH_RATE_LIMIT,
  DEFAULT_WISH_WINDOW_MS,
  extractClientIp,
  resetRateLimitStore,
  type RateLimitOptions,
  type RateLimitResult,
} from './security/rate-limiter.js';

// Lưu trữ Supabase Storage
export {
  MAX_AUDIO_BYTES,
  MAX_PHOTO_BYTES,
  uploadWeddingMedia,
  validateMediaFile,
  type UploadedWeddingMediaResult,
  type WeddingMediaKind,
} from './storage/supabase-storage.service.js';
