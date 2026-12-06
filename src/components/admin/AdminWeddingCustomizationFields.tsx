'use client';

import { useState } from 'react';
import { Badge, Button, Card, Field, Input, Label, Textarea } from '@/components/ui';
import type {
  DresscodeConfig,
  TimelineItem,
  WeddingCopyOverrides,
  WeddingRecord,
  WeddingSectionTitlesOverride,
} from '@/types/wedding.types';
import {
  VIETNAMESE_SECTION_TITLE_PRESETS,
  type WeddingSectionTitleKey,
} from '@/utils/wedding-copy';

export interface WeddingSectionToggleState {
  showLoveStory: boolean;
  showTimeline: boolean;
  showDresscode: boolean;
  showCountdown: boolean;
  showAlbum: boolean;
  showMap: boolean;
  showBankInfo: boolean;
  showRsvp: boolean;
}

export interface TimelineDraftItem {
  time: string;
  title: string;
  description: string;
}

export interface DresscodeColorDraft {
  name: string;
  hex: string;
}

export interface WeddingCustomizationFormState {
  toggles: WeddingSectionToggleState;
  heroInviteLabel: string;
  groomCeremonyName: string;
  brideCeremonyName: string;
  loveStoryText: string;
  timelineItems: TimelineDraftItem[];
  dresscodeNote: string;
  dresscodeGentlemanNote: string;
  dresscodeLadyNote: string;
  dresscodeColors: DresscodeColorDraft[];
  rsvpSubtitle: string;
  thankYouMessage: string;
  vietnameseTitlesEnabled: boolean;
  sectionTitles: Record<WeddingSectionTitleKey, string>;
}

const DEFAULT_EMPTY_SECTION_TITLES: Record<WeddingSectionTitleKey, string> = {
  save_the_date: '',
  our_story: '',
  timeline: '',
  dress_code: '',
  countdown: '',
  album: '',
  rsvp: '',
  thank_you: '',
};

export function createEmptyWeddingCustomizationState(): WeddingCustomizationFormState {
  return {
    toggles: {
      showLoveStory: true,
      showTimeline: true,
      showDresscode: true,
      showCountdown: true,
      showAlbum: true,
      showMap: true,
      showBankInfo: true,
      showRsvp: true,
    },
    heroInviteLabel: '',
    groomCeremonyName: '',
    brideCeremonyName: '',
    loveStoryText: '',
    timelineItems: [],
    dresscodeNote: '',
    dresscodeGentlemanNote: '',
    dresscodeLadyNote: '',
    dresscodeColors: [],
    rsvpSubtitle: '',
    thankYouMessage: '',
    vietnameseTitlesEnabled: false,
    sectionTitles: { ...DEFAULT_EMPTY_SECTION_TITLES },
  };
}

const DEFAULT_SYSTEM_QUOTE =
  'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao đối với gia đình chúng tôi.';

export function cleanSystemDefaultQuote(raw?: string | null): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed === DEFAULT_SYSTEM_QUOTE) {
    return '';
  }
  return trimmed;
}

