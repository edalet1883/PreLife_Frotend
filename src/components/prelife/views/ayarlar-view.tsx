'use client'

import { useState } from 'react'
import { Check, Loader2, Moon, Sun, UserRound, Zap, LogOut, BadgeCheck } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { usePreLife } from '@/lib/store'
import { apiJson, authHeaders } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'
import { roleLabel } from '@/lib/roles'

const inputCls = 'w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]'

export default function AyarlarView() {
  const { dark, setDark, noAnim, setNoAnim } = usePreLife()
  const authUser = usePreLife((s) => s.authUser)
  const authToken = usePreLife((s) => s.authToken)
  const logout = usePreLife((s) => s.logout)
  const setAuth = usePreLife((s) => s.setAuth)
  const { toast } = useToast()
  const [name, setName] = useState(authUser?.name ?? '')
  const [phone, setPhone] = useState(authUser?.phone ?? '')
  const [gender, setGender] = useState(authUser?.gender ?? '')
  const [busy, setBusy] = useState(false)

  const ROLE_LABEL = roleLabel(authUser?.role)

  const saveProfile = async () => {
    if (!authToken || !authUser) return
    setBusy(true)
    try {
      const d = await apiJson<{ me: { id: string; name: string; email: string; role: string; gender: string | null; phone: string | null; emailVerified: boolean } }>('/api/my/profile', {
        method: 'PATCH', headers: authHeaders(authToken),
        body: JSON.stringify({ name, phone, gender: gender || null }),
      })
      // Store-da istifadəçini yenilə (gender oxu dairələrində istifadə olunur)
      setAuth({ ...authUser, name: d.me.name, phone: d.me.phone, gender: d.me.gender }, authToken)
      toast({ title: 'Profil yadda saxlanıldı ✓' })
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusy(false) }
  }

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

        {/* Profil redaktəsi — ad, telefon, CİNSİYYƏT (oxu dairələrinin gender qaydası) */}
        {authUser && (
          <div className="pl-card p-5">
            <p className="pl-eyebrow"><i aria-hidden="true" />Profil məlumatları</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Ad</span>
                <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className="block">
                <span className="mb-1 block text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">Telefon</span>
                <input className={inputCls} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+994 50 000 00 00" />
              </label>
            </div>
            <div className="mt-3">
              <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                Cinsiyyət — qızlar/oğlanlar kulublarına müraciət üçün vacibdir
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" data-active={gender === 'kisi'} onClick={() => setGender('kisi')} className="filter">Kişi</button>
                <button type="button" data-active={gender === 'qadin'} onClick={() => setGender('qadin')} className="filter">Qadın</button>
                <button type="button" data-active={!gender} onClick={() => setGender('')} className="filter">Seçilməyib</button>
              </div>
            </div>
            <button type="button" disabled={busy} onClick={saveProfile} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} Yadda saxla
            </button>
          </div>
        )}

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
