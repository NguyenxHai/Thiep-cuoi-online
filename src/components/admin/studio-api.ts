import type { PricingPackageSpec } from '@/config/pricing-packages';
import type {
  AiDynamicTemplateConfig,
  AmbientEffect,
  AnimationProfile,
  FontPairId,
} from '@/types/ai-template.types';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';

export interface MobileQrModalState {
  previewUrl: string;
  qrDataUrl: string;
  expiresAt: string;
  templateSlug: string;
}

export interface SlugCheckState {
  status: 'idle' | 'checking' | 'available' | 'taken' | 'invalid';
  message: string | null;
}

export async function fetchStorePricingPackagesApi(): Promise<{
  ok: boolean;
  pricingPackages?: PricingPackageSpec[];
  error?: string;
}> {
  const res = await fetch('/api/admin/pricing', {
    method: 'GET',
    cache: 'no-store',
  });
  const body = (await res.json()) as {
    pricing_packages?: PricingPackageSpec[];
    error?: string;
  };
  if (!res.ok || !Array.isArray(body.pricing_packages)) {
    return {
      ok: false,
      error: body.error || 'Chưa tải được bảng giá chuẩn từ hệ thống.',
    };
  }
  return { ok: true, pricingPackages: body.pricing_packages };
}

export async function checkTemplateSlugApi(params: {
  slug: string;
  excludeId?: string;
  signal?: AbortSignal;
}): Promise<SlugCheckState> {
  const search = new URLSearchParams({
    check_slug: params.slug,
    ...(params.excludeId ? { exclude_id: params.excludeId } : {}),
  });
  const res = await fetch(`/api/admin/templates?${search.toString()}`, {
    method: 'GET',
    cache: 'no-store',
    signal: params.signal,
  });
  const body = (await res.json()) as {
    available?: boolean;
    normalized_slug?: string;
    existing_template_name?: string;
    error?: string;
  };
  if (body.error && !body.available) {
    return { status: 'invalid', message: body.error };
  }
  if (body.available) {
    return {
      status: 'available',
      message: `Mã đường dẫn "${body.normalized_slug}" hợp lệ và chưa bị trùng.`,
    };
  }
  return {
    status: 'taken',
    message: body.existing_template_name
      ? `Mã "${body.normalized_slug}" đã được dùng cho mẫu "${body.existing_template_name}".`
      : `Mã "${body.normalized_slug}" đã tồn tại trong cửa hàng.`,
  };
}

export async function requestMobileQrPreviewApi(templateId: string) {
  const res = await fetch('/api/admin/templates/preview-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ template_id: templateId }),
  });
  return {
    ok: res.ok,
    body: (await res.json()) as {
      preview_url?: string;
      qr_data_url?: string;
      expires_at?: string;
      template_slug?: string;
      error?: string;
    },
  };
}

export async function generateTemplateConfigWithAiApi(params: {
  backgroundPath: string;
  stylePrompt: string;
  preferredFontPair: FontPairId | 'auto';
  preferredAnimation: AnimationProfile | 'auto';
  preferredAmbient: AmbientEffect | 'auto';
  sectionDensity: 'compact' | 'standard' | 'full';
  styleCategory: TemplateStyleCategory;
}) {
  const res = await fetch('/api/admin/templates/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      background_path: params.backgroundPath,
      stylePrompt: params.stylePrompt,
      fontPair: params.preferredFontPair,
      animationProfile: params.preferredAnimation,
      ambientEffect: params.preferredAmbient,
      sectionCount: params.sectionDensity,
      styleCategory: params.styleCategory,
    }),
  });
  return {
    ok: res.ok,
    body: (await res.json()) as {
      config?: AiDynamicTemplateConfig;
      warnings?: Array<{ message: string }>;
      auto_remediated_contrast?: boolean;
      error?: string;
    },
  };
}

export async function cloneTemplateInStudioApi(templateId: string) {
  const res = await fetch('/api/admin/templates', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'clone',
      id: templateId,
    }),
  });
  return {
    ok: res.ok,
    body: (await res.json()) as { template?: TemplateRecord; error?: string },
  };
}

export async function saveStudioTemplateApi(params: {
  isCreatingNew: boolean;
  payload: Record<string, unknown>;
}) {
  const res = await fetch('/api/admin/templates', {
    method: params.isCreatingNew ? 'POST' : 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params.payload),
  });
  return {
    ok: res.ok,
    body: (await res.json()) as {
      template?: TemplateRecord;
      warnings?: Array<{ message: string }>;
      error?: string;
    },
  };
}
