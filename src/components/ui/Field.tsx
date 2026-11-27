'use client';

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

interface FieldContextValue {
  inputId: string;
  hintId: string;
  errorId: string;
  required: boolean;
  hasHint: boolean;
  hasError: boolean;
  setControlId: (customId: string | null) => void;
  setHasHint: (present: boolean) => void;
  setHasError: (present: boolean) => void;
}

const FieldContext = createContext<FieldContextValue | null>(null);

export interface FieldProps {
  id?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Khung nhóm một trường nhập liệu hoàn chỉnh, tự động liên kết nhãn, gợi ý và thông báo lỗi
 * qua các thuộc tính hỗ trợ đọc màn hình.
 */
export function Field({
  id,
  required = false,
  className = '',
  children,
}: FieldProps) {
  const generatedId = useId();
  const [controlId, setControlId] = useState<string | null>(null);
  const inputId = id ?? controlId ?? `field-${generatedId}`;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const [hasHint, setHasHint] = useState(false);
  const [hasError, setHasError] = useState(false);

  const value = useMemo<FieldContextValue>(
    () => ({
      inputId,
      hintId,
      errorId,
      required,
      hasHint,
      hasError,
      setControlId,
      setHasHint,
      setHasError,
    }),
    [inputId, hintId, errorId, required, hasHint, hasError],
  );

  return (
    <FieldContext.Provider value={value}>
      <div className={`space-y-1.5 ${className}`.trim()}>{children}</div>
    </FieldContext.Provider>
  );
}

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  children: ReactNode;
}

/**
 * Nhãn hiển thị gắn trực tiếp với ô nhập qua htmlFor, tự động bổ sung chữ "(bắt buộc)" khi cần.
 */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { htmlFor, required, className = '', children, ...rest },
  ref,
) {
  const ctx = useContext(FieldContext);
  const resolvedHtmlFor = htmlFor ?? ctx?.inputId;
  const isRequired = required ?? ctx?.required ?? false;

  return (
    <label
      ref={ref}
      htmlFor={resolvedHtmlFor}
      className={`block text-sm font-medium text-site-ink ${className}`.trim()}
      {...rest}
    >
      {children}
      {isRequired && <span className="ml-1 font-normal text-site-muted">(bắt buộc)</span>}
    </label>
  );
});

function buildControlClasses({
  isInvalid,
  disabled,
  extraClasses,
  baseSizeClasses,
}: {
  isInvalid: boolean;
  disabled?: boolean;
  extraClasses: string;
  baseSizeClasses: string;
}): string {
  return [
    baseSizeClasses,
    'w-full rounded-xl border bg-site-surface text-base sm:text-sm text-site-ink placeholder:text-site-muted placeholder:tracking-normal transition duration-150 ease-out',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-site-focus focus-visible:ring-offset-2 focus-visible:ring-offset-site-bg',
    isInvalid ? 'border-danger' : 'border-site-line-strong',
    disabled ? 'opacity-60 cursor-not-allowed' : '',
    extraClasses,
  ]
    .filter(Boolean)
    .join(' ');
}

