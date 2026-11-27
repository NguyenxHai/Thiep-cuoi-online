import {
  AI_TEMPLATE_SCHEMA_VERSION,
  type AiDynamicTemplateConfig,
  type AlbumVariant,
  type AmbientEffect,
  type AnimationProfile,
  type EventVariant,
  type FamilyVariant,
  type HeroVariant,
  REQUIRED_SECTION_BLOCKS,
  type SectionBlockId,
} from '@/types/ai-template.types';
import type { TemplateStyleCategory } from '@/types/template.types';

export function toTemplateSlug(rawText: string): string {
  return rawText
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const STUDIO_DEFAULT_AI_CONFIG: AiDynamicTemplateConfig = {
  schemaVersion: AI_TEMPLATE_SCHEMA_VERSION,
  fontPair: 'playfair-be-vietnam',
  animationProfile: 'editorial-slide',
  ambientEffect: 'none',
  tokens: {
    bgPrimary: '#FAF6F2',
    bgSurface: '#FFFFFF',
    textPrimary: '#2D2426',
    textMuted: '#6A5C5F',
    accent: '#8C3B4A',
    accentText: '#FFFFFF',
    overlayOpacity: 0.35,
  },
  layoutVariants: {
    heroVariant: 'centered-crest',
    albumVariant: 'masonry-grid',
    familyVariant: 'side-by-side',
    eventVariant: 'timeline-cards',
  },
  requiredSections: [...REQUIRED_SECTION_BLOCKS],
  optionalSections: ['envelope', 'countdown', 'calendar', 'family', 'album', 'music', 'map', 'thankyou'],
  sectionOrder: [
    'envelope',
    'hero',
    'countdown',
    'family',
    'events',
    'calendar',
    'album',
    'map',
    'rsvp',
    'giftbox',
    'music',
    'thankyou',
  ],
  backgroundLayers: {
    coverLayerPath: null,
    patternLayerPath: null,
    frameLayerPath: null,
    patternRepeat: 'cover',
  },
  decorativeSvg: null,
  styleCopy: {
    openingEyebrow: 'Trân Trọng Báo Tin Lễ Thành Hôn',
    openingSubtitle: 'Hạnh phúc lớn nhất là được đón tiếp người thương trong ngày trọng đại.',
    invitationHeadline: 'Trân Trọng Kính Mời',
    eventsSectionTitle: 'Thời Gian & Địa Điểm Tổ Chức',
    familySectionTitle: 'Thông Tin Hai Gia Đình',
    albumSectionTitle: 'Khoảnh Khắc Hạnh Phúc',
    rsvpSectionTitle: 'Xác Nhận Tham Dự & Gửi Lời Chúc',
    giftSectionTitle: 'Hộp Mừng Cưới',
    thankYouNote: 'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao đối với gia đình chúng tôi.',
  },
};

export const ANIMATION_LABELS: Record<AnimationProfile, string> = {
  'gentle-fade': 'Trượt mờ nhẹ nhàng',
  'editorial-slide': 'Trượt chậm sang trọng',
  'romantic-scale': 'Phóng nhẹ lãng mạn',
  'festive-stagger': 'Bật nảy trẻ trung',
  'minimal-still': 'Dứt khoát tối giản',
};

export const AMBIENT_LABELS: Record<AmbientEffect, string> = {
  none: 'Không hiệu ứng nền',
  'floating-petals': 'Cánh hoa bay nhẹ',
  'soft-sparkles': 'Ánh nhũ lấp lánh',
  'floating-hearts': 'Trái tim bay dịu',
  'warm-dust': 'Hạt nắng ấm áp',
};

export const HERO_VARIANT_LABELS: Record<HeroVariant, string> = {
  'centered-crest': 'Huy hiệu cân giữa cổ điển',
  'editorial-split': 'Chia cột hiện đại',
  'full-bleed-frame': 'Ảnh tràn khung nổi bật',
  'classic-arch': 'Khung vòm trang nhã',
};

export const FAMILY_VARIANT_LABELS: Record<FamilyVariant, string> = {
  'side-by-side': 'Hai bên song song',
  'stacked-cards': 'Thẻ xếp dọc',
  'classic-columns': 'Cột đối xứng truyền thống',
};

export const EVENT_VARIANT_LABELS: Record<EventVariant, string> = {
  'timeline-cards': 'Thẻ dòng thời gian',
  'dual-invitations': 'Hai tấm thiệp song hành',
  'minimal-rows': 'Dòng tối giản thanh lịch',
};

export const ALBUM_VARIANT_LABELS: Record<AlbumVariant, string> = {
  'masonry-grid': 'Lưới nghệ thuật so le',
  'polaroid-cards': 'Khung ảnh Polaroid',
  'editorial-carousel': 'Trình diễn ngang',
  'clean-two-col': 'Lưới hai cột gọn gàng',
};

export const SECTION_BLOCK_LABELS: Record<SectionBlockId, string> = {
  envelope: 'Màn hình chờ mở phong bì',
  hero: 'Phần mở đầu thiệp',
  countdown: 'Đồng hồ đếm ngược',
  family: 'Thông tin hai gia đình',
  love_story: 'Câu chuyện tình yêu',
  events: 'Thời gian & Địa điểm',
  calendar: 'Lịch đánh dấu ngày cưới',
  timeline: 'Lịch trình buổi lễ',
  dresscode: 'Quy định trang phục',
  album: 'Album ảnh cưới',
  map: 'Bản đồ chỉ đường',
  rsvp: 'Xác nhận tham dự & Lời chúc',
  giftbox: 'Hộp mừng cưới',
  music: 'Nút nhạc nền nổi',
  thankyou: 'Lời cảm ơn cuối thiệp',
};

export const SORTABLE_SECTION_BLOCKS: SectionBlockId[] = [
  'hero',
  'countdown',
  'family',
  'love_story',
  'events',
  'calendar',
  'timeline',
  'dresscode',
  'album',
  'map',
  'rsvp',
  'giftbox',
  'thankyou',
];

export function isNonEmptyAiConfig(config: unknown): config is AiDynamicTemplateConfig {
  return (
    config !== null &&
    typeof config === 'object' &&
    !Array.isArray(config) &&
    'fontPair' in config &&
    'tokens' in config
  );
}

export function buildEditorSnapshotKey(params: {
  name: string;
  slug: string;
  description: string;
  styleCategory: TemplateStyleCategory;
  thumbnailUrl: string;
  backgroundPath: string;
  aiConfig: AiDynamicTemplateConfig;
  svgEnabled: boolean;
}): string {
  return JSON.stringify(params);
}

export function getCompleteSortableOrder(sectionOrder: readonly SectionBlockId[]): SectionBlockId[] {
  const fixedOrder = sectionOrder.filter(
    (id): id is SectionBlockId => id !== 'envelope' && id !== 'music',
  );
  const presentSet = new Set(fixedOrder);
  return [...fixedOrder, ...SORTABLE_SECTION_BLOCKS.filter((id) => !presentSet.has(id))];
}

export function buildEffectiveStudioConfig(params: {
  aiConfig: AiDynamicTemplateConfig;
  svgEnabled: boolean;
  backgroundPath: string;
}): AiDynamicTemplateConfig {
  const { aiConfig, svgEnabled, backgroundPath } = params;
  return {
    ...aiConfig,
    decorativeSvg: svgEnabled ? (aiConfig.decorativeSvg ?? null) : null,
    backgroundLayers: {
      ...(aiConfig.backgroundLayers ?? { patternRepeat: 'cover' }),
      coverLayerPath:
        backgroundPath && backgroundPath.startsWith('templates/')
          ? (backgroundPath as NonNullable<AiDynamicTemplateConfig['backgroundLayers']>['coverLayerPath'])
          : null,
    },
  };
}

export function buildStudioSavePayload(params: {
  isCreatingNew: boolean;
  activeTemplateId: string | null;
  cleanName: string;
  cleanSlug: string;
  description: string;
  thumbnailUrl: string;
  styleCategory: TemplateStyleCategory;
  targetStatus: 'draft' | 'published';
  effectiveConfig: AiDynamicTemplateConfig;
  backgroundPath: string;
}) {
  const baseFields = {
    name: params.cleanName,
    slug: params.cleanSlug,
    description: params.description.trim() || null,
    thumbnail_url: params.thumbnailUrl,
    style_category: params.styleCategory,
    primary_color: params.effectiveConfig.tokens.accent,
    secondary_color: params.effectiveConfig.tokens.bgSurface,
    background_color: params.effectiveConfig.tokens.bgPrimary,
    text_color: params.effectiveConfig.tokens.textPrimary,
    status: params.targetStatus,
    render_mode: 'ai_dynamic',
    schema_version: AI_TEMPLATE_SCHEMA_VERSION,
    config: params.effectiveConfig,
    background_path: params.backgroundPath || null,
  };
  return params.isCreatingNew ? baseFields : { id: params.activeTemplateId, ...baseFields };
}

