/**
 * Tiện ích sao chép văn bản an toàn trên mọi trình duyệt, bao gồm Webview đời cũ và môi trường HTTP.
 */

/**
 * Sao chép chuỗi văn bản vào bộ nhớ tạm.
 * Thử API chuẩn trước; nếu bị chặn hoặc không khả dụng sẽ dùng thẻ textarea ẩn kèm document.execCommand('copy').
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) {
    return false;
  }

  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Tiếp tục dùng cơ chế dự phòng bên dưới nếu Webview hoặc HTTP chặn clipboard API
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.contentEditable = 'true';
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  textarea.style.fontSize = '16px';

  document.body.appendChild(textarea);

  let copied = false;
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }

  return copied;
}
