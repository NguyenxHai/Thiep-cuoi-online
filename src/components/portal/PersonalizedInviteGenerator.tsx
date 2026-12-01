'use client';

import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Field,
  Label,
  Notice,
  Textarea,
} from '@/components/ui';
import { copyTextToClipboard } from '@/utils/clipboard';
import type { PricingPackageType } from '@/config/pricing-packages';

type InviteSideOption = 'trai' | 'gai';

interface PersonalizedInviteGeneratorProps {
  slug: string;
  packageType?: PricingPackageType;
  lockedBasicSide?: 'groom' | 'bride' | null;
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
 * Trình tạo liên kết mời cá nhân hóa trong Cổng chủ thiệp:
 * - Chọn nhánh Khách Nhà Trai (&side=trai) hoặc Khách Nhà Gái (&side=gai).
 * - Dán danh sách tên từ Excel và tự động lưu tạm vào bộ nhớ trình duyệt tránh mất danh sách khi tải lại trang.
 * - Hai chế độ sao chép ("Sao chép liên kết" và "Sao chép kèm lời mời") kèm đánh dấu "Đã sao chép" trực quan trên từng dòng.
 */
export function PersonalizedInviteGenerator({
  slug,
  packageType = 'premium',
  lockedBasicSide = null,
}: PersonalizedInviteGeneratorProps) {
  const isBasicSingleSide = packageType === 'basic';
  const forcedSideOption: InviteSideOption | null = isBasicSingleSide
    ? lockedBasicSide === 'bride'
      ? 'gai'
      : 'trai'
    : null;

  const [selectedSide, setSelectedSide] = useState<InviteSideOption>(forcedSideOption ?? 'trai');
  const effectiveSide: InviteSideOption = forcedSideOption ?? selectedSide;
  const [rawNamesText, setRawNamesText] = useState<string>(DEFAULT_SAMPLE_NAMES);
  const [copiedKeys, setCopiedKeys] = useState<string[]>([]);
  const [origin, setOrigin] = useState<string>('');
  const [hasHydrated, setHasHydrated] = useState(false);
  const [recentActionNotice, setRecentActionNotice] = useState<{
    variant: 'success' | 'danger';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    setOrigin(window.location.origin);

    try {
      const saved = window.localStorage.getItem(getStorageKey(slug));
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StoredBuilderState>;
        if (!forcedSideOption && (parsed.side === 'trai' || parsed.side === 'gai')) {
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
  }, [slug, forcedSideOption]);

  useEffect(() => {
    if (!hasHydrated || typeof window === 'undefined') {
      return;
    }

    const payload: StoredBuilderState = {
      side: effectiveSide,
      rawNamesText,
      copiedKeys,
    };

    try {
      window.localStorage.setItem(getStorageKey(slug), JSON.stringify(payload));
    } catch {
      // Bỏ qua nếu bộ nhớ tạm trình duyệt bị đầy hoặc bị chặn
    }
  }, [hasHydrated, slug, effectiveSide, rawNamesText, copiedKeys]);

  const guestNames = parseGuestNamesList(rawNamesText);

  function buildPersonalizedLink(guestName: string): string {
    const query = new URLSearchParams();
    query.set('name', guestName);
    query.set('side', effectiveSide);
    const relativePath = `/thiep/${slug}?${query.toString()}`;
    return origin ? `${origin}${relativePath}` : relativePath;
  }

  function getRowKey(index: number, guestName: string): string {
    return `${effectiveSide}_row_${index + 1}_${guestName}`;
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
      setRecentActionNotice({
        variant: 'danger',
        text: 'Trình duyệt chưa cấp quyền sao chép tự động. Vui lòng thử lại.',
      });
      return;
    }

    const rowKey = getRowKey(index, guestName);
    setCopiedKeys((prev) => (prev.includes(rowKey) ? prev : [...prev, rowKey]));
    setRecentActionNotice({
      variant: 'success',
      text:
        mode === 'with-greeting'
          ? `Đã sao chép lời mời kèm liên kết cho ${guestName}.`
          : `Đã sao chép liên kết riêng cho ${guestName}.`,
    });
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
    setRecentActionNotice({
      variant: 'success',
      text: `Đã cắt khoảng trắng thừa và loại bỏ dòng trống (${cleanedNames.length} khách mời hợp lệ).`,
    });
  }

  function handleClearAllDraft() {
    setRawNamesText('');
    setCopiedKeys([]);
    setRecentActionNotice({
      variant: 'success',
      text: 'Đã xóa danh sách tạm và đặt lại trạng thái gửi.',
    });
  }

  const copiedCountInCurrentSide = guestNames.filter((name, idx) =>
    copiedKeys.includes(getRowKey(idx, name)),
  ).length;

  return (
    <Card variant="surface" className="space-y-6 rounded-3xl p-5 sm:p-8">
      <div className="border-b border-site-line pb-4">
        <h2 className="font-siteSans text-xl font-semibold text-site-ink sm:text-2xl">
          Tạo liên kết mời cá nhân hóa theo danh sách
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-site-muted">
          Dán trực tiếp danh sách tên khách mời từ Excel vào khung bên dưới. Hệ thống tự động lưu tạm vào trình duyệt để tránh mất danh sách nếu tải lại trang.
        </p>
      </div>

      {/* Bước 1: Chọn nhánh Khách Nhà Trai / Khách Nhà Gái (hoặc cố định 1 bên với Gói Cơ bản) */}
      <Card variant="soft" className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-site-ink">
            Bước 1:{' '}
            {forcedSideOption
              ? 'Nhánh khách mời ưu tiên lịch trình & mã chuyển khoản'
              : 'Chọn nhánh khách mời ưu tiên lịch trình & mã chuyển khoản'}
          </p>
          {forcedSideOption && (
            <Badge variant="accent">Gói Cơ bản: cố định 1 bên</Badge>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <Button
            type="button"
            variant={effectiveSide === 'trai' ? 'primary' : 'secondary'}
            size="md"
            disabled={Boolean(forcedSideOption && forcedSideOption !== 'trai')}
            aria-pressed={effectiveSide === 'trai'}
            onClick={() => {
              if (!forcedSideOption) {
                setSelectedSide('trai');
              }
            }}
          >
            Khách Nhà Trai
          </Button>
          <Button
            type="button"
            variant={effectiveSide === 'gai' ? 'primary' : 'secondary'}
            size="md"
            disabled={Boolean(forcedSideOption && forcedSideOption !== 'gai')}
            aria-pressed={effectiveSide === 'gai'}
            onClick={() => {
              if (!forcedSideOption) {
                setSelectedSide('gai');
              }
            }}
          >
            Khách Nhà Gái
          </Button>
        </div>
        <p className="mt-2.5 text-sm text-site-muted">
          Liên kết tạo ra sẽ tự động ưu tiên{' '}
          <span className="font-semibold text-site-accent-text">
            {effectiveSide === 'trai' ? 'Khách Nhà Trai' : 'Khách Nhà Gái'}
          </span>{' '}
          để khi khách mở thiệp sẽ thấy ngay giờ tiệc và hộp mừng cưới của gia đình tương ứng.
          {forcedSideOption
            ? ' Thiệp Gói Cơ bản chỉ xuất liên kết cho một bên đã chọn; nếu cần mở cả hai bên, vui lòng nhắn qua Zalo để nâng cấp lên Gói Nâng cao.'
            : ''}
        </p>
      </Card>

      {/* Bước 2: Dán danh sách tên từ Excel */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-site-ink">
            Bước 2: Dán danh sách tên khách mời (mỗi dòng 1 khách hoặc 1 gia đình)
          </span>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={handleNormalizeTextarea}>
              Làm sạch dòng trống
            </Button>
            <Button variant="danger-outline" size="sm" onClick={handleClearAllDraft}>
              Xóa danh sách tạm
            </Button>
          </div>
        </div>
        <Field id="excel-guest-names">
          <Label className="sr-only">Danh sách tên khách mời</Label>
          <Textarea
            rows={5}
            value={rawNamesText}
            onChange={(event) => setRawNamesText(event.target.value)}
            placeholder="Dán cột tên từ Excel vào đây, mỗi dòng một khách mời..."
          />
        </Field>
      </div>

      {recentActionNotice && (
        <Notice variant={recentActionNotice.variant}>{recentActionNotice.text}</Notice>
      )}

      {/* Bước 3: Danh sách link đã tạo kèm hai nút Sao chép và đánh dấu Đã sao chép */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-site-ink">
            Bước 3: Danh sách lời mời cá nhân hóa ({guestNames.length} khách)
          </h3>
          <Badge variant="accent">
            Đã đánh dấu gửi: {copiedCountInCurrentSide} / {guestNames.length}
          </Badge>
        </div>

        {guestNames.length === 0 ? (
          <Notice variant="info" className="mt-3 text-center">
            Chưa có tên khách mời nào. Bạn hãy nhập hoặc dán danh sách từ Excel vào khung phía trên.
          </Notice>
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
                      ? 'border-success/40 bg-success-soft/60'
                      : 'border-site-line bg-site-surface'
                  }`}
                >
                  <div className="min-w-[180px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-site-muted">#{index + 1}</span>
                      <span className="text-sm font-semibold text-site-ink">{guestName}</span>
                      {isCopied && <Badge variant="success">Đã sao chép</Badge>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <ButtonLink href={inviteUrl} external variant="ghost" size="sm">
                      Mở thiệp
                    </ButtonLink>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleCopyRow('link-only', index, guestName)}
                    >
                      Sao chép liên kết
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleCopyRow('with-greeting', index, guestName)}
                    >
                      Sao chép kèm lời mời
                    </Button>
                    {isCopied && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleRowMarked(index, guestName)}
                      >
                        Bỏ đánh dấu
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
