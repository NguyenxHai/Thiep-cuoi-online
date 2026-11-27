import { ScrollReveal } from '@/components/shared/ScrollReveal';
import type { FamilyVariant } from '@/types/ai-template.types';
import type { PersonProfile } from '@/types/wedding.types';

interface FamilySectionProps {
  variant: FamilyVariant;
  groomInfo: PersonProfile;
  brideInfo: PersonProfile;
  sectionTitle?: string;
  revealReady?: boolean;
  singleColumn?: boolean;
}

/**
 * Khối hiển thị thông tin song thân và chân dung cô dâu chú rể dùng chung.
 * Hỗ trợ 3 biến thể: side-by-side, stacked-cards, classic-columns.
 */
export function FamilySection({
  variant,
  groomInfo,
  brideInfo,
  sectionTitle = 'Thông Tin Hai Gia Đình',
  revealReady = true,
  singleColumn = false,
}: FamilySectionProps) {
  const sides = [
    {
      sideTitle: 'Nhà Trai',
      roleTitle: 'Chú rể',
      profile: groomInfo,
      slideVariant: 'slide-left' as const,
    },
    {
      sideTitle: 'Nhà Gái',
      roleTitle: 'Cô dâu',
      profile: brideInfo,
      slideVariant: 'slide-right' as const,
    },
  ];

  const isStacked = variant === 'stacked-cards' || singleColumn;
  const isClassicColumns = variant === 'classic-columns';

  return (
    <section id="hai-ho" className="scroll-mt-6 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <ScrollReveal ready={revealReady} variant="text-reveal">
          <div className="text-center">
            <p
              className="text-xs font-semibold uppercase tracking-[0.26em]"
              style={{ color: 'var(--t-accent)' }}
            >
              Gia Đình Hai Họ
            </p>
            <h2
              className="mt-2 text-2xl font-semibold sm:text-3xl"
              style={{ fontFamily: 'var(--t-font-heading)' }}
            >
              {sectionTitle}
            </h2>
          </div>
        </ScrollReveal>

        <div
          className={`mt-8 grid gap-6 ${
            isStacked ? 'mx-auto max-w-xl grid-cols-1' : 'md:grid-cols-2'
          } ${isClassicColumns ? 'md:divide-x md:divide-black/10' : ''}`}
        >
          {sides.map(({ sideTitle, roleTitle, profile, slideVariant }) => (
            <div
              key={sideTitle}
              className={isClassicColumns ? 'p-6 text-center' : 'p-6 text-center sm:p-7'}
              style={
                isClassicColumns
                  ? { backgroundColor: 'transparent' }
                  : {
                      backgroundColor: 'var(--t-bg-surface)',
                      borderColor: 'var(--t-border-color)',
                      borderStyle: 'solid',
                      borderWidth: 'var(--t-border-width, 1px)',
                      borderRadius: 'var(--t-radius-card)',
                      boxShadow: 'var(--t-card-shadow)',
                    }
              }
            >
              <ScrollReveal ready={revealReady} variant={isStacked ? 'slide-up' : slideVariant}>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.22em]"
                  style={{ color: 'var(--t-accent)' }}
                >
                  {sideTitle}
                </p>

                {(profile.father_name || profile.mother_name) && (
                  <div className="mt-3 space-y-0.5 text-sm font-medium">
                    {profile.father_name && <p>{profile.father_name}</p>}
                    {profile.mother_name && <p>{profile.mother_name}</p>}
                  </div>
                )}

                {profile.family_address && (
                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{ color: 'var(--t-text-muted)', opacity: 0.8 }}
                  >
                    {profile.family_address}
                  </p>
                )}
              </ScrollReveal>

              <div className="my-5 border-t" style={{ borderColor: 'var(--t-border-muted)' }} />

              {profile.avatar_url && (
                <ScrollReveal ready={revealReady} variant="scale-pop">
                  <div
                    className="mx-auto h-40 w-32 overflow-hidden border p-1"
                    style={{
                      borderColor: 'var(--t-border-color)',
                      backgroundColor: 'var(--t-bg-primary)',
                      borderRadius: 'calc(var(--t-radius-card, 16px) * 0.75)',
                    }}
                  >
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </ScrollReveal>
              )}

              <ScrollReveal ready={revealReady} variant="text-reveal" delayMs={80}>
                <p
                  className="mt-4 text-xs uppercase tracking-[0.22em]"
                  style={{ color: 'var(--t-accent)' }}
                >
                  {roleTitle}
                </p>
                <h3
                  className="mt-1 text-2xl font-semibold"
                  style={{ fontFamily: 'var(--t-font-heading)' }}
                >
                  {profile.full_name}
                </h3>
                {profile.birth_order && (
                  <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--t-text-muted)', opacity: 0.75 }}
                  >
                    {profile.birth_order}
                  </p>
                )}
                {profile.bio && (
                  <p
                    className="mt-2 text-xs leading-relaxed"
                    style={{ color: 'var(--t-text-muted)', opacity: 0.85 }}
                  >
                    {profile.bio}
                  </p>
                )}
              </ScrollReveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
