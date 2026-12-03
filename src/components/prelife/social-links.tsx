import { Globe, Instagram, Linkedin, Youtube } from 'lucide-react'
import type { PsixoloqSocial } from '@/lib/data'

/** TikTok loqosu — lucide-də brend ikonu yoxdur */
export function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 1 0 15.7 15.7V8.29a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-.88.28z" />
    </svg>
  )
}

/** Mütəxəssis kartı üçün sosial şəbəkə düymələri (psixoloq və dietoloq kartları) */
export function SocialLinks({ social }: { social?: PsixoloqSocial }) {
  if (!social) return null
  const items: { href: string; label: string; icon: React.ReactNode }[] = []
  if (social.instagram)
    items.push({ href: social.instagram, label: 'Instagram', icon: <Instagram className="size-4" /> })
  if (social.linkedin)
    items.push({ href: social.linkedin, label: 'LinkedIn', icon: <Linkedin className="size-4" /> })
  if (social.tiktok)
    items.push({ href: social.tiktok, label: 'TikTok', icon: <TikTokIcon className="size-4" /> })
  if (social.youtube)
    items.push({ href: social.youtube, label: 'YouTube', icon: <Youtube className="size-4" /> })
  if (social.web)
    items.push({ href: social.web, label: 'Sayt', icon: <Globe className="size-4" /> })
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
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-strong)] text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
        >
          {it.icon}
        </a>
      ))}
    </div>
  )
}
