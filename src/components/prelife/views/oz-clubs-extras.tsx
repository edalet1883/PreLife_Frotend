'use client'

// Öz İşim — OXU KULUBU TƏSİSÇİ paneli (bölmə 7).
// Kulub ONAYLANDIQDAN sonra təsisçiyə yalnız O kulub üçün panel açılır:
// müraciətləri qəbul/rədd, iştirakçıları gör, çıxar. Kontenjan dolanda qəbul bağlanır.
// İstifadəçinin adi "user" rolu olsa belə, kulubu varsa bu panel görünür.
import { useCallback, useEffect, useState } from 'react'
import { Check, Clock, Hourglass, Loader2, Users, X } from 'lucide-react'
import { apiJson, authHeaders } from '@/lib/client-upload'
import { usePreLife } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const GENDER_LABEL: Record<string, string> = { herkes: 'Hamı', qizlar: 'Yalnız qızlar', oglular: 'Yalnız oğlanlar' }
const STATUS_TONE: Record<string, string> = {
  pending: 'border-[var(--line-strong)] text-[var(--muted)]',
  approved: 'border-[var(--good)]/40 bg-[var(--good)]/10 text-[var(--good)]',
  rejected: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
}

interface MyClub {
  id: string; title: string; topic: string; genre: string; date: string; time: string
  status: string; rejectReason: string; quota: number; genderPolicy: string
  isOnline: boolean; onlineLink: string; placeText: string; participants: number; pendingCount: number
}

interface FounderPanel {
  club: { id: string; title: string; status: string; quota: number; genderPolicy: string; date: string; time: string }
  pending: { id: string; user: { id: string; name: string; email: string; gender: string | null }; createdAt: string }[]
  participants: { id: string; user: { id: string; name: string; email: string; gender: string | null }; createdAt: string }[]
  full: boolean
}

