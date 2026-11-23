import DOMPurify from 'isomorphic-dompurify';

export const MAX_SANITIZED_SVG_BYTES = 10 * 1024;

const FORBIDDEN_SVG_TAGS = [
  'script',
  'foreignObject',
  'foreignobject',
  'use',
  'image',
  'a',
  'style',
  'animate',
  'set',
  'iframe',
  'object',
  'embed',
  'defs',
  'linearGradient',
  'lineargradient',
  'radialGradient',
  'radialgradient',
];

const FORBIDDEN_SVG_ATTRS = [
  'href',
  'xlink:href',
  'style',
  'onload',
  'onerror',
  'onclick',
  'onmouseover',
  'onmouseenter',
  'onmouseleave',
  'onmousemove',
  'onmousedown',
  'onmouseup',
  'onfocus',
  'onblur',
  'onanimationstart',
  'onanimationend',
  'ontoggle',
  'onbegin',
  'onend',
  'onrepeat',
];

let eventAttrHookRegistered = false;

function ensureStripAllEventAttrsHook(): void {
  if (eventAttrHookRegistered) {
    return;
  }
  DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
    const attrName = data.attrName?.toLowerCase() ?? '';
    if (attrName.startsWith('on')) {
      data.keepAttr = false;
    }
  });
  eventAttrHookRegistered = true;
}

function isValidSvgViewBox(rawViewBox: string | null): boolean {
  if (!rawViewBox) {
    return false;
  }
  const parts = rawViewBox
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (parts.length !== 4) {
    return false;
  }
  const numbers = parts.map((part) => Number(part));
  if (numbers.some((num) => !Number.isFinite(num))) {
    return false;
  }
  const width = numbers[2]!;
  const height = numbers[3]!;
  return width > 0 && height > 0;
}

function normalizeColorAttribute(element: Element, attrName: 'fill' | 'stroke'): void {
  const rawValue = element.getAttribute(attrName);
  if (rawValue === null) {
    return;
  }
  const normalized = rawValue.trim().toLowerCase();
  if (normalized === '' || normalized === 'none' || normalized === 'transparent') {
    return;
  }
  if (normalized !== 'currentcolor') {
    element.setAttribute(attrName, 'currentColor');
  }
}

function normalizeSvgElementPresentation(svgElement: Element, idPrefix?: string): void {
  // Gỡ bỏ width/height gán cứng bằng pixel để họa tiết co giãn chuẩn theo khung giao diện điện thoại
  svgElement.removeAttribute('width');
  svgElement.removeAttribute('height');

  // Gắn tiền tố id xác định ngay tại Server nếu phần tử mang thuộc tính id để triệt tiêu xung đột
  if (idPrefix) {
    const cleanPrefix = idPrefix.replace(/[^a-zA-Z0-9_-]/g, '');
    if (cleanPrefix) {
      const elementsWithId = [svgElement, ...Array.from(svgElement.querySelectorAll('[id]'))];
      for (const el of elementsWithId) {
        const currentId = el.getAttribute('id')?.trim();
        if (currentId && !currentId.startsWith(cleanPrefix)) {
          el.setAttribute('id', `${cleanPrefix}${currentId}`);
        }
      }
    }
  }

  // Chuẩn hóa fill/stroke trên thẻ svg gốc và toàn bộ phần tử con về currentColor
  const rootFill = svgElement.getAttribute('fill')?.trim().toLowerCase();
  if (!rootFill) {
    svgElement.setAttribute('fill', 'currentColor');
  } else {
    normalizeColorAttribute(svgElement, 'fill');
  }
  normalizeColorAttribute(svgElement, 'stroke');

  const descendants = svgElement.querySelectorAll('*');
  for (const child of Array.from(descendants)) {
    normalizeColorAttribute(child, 'fill');
    normalizeColorAttribute(child, 'stroke');
  }
}

