'use client';

import { useState } from 'react';
import { AdminEditWeddingDialog } from '@/components/admin/AdminEditWeddingDialog';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  Notice,
} from '@/components/ui';
import {
  resolveAllowedBasicSide,
  resolveEffectiveWeddingPackageType,
  type PricingPackageSpec,
} from '@/config/pricing-packages';
import type { TemplateRecord } from '@/types/template.types';
import type { WeddingRecord } from '@/types/wedding.types';
import { copyTextToClipboard } from '@/utils/clipboard';

interface AdminWeddingsListTabProps {
  weddings: WeddingRecord[];
  templates: TemplateRecord[];
  pricingPackages: PricingPackageSpec[];
  onWeddingsChange: (updater: (prev: WeddingRecord[]) => WeddingRecord[]) => void;
  onNotice: (message: string | null) => void;
  onError: (message: string | null) => void;
}

/**
 * Tab danh sách thiệp đã xuất bản: theo dõi liên kết, mã PIN, bật/tắt trạng thái,
 * chỉnh sửa toàn bộ nội dung thiệp và dọn tệp lưu trữ dư thừa.
 */
export function AdminWeddingsListTab({
  weddings,
  templates,
  pricingPackages,
  onWeddingsChange,
  onNotice,
  onError,
}: AdminWeddingsListTabProps) {
  const [editingWedding, setEditingWedding] = useState<WeddingRecord | null>(null);
  const [cleanupConfirmWedding, setCleanupConfirmWedding] = useState<WeddingRecord | null>(null);
  const [isCleaningStorage, setIsCleaningStorage] = useState(false);
  const [deleteConfirmWedding, setDeleteConfirmWedding] = useState<WeddingRecord | null>(null);
  const [isDeletingWedding, setIsDeletingWedding] = useState(false);

  async function handleToggleWeddingActive(wedding: WeddingRecord) {
    onError(null);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: wedding.id, is_active: !wedding.is_active }),
      });
      if (!res.ok) {
        return;
      }
      onWeddingsChange((prev) =>
        prev.map((item) =>
          item.id === wedding.id ? { ...item, is_active: !item.is_active } : item,
        ),
      );
    } catch {
      onError('Không thể cập nhật trạng thái thiệp.');
    }
  }

  async function handleConfirmCleanupStorage() {
    if (!cleanupConfirmWedding) {
      return;
    }
    onError(null);
    onNotice(null);
    setIsCleaningStorage(true);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: cleanupConfirmWedding.slug }),
      });
      const body = (await res.json()) as { deleted_files?: number; error?: string };
      if (!res.ok) {
        onError(body.error || 'Chưa thể dọn thư mục tệp của thiệp cưới này.');
        return;
      }
      onNotice(
        `Đã dọn sạch ${body.deleted_files ?? 0} tệp ảnh và nhạc dư thừa trong kho lưu trữ ảnh của thiệp.`,
      );
      setCleanupConfirmWedding(null);
    } catch {
      onError('Lỗi kết nối khi dọn thư mục lưu trữ.');
    } finally {
      setIsCleaningStorage(false);
    }
  }

  async function handleConfirmDeleteWedding() {
    if (!deleteConfirmWedding) {
      return;
    }
    const targetWedding = deleteConfirmWedding;
    onError(null);
    onNotice(null);
    setIsDeletingWedding(true);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_wedding',
          id: targetWedding.id,
          slug: targetWedding.slug,
        }),
      });
      const body = (await res.json()) as { deleted?: boolean; error?: string };
      if (!res.ok || !body.deleted) {
        onError(body.error || 'Chưa thể xóa thiệp cưới này.');
        return;
      }
      onWeddingsChange((prev) => prev.filter((item) => item.id !== targetWedding.id));
      onNotice(
        `Đã xóa thiệp ${targetWedding.groom_info.short_name} & ${targetWedding.bride_info.short_name} cùng toàn bộ tệp lưu trữ liên quan.`,
      );
      setDeleteConfirmWedding(null);
    } catch {
      onError('Lỗi kết nối khi xóa thiệp cưới.');
    } finally {
      setIsDeletingWedding(false);
    }
  }

  return (
    <>
      <Card variant="surface" className="rounded-3xl p-5 sm:p-8">
        <h2 className="font-siteSans text-xl font-semibold text-site-ink">
          Danh sách thiệp cưới đã xuất bản
        </h2>
        <p className="mt-1 text-sm text-site-muted">
          Theo dõi liên kết, mã PIN bảo mật 6 số của từng cặp đôi, chỉnh sửa thông tin thiệp và bật/tắt trạng thái hiển thị.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-site-line bg-site-surface-soft">
                <th className="px-3.5 py-3 font-semibold text-site-ink">Cặp đôi</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Liên kết nhanh</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Gói &amp; Số ảnh</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Mã PIN (6 số)</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Trạng thái</th>
                <th className="px-3.5 py-3 font-semibold text-site-ink">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-site-line">
              {weddings.map((w) => {
                const effectivePkg = resolveEffectiveWeddingPackageType(
                  w.package_type,
                  w.custom_config,
                );
                const basicSide = resolveAllowedBasicSide(effectivePkg, w.custom_config);
                const hasVideo = Boolean(w.custom_config?.video_url);
                const matchedPkgSpec = pricingPackages.find((p) => p.code === effectivePkg);

                return (
                  <tr key={w.id}>
                    <td className="px-3.5 py-3.5 font-medium text-site-ink">
                      <div>
                        {w.groom_info.short_name} &amp; {w.bride_info.short_name}
                      </div>
                      {(w.custom_config?.customer_name || w.custom_config?.customer_phone) && (
                        <div className="mt-0.5 text-xs font-normal text-site-muted">
                          Khách: {w.custom_config.customer_name || 'Chưa rõ'}
                          {w.custom_config.customer_phone
                            ? ` - ${w.custom_config.customer_phone}`
                            : ''}
                        </div>
                      )}
                      {w.custom_config?.custom_design_idea && (
                        <div
                          className="mt-1 max-w-[230px] truncate text-xs font-normal text-site-accent-text"
                          title={w.custom_config.custom_design_idea}
                        >
                          Ý tưởng: {w.custom_config.custom_design_idea}
                        </div>
                      )}
                    </td>
                    <td className="px-3.5 py-3.5">
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink href={`/${w.slug}`} external variant="secondary" size="sm">
                          Mở thiệp
                        </ButtonLink>
                        <ButtonLink
                          href={`/quan-ly/${w.slug}`}
                          external
                          variant="secondary"
                          size="sm"
                        >
                          Trang quản lý
                        </ButtonLink>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const origin =
                              typeof window !== 'undefined' ? window.location.origin : '';
                            void copyTextToClipboard(`${origin}/${w.slug}`);
                            onNotice('Đã sao chép liên kết thiệp cưới.');
                          }}
                        >
                          Sao chép liên kết
                        </Button>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 text-site-ink">
                      <div>
                        {matchedPkgSpec?.name ?? effectivePkg} ({w.album_urls.length} ảnh)
                      </div>
                      {basicSide && (
                        <div className="mt-1 text-xs text-site-muted">
                          Xuất liên kết: {basicSide === 'bride' ? 'Khách Nhà Gái' : 'Khách Nhà Trai'}
                        </div>
                      )}
                      {effectivePkg === 'vip' && (
                        <div className="mt-1 text-xs font-medium text-site-accent-text">
                          {hasVideo ? 'Đã gắn video (<30s)' : 'Chưa gắn video'}
                        </div>
                      )}
                    </td>
                    <td className="px-3.5 py-3.5 font-mono font-bold tracking-widest text-site-ink">
                      {w.passcode}
                    </td>
                    <td className="px-3.5 py-3.5">
                      <Badge variant={w.is_active ? 'success' : 'neutral'}>
                        {w.is_active ? 'Đang hoạt động' : 'Đã đóng'}
                      </Badge>
                    </td>
                    <td className="px-3.5 py-3.5">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setEditingWedding(w)}
                        >
                          Chỉnh sửa thiệp
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleToggleWeddingActive(w)}
                        >
                          {w.is_active ? 'Tạm đóng thiệp' : 'Mở lại thiệp'}
                        </Button>
                        <Button
                          variant="danger-outline"
                          size="sm"
                          onClick={() => setCleanupConfirmWedding(w)}
                        >
                          Dọn ảnh lưu trữ
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteConfirmWedding(w)}
                        >
                          Xóa thiệp
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Hộp thoại Quản trị viên chỉnh sửa toàn bộ nội dung, mẫu, gói, ảnh, nhạc & video */}
      <AdminEditWeddingDialog
        wedding={editingWedding}
        templates={templates}
        pricingPackages={pricingPackages}
        onClose={() => setEditingWedding(null)}
        onSaved={(updatedWedding) => {
          onWeddingsChange((prev) =>
            prev.map((item) => (item.id === updatedWedding.id ? updatedWedding : item)),
          );
        }}
        onNotice={onNotice}
      />

      {/* Hộp thoại xác nhận dọn tệp lưu trữ dư thừa của thiệp cưới */}
      <Dialog
        open={Boolean(cleanupConfirmWedding)}
        onClose={() => {
          if (!isCleaningStorage) {
            setCleanupConfirmWedding(null);
          }
        }}
        closeOnBackdropClick={!isCleaningStorage}
        title="Xác nhận dọn kho lưu trữ ảnh"
        description={
          cleanupConfirmWedding
            ? `Thao tác này sẽ xóa toàn bộ tệp ảnh và nhạc không còn sử dụng của thiệp ${cleanupConfirmWedding.groom_info.short_name} & ${cleanupConfirmWedding.bride_info.short_name}.`
            : undefined
        }
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={isCleaningStorage}
              onClick={() => setCleanupConfirmWedding(null)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={isCleaningStorage}
              loadingLabel="Đang dọn..."
              onClick={handleConfirmCleanupStorage}
            >
              Xác nhận dọn ảnh
            </Button>
          </div>
        }
      >
        <Notice variant="warning">
          Các tệp đang hiển thị trên thiệp sẽ được giữ nguyên, chỉ các tệp cũ dư thừa bị xóa khỏi kho lưu trữ ảnh.
        </Notice>
      </Dialog>

      {/* Hộp thoại xác nhận xóa vĩnh viễn thiệp cưới */}
      <Dialog
        open={Boolean(deleteConfirmWedding)}
        onClose={() => {
          if (!isDeletingWedding) {
            setDeleteConfirmWedding(null);
          }
        }}
        closeOnBackdropClick={!isDeletingWedding}
        title="Xác nhận xóa vĩnh viễn thiệp cưới"
        description={
          deleteConfirmWedding
            ? `Thao tác này sẽ xóa hoàn toàn thiệp của ${deleteConfirmWedding.groom_info.short_name} & ${deleteConfirmWedding.bride_info.short_name} (/${deleteConfirmWedding.slug}).`
            : undefined
        }
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={isDeletingWedding}
              onClick={() => setDeleteConfirmWedding(null)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={isDeletingWedding}
              loadingLabel="Đang xóa..."
              onClick={handleConfirmDeleteWedding}
            >
              Xác nhận xóa thiệp
            </Button>
          </div>
        }
      >
        <Notice variant="danger">
          Toàn bộ thiệp công khai, danh sách xác nhận tham dự, lời chúc cùng ảnh, nhạc và video riêng đã tải lên của thiệp này sẽ bị xóa vĩnh viễn và không thể khôi phục.
        </Notice>
      </Dialog>
    </>
  );
}
