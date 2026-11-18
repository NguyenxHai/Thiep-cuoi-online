/**
 * Tiện ích tải ảnh mã QR về thiết bị để khách mở trực tiếp trong ứng dụng ngân hàng.
 */

function triggerAnchorDownload(href: string, fileName: string, openInNewTabOnFallback = false): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;
  if (openInNewTabOnFallback) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Chuyển đổi ảnh (đặc biệt định dạng SVG) sang PNG qua canvas để ứng dụng ngân hàng
 * trên điện thoại nhận diện trực tiếp từ Thư viện ảnh.
 */
function renderImageToPngBlob(imageUrl: string): Promise<Blob | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = 3;
        const width = (img.naturalWidth || 216) * scale;
        const height = (img.naturalHeight || 268) * scale;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob), 'image/png', 1);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

/**
 * Tải xuống tệp ảnh mã QR với tên tệp dễ nhớ (ví dụ: qr-nha-trai-1029384756.png).
 * Trả về true nếu khởi chạy tải thành công.
 */
export async function downloadQrImage(qrUrl: string, baseFileName: string): Promise<boolean> {
  if (!qrUrl || typeof document === 'undefined') {
    return false;
  }

  const safeBaseName = baseFileName.replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase();

  // Ưu tiên chuyển sang PNG sắc nét để app Ngân hàng quét được từ Thư viện ảnh
  const pngBlob = await renderImageToPngBlob(qrUrl);
  if (pngBlob) {
    const objectUrl = URL.createObjectURL(pngBlob);
    triggerAnchorDownload(objectUrl, `${safeBaseName}.png`);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
    return true;
  }

  // Dự phòng fetch blob trực tiếp nếu máy chủ ảnh cho phép
  try {
    const response = await fetch(qrUrl);
    if (response.ok) {
      const blob = await response.blob();
      const ext = blob.type.includes('png')
        ? 'png'
        : blob.type.includes('jpeg') || blob.type.includes('jpg')
          ? 'jpg'
          : 'png';
      const objectUrl = URL.createObjectURL(blob);
      triggerAnchorDownload(objectUrl, `${safeBaseName}.${ext}`);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
      return true;
    }
  } catch {
    // Rơi về tải trực tiếp theo liên kết gốc bên dưới
  }

  triggerAnchorDownload(qrUrl, `${safeBaseName}.png`, true);
  return true;
}
