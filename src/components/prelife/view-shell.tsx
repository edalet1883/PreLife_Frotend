'use client'

import { Logo, StarMark } from './logo'
import { usePreLife } from '@/lib/store'
import { NAV_GROUPS, groupOfView } from './sidebar'
import { GROUP_IMAGE } from './group-images'

/**
 * Hər görünüşün başlığı — BÖLMƏ ŞƏKLİNİN ÜSTÜNDƏ.
 * Yuxarıda bölmə çipi (ikon + "İdman" kimi), aşağıda isə səhifənin
 * öz başlığı, alt yazısı və sağda əlavə elementlər (tarix çipi və s.).
 * Hər şey bir şəkilli blokda birləşir — bölmə şəkli arxa fon kimi işləyir.
 * Ayarlar səhifəsində bölmə yoxdur: şəkilsiz adi başlıq göstərilir.
 */
export function ViewHeader({
  eyebrow,
  title,
  sub,
  right,
}: {
  eyebrow: string
  title: string
  sub: string
  right?: React.ReactNode
}) {
  const view = usePreLife((s) => s.view)
  const dark = usePreLife((s) => s.dark)
  const group = NAV_GROUPS.find((g) => g.id === groupOfView(view))
  const img = group ? (GROUP_IMAGE[group.id] ?? GROUP_IMAGE.idman)[dark ? 'dark' : 'light'] : null

  // Ayarlar / yetkili bölmələri — bölməyə aid deyil: şəkilsiz adi başlıq
  if (view === 'ayarlar' || view === 'oz-isim' || view === 'kabinet' || !group || !img) {
    return (
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="pl-eyebrow">
            <i aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="pl-display mt-2">{title}</h1>
          <p className="mt-1.5 text-[1.05rem] text-[var(--muted)]">{sub}</p>
        </div>
        {right && <div className="flex items-center gap-2">{right}</div>}
      </header>
    )
  }

  return (
    <header className="relative mb-7 flex min-h-[212px] items-end overflow-hidden rounded-[var(--r-xl)] border border-[var(--line)] shadow-[var(--shadow-1)] sm:min-h-[232px] lg:min-h-[244px]">
      {/* Bölmə şəkli — yumşaq zoom ilə görünür (bölmə/tema dəyişəndə təzədən oynayır) */}
      <img
        key={img}
        src={img}
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable={false}
        className="pl-hero-img absolute inset-0 h-full w-full select-none object-cover"
      />

      {/* Oxunaqlılıq örtükləri: soldan bərkitmə + aşağıdan yumşalma */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, var(--bg) 0%, var(--bg) 27%, color-mix(in srgb, var(--bg) 84%, transparent) 47%, color-mix(in srgb, var(--bg) 30%, transparent) 67%, transparent 83%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, color-mix(in srgb, var(--bg) 62%, transparent) 0%, transparent 62%)',
        }}
      />

      {/* Başlıq bloku — solda, aşağıda: bölmə çipi → eyebrow → başlıq → alt yazı */}
      <div className="relative z-10 w-full max-w-[780px] p-5 sm:p-6 lg:p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
          {group.icon}
          {group.label}
        </span>
        <p className="pl-eyebrow mt-2.5">
          <i aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="pl-display mt-1.5">{title}</h1>
        <p className="mt-1.5 text-[1.05rem] text-[var(--muted)]">{sub}</p>
      </div>

      {/* Sağ yuxarı — tarix çipi və ya əlavə düymələr */}
      {right && (
        <div className="absolute right-4 top-4 z-10 flex max-w-[46%] flex-wrap items-center justify-end gap-2 sm:right-6 sm:top-5">
          {right}
        </div>
      )}
    </header>
  )
}

/** Bölmə alt-başlığı: kiçik eyebrow + cümlə başlıq */
export function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-4 mt-8 first:mt-0">
      <p className="pl-eyebrow">
        <i aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
    </div>
  )
}

/** Əsas məzmunun altındakı footer */
export function MainFooter() {
  return (
    <>
      {/* Spacer — uzun səhifələrdə məzmunla footer arası minimum məsafə */}
      <div className="h-14" aria-hidden="true" />
      <footer className="mt-auto border-t border-[var(--line)] pt-8 pb-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Logo size="sm" />
          <p className="mt-2.5 max-w-[260px] text-[14px] leading-relaxed text-[var(--muted)]">
            Premium həyat — gündəlik bir addım.
          </p>
        </div>
        <nav className="flex gap-8 text-[14px] font-medium text-[var(--muted)]" aria-label="Hüquqi keçidlər">
          <a href="#" className="hover:text-[var(--ink)]">Şərtlər</a>
          <a href="#" className="hover:text-[var(--ink)]">Qaydalar</a>
        </nav>
      </div>
      <p className="mt-8 text-[13px] text-[var(--muted)]">© 2026 PreLife. Bütün hüquqlar qorunur.</p>
      </footer>
    </>
  )
}

/** Məsləhət kartı (sparkle ikonu ilə) */
export function TipNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 flex items-start gap-2 text-[13.5px] leading-relaxed text-[var(--accent-text)]">
      <StarMark className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
      <span>{children}</span>
    </p>
  )
}
