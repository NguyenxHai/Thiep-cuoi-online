'use client';

import { useState, type FormEvent } from 'react';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Field,
  Input,
  Label,
  Select,
} from '@/components/ui';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Tối giản',
};

interface AdminTemplatesTabProps {
  templates: TemplateRecord[];
  onTemplatesChange: (updater: (prev: TemplateRecord[]) => TemplateRecord[]) => void;
  onRefreshOverview: () => Promise<void>;
  onNotice: (message: string | null) => void;
  onError: (message: string | null) => void;
}

/**
 * Tab quản lý Kho mẫu: khai báo mẫu mới, nhân bản và bật/tắt hiển thị trên trang chủ.
 */
export function AdminTemplatesTab({
  templates,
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

    const nextStatus = template.status === 'published' ? 'archived' : 'published';

    try {
      const res = await fetch('/api/admin/templates', {
        method: 'PATCH',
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
          ? `Đã bật hiển thị mẫu "${body.template.name}" trên trang chủ.`
          : `Đã ẩn mẫu "${body.template.name}" khỏi trang chủ (thiệp của khách cũ vẫn hoạt động bình thường).`,
      );
    } catch {
      onError('Không thể cập nhật trạng thái mẫu.');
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
          <h2 className="font-serifEditorial text-xl font-semibold text-site-ink">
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

      {/* Danh sách Kho mẫu hiện có với nút gạt Ẩn/Hiện */}
      <Card variant="surface" className="rounded-3xl p-5 sm:p-8">
        <h3 className="text-lg font-semibold text-site-ink">
          Danh sách kho mẫu — Bật hoặc tắt hiển thị từng mẫu
        </h3>
        <p className="mt-1 text-sm text-site-muted">
          Khi ngừng bán một mẫu cũ, hãy chuyển sang trạng thái Ẩn để bảo vệ toàn bộ thiệp cưới đã phát hành trước đó.
        </p>

        <div className="mt-5 divide-y divide-site-line">
          {templates.map((tpl) => {
            const thumbSrc = resolveTemplateAssetPublicUrl(tpl.thumbnail_url) || tpl.thumbnail_url;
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
                        : 'Đã lưu trữ'}
                  </Badge>

                  <ButtonLink
                    href={`/admin/studio?id=${encodeURIComponent(tpl.id)}`}
                    variant="secondary"
                    size="sm"
                  >
                    {tpl.status === 'draft' ? 'Sửa trong xưởng' : 'Nhân bản ở xưởng'}
                  </ButtonLink>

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
                    onClick={() => handleToggleTemplateStatus(tpl)}
                  >
                    {tpl.status === 'published' ? 'Lưu trữ (Ẩn)' : 'Mở bán công khai'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
