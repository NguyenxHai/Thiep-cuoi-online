export const MAX_SANITIZED_SVG_BYTES = 10 * 1024;

export interface SvgSanitizeStrictResult {
  ok: boolean;
  svg: string | null;
  error: string | null;
}

export interface SvgSanitizeOptions {
  idPrefix?: string;
}

const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'g',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
]);

const ALLOWED_SVG_ATTRS = new Set([
  'xmlns',
  'viewbox',
  'width',
  'height',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-opacity',
  'fill-opacity',
  'opacity',
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'points',
  'transform',
  'aria-hidden',
  'role',
  'class',
  'id',
]);

const FORBIDDEN_PATTERNS = [
  /<\s*script\b/i,
  /<\s*foreignobject\b/i,
  /<\s*iframe\b/i,
  /<\s*object\b/i,
  /<\s*embed\b/i,
  /<\s*use\b/i,
  /<\s*image\b/i,
  /<\s*style\b/i,
  /<\s*a\b/i,
  /<\s*defs\b/i,
  /<\s*animate/i,
  /<\s*set\b/i,
  /javascript:/i,
  /vbscript:/i,
  /data:text\/html/i,
  /\bon[a-z]+\s*=/i,
  /\b(?:xlink:)?href\s*=/i,
  /\bstyle\s*=/i,
];

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sanitizeSvgMarkupPure(rawSvg: string, options?: SvgSanitizeOptions): string | null {
  const trimmed = rawSvg.trim();
  if (!trimmed) {
    return null;
  }

  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(trimmed)) {
      return null;
    }
  }

  const safePrefix = options?.idPrefix
    ? options.idPrefix.replace(/[^a-zA-Z0-9_-]/g, '')
    : '';

  // Loại bỏ comment XML/HTML và chỉ cho phép các thẻ hình học cơ bản trong allowlist
  const withoutComments = trimmed.replace(/<!--[\s\S]*?-->/g, '');
  const tagRegex = /<\/?([a-zA-Z0-9:-]+)([^>]*)>/g;
  let rebuilt = '';
  let lastIndex = 0;
  let hasRootSvg = false;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(withoutComments)) !== null) {
    const between = withoutComments.slice(lastIndex, match.index);
    if (between.trim() !== '') {
      // Không cho phép text node tự do bên trong SVG trang trí
      return null;
    }
    lastIndex = tagRegex.lastIndex;

    const fullTag = match[0];
    const tagName = match[1]?.toLowerCase() ?? '';
    const rawAttrs = match[2] ?? '';
    const isClosing = fullTag.startsWith('</');
    const isSelfClosing = fullTag.endsWith('/>');

    if (!ALLOWED_SVG_TAGS.has(tagName)) {
      return null;
    }

    if (isClosing) {
      rebuilt += `</${tagName}>`;
      continue;
    }

    if (tagName === 'svg') {
      hasRootSvg = true;
    }

    const attrRegex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    const cleanAttrs: string[] = [];
    let attrMatch: RegExpExecArray | null;

    while ((attrMatch = attrRegex.exec(rawAttrs)) !== null) {
      const attrName = attrMatch[1]?.toLowerCase() ?? '';
      let attrValue = (attrMatch[2] ?? attrMatch[3] ?? '').trim();

      if (!ALLOWED_SVG_ATTRS.has(attrName)) {
        continue;
      }
      if (/url\s*\(/i.test(attrValue) || /expression\s*\(/i.test(attrValue)) {
        return null;
      }

      if (attrName === 'id' && safePrefix) {
        const cleanId = attrValue.replace(/[^a-zA-Z0-9_-]/g, '');
        if (!cleanId) {
          continue;
        }
        attrValue = cleanId.startsWith(safePrefix) ? cleanId : `${safePrefix}${cleanId}`;
      }

      const canonicalName = attrName === 'viewbox' ? 'viewBox' : attrName;
      cleanAttrs.push(`${canonicalName}="${escapeXmlAttr(attrValue)}"`);
    }

    const attrStr = cleanAttrs.length > 0 ? ` ${cleanAttrs.join(' ')}` : '';
    rebuilt += isSelfClosing ? `<${tagName}${attrStr} />` : `<${tagName}${attrStr}>`;
  }

  const trailing = withoutComments.slice(lastIndex);
  if (trailing.trim() !== '' || !hasRootSvg) {
    return null;
  }

  return rebuilt;
}

export function sanitizeTemplateSvgStrict(
  rawSvg: string,
  options?: SvgSanitizeOptions,
): SvgSanitizeStrictResult {
  const trimmed = rawSvg.trim();
  if (!trimmed) {
    return { ok: true, svg: null, error: null };
  }

  if (Buffer.byteLength(trimmed, 'utf8') > MAX_SANITIZED_SVG_BYTES) {
    return {
      ok: false,
      svg: null,
      error: 'Mã SVG trang trí vượt quá giới hạn tối đa 10 KB.',
    };
  }

  const cleaned = sanitizeSvgMarkupPure(trimmed, options);
  if (!cleaned) {
    return {
      ok: false,
      svg: null,
      error: 'Mã SVG trang trí chứa thẻ hoặc thuộc tính không được phép.',
    };
  }

  if (Buffer.byteLength(cleaned, 'utf8') > MAX_SANITIZED_SVG_BYTES) {
    return {
      ok: false,
      svg: null,
      error: 'Mã SVG sau khi làm sạch vẫn vượt quá giới hạn tối đa 10 KB.',
    };
  }

  return { ok: true, svg: cleaned, error: null };
}

export function sanitizeTemplateSvgSafe(
  rawSvg: string | null | undefined,
  options?: SvgSanitizeOptions,
): string | null {
  if (!rawSvg || typeof rawSvg !== 'string') {
    return null;
  }
  const res = sanitizeTemplateSvgStrict(rawSvg, options);
  return res.ok ? res.svg : null;
}
