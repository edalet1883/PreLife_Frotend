'use client'

import { Moon, Sun, UserRound, Zap, LogOut, BadgeCheck } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { usePreLife } from '@/lib/store'

export default function AyarlarView() {
  const { dark, setDark, noAnim, setNoAnim } = usePreLife()
  const authUser = usePreLife((s) => s.authUser)
  const authToken = usePreLife((s) => s.authToken)
  const logout = usePreLife((s) => s.logout)

  const ROLE_LABEL = authUser?.role === 'admin' ? 'Baş admin' : authUser?.role === 'psychologist' ? 'Psixoloq' : 'İstifadəçi'

  return (
    <div>
      <ViewHeader eyebrow="PreLife · Ayarlar" title="Ayarlar" sub="Profil və tətbiq parametrləri" />

      <div className="max-w-2xl space-y-4">
        {/* Profil — real istifadəçi */}
        <div className="pl-card flex items-center gap-4 p-5">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-xl font-bold text-[var(--deep-ink)]"
            aria-hidden="true"
          >
            {authUser ? authUser.name.split(' ').map((x) => x[0]).slice(0, 2).join('') : '?'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[17px] font-semibold text-[var(--ink)]">{authUser?.name ?? 'Giriş edilməyib'}</h2>
              {authUser && (
                <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[12px] font-semibold text-[var(--accent-text)]">
                  {ROLE_LABEL}
                </span>
              )}
              {authUser?.psyVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--good)]/12 px-2.5 py-0.5 text-[12px] font-semibold text-[var(--good)]">
                  <BadgeCheck className="size-3.5" aria-hidden="true" /> Doğrulanıb
                </span>
              )}
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[var(--muted)]">
              <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{authUser?.email ?? '—'}</span>
            </p>
          </div>
          {authUser && (
            <button
              type="button"
              onClick={async () => {
                if (authToken) await fetch('/api/auth/me', { method: 'POST', headers: { Authorization: `Bearer ${authToken}` } }).catch(() => {})
                logout()
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:border-[var(--alert)]/50 hover:text-[var(--alert)]"
            >
              <LogOut className="size-3.5" aria-hidden="true" /> Çıxış
            </button>
          )}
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
