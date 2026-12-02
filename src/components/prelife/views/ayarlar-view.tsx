'use client'

import { Moon, Sun, UserRound, Zap } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { DEMO_USER } from '@/lib/data'
import { usePreLife } from '@/lib/store'

export default function AyarlarView() {
  const { dark, setDark, noAnim, setNoAnim } = usePreLife()

  return (
    <div>
      <ViewHeader eyebrow="PreLife · Ayarlar" title="Ayarlar" sub="Profil və tətbiq parametrləri" />

      <div className="max-w-2xl space-y-4">
        {/* Profil */}
        <div className="pl-card flex items-center gap-4 p-5">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-xl font-bold text-[var(--deep-ink)]"
            aria-hidden="true"
          >
            {DEMO_USER.initial}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[17px] font-semibold text-[var(--ink)]">{DEMO_USER.name}</h2>
              <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[12px] font-semibold text-[var(--accent-text)]">
                {DEMO_USER.role}
              </span>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[var(--muted)]">
              <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{DEMO_USER.email}</span>
            </p>
          </div>
        </div>

        {/* Parametrlər */}
        <div className="pl-card p-2">
          <button
            type="button"
            role="switch"
            aria-checked={dark}
            onClick={() => setDark(!dark)}
            className="flex w-full items-center gap-3.5 rounded-[14px] p-3.5 text-left transition-colors hover:bg-[var(--tint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-text)]"
              aria-hidden="true"
            >
              {dark ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-[var(--ink)]">Tünd rejim</span>
              <span className="mt-0.5 block text-[13px] text-[var(--muted)]">
                Saytın tünd / açıq görünüşü
              </span>
            </span>
            <span
              aria-hidden="true"
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                dark ? 'bg-[var(--accent)]' : 'bg-[var(--line-strong)]'
              }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  dark ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={noAnim}
            onClick={() => setNoAnim(!noAnim)}
            className="flex w-full items-center gap-3.5 rounded-[14px] p-3.5 text-left transition-colors hover:bg-[var(--tint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-text)]"
              aria-hidden="true"
            >
              <Zap className="h-4.5 w-4.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-[var(--ink)]">
                Animasiyaları dayandır
              </span>
              <span className="mt-0.5 block text-[13px] text-[var(--muted)]">
                Hərəkət nümayişlərini və effektləri dayandırır
              </span>
            </span>
            <span
              aria-hidden="true"
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                noAnim ? 'bg-[var(--accent)]' : 'bg-[var(--line-strong)]'
              }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  noAnim ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