export function mapWeddingToCustomizationState(
  wedding: WeddingRecord,
): WeddingCustomizationFormState {
  const custom = wedding.custom_config ?? {};
  const copy = custom.copy_overrides ?? {};
  const titles = copy.section_titles ?? {};

  const groomCeremony = (wedding.groom_event?.ceremony_name ?? '').trim();
  const brideCeremony = (wedding.bride_event?.ceremony_name ?? '').trim();

  return {
    toggles: {
      showLoveStory: custom.show_love_story !== false,
      showTimeline: custom.show_timeline !== false,
      showDresscode: custom.show_dresscode !== false,
      showCountdown: custom.show_countdown !== false,
      showAlbum: custom.show_album !== false,
      showMap: custom.show_map !== false,
      showBankInfo: custom.show_bank_info !== false,
      showRsvp: custom.show_rsvp !== false,
    },
    heroInviteLabel: copy.hero_invite_label ?? '',
    groomCeremonyName:
      groomCeremony && groomCeremony !== 'Lễ Thành Hôn (Nhà Trai)' ? groomCeremony : '',
    brideCeremonyName:
      brideCeremony && brideCeremony !== 'Lễ Vu Quy (Nhà Gái)' ? brideCeremony : '',
    loveStoryText: copy.love_story_text ?? wedding.love_story?.[0]?.description ?? '',
    timelineItems: Array.isArray(wedding.timeline)
      ? wedding.timeline.map((item) => ({
          time: item.time || '',
          title: item.title || '',
          description: item.description || '',
        }))
      : [],
    dresscodeNote: custom.dresscode?.note ?? '',
    dresscodeGentlemanNote: copy.dresscode_gentleman_note ?? '',
    dresscodeLadyNote: copy.dresscode_lady_note ?? '',
    dresscodeColors: Array.isArray(custom.dresscode?.colors)
      ? custom.dresscode.colors.map((item) => ({
          name: item.name || 'Màu tự chọn',
          hex: item.hex || '#C49A6C',
        }))
      : [],
    rsvpSubtitle: copy.rsvp_subtitle ?? '',
    thankYouMessage: copy.thank_you_message ?? '',
    vietnameseTitlesEnabled: Boolean(copy.vietnamese_titles_enabled),
    sectionTitles: {
      save_the_date: titles.save_the_date ?? '',
      our_story: titles.our_story ?? '',
      timeline: titles.timeline ?? '',
      dress_code: titles.dress_code ?? '',
      countdown: titles.countdown ?? '',
      album: titles.album ?? '',
      rsvp: titles.rsvp ?? '',
      thank_you: titles.thank_you ?? '',
    },
  };
}

export function validateCustomizationState(state: WeddingCustomizationFormState): string | null {
  for (let i = 0; i < state.timelineItems.length; i += 1) {
    const row = state.timelineItems[i];
    if (!row) continue;
    const hasTime = Boolean(row.time.trim());
    const hasTitle = Boolean(row.title.trim());
    if ((hasTime && !hasTitle) || (!hasTime && hasTitle)) {
      return `Mốc lịch trình thứ ${i + 1} cần điền đủ cả Giờ và Tên hoạt động (hoặc xóa dòng trống).`;
    }
    if (hasTime && row.time.trim().length < 2) {
      return `Giờ ở mốc lịch trình thứ ${i + 1} cần ít nhất 2 ký tự (ví dụ: 09:00).`;
    }
    if (hasTitle && row.title.trim().length < 2) {
      return `Tên hoạt động ở mốc lịch trình thứ ${i + 1} cần ít nhất 2 ký tự.`;
    }
  }
  return null;
}

