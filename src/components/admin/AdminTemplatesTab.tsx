'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Field,
  Input,
  Label,
  Notice,
  Select,
} from '@/components/ui';
import type { TemplateRecord, TemplateStatus, TemplateStyleCategory } from '@/types/template.types';
import type { WeddingRecord } from '@/types/wedding.types';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

type TemplateFilterTab = 'all' | TemplateStatus;

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Tối giản',
};

interface AdminTemplatesTabProps {
  templates: TemplateRecord[];
  weddings?: WeddingRecord[];
  onTemplatesChange: (updater: (prev: TemplateRecord[]) => TemplateRecord[]) => void;
  onRefreshOverview: () => Promise<void>;
  onNotice: (message: string | null) => void;
  onError: (message: string | null) => void;
}

/**
 * Tab quản lý Kho mẫu: khai báo mẫu mới, nhân bản, ẩn khỏi trang khách và xóa hẳn mẫu không còn sử dụng.
 */
export function AdminTemplatesTab({
  templates,
  weddings = [],
  onTemplatesChange,
  onRefreshOverview,
  onNotice,
  onError,
}: AdminTemplatesTabProps) {
  const [tplName, setTplName] = useState('');
  const [tplSlug, setTplSlug] = useState('');
  const [tplStyle, setTplStyle] = useState<TemplateStyleCategory>('modern');
  const [tplDescription, setTplDescription] = useState('');
  const [tplThumbUrl, setTplThumbUrl] = useState('/assets/weddings/phuong-huan/cover.svg');
  const [tplPrimaryColor, setTplPrimaryColor] = useState('#8C3B4A');
  const [tplSecondaryColor, setTplSecondaryColor] = useState('#F8ECEE');
  const [tplBgColor, setTplBgColor] = useState('#FFFDFD');
  const [tplTextColor, setTplTextColor] = useState('#2D2426');
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TemplateFilterTab>('all');
  const [togglingTemplateId, setTogglingTemplateId] = useState<string | null>(null);
  const [deleteConfirmTemplate, setDeleteConfirmTemplate] = useState<TemplateRecord | null>(null);
  const [isDeletingTemplate, setIsDeletingTemplate] = useState(false);

  const weddingCountByTemplateId = useMemo(() => {
    const counts = new Map<string, number>();
    for (const wedding of weddings) {
      counts.set(wedding.template_id, (counts.get(wedding.template_id) ?? 0) + 1);
    }
    return counts;
  }, [weddings]);

  const statusCounts = useMemo(() => {
    let published = 0;
    let archived = 0;
    let draft = 0;
    for (const tpl of templates) {
      if (tpl.status === 'published') {
        published += 1;
      } else if (tpl.status === 'draft') {
        draft += 1;
      } else {
        archived += 1;
      }
    }
    return { all: templates.length, published, archived, draft };
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    if (statusFilter === 'all') {
      return templates;
    }
    return templates.filter((tpl) => tpl.status === statusFilter);
  }, [templates, statusFilter]);

  async function handleCreateTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError(null);
    onNotice(null);
    setIsSavingTemplate(true);

    try {
      const res = await fetch('/api/admin/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tplName,
          slug: tplSlug,
          style_category: tplStyle,
          description: tplDescription,
          thumbnail_url: tplThumbUrl,
          primary_color: tplPrimaryColor,
          secondary_color: tplSecondaryColor,
          background_color: tplBgColor,
          text_color: tplTextColor,
          status: 'published',
        }),
      });

      const body = (await res.json()) as { template?: TemplateRecord; error?: string };
      if (!res.ok || !body.template) {
        onError(body.error || 'Không thể khai báo mẫu thiệp.');
        return;
      }

      setTplName('');
      setTplSlug('');
      setTplDescription('');
      onNotice(`Đã khai báo mẫu "${body.template.name}" vào Kho mẫu.`);
      await onRefreshOverview();
    } catch {
      onError('Không thể kết nối máy chủ khi khai báo mẫu.');
    } finally {
      setIsSavingTemplate(false);
    }
  }

  async function handleToggleTemplateStatus(template: TemplateRecord) {
    onError(null);
    onNotice(null);
    setTogglingTemplateId(template.id);

    const nextStatus = template.status === 'published' ? 'archived' : 'published';

    try {
      const res = await fetch('/api/admin/templates', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: template.id,
          status: nextStatus,
        }),
      });
      const body = (await res.json()) as { template?: TemplateRecord; error?: string };
      if (!res.ok || !body.template) {
        onError(body.error || 'Không thể thay đổi trạng thái mẫu.');
        return;
      }

      onTemplatesChange((prev) =>
        prev.map((item) => (item.id === template.id ? body.template! : item)),
      );
      onNotice(
        body.template.status === 'published'
          ? `Đã mở bán công khai mẫu "${body.template.name}" trên trang khách.`
          : `Đã ẩn mẫu "${body.template.name}" khỏi trang khách (toàn bộ thiệp cũ của khách vẫn hoạt động bình thường).`,
      );
    } catch {
      onError('Không thể cập nhật trạng thái mẫu.');
    } finally {
      setTogglingTemplateId(null);
    }
  }

  async function handleConfirmDeleteTemplate() {
    if (!deleteConfirmTemplate) {
      return;
    }
    const target = deleteConfirmTemplate;
    onError(null);
    onNotice(null);
    setIsDeletingTemplate(true);

    try {
      const res = await fetch('/api/admin/templates', {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: target.id }),
      });
      const body = (await res.json()) as { deleted?: boolean; error?: string };
      if (!res.ok || !body.deleted) {
        onError(body.error || 'Chưa thể xóa hẳn mẫu thiệp này.');
        return;
      }

      onTemplatesChange((prev) => prev.filter((item) => item.id !== target.id));
      onNotice(`Đã xóa hẳn mẫu "${target.name}" khỏi hệ thống.`);
      setDeleteConfirmTemplate(null);
    } catch {
      onError('Không thể kết nối máy chủ khi xóa mẫu.');
    } finally {
      setIsDeletingTemplate(false);
    }
  }

  async function handleCloneTemplate(template: TemplateRecord) {
    onError(null);
    onNotice(null);

    try {
      const res = await fetch('/api/admin/templates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: template.id,
          action: 'clone',
        }),
      });
      const body = (await res.json()) as { template?: TemplateRecord; error?: string };
      if (!res.ok || !body.template) {
        onError(body.error || 'Không thể nhân bản mẫu thiệp.');
        return;
      }

      onTemplatesChange((prev) => [...prev, body.template!]);
      onNotice(`Đã nhân bản thành bản nháp mới "${body.template.name}".`);
    } catch {
      onError('Không thể kết nối máy chủ khi nhân bản mẫu.');
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreateTemplate}
        className="space-y-5 rounded-3xl border border-site-line bg-site-surface p-5 shadow-sm sm:p-8"
      >
        <div>
          <h2 className="font-siteSans text-xl font-semibold text-site-ink">
            Khai báo thông tin mẫu đã thiết kế
          </h2>
          <p className="mt-1 text-sm text-site-muted">
            Mọi mẫu áp dụng chung Bảng giá các gói dịch vụ, không khai báo giá riêng cho từng mẫu.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field required>
            <Label>Tên mẫu hiển thị</Label>
            <Input
              type="text"
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="Tên mẫu hiển thị"
            />
          </Field>
          <Field required>
            <Label>Đường dẫn riêng mẫu thiệp</Label>
            <Input
              type="text"
              value={tplSlug}
              onChange={(e) => setTplSlug(e.target.value)}
              placeholder="co-dien-hoa-hong"
            />
          </Field>
          <Field>
            <Label>Phong cách mẫu</Label>
            <Select
              value={tplStyle}
              onChange={(e) => setTplStyle(e.target.value as TemplateStyleCategory)}
            >
              <option value="modern">Hiện đại</option>
              <option value="traditional">Truyền thống</option>
              <option value="chibi">Chibi</option>
              <option value="minimalist">Tối giản</option>
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field required>
            <Label>Đường dẫn ảnh xem trước</Label>
            <Input
              type="text"
              value={tplThumbUrl}
              onChange={(e) => setTplThumbUrl(e.target.value)}
              placeholder="Nhập đường dẫn ảnh xem trước mẫu"
            />
          </Field>
          <Field>
            <Label>Mô tả ngắn phong cách mẫu</Label>
            <Input
              type="text"
              value={tplDescription}
              onChange={(e) => setTplDescription(e.target.value)}
              placeholder="Mô tả ngắn phong cách mẫu"
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <Field>
            <Label>Màu chủ đạo</Label>
            <Input
              type="color"
              value={tplPrimaryColor}
              onChange={(e) => setTplPrimaryColor(e.target.value)}
              className="h-11 cursor-pointer p-1"
            />
          </Field>
          <Field>
            <Label>Màu phụ</Label>
            <Input
              type="color"
              value={tplSecondaryColor}
              onChange={(e) => setTplSecondaryColor(e.target.value)}
              className="h-11 cursor-pointer p-1"
            />
          </Field>
          <Field>
            <Label>Màu nền</Label>
            <Input
              type="color"
              value={tplBgColor}
              onChange={(e) => setTplBgColor(e.target.value)}
              className="h-11 cursor-pointer p-1"
            />
          </Field>
          <Field>
            <Label>Màu chữ</Label>
            <Input
              type="color"
              value={tplTextColor}
              onChange={(e) => setTplTextColor(e.target.value)}
              className="h-11 cursor-pointer p-1"
            />
          </Field>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isSavingTemplate}
            loadingLabel="Đang lưu mẫu..."
          >
            Khai báo mẫu vào kho
          </Button>
        </div>
      </form>

      {/* Danh sách Kho mẫu hiện có với nút Ẩn khỏi trang khách và Xóa hẳn */}
      <Card variant="surface" className="rounded-3xl p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-site-ink">
              Danh sách kho mẫu — Ẩn khỏi trang khách hoặc xóa hẳn
            </h3>
            <p className="mt-1 text-sm text-site-muted">
              Chọn Ẩn khỏi trang khách khi ngừng nhận đơn mẫu cũ (thiệp đã xuất bản trước đó vẫn hoạt động). Chỉ xóa hẳn khi không còn thiệp khách nào sử dụng mẫu.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'all', label: `Tất cả (${statusCounts.all})` },
                { key: 'published', label: `Đang mở bán (${statusCounts.published})` },
                { key: 'archived', label: `Đang ẩn khỏi trang khách (${statusCounts.archived})` },
                { key: 'draft', label: `Bản nháp (${statusCounts.draft})` },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  aria-pressed={active}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-site-accent bg-site-accent text-site-accent-ink'
                      : 'border-site-line bg-site-surface-soft text-site-ink hover:border-site-accent/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 divide-y divide-site-line">
          {filteredTemplates.length === 0 ? (
            <p className="py-8 text-center text-sm text-site-muted">
              Không có mẫu thiệp nào trong mục đã chọn.
            </p>
          ) : (
            filteredTemplates.map((tpl) => {
              const thumbSrc = resolveTemplateAssetPublicUrl(tpl.thumbnail_url) || tpl.thumbnail_url;
              const usageCount = weddingCountByTemplateId.get(tpl.id) ?? 0;
              const isBusy = togglingTemplateId === tpl.id;
              return (
                <div
                  key={tpl.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={thumbSrc}
                      alt={tpl.name}
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-16 rounded-xl border border-site-line object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-site-ink">{tpl.name}</p>
                      <p className="mt-0.5 text-xs text-site-muted">
                        Phong cách: {STYLE_LABELS[tpl.style_category]} | Đường dẫn riêng: {tpl.slug}
                        {usageCount > 0 ? ` | Đang gắn ${usageCount} thiệp khách` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        tpl.status === 'published'
                          ? 'success'
                          : tpl.status === 'draft'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {tpl.status === 'published'
                        ? 'Đang mở bán'
                        : tpl.status === 'draft'
                          ? 'Bản nháp'
                          : 'Đang ẩn khỏi trang khách'}
                    </Badge>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleCloneTemplate(tpl)}
                    >
                      Nhân bản bản nháp
                    </Button>

                    <Button
                      variant={tpl.status === 'published' ? 'secondary' : 'primary'}
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleToggleTemplateStatus(tpl)}
                    >
                      {tpl.status === 'published' ? 'Ẩn khỏi trang khách' : 'Mở bán công khai'}
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteConfirmTemplate(tpl)}
                    >
                      Xóa hẳn
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      {/* Hộp thoại xác nhận xóa hẳn mẫu thiệp */}
      <Dialog
        open={Boolean(deleteConfirmTemplate)}
        onClose={() => {
          if (!isDeletingTemplate) {
            setDeleteConfirmTemplate(null);
          }
        }}
        closeOnBackdropClick={!isDeletingTemplate}
        title="Xác nhận xóa hẳn mẫu thiệp"
        description={
          deleteConfirmTemplate
            ? `Thao tác này sẽ xóa vĩnh viễn mẫu "${deleteConfirmTemplate.name}" khỏi hệ thống và không thể khôi phục.`
            : undefined
        }
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={isDeletingTemplate}
              onClick={() => setDeleteConfirmTemplate(null)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              size="md"
              disabled={
                isDeletingTemplate ||
                (deleteConfirmTemplate
                  ? (weddingCountByTemplateId.get(deleteConfirmTemplate.id) ?? 0) > 0
                  : false)
              }
              loading={isDeletingTemplate}
              loadingLabel="Đang xóa..."
              onClick={handleConfirmDeleteTemplate}
            >
              Xác nhận xóa hẳn
            </Button>
          </div>
        }
      >
        {deleteConfirmTemplate &&
        (weddingCountByTemplateId.get(deleteConfirmTemplate.id) ?? 0) > 0 ? (
          <Notice variant="danger">
            Mẫu này đang được sử dụng cho{' '}
            {weddingCountByTemplateId.get(deleteConfirmTemplate.id)} thiệp cưới của khách hàng nên
            không thể xóa hẳn. Nếu muốn ngừng bán mẫu này, hãy đóng hộp thoại và chọn nút Ẩn khỏi
            trang khách.
          </Notice>
        ) : (
          <Notice variant="warning">
            Mẫu sẽ bị xóa vĩnh viễn khỏi Kho mẫu và các tệp ảnh nền không còn mẫu nào khác sử dụng
            sẽ tự động được dọn sạch.
          </Notice>
        )}
      </Dialog>
    </div>
  );
}
