'use client';

import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  buildButtonClasses,
  type ButtonSize,
  type ButtonVariant,
} from '@/components/ui/button-styles';

interface RandomSampleWeddingLinkProps {
  sampleSlug: string;
  templateSlugs?: string[];
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  onAfterClick?: () => void;
}

const LAST_RANDOM_TEMPLATE_KEY = 'cham_last_random_template_slug';

function readLastRandomSlug(): string | null {
  try {
    return window.sessionStorage.getItem(LAST_RANDOM_TEMPLATE_KEY);
  } catch {
    return null;
  }
}

function writeLastRandomSlug(slug: string): void {
  try {
    window.sessionStorage.setItem(LAST_RANDOM_TEMPLATE_KEY, slug);
  } catch {
    // Bỏ qua nếu trình duyệt hạn chế lưu trữ phiên
  }
}

function pickRandomTemplateSlug(slugs: string[], excludeSlug: string | null): string | null {
  if (slugs.length === 0) {
    return null;
  }
  const pool =
    excludeSlug && slugs.length > 1 ? slugs.filter((item) => item !== excludeSlug) : slugs;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return chosen ?? slugs[0] ?? null;
}

/**
 * Nút mở ngẫu nhiên một mẫu thiệp cưới bất kỳ trong kho mẫu mỗi lần người dùng bấm xem.
 */
export function RandomSampleWeddingLink({
  sampleSlug,
  templateSlugs = [],
  label = 'Xem thiệp mẫu thực tế',
  variant = 'secondary',
  size = 'md',
  fullWidth = false,
  className,
  onAfterClick,
}: RandomSampleWeddingLinkProps) {
  const router = useRouter();
  const [preparedHref, setPreparedHref] = useState<string>(`/${sampleSlug}`);
  const [preparedSlug, setPreparedSlug] = useState<string | null>(null);

  const buildSampleHref = useCallback(
    (templateSlug: string | null): string => {
      if (!templateSlug) {
        return `/${sampleSlug}`;
      }
      return `/${sampleSlug}?template=${encodeURIComponent(templateSlug)}&preview=1`;
    },
    [sampleSlug],
  );

  const prepareNextTarget = useCallback(() => {
    if (templateSlugs.length === 0) {
      return;
    }
    const lastSlug = readLastRandomSlug();
    const nextSlug = pickRandomTemplateSlug(templateSlugs, lastSlug);
    if (nextSlug) {
      setPreparedSlug(nextSlug);
      setPreparedHref(buildSampleHref(nextSlug));
    }
  }, [templateSlugs, buildSampleHref]);

  // Chọn sẵn một mẫu ngẫu nhiên ngay sau khi trình duyệt gắn component để bấm nhanh hay mở tab mới đều ngẫu nhiên
  useEffect(() => {
    prepareNextTarget();
  }, [prepareNextTarget]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onAfterClick?.();

    if (templateSlugs.length === 0) {
      return;
    }

    const lastSlug = readLastRandomSlug();
    const nextSlug =
      preparedSlug && (templateSlugs.length <= 1 || preparedSlug !== lastSlug)
        ? preparedSlug
        : pickRandomTemplateSlug(templateSlugs, lastSlug);

    if (!nextSlug) {
      return;
    }

    writeLastRandomSlug(nextSlug);
    const nextAfterClick = pickRandomTemplateSlug(templateSlugs, nextSlug);
    setPreparedSlug(nextAfterClick);
    setPreparedHref(buildSampleHref(nextAfterClick));

    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    event.preventDefault();
    router.push(buildSampleHref(nextSlug));
  };

  return (
    <Link
      href={preparedHref}
      onMouseEnter={() => {
        if (!preparedSlug) {
          prepareNextTarget();
        }
      }}
      onFocus={() => {
        if (!preparedSlug) {
          prepareNextTarget();
        }
      }}
      onClick={handleClick}
      className={className ?? buildButtonClasses({ variant, size, fullWidth })}
    >
      {label}
    </Link>
  );
}
