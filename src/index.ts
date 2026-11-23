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
  DEFAULT_GEMINI_MODEL,
  getAdminAccessConfig,
  getAdminEnv,
  getGeminiEnv,
  getGmailNotifierEnv,
  getPublicEnv,
  getSupabaseStorageBucket,
  getTelegramBotEnv,
  getZaloConsultUrl,
  isGeminiConfigured,
  isSupabaseStorageConfigured,
  type GeminiEnv,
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
  AiDynamicTemplateConfig,
  AlbumVariant,
  AmbientEffect,
  AnimationProfile,
  EventVariant,
  FamilyVariant,
  FontPairId,
  FontPairSpec,
  HeroVariant,
  HexColor,
  OptionalSectionBlock,
  RequiredSectionBlock,
  SectionBlockId,
  SemanticColorTokens,
  TemplateBackgroundLayers,
  TemplateLayoutVariants,
  TemplateRelativeAssetPath,
  TemplateStyleCopy,
} from './types/ai-template.types.js';
export {
  AI_TEMPLATE_SCHEMA_VERSION,
  ALL_SECTION_BLOCKS,
  ALBUM_VARIANTS,
  AMBIENT_EFFECTS,
  ANIMATION_PROFILES,
  EVENT_VARIANTS,
  FAMILY_VARIANTS,
  FONT_PAIR_IDS,
  FONT_PAIR_SPECS,
  HERO_VARIANTS,
  MAX_SEMANTIC_OVERLAY_OPACITY,
  OPTIONAL_SECTION_BLOCKS,
  REQUIRED_SECTION_BLOCKS,
} from './types/ai-template.types.js';
export type {
  TemplateDefaultConfig,
  TemplateDynamicConfig,
  TemplateFeatureCode,
  TemplateFilterOptions,
  TemplateRecord,
  TemplateRenderMode,
  TemplateStatus,
  TemplateStyleCategory,
  TemplateSummary,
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
  aiDynamicTemplateConfigSchema,
  calculateHexContrastRatio,
  DEFAULT_AI_DYNAMIC_TEMPLATE_CONFIG,
  evaluateTemplateColorContrast,
  MAX_TEMPLATE_SVG_BYTES,
  parseSafeTemplateConfig,
  validateStrictAiConfig,
  type ContrastCheckResult,
  type ContrastWarning,
  type StrictAiValidationIssue,
  type StrictAiValidationResult,
} from './validators/ai-template.validator.js';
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
export { TEMPLATE_SUMMARY_COLUMNS, TemplateRepository } from './repositories/template.repository.js';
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
  type ResolvedTemplateBackgroundAssets,
  type ResolvedWeddingTheme,
  type WeddingSectionVisibility,
} from './services/wedding-renderer.service.js';
export {
  buildTemplateConfigSnapshot,
  cleanupUnusedOldTemplateBackground,
  sanitizeAndValidateAiTemplatePayload,
  shouldRevalidatePublicTemplateCache,
  TemplateLifecycleService,
  validateTemplateMutationGuard,
} from './services/template-lifecycle.service.js';
export {
  autoRemediateTemplateContrast,
  buildGeminiTemplateResponseSchema,
  DEFAULT_GEMINI_TIMEOUT_MS,
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_TEMPERATURE,
  generateAiTemplateConfigWithGemini,
  type GeminiGenerateErrorCode,
  type GenerateAiTemplateInput,
  type GenerateAiTemplateOutcome,
  type GenerateAiTemplateResult,
  type TemplateBlockDensityPreference,
} from './services/gemini-template.service.js';
export {
  fetchWeddingWishesPipeline,
  resolveWeddingIdentifier,
  submitWishPipeline,
  type WishListOutcome,
  type WishSubmissionOutcome,
} from './services/wish-submission.service.js';

// Bảo vệ chống spam và lọc nội dung nhạy cảm
export {
  MAX_SANITIZED_SVG_BYTES,
  sanitizeTemplateSvgSafe,
  sanitizeTemplateSvgStrict,
  type SvgSanitizeStrictResult,
} from './security/svg-sanitizer.js';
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
  deleteTemplateBackgroundAssetSafely,
  detectRealRasterImageMime,
  downloadTemplateBackgroundFromStorage,
  MAX_AUDIO_BYTES,
  MAX_PHOTO_BYTES,
  MAX_TEMPLATE_BG_BYTES,
  uploadWeddingMedia,
  validateDeletableTemplateBackgroundPath,
  validateMediaFile,
  validateSafeTemplateBackgroundPath,
  type DownloadedTemplateBackground,
  type UploadedWeddingMediaResult,
  type WeddingMediaKind,
} from './storage/supabase-storage.service.js';
