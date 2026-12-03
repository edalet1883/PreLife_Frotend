'use client'

import { useMemo, useState } from 'react'
import { Beef, ChevronRight, Droplets, Milk, Nut, Search, Sparkles, Wheat } from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { HALL_GOALS, PRODUCT_HALLS, type HallProduct, type ProductHall } from '@/lib/data'
import { usePreLife, type ViewId } from '@/lib/store'
import { cn } from '@/lib/utils'

/** Zal ikonları — kart başlığının yanında */
const HALL_ICONS: Record<string, React.ReactNode> = {
  protein: <Beef className="size-5" aria-hidden="true" />,
  terevez: <Sparkles className="size-5" aria-hidden="true" />,
  taxil: <Wheat className="size-5" aria-hidden="true" />,
  sud: <Milk className="size-5" aria-hidden="true" />,
  'yag-qoz': <Nut className="size-5" aria-hidden="true" />,
  ickiler: <Droplets className="size-5" aria-hidden="true" />,
}

/** Məhsul sətri — kaloriya, makrolar, teqlər və seçim məsləhəti */
function ProductRow({ p }: { p: HallProduct }) {
  return (
    <div className="rounded-[12px] bg-[var(--tint)] p-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-[15.5px] font-semibold text-[var(--ink)]">{p.name}</span>
        <span className="text-[15px] font-bold text-[var(--accent-text)]">{p.kcal} kkal</span>
      </div>
      <p className="mt-1 text-[13.5px] text-[var(--muted)]">
        100 q üçün: <span className="font-semibold text-[var(--ink)]">{p.protein} q</span> zülal ·{' '}
        <span className="font-semibold text-[var(--ink)]">{p.carbs} q</span> karbo ·{' '}
        <span className="font-semibold text-[var(--ink)]">{p.fat} q</span> yağ
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {p.tags.map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
      </div>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted)]">
        <span className="font-semibold text-[var(--accent-text)]">Seçim: </span>
        {p.tip}
      </p>
    </div>
  )
}

/** Bir zal — şəkil sağda, məlumat və məhsullar solda */
function HallCard({ hall, products }: { hall: ProductHall; products: HallProduct[] }) {
  return (
    <article id={`zal-${hall.id}`} className="pl-card overflow-hidden p-0 sm:flex sm:flex-row-reverse">
      {/* Şəkil — sağ tərəfdə */}
      <div className="relative h-56 shrink-0 sm:h-auto sm:min-h-[280px] sm:w-80 lg:w-96">
        <img
          src={hall.image}
          alt={`${hall.name} — market bölməsi`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[12.5px] font-semibold text-white backdrop-blur-sm">
          {products.length} məhsul
        </span>
      </div>

      {/* Məlumat — sol tərəfdə */}
      <div className="min-w-0 flex-1 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-text)]"
            aria-hidden="true"
          >
            {HALL_ICONS[hall.id] ?? <Sparkles className="size-5" aria-hidden="true" />}
          </span>
          <div className="min-w-0">
            <h3 className="text-[18px] font-semibold tracking-tight text-[var(--ink)]">
              {hall.name}
            </h3>
            <p className="mt-0.5 text-[13px] text-[var(--muted)]">{hall.where}</p>
          </div>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">{hall.desc}</p>

        <div className="mt-4 flex flex-col gap-2.5">
          {products.map((p) => (
            <ProductRow key={p.name} p={p} />
          ))}
        </div>
      </div>
    </article>
  )
}

export default function MehsulZallariView() {
  const setView = usePreLife((s) => s.setView)
  const [q, setQ] = useState('')
  const [goal, setGoal] = useState<string | null>(null)

  /** Axtarış + məqsəd filtrinə görə zalların görünən məhsulları */
  const halls = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase('az')
    return PRODUCT_HALLS.map((h) => ({
      hall: h,
      products: h.products.filter((p) => {
        const matchQ =
          !needle ||
          p.name.toLocaleLowerCase('az').includes(needle) ||
          p.tags.some((t) => t.toLocaleLowerCase('az').includes(needle))
        const matchGoal = !goal || p.tags.includes(goal)
        return matchQ && matchGoal
      }),
    })).filter((h) => h.products.length > 0)
  }, [q, goal])

  const total = halls.reduce((s, h) => s + h.products.length, 0)

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Marketi gəz"
        title="Məhsul zalları"
        sub="Marketdəki hər zalı evdən gəz — məhsulların kaloriyası, makroları və seçim məsləhətləri"
      />

      {/* Axtarış + məqsəd filtri */}
      <div className="pl-card flex flex-col gap-4 p-4 sm:p-5">
        <label className="flex items-center gap-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--accent)]">
          <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Məhsul axtar — somon, yulaf, qoz..."
            aria-label="Məhsul axtar"
            className="w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-[var(--muted)]"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className="filter" data-active={goal === null} onClick={() => setGoal(null)}>
            Hamısı
          </button>
          {HALL_GOALS.map((g) => (
            <button
              key={g}
              type="button"
              className="filter"
              data-active={goal === g}
              onClick={() => setGoal(goal === g ? null : g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <SectionHead eyebrow="Zallar" title={halls.length > 0 ? `${halls.length} zal · ${total} məhsul` : 'Axtarışa uyğun məhsul yoxdur'} />

      {/* Zal kartları */}
      {halls.length > 0 ? (
        <div className="flex flex-col gap-4">
          {halls.map(({ hall, products }) => (
            <HallCard key={hall.id} hall={hall} products={products} />
          ))}
        </div>
      ) : (
        <div className="rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
          Bu axtarışa uyğun məhsul tapılmadı — axtarış və ya filtr dəyiş.
        </div>
      )}

      {/* Zallara sürətli keçid */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {PRODUCT_HALLS.map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={() =>
              document.getElementById(`zal-${h.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="filter"
          >
            {h.name}
          </button>
        ))}
      </div>

      <TipNote>
        Rəqəmlər 100 qram üçün təxmini dəyərlərdir — markaya görə 5–10% fərqlənə bilər.
        Etiketi hər zaman tərkibə görə yoxla.
      </TipNote>

      {/* Marketlərlə əlaqələndirmə */}
      <div className={cn('pl-card mt-4 flex flex-wrap items-center justify-between gap-3 p-5')}>
        <div className="min-w-0">
          <p className="text-[16px] font-semibold">Siyahını hazırladın?</p>
          <p className="mt-1 text-[14px] leading-relaxed text-[var(--muted)]">
            Tərəfdaş marketlərin ünvanı, iş saatları və qiymət səviyyəsi bir klikdə.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setView('marketler' as ViewId)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
        >
          Marketlərə bax
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
