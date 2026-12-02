'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Coffee, Dices, Ear, Eye, Flower2, Hand, Pause, Play,
  RotateCcw, SkipForward, Wind, Check,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { BreathPlayer } from '@/components/prelife/breath-player'
import { MIND_EXERCISES, type MindExercise } from '@/lib/data'
import { usePreLife } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

// ============ 5-4-3-2-1 grounding ============

const G_STEPS: { n: number; sense: string; icon: React.ReactNode; hint: string }[] = [
  { n: 5, sense: 'gördüyünü', icon: <Eye className="size-4" />, hint: 'Ətrafınıza baxın — 5 fərqli şey tapıb adlandırın' },
  { n: 4, sense: 'eşitdiyini', icon: <Ear className="size-4" />, hint: 'Gözlərinizi bağlayın — 4 səsi fərq edin' },
  { n: 3, sense: 'toxunduğun', icon: <Hand className="size-4" />, hint: '3 toxunuq hiss edin: paltar, stul, döşəmə...' },
  { n: 2, sense: 'qoxuduğun', icon: <Flower2 className="size-4" />, hint: '2 qoxu tapın — yaxın və ya uzaq' },
  { n: 1, sense: 'daddığın', icon: <Coffee className="size-4" />, hint: '1 dadı fərq edin' },
]

function GroundingRunner({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(0)
  const [vals, setVals] = useState<string[][]>(G_STEPS.map((s) => Array(s.n).fill('')))
  const s = G_STEPS[step]

  const setVal = (i: number, v: string) => {
    setVals((prev) => prev.map((row, r) => (r === step ? row.map((c, ci) => (ci === i ? v : c)) : row)))
  }

  return (
    <div>
      {/* Addımlar göstəricisi */}
      <div className="flex items-center justify-center gap-1.5">
        {G_STEPS.map((g, i) => (
          <span
            key={g.n}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full border text-[13px] font-bold transition-colors',
              i < step
                ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-text)]'
                : i === step
                  ? 'border-[var(--accent)] text-[var(--accent-text)]'
                  : 'border-[var(--line)] text-[var(--muted)]'
            )}
          >
            {i < step ? <Check className="size-3.5" /> : g.n}
          </span>
        ))}
      </div>

      <p className="mt-5 text-center text-[15px] font-semibold">
        İndi {s.n} şey {s.sense}
      </p>
      <p className="mt-1 text-center text-[13.5px] text-[var(--muted)]">{s.hint}</p>

      <div className="mt-4 flex flex-col gap-2">
        {vals[step].map((v, i) => (
          <input
            key={i}
            type="text"
            value={v}
            onChange={(e) => setVal(i, e.target.value)}
            placeholder={`${i + 1}. (istəyə görə yaz)`}
            aria-label={`${s.n} şey ${s.sense} — ${i + 1}`}
            maxLength={60}
            className="rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-[14px] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
          />
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((x) => Math.max(0, x - 1))}
          className={cn(
            'rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13.5px] font-semibold',
            step === 0 && 'pointer-events-none opacity-40'
          )}
        >
          Geri
        </button>
        <button
          type="button"
          onClick={() => (step === G_STEPS.length - 1 ? onFinish() : setStep((x) => x + 1))}
          className="rounded-full bg-[var(--deep)] px-6 py-2 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
        >
          {step === G_STEPS.length - 1 ? 'Bitir' : 'Növbəti'}
        </button>
      </div>
    </div>
  )
}

// ============ Bədən skanı — avtomatik taymer ============

const BS_ZONES: { name: string; hint: string }[] = [
  { name: 'Ayaq barmaqları', hint: 'Barmaqları fərq et, yum və aç' },
  { name: 'Ayaqlar və daban', hint: 'Ayaq altını, topuğu hiss et' },
  { name: 'Qıçlar', hint: 'İri əzələləri yumşalt' },
  { name: 'Çanaq və bellik', hint: 'Oturduğun yeri, çəninə diqqət ver' },
  { name: 'Qarın və nəfəs', hint: 'Nəfəslə qarnın qalxır-düşür — izlə' },
  { name: 'Döş və çiyinlər', hint: 'Çiyinləri yuxarı, sonra burax' },
  { name: 'Əllər və qollar', hint: 'Barmaqlardan dirsəyə qədər gəz' },
  { name: 'Üz, çənə, alın', hint: 'Çənəni aç, alnı hamarlandır' },
]

