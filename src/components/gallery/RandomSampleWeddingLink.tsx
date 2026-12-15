'use client';

import { useCallback, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { buildButtonClasses } from '@/components/ui';

interface RandomSampleWeddingLinkProps {
  sampleSlug: string;
  templateSlugs?: string[];
  label?: string;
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

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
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
    setPreparedSlug(null);

    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    event.preventDefault();
    router.push(buildSampleHref(nextSlug));
  };

  return (
    <Link
      href={preparedHref}
      onMouseEnter={prepareNextTarget}
      onFocus={prepareNextTarget}
      onClick={handleClick}
      className={buildButtonClasses({ variant: 'secondary', size: 'md' })}
    >
      {label}
    </Link>
  );
}