export function buildCustomizationApiPayload(state: WeddingCustomizationFormState): {
  groomCeremonyName: string;
  brideCeremonyName: string;
  timeline: TimelineItem[];
  dresscode: DresscodeConfig | null;
  copy_overrides: WeddingCopyOverrides | null;
  section_toggles: {
    show_countdown: boolean;
    show_album: boolean;
    show_dresscode: boolean;
    show_love_story: boolean;
    show_timeline: boolean;
    show_bank_info: boolean;
    show_rsvp: boolean;
    show_map: boolean;
  };
} {
  const timeline: TimelineItem[] = state.timelineItems
    .filter((row) => row.time.trim().length >= 2 && row.title.trim().length >= 2)
    .map((row) => ({
      time: row.time.trim(),
      title: row.title.trim(),
      description: row.description.trim() || null,
      side: 'both',
    }));

  const cleanedDressNote = state.dresscodeNote.trim();
  const cleanedColors = state.dresscodeColors
    .filter((c) => /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c.hex.trim()))
    .map((c, idx) => ({
      name: c.name.trim() || `Màu ${idx + 1}`,
      hex: c.hex.trim(),
    }));

  const dresscode: DresscodeConfig | null =
    cleanedDressNote || cleanedColors.length > 0
      ? {
          title: state.sectionTitles.dress_code.trim() || null,
          note: cleanedDressNote || null,
          colors: cleanedColors,
        }
      : null;

  const cleanedSectionTitles: WeddingSectionTitlesOverride = {};
  (Object.keys(state.sectionTitles) as WeddingSectionTitleKey[]).forEach((key) => {
    const val = state.sectionTitles[key].trim();
    if (val) {
      cleanedSectionTitles[key] = val;
    }
  });

  const hasSectionTitles = Object.keys(cleanedSectionTitles).length > 0;
  const copyOverrides: WeddingCopyOverrides = {
    ...(state.heroInviteLabel.trim() ? { hero_invite_label: state.heroInviteLabel.trim() } : {}),
    ...(state.loveStoryText.trim() ? { love_story_text: state.loveStoryText.trim() } : {}),
    ...(state.dresscodeGentlemanNote.trim()
      ? { dresscode_gentleman_note: state.dresscodeGentlemanNote.trim() }
      : {}),
    ...(state.dresscodeLadyNote.trim()
      ? { dresscode_lady_note: state.dresscodeLadyNote.trim() }
      : {}),
    ...(state.rsvpSubtitle.trim() ? { rsvp_subtitle: state.rsvpSubtitle.trim() } : {}),
    ...(state.thankYouMessage.trim()
      ? { thank_you_message: state.thankYouMessage.trim() }
      : {}),
    ...(state.vietnameseTitlesEnabled ? { vietnamese_titles_enabled: true } : {}),
    ...(hasSectionTitles ? { section_titles: cleanedSectionTitles } : {}),
  };

  return {
    groomCeremonyName: state.groomCeremonyName.trim() || 'Lễ Thành Hôn (Nhà Trai)',
    brideCeremonyName: state.brideCeremonyName.trim() || 'Lễ Vu Quy (Nhà Gái)',
    timeline,
    dresscode,
    copy_overrides: Object.keys(copyOverrides).length > 0 ? copyOverrides : null,
    section_toggles: {
      show_countdown: state.toggles.showCountdown,
      show_album: state.toggles.showAlbum,
      show_dresscode: state.toggles.showDresscode,
      show_love_story: state.toggles.showLoveStory,
      show_timeline: state.toggles.showTimeline,
      show_bank_info: state.toggles.showBankInfo,
      show_rsvp: state.toggles.showRsvp,
      show_map: state.toggles.showMap,
    },
  };
}

const SECTION_TOGGLE_ITEMS: { key: keyof WeddingSectionToggleState; label: string }[] = [
  { key: 'showLoveStory', label: 'Câu chuyện tình yêu' },
  { key: 'showTimeline', label: 'Lịch trình buổi lễ' },
  { key: 'showDresscode', label: 'Trang phục gợi ý' },
  { key: 'showCountdown', label: 'Đồng hồ đếm ngược' },
  { key: 'showAlbum', label: 'Album ảnh cưới' },
  { key: 'showMap', label: 'Bản đồ chỉ đường' },
  { key: 'showBankInfo', label: 'Hộp mừng cưới / QR' },
  { key: 'showRsvp', label: 'Xác nhận tham dự & Lời chúc' },
];

const SECTION_TITLE_FIELDS: {
  key: WeddingSectionTitleKey;
  label: string;
  placeholder: string;
}[] = [
  { key: 'save_the_date', label: 'Tiêu đề mở đầu', placeholder: 'Mặc định mẫu (ví dụ: Save the date)' },
  { key: 'our_story', label: 'Tiêu đề Câu chuyện', placeholder: 'Mặc định mẫu (ví dụ: Our story)' },
  { key: 'timeline', label: 'Tiêu đề Lịch trình', placeholder: 'Mặc định mẫu (ví dụ: Timeline)' },
  { key: 'dress_code', label: 'Tiêu đề Trang phục', placeholder: 'Mặc định mẫu (ví dụ: Dress code)' },
  { key: 'countdown', label: 'Tiêu đề Đếm ngược', placeholder: 'Mặc định mẫu (ví dụ: Countdown)' },
  { key: 'album', label: 'Tiêu đề Album ảnh', placeholder: 'Mặc định mẫu (ví dụ: Album of love)' },
  { key: 'rsvp', label: 'Tiêu đề Xác nhận tham dự', placeholder: 'Mặc định mẫu (ví dụ: Xác nhận tham dự)' },
  { key: 'thank_you', label: 'Tiêu đề Lời cảm ơn', placeholder: 'Mặc định mẫu (ví dụ: Thank you!)' },
];