function BodyScanRunner({ onFinish }: { onFinish: () => void }) {
  const ZONE_SEC = 20
  const TOTAL = BS_ZONES.length * ZONE_SEC
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(true)
  const finishedRef = useRef(false)

  // Təmiz sayğac — updater safdır (daxilində başqa setState yoxdur)
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setElapsed((e) => Math.min(e + 1, TOTAL)), 1000)
    return () => window.clearInterval(id)
  }, [running, TOTAL])

  // Finiş — ayrıca effekt
  useEffect(() => {
    if (elapsed >= TOTAL && !finishedRef.current) {
      finishedRef.current = true
      onFinish()
    }
  }, [elapsed, TOTAL, onFinish])

  // Zona və qalan saniyə — keçən vaxtdan törənilir
  const zone = Math.min(Math.floor(elapsed / ZONE_SEC), BS_ZONES.length - 1)
  const left = ZONE_SEC - (elapsed % ZONE_SEC)
  const pct = (elapsed / TOTAL) * 100

  return (
    <div>
      <div className="flex items-center justify-center">
        <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-2 border-[var(--line)]">
          <div
            className="absolute inset-0 rounded-full border-2 border-[var(--accent)]"
            style={{ clipPath: `inset(${100 - (left / ZONE_SEC) * 100}% 0 0 0)` }}
            aria-hidden="true"
          />
          <div className="text-center">
            <p className="text-3xl font-bold text-[var(--ink)]">{left}</p>
            <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[var(--muted)]">saniyə</p>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center text-[16px] font-semibold">{BS_ZONES[zone].name}</p>
      <p className="mt-1 text-center text-[13.5px] text-[var(--muted)]">{BS_ZONES[zone].hint}</p>
      <p className="mt-1 text-center text-[12.5px] font-semibold text-[var(--accent-text)]">
        Zone {zone + 1} / {BS_ZONES.length}
      </p>

      {/* Ümumi irəliləyiş */}
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--tint)]" role="progressbar" aria-label="Bədən skanı irəliləyişi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <div className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>

      <div className="mt-5 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
        >
          {running ? <Pause className="size-4" /> : <Play className="size-4" />}
          {running ? 'Dayandır' : 'Davam et'}
        </button>
        <button
          type="button"
          onClick={() => {
            setElapsed((zone + 1) * ZONE_SEC)
          }}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13.5px] font-semibold"
        >
          <SkipForward className="size-4" />
          Zonanı keç
        </button>
      </div>
    </div>
  )
}

// ============ PMR — gərginləşdir / burax ============

const PMR_GROUPS: { name: string; tense: string }[] = [
  { name: 'Əllər', tense: 'Yumruqları möhkəm sıx' },
  { name: 'Qollar', tense: 'Dirsəkləri bük, bisepsləri sıx' },
  { name: 'Çiyinlər', tense: 'Çiyinləri qulaqlara yaxınlaşdır' },
  { name: 'Üz', tense: 'Alnı, gözləri, çənəni buruşdur' },
  { name: 'Qarın', tense: 'Qarın divarını möhkəm sıx' },
  { name: 'Ayaqlar', tense: 'Ayaqları və barmaqları gərginləşdir' },
]

function PmrRunner({ onFinish }: { onFinish: () => void }) {
  const TENSE_SEC = 5
  const RELEASE_SEC = 10
  const CYCLE = TENSE_SEC + RELEASE_SEC
  const TOTAL = PMR_GROUPS.length * CYCLE
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(true)
  const finishedRef = useRef(false)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setElapsed((e) => Math.min(e + 1, TOTAL)), 1000)
    return () => window.clearInterval(id)
  }, [running, TOTAL])

  useEffect(() => {
    if (elapsed >= TOTAL && !finishedRef.current) {
      finishedRef.current = true
      onFinish()
    }
  }, [elapsed, TOTAL, onFinish])

  // Qrup, faza və qalan saniyə — törənilir
  const group = Math.min(Math.floor(elapsed / CYCLE), PMR_GROUPS.length - 1)
  const inCycle = elapsed % CYCLE
  const isTense = inCycle < TENSE_SEC
  const left = isTense ? TENSE_SEC - inCycle : RELEASE_SEC - (inCycle - TENSE_SEC)

  const g = PMR_GROUPS[group]

  return (
    <div>
      <div className="flex items-center justify-center">
        <div
          className={cn(
            'flex h-32 w-32 items-center justify-center rounded-full border-2 transition-colors duration-700',
            isTense
              ? 'border-[var(--alert)] bg-[var(--alert)]/12'
              : 'border-[var(--accent)] bg-[var(--accent)]/10'
          )}
        >
          <div className="text-center">
            <p className="text-3xl font-bold text-[var(--ink)]">{left}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">saniyə</p>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center text-[16px] font-semibold">{g.name}</p>
      <p
        className={cn(
          'mt-1 text-center text-[14px] font-semibold',
          isTense ? 'text-[var(--alert)]' : 'text-[var(--accent-text)]'
        )}
      >
        {isTense ? `Gərginləşdir — ${g.tense}` : 'İndi burax və fərqi hiss et'}
      </p>
      <p className="mt-1 text-center text-[12.5px] font-semibold text-[var(--muted)]">
        Qrup {group + 1} / {PMR_GROUPS.length}
      </p>

      {/* Fazalar zolağı */}
      <div className="mt-4 flex gap-1">
        {PMR_GROUPS.map((_, i) => (
          <span
            key={i}
            className={cn(
              'h-1.5 flex-1 rounded-full',
              i < group ? 'bg-[var(--accent)]' : i === group ? 'bg-[var(--accent)]/50' : 'bg-[var(--tint)]'
            )}
          />
        ))}
      </div>

      <div className="mt-5 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
        >
          {running ? <Pause className="size-4" /> : <Play className="size-4" />}
          {running ? 'Dayandır' : 'Davam et'}
        </button>
        <button
          type="button"
          onClick={() => setElapsed((group + 1) * CYCLE)}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13.5px] font-semibold"
        >
          <SkipForward className="size-4" />
          Keç
        </button>
      </div>
    </div>
  )
}

