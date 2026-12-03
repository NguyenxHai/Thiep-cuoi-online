/**
 * Đường kẻ trang trí màu vàng champagne kèm họa tiết trái tim nhỏ ở giữa cho đầu các mục lớn trang chủ.
 * Tự chạy hiệu ứng dài ra từ giữa và lắc nhẹ trái tim một lần khi phần tử cha RevealOnScroll hiện ra.
 */
export function SectionOrnament({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`home-ornament mx-auto mb-5 flex w-24 items-center justify-center gap-2 ${className}`.trim()}
    >
      <span className="home-ornament-line-left h-px flex-1 origin-right bg-site-champagne/60" />
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        className="home-ornament-heart h-3 w-3 shrink-0 text-gold-400"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 13.5s-4.7-3-5.8-5.8C1.4 5.6 2.7 3.5 4.9 3.5c1.3 0 2.4.7 3.1 1.8.7-1.1 1.8-1.8 3.1-1.8 2.2 0 3.5 2.1 2.7 4.2-1.1 2.8-5.8 5.8-5.8 5.8Z"
        />
      </svg>
      <span className="home-ornament-line-right h-px flex-1 origin-left bg-site-champagne/60" />
    </div>
  );
}