const PRESET_TIMELINE_ROWS: TimelineDraftItem[] = [
  { time: '09:30', title: 'Đón khách và chụp ảnh lưu niệm', description: '' },
  { time: '11:00', title: 'Nghi lễ thành hôn', description: '' },
  { time: '11:45', title: 'Khai tiệc chung vui', description: '' },
  { time: '13:00', title: 'Giao lưu văn nghệ và tung hoa cưới', description: '' },
];

function countCustomizedGroups(
  state: WeddingCustomizationFormState,
  invitationQuote: string,
): number {
  let count = 0;
  if (invitationQuote.trim() || state.heroInviteLabel.trim()) count += 1;
  if (state.groomCeremonyName.trim() || state.brideCeremonyName.trim()) count += 1;
  if (state.loveStoryText.trim()) count += 1;
  if (state.timelineItems.some((r) => r.time.trim() || r.title.trim())) count += 1;
  if (
    state.dresscodeNote.trim() ||
    state.dresscodeGentlemanNote.trim() ||
    state.dresscodeLadyNote.trim() ||
    state.dresscodeColors.length > 0
  ) {
    count += 1;
  }
  if (state.rsvpSubtitle.trim() || state.thankYouMessage.trim()) count += 1;
  if (
    state.vietnameseTitlesEnabled ||
    Object.values(state.sectionTitles).some((v) => v.trim().length > 0)
  ) {
    count += 1;
  }
  return count;
}

interface AdminWeddingCustomizationFieldsProps {
  state: WeddingCustomizationFormState;
  invitationQuote: string;
  disabled?: boolean;
  onChangeInvitationQuote: (value: string) => void;
  onChangeState: (next: WeddingCustomizationFormState) => void;
}

/**
 * Khối tùy chỉnh ẩn/hiện từng phần trên thiệp và ghi đè 7 nhóm câu chữ riêng theo cặp đôi.
 */
