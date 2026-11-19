'use client';

import { useEffect, useState } from 'react';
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
 * Bảng Quản lý Lời chúc & Điểm danh RSVP dành riêng cho Cô dâu & Chú rể (Client Portal):
 * - 3 chỉ số tổng quan nổi bật: Tổng lời chúc, Tổng người dự Nhà Trai, Tổng người dự Nhà Gái.
 * - Hai bộ lọc tách biệt theo Bên gia đình và theo Trạng thái tham dự / Chỉ gửi lời chúc.
 * - Nút gạt Ẩn/Hiện lời chúc an toàn (đã xác thực PIN) và nút Xuất danh sách ra Excel (.csv).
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
    <div className="space-y-6 rounded-3xl border border-black/10 bg-white p-6 shadow-xs sm:p-8">
      {/* 1. Thống kê tổng quan 3 con số to rõ ở đầu trang */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-black/10 bg-[#FAF8F5] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2D2426]/70">
            Tổng số lời chúc
          </p>
          <p
            className="mt-2 text-4xl font-bold text-[#8C3B4A]"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            {totalWishesWithText}
          </p>
          <p className="mt-1 text-xs text-[#2D2426]/65">
            Trên tổng {wishes.length} lượt phản hồi của khách mời
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-[#FAF8F5] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2D2426]/70">
            Tổng người tham dự Nhà Trai
          </p>
          <p
            className="mt-2 text-4xl font-bold text-[#2D2426]"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            {groomGuestsCount}
          </p>
          <p className="mt-1 text-xs text-[#2D2426]/65">
            {bothSideGuestsCount > 0
              ? `Chưa tính ${bothSideGuestsCount} khách dự chung hai họ`
              : 'Tính theo số người đi cùng khách đã xác nhận'}
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-[#FAF8F5] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2D2426]/70">
            Tổng người tham dự Nhà Gái
          </p>
          <p
            className="mt-2 text-4xl font-bold text-[#2D2426]"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            {brideGuestsCount}
          </p>
          <p className="mt-1 text-xs text-[#2D2426]/65">
            {bothSideGuestsCount > 0
              ? `Chưa tính ${bothSideGuestsCount} khách dự chung hai họ`
              : 'Tính theo số người đi cùng khách đã xác nhận'}
          </p>
        </div>
      </div>

      {/* 2. Bộ lọc tách biệt & Nút xuất Excel */}
      <div className="space-y-4 rounded-2xl border border-black/10 bg-[#FAF8F5] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2D2426]">
            Lọc danh sách khách mời &amp; xuất file in bàn tiệc
          </p>

          <button
            type="button"
            onClick={handleExportExcelCsv}
            disabled={filteredWishes.length === 0}
            className="rounded-full bg-[#8C3B4A] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:opacity-90 disabled:opacity-45"
          >
            Xuất file Excel (.csv)
          </button>
        </div>

        {isInAppBrowser && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
            Bạn đang mở trang bằng trình duyệt tích hợp trong Zalo hoặc Messenger. Nếu bấm tải file
            danh sách Excel chưa tự lưu về máy, vui lòng bấm biểu tượng dấu ba chấm ở góc màn hình
            và chọn <strong>Mở bằng trình duyệt Chrome / Safari</strong>.
          </p>
        )}

        {/* Lọc theo Bên */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-[#2D2426]/70">Theo bên:</span>
          {sideFilterTabs.map((tab) => {
            const active = sideFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSideFilter(tab.key)}
                aria-pressed={active}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#8C3B4A] text-white'
                    : 'border border-black/15 bg-white text-[#2D2426] hover:border-[#8C3B4A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Lọc theo Trạng thái */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-[#2D2426]/70">Theo trạng thái:</span>
          {statusFilterTabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                aria-pressed={active}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#2D2426] text-white'
                    : 'border border-black/15 bg-white text-[#2D2426] hover:border-[#2D2426]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Bảng chi tiết khách mời kèm nút gạt Ẩn/Hiện lời chúc */}
      <div className="flex items-center justify-between text-xs text-[#2D2426]/70">
        <span>
          Đang hiển thị <strong className="text-[#2D2426]">{filteredWishes.length}</strong> /{' '}
          {wishes.length} lượt phản hồi
        </span>
      </div>

      {filteredWishes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 py-10 text-center text-xs text-[#2D2426]/65">
          Không có lượt phản hồi nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-black/10">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-black/10 bg-[#FAF8F5]">
                <th className="px-3.5 py-3 font-semibold">Khách mời</th>
                <th className="px-3.5 py-3 font-semibold">Bên tiệc</th>
                <th className="px-3.5 py-3 font-semibold">Trạng thái</th>
                <th className="px-3.5 py-3 font-semibold">Số người</th>
                <th className="px-3.5 py-3 font-semibold">Lời chúc</th>
                <th className="px-3.5 py-3 font-semibold">Ẩn / Hiện lời chúc</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 bg-white">
              {filteredWishes.map((wish) => {
                const hasText = Boolean(wish.message?.trim());
                const isBusy = togglingWishId === wish.id;

                return (
                  <tr key={wish.id} className={!wish.is_approved && hasText ? 'bg-neutral-50/75' : ''}>
                    <td className="px-3.5 py-3">
                      <p className="font-semibold text-[#2D2426]">{wish.guest_name}</p>
                      {wish.guest_phone && (
                        <p className="mt-0.5 text-[11px] text-[#2D2426]/70">{wish.guest_phone}</p>
                      )}
                    </td>
                    <td className="px-3.5 py-3">{SIDE_LABELS[wish.event_side]}</td>
                    <td className="px-3.5 py-3">{ATTENDANCE_LABELS[wish.attendance_status]}</td>
                    <td className="px-3.5 py-3 font-medium">{wish.number_of_guests}</td>
                    <td className="max-w-xs px-3.5 py-3 leading-relaxed text-[#2D2426]/85">
                      {wish.message?.trim() || (
                        <span className="italic text-[#2D2426]/50">Không viết lời chúc</span>
                      )}
                    </td>
                    <td className="px-3.5 py-3">
                      {hasText ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggle(wish)}
                          aria-pressed={wish.is_approved}
                          className={`rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition disabled:opacity-50 ${
                            wish.is_approved
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          }`}
                        >
                          {wish.is_approved ? 'Đang hiện (Bấm để ẩn)' : 'Đã ẩn (Bấm để hiện)'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#2D2426]/45">Không áp dụng</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
