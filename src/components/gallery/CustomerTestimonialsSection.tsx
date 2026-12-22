'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SectionOrnament } from '@/components/gallery/SectionOrnament';
import { RevealOnScroll } from '@/components/shared/RevealOnScroll';
import { Button, SectionHeading } from '@/components/ui';
import { CUSTOMER_TESTIMONIALS } from '@/data/customer-testimonials';

const INITIAL_VISIBLE_COUNT = 6;
const LOAD_STEP_COUNT = 6;

/**
 * Phần hiển thị cảm nhận thực tế từ các cặp cô dâu chú rể trên trang chủ,
 * hỗ trợ mở rộng xem toàn bộ đánh giá theo từng nhịp gọn gàng.
 */
export function CustomerTestimonialsSection() {
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_VISIBLE_COUNT);

  const totalCount = CUSTOMER_TESTIMONIALS.length;
  const averageRating = (
    CUSTOMER_TESTIMONIALS.reduce((sum, item) => {
      const parsed = Number.parseFloat(item.ratingDisplay);
      return sum + (Number.isFinite(parsed) ? parsed : 5);
    }, 0) / Math.max(1, totalCount)
  ).toFixed(1);
  const visibleItems = CUSTOMER_TESTIMONIALS.slice(0, visibleCount);
  const remainingCount = Math.max(0, totalCount - visibleItems.length);
  const isExpandedAll = remainingCount === 0 && totalCount > INITIAL_VISIBLE_COUNT;

  function handleShowMore() {
    setVisibleCount((prev) => Math.min(totalCount, prev + LOAD_STEP_COUNT));
  }

  function handleCollapse() {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }

  return (
    <section id="cam-nhan" className="scroll-mt-6">
      <RevealOnScroll>
        <SectionOrnament />
        <SectionHeading
          eyebrow="Chia sẻ thực tế sau ngày cưới"
          title="Cảm nhận từ các"
          accentText="cặp đôi"
          description="Những chia sẻ chân thật từ cô dâu chú rể đã gửi thiệp cưới trực tuyến tại Chạm Studio tới gia đình và bạn bè."
          align="center"
        />
      </RevealOnScroll>

      {/* Thanh tóm tắt mức độ hài lòng */}
      <div className="mx-auto mt-6 grid max-w-2xl grid-cols-3 divide-x divide-site-line rounded-2xl border border-site-line bg-site-surface py-3.5 text-center shadow-sm sm:py-4">
        <div className="px-2">
          <p className="font-siteSans text-lg font-semibold text-site-ink tabular-nums sm:text-2xl">
            {averageRating} / 5
          </p>
          <p className="mt-0.5 text-[11px] text-site-muted sm:text-xs">
            Mức độ hài lòng
          </p>
        </div>
        <div className="px-2">
          <p className="font-siteSans text-lg font-semibold text-site-ink tabular-nums sm:text-2xl">
            {totalCount} phản hồi
          </p>
          <p className="mt-0.5 text-[11px] text-site-muted sm:text-xs">
            Dâu rể chia sẻ
          </p>
        </div>
        <div className="px-2">
          <p className="font-siteSans text-lg font-semibold text-site-ink sm:text-2xl">
            2 - 3 ngày
          </p>
          <p className="mt-0.5 text-[11px] text-site-muted sm:text-xs">
            Hoàn thiện chỉn chu
          </p>
        </div>
      </div>

      {/* Lưới thẻ cảm nhận khách hàng */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {visibleItems.map((item, index) => (
          <RevealOnScroll
            key={item.id}
            delayMs={(index % 3) * 90}
            className="flex"
          >
            <article
              className="flex w-full flex-col justify-between rounded-2xl border border-site-line bg-site-surface p-5 shadow-sm transition duration-300 hover:border-site-line-strong sm:p-6"
            >
            <div>
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-site-line-strong bg-site-accent-soft text-[11px] font-semibold tracking-wider text-site-accent-text"
                  >
                    {item.initials}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-siteSans text-sm font-semibold leading-snug text-site-ink">
                      {item.coupleName}
                    </h3>
                    <p className="mt-0.5 text-xs text-site-muted">
                      {item.location} · {item.weddingMonth}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 whitespace-nowrap rounded-full border border-site-line bg-site-surface-soft px-2 py-0.5 text-[11px] font-semibold text-site-accent-text tabular-nums">
                  {item.ratingDisplay}
                </span>
              </div>

              <p className="mt-4 text-sm leading-[1.7] text-site-ink/90">
                “{item.quote}”
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-site-line/70 pt-3.5 text-xs">
              {item.packageName !== 'Gói Premium' && item.templateName && item.templateSlug && (
                <Link
                  href={`/templates/${item.templateSlug}`}
                  className="font-medium text-site-accent-text transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus"
                >
                  Mẫu {item.templateName}
                </Link>
              )}
              <span className="ml-auto rounded-md border border-site-line bg-site-surface-soft px-2 py-0.5 text-[11px] font-medium text-site-muted">
                {item.packageName}
              </span>
            </div>
            </article>
          </RevealOnScroll>
        ))}
      </div>

      {/* Nút mở rộng hoặc thu gọn danh sách cảm nhận */}
      {(remainingCount > 0 || isExpandedAll) && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {remainingCount > 0 && (
            <Button variant="secondary" size="md" onClick={handleShowMore}>
              Xem thêm cảm nhận (còn {remainingCount})
            </Button>
          )}
          {isExpandedAll && (
            <Button variant="ghost" size="md" onClick={handleCollapse}>
              Thu gọn bớt
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
