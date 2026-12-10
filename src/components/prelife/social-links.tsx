'use client'

import { useId } from 'react'
import { Globe } from 'lucide-react'
import type { PsixoloqSocial } from '@/lib/data'

/*
 * Platformların RƏSMİ brend ikonları (simple-icons qlyfları) —
 * hər platformanın ÖZ brend rəngində:
 *   Instagram → rəsmi gradyan (sarı → narıncı → çəhrayı → bənövşəyi → göy)
 *   LinkedIn  → rəsmi mavi #0A66C2, ağ "in"
 *   TikTok    → qara nota + cyan #25F4EE və qırmızı #FE2C55 kölgələr
 *   YouTube   → rəsmi qırmızı #FF0000, ağ play üçbucağı
 *   Facebook  → rəsmi mavi #1877F2
 */

/** Instagram — rəsmi kamera qlyfi, rəsmi brend gradyanında */
export function InstagramBrandIcon({ className }: { className?: string }) {
  const raw = useId()
  const gid = `pl-ig-${raw.replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#FEDA75" />
          <stop offset="25%" stopColor="#FA7E1E" />
          <stop offset="50%" stopColor="#D62976" />
          <stop offset="75%" stopColor="#962FBF" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gid})`}
        d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zm0 10.162a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"
      />
    </svg>
  )
}

/** LinkedIn — rəsmi mavi kvadrat (#0A66C2) üzərində ağ "in" */
export function LinkedInBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {/* Mavi kvadrat — hərflər kəsik (deşik) kimi */}
      <path
        fill="#0A66C2"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
      />
      {/* Ağ "in" hərfləri — deşiklərin üstünə */}
      <path
        fill="#FFFFFF"
        d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286z"
      />
      <path
        fill="#FFFFFF"
        d="M5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z"
      />
    </svg>
  )
}

/** TikTok — qara nota, cyan və qırmızı kölgələrlə (rəsmi loqo effekti) */
export function TikTokBrandIcon({ className }: { className?: string }) {
  const D =
    'M12.525.02c1.31-.02 2.61-.01 3.92-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.28c-1.69-.01-3.38-.28-4.97-.92-.63-.26-1.22-.61-1.8-.97-.01 2.92.01 5.83-.02 8.75-.05 1.69-.68 3.36-1.81 4.62-1.61 1.85-4.22 2.63-6.61 2.14-2.16-.42-4.08-1.88-5.15-3.81-1.29-2.26-1.44-5.16-.32-7.53.88-1.86 2.5-3.37 4.44-4.05 2.39-.84 5.09-.56 7.24.62.02 1.48.04 2.96.01 4.44-1.11-.73-2.43-1.14-3.76-1.01-1.64.1-3.16 1.13-3.95 2.57-.86 1.54-.83 3.53.06 5.05.83 1.45 2.42 2.39 4.09 2.29 1.63-.08 3.16-1.07 3.92-2.51.27-.53.46-1.11.49-1.71.12-2.9.07-5.8.08-8.7.01-3.69-.02-7.38.02-11.07z'
  return (
    <svg viewBox="-2 -2 28 28" className={className} aria-hidden="true">
      <path d={D} fill="#25F4EE" transform="translate(-1.4, 0.35)" />
      <path d={D} fill="#FE2C55" transform="translate(1.4, -0.35)" />
      <path d={D} fill="#010101" />
    </svg>
  )
}

/** YouTube — rəsmi qırmızı (#FF0000) play düyməsi, ağ üçbucaq */
export function YouTubeBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#FF0000"
        d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
      />
      <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

/** Facebook — rəsmi mavi (#1877F2) "f" qlyfi */
export function FacebookBrandIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
      />
    </svg>
  )
}

/** Mütəxəssis kartı üçün sosial şəbəkə düymələri (psixoloq və dietoloq kartları) */
export function SocialLinks({ social }: { social?: PsixoloqSocial }) {
  if (!social) return null
  const items: { href: string; label: string; icon: React.ReactNode }[] = []
  if (social.instagram)
    items.push({ href: social.instagram, label: 'Instagram', icon: <InstagramBrandIcon className="size-[18px]" /> })
  if (social.linkedin)
    items.push({ href: social.linkedin, label: 'LinkedIn', icon: <LinkedInBrandIcon className="size-[18px]" /> })
  if (social.tiktok)
    items.push({ href: social.tiktok, label: 'TikTok', icon: <TikTokBrandIcon className="size-[18px]" /> })
  if (social.youtube)
    items.push({ href: social.youtube, label: 'YouTube', icon: <YouTubeBrandIcon className="size-[18px]" /> })
  if (social.web)
    items.push({ href: social.web, label: 'Sayt', icon: <Globe className="size-[18px]" /> })
  if (items.length === 0) return null
  return (
    <div className="mt-3 flex items-center gap-1.5">
      {items.map((it) => (
        <a
          key={it.label}
          href={it.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${it.label} profili`}
          title={it.label}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--bg)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-sm"
        >
          {it.icon}
        </a>
      ))}
    </div>
  )
}