// ============ Fikir qeydi (KDT) ============

const T_STEPS: { key: string; label: string; hint: string }[] = [
  { key: 'situation', label: 'Vəziyyət', hint: 'Nə baş verdi? Harada, nə vaxt, kiminlə?' },
  { key: 'thought', label: 'Avtomatik fikir', hint: 'Beynindən keçən ilk cümlə nə idi? Dəyişdirmədən yaz.' },
  { key: 'evidence', label: 'Dəstəkləyən dəlillər', hint: 'Bu fikri dəstəkləyən faktlar nələrdir?' },
  { key: 'counter', label: 'Əks dəlillər', hint: 'Bu fikri təkzib edən və ya zəiflədən nələr var?' },
  { key: 'balanced', label: 'Balanslı fikir', hint: 'Hər iki dəlili nəzərə alaraq daha ədalətli cümlə yaz.' },
]

function ThoughtsRunner({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState(0)
  const [vals, setVals] = useState<Record<string, string>>({})
  const s = T_STEPS[step]

  const canNext = (vals[s.key] ?? '').trim().length >= 3

  return (
    <div>
      <div className="flex items-center justify-center gap-1.5">
        {T_STEPS.map((t, i) => (
          <span
            key={t.key}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-full border text-[12px] font-bold',
              i < step
                ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-text)]'
                : i === step
                  ? 'border-[var(--accent)] text-[var(--accent-text)]'
                  : 'border-[var(--line)] text-[var(--muted)]'
            )}
          >
            {i < step ? <Check className="size-3" /> : i + 1}
          </span>
        ))}
      </div>

      <p className="mt-5 text-[15px] font-semibold">{s.label}</p>
      <p className="mt-0.5 text-[13.5px] text-[var(--muted)]">{s.hint}</p>
      <textarea
        value={vals[s.key] ?? ''}
        onChange={(e) => setVals((v) => ({ ...v, [s.key]: e.target.value }))}
        rows={4}
        aria-label={s.label}
        className="mt-3 w-full resize-none rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-[14px] leading-relaxed outline-none transition-colors focus:border-[var(--accent)]"
      />

      {step === T_STEPS.length - 1 && canNext && (
        <div className="mt-3 rounded-[14px] bg-[var(--tint)] p-4">
          <p className="flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
            <Dices className="size-3.5" />
            Xülasə
          </p>
          <p className="mt-2 text-[14px] leading-relaxed">
            <span className="font-semibold">Vəziyyət: </span>
            {vals.situation}
          </p>
          <p className="mt-1.5 text-[14px] leading-relaxed">
            <span className="font-semibold">Fikir: </span>
            {vals.thought}
          </p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--accent-text)]">
            <span className="font-semibold">Balanslı: </span>
            {vals.balanced}
          </p>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((x) => Math.max(0, x - 1))}
          className={cn(
            'rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13.5px] font-semibold',
            step === 0 && 'pointer-events-none opacity-40'
          )}
        >
          Geri
        </button>
        <button
          type="button"
          disabled={!canNext}
          onClick={() => (step === T_STEPS.length - 1 ? onFinish() : setStep((x) => x + 1))}
          className={cn(
            'rounded-full px-6 py-2 text-[14px] font-semibold transition-opacity',
            canNext
              ? 'bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90'
              : 'cursor-not-allowed bg-[var(--raised)] text-[var(--muted)]'
          )}
        >
          {step === T_STEPS.length - 1 ? 'Bitir' : 'Növbəti'}
        </button>
      </div>
    </div>
  )
}

// ============ Ana görünüş — Nəfəs (üst) + Zehin məşqləri (alt) ============

