'use client'

import { cn } from '@/lib/utils'

/**
 * PreLife loqo nişanı — istifadəçinin yüklədiyi işarə
 * (şaquli qızıl çubuk + 4 küncülü ulduz, şəffaf fon).
 */
export function LogoMark({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <img
      src="/images/logo-mark.png"
      alt=""
      aria-hidden="true"
      className={cn('h-7 w-auto select-none object-contain drop-shadow-[0_1px_2px_rgba(74,29,34,0.35)]', className)}
      style={style}
    />
  )
}

/** Tam loqo: nişan + "PreLife" yazısı */
export function Logo({ className, size = 'md' }: { className?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const sizes = {
    sm: { text: 'text-lg', mark: 'h-[22px]' },
    md: { text: 'text-2xl', mark: 'h-[28px]' },
    lg: { text: 'text-3xl sm:text-4xl', mark: 'h-10' },
    xl: { text: 'text-4xl sm:text-6xl', mark: 'h-14' },
  }
  const s = sizes[size]
  return (
    <span className={cn('inline-flex items-center gap-2 font-bold tracking-tight select-none text-[var(--ink)]', s.text, className)}>
      <LogoMark className={s.mark} />
      <span>PreLife</span>
    </span>
  )
}

/** Yalnız ulduz işarəsi */
export function StarMark({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="currentColor" />
    </svg>
  )
}
