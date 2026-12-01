'use client';

import { useState } from 'react';
import { Button, Card, Dialog, Field, Label, Notice, Select } from '@/components/ui';
import type { PricingPackageSpec } from '@/config/pricing-packages';
import type { OrderRecord, OrderStatus } from '@/types/order.types';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chưa tư vấn',
  contacted: 'Đã tư vấn',
  completed: 'Đã chốt',
  cancelled: 'Đã hủy',
};

interface AdminOrdersListTabProps {
  orders: OrderRecord[];
  pricingPackages: PricingPackageSpec[];
  onChangeOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onStartCreateFromOrder: (order: OrderRecord) => void;
  onDeleteOrder: (order: OrderRecord) => Promise<boolean>;
}

/**
 * Tab danh sách yêu cầu đặt làm thiệp mới gửi từ nút Đặt làm mẫu này.
 */
export function AdminOrdersListTab({
  orders,
  pricingPackages,
  onChangeOrderStatus,
  onStartCreateFromOrder,
  onDeleteOrder,
}: AdminOrdersListTabProps) {
  const [deleteConfirmOrder, setDeleteConfirmOrder] = useState<OrderRecord | null>(null);
  const [isDeletingOrder, setIsDeletingOrder] = useState(false);

  async function handleConfirmDeleteOrder() {
    if (!deleteConfirmOrder) {
      return;
    }
    setIsDeletingOrder(true);
    try {
      const ok = await onDeleteOrder(deleteConfirmOrder);
      if (ok) {
        setDeleteConfirmOrder(null);
      }
    } finally {
      setIsDeletingOrder(false);
    }
  }

  return (
    <>
      <Card variant="surface" className="rounded-3xl p-5 sm:p-8">
        <h2 className="font-siteSans text-xl font-semibold text-site-ink">
          Danh sách yêu cầu đặt làm thiệp mới
        </h2>
        <p className="mt-1 text-sm text-site-muted">
          Tổng hợp toàn bộ yêu cầu khách hàng gửi từ nút Đặt làm mẫu này kèm số Zalo liên hệ.
        </p>

        {orders.length === 0 ? (
          <Notice variant="info" className="mt-6 text-center">
            Chưa có đơn đặt làm thiệp nào được ghi nhận trong phiên hiện tại.
          </Notice>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-site-line bg-site-surface-soft">
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Khách hàng</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Số Zalo</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Mẫu chọn</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Gói</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Thời gian gửi</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Trạng thái xử lý</th>
                  <th className="px-3.5 py-3 font-semibold text-site-ink">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-site-line">
                {orders.map((order) => {
                  const matchedOrderPkg = pricingPackages.find((p) => p.code === order.package_type);
                  return (
                    <tr key={order.id}>
                      <td className="px-3.5 py-3.5 font-medium text-site-ink">
                        <div>{order.customer_name}</div>
                        {order.custom_idea && (
                          <p className="mt-1 max-w-[260px] text-xs font-normal leading-relaxed text-site-accent-text">
                            Ý tưởng riêng: {order.custom_idea}
                          </p>
                        )}
                      </td>
                      <td className="px-3.5 py-3.5 font-semibold text-site-accent-text">
                        {order.customer_zalo_phone}
                      </td>
                      <td className="px-3.5 py-3.5 text-site-ink">{order.template_name}</td>
                      <td className="px-3.5 py-3.5 text-site-ink">
                        <div className="font-semibold">
                          {matchedOrderPkg?.name ?? order.package_type}
                        </div>
                        <div className="text-xs text-site-muted tabular-nums">
                          {order.package_price_vnd.toLocaleString('vi-VN')} đ
                        </div>
                      </td>
                      <td className="px-3.5 py-3.5 text-site-muted">
                        {new Date(order.created_at).toLocaleString('vi-VN', {
                          timeZone: 'Asia/Ho_Chi_Minh',
                        })}
                      </td>
                      <td className="px-3.5 py-3.5">
                        <Field>
                          <Label className="sr-only">Trạng thái đơn hàng</Label>
                          <Select
                            value={order.status}
                            onChange={(e) =>
                              onChangeOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="h-9 min-w-[140px] text-xs"
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
                              <option key={key} value={key}>
                                {label}
                              </option>
                            ))}
                          </Select>
                        </Field>
                      </td>
                      <td className="px-3.5 py-3.5">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onStartCreateFromOrder(order)}
                          >
                            Khởi tạo thiệp ngay
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteConfirmOrder(order)}
                          >
                            Xóa
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Hộp thoại xác nhận xóa yêu cầu đặt thiệp */}
      <Dialog
        open={Boolean(deleteConfirmOrder)}
        onClose={() => {
          if (!isDeletingOrder) {
            setDeleteConfirmOrder(null);
          }
        }}
        closeOnBackdropClick={!isDeletingOrder}
        title="Xác nhận xóa yêu cầu đặt thiệp"
        description={
          deleteConfirmOrder
            ? `Bạn có chắc muốn xóa yêu cầu của ${deleteConfirmOrder.customer_name} (${deleteConfirmOrder.customer_zalo_phone})?`
            : undefined
        }
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={isDeletingOrder}
              onClick={() => setDeleteConfirmOrder(null)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={isDeletingOrder}
              loadingLabel="Đang xóa..."
              onClick={handleConfirmDeleteOrder}
            >
              Xác nhận xóa
            </Button>
          </div>
        }
      >
        <Notice variant="warning">
          Yêu cầu này sẽ bị xóa khỏi danh sách đặt thiệp mới. Thiệp cưới đã xuất bản (nếu có) không bị ảnh hưởng.
        </Notice>
      </Dialog>
    </>
  );
}