function getUtf8Bytes(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

export interface SvgSanitizeStrictResult {
  ok: boolean;
  svg: string | null;
  error: string | null;
}

/**
 * Làm sạch bảo mật & chuẩn hóa hiển thị SVG cho chế độ kiểm duyệt chặt (Studio / API Lưu & Xuất bản):
 * - Dùng isomorphic-dompurify với cấu hình USE_PROFILES: { svg: true, svgFilters: false }.
 * - Cấm tuyệt đối thẻ thực thi, nhúng ngoài, defs/linearGradient/radialGradient và toàn bộ thuộc tính on*, href, style.
 * - Bắt buộc thẻ gốc là <svg> và có viewBox hợp lệ.
 * - Gỡ width/height gán cứng và đưa màu tô/nét về currentColor để ăn theo biến --t-accent.
 */
export interface SvgSanitizeOptions {
  idPrefix?: string;
}

export function sanitizeTemplateSvgStrict(
  rawSvg: string | null | undefined,
  options: SvgSanitizeOptions = {},
): SvgSanitizeStrictResult {
  if (typeof rawSvg !== 'string' || rawSvg.trim() === '') {
    return { ok: true, svg: null, error: null };
  }

  const trimmed = rawSvg.trim();
  if (getUtf8Bytes(trimmed) > MAX_SANITIZED_SVG_BYTES) {
    return {
      ok: false,
      svg: null,
      error: 'Trường SVG trang trí vượt quá giới hạn tối đa 10 KB (khuyến nghị giữ gọn 3 KB - 8 KB).',
    };
  }

  ensureStripAllEventAttrsHook();

  const fragment = DOMPurify.sanitize(trimmed, {
    USE_PROFILES: { svg: true, svgFilters: false },
    FORBID_TAGS: FORBIDDEN_SVG_TAGS,
    FORBID_ATTR: FORBIDDEN_SVG_ATTRS,
    RETURN_DOM_FRAGMENT: true,
  });

  if (!fragment || fragment.children.length !== 1) {
    return {
      ok: false,
      svg: null,
      error: 'Mã SVG không hợp lệ: bắt buộc chỉ chứa một thẻ <svg> bao ngoài duy nhất.',
    };
  }

  const rootElement = fragment.firstElementChild;
  if (!rootElement || rootElement.tagName.toLowerCase() !== 'svg') {
    return {
      ok: false,
      svg: null,
      error: 'Mã SVG không hợp lệ: thẻ bao ngoài cùng bắt buộc phải là <svg>.',
    };
  }

  const viewBox = rootElement.getAttribute('viewBox');
  if (!isValidSvgViewBox(viewBox)) {
    return {
      ok: false,
      svg: null,
      error: 'Mã SVG thiếu thuộc tính viewBox hợp lệ (ví dụ: viewBox="0 0 120 40").',
    };
  }

  normalizeSvgElementPresentation(rootElement, options.idPrefix);
  const cleanedSvg = rootElement.outerHTML;

  if (getUtf8Bytes(cleanedSvg) > MAX_SANITIZED_SVG_BYTES) {
    return {
      ok: false,
      svg: null,
      error: 'Mã SVG sau khi chuẩn hóa vượt quá giới hạn tối đa 10 KB.',
    };
  }

  return { ok: true, svg: cleanedSvg, error: null };
}

/**
 * Làm sạch bảo mật & chuẩn hóa hiển thị SVG cho chế độ an toàn tại giao diện hiển thị thiệp khách:
 * nếu thiếu <svg>, thiếu viewBox hoặc không hợp lệ thì bỏ qua trả về null để không gây lỗi trang.
 */
export function sanitizeTemplateSvgSafe(
  rawSvg: string | null | undefined,
  options: SvgSanitizeOptions = {},
): string | null {
  try {
    const result = sanitizeTemplateSvgStrict(rawSvg, options);
    return result.ok ? result.svg : null;
  } catch {
    return null;
  }
}
