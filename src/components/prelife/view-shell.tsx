'use client'

import { Logo, StarMark } from './logo'

/** Hər görünüşün başlığı: eyebrow + böyük başlıq + alt yazı (+ sağda tarix çipi) */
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
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="pl-eyebrow">
          <i aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="pl-display mt-2">{title}</h1>
        <p className="mt-1.5 text-[0.95rem] text-[var(--muted)]">{sub}</p>
      </div>
      {right && <div className="flex items-center gap-2">{right}</div>}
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
          <p className="mt-2.5 max-w-[260px] text-[13px] leading-relaxed text-[var(--muted)]">
            Premium həyat — gündəlik bir addım.
          </p>
        </div>
        <nav className="flex gap-8 text-[13px] font-medium text-[var(--muted)]" aria-label="Hüquqi keçidlər">
          <a href="#" className="hover:text-[var(--ink)]">Şərtlər</a>
          <a href="#" className="hover:text-[var(--ink)]">Qaydalar</a>
        </nav>
      </div>
      <p className="mt-8 text-[12px] text-[var(--muted)]">© 2026 PreLife. Bütün hüquqlar qorunur.</p>
      </footer>
    </>
  )
}

/** Məsləhət kartı (sparkle ikonu ilə) */
export function TipNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-relaxed text-[var(--accent-text)]">
      <StarMark className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
      <span>{children}</span>
    </p>
  )
}
