'use client';

import { useId } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { SilentHoneypotField } from '@/components/shared/SilentHoneypotField';
import { useWeddingCustomization } from './WeddingCustomizationContext';
import { WeddingVideoShowcase } from './WeddingVideoShowcase';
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
  styleCategory?: TemplateStyleCategory;
  sectionTitle?: string;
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
 * Khối giao diện Xác nhận tham dự (RSVP) và Sổ lưu bút phân trang đọc biến CSS dùng chung (--t-*).
 */
export function RsvpWishSection({
  weddingId,
  initialWishes,
  initialPagination,
  defaultGuestName,
  defaultEventSide = 'both',
  canSubmit,
  theme,
  sectionTitle = 'Xác Nhận Tham Dự & Sổ Lưu Bút',
  revealOnScroll = false,
  revealReady = true,
  singleColumn = true,
}: RsvpWishSectionProps) {
  const { copy, sections } = useWeddingCustomization();
  const formIdPrefix = useId();
  const guestNameId = `${formIdPrefix}-guest-name`;
  const guestPhoneId = `${formIdPrefix}-guest-phone`;
  const sideGroupId = `${formIdPrefix}-event-side`;
  const attendanceGroupId = `${formIdPrefix}-attendance`;
  const guestsCountId = `${formIdPrefix}-guests-count`;
  const messageId = `${formIdPrefix}-message`;
  const feedbackId = `${formIdPrefix}-feedback`;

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
    honeypotValue,
    setHoneypotValue,
    prepareShield,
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

  const surfaceStyle = {
    backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
    borderColor: 'var(--t-border-color)',
    borderStyle: 'solid' as const,
    borderWidth: 'var(--t-border-width, 1px)',
    borderRadius: 'var(--t-radius-card, 16px)',
    boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
  };

  const inputStyle = {
    backgroundColor: `var(--t-bg-primary, ${theme.background_color})`,
    borderColor: 'var(--t-border-muted)',
    color: `var(--t-text-primary, ${theme.text_color})`,
  };

  if (!sections.rsvp) {
    return null;
  }

  return (
    <>
      <WeddingVideoShowcase
        theme={theme}
        revealOnScroll={revealOnScroll}
        revealReady={revealReady}
      />
      <section className="px-4 py-14">
      <div className="mx-auto max-w-2xl">
        <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs uppercase tracking-[0.26em]"
              style={{ color: `var(--t-accent, ${theme.primary_color})` }}
            >
              {copy.rsvpSubtitle('Phản hồi & Chúc phúc')}
            </p>
            <h2
              className="mt-2 text-2xl font-semibold sm:text-3xl"
              style={{ fontFamily: 'var(--t-font-heading)' }}
            >
              {copy.title('rsvp', sectionTitle)}
            </h2>
          </div>
        </ScrollReveal>

        <div className="mt-10 flex flex-col gap-10">
          <ScrollReveal
            disabled={!revealOnScroll}
            ready={revealReady}
            variant="slide-up"
            className="w-full"
          >
            <div className="p-6 sm:p-8" style={surfaceStyle}>
              {!canSubmit ? (
                <p className="text-sm leading-relaxed opacity-80">
                  Thiệp cưới hiện đã đóng tiếp nhận xác nhận tham dự mới. Cảm ơn quý khách đã quan
                  tâm.
                </p>
              ) : (
                <form onSubmit={handleSubmit} onFocusCapture={prepareShield} className="space-y-4">
                  <SilentHoneypotField value={honeypotValue} onChange={setHoneypotValue} />
                  <div>
                    <label
                      htmlFor={guestNameId}
                      className="block text-xs font-semibold uppercase tracking-wider opacity-80"
                    >
                      Họ và tên khách mời
                    </label>
                    <input
                      id={guestNameId}
                      type="text"
                      required
                      maxLength={maxGuestNameLength}
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      aria-describedby={feedback?.type === 'error' ? feedbackId : undefined}
                      placeholder={`Ví dụ: Anh Tuấn, Chị Lan (tối đa ${maxGuestNameLength} ký tự)...`}
                      className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-base transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] sm:text-sm"
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={guestPhoneId}
                      className="block text-xs font-semibold uppercase tracking-wider opacity-80"
                    >
                      Số điện thoại (không bắt buộc)
                    </label>
                    <input
                      id={guestPhoneId}
                      type="tel"
                      maxLength={20}
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="Giúp gia đình phân biệt khi trùng tên"
                      className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-base transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] sm:text-sm"
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <p
                      id={sideGroupId}
                      className="block text-xs font-semibold uppercase tracking-wider opacity-80"
                    >
                      Khách mời tham dự tiệc bên nào
                    </p>
                    <div role="group" aria-labelledby={sideGroupId} className="mt-2 grid grid-cols-3 gap-2">
                      {(['groom', 'bride', 'both'] as EventSide[]).map((side) => {
                        const active = eventSide === side;
                        return (
                          <button
                            key={side}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setEventSide(side)}
                            className="flex min-h-[40px] items-center justify-center rounded-lg border px-1.5 py-2 text-center text-[11px] font-medium leading-tight transition sm:text-xs"
                            style={{
                              borderColor: active
                                ? `var(--t-accent, ${theme.primary_color})`
                                : 'var(--t-border-muted)',
                              backgroundColor: active
                                ? `var(--t-accent, ${theme.primary_color})`
                                : 'transparent',
                              color: active
                                ? 'var(--t-accent-text, #FFFFFF)'
                                : `var(--t-text-primary, ${theme.text_color})`,
                            }}
                          >
                            {side === 'groom' ? 'Nhà Trai' : side === 'bride' ? 'Nhà Gái' : 'Cả hai'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p
                      id={attendanceGroupId}
                      className="block text-xs font-semibold uppercase tracking-wider opacity-80"
                    >
                      Xác nhận tham dự
                    </p>
                    <div
                      role="group"
                      aria-labelledby={attendanceGroupId}
                      className="mt-2 grid grid-cols-3 gap-2"
                    >
                      {(['attending', 'maybe', 'not_attending'] as AttendanceStatus[]).map(
                        (status) => {
                          const active = attendanceStatus === status;
                          return (
                            <button
                              key={status}
                              type="button"
                              aria-pressed={active}
                              onClick={() => handleAttendanceChange(status)}
                              className="flex min-h-[40px] items-center justify-center rounded-lg border px-1.5 py-2 text-center text-[11px] font-medium leading-tight transition sm:text-xs"
                              style={{
                                borderColor: active
                                  ? `var(--t-accent, ${theme.primary_color})`
                                  : 'var(--t-border-muted)',
                                backgroundColor: active
                                  ? `var(--t-accent, ${theme.primary_color})`
                                  : 'transparent',
                                color: active
                                  ? 'var(--t-accent-text, #FFFFFF)'
                                  : `var(--t-text-primary, ${theme.text_color})`,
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
                      <label
                        htmlFor={guestsCountId}
                        className="block text-xs font-semibold uppercase tracking-wider opacity-80"
                      >
                        Số người tham dự cùng
                      </label>
                      <select
                        id={guestsCountId}
                        value={numberOfGuests}
                        onChange={(e) => setNumberOfGuests(Number(e.target.value))}
                        className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] sm:text-sm"
                        style={inputStyle}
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
                      <label
                        htmlFor={messageId}
                        className="block text-xs font-semibold uppercase tracking-wider opacity-80"
                      >
                        Lời chúc gửi cô dâu chú rể (có thể để trống)
                      </label>
                      <span className="text-xs opacity-65">
                        {message.length}/{maxMessageLength}
                      </span>
                    </div>
                    <textarea
                      id={messageId}
                      rows={3}
                      maxLength={maxMessageLength}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      aria-describedby={feedback?.type === 'error' ? feedbackId : undefined}
                      placeholder="Viết lời chúc tốt đẹp hoặc bỏ trống nếu bạn chỉ xác nhận tham dự..."
                      className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-base transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--t-ring-accent)] sm:text-sm"
                      style={inputStyle}
                    />
                  </div>

                  {feedback && (
                    <p
                      id={feedbackId}
                      role={feedback.type === 'error' ? 'alert' : 'status'}
                      aria-live={feedback.type === 'error' ? 'assertive' : 'polite'}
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
                    className="w-full py-3 text-sm font-medium shadow-md transition hover:opacity-95 disabled:opacity-60"
                    style={{
                      backgroundColor: `var(--t-accent, ${theme.primary_color})`,
                      color: 'var(--t-accent-text, #FFFFFF)',
                      borderRadius: 'var(--t-radius-button, 9999px)',
                    }}
                  >
                    {isSubmitting ? 'Đang gửi phản hồi...' : 'Gửi xác nhận & lời chúc'}
                  </button>
                </form>
              )}
            </div>
          </ScrollReveal>

          <div className="w-full space-y-4">
            <ScrollReveal disabled={!revealOnScroll} ready={revealReady} variant="text-reveal">
              <div
                className="flex items-center justify-between border-b pb-3"
                style={{ borderColor: 'var(--t-border-muted)' }}
              >
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.18em] opacity-80">
                    Lời chúc từ khách mời
                  </h3>
                  {connectionMode !== 'idle' && (
                    <span
                      className="rounded-full px-2 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor: `var(--t-accent-soft, ${theme.secondary_color})`,
                        color: `var(--t-accent, ${theme.primary_color})`,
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
                        className="p-4 sm:p-5"
                        style={{
                          backgroundColor: 'var(--t-bg-surface, #FFFFFF)',
                          borderColor: 'var(--t-border-color)',
                          borderStyle: 'solid',
                          borderWidth: '1px',
                          borderRadius: 'calc(var(--t-radius-card, 16px) * 0.75)',
                          boxShadow: 'var(--t-card-shadow, 0 1px 3px rgba(0,0,0,0.06))',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-semibold">{wish.guest_name}</h4>
                          <span
                            className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                            style={{
                              backgroundColor: `var(--t-accent-soft, ${theme.secondary_color})`,
                              color: `var(--t-accent, ${theme.primary_color})`,
                            }}
                          >
                            {SIDE_LABELS[wish.event_side]}
                          </span>
                        </div>
                        <p
                          className="mt-2 text-sm leading-relaxed"
                          style={{ color: `var(--t-text-muted, ${theme.text_color})`, opacity: 0.85 }}
                        >
                          {wish.message}
                        </p>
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
                      className="border px-5 py-2 text-xs font-medium transition hover:opacity-85 disabled:opacity-50"
                      style={{
                        borderColor: `var(--t-accent, ${theme.primary_color})`,
                        color: `var(--t-accent, ${theme.primary_color})`,
                        borderRadius: 'var(--t-radius-button, 9999px)',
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
    </>
  );
}
