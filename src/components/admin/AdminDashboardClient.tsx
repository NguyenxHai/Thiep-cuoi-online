'use client';

import { useState, type FormEvent } from 'react';
import { AlbumManagerField } from '@/components/shared/AlbumManagerField';
import { MusicLibrarySelector } from '@/components/shared/MusicLibrarySelector';
import { OgImageUploaderField } from '@/components/shared/OgImageUploaderField';
import { VideoManagerField, type VideoManagerValue } from '@/components/shared/VideoManagerField';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  Field,
  FieldHint,
  Input,
  Label,
  Notice,
  SectionHeading,
  Select,
  TabPanel,
  Tabs,
  Textarea,
} from '@/components/ui';
import {
  resolveEffectiveWeddingPackageType,
  type PricingPackageSpec,
  type PricingPackageType,
} from '@/config/pricing-packages';
import { DEFAULT_WEDDING_MUSIC_TRACK } from '@/config/wedding-music-library';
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
import { resolveTemplateAssetPublicUrl } from '@/utils/storage-url';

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
  const [activeTab, setActiveTab] = useState<AdminTabKey>('create-wedding');
  const [templates, setTemplates] = useState<TemplateRecord[]>(initialTemplates);
  const [pricingPackages, setPricingPackages] =
    useState<PricingPackageSpec[]>(initialPricingPackages);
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
  const [cleanupConfirmWedding, setCleanupConfirmWedding] = useState<WeddingRecord | null>(null);
  const [isCleaningStorage, setIsCleaningStorage] = useState(false);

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

  async function handleConfirmCleanupStorage() {
    if (!cleanupConfirmWedding) {
      return;
    }
    setGlobalError(null);
    setGlobalNotice(null);
    setIsCleaningStorage(true);
    try {
      const res = await fetch('/api/admin/weddings', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: cleanupConfirmWedding.slug }),
      });
      const body = (await res.json()) as { deleted_files?: number; error?: string };
      if (!res.ok) {
        setGlobalError(body.error || 'Chưa thể dọn thư mục tệp của thiệp cưới này.');
        return;
      }
      setGlobalNotice(
        `Đã dọn sạch ${body.deleted_files ?? 0} tệp ảnh và nhạc dư thừa trong kho lưu trữ ảnh của thiệp.`,
      );
      setCleanupConfirmWedding(null);
    } catch {
      setGlobalError('Lỗi kết nối khi dọn thư mục lưu trữ.');
    } finally {
      setIsCleaningStorage(false);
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
          <form
            onSubmit={handlePublishWedding}
            className="space-y-8 rounded-3xl border border-site-line bg-site-surface p-5 shadow-sm sm:p-8"
          >
            <div className="border-b border-site-line pb-4">
              <h2 className="font-serifEditorial text-xl font-semibold text-site-ink sm:text-2xl">
                Khởi tạo &amp; xuất bản thiệp cưới mới
              </h2>
              <p className="mt-1 text-sm text-site-muted">
                Khi bấm Xuất bản, hệ thống tự sinh đường dẫn riêng không trùng lặp và một mã PIN bảo mật 6 số.
              </p>
              {linkedOrder && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-site-line bg-site-accent-soft/40 px-4 py-2.5 text-sm">
                  <span>
                    Đang tạo thiệp từ yêu cầu của <strong>{linkedOrder.customer_name}</strong> (Zalo:{' '}
                    <strong>{linkedOrder.customer_zalo_phone}</strong>)
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setLinkedOrder(null)}>
                    Hủy liên kết đơn
                  </Button>
                </div>
              )}
            </div>

            {publishedOutcome && (
              <Card variant="highlight" className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-site-accent-text">
                  Đã xuất bản thiệp cưới hoàn chỉnh
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-site-line bg-site-surface-soft p-3.5">
                    <p className="text-xs text-site-muted">Trạng thái thiệp</p>
                    <p className="mt-1 text-sm font-semibold text-site-accent-text">
                      Sẵn sàng gửi tới khách mời
                    </p>
                  </div>
                  <div className="rounded-xl border border-site-line bg-site-surface-soft p-3.5">
                    <p className="text-xs text-site-muted">Mã PIN bảo mật (6 số)</p>
                    <p className="mt-1 text-lg font-bold tracking-[0.25em] text-site-ink">
                      {publishedOutcome.passcode}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <ButtonLink
                    href={publishedOutcome.wedding_url}
                    external
                    variant="primary"
                    size="md"
                  >
                    Mở xem thiệp vừa xuất bản
                  </ButtonLink>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => handleCopyHandoverInfo(publishedOutcome)}
                  >
                    {copiedHandover ? 'Đã sao chép thông tin bàn giao' : 'Sao chép liên kết và mã PIN'}
                  </Button>
                </div>
              </Card>
            )}

            {/* Chọn mẫu & gói */}
            <div className="grid gap-5 md:grid-cols-2">
              <Field>
                <Label>Chọn mẫu giao diện áp dụng</Label>
                <Select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                >
                  {templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} ({STYLE_LABELS[tpl.style_category]}
                      {tpl.status === 'draft'
                        ? ' - Bản nháp'
                        : tpl.status === 'archived'
                          ? ' - Đang ẩn'
                          : ''}
                      )
                    </option>
                  ))}
                </Select>
              </Field>

              <Field>
                <Label>Chọn gói dịch vụ áp dụng</Label>
                <Select
                  value={selectedPackageType}
                  onChange={(e) => setSelectedPackageType(e.target.value as PricingPackageType)}
                >
                  {pricingPackages.map((pkg) => (
                    <option key={pkg.code} value={pkg.code}>
                      {pkg.name} ({pkg.price_display}) - {pkg.photo_limit_label} -{' '}
                      {pkg.retention_label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {/* Thông tin khách hàng (bắt buộc tối thiểu để xuất bản nhanh) */}
            <Card variant="soft" className="border border-site-line">
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-site-accent-text">
                  Thông tin khách hàng (Chỉ cần mục này để xuất bản ngay)
                </h3>
                <p className="mt-0.5 text-sm text-site-muted">
                  Sau khi xuất bản, bạn gửi liên kết quản lý và mã PIN 6 số để khách tự điền đầy đủ thông tin cưới.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field required>
                  <Label>Họ tên khách hàng</Label>
                  <Input
                    type="text"
                    minLength={2}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Văn Huấn"
                  />
                </Field>
                <Field required>
                  <Label>Số điện thoại / Zalo khách hàng</Label>
                  <Input
                    type="tel"
                    minLength={6}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ví dụ: 0912345678"
                  />
                </Field>
              </div>
            </Card>

            {/* Tùy biến theo ý tưởng riêng & Video kỷ niệm <30s cho Gói Premium (799k) */}
            {selectedPackageType === 'vip' && (
              <Card variant="soft" className="space-y-4 border border-site-line">
                <div>
                  <h3 className="text-sm font-semibold text-site-accent-text">
                    Yêu cầu thiết kế riêng &amp; Video kỷ niệm (&lt;30s)
                  </h3>
                  <p className="mt-0.5 text-sm text-site-muted">
                    Gói cao cấp hỗ trợ số lượng ảnh cưới tùy chọn không giới hạn và 1 video dưới 30 giây gắn phía trên phần lời chúc.
                  </p>
                </div>

                <Field>
                  <Label>Ghi chú ý tưởng làm thiệp theo yêu cầu (tùy chọn)</Label>
                  <Textarea
                    rows={2}
                    maxLength={1000}
                    value={customDesignIdea}
                    onChange={(e) => setCustomDesignIdea(e.target.value)}
                    placeholder="Ghi chú số lượng ảnh dự kiến, phong cách màu sắc, yêu cầu đặc biệt từ khách..."
                  />
                </Field>

                <VideoManagerField
                  weddingSlug={`${groomShortName || customerName || 'wedding'}-${brideShortName || 'vip'}`}
                  value={videoValue}
                  onChange={setVideoValue}
                />
              </Card>
            )}

            {/* Thông tin chi tiết thiệp (Không bắt buộc - khách tự điền sau bằng mã PIN) */}
            <details className="rounded-2xl border border-site-line bg-site-surface-soft/50 p-4 sm:p-5">
              <summary className="cursor-pointer select-none text-sm font-semibold text-site-ink">
                Thông tin chi tiết thiệp (Tùy chọn — bỏ qua nếu để khách tự điền)
              </summary>
              <div className="mt-5 space-y-6">
                {/* Thông tin Chú rể & Cô dâu */}
                <div className="grid gap-6 md:grid-cols-2">
                  <Card variant="soft" className="space-y-3 border border-site-line p-4">
                    <h3 className="text-sm font-semibold text-site-accent-text">
                      Thông tin Chú rể &amp; Nhà Trai
                    </h3>
                    <Field>
                      <Label>Họ tên đầy đủ chú rể</Label>
                      <Input
                        type="text"
                        value={groomFullName}
                        onChange={(e) => setGroomFullName(e.target.value)}
                        placeholder="Ví dụ: Nguyễn Văn Huấn"
                      />
                    </Field>
                    <Field>
                      <Label>Tên gọi ngắn chú rể</Label>
                      <Input
                        type="text"
                        value={groomShortName}
                        onChange={(e) => setGroomShortName(e.target.value)}
                        placeholder="Ví dụ: Văn Huấn"
                      />
                    </Field>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field>
                        <Label>Tên thân phụ</Label>
                        <Input
                          type="text"
                          value={groomFatherName}
                          onChange={(e) => setGroomFatherName(e.target.value)}
                          placeholder="Ông..."
                        />
                      </Field>
                      <Field>
                        <Label>Tên thân mẫu</Label>
                        <Input
                          type="text"
                          value={groomMotherName}
                          onChange={(e) => setGroomMotherName(e.target.value)}
                          placeholder="Bà..."
                        />
                      </Field>
                    </div>
                    <Field>
                      <Label>Địa chỉ gia đình Nhà Trai</Label>
                      <Input
                        type="text"
                        value={groomFamilyAddress}
                        onChange={(e) => setGroomFamilyAddress(e.target.value)}
                        placeholder="Địa chỉ gia đình Nhà Trai"
                      />
                    </Field>
                  </Card>

                  <Card variant="soft" className="space-y-3 border border-site-line p-4">
                    <h3 className="text-sm font-semibold text-site-accent-text">
                      Thông tin Cô dâu &amp; Nhà Gái
                    </h3>
                    <Field>
                      <Label>Họ tên đầy đủ cô dâu</Label>
                      <Input
                        type="text"
                        value={brideFullName}
                        onChange={(e) => setBrideFullName(e.target.value)}
                        placeholder="Ví dụ: Lê Thu Phương"
                      />
                    </Field>
                    <Field>
                      <Label>Tên gọi ngắn cô dâu</Label>
                      <Input
                        type="text"
                        value={brideShortName}
                        onChange={(e) => setBrideShortName(e.target.value)}
                        placeholder="Ví dụ: Thu Phương"
                      />
                    </Field>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field>
                        <Label>Tên thân phụ</Label>
                        <Input
                          type="text"
                          value={brideFatherName}
                          onChange={(e) => setBrideFatherName(e.target.value)}
                          placeholder="Ông..."
                        />
                      </Field>
                      <Field>
                        <Label>Tên thân mẫu</Label>
                        <Input
                          type="text"
                          value={brideMotherName}
                          onChange={(e) => setBrideMotherName(e.target.value)}
                          placeholder="Bà..."
                        />
                      </Field>
                    </div>
                    <Field>
                      <Label>Địa chỉ gia đình Nhà Gái</Label>
                      <Input
                        type="text"
                        value={brideFamilyAddress}
                        onChange={(e) => setBrideFamilyAddress(e.target.value)}
                        placeholder="Địa chỉ gia đình Nhà Gái"
                      />
                    </Field>
                  </Card>
                </div>

                {/* Sự kiện Lễ Thành Hôn & Lễ Vu Quy */}
                <div className="grid gap-6 md:grid-cols-2">
                  <Card variant="surface" className="space-y-3 p-4">
                    <h3 className="text-sm font-semibold text-site-ink">Lễ Thành Hôn (Nhà Trai)</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field>
                        <Label>Ngày giờ khai tiệc Nhà Trai</Label>
                        <Input
                          type="datetime-local"
                          value={toDateTimeLocalValue(groomSolarDate, groomTimeRange)}
                          onChange={(e) => {
                            const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                            setGroomSolarDate(solarDate);
                            setGroomTimeRange(
                              formatCeremonyTimeRange(startTime, extractEndTimeValue(groomTimeRange)),
                            );
                          }}
                        />
                      </Field>
                      <Field>
                        <Label>Giờ kết thúc (tùy chọn)</Label>
                        <Input
                          type="time"
                          value={extractEndTimeValue(groomTimeRange)}
                          onChange={(e) => {
                            const { startTime } = splitDateTimeLocalValue(
                              toDateTimeLocalValue(groomSolarDate, groomTimeRange),
                            );
                            setGroomTimeRange(formatCeremonyTimeRange(startTime, e.target.value));
                          }}
                        />
                      </Field>
                    </div>
                    <Field>
                      <Label>Ngày âm lịch</Label>
                      <Input
                        type="text"
                        value={groomLunarDate}
                        onChange={(e) => setGroomLunarDate(e.target.value)}
                        placeholder="Ngày âm lịch"
                      />
                    </Field>
                    <Field>
                      <Label>Tên địa điểm Nhà Trai</Label>
                      <Input
                        type="text"
                        value={groomVenueName}
                        onChange={(e) => setGroomVenueName(e.target.value)}
                        placeholder="Tên nhà hàng hoặc tư gia Nhà Trai"
                      />
                    </Field>
                    <Field>
                      <Label>Địa chỉ Nhà Trai</Label>
                      <Input
                        type="text"
                        value={groomAddress}
                        onChange={(e) => setGroomAddress(e.target.value)}
                        placeholder="Địa chỉ ghi bằng chữ (Nhà Trai)"
                      />
                    </Field>
                    <Field>
                      <Label>Liên kết bản đồ Nhà Trai</Label>
                      <Input
                        type="url"
                        value={groomMapUrl}
                        onChange={(e) => setGroomMapUrl(e.target.value)}
                        placeholder="https://maps.app.goo.gl/..."
                      />
                    </Field>
                  </Card>

                  <Card variant="surface" className="space-y-3 p-4">
                    <h3 className="text-sm font-semibold text-site-ink">Lễ Vu Quy (Nhà Gái)</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field>
                        <Label>Ngày giờ khai tiệc Nhà Gái</Label>
                        <Input
                          type="datetime-local"
                          value={toDateTimeLocalValue(brideSolarDate, brideTimeRange)}
                          onChange={(e) => {
                            const { solarDate, startTime } = splitDateTimeLocalValue(e.target.value);
                            setBrideSolarDate(solarDate);
                            setBrideTimeRange(
                              formatCeremonyTimeRange(startTime, extractEndTimeValue(brideTimeRange)),
                            );
                          }}
                        />
                      </Field>
                      <Field>
                        <Label>Giờ kết thúc (tùy chọn)</Label>
                        <Input
                          type="time"
                          value={extractEndTimeValue(brideTimeRange)}
                          onChange={(e) => {
                            const { startTime } = splitDateTimeLocalValue(
                              toDateTimeLocalValue(brideSolarDate, brideTimeRange),
                            );
                            setBrideTimeRange(formatCeremonyTimeRange(startTime, e.target.value));
                          }}
                        />
                      </Field>
                    </div>
                    <Field>
                      <Label>Ngày âm lịch</Label>
                      <Input
                        type="text"
                        value={brideLunarDate}
                        onChange={(e) => setBrideLunarDate(e.target.value)}
                        placeholder="Ngày âm lịch"
                      />
                    </Field>
                    <Field>
                      <Label>Tên địa điểm Nhà Gái</Label>
                      <Input
                        type="text"
                        value={brideVenueName}
                        onChange={(e) => setBrideVenueName(e.target.value)}
                        placeholder="Tên nhà hàng hoặc tư gia Nhà Gái"
                      />
                    </Field>
                    <Field>
                      <Label>Địa chỉ Nhà Gái</Label>
                      <Input
                        type="text"
                        value={brideAddress}
                        onChange={(e) => setBrideAddress(e.target.value)}
                        placeholder="Địa chỉ ghi bằng chữ (Nhà Gái)"
                      />
                    </Field>
                    <Field>
                      <Label>Liên kết bản đồ Nhà Gái</Label>
                      <Input
                        type="url"
                        value={brideMapUrl}
                        onChange={(e) => setBrideMapUrl(e.target.value)}
                        placeholder="https://maps.app.goo.gl/..."
                      />
                    </Field>
                  </Card>
                </div>

                {/* Nhạc nền, lời mời & ngân hàng mừng cưới */}
                <div className="grid gap-6 md:grid-cols-2">
                  <Card variant="surface" className="space-y-3 p-4">
                    <h3 className="text-sm font-semibold text-site-ink">Nhạc nền &amp; Lời ngỏ</h3>
                    <MusicLibrarySelector
                      musicUrl={musicUrl}
                      musicTitle={musicTitle}
                      onChangeMusic={(nextUrl, nextTitle) => {
                        setMusicUrl(nextUrl);
                        setMusicTitle(nextTitle);
                      }}
                    />
                    <Field>
                      <Label>Lời mời trang trọng đầu thiệp</Label>
                      <Textarea
                        rows={2}
                        value={invitationQuote}
                        onChange={(e) => setInvitationQuote(e.target.value)}
                        placeholder="Câu trích dẫn hoặc lời mời trân trọng hiển thị đầu thiệp"
                      />
                    </Field>
                  </Card>

                  <Card variant="surface" className="space-y-3 p-4">
                    <h3 className="text-sm font-semibold text-site-ink">
                      Hộp mừng cưới hai họ (Tùy chọn)
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field>
                        <Label>Ngân hàng Chú rể</Label>
                        <Input
                          type="text"
                          value={groomBankName}
                          onChange={(e) => setGroomBankName(e.target.value)}
                          placeholder="Vietcombank"
                        />
                      </Field>
                      <Field>
                        <Label>Số tài khoản</Label>
                        <Input
                          type="text"
                          value={groomAccountNumber}
                          onChange={(e) => setGroomAccountNumber(e.target.value)}
                          placeholder="Số tài khoản"
                        />
                      </Field>
                      <Field>
                        <Label>Chủ tài khoản</Label>
                        <Input
                          type="text"
                          value={groomAccountHolder}
                          onChange={(e) => setGroomAccountHolder(e.target.value)}
                          placeholder="Họ và tên"
                        />
                      </Field>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field>
                        <Label>Ngân hàng Cô dâu</Label>
                        <Input
                          type="text"
                          value={brideBankName}
                          onChange={(e) => setBrideBankName(e.target.value)}
                          placeholder="Techcombank"
                        />
                      </Field>
                      <Field>
                        <Label>Số tài khoản</Label>
                        <Input
                          type="text"
                          value={brideAccountNumber}
                          onChange={(e) => setBrideAccountNumber(e.target.value)}
                          placeholder="Số tài khoản"
                        />
                      </Field>
                      <Field>
                        <Label>Chủ tài khoản</Label>
                        <Input
                          type="text"
                          value={brideAccountHolder}
                          onChange={(e) => setBrideAccountHolder(e.target.value)}
                          placeholder="Họ và tên"
                        />
                      </Field>
                    </div>
                  </Card>
                </div>

                {/* Ảnh bìa chia sẻ liên kết 1200x630 khi gửi qua Zalo / Messenger */}
                <OgImageUploaderField
                  ogImageUrl={ogImageUrl}
                  onChange={setOgImageUrl}
                  weddingSlugHint={`${groomShortName || 'wedding'}-${brideShortName || 'new'}`}
                  coupleLabelHint={`${groomShortName} ${brideShortName}`.trim()}
                />

                {/* Khung quản lý Album ảnh (tải lên kho lưu trữ ảnh, xóa lẻ, kéo thả, chọn ảnh bìa / ảnh giữa) */}
                <AlbumManagerField
                  photos={albumPhotos}
                  onChange={setAlbumPhotos}
                  packageType={selectedPackageType}
                  maxAlbumPhotos={selectedPackageSpec?.max_album_photos ?? null}
                  weddingSlugHint={`${groomShortName || customerName || 'wedding'}-${brideShortName || 'new'}`}
                />
              </div>
            </details>

            <div className="flex justify-end border-t border-site-line pt-5">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={isPublishingWedding}
                loadingLabel="Đang xuất bản thiệp..."
              >
                Xuất bản
              </Button>
            </div>
          </form>
        </TabPanel>

        {/* TAB 2: QUẢN LÝ KHO MẪU (KHAI BÁO + GẠT ẨN/HIỆN, KHÔNG CÓ NÚT XÓA) */}
        <TabPanel id="templates">
          <div className="space-y-8">
            <form
              onSubmit={handleCreateTemplate}
              className="space-y-5 rounded-3xl border border-site-line bg-site-surface p-5 shadow-sm sm:p-8"
            >
              <div>
                <h2 className="font-serifEditorial text-xl font-semibold text-site-ink">
                  Khai báo thông tin mẫu đã thiết kế
                </h2>
                <p className="mt-1 text-sm text-site-muted">
                  Mọi mẫu áp dụng chung Bảng giá các gói dịch vụ, không khai báo giá riêng cho từng mẫu.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field required>
                  <Label>Tên mẫu hiển thị</Label>
                  <Input
                    type="text"
                    value={tplName}
                    onChange={(e) => setTplName(e.target.value)}
                    placeholder="Tên mẫu hiển thị"
                  />
                </Field>
                <Field required>
                  <Label>Đường dẫn riêng mẫu thiệp</Label>
                  <Input
                    type="text"
                    value={tplSlug}
                    onChange={(e) => setTplSlug(e.target.value)}
                    placeholder="co-dien-hoa-hong"
                  />
                </Field>
                <Field>
                  <Label>Phong cách mẫu</Label>
                  <Select
                    value={tplStyle}
                    onChange={(e) => setTplStyle(e.target.value as TemplateStyleCategory)}
                  >
                    <option value="modern">Hiện đại</option>
                    <option value="traditional">Truyền thống</option>
                    <option value="chibi">Chibi</option>
                    <option value="minimalist">Tối giản</option>
                  </Select>
                </Field>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Field required>
                  <Label>Đường dẫn ảnh xem trước</Label>
                  <Input
                    type="text"
                    value={tplThumbUrl}
                    onChange={(e) => setTplThumbUrl(e.target.value)}
                    placeholder="/assets/weddings/phuong-huan/cover.svg"
                  />
                </Field>
                <Field>
                  <Label>Mô tả ngắn phong cách mẫu</Label>
                  <Input
                    type="text"
                    value={tplDescription}
                    onChange={(e) => setTplDescription(e.target.value)}
                    placeholder="Mô tả ngắn phong cách mẫu"
                  />
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <Field>
                  <Label>Màu chủ đạo</Label>
                  <Input
                    type="color"
                    value={tplPrimaryColor}
                    onChange={(e) => setTplPrimaryColor(e.target.value)}
                    className="h-11 cursor-pointer p-1"
                  />
                </Field>
                <Field>
                  <Label>Màu phụ</Label>
                  <Input
                    type="color"
                    value={tplSecondaryColor}
                    onChange={(e) => setTplSecondaryColor(e.target.value)}
                    className="h-11 cursor-pointer p-1"
                  />
                </Field>
                <Field>
                  <Label>Màu nền</Label>
                  <Input
                    type="color"
                    value={tplBgColor}
                    onChange={(e) => setTplBgColor(e.target.value)}
                    className="h-11 cursor-pointer p-1"
                  />
                </Field>
                <Field>
                  <Label>Màu chữ</Label>
                  <Input
                    type="color"
                    value={tplTextColor}
                    onChange={(e) => setTplTextColor(e.target.value)}
                    className="h-11 cursor-pointer p-1"
                  />
                </Field>
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={isSavingTemplate}
                  loadingLabel="Đang lưu mẫu..."
                >
                  Khai báo mẫu vào kho
                </Button>
              </div>
            </form>

            {/* Danh sách Kho mẫu hiện có với nút gạt Ẩn/Hiện */}
            <Card variant="surface" className="rounded-3xl p-5 sm:p-8">
              <h3 className="text-lg font-semibold text-site-ink">
                Danh sách kho mẫu — Bật hoặc tắt hiển thị từng mẫu
              </h3>
              <p className="mt-1 text-sm text-site-muted">
                Khi ngừng bán một mẫu cũ, hãy chuyển sang trạng thái Ẩn để bảo vệ toàn bộ thiệp cưới đã phát hành trước đó.
              </p>

              <div className="mt-5 divide-y divide-site-line">
                {templates.map((tpl) => {
                  const thumbSrc =
                    resolveTemplateAssetPublicUrl(tpl.thumbnail_url) || tpl.thumbnail_url;
                  return (
                    <div
                      key={tpl.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-4"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={thumbSrc}
                          alt={tpl.name}
                          loading="lazy"
                          decoding="async"
                          className="h-16 w-16 rounded-xl border border-site-line object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-site-ink">{tpl.name}</p>
                          <p className="mt-0.5 text-xs text-site-muted">
                            Phong cách: {STYLE_LABELS[tpl.style_category]} | Đường dẫn riêng:{' '}
                            {tpl.slug}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            tpl.status === 'published'
                              ? 'success'
                              : tpl.status === 'draft'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {tpl.status === 'published'
                            ? 'Đang mở bán'
                            : tpl.status === 'draft'
                              ? 'Bản nháp'
                              : 'Đã lưu trữ'}
                        </Badge>

                        <ButtonLink
                          href={`/admin/studio?id=${encodeURIComponent(tpl.id)}`}
                          variant="secondary"
                          size="sm"
                        >
                          {tpl.status === 'draft' ? 'Sửa trong xưởng' : 'Nhân bản ở xưởng'}
                        </ButtonLink>

                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCloneTemplate(tpl)}
                        >
                          Nhân bản bản nháp
                        </Button>

                        <Button
                          variant={tpl.status === 'published' ? 'secondary' : 'primary'}
                          size="sm"
                          onClick={() => handleToggleTemplateStatus(tpl)}
                        >
                          {tpl.status === 'published' ? 'Lưu trữ (Ẩn)' : 'Mở bán công khai'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* TAB 3: CẤU HÌNH BẢNG GIÁ CHUNG */}
        <TabPanel id="pricing">
          <div className="grid gap-6 md:grid-cols-3">
            {/* Gói Cơ bản */}
            <Card variant="surface" className="space-y-4 rounded-3xl">
              <h2 className="font-serifEditorial text-xl font-semibold text-site-ink">
                Cấu hình {basicName}
              </h2>
              <Field>
                <Label>Tên hiển thị gói</Label>
                <Input
                  type="text"
                  value={basicName}
                  onChange={(e) => setBasicName(e.target.value)}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field>
                  <Label>Giá bán (VNĐ)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={basicPrice}
                    onChange={(e) => setBasicPrice(e.target.value)}
                  />
                </Field>
                <Field>
                  <Label>Số ảnh tối đa</Label>
                  <Input
                    type="number"
                    min={1}
                    value={basicMaxPhotos}
                    onChange={(e) => setBasicMaxPhotos(e.target.value)}
                  />
                </Field>
                <Field>
                  <Label>Thời hạn</Label>
                  <Input type="text" disabled value="Vĩnh viễn" />
                </Field>
              </div>
              <Field>
                <Label>Mô tả tóm tắt</Label>
                <Textarea
                  rows={2}
                  value={basicSummary}
                  onChange={(e) => setBasicSummary(e.target.value)}
                />
              </Field>
              <Field>
                <Label>Danh sách quyền lợi (mỗi dòng 1 ý)</Label>
                <Textarea
                  rows={4}
                  value={basicHighlights}
                  onChange={(e) => setBasicHighlights(e.target.value)}
                />
              </Field>
              <Button
                variant="primary"
                size="md"
                fullWidth
                loading={isSavingPricing}
                loadingLabel="Đang lưu..."
                onClick={() => handleSavePricingPackage('basic')}
              >
                Lưu cấu hình gói 1
              </Button>
            </Card>

            {/* Gói Nâng cao */}
            <Card variant="soft" className="space-y-4 rounded-3xl border border-site-line">
              <h2 className="font-serifEditorial text-xl font-semibold text-site-accent-text">
                Cấu hình {premiumName}
              </h2>
              <Field>
                <Label>Tên hiển thị gói</Label>
                <Input
                  type="text"
                  value={premiumName}
                  onChange={(e) => setPremiumName(e.target.value)}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field>
                  <Label>Giá bán (VNĐ)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={premiumPrice}
                    onChange={(e) => setPremiumPrice(e.target.value)}
                  />
                </Field>
                <Field>
                  <Label>Số ảnh tối đa</Label>
                  <Input
                    type="number"
                    min={1}
                    max={200}
                    value={premiumMaxPhotos}
                    onChange={(e) => setPremiumMaxPhotos(e.target.value)}
                  />
                </Field>
                <Field>
                  <Label>Thời hạn</Label>
                  <Input type="text" disabled value="Vĩnh viễn" />
                </Field>
              </div>
              <Field>
                <Label>Mô tả tóm tắt</Label>
                <Textarea
                  rows={2}
                  value={premiumSummary}
                  onChange={(e) => setPremiumSummary(e.target.value)}
                />
              </Field>
              <Field>
                <Label>Danh sách quyền lợi (mỗi dòng 1 ý)</Label>
                <Textarea
                  rows={4}
                  value={premiumHighlights}
                  onChange={(e) => setPremiumHighlights(e.target.value)}
                />
              </Field>
              <Button
                variant="primary"
                size="md"
                fullWidth
                loading={isSavingPricing}
                loadingLabel="Đang lưu..."
                onClick={() => handleSavePricingPackage('premium')}
              >
                Lưu cấu hình gói 2
              </Button>
            </Card>

            {/* Gói Premium (799k) */}
            <Card variant="highlight" className="space-y-4 rounded-3xl">
              <h2 className="font-serifEditorial text-xl font-semibold text-site-accent-text">
                Cấu hình {vipName}
              </h2>
              <Field>
                <Label>Tên hiển thị gói</Label>
                <Input
                  type="text"
                  value={vipName}
                  onChange={(e) => setVipName(e.target.value)}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field>
                  <Label>Giá bán (VNĐ)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={vipPrice}
                    onChange={(e) => setVipPrice(e.target.value)}
                  />
                </Field>
                <Field>
                  <Label>Số ảnh tối đa</Label>
                  <Input type="text" disabled value="Tùy chọn" />
                </Field>
                <Field>
                  <Label>Video gắn kèm</Label>
                  <Input type="text" disabled value="1 video <30s" />
                </Field>
              </div>
              <Field>
                <Label>Mô tả tóm tắt</Label>
                <Textarea
                  rows={2}
                  value={vipSummary}
                  onChange={(e) => setVipSummary(e.target.value)}
                />
              </Field>
              <Field>
                <Label>Danh sách quyền lợi (mỗi dòng 1 ý)</Label>
                <Textarea
                  rows={4}
                  value={vipHighlights}
                  onChange={(e) => setVipHighlights(e.target.value)}
                />
              </Field>
              <Button
                variant="primary"
                size="md"
                fullWidth
                loading={isSavingPricing}
                loadingLabel="Đang lưu..."
                onClick={() => handleSavePricingPackage('vip')}
              >
                Lưu cấu hình gói 3
              </Button>
            </Card>
          </div>
        </TabPanel>

        {/* TAB 4: DANH SÁCH THIỆP ĐÃ XUẤT BẢN (CHỈ ADMIN XEM) */}
        <TabPanel id="weddings-list">
          <Card variant="surface" className="rounded-3xl p-5 sm:p-8">
            <h2 className="font-serifEditorial text-xl font-semibold text-site-ink">
              Danh sách thiệp cưới đã xuất bản
            </h2>
            <p className="mt-1 text-sm text-site-muted">
              Theo dõi liên kết, mã PIN bảo mật 6 số của từng cặp đôi và bật/tắt trạng thái hiển thị thiệp.
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-site-line bg-site-surface-soft">
                    <th className="px-3.5 py-3 font-semibold text-site-ink">Cặp đôi</th>
                    <th className="px-3.5 py-3 font-semibold text-site-ink">Liên kết nhanh</th>
                    <th className="px-3.5 py-3 font-semibold text-site-ink">Gói &amp; Số ảnh</th>
                    <th className="px-3.5 py-3 font-semibold text-site-ink">Mã PIN (6 số)</th>
                    <th className="px-3.5 py-3 font-semibold text-site-ink">Trạng thái</th>
                    <th className="px-3.5 py-3 font-semibold text-site-ink">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-site-line">
                  {weddings.map((w) => {
                    const effectivePkg = resolveEffectiveWeddingPackageType(
                      w.package_type,
                      w.custom_config,
                    );
                    const hasVideo = Boolean(w.custom_config?.video_url);
                    const matchedPkgSpec = pricingPackages.find((p) => p.code === effectivePkg);

                    return (
                      <tr key={w.id}>
                        <td className="px-3.5 py-3.5 font-medium text-site-ink">
                          <div>
                            {w.groom_info.short_name} &amp; {w.bride_info.short_name}
                          </div>
                          {(w.custom_config?.customer_name || w.custom_config?.customer_phone) && (
                            <div className="mt-0.5 text-xs font-normal text-site-muted">
                              Khách: {w.custom_config.customer_name || 'Chưa rõ'}
                              {w.custom_config.customer_phone
                                ? ` - ${w.custom_config.customer_phone}`
                                : ''}
                            </div>
                          )}
                          {w.custom_config?.custom_design_idea && (
                            <div
                              className="mt-1 max-w-[230px] truncate text-xs font-normal text-site-accent-text"
                              title={w.custom_config.custom_design_idea}
                            >
                              Ý tưởng: {w.custom_config.custom_design_idea}
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-3.5">
                          <div className="flex flex-wrap gap-2">
                            <ButtonLink href={`/${w.slug}`} external variant="secondary" size="sm">
                              Mở thiệp
                            </ButtonLink>
                            <ButtonLink
                              href={`/quan-ly/${w.slug}`}
                              external
                              variant="secondary"
                              size="sm"
                            >
                              Trang quản lý
                            </ButtonLink>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const origin =
                                  typeof window !== 'undefined' ? window.location.origin : '';
                                void copyTextToClipboard(`${origin}/${w.slug}`);
                                setGlobalNotice('Đã sao chép liên kết thiệp cưới.');
                              }}
                            >
                              Sao chép liên kết
                            </Button>
                          </div>
                        </td>
                        <td className="px-3.5 py-3.5 text-site-ink">
                          <div>
                            {matchedPkgSpec?.name ?? effectivePkg} ({w.album_urls.length} ảnh)
                          </div>
                          {effectivePkg === 'vip' && (
                            <div className="mt-1 text-xs font-medium text-site-accent-text">
                              {hasVideo ? 'Đã gắn video (<30s)' : 'Chưa gắn video'}
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-3.5 font-mono font-bold tracking-widest text-site-ink">
                          {w.passcode}
                        </td>
                        <td className="px-3.5 py-3.5">
                          <Badge variant={w.is_active ? 'success' : 'neutral'}>
                            {w.is_active ? 'Đang hoạt động' : 'Đã đóng'}
                          </Badge>
                        </td>
                        <td className="px-3.5 py-3.5">
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleOpenWeddingVideoModal(w)}
                            >
                              Gắn video &amp; gói
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleToggleWeddingActive(w)}
                            >
                              {w.is_active ? 'Tạm đóng thiệp' : 'Mở lại thiệp'}
                            </Button>
                            <Button
                              variant="danger-outline"
                              size="sm"
                              onClick={() => setCleanupConfirmWedding(w)}
                            >
                              Dọn ảnh lưu trữ
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </TabPanel>

        {/* TAB 5: DANH SÁCH ĐƠN ĐẶT LÀM THIỆP MỚI (CHỈ ADMIN XEM) */}
        <TabPanel id="orders-list">
          <Card variant="surface" className="rounded-3xl p-5 sm:p-8">
            <h2 className="font-serifEditorial text-xl font-semibold text-site-ink">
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
                      const matchedOrderPkg = pricingPackages.find(
                        (p) => p.code === order.package_type,
                      );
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
                                  handleChangeOrderStatus(order.id, e.target.value as OrderStatus)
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
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleStartCreateFromOrder(order)}
                            >
                              Khởi tạo thiệp ngay
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </TabPanel>
      </Tabs>

      {/* Hộp thoại quản trị gắn/sửa video <30s & nâng cấp gói trên thiệp đã xuất bản */}
      <Dialog
        open={Boolean(editingVideoWedding)}
        onClose={() => {
          if (!isSavingModalVideo) {
            setEditingVideoWedding(null);
          }
        }}
        closeOnBackdropClick={!isSavingModalVideo}
        maxWidthClassName="sm:max-w-xl"
        title={
          editingVideoWedding
            ? `${editingVideoWedding.groom_info.short_name} & ${editingVideoWedding.bride_info.short_name}`
            : ''
        }
        description="Quản trị gói dịch vụ & Video kỷ niệm"
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={isSavingModalVideo}
              onClick={() => setEditingVideoWedding(null)}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={isSavingModalVideo}
              loadingLabel="Đang lưu..."
              onClick={handleSaveWeddingVideoModal}
            >
              Lưu thay đổi
            </Button>
          </div>
        }
      >
        {editingVideoWedding && (
          <div className="space-y-5">
            <Field>
              <Label>Gói dịch vụ áp dụng</Label>
              <Select
                value={modalPackageType}
                disabled={isSavingModalVideo}
                onChange={(e) => setModalPackageType(e.target.value as PricingPackageType)}
              >
                {pricingPackages.map((pkg) => (
                  <option key={pkg.code} value={pkg.code}>
                    {pkg.name} ({pkg.price_display}) - {pkg.photo_limit_label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field>
              <Label>Ghi chú ý tưởng làm thiệp theo yêu cầu (tùy chọn)</Label>
              <Textarea
                rows={2}
                maxLength={1000}
                disabled={isSavingModalVideo}
                value={modalCustomIdea}
                onChange={(e) => setModalCustomIdea(e.target.value)}
                placeholder="Ghi chú riêng của khách hàng về số lượng ảnh hoặc bố cục thiệp..."
              />
            </Field>

            {modalPackageType === 'vip' ? (
              <VideoManagerField
                weddingSlug={editingVideoWedding.slug}
                value={modalVideoValue}
                onChange={setModalVideoValue}
                disabled={isSavingModalVideo}
              />
            ) : (
              <Notice variant="info">
                Chuyển sang gói cao cấp kèm video để gắn video kỷ niệm dưới 30 giây và mở tùy chọn số lượng ảnh không giới hạn.
              </Notice>
            )}
          </div>
        )}
      </Dialog>

      {/* Hộp thoại xác nhận dọn tệp lưu trữ dư thừa của thiệp cưới */}
      <Dialog
        open={Boolean(cleanupConfirmWedding)}
        onClose={() => {
          if (!isCleaningStorage) {
            setCleanupConfirmWedding(null);
          }
        }}
        closeOnBackdropClick={!isCleaningStorage}
        title="Xác nhận dọn kho lưu trữ ảnh"
        description={
          cleanupConfirmWedding
            ? `Thao tác này sẽ xóa toàn bộ tệp ảnh và nhạc không còn sử dụng của thiệp ${cleanupConfirmWedding.groom_info.short_name} & ${cleanupConfirmWedding.bride_info.short_name}.`
            : undefined
        }
        footer={
          <div className="flex justify-end gap-2.5">
            <Button
              variant="secondary"
              size="md"
              disabled={isCleaningStorage}
              onClick={() => setCleanupConfirmWedding(null)}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={isCleaningStorage}
              loadingLabel="Đang dọn..."
              onClick={handleConfirmCleanupStorage}
            >
              Xác nhận dọn ảnh
            </Button>
          </div>
        }
      >
        <Notice variant="warning">
          Các tệp đang hiển thị trên thiệp sẽ được giữ nguyên, chỉ các tệp cũ dư thừa bị xóa khỏi kho lưu trữ ảnh.
        </Notice>
      </Dialog>
    </div>
  );
}
