'use client';

import { useState } from 'react';
import { AdminCreateWeddingTab } from '@/components/admin/AdminCreateWeddingTab';
import { AdminOrdersListTab } from '@/components/admin/AdminOrdersListTab';
import { AdminPricingTab } from '@/components/admin/AdminPricingTab';
import { AdminTemplatesTab } from '@/components/admin/AdminTemplatesTab';
import { AdminWeddingsListTab } from '@/components/admin/AdminWeddingsListTab';
import { ButtonLink, Card, Notice, SectionHeading, TabPanel, Tabs } from '@/components/ui';
import type { PricingPackageSpec } from '@/config/pricing-packages';
import type { OrderRecord, OrderStatus } from '@/types/order.types';
import type { TemplateRecord } from '@/types/template.types';
import type { WeddingRecord } from '@/types/wedding.types';

type AdminTabKey = 'create-wedding' | 'templates' | 'pricing' | 'weddings-list' | 'orders-list';

interface AdminDashboardClientProps {
  initialTemplates: TemplateRecord[];
  initialPricingPackages: PricingPackageSpec[];
  initialWeddings: WeddingRecord[];
  initialOrders: OrderRecord[];
  storageSource: 'supabase' | 'local';
  supabaseConfigured?: boolean;
  supabaseSchemaReady?: boolean;
}

/**
 * Giao diện Bảng điều khiển quản trị:
 * Điều phối 5 phân hệ (Khởi tạo thiệp mới, Quản lý Kho mẫu, Cấu hình Bảng giá chung,
 * Danh sách Thiệp đã xuất bản và Danh sách Yêu cầu đặt thiệp mới).
 */
