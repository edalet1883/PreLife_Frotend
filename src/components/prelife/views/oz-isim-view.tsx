'use client'

// "Öz İşim" — yetkilinin (psixoloq / dietoloq) şəxsi iş bölməsi.
// YALNIZ kabinetə giriş etmiş yetkililər görür (adi istifadəçiyə gizlidir):
//   • Boss adminin roluna təyin etdiyi vəzifələr
//   • Hər vəzifə — "Tamamlandı" düyməsi + şəxsi qeyd
//   • Gedişat: nə vaxt kim nə edib (yalnız öz qeydləri)
// Boss admin burada bütün rolların vəzifələrini nəzarət üçün görür;
// idarəetmə (əlavə / sil) AdminPanel-dəki "Vəzifə idarəsi"ndədir.

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BriefcaseBusiness, Check, CheckCircle2, ClipboardList, History, Loader2,
  LockKeyhole, RefreshCw, RotateCcw, StickyNote,
} from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { dateKey, usePreLife, type KabinetUser } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

// ---------- API növləri ----------

interface WUpdate {
  id: string
  taskId: string
  specialistId: string
  note?: string | null
  done: boolean
  createdAt: string
  specialist?: { name: string; role: string } | null
}

interface WTask {
  id: string
  role: string
  title: string
  description: string
  priority: 'low' | 'normal' | 'high'
  active: boolean
  createdAt: string
  updates: WUpdate[]
  myUpdates?: WUpdate[]
}

// ---------- Köməkçilər ----------

const PRIORITY_LABEL: Record<WTask['priority'], string> = {
  high: 'Yüksək',
  normal: 'Normal',
  low: 'Aşağı',
}

const PRIORITY_TONE: Record<WTask['priority'], string> = {
  high: 'border-[var(--alert)]/40 bg-[var(--alert)]/10 text-[var(--alert)]',
  normal: 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]',
  low: 'border-[var(--line-strong)] text-[var(--muted)]',
}

const ROLE_LABEL: Record<string, string> = {
  psixoloq: 'Psixoloqlar',
  dietoloq: 'Dietoloqlar',
  all: 'Bütün yetkililər',
}

const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']

function prettyWhen(iso: string): string {
  const dt = new Date(iso)
  const today = dateKey() === `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
  const hm = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`
  return today ? `bugün ${hm}` : `${dt.getDate()} ${MONTHS[dt.getMonth()]}, ${hm}`
}

// ---------- Girişsiz hal — bağlı kart ----------

function LockedCard() {
  const setView = usePreLife((s) => s.setView)
  return (
    <div className="mx-auto max-w-[440px]">
      <div className="pl-card overflow-hidden">
        <div className="border-b border-[var(--line)] bg-[var(--tint)] px-6 py-8 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[var(--deep)] text-[var(--deep-ink)]">
            <LockKeyhole className="size-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-[18px] font-bold text-[var(--ink)]">Bu bölmə yalnız yetkililər üçündür</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
            &quot;Öz İşim&quot; bölməsi boss admin təsdiqi ilə açılır. Giriş etmisinizsə kabinetdən
            davam edin; adi istifadəçilər platformanın adi bölmələrindən istifadə edir.
          </p>
        </div>
        <div className="p-6">
          <button
            type="button"
            onClick={() => setView('kabinet')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--deep)] py-3 text-[14.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
          >
            Mütəxəssis kabinetinə keç
          </button>
        </div>
      </div>
      <TipNote>
        Yetkili hesabınız boss admin tərəfindən təsdiqlənibsə, kabinetə giriş etdikdən sonra
        menyunun yuxarısında &quot;Öz İşim&quot; bölməsi avtomatik açılır.
      </TipNote>
    </div>
  )
}

// ---------- Vəzifə kartı ----------

