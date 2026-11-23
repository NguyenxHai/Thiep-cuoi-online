'use client';

import Link from 'next/link';
import { useState } from 'react';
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

  const trimmedName = guestNameInput.trim();
  const queryParams = new URLSearchParams();
  queryParams.set('template', selectedTemplateSlug);
  queryParams.set('preview', '1');
  if (trimmedName) {
    queryParams.set('name', trimmedName);
  }

  const previewHref = `/${sampleWeddingSlug}?${queryParams.toString()}`;

  return (
    <div className="mt-8 rounded-2xl border border-[#B76E79]/25 bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold">Thử cá nhân hóa lời mời qua đường dẫn</h2>
      <p className="mt-1 text-xs leading-relaxed opacity-75">
        Nhập tên khách mời để hệ thống tự động đưa vào lời kính mời trên phong bì và nội dung thiệp
        (nếu để trống sẽ tự hiển thị mặc định là Quý khách).
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label className="block text-xs font-medium opacity-80">Tên khách mời</label>
          <input
            type="text"
            value={guestNameInput}
            onChange={(e) => setGuestNameInput(e.target.value)}
            placeholder="Để trống để xem mặc định Quý khách"
            className="mt-1.5 w-full rounded-lg border border-black/15 px-3.5 py-2 text-sm outline-none focus:border-[#B76E79]"
          />
        </div>

        <div className="sm:col-span-5">
          <label className="block text-xs font-medium opacity-80">Chọn mẫu thiệp áp dụng</label>
          <select
            value={selectedTemplateSlug}
            onChange={(e) => setSelectedTemplateSlug(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#B76E79]"
          >
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.slug}>
                {tpl.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end sm:col-span-3">
          <Link
            href={previewHref}
            className="inline-flex w-full items-center justify-center rounded-lg bg-[#8C3B4A] px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            Mở xem thiệp
          </Link>
        </div>
      </div>

      <p className="mt-3 break-all text-xs opacity-65">
        Đường dẫn tạo ra: <span className="font-mono">{previewHref}</span>
      </p>
    </div>
  );
}