export function AdminDashboardClient({
  initialTemplates,
  initialPricingPackages,
  initialWeddings,
  initialOrders,
  storageSource,
  supabaseConfigured = false,
  supabaseSchemaReady = true,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<AdminTabKey>('create-wedding');
  const [templates, setTemplates] = useState<TemplateRecord[]>(initialTemplates);
  const [pricingPackages, setPricingPackages] =
    useState<PricingPackageSpec[]>(initialPricingPackages);
  const [weddings, setWeddings] = useState<WeddingRecord[]>(initialWeddings);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [linkedOrder, setLinkedOrder] = useState<OrderRecord | null>(null);

  const [globalNotice, setGlobalNotice] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  async function refreshOverview() {
    try {
      const res = await fetch('/api/admin/overview');
      if (!res.ok) {
        return;
      }
      const data = (await res.json()) as {
        templates: TemplateRecord[];
        pricing_packages: PricingPackageSpec[];
        weddings: WeddingRecord[];
        orders: OrderRecord[];
      };
      setTemplates(data.templates);
      setPricingPackages(data.pricing_packages);
      setWeddings(data.weddings);
      setOrders(data.orders);
    } catch {
      // Giữ trạng thái hiện tại nếu làm mới thất bại
    }
  }

  async function handleChangeOrderStatus(orderId: string, nextStatus: OrderStatus) {
    setGlobalError(null);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status: nextStatus }),
      });
      if (!res.ok) {
        return;
      }
      setOrders((prev) =>
        prev.map((item) => (item.id === orderId ? { ...item, status: nextStatus } : item)),
      );
    } catch {
      setGlobalError('Không thể cập nhật trạng thái đơn hàng.');
    }
  }

  function handleStartCreateFromOrder(order: OrderRecord) {
    setLinkedOrder(order);
    setGlobalError(null);
    setGlobalNotice(
      `Đã điền sẵn mẫu "${order.template_name}", gói ${order.package_price_vnd.toLocaleString('vi-VN')} đ${
        order.custom_idea ? ' (kèm ý tưởng riêng)' : ''
      } và tên khách "${order.customer_name}" sang Form tạo thiệp.`,
    );
    setActiveTab('create-wedding');
  }

  async function handleDeleteOrder(order: OrderRecord): Promise<boolean> {
    setGlobalError(null);
    setGlobalNotice(null);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: order.id }),
      });
      const body = (await res.json()) as { deleted?: boolean; error?: string };
      if (!res.ok || !body.deleted) {
        setGlobalError(body.error || 'Chưa thể xóa yêu cầu đặt thiệp này.');
        return false;
      }
      setOrders((prev) => prev.filter((item) => item.id !== order.id));
      if (linkedOrder?.id === order.id) {
        setLinkedOrder(null);
      }
      setGlobalNotice(`Đã xóa yêu cầu đặt thiệp của "${order.customer_name}".`);
      return true;
    } catch {
      setGlobalError('Lỗi kết nối khi xóa yêu cầu đặt thiệp.');
      return false;
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Tiêu đề tổng quan bảng điều khiển */}
      <Card
        as="section"
        variant="surface"
        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl"
      >
        <div>
          <SectionHeading
            as="h1"
            eyebrow="Khu vực quản trị hệ thống"
            title="Bảng điều khiển quản lý thiệp cưới"
          />
          <p className="mt-1 text-sm text-site-muted">
            Chế độ lưu trữ hiện tại:{' '}
            {storageSource === 'supabase'
              ? 'Kết nối hệ thống trực tuyến'
              : 'Kho tạm cục bộ để thử nghiệm'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href="/admin/music" variant="secondary" size="md">
            Kho nhạc dùng chung
          </ButtonLink>
          <ButtonLink href="/admin/studio" variant="primary" size="md">
            Mở xưởng tạo mẫu mới
          </ButtonLink>
        </div>
      </Card>

      {supabaseConfigured && !supabaseSchemaReady && (
        <Notice variant="danger">
          Cảnh báo: Hệ thống lưu trữ dữ liệu chưa được khởi tạo đầy đủ nên các chỉnh sửa hiện tại chưa thể lưu vĩnh viễn khi tải lại trang. Vui lòng chạy bước khởi tạo hệ thống lưu trữ một lần rồi tải lại trang này.
        </Notice>
      )}

      {globalNotice && <Notice variant="success">{globalNotice}</Notice>}
      {globalError && <Notice variant="danger">{globalError}</Notice>}

      {/* Hàng nút chuyển phân hệ */}
      <Tabs
        value={activeTab}
        onChange={(tabId) => setActiveTab(tabId as AdminTabKey)}
        ariaLabel="Phân hệ quản trị"
        items={[
          { id: 'create-wedding', label: 'Khởi tạo thiệp mới' },
          { id: 'templates', label: 'Kho mẫu', badge: templates.length },
          { id: 'pricing', label: 'Bảng giá chung' },
          { id: 'weddings-list', label: 'Thiệp đã xuất bản', badge: weddings.length },
          { id: 'orders-list', label: 'Yêu cầu đặt thiệp', badge: orders.length },
        ]}
      >
        {/* TAB 1: FORM KHỞI TẠO THIỆP MỚI + QUẢN LÝ ALBUM ẢNH */}
        <TabPanel id="create-wedding">
          <AdminCreateWeddingTab
            templates={templates}
            pricingPackages={pricingPackages}
            linkedOrder={linkedOrder}
            onClearLinkedOrder={() => setLinkedOrder(null)}
            onCompleteLinkedOrder={handleChangeOrderStatus}
            onPublishedRefresh={refreshOverview}
            onNotice={setGlobalNotice}
            onError={setGlobalError}
          />
        </TabPanel>

        {/* TAB 2: QUẢN LÝ KHO MẪU (KHAI BÁO + GẠT ẨN/HIỆN, KHÔNG CÓ NÚT XÓA) */}
        <TabPanel id="templates">
          <AdminTemplatesTab
            templates={templates}
            onTemplatesChange={setTemplates}
            onRefreshOverview={refreshOverview}
            onNotice={setGlobalNotice}
            onError={setGlobalError}
          />
        </TabPanel>

        {/* TAB 3: CẤU HÌNH BẢNG GIÁ CHUNG */}
        <TabPanel id="pricing">
          <AdminPricingTab
            pricingPackages={pricingPackages}
            onPricingPackagesChange={setPricingPackages}
            onNotice={setGlobalNotice}
            onError={setGlobalError}
          />
        </TabPanel>

        {/* TAB 4: DANH SÁCH THIỆP ĐÃ XUẤT BẢN */}
        <TabPanel id="weddings-list">
          <AdminWeddingsListTab
            weddings={weddings}
            templates={templates}
            pricingPackages={pricingPackages}
            onWeddingsChange={setWeddings}
            onNotice={setGlobalNotice}
            onError={setGlobalError}
          />
        </TabPanel>

        {/* TAB 5: DANH SÁCH YÊU CẦU ĐẶT LÀM THIỆP MỚI */}
        <TabPanel id="orders-list">
          <AdminOrdersListTab
            orders={orders}
            pricingPackages={pricingPackages}
            onChangeOrderStatus={handleChangeOrderStatus}
            onStartCreateFromOrder={handleStartCreateFromOrder}
            onDeleteOrder={handleDeleteOrder}
          />
        </TabPanel>
      </Tabs>
    </div>
  );
}
