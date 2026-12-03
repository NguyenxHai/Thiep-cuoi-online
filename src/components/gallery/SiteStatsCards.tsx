'use client';

import { useEffect, useRef, useState } from 'react';
import type { SitePublicStats } from '@/services/site-stats.service';

interface SiteStatsCardsProps {
  initialStats: SitePublicStats;
}

const SESSION_VISIT_KEY = 'chamstudio_site_visited_v1';
const COUNT_DURATION_MS = 1200;

function formatStatNumber(value: number): string {
  return Math.max(0, Math.round(value)).toLocaleString('vi-VN');
}

function easeOutCubic(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

/**
 * Khối 3 thẻ thống kê nổi bật ngay dưới phần mở đầu trang chủ:
 * - Lượt truy cập website (tăng dần khi có lượt ghé thăm thật)
 * - Khách đã đặt hàng (mốc 63 cộng thêm các đơn đặt thật)
 * - Số lượng mẫu thiệp có sẵn trong kho (30+)
 */
export function SiteStatsCards({ initialStats }: SiteStatsCardsProps) {
  const [stats, setStats] = useState<SitePublicStats>(initialStats);
  const [displayVisits, setDisplayVisits] = useState<number>(initialStats.websiteVisits);
  const [displayOrders, setDisplayOrders] = useState<number>(initialStats.customerOrders);
  const sectionRef = useRef<HTMLElement | null>(null);
  const targetStatsRef = useRef({
    websiteVisits: initialStats.websiteVisits,
    customerOrders: initialStats.customerOrders,
  });
  const countPhaseRef = useRef<'idle' | 'pending' | 'animating' | 'done'>('idle');

  useEffect(() => {
    targetStatsRef.current = {
      websiteVisits: stats.websiteVisits,
      customerOrders: stats.customerOrders,
    };
    if (countPhaseRef.current === 'done' || countPhaseRef.current === 'idle') {
      setDisplayVisits(stats.websiteVisits);
      setDisplayOrders(stats.customerOrders);
    }
  }, [stats.websiteVisits, stats.customerOrders]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) {
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      countPhaseRef.current = 'done';
      setDisplayVisits(targetStatsRef.current.websiteVisits);
      setDisplayOrders(targetStatsRef.current.customerOrders);
      return undefined;
    }

    const rect = node.getBoundingClientRect();
    // Nếu khối đã nằm trong (hoặc phía trên) màn hình lúc tải trang thì giữ số thật, không đếm lại từ 0
    if (rect.top < window.innerHeight) {
      countPhaseRef.current = 'done';
      setDisplayVisits(targetStatsRef.current.websiteVisits);
      setDisplayOrders(targetStatsRef.current.customerOrders);
      return undefined;
    }

    countPhaseRef.current = 'pending';
    setDisplayVisits(0);
    setDisplayOrders(0);

    let rafId = 0;

    const startCountUp = () => {
      if (countPhaseRef.current !== 'pending') {
        return;
      }
      countPhaseRef.current = 'animating';
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const linearProgress = Math.min(1, elapsed / COUNT_DURATION_MS);
        const easedProgress = easeOutCubic(linearProgress);

        setDisplayVisits(Math.round(targetStatsRef.current.websiteVisits * easedProgress));
        setDisplayOrders(Math.round(targetStatsRef.current.customerOrders * easedProgress));

        if (linearProgress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          countPhaseRef.current = 'done';
          setDisplayVisits(targetStatsRef.current.websiteVisits);
          setDisplayOrders(targetStatsRef.current.customerOrders);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          observer.disconnect();
          startCountUp();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function syncVisitAndStats() {
      let alreadyCounted = false;
      try {
        alreadyCounted = window.sessionStorage.getItem(SESSION_VISIT_KEY) === '1';
      } catch {
        alreadyCounted = false;
      }

      if (!alreadyCounted) {
        try {
          window.sessionStorage.setItem(SESSION_VISIT_KEY, '1');
        } catch {
          // Bỏ qua nếu trình duyệt chặn lưu phiên
        }

        try {
          const res = await fetch('/api/site-visit', { method: 'POST' });
          if (res.ok && active) {
            const updated = (await res.json()) as SitePublicStats;
            setStats(updated);
            return;
          }
        } catch {
          // Giữ số liệu hiện tại nếu tạm mất kết nối
        }
      }

      try {
        const res = await fetch('/api/site-visit', { cache: 'no-store' });
        if (res.ok && active) {
          const latest = (await res.json()) as SitePublicStats;
          setStats(latest);
        }
      } catch {
        // Bỏ qua lỗi nạp phụ
      }
    }

    void syncVisitAndStats();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      value: formatStatNumber(displayVisits),
      title: 'Lượt truy cập website',
      detail: 'Số lượt khách hàng ghé xem mẫu thiệp và trải nghiệm trực tiếp trên hệ thống.',
    },
    {
      value: formatStatNumber(displayOrders),
      title: 'Khách đã đặt hàng',
      detail: 'Các cặp cô dâu chú rể đã tin tưởng lựa chọn thiết kế thiệp cưới tại Chạm Studio.',
    },
    {
      value: stats.templateStockLabel,
      title: 'Mẫu thiệp trong kho',
      detail: 'Đa dạng phong cách từ hiện đại, tối giản đến truyền thống để thoải mái lựa chọn.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-label="Thống kê nổi bật"
      className="grid grid-cols-3 divide-x divide-site-line rounded-2xl border border-site-line bg-site-surface shadow-sm sm:divide-x-0 sm:gap-4 sm:rounded-none sm:border-0 sm:bg-transparent sm:shadow-none md:gap-6"
    >
      {cards.map((item) => (
        <div
          key={item.title}
          className="px-2 py-3 text-center sm:rounded-2xl sm:border sm:border-site-line sm:bg-site-surface sm:p-5 sm:text-left sm:shadow-sm md:p-6"
        >
          <span className="font-siteSans block text-[22px] font-semibold leading-none text-site-accent-text/85 tabular-nums sm:text-3xl">
            {item.value}
          </span>
          <h2 className="font-siteSans mt-1.5 line-clamp-2 text-xs font-semibold leading-snug text-site-ink sm:mt-3 sm:line-clamp-none sm:text-lg md:text-xl">
            {item.title}
          </h2>
          <p className="hidden sm:mt-1.5 sm:block sm:text-sm sm:leading-relaxed sm:text-site-muted">
            {item.detail}
          </p>
        </div>
      ))}
    </section>
  );
}
