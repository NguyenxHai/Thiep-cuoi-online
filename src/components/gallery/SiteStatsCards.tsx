'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui';
import type { SitePublicStats } from '@/services/site-stats.service';

interface SiteStatsCardsProps {
  initialStats: SitePublicStats;
}

const SESSION_VISIT_KEY = 'chamstudio_site_visited_v1';

function formatStatNumber(value: number): string {
  return Math.max(0, Math.round(value)).toLocaleString('vi-VN');
}

/**
 * Khối 3 thẻ thống kê nổi bật ngay dưới phần mở đầu trang chủ:
 * - Lượt truy cập website (tăng dần khi có lượt ghé thăm thật)
 * - Khách đã đặt hàng (mốc 63 cộng thêm các đơn đặt thật)
 * - Số lượng mẫu thiệp có sẵn trong kho (30+)
 */
export function SiteStatsCards({ initialStats }: SiteStatsCardsProps) {
  const [stats, setStats] = useState<SitePublicStats>(initialStats);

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
      value: formatStatNumber(stats.websiteVisits),
      title: 'Lượt truy cập website',
      detail: 'Số lượt khách hàng ghé xem mẫu thiệp và trải nghiệm trực tiếp trên hệ thống.',
    },
    {
      value: formatStatNumber(stats.customerOrders),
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
    <section aria-label="Thống kê nổi bật" className="grid gap-4 sm:grid-cols-3 md:gap-6">
      {cards.map((item) => (
        <Card key={item.title} variant="surface">
          <span className="font-siteSans block text-3xl font-semibold leading-none text-site-accent-text/85 tabular-nums">
            {item.value}
          </span>
          <h2 className="font-siteSans mt-3 text-lg font-semibold text-site-ink md:text-xl">
            {item.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-site-muted">{item.detail}</p>
        </Card>
      ))}
    </section>
  );
}
