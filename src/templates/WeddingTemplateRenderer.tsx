'use client';

import dynamic from 'next/dynamic';
import type { RenderedWeddingPayload } from '@/services/wedding-renderer.service';
import type { PreferredGuestSide } from '@/utils/guest-personalization';

const DynamicStudioTemplate = dynamic(() =>
  import('./DynamicStudioTemplate').then((mod) => mod.DynamicStudioTemplate),
);
const LivestreamTemplate = dynamic(() =>
  import('./LivestreamTemplate').then((mod) => mod.LivestreamTemplate),
);
const VintageCollageTemplate = dynamic(() =>
  import('./VintageCollageTemplate').then((mod) => mod.VintageCollageTemplate),
);
const CrimsonDoubleHappinessTemplate = dynamic(() =>
  import('./CrimsonDoubleHappinessTemplate').then((mod) => mod.CrimsonDoubleHappinessTemplate),
);
const LongPhungEmeraldTemplate = dynamic(() =>
  import('./LongPhungEmeraldTemplate').then((mod) => mod.LongPhungEmeraldTemplate),
);
const BaroqueCrimsonTemplate = dynamic(() =>
  import('./BaroqueCrimsonTemplate').then((mod) => mod.BaroqueCrimsonTemplate),
);
const LongPhungTemplate = dynamic(() =>
  import('./LongPhungTemplate').then((mod) => mod.LongPhungTemplate),
);
const LoveLetterTemplate = dynamic(() =>
  import('./LoveLetterTemplate').then((mod) => mod.LoveLetterTemplate),
);
const MinimalismBurgundyTemplate = dynamic(() =>
  import('./MinimalismBurgundyTemplate').then((mod) => mod.MinimalismBurgundyTemplate),
);
const MinimalismBrownTemplate = dynamic(() =>
  import('./MinimalismBrownTemplate').then((mod) => mod.MinimalismBrownTemplate),
);
const RenTheuTrangTemplate = dynamic(() =>
  import('./RenTheuTrangTemplate').then((mod) => mod.RenTheuTrangTemplate),
);
const TraditionalCrimsonTemplate = dynamic(() =>
  import('./TraditionalCrimsonTemplate').then((mod) => mod.TraditionalCrimsonTemplate),
);
const MinimalistIvoryTemplate = dynamic(() =>
  import('./MinimalistIvoryTemplate').then((mod) => mod.MinimalistIvoryTemplate),
);
const ChibiSweetTemplate = dynamic(() =>
  import('./ChibiSweetTemplate').then((mod) => mod.ChibiSweetTemplate),
);
const ModernElegantTemplate = dynamic(() =>
  import('./ModernElegantTemplate').then((mod) => mod.ModernElegantTemplate),
);
const KhungDemDiuEmTemplate = dynamic(() =>
  import('./KhungDemDiuEmTemplate').then((mod) => mod.KhungDemDiuEmTemplate),
);
const NgayThanhDoiTemplate = dynamic(() =>
  import('./NgayThanhDoiTemplate').then((mod) => mod.NgayThanhDoiTemplate),
);
const SongHyHongLienTemplate = dynamic(() =>
  import('./SongHyHongLienTemplate').then((mod) => mod.SongHyHongLienTemplate),
);
const ToDuyenXanhTemplate = dynamic(() =>
  import('./ToDuyenXanhTemplate').then((mod) => mod.ToDuyenXanhTemplate),
);
const HoaLuaNauTemplate = dynamic(() =>
  import('./HoaLuaNauTemplate').then((mod) => mod.HoaLuaNauTemplate),
);
const AnhDaoHongTemplate = dynamic(() =>
  import('./AnhDaoHongTemplate').then((mod) => mod.AnhDaoHongTemplate),
);
const ChibiChuHyCamTemplate = dynamic(() =>
  import('./ChibiChuHyCamTemplate').then((mod) => mod.ChibiChuHyCamTemplate),
);
const PhongDoILoveYouTemplate = dynamic(() =>
  import('./PhongDoILoveYouTemplate').then((mod) => mod.PhongDoILoveYouTemplate),
);
const GiayDoXeAnhTemplate = dynamic(() =>
  import('./GiayDoXeAnhTemplate').then((mod) => mod.GiayDoXeAnhTemplate),
);
const HoangKimIiTimTemplate = dynamic(() =>
  import('./HoangKimIiTimTemplate').then((mod) => mod.HoangKimIiTimTemplate),
);
const HoangKimIiDoTemplate = dynamic(() =>
  import('./HoangKimIiDoTemplate').then((mod) => mod.HoangKimIiDoTemplate),
);
const PhongBiXanhReuTemplate = dynamic(() =>
  import('./PhongBiXanhReuTemplate').then((mod) => mod.PhongBiXanhReuTemplate),
);
const TrangXamNoDoTemplate = dynamic(() =>
  import('./TrangXamNoDoTemplate').then((mod) => mod.TrangXamNoDoTemplate),
);
const LongPhungDoTemplate = dynamic(() =>
  import('./LongPhungDoTemplate').then((mod) => mod.LongPhungDoTemplate),
);
const GreenLoveTemplate = dynamic(() =>
  import('./GreenLoveTemplate').then((mod) => mod.GreenLoveTemplate),
);
const ThiepCuoi110PreTemplate = dynamic(() =>
  import('./ThiepCuoi110PreTemplate').then((mod) => mod.ThiepCuoi110PreTemplate),
);
const HoaMocNauTemplate = dynamic(() =>
  import('./HoaMocNauTemplate').then((mod) => mod.HoaMocNauTemplate),
);
const LongPhungHuyenTemplate = dynamic(() =>
  import('./LongPhungHuyenTemplate').then((mod) => mod.LongPhungHuyenTemplate),
);
const ThiepCuoi44Template = dynamic(() =>
  import('./ThiepCuoi44Template').then((mod) => mod.ThiepCuoi44Template),
);
const ThiepCuoi2Template = dynamic(() =>
  import('./ThiepCuoi2Template').then((mod) => mod.ThiepCuoi2Template),
);
const ThiepCuoi53Template = dynamic(() =>
  import('./ThiepCuoi53Template').then((mod) => mod.ThiepCuoi53Template),
);
const ThiepCuoi47Template = dynamic(() =>
  import('./ThiepCuoi47Template').then((mod) => mod.ThiepCuoi47Template),
);
const ThiepCuoi14Template = dynamic(() =>
  import('./ThiepCuoi14Template').then((mod) => mod.ThiepCuoi14Template),
);
const ThiepCuoi68Template = dynamic(() =>
  import('./ThiepCuoi68Template').then((mod) => mod.ThiepCuoi68Template),
);
const RoyalIvoryTemplate = dynamic(() =>
  import('./RoyalIvoryTemplate').then((mod) => mod.RoyalIvoryTemplate),
);
const NavyRomanceTemplate = dynamic(() =>
  import('./NavyRomanceTemplate').then((mod) => mod.NavyRomanceTemplate),
);
const RubyCallaTemplate = dynamic(() =>
  import('./RubyCallaTemplate').then((mod) => mod.RubyCallaTemplate),
);
const OliveCallaTemplate = dynamic(() =>
  import('./OliveCallaTemplate').then((mod) => mod.OliveCallaTemplate),
);
const VelvetRomanceTemplate = dynamic(() =>
  import('./VelvetRomanceTemplate').then((mod) => mod.VelvetRomanceTemplate),
);
const GoldenHourTemplate = dynamic(() =>
  import('./GoldenHourTemplate').then((mod) => mod.GoldenHourTemplate),
);
const PinkLoveTemplate = dynamic(() =>
  import('./PinkLoveTemplate').then((mod) => mod.PinkLoveTemplate),
);
const LotusGraceTemplate = dynamic(() =>
  import('./LotusGraceTemplate').then((mod) => mod.LotusGraceTemplate),
);
const HongLienTemplate = dynamic(() =>
  import('./HongLienTemplate').then((mod) => mod.HongLienTemplate),
);
const BachLienTemplate = dynamic(() =>
  import('./BachLienTemplate').then((mod) => mod.BachLienTemplate),
);
const RedWineTemplate = dynamic(() =>
  import('./RedWineTemplate').then((mod) => mod.RedWineTemplate),
);
const FloralGardenTemplate = dynamic(() =>
  import('./FloralGardenTemplate').then((mod) => mod.FloralGardenTemplate),
);
const ThanhDatTemplate = dynamic(() =>
  import('./ThanhDatTemplate').then((mod) => mod.ThanhDatTemplate),
);
const PearlOrchidTemplate = dynamic(() =>
  import('./PearlOrchidTemplate').then((mod) => mod.PearlOrchidTemplate),
);
const AutumnTemplate = dynamic(() =>
  import('./AutumnTemplate').then((mod) => mod.AutumnTemplate),
);
const VietHoangTemplate = dynamic(() =>
  import('./VietHoangTemplate').then((mod) => mod.VietHoangTemplate),
);

