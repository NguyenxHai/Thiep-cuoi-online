'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  resolveEffectiveWeddingPackageType,
  type PricingPackageSpec,
  type PricingPackageType,
} from '@/config/pricing-packages';
import type { OrderRecord, OrderStatus } from '@/types/order.types';
import type { TemplateRecord, TemplateStyleCategory } from '@/types/template.types';
import type { AlbumPhoto, WeddingRecord } from '@/types/wedding.types';
import { copyTextToClipboard } from '@/utils/clipboard';
import {
  extractEndTimeValue,
  formatCeremonyTimeRange,
  splitDateTimeLocalValue,
  toDateTimeLocalValue,
} from '@/utils/date-calendar';
import { AlbumManagerField } from '@/components/shared/AlbumManagerField';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { OgImageUploaderField } from '@/components/shared/OgImageUploaderField';
import { VideoManagerField, type VideoManagerValue } from '@/components/shared/VideoManagerField';
import { DEFAULT_WEDDING_MUSIC_TRACK } from '@/config/wedding-music-library';

type AdminTabKey = 'create-wedding' | 'templates' | 'pricing' | 'weddings-list' | 'orders-list';

const STYLE_LABELS: Record<TemplateStyleCategory, string> = {
  modern: 'Hiện đại',
  traditional: 'Truyền thống',
  chibi: 'Chibi',
  minimalist: 'Tối giản',
};

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chưa tư vấn',
  contacted: 'Đã tư vấn',
  completed: 'Đã chốt',
  cancelled: 'Đã hủy',
};

interface AdminDashboardClientProps {
  initialTemplates: TemplateRecord[];
  initialPricingPackages: PricingPackageSpec[];
  initialWeddings: WeddingRecord[];
  initialOrders: OrderRecord[];
  storageSource: 'supabase' | 'local';
  supabaseConfigured?: boolean;
  supabaseSchemaReady?: boolean;
}

interface PublishedWeddingOutcome {
  slug: string;
  passcode: string;
  wedding_url: string;
}

