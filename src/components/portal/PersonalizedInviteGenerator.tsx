'use client';

import { useEffect, useState } from 'react';
import { copyTextToClipboard } from '@/utils/clipboard';

type InviteSideOption = 'trai' | 'gai';

interface PersonalizedInviteGeneratorProps {
  slug: string;
}

interface StoredBuilderState {
  side: InviteSideOption;
  rawNamesText: string;
  copiedKeys: string[];
}

const DEFAULT_SAMPLE_NAMES = 'Anh Tuấn\nChị Lan Anh\nGia đình Bác Hùng';

function getStorageKey(slug: string): string {
  return `wedding_invite_builder_${slug.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

function parseGuestNamesList(rawText: string): string[] {
  return rawText
    .split(/\r?\n/)
    .map((line) => {
      const firstColumn = line.split('\t')[0] ?? '';
      return firstColumn
        .replace(/[\u00A0\u200B\uFEFF]/g, ' ')
        .replace(/^"+|"+$/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    })
    .filter((name) => name.length > 0);
}

/**
 * Trình tạo link mời cá nhân hóa trong Cổng chủ thiệp:
 * - Chọn nhánh Khách Nhà Trai (&side=trai) hoặc Khách Nhà Gái (&side=gai).
 * - Dán danh sách tên từ Excel và tự động lưu tạm vào localStorage tránh mất dữ liệu khi tải lại trang.
 * - Hai chế độ sao chép ("Copy Link" và "Copy kèm lời mời") kèm đánh dấu "Đã copy" trực quan trên từng dòng.
 */
export function PersonalizedInviteGenerator({ slug }: PersonalizedInviteGeneratorProps) {
  const [selectedSide, setSelectedSide] = useState<InviteSideOption>('trai');
  const [rawNamesText, setRawNamesText] = useState<string>(DEFAULT_SAMPLE_NAMES);
  const [copiedKeys, setCopiedKeys] = useState<string[]>([]);
  const [origin, setOrigin] = useState<string>('');
  const [hasHydrated, setHasHydrated] = useState(false);
  const [recentActionNotice, setRecentActionNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    setOrigin(window.location.origin);

    try {
      const saved = window.localStorage.getItem(getStorageKey(slug));
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StoredBuilderState>;
        if (parsed.side === 'trai' || parsed.side === 'gai') {
          setSelectedSide(parsed.side);
        }
        if (typeof parsed.rawNamesText === 'string') {
          setRawNamesText(parsed.rawNamesText);
        }
        if (Array.isArray(parsed.copiedKeys)) {
          setCopiedKeys(parsed.copiedKeys.filter((item): item is string => typeof item === 'string'));
        }
      }
    } catch {
      // Bỏ qua nếu trình duyệt hạn chế đọc bộ nhớ tạm
    } finally {
      setHasHydrated(true);
    }
  }, [slug]);

  useEffect(() => {
    if (!hasHydrated || typeof window === 'undefined') {
      return;
    }

    const payload: StoredBuilderState = {
      side: selectedSide,
      rawNamesText,
      copiedKeys,
    };

    try {
      window.localStorage.setItem(getStorageKey(slug), JSON.stringify(payload));
    } catch {
      // Bỏ qua nếu bộ nhớ tạm trình duyệt bị đầy hoặc bị chặn
    }
  }, [hasHydrated, slug, selectedSide, rawNamesText, copiedKeys]);

  const guestNames = parseGuestNamesList(rawNamesText);

  function buildPersonalizedLink(guestName: string): string {
    const query = new URLSearchParams();
    query.set('name', guestName);
    query.set('side', selectedSide);
    const relativePath = `/thiep/${slug}?${query.toString()}`;
    return origin ? `${origin}${relativePath}` : relativePath;
  }

  function getRowKey(index: number, guestName: string): string {
    return `${selectedSide}_row_${index + 1}_${guestName}`;
  }

  async function handleCopyRow(
    mode: 'link-only' | 'with-greeting',
    index: number,
    guestName: string,
  ) {
    const link = buildPersonalizedLink(guestName);
    const textToCopy =
      mode === 'with-greeting'
        ? `Trân trọng mời ${guestName} xem thiệp cưới của vợ chồng mình tại: ${link}`
        : link;

    const ok = await copyTextToClipboard(textToCopy);
    if (!ok) {
      setRecentActionNotice('Trình duyệt chưa cấp quyền sao chép tự động. Vui lòng thử lại.');
      return;
    }

    const rowKey = getRowKey(index, guestName);
    setCopiedKeys((prev) => (prev.includes(rowKey) ? prev : [...prev, rowKey]));
    setRecentActionNotice(
      mode === 'with-greeting'
        ? `Đã sao chép lời mời kèm đường dẫn cho ${guestName}.`
        : `Đã sao chép đường dẫn riêng cho ${guestName}.`,
    );
  }

  function handleToggleRowMarked(index: number, guestName: string) {
    const rowKey = getRowKey(index, guestName);
    setCopiedKeys((prev) =>
      prev.includes(rowKey) ? prev.filter((item) => item !== rowKey) : [...prev, rowKey],
    );
  }

  function handleNormalizeTextarea() {
    const cleanedNames = parseGuestNamesList(rawNamesText);
    setRawNamesText(cleanedNames.join('\n'));
    setRecentActionNotice(
      `Đã cắt khoảng trắng thừa và loại bỏ dòng trống (${cleanedNames.length} khách mời hợp lệ).`,
    );
  }

  function handleClearAllDraft() {
    setRawNamesText('');
    setCopiedKeys([]);
    setRecentActionNotice('Đã xóa danh sách tạm và đặt lại trạng thái gửi.');
  }

  const copiedCountInCurrentSide = guestNames.filter((name, idx) =>
    copiedKeys.includes(getRowKey(idx, name)),
  ).length;

  return (
    <div className="space-y-6 rounded-3xl border border-black/10 bg-white p-6 shadow-xs sm:p-8">
      <div className="border-b border-black/10 pb-4">
        <h2
          className="text-xl font-semibold sm:text-2xl"
          style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
        >
          Trình Tạo Link Mời Cá Nhân Hóa Theo Danh Sách
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#2D2426]/75">
          Dán trực tiếp danh sách tên khách mời từ Excel vào khung bên dưới. Hệ thống tự động lưu tạm vào trình duyệt để tránh mất danh sách nếu lỡ tay tải lại trang.
        </p>
      </div>

      {/* Bước 1: Chọn nhánh Khách Nhà Trai / Khách Nhà Gái */}
      <div className="rounded-2xl border border-black/10 bg-[#FAF8F5] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2D2426]">
          Bước 1: Chọn nhánh khách mời ưu tiên lịch trình &amp; mã chuyển khoản
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSelectedSide('trai')}
            aria-pressed={selectedSide === 'trai'}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
              selectedSide === 'trai'
                ? 'bg-[#8C3B4A] text-white shadow-xs'
                : 'border border-black/15 bg-white text-[#2D2426] hover:border-[#8C3B4A]'
            }`}
          >
            Khách Nhà Trai
          </button>
          <button
            type="button"
            onClick={() => setSelectedSide('gai')}
            aria-pressed={selectedSide === 'gai'}
            className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${
              selectedSide === 'gai'
                ? 'bg-[#8C3B4A] text-white shadow-xs'
                : 'border border-black/15 bg-white text-[#2D2426] hover:border-[#8C3B4A]'
            }`}
          >
            Khách Nhà Gái
          </button>
        </div>
        <p className="mt-2.5 text-xs text-[#2D2426]/70">
          Đường dẫn tạo ra sẽ tự động gắn ưu tiên{' '}
          <span className="font-semibold text-[#8C3B4A]">
            {selectedSide === 'trai' ? 'Khách Nhà Trai' : 'Khách Nhà Gái'}
          </span>{' '}
          để khi khách mở thiệp sẽ thấy ngay giờ tiệc và hộp mừng cưới của gia đình tương ứng.
        </p>
      </div>

      {/* Bước 2: Dán danh sách tên từ Excel */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="excel-guest-names" className="text-xs font-semibold text-[#2D2426]">
            Bước 2: Dán danh sách tên khách mời (mỗi dòng 1 khách hoặc 1 gia đình)
          </label>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleNormalizeTextarea}
              className="text-xs font-medium text-[#8C3B4A] underline hover:opacity-80"
            >
              Làm sạch dòng trống
            </button>
            <button
              type="button"
              onClick={handleClearAllDraft}
              className="text-xs font-medium text-red-700 underline hover:opacity-80"
            >
              Xóa danh sách tạm
            </button>
          </div>
        </div>
        <textarea
          id="excel-guest-names"
          rows={5}
          value={rawNamesText}
          onChange={(event) => setRawNamesText(event.target.value)}
          placeholder="Dán cột tên từ Excel vào đây, mỗi dòng một khách mời..."
          className="mt-2 w-full rounded-2xl border border-black/15 bg-white p-3.5 text-sm leading-relaxed outline-none focus:border-[#8C3B4A]"
        />
      </div>

      {recentActionNotice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          {recentActionNotice}
        </div>
      )}

      {/* Bước 3: Danh sách link đã tạo kèm hai nút Sao chép và đánh dấu Đã copy */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#2D2426]">
            Bước 3: Danh sách đường dẫn cá nhân hóa ({guestNames.length} khách)
          </h3>
          <span className="rounded-full bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#8C3B4A]">
            Đã đánh dấu gửi: {copiedCountInCurrentSide} / {guestNames.length}
          </span>
        </div>

        {guestNames.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-black/15 py-8 text-center text-xs text-[#2D2426]/65">
            Chưa có tên khách mời nào. Hãy nhập hoặc dán danh sách từ Excel vào khung phía trên.
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {guestNames.map((guestName, index) => {
              const rowKey = getRowKey(index, guestName);
              const isCopied = copiedKeys.includes(rowKey);
              const inviteUrl = buildPersonalizedLink(guestName);

              return (
                <div
                  key={`${index}-${guestName}`}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 transition sm:px-4 ${
                    isCopied
                      ? 'border-emerald-300 bg-emerald-50/90'
                      : 'border-black/10 bg-white'
                  }`}
                >
                  <div className="min-w-[210px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium opacity-60">#{index + 1}</span>
                      <span className="text-sm font-semibold text-[#2D2426]">{guestName}</span>
                      {isCopied && (
                        <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          Đã copy
                        </span>
                      )}
                    </div>
                    <p className="mt-1 break-all text-[11px] text-[#2D2426]/65">{inviteUrl}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyRow('link-only', index, guestName)}
                      className="rounded-full border border-black/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#2D2426] transition hover:border-[#8C3B4A] hover:text-[#8C3B4A]"
                    >
                      Copy Link
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyRow('with-greeting', index, guestName)}
                      className="rounded-full bg-[#8C3B4A] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                    >
                      Copy kèm lời mời
                    </button>
                    {isCopied && (
                      <button
                        type="button"
                        onClick={() => handleToggleRowMarked(index, guestName)}
                        className="rounded-full px-2.5 py-1.5 text-[11px] font-medium text-[#2D2426]/65 underline hover:text-[#2D2426]"
                      >
                        Bỏ đánh dấu
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
