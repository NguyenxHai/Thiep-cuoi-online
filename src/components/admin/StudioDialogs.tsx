'use client';

import type { MobileQrModalState } from '@/components/admin/studio-api';
import { Button, ButtonLink, Dialog } from '@/components/ui';
import { copyTextToClipboard } from '@/utils/clipboard';

interface StudioDialogsProps {
  confirmAiOverwriteOpen: boolean;
  onCloseAiOverwrite: () => void;
  onConfirmAiOverwrite: () => void;
  confirmLeaveOpen: boolean;
  onCloseLeave: () => void;
  onConfirmLeave: () => void;
  mobileQrModal: MobileQrModalState | null;
  copiedPreviewUrl: boolean;
  onCopiedPreviewUrlChange: (copied: boolean) => void;
  onCloseMobileQr: () => void;
}

/**
 * Ba hộp thoại xác nhận và xem thử trên điện thoại trong Xưởng thiết kế mẫu thiệp.
 */
export function StudioDialogs({
  confirmAiOverwriteOpen,
  onCloseAiOverwrite,
  onConfirmAiOverwrite,
  confirmLeaveOpen,
  onCloseLeave,
  onConfirmLeave,
  mobileQrModal,
  copiedPreviewUrl,
  onCopiedPreviewUrlChange,
  onCloseMobileQr,
}: StudioDialogsProps) {
  return (
    <>
      {/* Hộp thoại xác nhận khi gọi tạo thiết kế mới đè lên cấu hình đã chỉnh sửa */}
      <Dialog
        open={confirmAiOverwriteOpen}
        onClose={onCloseAiOverwrite}
        title="Xác nhận tạo lại cấu hình thiết kế"
        description="Bạn đang có các thiết lập màu sắc, phông chữ hoặc bố cục hiện tại. Khi tiếp tục tạo phương án gợi ý mới, các tùy chỉnh hiện tại sẽ được thay thế bằng kết quả mới. Bạn có muốn tiếp tục?"
        maxWidthClassName="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="secondary" size="sm" onClick={onCloseAiOverwrite}>
              Giữ lại hiện tại
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={onConfirmAiOverwrite}>
              Tiếp tục tạo mới
            </Button>
          </div>
        }
      >
        <p className="text-xs leading-relaxed text-site-muted">
          Bạn vẫn có thể điều chỉnh lại màu sắc, phông chữ và thứ tự khối sau khi tạo xong.
        </p>
      </Dialog>

      {/* Hộp thoại xác nhận rời trang khi đang có thay đổi chưa lưu */}
      <Dialog
        open={confirmLeaveOpen}
        onClose={onCloseLeave}
        title="Bạn có thay đổi chưa được lưu"
        description="Nếu quay về danh sách kho mẫu ngay lúc này, các chỉnh sửa vừa thực hiện trong xưởng sẽ không được giữ lại. Bạn muốn ở lại lưu bản nháp hay rời đi?"
        maxWidthClassName="sm:max-w-md"
        footer={
          <div className="flex justify-end gap-2.5">
            <Button type="button" variant="secondary" size="sm" onClick={onCloseLeave}>
              Ở lại chỉnh tiếp
            </Button>
            <Button type="button" variant="danger" size="sm" onClick={onConfirmLeave}>
              Rời khỏi xưởng
            </Button>
          </div>
        }
      >
        <p className="text-xs leading-relaxed text-site-muted">
          Khuyến nghị lưu bản nháp trước khi rời khỏi xưởng nếu bạn muốn giữ lại tiến độ hiện tại.
        </p>
      </Dialog>

      {/* Hộp thoại hiển thị mã QR kiểm tra bản nháp trực tiếp trên điện thoại thật */}
      <Dialog
        open={Boolean(mobileQrModal)}
        onClose={onCloseMobileQr}
        title="Mở Bản Nháp Trên Điện Thoại Thật"
        description="Dùng camera điện thoại, Zalo hoặc Messenger quét mã QR bên dưới để trải nghiệm cảm giác cuộn trang, hiệu ứng chuyển động và nhạc nền trực tiếp mà không cần đăng nhập quản trị."
        maxWidthClassName="sm:max-w-md"
        footer={
          mobileQrModal ? (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={async () => {
                  const copied = await copyTextToClipboard(mobileQrModal.previewUrl);
                  onCopiedPreviewUrlChange(copied);
                }}
              >
                {copiedPreviewUrl ? 'Đã sao chép liên kết' : 'Sao chép liên kết'}
              </Button>

              <ButtonLink
                href={mobileQrModal.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
              >
                Mở cửa sổ xem thử
              </ButtonLink>

              <Button type="button" variant="primary" size="sm" onClick={onCloseMobileQr}>
                Đóng
              </Button>
            </div>
          ) : undefined
        }
      >
        {mobileQrModal && (
          <div className="space-y-4 text-center">
            <div className="mx-auto inline-flex rounded-2xl border border-site-line bg-site-surface p-3 shadow-xs">
              <img
                data-qr-image="true"
                src={mobileQrModal.qrDataUrl}
                alt={`Mã QR xem thử mẫu ${mobileQrModal.templateSlug}`}
                className="h-56 w-56 object-contain"
              />
            </div>

            <p className="text-xs font-medium text-site-accent-text">
              Liên kết có hiệu lực trong 30 phút và chỉ cho phép xem đúng bản mẫu này.
            </p>
          </div>
        )}
      </Dialog>
    </>
  );
}