const JMII_TEMPLATE_COMPONENTS = {
  'royal-ivory': RoyalIvoryTemplate,
  'navy-romance': NavyRomanceTemplate,
  'ruby-calla': RubyCallaTemplate,
  'olive-calla': OliveCallaTemplate,
  'velvet-romance': VelvetRomanceTemplate,
  'golden-hour': GoldenHourTemplate,
  'pink-love': PinkLoveTemplate,
  'lotus-grace': LotusGraceTemplate,
  'hong-lien': HongLienTemplate,
  'bach-lien': BachLienTemplate,
  'red-wine': RedWineTemplate,
  'floral-garden': FloralGardenTemplate,
  'thanh-dat': ThanhDatTemplate,
  'pearl-orchid': PearlOrchidTemplate,
  autumn: AutumnTemplate,
  'viet-hoang': VietHoangTemplate,
} as const;

interface WeddingTemplateRendererProps {
  payload: RenderedWeddingPayload;
  guestName: string;
  preferredSide?: PreferredGuestSide;
}

/**
 * Bộ điều phối chọn giao diện mẫu sử dụng next/dynamic tách gói JavaScript cho từng mẫu riêng biệt:
 * - Nhánh ai_dynamic đi qua DynamicStudioTemplate.
 * - Giữ nguyên 4 nhánh mẫu thiết kế tay (static) hiện có.
 */