/**
 * Giao diện Bảng điều khiển Admin cục bộ (chỉ chạy trên localhost).
 * Gồm 5 phân hệ: Khởi tạo thiệp mới + Album kéo thả, Quản lý Kho mẫu, Cấu hình Bảng giá chung,
 * Danh sách Thiệp đã xuất bản và Danh sách Đơn đặt làm thiệp mới.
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
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabKey>('create-wedding');
  const [templates, setTemplates] = useState<TemplateRecord[]>(initialTemplates);
  const [pricingPackages, setPricingPackages] = useState<PricingPackageSpec[]>(initialPricingPackages);
  const [weddings, setWeddings] = useState<WeddingRecord[]>(initialWeddings);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [linkedOrder, setLinkedOrder] = useState<OrderRecord | null>(null);

  const [globalNotice, setGlobalNotice] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // ---------------- STATE TAB 1: KHỞI TẠO THIỆP MỚI ----------------
  const activeTemplates = templates.filter((t) => t.status === 'published');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    activeTemplates[0]?.id ?? templates[0]?.id ?? '',
  );
  const [selectedPackageType, setSelectedPackageType] = useState<PricingPackageType>('basic');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [groomFullName, setGroomFullName] = useState('');
  const [groomShortName, setGroomShortName] = useState('');
  const [groomFatherName, setGroomFatherName] = useState('');
  const [groomMotherName, setGroomMotherName] = useState('');
  const [groomFamilyAddress, setGroomFamilyAddress] = useState('');
  const [brideFullName, setBrideFullName] = useState('');
  const [brideShortName, setBrideShortName] = useState('');
  const [brideFatherName, setBrideFatherName] = useState('');
  const [brideMotherName, setBrideMotherName] = useState('');
  const [brideFamilyAddress, setBrideFamilyAddress] = useState('');

  const [groomSolarDate, setGroomSolarDate] = useState('2026-12-20');
  const [groomLunarDate, setGroomLunarDate] = useState('Ngày 12 tháng 11 năm Bính Ngọ');
  const [groomTimeRange, setGroomTimeRange] = useState('11:00 - 13:30');
  const [groomVenueName, setGroomVenueName] = useState('');
  const [groomAddress, setGroomAddress] = useState('');
  const [groomMapUrl, setGroomMapUrl] = useState('');

  const [brideSolarDate, setBrideSolarDate] = useState('2026-12-20');
  const [brideLunarDate, setBrideLunarDate] = useState('Ngày 12 tháng 11 năm Bính Ngọ');
  const [brideTimeRange, setBrideTimeRange] = useState('09:00 - 11:00');
  const [brideVenueName, setBrideVenueName] = useState('');
  const [brideAddress, setBrideAddress] = useState('');
  const [brideMapUrl, setBrideMapUrl] = useState('');

  const [musicTitle, setMusicTitle] = useState(DEFAULT_WEDDING_MUSIC_TRACK.title);
  const [musicUrl, setMusicUrl] = useState(DEFAULT_WEDDING_MUSIC_TRACK.url);
  const [invitationQuote, setInvitationQuote] = useState('');
  const [groomBankName, setGroomBankName] = useState('');
  const [groomAccountNumber, setGroomAccountNumber] = useState('');
  const [groomAccountHolder, setGroomAccountHolder] = useState('');
  const [brideBankName, setBrideBankName] = useState('');
  const [brideAccountNumber, setBrideAccountNumber] = useState('');
  const [brideAccountHolder, setBrideAccountHolder] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [albumPhotos, setAlbumPhotos] = useState<AlbumPhoto[]>([]);
  const [customDesignIdea, setCustomDesignIdea] = useState('');
  const [videoValue, setVideoValue] = useState<VideoManagerValue>({
    video_url: null,
    video_title: 'Khoảnh khắc đáng nhớ',
    video_duration_seconds: null,
  });
  const [isPublishingWedding, setIsPublishingWedding] = useState(false);
  const [publishedOutcome, setPublishedOutcome] = useState<PublishedWeddingOutcome | null>(null);
  const [copiedHandover, setCopiedHandover] = useState(false);

  // ---------------- STATE HỘP THOẠI GẮN VIDEO / ĐỔI GÓI TRÊN THIỆP ĐÃ XUẤT BẢN ----------------
  const [editingVideoWedding, setEditingVideoWedding] = useState<WeddingRecord | null>(null);
  const [modalPackageType, setModalPackageType] = useState<PricingPackageType>('vip');
  const [modalCustomIdea, setModalCustomIdea] = useState('');
  const [modalVideoValue, setModalVideoValue] = useState<VideoManagerValue>({
    video_url: null,
    video_title: 'Khoảnh khắc đáng nhớ',
    video_duration_seconds: null,
  });
  const [isSavingModalVideo, setIsSavingModalVideo] = useState(false);

  // ---------------- STATE TAB 2: QUẢN LÝ KHO MẪU ----------------
  const [tplName, setTplName] = useState('');
  const [tplSlug, setTplSlug] = useState('');
  const [tplStyle, setTplStyle] = useState<TemplateStyleCategory>('modern');
  const [tplDescription, setTplDescription] = useState('');
  const [tplThumbUrl, setTplThumbUrl] = useState('/assets/weddings/phuong-huan/cover.svg');
  const [tplPrimaryColor, setTplPrimaryColor] = useState('#8C3B4A');
  const [tplSecondaryColor, setTplSecondaryColor] = useState('#F8ECEE');
  const [tplBgColor, setTplBgColor] = useState('#FFFDFD');
  const [tplTextColor, setTplTextColor] = useState('#2D2426');
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  // ---------------- STATE TAB 3: CẤU HÌNH BẢNG GIÁ CHUNG ----------------
  const initialBasic =
    initialPricingPackages.find((p) => p.code === 'basic') ?? initialPricingPackages[0];
  const initialPremium =
    initialPricingPackages.find((p) => p.code === 'premium') ?? initialPricingPackages[1];
  const initialVip =
    initialPricingPackages.find((p) => p.code === 'vip') ?? initialPricingPackages[2];

  const [basicName, setBasicName] = useState(initialBasic?.name ?? 'Gói Cơ bản');
  const [basicPrice, setBasicPrice] = useState(String(initialBasic?.price_vnd ?? 199000));
  const [basicMaxPhotos, setBasicMaxPhotos] = useState(
    String(initialBasic?.max_album_photos ?? 10),
  );
  const [basicSummary, setBasicSummary] = useState(initialBasic?.summary ?? '');
  const [basicHighlights, setBasicHighlights] = useState(
    (initialBasic?.highlights ?? []).join('\n'),
  );

  const [premiumName, setPremiumName] = useState(initialPremium?.name ?? 'Gói Nâng cao');
  const [premiumPrice, setPremiumPrice] = useState(String(initialPremium?.price_vnd ?? 399000));
  const [premiumMaxPhotos, setPremiumMaxPhotos] = useState(
    String(initialPremium?.max_album_photos ?? 30),
  );
  const [premiumSummary, setPremiumSummary] = useState(initialPremium?.summary ?? '');
  const [premiumHighlights, setPremiumHighlights] = useState(
    (initialPremium?.highlights ?? []).join('\n'),
  );

  const [vipName, setVipName] = useState(initialVip?.name ?? 'Gói Premium');
  const [vipPrice, setVipPrice] = useState(String(initialVip?.price_vnd ?? 799000));
  const [vipSummary, setVipSummary] = useState(initialVip?.summary ?? '');
  const [vipHighlights, setVipHighlights] = useState(
    (initialVip?.highlights ?? []).join('\n'),
  );
  const [isSavingPricing, setIsSavingPricing] = useState(false);

  const selectedPackageSpec =
    pricingPackages.find((p) => p.code === selectedPackageType) ?? pricingPackages[0];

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

  async function handlePublishWedding(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGlobalError(null);
    setGlobalNotice(null);
    setPublishedOutcome(null);
    setIsPublishingWedding(true);

    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_id: selectedTemplateId,
          package_type: selectedPackageType,
          customer_name: customerName,
          customer_phone: customerPhone,
          groom_full_name: groomFullName,
          groom_short_name: groomShortName,
          groom_father_name: groomFatherName,
          groom_mother_name: groomMotherName,
          groom_family_address: groomFamilyAddress,
          bride_full_name: brideFullName,
          bride_short_name: brideShortName,
          bride_father_name: brideFatherName,
          bride_mother_name: brideMotherName,
          bride_family_address: brideFamilyAddress,
          groom_solar_date: groomSolarDate,
          groom_lunar_date: groomLunarDate,
          groom_time_range: groomTimeRange,
          groom_venue_name: groomVenueName,
          groom_address: groomAddress,
          groom_map_url: groomMapUrl,
          bride_solar_date: brideSolarDate,
          bride_lunar_date: brideLunarDate,
          bride_time_range: brideTimeRange,
          bride_venue_name: brideVenueName,
          bride_address: brideAddress,
          bride_map_url: brideMapUrl,
          music_title: musicTitle,
          music_url: musicUrl,
          invitation_quote: invitationQuote,
          groom_bank_name: groomBankName,
          groom_account_number: groomAccountNumber,
          groom_account_holder: groomAccountHolder,
          bride_bank_name: brideBankName,
          bride_account_number: brideAccountNumber,
          bride_account_holder: brideAccountHolder,
          og_image_url: ogImageUrl.trim() || null,
          album_urls: albumPhotos,
          custom_design_idea: customDesignIdea.trim() || null,
          ...(selectedPackageType === 'vip'
            ? {
                video_url: videoValue.video_url,
                video_title: videoValue.video_title.trim() || null,
                video_duration_seconds: videoValue.video_duration_seconds,
              }
            : {}),
        }),
      });

      const body = (await res.json()) as {
        slug?: string;
        passcode?: string;
        wedding_url?: string;
        error?: string;
      };

      if (!res.ok || !body.slug || !body.passcode) {
        setGlobalError(body.error || 'Chưa thể xuất bản thiệp cưới.');
        return;
      }

      setPublishedOutcome({
        slug: body.slug,
        passcode: body.passcode,
        wedding_url: body.wedding_url || `/${body.slug}`,
      });
      if (linkedOrder) {
        await handleChangeOrderStatus(linkedOrder.id, 'completed');
        setLinkedOrder(null);
      }
      setGlobalNotice('Đã xuất bản thiệp cưới thành công.');
      await refreshOverview();
    } catch {
      setGlobalError('Lỗi kết nối khi xuất bản thiệp.');
    } finally {
      setIsPublishingWedding(false);
    }
  }

  async function handleCopyHandoverInfo(outcome: PublishedWeddingOutcome) {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const fullUrl = `${origin}${outcome.wedding_url}`;
    const portalUrl = `${origin}/quan-ly/${outcome.slug}`;
    const text = `Link thiệp cưới của bạn: ${fullUrl}\nLink tự chỉnh sửa & xem khách tham dự: ${portalUrl}\nMã PIN bảo mật quản lý (6 số): ${outcome.passcode}`;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedHandover(true);
      setTimeout(() => setCopiedHandover(false), 2500);
    }
  }

  async function handleCreateTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGlobalError(null);
    setGlobalNotice(null);
    setIsSavingTemplate(true);

    try {
      const res = await fetch('/api/admin/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tplName,
          slug: tplSlug,
          style_category: tplStyle,
          description: tplDescription,
          thumbnail_url: tplThumbUrl,
          primary_color: tplPrimaryColor,
          secondary_color: tplSecondaryColor,
          background_color: tplBgColor,
          text_color: tplTextColor,
          status: 'published',
        }),
      });

      const body = (await res.json()) as { template?: TemplateRecord; error?: string };
      if (!res.ok || !body.template) {
        setGlobalError(body.error || 'Không thể khai báo mẫu thiệp.');
        return;
      }

      setTplName('');
      setTplSlug('');
      setTplDescription('');
      setGlobalNotice(`Đã khai báo mẫu "${body.template.name}" vào Kho mẫu.`);
      await refreshOverview();
    } catch {
      setGlobalError('Không thể kết nối máy chủ khi khai báo mẫu.');
    } finally {
      setIsSavingTemplate(false);
    }
  }

  async function handleToggleTemplateStatus(template: TemplateRecord) {
    setGlobalError(null);
    setGlobalNotice(null);

    const nextStatus = template.status === 'published' ? 'archived' : 'published';

    try {
      const res = await fetch('/api/admin/templates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: template.id,
          status: nextStatus,
        }),
      });
      const body = (await res.json()) as { template?: TemplateRecord; error?: string };
      if (!res.ok || !body.template) {
        setGlobalError(body.error || 'Không thể thay đổi trạng thái mẫu.');
        return;
      }

      setTemplates((prev) =>
        prev.map((item) => (item.id === template.id ? body.template! : item)),
      );
      setGlobalNotice(
        body.template.status === 'published'
          ? `Đã bật hiển thị mẫu "${body.template.name}" trên trang chủ.`
          : `Đã ẩn mẫu "${body.template.name}" khỏi trang chủ (thiệp của khách cũ vẫn hoạt động bình thường).`,
      );
    } catch {
      setGlobalError('Không thể cập nhật trạng thái mẫu.');
    }
  }

  async function handleCloneTemplate(template: TemplateRecord) {
    setGlobalError(null);
    setGlobalNotice(null);

    try {
      const res = await fetch('/api/admin/templates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: template.id,
          action: 'clone',
        }),
      });
      const body = (await res.json()) as { template?: TemplateRecord; error?: string };
      if (!res.ok || !body.template) {
        setGlobalError(body.error || 'Không thể nhân bản mẫu thiệp.');
        return;
      }

      setTemplates((prev) => [...prev, body.template!]);
      setGlobalNotice(`Đã nhân bản thành bản nháp mới "${body.template.name}".`);
    } catch {
      setGlobalError('Không thể kết nối máy chủ khi nhân bản mẫu.');
    }
  }

  async function handleSavePricingPackage(packageType: PricingPackageType) {
    setGlobalError(null);
    setGlobalNotice(null);
    setIsSavingPricing(true);

    const payload =
      packageType === 'basic'
        ? {
            package_type: 'basic' as const,
            name: basicName,
            price_vnd: Number.parseInt(basicPrice, 10) || 0,
            max_album_photos: Math.max(1, Number.parseInt(basicMaxPhotos, 10) || 10),
            retention_months: null,
            summary: basicSummary,
            highlights: basicHighlights
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
          }
        : packageType === 'premium'
          ? {
              package_type: 'premium' as const,
              name: premiumName,
              price_vnd: Number.parseInt(premiumPrice, 10) || 0,
              max_album_photos: Math.max(1, Number.parseInt(premiumMaxPhotos, 10) || 30),
              retention_months: null,
              summary: premiumSummary,
              highlights: premiumHighlights
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            }
          : {
              package_type: 'vip' as const,
              name: vipName,
              price_vnd: Number.parseInt(vipPrice, 10) || 0,
              max_album_photos: null,
              retention_months: null,
              summary: vipSummary,
              highlights: vipHighlights
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            };

    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as {
        pricing_packages?: PricingPackageSpec[];
        warning?: string;
        error?: string;
      };
      if (!res.ok || !body.pricing_packages) {
        setGlobalError(body.error || 'Chưa thể lưu cấu hình bảng giá.');
        return;
      }

      setPricingPackages(body.pricing_packages);
      setGlobalNotice(body.warning || 'Đã cập nhật Bảng giá chung và đồng bộ sang trang chủ.');
    } catch {
      setGlobalError('Lỗi kết nối khi lưu bảng giá.');
    } finally {
      setIsSavingPricing(false);
    }
  }

  function handleOpenWeddingVideoModal(wedding: WeddingRecord) {
    const effectivePkg = resolveEffectiveWeddingPackageType(
      wedding.package_type,
      wedding.custom_config,
    );
    setEditingVideoWedding(wedding);
    setModalPackageType(effectivePkg);
    setModalCustomIdea(wedding.custom_config?.custom_design_idea || '');
    setModalVideoValue({
      video_url: wedding.custom_config?.video_url || null,
      video_title: wedding.custom_config?.video_title || 'Khoảnh khắc đáng nhớ',
      video_duration_seconds: wedding.custom_config?.video_duration_seconds ?? null,
    });
  }

  async function handleSaveWeddingVideoModal() {
    if (!editingVideoWedding) {
      return;
    }
    setGlobalError(null);
    setGlobalNotice(null);
    setIsSavingModalVideo(true);

    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingVideoWedding.id,
          package_type: modalPackageType,
          custom_design_idea: modalCustomIdea.trim() || null,
          video_url: modalPackageType === 'vip' ? modalVideoValue.video_url : null,
          video_title:
            modalPackageType === 'vip' ? modalVideoValue.video_title.trim() || null : null,
          video_duration_seconds:
            modalPackageType === 'vip' ? modalVideoValue.video_duration_seconds : null,
        }),
      });

      const body = (await res.json()) as { wedding?: WeddingRecord; error?: string };
      if (!res.ok || !body.wedding) {
        setGlobalError(body.error || 'Chưa thể cập nhật gói dịch vụ và video cho thiệp.');
        return;
      }

      setWeddings((prev) =>
        prev.map((item) => (item.id === body.wedding!.id ? body.wedding! : item)),
      );
      setGlobalNotice('Đã cập nhật cấu hình gói và video cho thiệp.');
      setEditingVideoWedding(null);
    } catch {
      setGlobalError('Lỗi kết nối khi lưu video cho thiệp.');
    } finally {
      setIsSavingModalVideo(false);
    }
  }

  async function handleToggleWeddingActive(wedding: WeddingRecord) {
    setGlobalError(null);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: wedding.id, is_active: !wedding.is_active }),
      });
      if (!res.ok) {
        return;
      }
      setWeddings((prev) =>
        prev.map((item) =>
          item.id === wedding.id ? { ...item, is_active: !item.is_active } : item,
        ),
      );
    } catch {
      setGlobalError('Không thể cập nhật trạng thái thiệp.');
    }
  }

  async function handleCleanupWeddingStorage(wedding: WeddingRecord) {
    setGlobalError(null);
    setGlobalNotice(null);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: wedding.slug }),
      });
      const body = (await res.json()) as { deleted_files?: number; error?: string };
      if (!res.ok) {
        setGlobalError(body.error || 'Chưa thể dọn thư mục tệp của thiệp cưới này.');
        return;
      }
      setGlobalNotice(
        `Đã dọn sạch ${body.deleted_files ?? 0} tệp ảnh và nhạc dư thừa trong kho lưu trữ ảnh của thiệp.`,
      );
    } catch {
      setGlobalError('Lỗi kết nối khi dọn thư mục lưu trữ.');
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
    const matchedTemplate =
      templates.find((t) => t.id === order.template_id) ??
      templates.find((t) => t.slug === order.template_slug) ??
      templates[0];

    if (matchedTemplate) {
      setSelectedTemplateId(matchedTemplate.id);
    }
    setSelectedPackageType(order.package_type);
    setCustomerName(order.customer_name);
    setCustomerPhone(order.customer_zalo_phone);
    setCustomDesignIdea(order.custom_idea || '');
    setGroomFullName(order.customer_name);
    setGroomShortName(order.customer_name.split(' ').slice(-2).join(' ') || order.customer_name);
    setLinkedOrder(order);
    setPublishedOutcome(null);
    setGlobalError(null);
    setGlobalNotice(
      `Đã điền sẵn mẫu "${order.template_name}", gói ${order.package_price_vnd.toLocaleString('vi-VN')} đ${
        order.custom_idea ? ' (kèm ý tưởng riêng)' : ''
      } và tên khách "${order.customer_name}" sang Form tạo thiệp.`,
    );
    setActiveTab('create-wedding');
  }

  async function handleAdminLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.refresh();
  }

  const tabs: Array<{ key: AdminTabKey; label: string }> = [
    { key: 'create-wedding', label: 'Khởi tạo thiệp mới' },
    { key: 'templates', label: `Kho mẫu (${templates.length})` },
    { key: 'pricing', label: 'Bảng giá chung' },
    { key: 'weddings-list', label: `Thiệp đã xuất bản (${weddings.length})` },
    { key: 'orders-list', label: `Danh sách Yêu cầu đặt thiệp (${orders.length})` },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Tiêu đề tổng quan bảng điều khiển */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/10 bg-white px-6 py-5 shadow-xs">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8C3B4A]">
            Khu Vực Quản Trị Hệ Thống
          </p>
          <h1
            className="mt-1 text-2xl font-semibold sm:text-3xl"
            style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
          >
            Bảng Điều Khiển Quản Lý Thiệp Cưới
          </h1>
          <p className="mt-1 text-xs text-[#2D2426]/65">
            Chế độ lưu trữ hiện tại:{' '}
            {storageSource === 'supabase' ? 'Kết nối hệ thống trực tuyến' : 'Kho tạm cục bộ để thử nghiệm'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/studio"
            className="rounded-full bg-[#8C3B4A] px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Mở Xưởng Tạo Mẫu Mới
          </Link>
        </div>
      </section>

        {/* Hàng nút chuyển phân hệ */}
        <nav className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                aria-pressed={isSelected}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold transition ${isSelected
                  ? 'bg-[#8C3B4A] text-white shadow-xs'
                  : 'border border-black/15 bg-white text-[#2D2426] hover:border-[#8C3B4A]'
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {supabaseConfigured && !supabaseSchemaReady && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs leading-relaxed text-red-800">
            Cảnh báo: Hệ thống lưu trữ dữ liệu chưa được khởi tạo đầy đủ nên các chỉnh sửa hiện tại chưa thể lưu vĩnh viễn khi tải lại trang. Vui lòng chạy bước khởi tạo hệ thống lưu trữ một lần rồi tải lại trang này.
          </div>
        )}

        {globalNotice && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-xs font-medium text-emerald-900">
            {globalNotice}
          </div>
        )}
        {globalError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-xs font-medium text-red-700">
            {globalError}
          </div>
        )}

        {/* TAB 1: FORM KHỞI TẠO THIỆP MỚI + QUẢN LÝ ALBUM ẢNH */}
        {activeTab === 'create-wedding' && (
          <form
            onSubmit={handlePublishWedding}
            className="space-y-8 rounded-3xl border border-black/10 bg-white p-6 shadow-xs sm:p-8"
          >
            <div className="border-b border-black/10 pb-4">
              <h2
                className="text-xl font-semibold sm:text-2xl"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Khởi Tạo &amp; Xuất Bản Thiệp Cưới Mới
              </h2>
              <p className="mt-1 text-xs text-[#2D2426]/70">
                Khi bấm Xuất bản, hệ thống tự sinh đường dẫn riêng không trùng lặp và một mã PIN bảo mật 6 số.
              </p>
              {linkedOrder && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#8C3B4A]/25 bg-[#FFF9FA] px-4 py-2.5 text-xs">
                  <span>
                    Đang tạo thiệp từ yêu cầu của <strong>{linkedOrder.customer_name}</strong> (Zalo:{' '}
                    <strong>{linkedOrder.customer_zalo_phone}</strong>)
                  </span>
                  <button
                    type="button"
                    onClick={() => setLinkedOrder(null)}
                    className="font-semibold text-[#8C3B4A] underline"
                  >
                    Hủy liên kết đơn
                  </button>
                </div>
              )}
            </div>

            {publishedOutcome && (
              <div className="rounded-2xl border border-[#8C3B4A]/30 bg-[#FFF9FA] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C3B4A]">
                  Đã xuất bản thiệp cưới hoàn chỉnh
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-white p-3.5">
                    <p className="text-[11px] text-[#2D2426]/65">Trạng thái thiệp</p>
                    <p className="mt-1 text-sm font-semibold text-[#8C3B4A]">
                      Sẵn sàng gửi tới khách mời
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-3.5">
                    <p className="text-[11px] text-[#2D2426]/65">Mã PIN bảo mật (6 số)</p>
                    <p className="mt-1 text-lg font-bold tracking-[0.25em] text-[#2D2426]">
                      {publishedOutcome.passcode}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={publishedOutcome.wedding_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-[#8C3B4A] px-5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                  >
                    Mở xem thiệp vừa xuất bản
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyHandoverInfo(publishedOutcome)}
                    className="rounded-full border border-[#8C3B4A] bg-white px-5 py-2 text-xs font-semibold text-[#8C3B4A]"
                  >
                    {copiedHandover ? 'Đã sao chép thông tin bàn giao' : 'Sao chép liên kết và mã PIN'}
                  </button>
                </div>
              </div>
            )}

            {/* Chọn mẫu & gói */}
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#2D2426]">
                  Chọn mẫu giao diện áp dụng
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                >
                  {templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} ({STYLE_LABELS[tpl.style_category]}
                      {tpl.status === 'draft'
                        ? ' - Bản nháp'
                        : tpl.status === 'archived'
                          ? ' - Đang ẩn'
                          : ''})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2426]">
                  Chọn gói dịch vụ áp dụng
                </label>
                <select
                  value={selectedPackageType}
                  onChange={(e) => setSelectedPackageType(e.target.value as PricingPackageType)}
                  className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                >
                  {pricingPackages.map((pkg) => (
                    <option key={pkg.code} value={pkg.code}>
                      {pkg.name} ({pkg.price_display}) - {pkg.photo_limit_label} -{' '}
                      {pkg.retention_label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Thông tin khách hàng (bắt buộc tối thiểu để xuất bản nhanh) */}
            <div className="rounded-2xl border border-[#8C3B4A]/20 bg-[#FFF9FA] p-4 sm:p-5">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-[#8C3B4A]">
                  Thông tin khách hàng (Chỉ cần mục này để xuất bản ngay)
                </h3>
                <p className="mt-0.5 text-xs text-[#2D2426]/70">
                  Sau khi xuất bản, bạn gửi đường dẫn quản lý và mã PIN 6 số để khách tự điền đầy đủ thông tin cưới.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#2D2426]">
                    Họ tên khách hàng
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="VD: Nguyễn Văn Huấn"
                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2D2426]">
                    Số điện thoại / Zalo khách hàng
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={6}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="VD: 0912345678"
                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                  />
                </div>
              </div>
            </div>

            {/* Tùy biến theo ý tưởng riêng & Video kỷ niệm <30s cho Gói Premium (799k) */}
            {selectedPackageType === 'vip' && (
              <div className="space-y-4 rounded-2xl border border-[#8C3B4A]/30 bg-[#FFF9FA] p-4 sm:p-5">
                <div>
                  <h3 className="text-sm font-semibold text-[#8C3B4A]">
                    Yêu cầu thiết kế riêng &amp; Video kỷ niệm (&lt;30s)
                  </h3>
                  <p className="mt-0.5 text-xs text-[#2D2426]/70">
                    Gói Premium hỗ trợ số lượng ảnh cưới tùy chọn không giới hạn và 1 video dưới 30 giây gắn phía trên phần lời chúc.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2D2426]">
                    Ghi chú ý tưởng làm thiệp theo yêu cầu (tùy chọn)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={customDesignIdea}
                    onChange={(e) => setCustomDesignIdea(e.target.value)}
                    placeholder="Ghi chú số lượng ảnh dự kiến, phong cách màu sắc, yêu cầu đặc biệt từ khách..."
                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                </div>

                <VideoManagerField
                  weddingSlug={`${groomShortName || customerName || 'wedding'}-${brideShortName || 'vip'}`}
                  value={videoValue}
                  onChange={setVideoValue}
                />
              </div>
            )}

            {/* Thông tin chi tiết thiệp (Không bắt buộc - khách tự điền sau bằng mã PIN) */}
            <details className="rounded-2xl border border-black/10 bg-[#FAF8F5]/50 p-4 sm:p-5">
              <summary className="cursor-pointer select-none text-sm font-semibold text-[#2D2426]">
                Thông tin chi tiết thiệp (Tùy chọn — bỏ qua nếu để khách tự điền)
              </summary>
              <div className="mt-5 space-y-6">
            {/* Thông tin Chú rể & Cô dâu */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-black/10 bg-[#FAF8F5] p-4">
                <h3 className="text-sm font-semibold text-[#8C3B4A]">Thông tin Chú rể &amp; Nhà Trai</h3>
                <input
                  type="text"
                  value={groomFullName}
                  onChange={(e) => setGroomFullName(e.target.value)}
                  placeholder="Họ tên đầy đủ chú rể (VD: Nguyễn Văn Huấn)"
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="text"
                  value={groomShortName}
                  onChange={(e) => setGroomShortName(e.target.value)}
                  placeholder="Tên gọi ngắn dùng tạo đường dẫn (VD: Văn Huấn)"
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={groomFatherName}
                    onChange={(e) => setGroomFatherName(e.target.value)}
                    placeholder="Tên thân phụ (Ông...)"
                    className="w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                  <input
                    type="text"
                    value={groomMotherName}
                    onChange={(e) => setGroomMotherName(e.target.value)}
                    placeholder="Tên thân mẫu (Bà...)"
                    className="w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                </div>
                <input
                  type="text"
                  value={groomFamilyAddress}
                  onChange={(e) => setGroomFamilyAddress(e.target.value)}
                  placeholder="Địa chỉ gia đình Nhà Trai"
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
              </div>

              <div className="space-y-3 rounded-2xl border border-black/10 bg-[#FAF8F5] p-4">
                <h3 className="text-sm font-semibold text-[#8C3B4A]">Thông tin Cô dâu &amp; Nhà Gái</h3>
                <input
                  type="text"
                  value={brideFullName}
                  onChange={(e) => setBrideFullName(e.target.value)}
                  placeholder="Họ tên đầy đủ cô dâu (VD: Lê Thu Phương)"
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="text"
                  value={brideShortName}
                  onChange={(e) => setBrideShortName(e.target.value)}
                  placeholder="Tên gọi ngắn dùng tạo đường dẫn (VD: Thu Phương)"
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8C3B4A]"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={brideFatherName}
                    onChange={(e) => setBrideFatherName(e.target.value)}
                    placeholder="Tên thân phụ (Ông...)"
                    className="w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                  <input
                    type="text"
                    value={brideMotherName}
                    onChange={(e) => setBrideMotherName(e.target.value)}
                    placeholder="Tên thân mẫu (Bà...)"
                    className="w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                </div>
                <input
                  type="text"
                  value={brideFamilyAddress}
                  onChange={(e) => setBrideFamilyAddress(e.target.value)}
                  placeholder="Địa chỉ gia đình Nhà Gái"
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
              </div>
            </div>

            {/* Sự kiện Lễ Thành Hôn & Lễ Vu Quy */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h3 className="text-sm font-semibold">Lễ Thành Hôn (Nhà Trai)</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">
                      Ngày giờ khai tiệc Nhà Trai
                    </label>
                    <input
                      type="datetime-local"
                      value={toDateTimeLocalValue(groomSolarDate, groomTimeRange)}
                      onChange={(e) => {
                        const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                        setGroomSolarDate(solarDate);
                        setGroomTimeRange(
                          formatCeremonyTimeRange(startTime, extractEndTimeValue(groomTimeRange)),
                        );
                      }}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">
                      Giờ kết thúc (tùy chọn)
                    </label>
                    <input
                      type="time"
                      value={extractEndTimeValue(groomTimeRange)}
                      onChange={(e) => {
                        const { startTime } = splitDateTimeLocalValue(
                          toDateTimeLocalValue(groomSolarDate, groomTimeRange),
                        );
                        setGroomTimeRange(formatCeremonyTimeRange(startTime, e.target.value));
                      }}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={groomLunarDate}
                  onChange={(e) => setGroomLunarDate(e.target.value)}
                  placeholder="Ngày âm lịch"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="text"
                  value={groomVenueName}
                  onChange={(e) => setGroomVenueName(e.target.value)}
                  placeholder="Tên nhà hàng hoặc tư gia Nhà Trai"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="text"
                  value={groomAddress}
                  onChange={(e) => setGroomAddress(e.target.value)}
                  placeholder="Địa chỉ ghi bằng chữ (Nhà Trai)"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="url"
                  value={groomMapUrl}
                  onChange={(e) => setGroomMapUrl(e.target.value)}
                  placeholder="Link Google Maps Nhà Trai (VD: https://maps.app.goo.gl/...)"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
              </div>

              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h3 className="text-sm font-semibold">Lễ Vu Quy (Nhà Gái)</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">
                      Ngày giờ khai tiệc Nhà Gái
                    </label>
                    <input
                      type="datetime-local"
                      value={toDateTimeLocalValue(brideSolarDate, brideTimeRange)}
                      onChange={(e) => {
                        const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                        setBrideSolarDate(solarDate);
                        setBrideTimeRange(
                          formatCeremonyTimeRange(startTime, extractEndTimeValue(brideTimeRange)),
                        );
                      }}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium opacity-75">
                      Giờ kết thúc (tùy chọn)
                    </label>
                    <input
                      type="time"
                      value={extractEndTimeValue(brideTimeRange)}
                      onChange={(e) => {
                        const { startTime } = splitDateTimeLocalValue(
                          toDateTimeLocalValue(brideSolarDate, brideTimeRange),
                        );
                        setBrideTimeRange(formatCeremonyTimeRange(startTime, e.target.value));
                      }}
                      className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={brideLunarDate}
                  onChange={(e) => setBrideLunarDate(e.target.value)}
                  placeholder="Ngày âm lịch"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="text"
                  value={brideVenueName}
                  onChange={(e) => setBrideVenueName(e.target.value)}
                  placeholder="Tên nhà hàng hoặc tư gia Nhà Gái"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="text"
                  value={brideAddress}
                  onChange={(e) => setBrideAddress(e.target.value)}
                  placeholder="Địa chỉ ghi bằng chữ (Nhà Gái)"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="url"
                  value={brideMapUrl}
                  onChange={(e) => setBrideMapUrl(e.target.value)}
                  placeholder="Link Google Maps Nhà Gái (VD: https://maps.app.goo.gl/...)"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
              </div>
            </div>

            {/* Nhạc nền, lời mời & ngân hàng mừng cưới */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h3 className="text-sm font-semibold">Nhạc nền &amp; Lời ngỏ</h3>
                <MusicLibrarySelector
                  musicUrl={musicUrl}
                  musicTitle={musicTitle}
                  onChangeMusic={(nextUrl, nextTitle) => {
                    setMusicUrl(nextUrl);
                    setMusicTitle(nextTitle);
                  }}
                />
                <textarea
                  rows={2}
                  value={invitationQuote}
                  onChange={(e) => setInvitationQuote(e.target.value)}
                  placeholder="Câu trích dẫn hoặc lời mời trân trọng hiển thị đầu thiệp"
                  className="w-full rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                />
              </div>

              <div className="space-y-3 rounded-2xl border border-black/10 p-4">
                <h3 className="text-sm font-semibold">Hộp mừng cưới hai họ (Tùy chọn)</h3>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={groomBankName}
                    onChange={(e) => setGroomBankName(e.target.value)}
                    placeholder="Ngân hàng Chú rể"
                    className="rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                  <input
                    type="text"
                    value={groomAccountNumber}
                    onChange={(e) => setGroomAccountNumber(e.target.value)}
                    placeholder="Số tài khoản"
                    className="rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                  <input
                    type="text"
                    value={groomAccountHolder}
                    onChange={(e) => setGroomAccountHolder(e.target.value)}
                    placeholder="Tên chủ tài khoản"
                    className="rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={brideBankName}
                    onChange={(e) => setBrideBankName(e.target.value)}
                    placeholder="Ngân hàng Cô dâu"
                    className="rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                  <input
                    type="text"
                    value={brideAccountNumber}
                    onChange={(e) => setBrideAccountNumber(e.target.value)}
                    placeholder="Số tài khoản"
                    className="rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                  <input
                    type="text"
                    value={brideAccountHolder}
                    onChange={(e) => setBrideAccountHolder(e.target.value)}
                    placeholder="Tên chủ tài khoản"
                    className="rounded-xl border border-black/15 px-3 py-2 text-xs outline-none focus:border-[#8C3B4A]"
                  />
                </div>
              </div>
            </div>

            {/* Ảnh bìa chia sẻ OpenGraph 1200x630 (.jpg < 300KB) khi gửi link Zalo / Messenger */}
            <OgImageUploaderField
              ogImageUrl={ogImageUrl}
              onChange={setOgImageUrl}
              weddingSlugHint={`${groomShortName || 'wedding'}-${brideShortName || 'new'}`}
              coupleLabelHint={`${groomShortName} ${brideShortName}`.trim()}
            />

            {/* Khung quản lý Album ảnh (tải lên Supabase Storage, xóa lẻ, kéo thả, chọn ảnh bìa / ảnh giữa) */}
            <AlbumManagerField
              photos={albumPhotos}
              onChange={setAlbumPhotos}
              packageType={selectedPackageType}
              maxAlbumPhotos={selectedPackageSpec?.max_album_photos ?? null}
              weddingSlugHint={`${groomShortName || customerName || 'wedding'}-${brideShortName || 'new'}`}
            />
              </div>
            </details>

            <div className="flex justify-end border-t border-black/10 pt-5">
              <button
                type="submit"
                disabled={isPublishingWedding}
                className="rounded-full bg-[#8C3B4A] px-8 py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
              >
                {isPublishingWedding ? 'Đang xuất bản thiệp...' : 'Xuất bản'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: QUẢN LÝ KHO MẪU (KHAI BÁO + GẠT ẨN/HIỆN, KHÔNG CÓ NÚT XÓA) */}
        {activeTab === 'templates' && (
          <div className="space-y-8">
            <form
              onSubmit={handleCreateTemplate}
              className="space-y-5 rounded-3xl border border-black/10 bg-white p-6 shadow-xs sm:p-8"
            >
              <div>
                <h2
                  className="text-xl font-semibold"
                  style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
                >
                  Khai Báo Thông Tin Mẫu Đã Thiết Kế
                </h2>
                <p className="mt-1 text-xs text-[#2D2426]/70">
                  Mọi mẫu áp dụng chung Bảng giá các gói dịch vụ, không khai báo giá riêng cho từng mẫu.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  required
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="Tên mẫu hiển thị"
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="text"
                  required
                  value={tplSlug}
                  onChange={(e) => setTplSlug(e.target.value)}
                  placeholder="Đường dẫn riêng mẫu thiệp (VD: co-dien-hoa-hong)"
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                />
                <select
                  value={tplStyle}
                  onChange={(e) => setTplStyle(e.target.value as TemplateStyleCategory)}
                  className="rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                >
                  <option value="modern">Hiện đại</option>
                  <option value="traditional">Truyền thống</option>
                  <option value="chibi">Chibi</option>
                  <option value="minimalist">Tối giản</option>
                </select>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  required
                  value={tplThumbUrl}
                  onChange={(e) => setTplThumbUrl(e.target.value)}
                  placeholder="Đường dẫn ảnh xem trước"
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                />
                <input
                  type="text"
                  value={tplDescription}
                  onChange={(e) => setTplDescription(e.target.value)}
                  placeholder="Mô tả ngắn phong cách mẫu"
                  className="rounded-xl border border-black/15 px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <label className="text-xs font-medium">
                  Màu chủ đạo
                  <input
                    type="color"
                    value={tplPrimaryColor}
                    onChange={(e) => setTplPrimaryColor(e.target.value)}
                    className="mt-1 block h-9 w-full cursor-pointer rounded-lg border border-black/15"
                  />
                </label>
                <label className="text-xs font-medium">
                  Màu phụ
                  <input
                    type="color"
                    value={tplSecondaryColor}
                    onChange={(e) => setTplSecondaryColor(e.target.value)}
                    className="mt-1 block h-9 w-full cursor-pointer rounded-lg border border-black/15"
                  />
                </label>
                <label className="text-xs font-medium">
                  Màu nền
                  <input
                    type="color"
                    value={tplBgColor}
                    onChange={(e) => setTplBgColor(e.target.value)}
                    className="mt-1 block h-9 w-full cursor-pointer rounded-lg border border-black/15"
                  />
                </label>
                <label className="text-xs font-medium">
                  Màu chữ
                  <input
                    type="color"
                    value={tplTextColor}
                    onChange={(e) => setTplTextColor(e.target.value)}
                    className="mt-1 block h-9 w-full cursor-pointer rounded-lg border border-black/15"
                  />
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingTemplate}
                  className="rounded-full bg-[#8C3B4A] px-6 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  {isSavingTemplate ? 'Đang lưu mẫu...' : 'Khai báo mẫu vào kho'}
                </button>
              </div>
            </form>

            {/* Danh sách Kho mẫu hiện có với nút gạt Ẩn/Hiện */}
            <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-xs sm:p-8">
              <h3 className="text-lg font-semibold">Danh sách kho mẫu — Bật hoặc tắt hiển thị từng mẫu</h3>
              <p className="mt-1 text-xs text-[#2D2426]/65">
                Khi ngừng bán một mẫu cũ, hãy gạt sang trạng thái Ẩn để bảo vệ toàn bộ thiệp cưới đã phát hành trước đó.
              </p>

              <div className="mt-5 divide-y divide-black/10">
                {templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={tpl.thumbnail_url}
                        alt={tpl.name}
                        className="h-16 w-16 rounded-xl border border-black/10 object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold">{tpl.name}</p>
                        <p className="mt-0.5 text-xs text-[#2D2426]/65">
                          Phong cách: {STYLE_LABELS[tpl.style_category]} | Đường dẫn riêng: {tpl.slug}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          tpl.status === 'published'
                            ? 'bg-emerald-50 text-emerald-800'
                            : tpl.status === 'draft'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        {tpl.status === 'published'
                          ? 'Đang mở bán'
                          : tpl.status === 'draft'
                            ? 'Bản nháp'
                            : 'Đã lưu trữ'}
                      </span>

                      <Link
                        href={`/admin/studio?id=${encodeURIComponent(tpl.id)}`}
                        className="rounded-full border border-[#8C3B4A]/40 bg-[#FFF9FA] px-4 py-2 text-xs font-semibold text-[#8C3B4A] transition hover:bg-[#8C3B4A] hover:text-white"
                      >
                        {tpl.status === 'draft' ? 'Sửa trong Xưởng' : 'Mở nhân bản ở Xưởng'}
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleCloneTemplate(tpl)}
                        className="rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#2D2426] transition hover:border-[#8C3B4A] hover:text-[#8C3B4A]"
                      >
                        Nhân bản bản nháp
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleTemplateStatus(tpl)}
                        className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                          tpl.status === 'published'
                            ? 'border-black/20 bg-white text-[#2D2426] hover:bg-neutral-100'
                            : 'border-[#8C3B4A] bg-[#8C3B4A] text-white hover:opacity-90'
                        }`}
                      >
                        {tpl.status === 'published' ? 'Lưu trữ (Ẩn)' : 'Mở bán công khai'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CẤU HÌNH BẢNG GIÁ CHUNG */}
        {activeTab === 'pricing' && (
          <div className="grid gap-6 md:grid-cols-3">
            {/* Gói Cơ bản */}
            <div className="space-y-4 rounded-3xl border border-black/10 bg-white p-6 shadow-xs">
              <h2
                className="text-xl font-semibold"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Cấu Hình Gói Cơ Bản
              </h2>
              <div>
                <label className="block text-xs font-medium">Tên hiển thị gói</label>
                <input
                  type="text"
                  value={basicName}
                  onChange={(e) => setBasicName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium">Giá bán (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    value={basicPrice}
                    onChange={(e) => setBasicPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium">Số ảnh tối đa</label>
                  <input
                    type="number"
                    min={1}
                    value={basicMaxPhotos}
                    onChange={(e) => setBasicMaxPhotos(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium">Thời hạn</label>
                  <input
                    type="text"
                    disabled
                    value="Vĩnh viễn"
                    className="mt-1 w-full rounded-xl border border-black/10 bg-black/5 px-3 py-2 text-xs text-[#2D2426]/70"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium">Mô tả tóm tắt</label>
                <textarea
                  rows={2}
                  value={basicSummary}
                  onChange={(e) => setBasicSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Danh sách quyền lợi (mỗi dòng 1 ý)</label>
                <textarea
                  rows={4}
                  value={basicHighlights}
                  onChange={(e) => setBasicHighlights(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 px-3.5 py-2 text-xs"
                />
              </div>
              <button
                type="button"
                disabled={isSavingPricing}
                onClick={() => handleSavePricingPackage('basic')}
                className="w-full rounded-full bg-[#8C3B4A] py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                Lưu cấu hình Gói Cơ bản
              </button>
            </div>

            {/* Gói Nâng cao */}
            <div className="space-y-4 rounded-3xl border border-[#8C3B4A]/35 bg-[#FFF9FA] p-6 shadow-xs">
              <h2
                className="text-xl font-semibold text-[#8C3B4A]"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Cấu Hình Gói Nâng Cao
              </h2>
              <div>
                <label className="block text-xs font-medium">Tên hiển thị gói</label>
                <input
                  type="text"
                  value={premiumName}
                  onChange={(e) => setPremiumName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium">Giá bán (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    value={premiumPrice}
                    onChange={(e) => setPremiumPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium">Số ảnh tối đa</label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={premiumMaxPhotos}
                    onChange={(e) => setPremiumMaxPhotos(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium">Thời hạn</label>
                  <input
                    type="text"
                    disabled
                    value="Vĩnh viễn"
                    className="mt-1 w-full rounded-xl border border-black/10 bg-black/5 px-3 py-2 text-xs text-[#2D2426]/70"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium">Mô tả tóm tắt</label>
                <textarea
                  rows={2}
                  value={premiumSummary}
                  onChange={(e) => setPremiumSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Danh sách quyền lợi (mỗi dòng 1 ý)</label>
                <textarea
                  rows={4}
                  value={premiumHighlights}
                  onChange={(e) => setPremiumHighlights(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs"
                />
              </div>
              <button
                type="button"
                disabled={isSavingPricing}
                onClick={() => handleSavePricingPackage('premium')}
                className="w-full rounded-full bg-[#8C3B4A] py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                Lưu cấu hình Gói Nâng cao
              </button>
            </div>

            {/* Gói Premium (799k) */}
            <div className="space-y-4 rounded-3xl border border-[#6E2332]/40 bg-gradient-to-b from-[#FFF5F7] to-white p-6 shadow-xs">
              <h2
                className="text-xl font-semibold text-[#6E2332]"
                style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
              >
                Cấu Hình Gói Premium
              </h2>
              <div>
                <label className="block text-xs font-medium">Tên hiển thị gói</label>
                <input
                  type="text"
                  value={vipName}
                  onChange={(e) => setVipName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium">Giá bán (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    value={vipPrice}
                    onChange={(e) => setVipPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium">Số ảnh tối đa</label>
                  <input
                    type="text"
                    disabled
                    value="Tùy chọn"
                    className="mt-1 w-full rounded-xl border border-black/10 bg-black/5 px-3 py-2 text-xs text-[#2D2426]/70"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium">Video gắn kèm</label>
                  <input
                    type="text"
                    disabled
                    value="1 video <30s"
                    className="mt-1 w-full rounded-xl border border-black/10 bg-black/5 px-3 py-2 text-xs text-[#2D2426]/70"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium">Mô tả tóm tắt</label>
                <textarea
                  rows={2}
                  value={vipSummary}
                  onChange={(e) => setVipSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium">Danh sách quyền lợi (mỗi dòng 1 ý)</label>
                <textarea
                  rows={4}
                  value={vipHighlights}
                  onChange={(e) => setVipHighlights(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs"
                />
              </div>
              <button
                type="button"
                disabled={isSavingPricing}
                onClick={() => handleSavePricingPackage('vip')}
                className="w-full rounded-full bg-[#6E2332] py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                Lưu cấu hình Gói Premium
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: DANH SÁCH THIỆP ĐÃ XUẤT BẢN (CHỈ ADMIN XEM) */}
        {activeTab === 'weddings-list' && (
          <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-xs sm:p-8">
            <h2
              className="text-xl font-semibold"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Danh Sách Thiệp Cưới Đã Xuất Bản
            </h2>
            <p className="mt-1 text-xs text-[#2D2426]/65">
              Theo dõi liên kết, mã PIN bảo mật 6 số của từng cặp đôi và bật/tắt trạng thái hiển thị thiệp.
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-black/10 bg-[#FAF8F5]">
                    <th className="px-3.5 py-3 font-semibold">Cặp đôi</th>
                    <th className="px-3.5 py-3 font-semibold">Đường dẫn</th>
                    <th className="px-3.5 py-3 font-semibold">Gói &amp; Số ảnh</th>
                    <th className="px-3.5 py-3 font-semibold">Mã PIN (6 số)</th>
                    <th className="px-3.5 py-3 font-semibold">Trạng thái</th>
                    <th className="px-3.5 py-3 font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {weddings.map((w) => {
                    const effectivePkg = resolveEffectiveWeddingPackageType(
                      w.package_type,
                      w.custom_config,
                    );
                    const hasVideo = Boolean(w.custom_config?.video_url);
                    return (
                      <tr key={w.id}>
                        <td className="px-3.5 py-3.5 font-medium">
                          <div>
                            {w.groom_info.short_name} &amp; {w.bride_info.short_name}
                          </div>
                          {(w.custom_config?.customer_name || w.custom_config?.customer_phone) && (
                            <div className="mt-0.5 text-[11px] font-normal text-[#2D2426]/65">
                              Khách: {w.custom_config.customer_name || 'Chưa rõ'}
                              {w.custom_config.customer_phone
                                ? ` - ${w.custom_config.customer_phone}`
                                : ''}
                            </div>
                          )}
                          {w.custom_config?.custom_design_idea && (
                            <div className="mt-1 max-w-[230px] truncate text-[11px] font-normal text-[#8C3B4A]" title={w.custom_config.custom_design_idea}>
                              Ý tưởng: {w.custom_config.custom_design_idea}
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-3.5">
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={`/${w.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center rounded-full border border-[#8C3B4A]/35 px-3 py-1 text-xs font-semibold text-[#8C3B4A] hover:bg-[#8C3B4A] hover:text-white"
                            >
                              Mở thiệp
                            </a>
                            <a
                              href={`/quan-ly/${w.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center rounded-full border border-black/15 px-3 py-1 text-xs font-semibold text-[#2D2426] hover:border-[#8C3B4A]"
                            >
                              Trang quản lý
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                const origin = typeof window !== 'undefined' ? window.location.origin : '';
                                void copyTextToClipboard(`${origin}/${w.slug}`);
                                setGlobalNotice('Đã sao chép liên kết thiệp cưới.');
                              }}
                              className="inline-flex items-center rounded-full border border-black/15 px-3 py-1 text-xs font-semibold text-[#2D2426] hover:border-[#8C3B4A]"
                            >
                              Sao chép liên kết
                            </button>
                          </div>
                        </td>
                        <td className="px-3.5 py-3.5">
                          <div>
                            {effectivePkg === 'vip'
                              ? 'Gói Premium (799k)'
                              : effectivePkg === 'premium'
                                ? 'Gói Nâng cao'
                                : 'Gói Cơ bản'}{' '}
                            ({w.album_urls.length} ảnh)
                          </div>
                          {effectivePkg === 'vip' && (
                            <div className="mt-1 text-[11px] font-medium text-[#8C3B4A]">
                              {hasVideo ? 'Đã gắn video (<30s)' : 'Chưa gắn video'}
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-3.5 font-mono font-bold tracking-widest">
                          {w.passcode}
                        </td>
                        <td className="px-3.5 py-3.5">
                          {w.is_active ? 'Đang hoạt động' : 'Đã đóng'}
                        </td>
                        <td className="px-3.5 py-3.5">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenWeddingVideoModal(w)}
                              className="rounded-full border border-[#8C3B4A]/40 bg-[#FFF9FA] px-3 py-1 text-[11px] font-semibold text-[#8C3B4A] hover:bg-[#8C3B4A] hover:text-white"
                            >
                              Gắn video &amp; gói
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleWeddingActive(w)}
                              className="rounded-full border border-black/15 px-3 py-1 text-[11px] font-semibold hover:border-[#8C3B4A]"
                            >
                              {w.is_active ? 'Tạm đóng thiệp' : 'Mở lại thiệp'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCleanupWeddingStorage(w)}
                              className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                            >
                              Dọn ảnh lưu trữ
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: DANH SÁCH ĐƠN ĐẶT LÀM THIỆP MỚI (CHỈ ADMIN XEM) */}
        {activeTab === 'orders-list' && (
          <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-xs sm:p-8">
            <h2
              className="text-xl font-semibold"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Danh Sách Yêu Cầu Đặt Làm Thiệp Mới
            </h2>
            <p className="mt-1 text-xs text-[#2D2426]/65">
              Tổng hợp toàn bộ yêu cầu khách hàng gửi từ nút Đặt làm mẫu này kèm số Zalo liên hệ.
            </p>

            {orders.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-black/15 py-10 text-center text-xs text-[#2D2426]/65">
                Chưa có đơn đặt làm thiệp nào được ghi nhận trong phiên hiện tại.
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-black/10 bg-[#FAF8F5]">
                      <th className="px-3.5 py-3 font-semibold">Khách hàng</th>
                      <th className="px-3.5 py-3 font-semibold">Số Zalo</th>
                      <th className="px-3.5 py-3 font-semibold">Mẫu chọn</th>
                      <th className="px-3.5 py-3 font-semibold">Gói</th>
                      <th className="px-3.5 py-3 font-semibold">Thời gian gửi</th>
                      <th className="px-3.5 py-3 font-semibold">Trạng thái xử lý</th>
                      <th className="px-3.5 py-3 font-semibold">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td className="px-3.5 py-3.5 font-medium">
                          <div>{order.customer_name}</div>
                          {order.custom_idea && (
                            <p className="mt-1 max-w-[260px] text-[11px] font-normal leading-relaxed text-[#8C3B4A]">
                              Ý tưởng riêng: {order.custom_idea}
                            </p>
                          )}
                        </td>
                        <td className="px-3.5 py-3.5 font-semibold text-[#8C3B4A]">
                          {order.customer_zalo_phone}
                        </td>
                        <td className="px-3.5 py-3.5">{order.template_name}</td>
                        <td className="px-3.5 py-3.5">
                          <div className="font-semibold">
                            {order.package_type === 'vip' || order.package_price_vnd >= 700000
                              ? 'Gói Premium'
                              : order.package_type === 'premium'
                                ? 'Gói Nâng cao'
                                : 'Gói Cơ bản'}
                          </div>
                          <div className="text-[11px] text-[#2D2426]/70">
                            {order.package_price_vnd.toLocaleString('vi-VN')} đ
                          </div>
                        </td>
                        <td className="px-3.5 py-3.5">
                          {new Date(order.created_at).toLocaleString('vi-VN', {
                            timeZone: 'Asia/Ho_Chi_Minh',
                          })}
                        </td>
                        <td className="px-3.5 py-3.5">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleChangeOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className="rounded-lg border border-black/15 bg-white px-2.5 py-1.5 text-xs"
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
                              <option key={key} value={key}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3.5 py-3.5">
                          <button
                            type="button"
                            onClick={() => handleStartCreateFromOrder(order)}
                            className="rounded-full bg-[#8C3B4A] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:opacity-90"
                          >
                            Khởi tạo thiệp ngay
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      {/* Hộp thoại quản trị gắn/sửa video <30s & nâng cấp gói trên thiệp đã xuất bản */}
      {editingVideoWedding && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-wedding-video-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => !isSavingModalVideo && setEditingVideoWedding(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl space-y-5 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C3B4A]">
                  Quản trị gói &amp; Video kỷ niệm
                </p>
                <h3
                  id="modal-wedding-video-title"
                  className="mt-1 text-lg font-semibold text-[#2D2426]"
                >
                  {editingVideoWedding.groom_info.short_name} &amp;{' '}
                  {editingVideoWedding.bride_info.short_name}
                </h3>
              </div>
              <button
                type="button"
                disabled={isSavingModalVideo}
                onClick={() => setEditingVideoWedding(null)}
                className="rounded-full border border-black/15 px-3 py-1 text-xs font-semibold text-[#2D2426] hover:bg-black/5"
              >
                Đóng
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2D2426]">
                Gói dịch vụ áp dụng
              </label>
              <select
                value={modalPackageType}
                disabled={isSavingModalVideo}
                onChange={(e) => setModalPackageType(e.target.value as PricingPackageType)}
                className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8C3B4A]"
              >
                {pricingPackages.map((pkg) => (
                  <option key={pkg.code} value={pkg.code}>
                    {pkg.name} ({pkg.price_display}) - {pkg.photo_limit_label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2D2426]">
                Ghi chú ý tưởng làm thiệp theo yêu cầu (tùy chọn)
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                disabled={isSavingModalVideo}
                value={modalCustomIdea}
                onChange={(e) => setModalCustomIdea(e.target.value)}
                placeholder="Ghi chú riêng của khách hàng về số lượng ảnh hoặc bố cục thiệp..."
                className="mt-1.5 w-full rounded-xl border border-black/15 px-3.5 py-2 text-xs outline-none focus:border-[#8C3B4A]"
              />
            </div>

            {modalPackageType === 'vip' ? (
              <VideoManagerField
                weddingSlug={editingVideoWedding.slug}
                value={modalVideoValue}
                onChange={setModalVideoValue}
                disabled={isSavingModalVideo}
              />
            ) : (
              <p className="rounded-xl border border-black/10 bg-[#FAF8F5] px-4 py-3 text-xs text-[#2D2426]/75">
                Chuyển gói dịch vụ sang Gói Premium (799.000 đ) để gắn video kỷ niệm dưới 30 giây và mở tùy chọn số lượng ảnh không giới hạn.
              </p>
            )}

            <div className="flex justify-end gap-2.5 border-t border-black/10 pt-4">
              <button
                type="button"
                disabled={isSavingModalVideo}
                onClick={() => setEditingVideoWedding(null)}
                className="rounded-full border border-black/15 px-5 py-2.5 text-xs font-semibold text-[#2D2426] hover:bg-black/5"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isSavingModalVideo}
                onClick={handleSaveWeddingVideoModal}
                className="rounded-full bg-[#8C3B4A] px-6 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {isSavingModalVideo ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
