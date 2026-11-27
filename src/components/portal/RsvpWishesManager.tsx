'use client';

import { useEffect, useState } from 'react';
import { Badge, Button, Card, Notice } from '@/components/ui';
import type { EventSide } from '@/types/common.types';
import type { AttendanceStatus, RsvpAnalyticsSummary, WishRecord } from '@/types/wish.types';

type SideFilter = 'all' | EventSide;
type StatusFilter = 'all' | AttendanceStatus | 'wishes_only';

interface RsvpWishesManagerProps {
  slug: string;
  wishes: WishRecord[];
  analytics: RsvpAnalyticsSummary | null;
  onToggleWishApproval: (wish: WishRecord) => Promise<void>;
}

const SIDE_LABELS: Record<EventSide, string> = {
  groom: 'Nhà Trai',
  bride: 'Nhà Gái',
  both: 'Cả hai bên',
};

const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  attending: 'Tham dự',
  not_attending: 'Không tham dự',
  maybe: 'Chưa chắc chắn',
};

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Bảng Quản lý Lời chúc & Xác nhận tham dự dành riêng cho Cô dâu & Chú rể (Cổng cặp đôi):
 * - 3 chỉ số tổng quan nổi bật: Tổng lời chúc, Tổng người dự Nhà Trai, Tổng người dự Nhà Gái.
 * - Hai bộ lọc tách biệt theo Bên gia đình và theo Trạng thái tham dự / Chỉ gửi lời chúc.
 * - Nút gạt Ẩn/Hiện lời chúc an toàn (đã xác thực PIN) và nút Xuất danh sách (.csv).
 */
