'use client';

import { useId } from 'react';
import { ScrollReveal } from '@/components/shared/ScrollReveal';
import { useWeddingCustomization } from '@/components/wedding/WeddingCustomizationContext';
import { JMII_FONTS } from './jmii-presets';

export interface JmiiTimelineIconItem {
  time: string;
  title: string;
  iconSrc: string;
}

/**
 * Dòng thời gian trục đứng có trái tim ở đầu và icon vẽ tay xen kẽ hai bên (Floral Garden).
 */
export function JmiiVerticalAxisTimeline({
  groups,
  accentColor,
  ready = true,
}: {
  groups: { label: string; items: JmiiTimelineIconItem[] }[];
  accentColor: string;
  ready?: boolean;
}) {
  const { copy } = useWeddingCustomization();
  const defaultFlatItems = groups.flatMap((g) => g.items);
  const resolvedItems = copy.timelineItems(defaultFlatItems);
  const isCustomTimeline = resolvedItems !== defaultFlatItems;
  const resolvedGroups = isCustomTimeline
    ? [
        {
          label: copy.title('timeline', groups[0]?.label || 'NGÀY CƯỚI TRỌNG ĐẠI'),
          items: resolvedItems.map((item, idx) => ({
            time: item.time,
            title: item.title,
            iconSrc: defaultFlatItems[idx % Math.max(1, defaultFlatItems.length)]?.iconSrc || '',
          })),
        },
      ]
    : groups;

  return (
    <div className="mx-auto w-full max-w-[350px] space-y-8">
      {resolvedGroups.map((group) => (
        <div key={group.label}>
          <p
            className="mb-4 text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ fontFamily: JMII_FONTS.lora, color: accentColor }}
          >
            {group.label}
          </p>
          <div className="relative mx-auto py-3">
            {/* Trục dọc + trái tim đỉnh */}
            <div
              className="absolute bottom-2 left-1/2 top-2 w-[1.5px] -translate-x-1/2"
              style={{ backgroundColor: accentColor }}
            />
            <span
              className="absolute left-1/2 top-0 -translate-x-1/2 text-xs leading-none"
              style={{ color: accentColor }}
              aria-hidden="true"
            >
              ♥
            </span>

            <div className="space-y-6">
              {group.items.map((item, idx) => {
                const textOnRight = idx % 2 === 0;
                return (
                  <ScrollReveal
                    key={`${item.time}-${idx}`}
                    variant={textOnRight ? 'slide-right' : 'slide-left'}
                    delayMs={idx * 90}
                    ready={ready}
                  >
                    <div className="relative grid grid-cols-2 items-center gap-6">
                      <span
                        className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{ backgroundColor: accentColor }}
                      />
                      {textOnRight ? (
                        <>
                          <div className="flex justify-end pr-2">
                            <img
                              src={item.iconSrc}
                              alt=""
                              aria-hidden="true"
                              className="h-12 w-12 object-contain"
                            />
                          </div>
                          <div className="pl-2 text-left" style={{ color: accentColor }}>
                            <p
                              className="text-sm font-semibold"
                              style={{ fontFamily: JMII_FONTS.lora }}
                            >
                              {item.time}
                            </p>
                            <p
                              className="text-xs uppercase tracking-wider"
                              style={{ fontFamily: JMII_FONTS.lora }}
                            >
                              {item.title}
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="pr-2 text-right" style={{ color: accentColor }}>
                            <p
                              className="text-sm font-semibold"
                              style={{ fontFamily: JMII_FONTS.lora }}
                            >
                              {item.time}
                            </p>
                            <p
                              className="text-xs uppercase tracking-wider"
                              style={{ fontFamily: JMII_FONTS.lora }}
                            >
                              {item.title}
                            </p>
                          </div>
                          <div className="flex justify-start pl-2">
                            <img
                              src={item.iconSrc}
                              alt=""
                              aria-hidden="true"
                              className="h-12 w-12 object-contain"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Khối ghép 4 ảnh cưới lồng bên trong bốn chữ cái L - O - V - E (Autumn & Việt Hoàng).
 */
export function JmiiLoveLetterMaskCollage({
  photos,
  accentColor,
  ready = true,
}: {
  photos: string[];
  accentColor: string;
  ready?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const p0 = photos[0] || '';
  const p1 = photos[1] || p0;
  const p2 = photos[2] || p0;
  const p3 = photos[3] || p1;

  return (
    <ScrollReveal variant="scale-pop" ready={ready} className="mx-auto w-full max-w-[360px] px-4">
      <div className="mb-3 flex items-baseline justify-center gap-2">
        <span
          className="text-[28px] tracking-[0.22em]"
          style={{ fontFamily: JMII_FONTS.lora, color: accentColor }}
        >
          ALBUM
        </span>
        <span
          className="text-[36px] leading-none"
          style={{ fontFamily: JMII_FONTS.silenter, color: accentColor }}
        >
          of
        </span>
      </div>

      <svg
        viewBox="0 0 320 340"
        className="mx-auto block w-full max-w-[320px] drop-shadow-sm"
        role="img"
        aria-label="Album ảnh cưới L O V E"
      >
        <defs>
          <clipPath id={`${uid}-L`}>
            <path d="M 10,8 H 72 V 118 H 145 V 162 H 10 Z" />
          </clipPath>
          <clipPath id={`${uid}-O`}>
            <ellipse cx="235" cy="85" rx="75" ry="77" />
          </clipPath>
          <clipPath id={`${uid}-V`}>
            <polygon points="10,178 66,178 96,274 126,178 164,178 118,332 56,332" />
          </clipPath>
          <clipPath id={`${uid}-E`}>
            <path d="M 176,178 H 308 V 220 H 232 V 238 H 294 V 274 H 232 V 290 H 308 V 332 H 176 Z" />
          </clipPath>
        </defs>

        <image
          href={p0}
          x="0"
          y="0"
          width="165"
          height="175"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${uid}-L)`}
        />
        <image
          href={p1}
          x="150"
          y="0"
          width="170"
          height="175"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${uid}-O)`}
        />
        <image
          href={p2}
          x="0"
          y="170"
          width="172"
          height="170"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${uid}-V)`}
        />
        <image
          href={p3}
          x="166"
          y="170"
          width="154"
          height="170"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${uid}-E)`}
        />
      </svg>
    </ScrollReveal>
  );
}

/**
 * Khối ghép 2 phần đối xứng: Timeline cạnh ảnh + Dresscode hình tròn xếp dọc (Autumn & Việt Hoàng).
 */
export function JmiiSideStackedTimelineAndDressCode({
  timelineItems,
  timelinePhoto,
  dressCodeColors,
  dressCodePhoto,
  accentColor,
  bulletIconSrc,
  ready = true,
}: {
  timelineItems: { time: string; title: string }[];
  timelinePhoto: string;
  dressCodeColors: string[];
  dressCodePhoto: string;
  accentColor: string;
  bulletIconSrc?: string;
  ready?: boolean;
}) {
  return (
    <div className="mx-auto w-full max-w-[390px] space-y-12 px-5">
      <SideStackedInner
        timelineItems={timelineItems}
        timelinePhoto={timelinePhoto}
        dressCodeColors={dressCodeColors}
        dressCodePhoto={dressCodePhoto}
        accentColor={accentColor}
        bulletIconSrc={bulletIconSrc}
        ready={ready}
      />
    </div>
  );
}

function SideStackedInner({
  timelineItems,
  timelinePhoto,
  dressCodeColors,
  dressCodePhoto,
  accentColor,
  bulletIconSrc,
  ready,
}: {
  timelineItems: { time: string; title: string }[];
  timelinePhoto: string;
  dressCodeColors: string[];
  dressCodePhoto: string;
  accentColor: string;
  bulletIconSrc?: string;
  ready: boolean;
}) {
  const { copy, sections } = useWeddingCustomization();
  const resolvedTimeline = copy.timelineItems(timelineItems);
  const resolvedColors = copy.dresscodeColors(dressCodeColors);
  const dressNote = copy.dresscodeNote('');

  if (!sections.timeline && !sections.dresscode) {
    return null;
  }

  return (
    <>
      {sections.timeline && (
      <div className="grid grid-cols-[145px_1fr] items-center gap-4">
        <ScrollReveal variant="slide-left" ready={ready}>
          <div className="overflow-hidden rounded-sm shadow-lg">
            <img
              src={timelinePhoto}
              alt="Khoảnh khắc ngày cưới"
              loading="lazy"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        </ScrollReveal>

        <ScrollReveal variant="slide-right" ready={ready} className="text-left" >
          <p
            className="text-xs uppercase tracking-[0.2em]"
            style={{ fontFamily: JMII_FONTS.lora, color: accentColor }}
          >
            TIMELINE OF
          </p>
          <p
            className="mt-1 text-[38px] leading-[1.35]"
            style={{ fontFamily: JMII_FONTS.flavinda, color: accentColor }}
          >
            {copy.title('timeline', 'Wedding')}
          </p>

          <div className="mt-5 space-y-3">
            {resolvedTimeline.map((item, idx) => (
              <div key={`${item.time}-${idx}`} className="flex items-start gap-2">
                {bulletIconSrc ? (
                  <img
                    src={bulletIconSrc}
                    alt=""
                    aria-hidden="true"
                    className="mt-1 h-4 w-4 shrink-0 object-contain"
                  />
                ) : (
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                )}
                <div style={{ color: accentColor }}>
                  <p className="text-xs font-semibold" style={{ fontFamily: JMII_FONTS.lora }}>
                    {item.time}
                  </p>
                  <p className="text-[12px] leading-snug" style={{ fontFamily: JMII_FONTS.lora }}>
                    {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
      )}

      {/* Hàng 2: Dresscode + 4 vòng màu xếp chồng dọc trái + Ảnh phải */}
      {sections.dresscode && (
      <div className="grid grid-cols-[1fr_175px] items-center gap-4">
        <ScrollReveal variant="slide-left" ready={ready} className="flex flex-col items-center">
          <p
            className="text-sm uppercase tracking-[0.18em]"
            style={{ fontFamily: JMII_FONTS.lora, color: accentColor }}
          >
            {copy.title('dress_code', 'DRESS CODE')}
          </p>
          {dressNote && (
            <p
              className="mt-1.5 max-w-[145px] text-center text-[11px] leading-relaxed opacity-85"
              style={{ fontFamily: JMII_FONTS.lora, color: accentColor }}
            >
              {dressNote}
            </p>
          )}
          <div className="mt-4 flex flex-col items-center">
            {resolvedColors.map((hex, idx) => (
              <span
                key={`${hex}-${idx}`}
                className="h-10 w-10 rounded-full border border-black/15 shadow-sm"
                style={{
                  backgroundColor: hex,
                  marginTop: idx === 0 ? 0 : -10,
                  zIndex: idx + 1,
                }}
                title={hex}
              />
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal variant="slide-right" ready={ready}>
          <div className="overflow-hidden rounded-sm shadow-lg">
            <img
              src={dressCodePhoto}
              alt="Trang phục tham dự"
              loading="lazy"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        </ScrollReveal>
      </div>
      )}
    </>
  );
}