const EX_ICON: Record<MindExercise['kind'], React.ReactNode> = {
  grounding: <Eye className="size-5" />,
  bodyscan: <Hand className="size-5" />,
  pmr: <Dices className="size-5" />,
  breath: <Wind className="size-5" />,
  thoughts: <Flower2 className="size-5" />,
}

export default function MesqlerView() {
  const { toast } = useToast()
  const exStats = usePreLife((s) => s.exStats)
  const incExercise = usePreLife((s) => s.incExercise)
  const breathSessions = usePreLife((s) => s.breathSessions)

  const [active, setActive] = useState<MindExercise | null>(null)
  const [done, setDone] = useState<string | null>(null)

  const totalDone = useMemo(
    () => Object.values(exStats).reduce((a, b) => a + b, 0) + breathSessions,
    [exStats, breathSessions]
  )

  const openEx = (ex: MindExercise) => {
    setActive(ex)
    setDone(null)
  }

  const finishEx = () => {
    if (!active) return
    incExercise(active.id)
    setDone(active.id)
    toast({ title: 'Məşq tamamlandı', description: `${active.name} · yararlı addım atdın` })
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · Məşqlər"
        title="Məşqlər"
        sub="Nəfəs və zehin məşqləri — bir yerdə: yuxarıda tənəffüs, aşağıda texnikalar"
      />

      {/* Statistika */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{totalDone}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Tamamlanan</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{MIND_EXERCISES.length}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Texnika</p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{breathSessions}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Nəfəs dövrü</p>
        </div>
      </div>

      {/* ---- Bölmə 1: Nəfəs məşqləri ---- */}
      <SectionHead eyebrow="Tənəffüs" title="Nəfəs məşqləri — canlı sayğacla" />
      <BreathPlayer />

      {/* ---- Bölmə 2: Zehin məşqləri ---- */}
      <SectionHead eyebrow="Fikir və bədən" title="Zehin məşqləri — interaktiv texnikalar" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {MIND_EXERCISES.filter((ex) => ex.kind !== 'breath').map((ex) => {
          const count = exStats[ex.id] || 0
          return (
            <article key={ex.id} className="pl-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[var(--deep)] text-[var(--deep-ink)]"
                  aria-hidden="true"
                >
                  {EX_ICON[ex.kind]}
                </span>
                <span className="tag">{ex.dur}</span>
              </div>
              <h3 className="mt-3.5 text-[16px] font-semibold text-[var(--ink)]">{ex.name}</h3>
              <p className="mt-1 text-[13.5px] font-semibold text-[var(--accent-text)]">{ex.goal}</p>
              <p className="mt-2 flex-1 text-[14px] leading-relaxed text-[var(--muted)]">{ex.desc}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[13px] text-[var(--muted)]">
                  {count > 0 ? (
                    <>
                      <span className="font-bold text-[var(--ink)]">{count}</span> dəfə tamamlandı
                    </>
                  ) : (
                    'Hələ edilməyib'
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => openEx(ex)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-5 py-2 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
                >
                  <Play className="size-3.5" />
                  Başla
                </button>
              </div>
            </article>
          )
        })}
      </div>

      <TipNote>
        Panik anında 5-4-3-2-1 məşqi ən tez təsir edir; axşam isə bədən skanı + PMR yuxunu
        yumşaldır. Nəfəs məşqləri yuxarıdakı pleyerdə canlı sayğacla işləyir.
      </TipNote>

      {/* Məşq dialoqu */}
      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-md" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{active?.name}</DialogTitle>
            <DialogDescription>{active?.goal}</DialogDescription>
          </DialogHeader>

          {active && done === null ? (
            active.kind === 'grounding' ? (
              <GroundingRunner onFinish={finishEx} />
            ) : active.kind === 'bodyscan' ? (
              <BodyScanRunner onFinish={finishEx} />
            ) : active.kind === 'pmr' ? (
              <PmrRunner onFinish={finishEx} />
            ) : (
              <ThoughtsRunner onFinish={finishEx} />
            )
          ) : (
            /* Tamamlandı ekranı */
            <div className="flex flex-col items-center py-6 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent-text)]">
                <Check className="size-8" aria-hidden="true" />
              </span>
              <p className="mt-4 text-[16px] font-semibold">Məşq tamamlandı</p>
              <p className="mt-1 max-w-xs text-[14px] leading-relaxed text-[var(--muted)]">
                Fərqi hiss etdin? Bir neçə dəqiqə bu vəziyyətdə qal, sonra yavaşca qayıt.
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDone(null)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13.5px] font-semibold"
                >
                  <RotateCcw className="size-3.5" />
                  Təkrar et
                </button>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  className="rounded-full bg-[var(--deep)] px-5 py-2 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
                >
                  Bağla
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
