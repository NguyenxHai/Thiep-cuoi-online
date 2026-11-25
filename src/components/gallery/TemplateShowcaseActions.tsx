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
    <div className="mt-10 rounded-2xl border border-white/10 bg-[#1E1518] p-6 text-white shadow-xl">
      <h2 className="text-base font-semibold text-white">Thử cá nhân hóa lời mời qua đường dẫn</h2>
      <p className="mt-1 text-xs leading-relaxed text-white/75">
        Nhập tên khách mời để hệ thống tự động đưa vào lời kính mời trên phong bì và nội dung thiệp
        (nếu để trống sẽ tự hiển thị mặc định là Quý khách).
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label className="block text-xs font-medium text-white/80">Tên khách mời</label>
          <input
            type="text"
            value={guestNameInput}
            onChange={(e) => setGuestNameInput(e.target.value)}
            placeholder="Để trống để xem mặc định Quý khách"
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#261C1F] px-3.5 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#E35B77]"
          />
        </div>

        <div className="sm:col-span-5">
          <label className="block text-xs font-medium text-white/80">Chọn mẫu thiệp áp dụng</label>
          <select
            value={selectedTemplateSlug}
            onChange={(e) => setSelectedTemplateSlug(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#261C1F] px-3.5 py-2 text-sm text-white outline-none focus:border-[#E35B77]"
          >
            {templates.map((tpl) => (
              <option key={tpl.id} value={tpl.slug} className="bg-[#241A1D] text-white">
                {tpl.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end sm:col-span-3">
          <Link
            href={previewHref}
            className="inline-flex w-full items-center justify-center rounded-lg bg-[#E35B77] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#EC6D87]"
          >
            Mở xem thiệp
          </Link>
        </div>
      </div>

      <p className="mt-3 break-all text-xs text-white/60">
        Đường dẫn tạo ra: <span className="font-mono text-white/80">{previewHref}</span>
      </p>
    </div>
  );
}
