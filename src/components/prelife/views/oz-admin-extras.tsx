'use client'

// Öz İşim — ADMİN onay tabları (bölmə 4, 7, 8).
//   • AdminGymsTab   — salon onayları: işletme sənədini gör, onayla/rədd et;
//                      antrenor sertifikatlarını gör (yalnız baş admin).
//   • AdminClubsTab   — kulub onayları: baş admin VƏ yarım admin (librarian).
//   • AdminPlacesTab  — oxu məkanı onayları: baş admin.
import { useCallback, useEffect, useState } from 'react'
import { BadgeCheck, Building2, Check, Clock, FileCheck2, Hourglass, Loader2, MapPin, Users, X } from 'lucide-react'
import { apiJson, authHeaders } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const STATUS_TONE: Record<string, string> = {
  pending: 'border-[var(--line-strong)] text-[var(--muted)]',
  approved: 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
  rejected: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="pl-card flex flex-wrap items-center gap-4 p-4">{children}</div>
}

function StatusBadge({ status }: { status: string }) {
  const label = status === 'pending' ? 'Gözləyir' : status === 'approved' ? 'Təsdiqlənib' : 'Rədd edilib'
  return <span className={cn('rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold', STATUS_TONE[status])}>{label}</span>
}

function ApproveButtons({ onAct, busy }: { onAct: (s: 'approved' | 'rejected') => void; busy: boolean }) {
  return (
    <div className="flex gap-1.5">
      <button type="button" disabled={busy} onClick={() => onAct('approved')} className="inline-flex items-center gap-1 rounded-full bg-[var(--good)]/12 px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--good)] hover:bg-[var(--good)]/20 disabled:opacity-50">
        <Check className="size-3.5" aria-hidden="true" /> Onayla
      </button>
      <button type="button" disabled={busy} onClick={() => onAct('rejected')} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[var(--alert)] hover:bg-[var(--alert)]/10 disabled:opacity-50">
        <X className="size-3.5" aria-hidden="true" /> Rədd
      </button>
    </div>
  )
}

// ---------- Salon onayları ----------
interface AdminGym {
  id: string; name: string; address: string; city: string; workingHours: string; photos: string[]
  prices: { daily: number; monthly: number; yearly: number }; documentUrl: string; status: string
  owner: { id: string; name: string; email: string }; equipmentCount: number
  trainers: { id: string; name: string; specialty: string; certificateUrl: string; approved: boolean }[]
}

