'use client';

import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { useRsvpForm } from '@/hooks/useRsvpForm';
import type { ResolvedWeddingTheme } from '@/services/wedding-renderer.service';
import type { EventSide } from '@/types/common.types';
import type { TemplateStyleCategory } from '@/types/template.types';
import type {
  AttendanceStatus,
  PublicWishDto,
  WishPaginationMeta,
} from '@/types/wish.types';

interface RsvpWishSectionProps {
  weddingId: string;
  initialWishes: PublicWishDto[];
  initialPagination?: WishPaginationMeta;
  defaultGuestName: string;
  defaultEventSide?: EventSide;
  canSubmit: boolean;
  theme: ResolvedWeddingTheme;
  styleCategory: TemplateStyleCategory;
  revealOnScroll?: boolean;
  revealReady?: boolean;
  singleColumn?: boolean;
}

const SIDE_LABELS: Record<EventSide, string> = {
  groom: 'Khách Nhà Trai',
  bride: 'Khách Nhà Gái',
  both: 'Khách chung hai họ',
};

const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  attending: 'Có tham dự',
  not_attending: 'Không thể tham dự',
  maybe: 'Chưa chắc chắn',
};

/**
 * Khối giao diện Xác nhận tham dự (RSVP) và Sổ lưu bút phân trang sử dụng Hook useRsvpForm.
 */
