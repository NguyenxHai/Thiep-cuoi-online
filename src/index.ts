// Cấu hình kết nối
export {
  getAdminEnv,
  getPublicEnv,
  type SupabaseAdminEnv,
  type SupabasePublicEnv,
} from './config/env.js';
export {
  createSupabaseAdminClient,
  createSupabasePublicClient,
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
  RsvpAnalyticsSummary,
  SideAttendanceBreakdown,
  WishQueryOptions,
  WishRecord,
} from './types/wish.types.js';

// Kiểm tra tính hợp lệ đầu vào
export {
  albumPhotoSchema,
  bankAccountDetailSchema,
  createWeddingSchema,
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
export { createWishSchema, validateCreateWishInput } from './validators/wish.validator.js';

// Lớp truy xuất dữ liệu
export { TemplateRepository } from './repositories/template.repository.js';
export { WeddingRepository } from './repositories/wedding.repository.js';
export { WishRepository } from './repositories/wish.repository.js';

// Lớp xử lý nghiệp vụ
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