export function RsvpWishesManager({
  slug,
  wishes,
  analytics,
  onToggleWishApproval,
}: RsvpWishesManagerProps) {
  const [sideFilter, setSideFilter] = useState<SideFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [togglingWishId, setTogglingWishId] = useState<string | null>(null);
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const ua = navigator.userAgent || '';
      setIsInAppBrowser(/(Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram)/i.test(ua));
    }
  }, []);

  const totalWishesWithText = wishes.filter((w) => Boolean(w.message?.trim())).length;

  const groomGuestsCount =
    analytics?.by_side.groom.confirmed_guests_count ??
    wishes
      .filter((w) => w.event_side === 'groom' && w.attendance_status === 'attending')
      .reduce((sum, w) => sum + w.number_of_guests, 0);

  const brideGuestsCount =
    analytics?.by_side.bride.confirmed_guests_count ??
    wishes
      .filter((w) => w.event_side === 'bride' && w.attendance_status === 'attending')
      .reduce((sum, w) => sum + w.number_of_guests, 0);

  const bothSideGuestsCount =
    analytics?.by_side.both.confirmed_guests_count ??
    wishes
      .filter((w) => w.event_side === 'both' && w.attendance_status === 'attending')
      .reduce((sum, w) => sum + w.number_of_guests, 0);

  const filteredWishes = wishes.filter((wish) => {
    if (sideFilter !== 'all' && wish.event_side !== sideFilter) {
      return false;
    }

    if (statusFilter === 'wishes_only') {
      return Boolean(wish.message?.trim());
    }

    if (statusFilter !== 'all' && wish.attendance_status !== statusFilter) {
      return false;
    }

    return true;
  });

  async function handleToggle(wish: WishRecord) {
    setTogglingWishId(wish.id);
    try {
      await onToggleWishApproval(wish);
    } finally {
      setTogglingWishId(null);
    }
  }

  function handleExportExcelCsv() {
    const headers = [
      'STT',
      'Tên khách mời',
      'Số điện thoại',
      'Bên gia đình',
      'Trạng thái tham dự',
      'Số người đi cùng',
      'Lời chúc',
      'Hiển thị công khai',
      'Thời gian gửi',
    ];

    const rows = filteredWishes.map((wish, index) => [
      index + 1,
      wish.guest_name,
      wish.guest_phone ? `'${wish.guest_phone}` : '',
      SIDE_LABELS[wish.event_side],
      ATTENDANCE_LABELS[wish.attendance_status],
      wish.number_of_guests,
      wish.message?.trim() || '',
      wish.message?.trim() ? (wish.is_approved ? 'Đang hiện' : 'Đã ẩn') : 'Không viết lời chúc',
      new Date(wish.created_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
        .join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `danh-sach-khach-moi-${slug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);
  }

  const sideFilterTabs: Array<{ key: SideFilter; label: string }> = [
    { key: 'all', label: 'Tất cả hai bên' },
    { key: 'groom', label: 'Nhà Trai' },
    { key: 'bride', label: 'Nhà Gái' },
    { key: 'both', label: 'Cả hai bên' },
  ];

  const statusFilterTabs: Array<{ key: StatusFilter; label: string }> = [
    { key: 'all', label: 'Tất cả trạng thái' },
    { key: 'attending', label: 'Tham dự' },
    { key: 'not_attending', label: 'Không tham dự' },
    { key: 'maybe', label: 'Chưa chắc chắn' },
    { key: 'wishes_only', label: 'Chỉ gửi lời chúc' },
  ];

  return (
    <Card variant="surface" className="space-y-6 rounded-3xl p-5 sm:p-8">
      {/* 1. Thống kê tổng quan 3 con số to rõ ở đầu trang */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card variant="soft" className="border border-site-line p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-site-muted">
            Tổng số lời chúc
          </p>
          <p className="font-serifEditorial mt-2 text-4xl font-bold text-site-accent-text tabular-nums">
            {totalWishesWithText.toLocaleString('vi-VN')}
          </p>
          <p className="mt-1 text-xs text-site-muted">
            Trên tổng {wishes.length} lượt phản hồi của khách mời
          </p>
        </Card>

        <Card variant="soft" className="border border-site-line p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-site-muted">
            Tổng người dự Nhà Trai
          </p>
          <p className="font-serifEditorial mt-2 text-4xl font-bold text-site-ink tabular-nums">
            {groomGuestsCount.toLocaleString('vi-VN')}
          </p>
          <p className="mt-1 text-xs text-site-muted">
            {bothSideGuestsCount > 0
              ? `Chưa tính ${bothSideGuestsCount} khách dự chung hai họ`
              : 'Tính theo số người đi cùng khách đã xác nhận'}
          </p>
        </Card>

        <Card variant="soft" className="border border-site-line p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-site-muted">
            Tổng người dự Nhà Gái
          </p>
          <p className="font-serifEditorial mt-2 text-4xl font-bold text-site-ink tabular-nums">
            {brideGuestsCount.toLocaleString('vi-VN')}
          </p>
          <p className="mt-1 text-xs text-site-muted">
            {bothSideGuestsCount > 0
              ? `Chưa tính ${bothSideGuestsCount} khách dự chung hai họ`
              : 'Tính theo số người đi cùng khách đã xác nhận'}
          </p>
        </Card>
      </div>

      {/* 2. Bộ lọc tách biệt & Nút xuất tệp danh sách */}
      <Card variant="soft" className="space-y-4 border border-site-line p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-site-ink">
            Lọc danh sách khách mời &amp; xuất danh sách in bàn tiệc
          </p>

          <Button
            variant="primary"
            size="md"
            onClick={handleExportExcelCsv}
            disabled={filteredWishes.length === 0}
          >
            Xuất danh sách (.csv)
          </Button>
        </div>

        {isInAppBrowser && (
          <Notice variant="warning">
            Bạn đang mở trang bằng trình duyệt tích hợp trong Zalo hoặc Messenger. Nếu bấm tải danh sách chưa tự lưu về máy, hãy mở trang bằng trình duyệt Chrome hoặc Safari.
          </Notice>
        )}

        {/* Lọc theo Bên */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-site-muted">Theo bên:</span>
          {sideFilterTabs.map((tab) => {
            const active = sideFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSideFilter(tab.key)}
                aria-pressed={active}
                className={`min-h-[44px] rounded-full px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg ${
                  active
                    ? 'bg-site-accent text-site-on-accent'
                    : 'border border-site-line-strong bg-site-surface text-site-ink hover:bg-site-surface-soft'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Lọc theo Trạng thái */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-site-muted">Theo trạng thái:</span>
          {statusFilterTabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                aria-pressed={active}
                className={`min-h-[44px] rounded-full px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg ${
                  active
                    ? 'bg-site-ink text-site-surface'
                    : 'border border-site-line-strong bg-site-surface text-site-ink hover:bg-site-surface-soft'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* 3. Bảng chi tiết khách mời kèm nút gạt Ẩn/Hiện lời chúc */}
      <div className="flex items-center justify-between text-xs text-site-muted">
        <span>
          Đang hiển thị <strong className="text-site-ink">{filteredWishes.length}</strong> /{' '}
          {wishes.length} lượt phản hồi
        </span>
      </div>

      {filteredWishes.length === 0 ? (
        <Notice variant="info" className="text-center">
          Không có lượt phản hồi nào khớp với bộ lọc hiện tại.
        </Notice>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filteredWishes.map((wish) => {
              const hasText = Boolean(wish.message?.trim());
              const isBusy = togglingWishId === wish.id;
              return (
                <Card key={`card-${wish.id}`} variant="soft" className="space-y-2.5 border border-site-line p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-site-ink">{wish.guest_name}</p>
                      {wish.guest_phone && (
                        <p className="text-xs text-site-muted">{wish.guest_phone}</p>
                      )}
                    </div>
                    <Badge variant="neutral">{SIDE_LABELS[wish.event_side]}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-site-muted">
                    <span>{ATTENDANCE_LABELS[wish.attendance_status]}</span>
                    <span>• {wish.number_of_guests} người</span>
                  </div>
                  {hasText && <p className="text-sm leading-relaxed text-site-ink">{wish.message?.trim()}</p>}
                  {hasText && (
                    <Button
                      variant={wish.is_approved ? 'secondary' : 'danger-outline'}
                      size="sm"
                      fullWidth
                      disabled={isBusy}
                      aria-pressed={wish.is_approved}
                      onClick={() => handleToggle(wish)}
                    >
                      {wish.is_approved ? 'Đang hiện (Bấm để ẩn)' : 'Đã ẩn (Bấm để hiện)'}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-site-line md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-site-line bg-site-surface-soft">
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Khách mời</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Bên tiệc</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Trạng thái</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Số người</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Lời chúc</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Ẩn / Hiện lời chúc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-site-line bg-site-surface">
                {filteredWishes.map((wish) => {
                  const hasText = Boolean(wish.message?.trim());
                  const isBusy = togglingWishId === wish.id;

                  return (
                    <tr key={wish.id} className={!wish.is_approved && hasText ? 'bg-site-surface-soft/60' : ''}>
                      <td className="px-3.5 py-3">
                        <p className="font-semibold text-site-ink">{wish.guest_name}</p>
                        {wish.guest_phone && (
                          <p className="mt-0.5 text-xs text-site-muted">{wish.guest_phone}</p>
                        )}
                      </td>
                      <td className="px-3.5 py-3 text-site-ink">{SIDE_LABELS[wish.event_side]}</td>
                      <td className="px-3.5 py-3 text-site-ink">{ATTENDANCE_LABELS[wish.attendance_status]}</td>
                      <td className="px-3.5 py-3 font-medium tabular-nums text-site-ink">{wish.number_of_guests}</td>
                      <td className="max-w-xs px-3.5 py-3 leading-relaxed text-site-muted">
                        {wish.message?.trim() || (
                          <span className="italic">Không viết lời chúc</span>
                        )}
                      </td>
                      <td className="px-3.5 py-3">
                        {hasText ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggle(wish)}
                            aria-pressed={wish.is_approved}
                            className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-surface disabled:opacity-50 ${
                              wish.is_approved
                                ? 'border-success/30 bg-success-soft text-success hover:opacity-90'
                                : 'border-danger/30 bg-danger-soft text-danger hover:opacity-90'
                            }`}
                          >
                            {wish.is_approved ? 'Đang hiện (Bấm để ẩn)' : 'Đã ẩn (Bấm để hiện)'}
                          </button>
                        ) : (
                          <span className="text-xs text-site-muted">Không áp dụng</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}
