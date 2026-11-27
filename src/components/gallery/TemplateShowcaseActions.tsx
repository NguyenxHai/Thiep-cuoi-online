'use client';

import { useState } from 'react';
import {
  Button,
  ButtonLink,
  Card,
  Field,
  Input,
  Label,
  Notice,
  Select,
} from '@/components/ui';
import { useClipboardCopy } from '@/hooks/useClipboardCopy';
import type { TemplateSummary } from '@/types/template.types';

interface TemplateShowcaseActionsProps {
  templates: TemplateSummary[];
  sampleWeddingSlug: string;
}

/**
 * Thanh tạo liên kết xem thử cá nhân hóa tên khách mời và chuyển đổi giữa các mẫu thiệp.
 */
export function TemplateShowcaseActions({
  templates,
  sampleWeddingSlug,
}: TemplateShowcaseActionsProps) {
  const [guestNameInput, setGuestNameInput] = useState('Anh Tuấn');
  const [selectedTemplateSlug, setSelectedTemplateSlug] = useState(
    templates[0]?.slug ?? 'modern-elegant-rose',
  );
  const { copiedKey, notice, copy } = useClipboardCopy();

  const trimmedName = guestNameInput.trim();
  const queryParams = new URLSearchParams();
  queryParams.set('template', selectedTemplateSlug);
  queryParams.set('preview', '1');
  if (trimmedName) {
    queryParams.set('name', trimmedName);
  }

  const previewHref = `/${sampleWeddingSlug}?${queryParams.toString()}`;

  async function handleCopyPreviewLink() {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${previewHref}`
        : previewHref;
    await copy(shareUrl, 'preview-link', 'liên kết xem thiệp');
  }

  return (
    <Card variant="soft" className="mt-10 border border-site-line">
      <h2 className="font-serifEditorial text-lg font-semibold text-site-ink md:text-xl">
        Thử cá nhân hóa lời mời
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-site-muted">
        Nhập tên khách mời để hệ thống tự động đưa vào lời kính mời trên phong bì và nội dung thiệp
        (nếu để trống sẽ tự hiển thị mặc định là Quý khách).
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-4">
          <Field>
            <Label>Tên khách mời</Label>
            <Input
              type="text"
              value={guestNameInput}
              onChange={(event) => setGuestNameInput(event.target.value)}
              placeholder="Để trống để xem mặc định Quý khách"
            />
          </Field>
        </div>

        <div className="sm:col-span-4">
          <Field>
            <Label>Chọn mẫu thiệp áp dụng</Label>
            <Select
              value={selectedTemplateSlug}
              onChange={(event) => setSelectedTemplateSlug(event.target.value)}
            >
              {templates.map((tpl) => (
                <option key={tpl.id} value={tpl.slug}>
                  {tpl.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="flex flex-col gap-2 sm:col-span-4 sm:flex-row">
          <Button
            variant="secondary"
            size="md"
            onClick={handleCopyPreviewLink}
            className="sm:flex-1"
          >
            Sao chép liên kết
          </Button>
          <ButtonLink href={previewHref} variant="primary" size="md" className="sm:flex-1">
            Mở xem thiệp
          </ButtonLink>
        </div>
      </div>

      {copiedKey === 'preview-link' && notice?.type === 'success' && (
        <Notice variant="success" className="mt-4">
          Đã sao chép liên kết thiệp mời cá nhân hóa. Bạn có thể dán gửi thử qua Zalo hoặc Messenger.
        </Notice>
      )}
      {notice?.type === 'error' && (
        <Notice variant="danger" className="mt-4">
          Thiết bị chưa hỗ trợ tự sao chép. Bạn vui lòng bấm nút Mở xem thiệp để trải nghiệm trực tiếp.
        </Notice>
      )}
    </Card>
  );
}