export function WeddingTemplateRenderer({
  payload,
  guestName,
  preferredSide = null,
}: WeddingTemplateRendererProps) {
  if (payload.template.render_mode === 'ai_dynamic') {
    return (
      <DynamicStudioTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  const styleCategory = payload.template.style_category;
  const layoutVariant = payload.template.default_config?.layout_variant;

  const matchedJmiiSlug = (
    layoutVariant && layoutVariant in JMII_TEMPLATE_COMPONENTS
      ? layoutVariant
      : payload.template.slug in JMII_TEMPLATE_COMPONENTS
        ? payload.template.slug
        : null
  ) as keyof typeof JMII_TEMPLATE_COMPONENTS | null;

  if (matchedJmiiSlug) {
    const JmiiTemplate = JMII_TEMPLATE_COMPONENTS[matchedJmiiSlug];
    return (
      <JmiiTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'thiep-cuoi-68' ||
    payload.template.slug === 'thiep-cuoi-68' ||
    layoutVariant === 'nang-xanh-chu-vang' ||
    payload.template.slug === 'nang-xanh-chu-vang'
  ) {
    return (
      <ThiepCuoi68Template
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'thiep-cuoi-14' ||
    payload.template.slug === 'thiep-cuoi-14' ||
    layoutVariant === 'be-kem-khung-vom' ||
    payload.template.slug === 'be-kem-khung-vom'
  ) {
    return (
      <ThiepCuoi14Template
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'thiep-cuoi-47' ||
    payload.template.slug === 'thiep-cuoi-47' ||
    layoutVariant === 'xe-hoa-do-ruou' ||
    payload.template.slug === 'xe-hoa-do-ruou'
  ) {
    return (
      <ThiepCuoi47Template
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'thiep-cuoi-53' ||
    payload.template.slug === 'thiep-cuoi-53' ||
    layoutVariant === 'phong-bi-xanh-duong' ||
    payload.template.slug === 'phong-bi-xanh-duong'
  ) {
    return (
      <ThiepCuoi53Template
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'thiep-cuoi-2' ||
    payload.template.slug === 'thiep-cuoi-2' ||
    layoutVariant === 'dong-co-fall-in-love' ||
    payload.template.slug === 'dong-co-fall-in-love'
  ) {
    return (
      <ThiepCuoi2Template
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'thiep-cuoi-44' ||
    payload.template.slug === 'thiep-cuoi-44' ||
    layoutVariant === 'phong-bi-kem-hoa-cuc' ||
    payload.template.slug === 'phong-bi-kem-hoa-cuc'
  ) {
    return (
      <ThiepCuoi44Template
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'long-phung-huyen' ||
    payload.template.slug === 'long-phung-huyen' ||
    layoutVariant === 'dragon-phoenix-black' ||
    payload.template.slug === 'dragon-phoenix-black'
  ) {
    return (
      <LongPhungHuyenTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'hoa-moc-nau' ||
    payload.template.slug === 'hoa-moc-nau' ||
    layoutVariant === 'boho-floral-brown' ||
    payload.template.slug === 'boho-floral-brown'
  ) {
    return (
      <HoaMocNauTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'thiep-cuoi-110-pre' ||
    payload.template.slug === 'thiep-cuoi-110-pre'
  ) {
    return (
      <ThiepCuoi110PreTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'green-love' ||
    payload.template.slug === 'green-love'
  ) {
    return (
      <GreenLoveTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'long-phung-do' ||
    payload.template.slug === 'long-phung-do'
  ) {
    return (
      <LongPhungDoTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'trang-xam-no-do' ||
    payload.template.slug === 'trang-xam-no-do' ||
    payload.template.slug === 'thiep-cuoi-56'
  ) {
    return (
      <TrangXamNoDoTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'phong-bi-xanh-reu' ||
    payload.template.slug === 'phong-bi-xanh-reu' ||
    payload.template.slug === 'thiep-cuoi-148'
  ) {
    return (
      <PhongBiXanhReuTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'hoang-kim-ii-tim' ||
    payload.template.slug === 'hoang-kim-ii-tim'
  ) {
    return (
      <HoangKimIiTimTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'hoang-kim-ii-do' ||
    payload.template.slug === 'hoang-kim-ii-do'
  ) {
    return (
      <HoangKimIiDoTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'giay-do-xe-anh' ||
    payload.template.slug === 'giay-do-xe-anh' ||
    payload.template.slug === 'thiep-cuoi-7'
  ) {
    return (
      <GiayDoXeAnhTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'phong-do-i-love-you' ||
    payload.template.slug === 'phong-do-i-love-you' ||
    payload.template.slug === 'thiep-cuoi-18'
  ) {
    return (
      <PhongDoILoveYouTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'chibi-chu-hy-cam' ||
    payload.template.slug === 'chibi-chu-hy-cam' ||
    payload.template.slug === 'thiep-cuoi-158'
  ) {
    return (
      <ChibiChuHyCamTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'anh-dao-hong' ||
    payload.template.slug === 'anh-dao-hong'
  ) {
    return (
      <AnhDaoHongTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'hoa-lua-nau' ||
    payload.template.slug === 'hoa-lua-nau'
  ) {
    return (
      <HoaLuaNauTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'to-duyen-xanh' ||
    payload.template.slug === 'to-duyen-xanh'
  ) {
    return (
      <ToDuyenXanhTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'song-hy-hong-lien' ||
    payload.template.slug === 'song-hy-hong-lien'
  ) {
    return (
      <SongHyHongLienTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'ngay-thanh-doi' ||
    payload.template.slug === 'ngay-thanh-doi'
  ) {
    return (
      <NgayThanhDoiTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'khung-dem-diu-em' ||
    payload.template.slug === 'khung-dem-diu-em'
  ) {
    return (
      <KhungDemDiuEmTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'crimson-double-happiness' ||
    payload.template.slug === 'crimson-double-happiness'
  ) {
    return (
      <CrimsonDoubleHappinessTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'vintage-collage' ||
    payload.template.slug === 'vintage-crimson-collage'
  ) {
    return (
      <VintageCollageTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'livestream-on-air' ||
    payload.template.slug === 'livestream-on-air'
  ) {
    return (
      <LivestreamTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'long-phung-green' ||
    payload.template.slug === 'long-phung-emerald'
  ) {
    return (
      <LongPhungEmeraldTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'baroque-crimson' ||
    payload.template.slug === 'baroque-crimson-gold'
  ) {
    return (
      <BaroqueCrimsonTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'long-phung-red' ||
    payload.template.slug === 'long-phung-red'
  ) {
    return (
      <LongPhungTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'love-letter-toast' ||
    payload.template.slug === 'love-letter-toast'
  ) {
    return (
      <LoveLetterTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'burgundy-editorial' ||
    layoutVariant === 'minimalism-do-dam' ||
    payload.template.slug === 'minimalism-burgundy-velvet' ||
    payload.template.slug === 'minimalism-do-dam'
  ) {
    return (
      <MinimalismBurgundyTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'brown-editorial' ||
    layoutVariant === 'minimalism-nau' ||
    layoutVariant === 'minimalism-nau-dam' ||
    payload.template.slug === 'minimalism-nau' ||
    payload.template.slug === 'minimalism-nau-dam'
  ) {
    return (
      <MinimalismBrownTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (
    layoutVariant === 'ren-theu-trang' ||
    payload.template.slug === 'ren-theu-trang'
  ) {
    return (
      <RenTheuTrangTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (styleCategory === 'traditional') {
    return (
      <TraditionalCrimsonTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (styleCategory === 'minimalist') {
    return (
      <MinimalistIvoryTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  if (styleCategory === 'chibi') {
    return (
      <ChibiSweetTemplate
        payload={payload}
        guestName={guestName}
        preferredSide={preferredSide}
      />
    );
  }

  return (
    <ModernElegantTemplate
      payload={payload}
      guestName={guestName}
      preferredSide={preferredSide}
    />
  );
}