export function FounderClubsTab({ token }: { token: string }) {
  const { toast } = useToast()
  const meId = usePreLife((s) => s.authUser?.id)
  const [clubs, setClubs] = useState<MyClub[] | null>(null)
  const [activeClub, setActiveClub] = useState<string | null>(null)
  const [panel, setPanel] = useState<FounderPanel | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    try {
      const d = await apiJson<{ founded: MyClub[] }>('/api/clubs/mine', { headers: authHeaders(token) })
      setClubs(d.founded)
      if (!d.founded.some((c) => c.id === activeClub)) {
        const firstApproved = d.founded.find((c) => c.status === 'approved')
        setActiveClub(firstApproved?.id ?? d.founded[0]?.id ?? null)
      }
    } catch { setClubs([]) }
  }, [token, activeClub])
  useEffect(() => { load() }, [load])

  const loadPanel = useCallback(async (clubId: string) => {
    try {
      const d = await apiJson<FounderPanel>(`/api/clubs/founder?clubId=${clubId}`, { headers: authHeaders(token) })
      setPanel(d)
    } catch { setPanel(null) }
  }, [token])
  useEffect(() => { if (activeClub) loadPanel(activeClub) }, [activeClub, loadPanel])

  const act = async (requestId: string, action: 'approve' | 'reject') => {
    if (!activeClub) return
    setBusyId(requestId)
    try {
      await apiJson('/api/clubs/founder', { method: 'PATCH', headers: authHeaders(token), body: JSON.stringify({ clubId: activeClub, requestId, action }) })
      toast({ title: action === 'approve' ? 'Müraciət qəbul edildi' : 'Müraciət rədd edildi' })
      loadPanel(activeClub); load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusyId('') }
  }

  const remove = async (requestId: string) => {
    if (!activeClub) return
    setBusyId(requestId)
    try {
      await apiJson(`/api/clubs/founder?clubId=${activeClub}&requestId=${requestId}`, { method: 'DELETE', headers: authHeaders(token) })
      toast({ title: 'İştirakçı kulubdan çıxarıldı' })
      loadPanel(activeClub); load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusyId('') }
  }

  if (!clubs) return <div className="pl-card flex items-center justify-center gap-2 p-8 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" /> Yüklənir...</div>
  if (clubs.length === 0) return (
    <div className="pl-card p-6 text-center">
      <p className="text-[14px] text-[var(--muted)]">Sizin hələ kulubunuz yoxdur.</p>
      <p className="mt-1 text-[13px] text-[var(--muted)]">"Oxu dairələri" bölməsində "Kulub yarat" düyməsi ilə ilk kulubunuzu yaradın.</p>
    </div>
  )

  return (
    <div className="space-y-4">
      {/* Kulub seçimi */}
      <div className="flex flex-wrap gap-1.5">
        {clubs.map((c) => (
          <button key={c.id} type="button" data-active={activeClub === c.id} onClick={() => setActiveClub(c.id)} className="filter inline-flex items-center gap-1.5">
            {c.status === 'approved' ? <Check className="size-3.5" aria-hidden="true" /> : c.status === 'pending' ? <Hourglass className="size-3.5" aria-hidden="true" /> : <X className="size-3.5" aria-hidden="true" />}
            {c.title}
          </button>
        ))}
      </div>

      {/* Status xəbərdarlığı */}
      {clubs.filter((c) => c.id === activeClub).map((c) => (
        <div key={c.id}>
          {c.status === 'pending' && (
            <div className="pl-card flex items-center gap-3 border-[var(--alert)]/30 p-4">
              <Hourglass className="size-5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
              <p className="text-[13.5px] text-[var(--muted)]">
                <b>"{c.title}"</b> kulubu hələ onaylanmayıb. Baş admin və ya yarım admin onayladıqdan sonra idarə paneli açılacaq —
                müraciətlər onaydan sonra qəbul edilə bilər.
              </p>
            </div>
          )}
          {c.status === 'rejected' && (
            <div className="pl-card flex items-center gap-3 border-[var(--alert)]/40 p-4">
              <X className="size-5 shrink-0 text-[var(--alert)]" aria-hidden="true" />
              <p className="text-[13.5px] text-[var(--muted)]">
                "{c.title}" kulubu rədd edildi{c.rejectReason ? ` — ${c.rejectReason}` : ''}.
              </p>
            </div>
          )}
        </div>
      ))}

      {/* Panel */}
      {panel && panel.club.status === 'approved' && (
        <>
          <div className="pl-card flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-0 flex-1">
              <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{panel.club.title}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-[var(--muted)]">
                <Clock className="size-3.5" aria-hidden="true" /> {panel.club.date} · {panel.club.time}
                <span className="tag">{GENDER_LABEL[panel.club.genderPolicy] ?? 'Hamı'}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[14px] font-bold text-[var(--ink)]"><Users className="mr-1 inline size-4" aria-hidden="true" />{panel.participants.length} / {panel.club.quota}</p>
              <p className={cn('text-[12px] font-semibold', panel.full ? 'text-[var(--alert)]' : 'text-[var(--good)]')}>
                {panel.full ? 'Kontenjan dolub — qeydiyyat bağlanıb' : `${panel.club.quota - panel.participants.length} yer qalıb`}
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Gözləyən müraciətlər */}
            <div className="pl-card overflow-hidden">
              <p className="border-b border-[var(--line)] bg-[var(--tint)] px-5 py-3 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
                Gözləyən müraciətlər ({panel.pending.length})
              </p>
              {panel.pending.length === 0 ? (
                <p className="p-5 text-center text-[13.5px] text-[var(--muted)]">Yeni müraciət yoxdur.</p>
              ) : panel.pending.map((r) => (
                <div key={r.id} className="flex items-center gap-3 border-b border-[var(--line)] p-4 last:border-0">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] text-[12px] font-bold text-[var(--deep-ink)]" aria-hidden="true">
                    {r.user.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-[var(--ink)]">{r.user.name}</p>
                    <p className="truncate text-[12px] text-[var(--muted)]">{r.user.email}</p>
                  </div>
                  <button type="button" disabled={busyId === r.id} onClick={() => act(r.id, 'approve')} className="rounded-full bg-[var(--good)]/12 px-3 py-1.5 text-[12.5px] font-semibold text-[var(--good)] hover:bg-[var(--good)]/20 disabled:opacity-50">
                Qəbul
              </button>
                  <button type="button" disabled={busyId === r.id} onClick={() => act(r.id, 'reject')} className="rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[var(--alert)] hover:bg-[var(--alert)]/10 disabled:opacity-50">
                Rədd
              </button>
                </div>
              ))}
            </div>

            {/* İştirakçılar */}
            <div className="pl-card overflow-hidden">
              <p className="border-b border-[var(--line)] bg-[var(--tint)] px-5 py-3 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
                İştirakçılar ({panel.participants.length})
              </p>
              {panel.participants.map((r) => (
                <div key={r.id} className="flex items-center gap-3 border-b border-[var(--line)] p-4 last:border-0">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--good)]/15 text-[12px] font-bold text-[var(--good)]" aria-hidden="true">
                    {r.user.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-[var(--ink)]">{r.user.name}</p>
                    <p className="truncate text-[12px] text-[var(--muted)]">{r.user.email}</p>
                  </div>
                  <span className={cn('rounded-full border px-2 py-0.5 text-[11px] font-semibold', STATUS_TONE.approved)}>iştirakçı</span>
                  {r.user.id !== meId && (
                    <button type="button" disabled={busyId === r.id} onClick={() => remove(r.id)} className="rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[var(--muted)] hover:text-[var(--alert)]">
                      Çıxar
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/** İstifadəçinin kulubu varmı? (adi "user" rolunda Öz İşim qapısı üçün) */
export async function hasFoundedClubs(token: string): Promise<boolean> {
  try {
    const d = await apiJson<{ founded: unknown[] }>('/api/clubs/mine', { headers: authHeaders(token) })
    return (d.founded?.length ?? 0) > 0
  } catch {
    return false
  }
}
