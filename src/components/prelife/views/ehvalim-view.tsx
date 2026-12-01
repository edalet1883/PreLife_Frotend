'use client'

import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Flame, Moon, NotebookPen, Sparkles, Zap } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { dateKey, usePreLife } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const WD_SHORT = ['B.e.', 'Ç.a.', 'Çər', 'C.a.', 'Cüm', 'Şən', 'Baz']
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--raised)',
  border: '1px solid var(--line)',
  borderRadius: 12,
  fontSize: 12,
  color: 'var(--ink)',
  boxShadow: 'var(--shadow-2)',
}

const MOOD_FACES = ['😞', '😔', '😐', '🙂', '😄']

/** Redaktor sətri: 5 dərəcəli seçim */
function ScaleRow({
  label,
  icon,
  value,
  onPick,
  faces,
}: {
  label: string
  icon: React.ReactNode
  value: number
  onPick: (v: number) => void
  faces?: string[]
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--muted)]">
        {icon}
        {label}
      </p>
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onPick(n)}
            aria-label={`${label}: ${n} / 5`}
            aria-pressed={value === n}
            className={cn(
              'flex h-10 flex-1 items-center justify-center rounded-[12px] border text-[14px] font-semibold transition-all',
              value === n
                ? 'border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent-text)]'
                : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)]'
            )}
          >
            {faces ? (
              <span className={cn('text-xl', value !== n && 'opacity-40 grayscale')}>{faces[n - 1]}</span>
            ) : (
              n
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function EhvalimView() {
  const { toast } = useToast()
  const moodLog = usePreLife((s) => s.moodLog)
  const setMoodDay = usePreLife((s) => s.setMoodDay)

  const today = dateKey()
  const [editDate, setEditDate] = useState(today)
  const [range, setRange] = useState<7 | 30>(7)

  const editing = moodLog[editDate] ?? { mood: 0, energy: 0, sleep: 0 }
  const isToday = editDate === today

  // Qrafik datası — son 7/30 gün (yalnız dolu günlər xətti birləşdirir)
  const chartData = useMemo(() => {
    const out: { short: string; full: string; mood: number | null; energy: number | null; sleep: number | null }[] = []
    const now = new Date()
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
      const key = dateKey(d.getTime())
      const e = moodLog[key]
      out.push({
        short: i % Math.ceil(range / 7) === 0 ? WD_SHORT[(d.getDay() + 6) % 7] : '',
        full: `${d.getDate()} ${MONTHS[d.getMonth()]}`,
        mood: e && e.mood > 0 ? e.mood : null,
        energy: e && e.energy > 0 ? e.energy : null,
        sleep: e && e.sleep > 0 ? e.sleep : null,
      })
    }
    return out
  }, [moodLog, range])

  const logged = chartData.filter((d) => d.mood !== null).length

  // Seriya: ardıcıl dolu günlər (bu gün və ya dünən bitən)
  const streak = useMemo(() => {
    const now = new Date()
    let s = 0
    // Bu gün doludursa ondan başla, yoxsa dünəndən
    let offset = moodLog[dateKey(now.getTime())]?.mood ? 0 : 1
    for (;;) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)
      const key = dateKey(d.getTime())
      if (moodLog[key]?.mood) {
        s++
        offset++
      } else break
    }
    return s
  }, [moodLog])

  const avg7 = useMemo(() => {
    const vals = chartData.slice(-7).map((d) => d.mood).filter((v): v is number => v !== null)
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  }, [chartData])

  const history = useMemo(
    () =>
      Object.entries(moodLog)
        .filter(([, e]) => e.mood > 0)
        .sort((a, b) => b[0].localeCompare(a[0]))
        .slice(0, 14),
    [moodLog]
  )

  const saveNote = () => {
    setMoodDay(editDate, { note: editing.note })
    toast({ title: 'Qeyd yadda saxlandı', description: isToday ? 'Bu günün qeydi' : editDate })
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · Əhvalım"
        title="Əhvalım"
        sub="Gündəlik əhval, enerji və yuxu — rəqəmlərdə görünür"
      />

      {/* Statistika */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{streak}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Gün seriya</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{avg7 ? avg7.toFixed(1) : '—'}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">7 günlük orta</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{Object.values(moodLog).filter((e) => e.mood > 0).length}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">Ümumi qeyd</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
        {/* SOL — bugünkü/redaktə olunan gün */}
        <section className="pl-card h-fit p-5" aria-label="Əhval qeydini doldur">
          <div className="flex items-center justify-between gap-2">
            <p className="pl-eyebrow">
              <i aria-hidden="true" />
              {isToday ? 'Bu günü doldur' : 'Keçmiş günü redaktə et'}
            </p>
            {!isToday && (
              <button
                type="button"
                onClick={() => setEditDate(today)}
                className="rounded-full border border-[var(--line-strong)] px-3 py-1 text-[11px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
              >
                Bu günə qayıt
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-4">
            <ScaleRow
              label="Əhval"
              icon={<Sparkles className="size-3.5" aria-hidden="true" />}
              value={editing.mood}
              faces={MOOD_FACES}
              onPick={(v) => setMoodDay(editDate, { mood: v })}
            />
            <ScaleRow
              label="Enerji"
              icon={<Zap className="size-3.5" aria-hidden="true" />}
              value={editing.energy}
              onPick={(v) => setMoodDay(editDate, { energy: v })}
            />
            <ScaleRow
              label="Yuxu keyfiyyəti"
              icon={<Moon className="size-3.5" aria-hidden="true" />}
              value={editing.sleep}
              onPick={(v) => setMoodDay(editDate, { sleep: v })}
            />

            {/* Qeyd */}
            <label className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--muted)]">
                <NotebookPen className="size-3.5" aria-hidden="true" />
                Günün qeydi
              </span>
              <textarea
                value={editing.note ?? ''}
                onChange={(e) => setMoodDay(editDate, { note: e.target.value })}
                rows={3}
                placeholder="Bugün necə keçdi? Qısa bir qeyd..."
                aria-label="Günün qeydi"
                className="resize-none rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />
            </label>
            <button
              type="button"
              onClick={saveNote}
              className="w-full rounded-full bg-[var(--deep)] py-2.5 text-[13px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
            >
              Yadda saxla
            </button>
          </div>
        </section>

        {/* SAĞ — qrafik + tarixçə */}
        <div className="flex min-w-0 flex-col gap-5">
          <section className="pl-card p-5" aria-label="Əhval dinamikası">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="pl-eyebrow">
                <i aria-hidden="true" />
                Dinamika
              </p>
              <div className="flex gap-1.5">
                {([7, 30] as const).map((r) => (
                  <button key={r} type="button" className="filter" data-active={range === r} onClick={() => setRange(r)}>
                    {r} gün
                  </button>
                ))}
              </div>
            </div>

            {logged > 0 ? (
              <>
                <div className="mt-4">
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                      <XAxis
                        dataKey="short"
                        tick={{ fontSize: 11, fill: 'var(--muted)' }}
                        axisLine={{ stroke: 'var(--line)' }}
                        tickLine={false}
                        interval="preserveStartEnd"
                        minTickGap={10}
                      />
                      <YAxis
                        domain={[1, 5]}
                        ticks={[1, 2, 3, 4, 5]}
                        tick={{ fontSize: 11, fill: 'var(--muted)' }}
                        axisLine={false}
                        tickLine={false}
                        width={28}
                      />
                      <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ stroke: 'var(--line)' }} />
                      <Line
                        type="monotone"
                        dataKey="mood"
                        name="Əhval"
                        stroke="var(--accent)"
                        strokeWidth={2}
                        dot={{ r: 2.5, strokeWidth: 1 }}
                        connectNulls
                      />
                      <Line
                        type="monotone"
                        dataKey="energy"
                        name="Enerji"
                        stroke="var(--muted)"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        dot={false}
                        connectNulls
                      />
                      <Line
                        type="monotone"
                        dataKey="sleep"
                        name="Yuxu"
                        stroke="var(--accent-text)"
                        strokeWidth={1.5}
                        strokeDasharray="2 4"
                        dot={false}
                        connectNulls
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-[11.5px] text-[var(--muted)]">
                  <span className="flex items-center gap-1.5">
                    <i className="inline-block h-0.5 w-4 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    Əhval
                  </span>
                  <span className="flex items-center gap-1.5">
                    <i className="inline-block h-0.5 w-4 rounded-full bg-[var(--muted)]" aria-hidden="true" />
                    Enerji
                  </span>
                  <span className="flex items-center gap-1.5">
                    <i className="inline-block h-0.5 w-4 rounded-full bg-[var(--accent-text)]" aria-hidden="true" />
                    Yuxu
                  </span>
                </div>
              </>
            ) : (
              <div className="mt-4 rounded-[14px] bg-[var(--tint)] p-5 text-center text-[13px] text-[var(--muted)]">
                Qrafik görüntü üçün bir neçə gün əhvalını doldur — sol tərəfdən başla.
              </div>
            )}
          </section>

          {/* Tarixçə */}
          <section className="pl-card p-5" aria-label="Əhval tarixçəsi">
            <p className="pl-eyebrow">
              <i aria-hidden="true" />
              Tarixçə
            </p>
            {history.length > 0 ? (
              <ul className="pl-scroll mt-3 flex max-h-[280px] flex-col gap-2 overflow-y-auto pr-1">
                {history.map(([date, e]) => (
                  <li key={date}>
                    <button
                      type="button"
                      onClick={() => setEditDate(date)}
                      className="flex w-full items-center gap-3 rounded-[12px] border border-[var(--line)] p-3 text-left transition-colors hover:border-[var(--line-strong)]"
                    >
                      <span className="text-xl" aria-hidden="true">
                        {MOOD_FACES[Math.max(0, Math.min(4, e.mood - 1))]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold">
                          {date.split('-')[2]} {MONTHS[Number(date.split('-')[1]) - 1]}
                          {date === today && <span className="ml-1.5 text-[11px] text-[var(--accent-text)]">· bu gün</span>}
                        </span>
                        <span className="block truncate text-[12px] text-[var(--muted)]">
                          {e.note || `Əhval ${e.mood}/5${e.energy ? ` · enerji ${e.energy}/5` : ''}`}
                        </span>
                      </span>
                      {date === editDate && <Flame className="size-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-[14px] bg-[var(--tint)] p-4 text-center text-[13px] text-[var(--muted)]">
                Tarixçə boşdur — ilk qeydi bu gün ed.
              </p>
            )}
          </section>
        </div>
      </div>

      <TipNote>
        Hər gün bir dəqiqə ayır — bir aydan sonra öz ritmini aydın görəcəksən. Bugünkü menyu
        bölməsindəki əhval widgetı ilə bu səhifə sinxron işləyir.
      </TipNote>
    </div>
  )
}
