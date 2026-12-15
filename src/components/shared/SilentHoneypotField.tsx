'use client';

interface SilentHoneypotFieldProps {
  value: string;
  onChange: (nextValue: string) => void;
}

/**
 * Trường nhập ẩn phục vụ bẫy công cụ tự động điền biểu mẫu;
 * khách mời và trình đọc màn hình hoàn toàn không thấy và không tương tác với ô này.
 */
export function SilentHoneypotField({ value, onChange }: SilentHoneypotFieldProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden opacity-0"
    >
      <label htmlFor="hp_contact_ref">Mã tham chiếu bổ sung</label>
      <input
        id="hp_contact_ref"
        name="hp_website_url"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