export function AdminWeddingCustomizationFields({
  state,
  invitationQuote,
  disabled = false,
  onChangeInvitationQuote,
  onChangeState,
}: AdminWeddingCustomizationFieldsProps) {
  const customizedCount = countCustomizedGroups(state, invitationQuote);
  const [isCopyPanelOpen, setIsCopyPanelOpen] = useState(customizedCount > 0);

  function updateToggle(key: keyof WeddingSectionToggleState) {
    onChangeState({
      ...state,
      toggles: {
        ...state.toggles,
        [key]: !state.toggles[key],
      },
    });
  }

  function handleApplyVietnameseTitles() {
    onChangeState({
      ...state,
      vietnameseTitlesEnabled: true,
      sectionTitles: {
        save_the_date: state.sectionTitles.save_the_date.trim() || VIETNAMESE_SECTION_TITLE_PRESETS.save_the_date,
        our_story: state.sectionTitles.our_story.trim() || VIETNAMESE_SECTION_TITLE_PRESETS.our_story,
        timeline: state.sectionTitles.timeline.trim() || VIETNAMESE_SECTION_TITLE_PRESETS.timeline,
        dress_code: state.sectionTitles.dress_code.trim() || VIETNAMESE_SECTION_TITLE_PRESETS.dress_code,
        countdown: state.sectionTitles.countdown.trim() || VIETNAMESE_SECTION_TITLE_PRESETS.countdown,
        album: state.sectionTitles.album.trim() || VIETNAMESE_SECTION_TITLE_PRESETS.album,
        rsvp: state.sectionTitles.rsvp.trim() || VIETNAMESE_SECTION_TITLE_PRESETS.rsvp,
        thank_you: state.sectionTitles.thank_you.trim() || VIETNAMESE_SECTION_TITLE_PRESETS.thank_you,
      },
    });
  }

  function handleResetTitlesToTemplateDefault() {
    onChangeState({
      ...state,
      vietnameseTitlesEnabled: false,
      sectionTitles: { ...DEFAULT_EMPTY_SECTION_TITLES },
    });
  }

  function patchTimelineRow(index: number, patch: Partial<TimelineDraftItem>) {
    onChangeState({
      ...state,
      timelineItems: state.timelineItems.map((row, idx) =>
        idx === index ? { ...row, ...patch } : row,
      ),
    });
  }

  function patchColorRow(index: number, patch: Partial<DresscodeColorDraft>) {
    onChangeState({
      ...state,
      dresscodeColors: state.dresscodeColors.map((row, idx) =>
        idx === index ? { ...row, ...patch } : row,
      ),
    });
  }

  return (
    <div className="space-y-4">
      {/* Bật / Tắt hiển thị từng mục trên thiệp */}
      <Card variant="surface" className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-site-ink">
              Bật hoặc tắt hiển thị từng mục trên thiệp
            </h3>
            <p className="mt-0.5 text-xs text-site-muted">
              Tắt ngay các mục mà cặp đôi không dùng tới để thiệp gọn gàng mà không cần sửa câu chữ.
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {SECTION_TOGGLE_ITEMS.map((item) => {
            const active = state.toggles[item.key];
            return (
              <button
                key={item.key}
                type="button"
                disabled={disabled}
                onClick={() => updateToggle(item.key)}
                aria-pressed={active}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? 'border-site-accent/60 bg-site-accent-soft/45 text-site-ink'
                    : 'border-site-line bg-site-surface-soft text-site-muted opacity-80'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    active
                      ? 'bg-site-accent text-white'
                      : 'bg-site-surface text-site-muted border border-site-line'
                  }`}
                >
                  {active ? 'Hiện' : 'Ẩn'}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Khu vực tùy chỉnh 7 nhóm câu chữ riêng (mặc định đóng gọn) */}
      <Card variant="surface" className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-site-ink">
                Tùy chỉnh câu chữ riêng thay cho nội dung mẫu
              </h3>
              {customizedCount > 0 && (
                <Badge variant="success">Đang tùy chỉnh {customizedCount} nhóm</Badge>
              )}
            </div>
            <p className="mt-0.5 text-xs text-site-muted">
              Mọi ô để trống sẽ tự động dùng nguyên câu chữ đẹp có sẵn của mẫu đã chọn.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={() => setIsCopyPanelOpen((prev) => !prev)}
          >
            {isCopyPanelOpen ? 'Thu gọn bảng sửa chữ' : 'Mở rộng để sửa câu chữ'}
          </Button>
        </div>

        {isCopyPanelOpen && (
          <div className="space-y-5 border-t border-site-line pt-4">
            {/* Nhóm 1: Lời mời & Câu trích dẫn mở đầu */}
            <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface-soft/45 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-site-accent-text">
                1. Lời mời &amp; Câu trích dẫn mở đầu
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <Field>
                  <Label>Lời mời trang trọng / Câu trích dẫn tình yêu</Label>
                  <Textarea
                    rows={2}
                    maxLength={400}
                    disabled={disabled}
                    value={invitationQuote}
                    onChange={(e) => onChangeInvitationQuote(e.target.value)}
                    placeholder="Để trống để giữ câu trích dẫn gốc của mẫu"
                  />
                </Field>
                <Field>
                  <Label>Dòng mời phụ đầu thiệp</Label>
                  <Textarea
                    rows={2}
                    maxLength={240}
                    disabled={disabled}
                    value={state.heroInviteLabel}
                    onChange={(e) =>
                      onChangeState({ ...state, heroInviteLabel: e.target.value })
                    }
                    placeholder="Ví dụ: Trân trọng kính mời bạn tới dự tiệc cưới thân mật..."
                  />
                </Field>
              </div>
            </div>

            {/* Nhóm 2: Tên nghi lễ hai bên */}
            <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface-soft/45 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-site-accent-text">
                2. Tên nghi lễ hai bên
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                  <Label>Tên nghi lễ Nhà Trai</Label>
                  <Input
                    type="text"
                    maxLength={120}
                    disabled={disabled}
                    value={state.groomCeremonyName}
                    onChange={(e) =>
                      onChangeState({ ...state, groomCeremonyName: e.target.value })
                    }
                    placeholder="Mặc định: Lễ Thành Hôn (Nhà Trai)"
                  />
                </Field>
                <Field>
                  <Label>Tên nghi lễ Nhà Gái</Label>
                  <Input
                    type="text"
                    maxLength={120}
                    disabled={disabled}
                    value={state.brideCeremonyName}
                    onChange={(e) =>
                      onChangeState({ ...state, brideCeremonyName: e.target.value })
                    }
                    placeholder="Mặc định: Lễ Vu Quy (Nhà Gái)"
                  />
                </Field>
              </div>
            </div>

            {/* Nhóm 3: Đoạn kể chuyện tình yêu */}
            <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface-soft/45 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-site-accent-text">
                3. Đoạn kể chuyện tình yêu của cặp đôi
              </p>
              <Field>
                <Label>Nội dung câu chuyện hiển thị trên thiệp</Label>
                <Textarea
                  rows={3}
                  maxLength={800}
                  disabled={disabled}
                  value={state.loveStoryText}
                  onChange={(e) =>
                    onChangeState({ ...state, loveStoryText: e.target.value })
                  }
                  placeholder="Để trống để giữ nguyên đoạn câu chuyện có sẵn của mẫu"
                />
              </Field>
            </div>

            {/* Nhóm 4: Danh sách mốc giờ lịch trình */}
            <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface-soft/45 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-site-accent-text">
                    4. Danh sách mốc giờ lịch trình riêng
                  </p>
                  <p className="mt-0.5 text-xs text-site-muted">
                    Khi danh sách trống, thiệp tự động hiển thị các mốc giờ mặc định của mẫu.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {state.timelineItems.length === 0 && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={disabled}
                      onClick={() =>
                        onChangeState({
                          ...state,
                          timelineItems: PRESET_TIMELINE_ROWS.map((item) => ({ ...item })),
                        })
                      }
                    >
                      Điền nhanh 4 mốc mẫu
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={disabled || state.timelineItems.length >= 12}
                    onClick={() =>
                      onChangeState({
                        ...state,
                        timelineItems: [
                          ...state.timelineItems,
                          { time: '', title: '', description: '' },
                        ],
                      })
                    }
                  >
                    + Thêm mốc giờ
                  </Button>
                </div>
              </div>

              {state.timelineItems.length > 0 && (
                <div className="space-y-2.5">
                  {state.timelineItems.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid items-center gap-2 rounded-xl border border-site-line bg-site-surface p-2.5 sm:grid-cols-[110px_minmax(0,1fr)_minmax(0,1fr)_auto]"
                    >
                      <Input
                        type="text"
                        maxLength={30}
                        disabled={disabled}
                        value={row.time}
                        onChange={(e) => patchTimelineRow(idx, { time: e.target.value })}
                        placeholder="Giờ (10:30)"
                      />
                      <Input
                        type="text"
                        maxLength={120}
                        disabled={disabled}
                        value={row.title}
                        onChange={(e) => patchTimelineRow(idx, { title: e.target.value })}
                        placeholder="Hoạt động (Nghi lễ thành hôn)"
                      />
                      <Input
                        type="text"
                        maxLength={300}
                        disabled={disabled}
                        value={row.description}
                        onChange={(e) =>
                          patchTimelineRow(idx, { description: e.target.value })
                        }
                        placeholder="Mô tả ngắn (tùy chọn)"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={() =>
                          onChangeState({
                            ...state,
                            timelineItems: state.timelineItems.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        Xóa
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Nhóm 5: Lời dẫn trang phục & Màu sắc gợi ý */}
            <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface-soft/45 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-site-accent-text">
                  5. Lời dẫn trang phục &amp; Bảng màu gợi ý
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={disabled || state.dresscodeColors.length >= 6}
                    onClick={() =>
                      onChangeState({
                        ...state,
                        dresscodeColors: [
                          ...state.dresscodeColors,
                          { name: `Màu ${state.dresscodeColors.length + 1}`, hex: '#C49A6C' },
                        ],
                      })
                    }
                  >
                    + Thêm ô màu gợi ý
                  </Button>
                  {state.dresscodeColors.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      onClick={() => onChangeState({ ...state, dresscodeColors: [] })}
                    >
                      Dùng màu gốc mẫu
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <Field>
                  <Label>Ghi chú trang phục chung</Label>
                  <Input
                    type="text"
                    maxLength={300}
                    disabled={disabled}
                    value={state.dresscodeNote}
                    onChange={(e) =>
                      onChangeState({ ...state, dresscodeNote: e.target.value })
                    }
                    placeholder="Ví dụ: Trang phục lịch sự, màu sáng..."
                  />
                </Field>
                <Field>
                  <Label>Gợi ý trang phục Quý ông</Label>
                  <Input
                    type="text"
                    maxLength={240}
                    disabled={disabled}
                    value={state.dresscodeGentlemanNote}
                    onChange={(e) =>
                      onChangeState({ ...state, dresscodeGentlemanNote: e.target.value })
                    }
                    placeholder="Ví dụ: Vest tối màu hoặc sơ mi trắng"
                  />
                </Field>
                <Field>
                  <Label>Gợi ý trang phục Quý cô / Quý bà</Label>
                  <Input
                    type="text"
                    maxLength={240}
                    disabled={disabled}
                    value={state.dresscodeLadyNote}
                    onChange={(e) =>
                      onChangeState({ ...state, dresscodeLadyNote: e.target.value })
                    }
                    placeholder="Ví dụ: Đầm dạ hội tông be, kem hoặc pastel"
                  />
                </Field>
              </div>

              {state.dresscodeColors.length > 0 && (
                <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                  {state.dresscodeColors.map((swatch, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-xl border border-site-line bg-site-surface p-2"
                    >
                      <input
                        type="color"
                        aria-label={`Chọn màu trang phục thứ ${idx + 1}`}
                        disabled={disabled}
                        value={swatch.hex}
                        onChange={(e) => patchColorRow(idx, { hex: e.target.value })}
                        className="h-9 w-10 shrink-0 cursor-pointer rounded border border-site-line bg-transparent p-0.5"
                      />
                      <Input
                        type="text"
                        maxLength={60}
                        disabled={disabled}
                        value={swatch.name}
                        onChange={(e) => patchColorRow(idx, { name: e.target.value })}
                        placeholder="Tên màu"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={() =>
                          onChangeState({
                            ...state,
                            dresscodeColors: state.dresscodeColors.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        Xóa
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Nhóm 6: Lời dẫn xác nhận tham dự & Lời cảm ơn cuối thiệp */}
            <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface-soft/45 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-site-accent-text">
                6. Lời dẫn Xác nhận tham dự &amp; Lời cảm ơn cuối thiệp
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <Field>
                  <Label>Lời dẫn phần Xác nhận tham dự</Label>
                  <Textarea
                    rows={2}
                    maxLength={320}
                    disabled={disabled}
                    value={state.rsvpSubtitle}
                    onChange={(e) =>
                      onChangeState({ ...state, rsvpSubtitle: e.target.value })
                    }
                    placeholder="Để trống để giữ lời dẫn mặc định của mẫu"
                  />
                </Field>
                <Field>
                  <Label>Lời cảm ơn cuối thiệp</Label>
                  <Textarea
                    rows={2}
                    maxLength={400}
                    disabled={disabled}
                    value={state.thankYouMessage}
                    onChange={(e) =>
                      onChangeState({ ...state, thankYouMessage: e.target.value })
                    }
                    placeholder="Để trống để giữ lời cảm ơn mặc định của mẫu"
                  />
                </Field>
              </div>
            </div>

            {/* Nhóm 7: Việt hóa nhanh & Đổi tên tiêu đề các mục lớn */}
            <div className="space-y-3 rounded-2xl border border-site-line bg-site-surface-soft/45 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-site-accent-text">
                    7. Tiêu đề các mục lớn (Hỗ trợ Việt hóa nhanh)
                  </p>
                  <p className="mt-0.5 text-xs text-site-muted">
                    Đổi các tiêu đề như Save the date, Our story, Timeline, Dress code, Thank you theo ý khách.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={disabled}
                    onClick={handleApplyVietnameseTitles}
                  >
                    Bật nhanh tiêu đề tiếng Việt
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={handleResetTitlesToTemplateDefault}
                  >
                    Khôi phục mặc định mẫu
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {SECTION_TITLE_FIELDS.map((field) => (
                  <Field key={field.key}>
                    <Label>{field.label}</Label>
                    <Input
                      type="text"
                      maxLength={80}
                      disabled={disabled}
                      value={state.sectionTitles[field.key]}
                      onChange={(e) =>
                        onChangeState({
                          ...state,
                          sectionTitles: {
                            ...state.sectionTitles,
                            [field.key]: e.target.value,
                          },
                        })
                      }
                      placeholder={field.placeholder}
                    />
                  </Field>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