export function AdminGymsTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [gyms, setGyms] = useState<AdminGym[] | null>(null)
  const [busyId, setBusyId] = useState('')
  const [openCerts, setOpenCerts] = useState<string | null>(null)

  const load = useCallback(async () => {
    try { const d = await apiJson<{ salons: AdminGym[] }>('/api/admin/gyms', { headers: authHeaders(token) }); setGyms(d.salons) } catch { setGyms([]) }
  }, [token])
  useEffect(() => { load() }, [load])

  const act = async (id: string, status: 'approved' | 'rejected') => {
    setBusyId(id)
    try {
      await apiJson('/api/admin/gyms', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify({ id, status }) })
      toast({ title: status === 'approved' ? 'Salon təsdiqləndi' : 'Salon rədd edildi' })
      load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusyId('') }
  }

  if (!gyms) return <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
  if (gyms.length === 0) return <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Salon müraciəti yoxdur.</p>

  return (
    <div className="space-y-3">
      {gyms.map((g) => (
        <div key={g.id} className="pl-card p-4">
          <div className="flex flex-wrap items-center gap-4">
            {g.photos[0] ? <img src={g.photos[0]} alt="" className="size-14 shrink-0 rounded-[12px] border border-[var(--line)] object-cover" /> : <span className="flex size-14 shrink-0 items-center justify-center rounded-[12px] bg-[var(--tint)] text-[var(--muted)]"><Building2 className="size-6" aria-hidden="true" /></span>}
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[var(--ink)]">{g.name} <StatusBadge status={g.status} /></p>
              <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{g.address} · {g.city} · Sahib: {g.owner.name} ({g.owner.email})</p>
              <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">Günlük {g.prices.daily} ₼ · Aylıq {g.prices.monthly} ₼ · İllik {g.prices.yearly} ₼ · {g.equipmentCount} ekipman</p>
            </div>
            {g.documentUrl && (
              <a href={g.documentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--accent-text)] hover:underline">
                <FileCheck2 className="size-3.5" aria-hidden="true" /> İşletme sənədi
              </a>
            )}
            {g.status === 'pending' && <ApproveButtons busy={busyId === g.id} onAct={(s) => act(g.id, s)} />}
          </div>

          {/* Antrenor sertifikatları — yalnız sahib və baş admin görür */}
          {g.trainers.length > 0 && (
            <div className="mt-3 rounded-[12px] border border-[var(--line)] p-3">
              <button type="button" onClick={() => setOpenCerts(openCerts === g.id ? null : g.id)} className="flex w-full items-center gap-2 text-[13px] font-semibold text-[var(--ink)]">
                <Users className="size-4 text-[var(--muted)]" aria-hidden="true" /> Antrenorlar ({g.trainers.length})
                <span className="ml-auto text-[12px] font-normal text-[var(--muted)]">{openCerts === g.id ? 'gizlət' : 'sertifikatları gör'}</span>
              </button>
              {openCerts === g.id && (
                <ul className="mt-2 space-y-1.5">
                  {g.trainers.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--ink)]">
                      <span className="font-semibold">{t.name}</span>
                      {t.specialty && <span className="text-[var(--muted)]">· {t.specialty}</span>}
                      <span className={cn('rounded-full border px-2 py-0.5 text-[10.5px] font-semibold', t.approved ? STATUS_TONE.approved : STATUS_TONE.pending)}>
                        {t.approved ? 'sahib onayı var' : 'onaysız'}
                      </span>
                      {t.certificateUrl ? (
                        <a href={t.certificateUrl} target="_blank" rel="noreferrer" className="text-[12px] font-semibold text-[var(--accent-text)] underline">sertifikat</a>
                      ) : <span className="text-[12px] text-[var(--muted)]">sertifikat yoxdur</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ---------- Kulub onayları (baş admin + yarım admin) ----------
interface AdminClub {
  id: string; title: string; topic: string; genre: string; recommendedFor: string; bookTitle: string
  date: string; time: string; isOnline: boolean; onlineLink: string; placeText: string
  quota: number; genderPolicy: string; status: string; founder: { id: string; name: string; email: string }
  participants: number; pendingCount: number
}

const GENDER_LABEL: Record<string, string> = { herkes: 'Hamı', qizlar: 'Yalnız qızlar', oglular: 'Yalnız oğlanlar' }

export function AdminClubsTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [clubs, setClubs] = useState<AdminClub[] | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    try { const d = await apiJson<{ clubs: AdminClub[] }>('/api/admin/clubs', { headers: authHeaders(token) }); setClubs(d.clubs) } catch { setClubs([]) }
  }, [token])
  useEffect(() => { load() }, [load])

  const act = async (id: string, status: 'approved' | 'rejected') => {
    setBusyId(id)
    try {
      await apiJson('/api/admin/clubs', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify({ id, status }) })
      toast({ title: status === 'approved' ? 'Kulub təsdiqləndi — təsisçiyə panel açıldı' : 'Kulub rədd edildi' })
      load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusyId('') }
  }

  if (!clubs) return <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
  if (clubs.length === 0) return <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Kulub müraciəti yoxdur.</p>

  return (
    <div className="space-y-3">
      {clubs.map((c) => (
        <Row key={c.id}>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[var(--ink)]">
              {c.title} <StatusBadge status={c.status} />
              <span className="tag">{GENDER_LABEL[c.genderPolicy] ?? 'Hamı'}</span>
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              Mövzu: {c.topic} · Tür: {c.genre}{c.recommendedFor ? ` · Kimlərə: ${c.recommendedFor}` : ''}
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              {c.bookTitle ? `Kitab: ${c.bookTitle} · ` : ''}{c.date} {c.time} · {c.isOnline ? `Online: ${c.onlineLink}` : c.placeText}
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              Təsisçi: {c.founder.name} ({c.founder.email}) · {c.participants}/{c.quota} iştirakçı · {c.pendingCount} gözləyən müraciət
            </p>
          </div>
          {c.status === 'pending' && <ApproveButtons busy={busyId === c.id} onAct={(s) => act(c.id, s)} />}
        </Row>
      ))}
    </div>
  )
}

// ---------- Məkan onayları ----------
interface AdminPlace {
  id: string; name: string; address: string; city: string; district: string; workingHours: string
  photos: string[]; mapUrl: string; amenities: string[]; entryType: string; entryPrice: number
  phone: string; social: string; status: string; owner: { id: string; name: string; email: string }
}

const AMENITY_LABEL: Record<string, string> = { 'sessiz-alan': 'Sessiz alan', wifi: 'Wi-Fi', priz: 'Priz', 'cay-kahve': 'Çay-kahve' }

export function AdminPlacesTab({ token }: { token: string }) {
  const { toast } = useToast()
  const [places, setPlaces] = useState<AdminPlace[] | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    try { const d = await apiJson<{ places: AdminPlace[] }>('/api/admin/places', { headers: authHeaders(token) }); setPlaces(d.places) } catch { setPlaces([]) }
  }, [token])
  useEffect(() => { load() }, [load])

  const act = async (id: string, status: 'approved' | 'rejected') => {
    setBusyId(id)
    try {
      await apiJson('/api/admin/places', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify({ id, status }) })
      toast({ title: status === 'approved' ? 'Məkan təsdiqləndi' : 'Məkan rədd edildi' })
      load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusyId('') }
  }

  if (!places) return <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
  if (places.length === 0) return <p className="pl-card p-6 text-center text-[14px] text-[var(--muted)]">Məkan müraciəti yoxdur.</p>

  return (
    <div className="space-y-3">
      {places.map((p) => (
        <Row key={p.id}>
          {p.photos[0] ? <img src={p.photos[0]} alt="" className="size-14 shrink-0 rounded-[12px] border border-[var(--line)] object-cover" /> : <span className="flex size-14 shrink-0 items-center justify-center rounded-[12px] bg-[var(--tint)] text-[var(--muted)]"><MapPin className="size-6" aria-hidden="true" /></span>}
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[var(--ink)]">
              {p.name} <StatusBadge status={p.status} />
              <span className="tag">{p.entryType === 'pulsuz' ? 'Ödənişsiz' : `Ödənişli · ${p.entryPrice} ₼`}</span>
            </p>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{p.address} · {p.city}, {p.district} · {p.phone}</p>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              İmkânlar: {p.amenities.map((a) => AMENITY_LABEL[a] ?? a).join(', ') || '—'} · Sahib: {p.owner.name}
            </p>
            {p.mapUrl && <a href={p.mapUrl} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent-text)] hover:underline"><MapPin className="size-3" aria-hidden="true" /> xəritə</a>}
          </div>
          {p.status === 'pending' && <ApproveButtons busy={busyId === p.id} onAct={(s) => act(p.id, s)} />}
        </Row>
      ))}
    </div>
  )
}