export function RsvpWishSection({
  weddingId,
  initialWishes,
  initialPagination,
  defaultGuestName,
  defaultEventSide = 'both',
  canSubmit,
  theme,
  styleCategory,
  revealOnScroll = false,
  revealReady = true,
  singleColumn = false,
}: RsvpWishSectionProps) {
  const {
    wishes,
    pagination,
    isLoadingMore,
    loadMoreWishes,
    connectionMode,
    guestName,
    setGuestName,
    guestPhone,
    setGuestPhone,
    eventSide,
    setEventSide,
    attendanceStatus,
    handleAttendanceChange,
    numberOfGuests,
    setNumberOfGuests,
    message,
    setMessage,
    isSubmitting,
    feedback,
    handleSubmit,
    maxGuestNameLength,
    maxMessageLength,
  } = useRsvpForm({
    weddingId,
    initialWishes,
    initialPagination,
    defaultGuestName,
    defaultEventSide,
    canSubmit,
  });

  const isTraditional = styleCategory === 'traditional';
  const isMinimalist = styleCategory === 'minimalist';

  return (
    <section className="py-14 px-4">
      <div className="mx-auto max-w-5xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.26em]"
              style={{ color: theme.primary_color }}
            >
              Phản hồi &amp; Chúc phúc
            </p>
            <h2
              className="mt-2 text-2xl font-semibold sm:text-3xl"
              style={{
                fontFamily: isTraditional
                  ? 'var(--font-cormorant), Georgia, serif'
                  : isMinimalist
                    ? 'var(--font-lora), Georgia, serif'
                    : 'var(--font-playfair), Georgia, serif',
              }}
            >
              Xác Nhận Tham Dự &amp; Sổ Lưu Bút
            </h2>
          </div>
        </ScrollReveal>

        <div className={`mt-10 grid gap-8 ${singleColumn ? 'grid-cols-1' : 'md:grid-cols-12'}`}>
          <ScrollReveal
            disabled={!revealOnScroll}
            ready={revealReady}
            variant="slide-up"
            className={singleColumn ? 'col-span-1' : 'md:col-span-6'}
          >
          <div
            className={`p-6 sm:p-8 ${
              isTraditional
                ? 'border-2 border-[#D4AF37]/70 bg-[#FFFDF8]'
                : isMinimalist
                  ? 'border border-[#DCD8CF] bg-white'
                  : 'rounded-2xl border bg-white shadow-sm'
            }`}
            style={{
              borderColor: isTraditional
                ? '#D4AF37'
                : isMinimalist
                  ? '#DCD8CF'
                  : `${theme.primary_color}28`,
            }}
          >
            {!canSubmit ? (
              <p className="text-sm leading-relaxed opacity-80">
                Thiệp cưới hiện đã đóng tiếp nhận xác nhận tham dự mới. Cảm ơn quý khách đã quan
                tâm.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                    Họ và tên khách mời
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={maxGuestNameLength}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={`Ví dụ: Anh Tuấn, Chị Lan (tối đa ${maxGuestNameLength} ký tự)...`}
                    className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-base sm:text-sm outline-none transition focus:border-black/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                    Số điện thoại (không bắt buộc)
                  </label>
                  <input
                    type="tel"
                    maxLength={20}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="Giúp gia đình phân biệt khi trùng tên"
                    className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-base sm:text-sm outline-none transition focus:border-black/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                    Khách mời tham dự tiệc bên nào
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(['groom', 'bride', 'both'] as EventSide[]).map((side) => {
                      const active = eventSide === side;
                      return (
                        <button
                          key={side}
                          type="button"
                          onClick={() => setEventSide(side)}
                          className="rounded-lg border px-2 py-2 text-xs font-medium transition"
                          style={{
                            borderColor: active ? theme.primary_color : 'rgba(0,0,0,0.14)',
                            backgroundColor: active ? theme.primary_color : 'transparent',
                            color: active ? '#FFFFFF' : theme.text_color,
                          }}
                        >
                          {side === 'groom' ? 'Nhà Trai' : side === 'bride' ? 'Nhà Gái' : 'Cả hai'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                    Xác nhận tham dự
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(['attending', 'maybe', 'not_attending'] as AttendanceStatus[]).map(
                      (status) => {
                        const active = attendanceStatus === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => handleAttendanceChange(status)}
                            className="rounded-lg border px-2 py-2 text-xs font-medium transition"
                            style={{
                              borderColor: active ? theme.primary_color : 'rgba(0,0,0,0.14)',
                              backgroundColor: active ? theme.primary_color : 'transparent',
                              color: active ? '#FFFFFF' : theme.text_color,
                            }}
                          >
                            {ATTENDANCE_LABELS[status]}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>

                {attendanceStatus !== 'not_attending' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                      Số người tham dự cùng
                    </label>
                    <select
                      value={numberOfGuests}
                      onChange={(e) => setNumberOfGuests(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-base sm:text-sm outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} người
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                      Lời chúc gửi cô dâu chú rể (có thể để trống)
                    </label>
                    <span className="text-[11px] opacity-60">
                      {message.length}/{maxMessageLength}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={maxMessageLength}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Viết lời chúc tốt đẹp hoặc bỏ trống nếu bạn chỉ xác nhận tham dự..."
                    className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-base sm:text-sm outline-none transition focus:border-black/40"
                  />
                </div>

                {feedback && (
                  <p
                    className={`rounded-lg px-3.5 py-2.5 text-xs font-medium ${
                      feedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-full py-3 text-sm font-medium text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
                  style={{ backgroundColor: theme.primary_color }}
                >
                  {isSubmitting ? 'Đang gửi phản hồi...' : 'Gửi xác nhận & lời chúc'}
                </button>
              </form>
            )}
          </div>
          </ScrollReveal>

          <div className={`${singleColumn ? 'col-span-1' : 'md:col-span-6'} space-y-4`}>
            <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <div className="flex items-center gap-2.5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] opacity-80">
                  Lời chúc từ khách mời
                </h3>
                {connectionMode !== 'idle' && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: theme.secondary_color,
                      color: theme.primary_color,
                    }}
                  >
                    Cập nhật trực tiếp
                  </span>
                )}
              </div>
              <span className="text-xs opacity-65">
                {pagination.total} lời chúc
              </span>
            </div>
            </ScrollReveal>

            {wishes.length === 0 ? (
              <p className="py-6 text-sm opacity-70">
                Hãy là người đầu tiên gửi lời chúc tốt đẹp tới cặp đôi.
              </p>
            ) : (
              <div className="space-y-4">
                <div
                  className={
                    revealOnScroll
                      ? 'space-y-3.5'
                      : 'max-h-[480px] space-y-3.5 overflow-y-auto pr-1'
                  }
                >
                  {wishes.map((wish, idx) => (
                    <ScrollReveal
                      key={wish.id}
                      disabled={!revealOnScroll}
                      ready={revealReady}
                      delayMs={(idx % 3) * 70}
                      variant="slide-up"
                    >
                      <article
                        className={`p-4 sm:p-5 ${
                          isTraditional
                            ? 'border border-[#D4AF37]/50 bg-[#FFFDF8]'
                            : isMinimalist
                              ? 'border border-[#DCD8CF] bg-white'
                              : 'rounded-xl border bg-white shadow-sm'
                        }`}
                        style={{
                          borderColor: isTraditional
                            ? '#D4AF37'
                            : isMinimalist
                              ? '#DCD8CF'
                              : `${theme.primary_color}20`,
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-semibold">{wish.guest_name}</h4>
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                            style={{
                              backgroundColor: theme.secondary_color,
                              color: theme.primary_color,
                            }}
                          >
                            {SIDE_LABELS[wish.event_side]}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed opacity-85">{wish.message}</p>
                      </article>
                    </ScrollReveal>
                  ))}
                </div>

                {pagination.has_more && (
                  <div className="text-center">
                    <button
                      type="button"
                      disabled={isLoadingMore}
                      onClick={loadMoreWishes}
                      className="rounded-full border px-5 py-2 text-xs font-medium transition hover:opacity-85 disabled:opacity-50"
                      style={{
                        borderColor: theme.primary_color,
                        color: theme.primary_color,
                      }}
                    >
                      {isLoadingMore ? 'Đang tải thêm...' : 'Xem thêm lời chúc'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