function mergeDescribedBy(
  explicitDescribedBy: string | undefined,
  ctx: FieldContextValue | null,
): string | undefined {
  const ids: string[] = [];
  if (ctx?.hasError) ids.push(ctx.errorId);
  if (ctx?.hasHint) ids.push(ctx.hintId);
  if (explicitDescribedBy) ids.push(explicitDescribedBy);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

function useSyncFieldControlId(
  explicitId: string | undefined,
  ctx: FieldContextValue | null,
): void {
  const setControlId = ctx?.setControlId;

  useEffect(() => {
    if (!explicitId || !setControlId) {
      return;
    }
    setControlId(explicitId);
    return () => {
      setControlId(null);
    };
  }, [explicitId, setControlId]);
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

/**
 * Ô nhập liệu một dòng chuẩn cỡ chữ tối thiểu 16px trên điện thoại để tránh tự phóng to khi chạm.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    invalid,
    required,
    disabled,
    className = '',
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  },
  ref,
) {
  const ctx = useContext(FieldContext);
  const isInvalid = Boolean(invalid ?? ariaInvalid ?? ctx?.hasError);
  const resolvedDescribedBy = mergeDescribedBy(ariaDescribedBy, ctx);
  useSyncFieldControlId(id, ctx);

  return (
    <input
      ref={ref}
      id={id ?? ctx?.inputId}
      required={required ?? ctx?.required}
      disabled={disabled}
      aria-invalid={isInvalid || undefined}
      aria-describedby={resolvedDescribedBy}
      className={buildControlClasses({
        isInvalid,
        disabled,
        extraClasses: className,
        baseSizeClasses: 'h-11 px-4',
      })}
      {...rest}
    />
  );
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

/**
 * Ô chọn danh sách thả xuống đồng bộ viền, kích thước và vòng focus với ô nhập liệu.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    id,
    invalid,
    required,
    disabled,
    className = '',
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    children,
    ...rest
  },
  ref,
) {
  const ctx = useContext(FieldContext);
  const isInvalid = Boolean(invalid ?? ariaInvalid ?? ctx?.hasError);
  const resolvedDescribedBy = mergeDescribedBy(ariaDescribedBy, ctx);
  useSyncFieldControlId(id, ctx);

  return (
    <select
      ref={ref}
      id={id ?? ctx?.inputId}
      required={required ?? ctx?.required}
      disabled={disabled}
      aria-invalid={isInvalid || undefined}
      aria-describedby={resolvedDescribedBy}
      className={buildControlClasses({
        isInvalid,
        disabled,
        extraClasses: className,
        baseSizeClasses: 'h-11 px-4',
      })}
      {...rest}
    >
      {children}
    </select>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/**
 * Vùng nhập văn bản nhiều dòng chuẩn cho lời chúc, mô tả ý tưởng và ghi chú.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    invalid,
    required,
    disabled,
    className = '',
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  },
  ref,
) {
  const ctx = useContext(FieldContext);
  const isInvalid = Boolean(invalid ?? ariaInvalid ?? ctx?.hasError);
  const resolvedDescribedBy = mergeDescribedBy(ariaDescribedBy, ctx);
  useSyncFieldControlId(id, ctx);

  return (
    <textarea
      ref={ref}
      id={id ?? ctx?.inputId}
      required={required ?? ctx?.required}
      disabled={disabled}
      aria-invalid={isInvalid || undefined}
      aria-describedby={resolvedDescribedBy}
      className={buildControlClasses({
        isInvalid,
        disabled,
        extraClasses: className,
        baseSizeClasses: 'min-h-[96px] px-4 py-3',
      })}
      {...rest}
    />
  );
});

export interface FieldHintProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Dòng gợi ý cách nhập nằm bên dưới ô nhập liệu.
 */
export function FieldHint({ id, className = '', children }: FieldHintProps) {
  const ctx = useContext(FieldContext);
  const setHasHint = ctx?.setHasHint;

  useEffect(() => {
    setHasHint?.(true);
    return () => {
      setHasHint?.(false);
    };
  }, [setHasHint]);

  return (
    <p id={id ?? ctx?.hintId} className={`text-xs leading-relaxed text-site-muted ${className}`.trim()}>
      {children}
    </p>
  );
}

export interface FieldErrorProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Dòng thông báo lỗi xác thực gắn ngay bên dưới ô nhập, trình đọc màn hình tự đọc khi xuất hiện.
 */
export function FieldError({ id, className = '', children }: FieldErrorProps) {
  const ctx = useContext(FieldContext);
  const setHasError = ctx?.setHasError;
  const hasMessage = Boolean(children);

  useEffect(() => {
    setHasError?.(hasMessage);
    return () => {
      setHasError?.(false);
    };
  }, [setHasError, hasMessage]);

  if (!hasMessage) {
    return null;
  }

  return (
    <p
      id={id ?? ctx?.errorId}
      role="alert"
      className={`text-sm leading-relaxed text-danger ${className}`.trim()}
    >
      {children}
    </p>
  );
}
