'use client'

// ZALLAR — İdman bölməsi (bölmə 4, ictimai tərəf).
// Yalnız BAŞ ADMİN ONAYLAMIŞ salonlar görünür. Onaysız antrenorlar və
// sertifikatlar BURADA heç vaxt göstərilmir (yalnız sahib + baş admin görür).
import { useEffect, useState } from 'react'
import { Building2, Clock, Dumbbell, Loader2, MapPin, UserRound, Wallet, X } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'

interface PublicGym {
  id: string
  name: string
  address: string
  city: string
  workingHours: string
  photos: string[]
  prices: { daily: number; monthly: number; yearly: number }
  owner: string
  equipment: { id: string; name: string; qty: number }[]
  trainers: { id: string; name: string; specialty: string; info: string; photo: string }[]
}

export default function ZallarView() {
  const [gyms, setGyms] = useState<PublicGym[] | null>(null)
  const [open, setOpen] = useState<PublicGym | null>(null)

  useEffect(() => {
    fetch('/api/gym', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setGyms(d.salons ?? []))
      .catch(() => setGyms([]))
  }, [])

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Gym · Zallar"
        title="Zallar və Tərəfdaşlar"
        sub="Baş admin tərəfindən onaylanmış idman salonları"
      />

      {gyms === null ? (
        <div className="pl-card flex items-center justify-center gap-2 p-10 text-[14px] text-[var(--muted)]">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Yüklənir...
        </div>
      ) : gyms.length === 0 ? (
        <div className="pl-card p-8 text-center">
          <Building2 className="mx-auto size-8 text-[var(--muted)]" aria-hidden="true" />
          <p className="mt-3 text-[15px] font-semibold text-[var(--ink)]">Hələ onaylanmış zal yoxdur</p>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">
            Salon sahibləri "Öz İşim → Salonum" bölməsindən salon əlavə edir; baş admin onaylayandan sonra burada görünür.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gyms.map((g) => (
            <article key={g.id} className="pl-card flex flex-col overflow-hidden">
              <div className="relative aspect-[16/10] bg-[var(--tint)]">
                {g.photos[0] ? (
                  <img src={g.photos[0]} alt={g.name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-[var(--muted)]"><Building2 className="size-9" aria-hidden="true" /></span>
                )}
                {g.prices.monthly > 0 && (
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[var(--surface)]/90 px-3 py-1 text-[13.5px] font-bold text-[var(--accent-text)] backdrop-blur">
                    {g.prices.monthly} ₼/ay
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{g.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[var(--muted)]">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  {g.address}
                </p>
                {g.workingHours && (
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[var(--muted)]">
                    <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                    {g.workingHours}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {g.prices.daily > 0 && <span className="tag">Günlük {g.prices.daily} ₼</span>}
                  {g.prices.monthly > 0 && <span className="tag">Aylıq {g.prices.monthly} ₼</span>}
                  {g.prices.yearly > 0 && <span className="tag">İllik {g.prices.yearly} ₼</span>}
                </div>
                <p className="mt-2 text-[12.5px] text-[var(--muted)]">
                  <Dumbbell className="mr-1 inline size-3.5" aria-hidden="true" />{g.equipment.length} ekipman · <UserRound className="mx-1 inline size-3.5" aria-hidden="true" />{g.trainers.length} onaylı antrenor
                </p>

                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <span className="text-[12.5px] text-[var(--muted)]">Sahib: {g.owner}</span>
                  <button
                    type="button"
                    onClick={() => setOpen(g)}
                    className="rounded-full border border-[var(--line-strong)] px-4 py-1.5 text-[13.5px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
                  >
                    Ətraflı bax
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Ətraflı modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={open.name}>
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[var(--r-xl)] border border-[var(--line)] bg-[var(--surface)] shadow-2xl sm:rounded-[var(--r-xl)]">
            <div className="relative aspect-[16/9] bg-[var(--tint)]">
              {open.photos[0] ? (
                <img src={open.photos[0]} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-[var(--muted)]"><Building2 className="size-10" aria-hidden="true" /></span>
              )}
              <button type="button" onClick={() => setOpen(null)} aria-label="Bağla" className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white backdrop-blur hover:bg-black/70">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 sm:p-6">
              <h3 className="text-[19px] font-bold text-[var(--ink)]">{open.name}</h3>
              <p className="mt-1.5 flex items-center gap-1.5 text-[13.5px] text-[var(--muted)]"><MapPin className="size-4 shrink-0" aria-hidden="true" />{open.address}, {open.city}</p>
              {open.workingHours && <p className="mt-1 flex items-center gap-1.5 text-[13.5px] text-[var(--muted)]"><Clock className="size-4 shrink-0" aria-hidden="true" />{open.workingHours}</p>}

              <div className="mt-4 grid grid-cols-3 gap-2">
                {(['daily', 'monthly', 'yearly'] as const).map((k) => (
                  <div key={k} className="rounded-[12px] border border-[var(--line)] bg-[var(--tint)] p-3 text-center">
                    <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[var(--muted)]">{k === 'daily' ? 'Günlük' : k === 'monthly' ? 'Aylıq' : 'İllik'}</p>
                    <p className="mt-0.5 text-[17px] font-bold text-[var(--ink)]">{open.prices[k] > 0 ? `${open.prices[k]} ₼` : '—'}</p>
                  </div>
                ))}
              </div>

              {open.equipment.length > 0 && (
                <div className="mt-5">
                  <p className="pl-eyebrow"><i aria-hidden="true" />Ekipmanlar</p>
                  <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {open.equipment.map((e) => (
                      <p key={e.id} className="flex items-center gap-2 rounded-[10px] border border-[var(--line)] px-3 py-2 text-[13.5px] text-[var(--ink)]">
                        <Dumbbell className="size-3.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />{e.name}
                        <span className="ml-auto font-semibold text-[var(--muted)]">× {e.qty}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5">
                <p className="pl-eyebrow"><i aria-hidden="true" />Antrenorlar (onaylı)</p>
                {open.trainers.length === 0 ? (
                  <p className="mt-2 text-[13px] text-[var(--muted)]">Onaylı antrenor yoxdur.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {open.trainers.map((t) => (
                      <p key={t.id} className="flex items-center gap-3 rounded-[10px] border border-[var(--line)] px-3 py-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-[12px] font-bold text-[var(--deep-ink)]" aria-hidden="true">
                          {t.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[14px] font-semibold text-[var(--ink)]">{t.name}</span>
                          <span className="block truncate text-[12.5px] text-[var(--muted)]">{[t.specialty, t.info].filter(Boolean).join(' · ') || '—'}</span>
                        </span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <TipNote>
        Salon sahibi olmaq üçün baş adminə müraciət edin — rol verildikdə "Öz İşim" panelində salonunuzu,
        ekipmanları və antrenorları idarə edə bilərsiniz. Onaysız salonlar burada görünmür.
      </TipNote>
    </div>
  )
}