function TaskCard({
  task, me, busy, onProgress,
}: {
  task: WTask
  me: KabinetUser
  busy: string | null
  onProgress: (id: string, done: boolean, note?: string) => void
}) {
  const [note, setNote] = useState('')
  const [noteOpen, setNoteOpen] = useState(false)
  // "Bitdi" vəziyyəti — yetkiliyə öz son gedişatı, adminə kimlərəsə bitib
  const myDone = task.myUpdates?.some((u) => u.done)
  const doneBy = task.updates.filter((u) => u.done)
  const busyThis = busy === task.id

  return (
    <div className={cn('pl-card p-4 sm:p-5', myDone && 'opacity-80')}>
      <div className="flex items-start gap-3.5">
        {/* Status ikonu */}
        <div
          className={cn(
            'mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full',
            myDone ? 'bg-[var(--good)]/15 text-[var(--good)]' : 'bg-[var(--tint)] text-[var(--muted)]'
          )}
          aria-hidden="true"
        >
          {myDone ? <CheckCircle2 className="size-4.5" /> : <ClipboardList className="size-4.5" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className={cn('text-[15px] font-bold text-[var(--ink)]', myDone && 'line-through decoration-[var(--good)]/60')}>{task.title}</p>
            <span className={cn('tag shrink-0', PRIORITY_TONE[task.priority])}>{PRIORITY_LABEL[task.priority]}</span>
            {me.isAdmin && <span className="tag shrink-0 border-[var(--line-strong)] text-[var(--muted)]">{ROLE_LABEL[task.role] ?? task.role}</span>}
          </div>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted)]">{task.description}</p>

          {/* Kimlər bitirib — yalnız adminə görünür */}
          {me.isAdmin && doneBy.length > 0 && (
            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] text-[var(--good)]">
              <Check className="size-3.5" aria-hidden="true" />
              {doneBy.slice(0, 4).map((u) => `${u.specialist?.name ?? 'Yetkili'} (${prettyWhen(u.createdAt)})`).join(' · ')}
              {doneBy.length > 4 && ` +${doneBy.length - 4} daha`}
            </p>
          )}

          {/* Öz keçmiş qeydlərim */}
          {(task.myUpdates?.length ?? 0) > 0 && (
            <details className="mt-2.5">
              <summary className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-[var(--accent-text)]">
                <History className="size-3.5" aria-hidden="true" /> Gedişatım ({task.myUpdates!.length})
              </summary>
              <ul className="mt-1.5 space-y-1 border-l border-[var(--line)] pl-3">
                {task.myUpdates!.map((u) => (
                  <li key={u.id} className="text-[12.5px] text-[var(--muted)]">
                    <span className="font-semibold text-[var(--ink)]">{u.done ? '✓ Tamamlandı' : 'Qeyd'}</span> · {prettyWhen(u.createdAt)}
                    {u.note && <span className="italic"> — &quot;{u.note}&quot;</span>}
                  </li>
                ))}
              </ul>
            </details>
          )}

          {/* Qeyd yazma paneli */}
          {noteOpen && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={note}
                maxLength={500}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Qısa qeyd (nə edildi, nə gözlənilir...)"
                aria-label="Vəzifə qeydi"
                className="min-w-[200px] flex-1 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2 text-[13.5px] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                disabled={busyThis || !note.trim()}
                onClick={() => { onProgress(task.id, false, note.trim()); setNote(''); setNoteOpen(false) }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-3.5 py-2 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                Qeydi göndər
              </button>
              <button
                type="button"
                onClick={() => { setNoteOpen(false); setNote('') }}
                className="rounded-full bg-[var(--raised)] px-3 py-2 text-[13px] font-semibold text-[var(--muted)]"
              >
                Bağla
              </button>
            </div>
          )}

          {/* Əməliyyat düymələri */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {myDone ? (
              <button
                type="button"
                disabled={busyThis}
                onClick={() => onProgress(task.id, false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--raised)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" /> Yenidən aç
              </button>
            ) : (
              <button
                type="button"
                disabled={busyThis}
                onClick={() => onProgress(task.id, true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--good)]/15 px-3.5 py-1.5 text-[13px] font-bold text-[var(--good)] transition-colors hover:bg-[var(--good)]/25"
              >
                {busyThis ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Check className="size-3.5" aria-hidden="true" />} Tamamlandı
              </button>
            )}
            {!me.isAdmin && (
              <button
                type="button"
                onClick={() => setNoteOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--tint)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
              >
                <StickyNote className="size-3.5" aria-hidden="true" /> Qeyd yaz
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------- Əsas görünüş ----------

export default function OzIsimView() {
  const kabinetUser = usePreLife((s) => s.kabinetUser)
  const kabinetToken = usePreLife((s) => s.kabinetToken)
  const [tasks, setTasks] = useState<WTask[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const { toast } = useToast()

  const authHeaders = useMemo(() => ({ Authorization: `Bearer ${kabinetToken ?? ''}` }), [kabinetToken])

  const reload = useCallback(async () => {
    if (!kabinetToken) return
    setLoading(true)
    setError('')
    try {
      const r = await fetch('/api/work', { headers: authHeaders, cache: 'no-store' })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Alınmadı')
      setTasks(j.tasks ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Alınmadı')
    } finally {
      setLoading(false)
    }
  }, [authHeaders, kabinetToken])

  useEffect(() => { reload() }, [reload])

  const onProgress = async (id: string, done: boolean, note?: string) => {
    setBusy(id)
    try {
      const r = await fetch(`/api/work/${id}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ done, note }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Əməliyyat alınmadı')
      toast({ title: done ? 'Vəzifə tamamlandı kimi işarələndi' : note ? 'Qeyd yadda saxlanıldı' : 'Vəzifə yenidən açıldı' })
      await reload()
    } catch (e) {
      toast({ title: 'Xəta', description: e instanceof Error ? e.message : 'Əməliyyat alınmadı' })
    } finally {
      setBusy(null)
    }
  }

  // Girişsiz — bağlı kart
  if (!kabinetUser || !kabinetToken) {
    return (
      <div>
        <ViewHeader
          eyebrow="PreLife · Yetkili bölməsi"
          title="Öz İşim"
          sub="Bu bölmə yalnız boss admin təsdiqli yetkililər üçün açıqdır"
        />
        <LockedCard />
      </div>
    )
  }

  const mine = kabinetUser.isAdmin ? tasks : tasks.filter((t) => t.active)
  const doneCount = mine.filter((t) => t.myUpdates?.some((u) => u.done)).length
  const pct = mine.length ? Math.round((doneCount / mine.length) * 100) : 0

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife · Yetkili bölməsi"
        title={`Öz İşim — ${kabinetUser.name.split(' ')[0]}`}
        sub={
          kabinetUser.isAdmin
            ? 'Bütün rolların vəzifələri və kimin nə vaxt bitirdiyi — nəzarət görünüşü'
            : `${kabinetUser.title} — sizə təyin olunan vəzifələri buradan icra edin`
        }
        right={
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[13px] font-semibold text-[var(--muted)] shadow-[var(--shadow-1)] transition-colors hover:text-[var(--ink)]"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} aria-hidden="true" /> Yenilə
          </button>
        }
      />

      {/* Gedişat xülasəsi */}
      <div className="pl-card flex flex-wrap items-center gap-4 p-4 sm:p-5">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/12 text-[var(--accent-text)]" aria-hidden="true">
          <BriefcaseBusiness className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Bugünkü gedişatınız</p>
          <p className="text-[15px] font-semibold text-[var(--ink)]">
            {doneCount} / {mine.length} vəzifə tamamlandı <span className="font-normal text-[var(--muted)]">· {pct}%</span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--raised)]">
            <div className="h-full rounded-full bg-[var(--good)] transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <span className="tag shrink-0 border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]">{kabinetUser.title}</span>
      </div>

      {/* Vəzifələr */}
      <div className="mt-5">
        <SectionHead
          eyebrow={kabinetUser.isAdmin ? 'Nəzarət' : 'Sizin vəzifələriniz'}
          title={kabinetUser.isAdmin ? 'Rollara təyin olunan vəzifələr' : 'Bu işləri icra edin'}
        />
        {error && (
          <div className="pl-card p-5 text-center text-[14px] text-[var(--alert)]">{error}</div>
        )}
        {loading && tasks.length === 0 && (
          <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">Yüklənir...</div>
        )}
        {!loading && !error && mine.length === 0 && (
          <div className="pl-card p-5 text-center text-[14px] text-[var(--muted)]">
            Hal-hazırda sizə təyin olunan vəzifə yoxdur — boss admin vəzifə əlavə etdikdə burada görünəcək.
          </div>
        )}
        <div className="space-y-3">
          {mine.map((t) => (
            <TaskCard key={t.id} task={t} me={kabinetUser} busy={busy} onProgress={onProgress} />
          ))}
        </div>
      </div>

      <TipNote>
        {kabinetUser.isAdmin
          ? 'Vəzifə əlavə etmək və ya silmək üçün Kabinet → "Vəzifə idarəsi" bölməsindən istifadə edin.'
          : 'Hər tamamladığınız iş admin panelində görünür — "Tamamlandı" düyməsini vaxtında basın, lazım olsa qısa qeyd yazın.'}
      </TipNote>
    </div>
  )
}
