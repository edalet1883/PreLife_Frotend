'use client'

import { useMemo, useState } from 'react'
import { ArrowUpDown, ChevronDown, ShoppingCart, Star } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { useToast } from '@/hooks/use-toast'
import { usePreLife } from '@/lib/store'
import {
  ACCESSORY_SHOP,
  EQUIPMENT_SHOP,
  SUPPLEMENT_SHOP,
  type ShopConfig,
  type ShopProduct,
} from '@/lib/data'

type ShopConfigId = 'supplements' | 'accessories' | 'equipment'
type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'rating'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'Populyarlıq' },
  { value: 'price-asc', label: 'Ucuz bahalı' },
  { value: 'price-desc', label: 'Bahalı ucuz' },
  { value: 'rating', label: 'Reytinq' },
]

/** Badge rəngi: Hit → accent, Endirim → deep, Yeni → zeytun */
function badgeClass(badge: NonNullable<ShopProduct['badge']>): string {
  if (badge === 'Hit') return 'bg-[var(--accent)] text-[var(--accent-ink)]'
  if (badge === 'Endirim') return 'bg-[var(--deep)] text-[var(--deep-ink)]'
  return 'bg-[#5B6947] text-white'
}

export default function ShopView({ config }: { config: ShopConfigId }) {
  const { toast } = useToast()
  const { carts, addToCart } = usePreLife()

  const cfg: ShopConfig =
    config === 'supplements' ? SUPPLEMENT_SHOP : config === 'accessories' ? ACCESSORY_SHOP : EQUIPMENT_SHOP
  const shopId = config

  const [cat, setCat] = useState('Hamısı')
  const [sort, setSort] = useState<SortKey>('popular')

  const filtered = useMemo(() => {
    const list = cfg.products.filter((p) => cat === 'Hamısı' || p.cat === cat)
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    else sorted.sort((a, b) => b.ratings - a.ratings)
    return sorted
  }, [cfg, cat, sort])

  const cartCount = carts[shopId] || 0

  const handleAddToCart = (p: ShopProduct) => {
    addToCart(shopId)
    toast({ title: 'Səbətə əlavə edildi', description: p.name })
  }

  const handleOpenCart = () => {
    if (cartCount > 0) toast({ title: `Səbətdə ${cartCount} məhsul var` })
    else toast({ title: 'Səbət boşdur' })
  }

  return (
    <div>
      <ViewHeader
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        sub={cfg.sub}
        right={
          <button
            type="button"
            onClick={handleOpenCart}
            aria-label={`Səbət (${cartCount} məhsul)`}
            className="relative inline-flex h-9 items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--raised)] px-3.5 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Səbət
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 h-5 min-w-5 rounded-full bg-[var(--accent)] px-1 text-center text-[11.5px] font-bold leading-5 text-[var(--accent-ink)]">
                {cartCount}
              </span>
            )}
          </button>
        }
      />

      {/* Alətlər sətri: sıralama + kateqoriyalar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative inline-flex items-center">
          <ArrowUpDown className="pointer-events-none absolute left-3 size-3.5 text-[var(--muted)]" aria-hidden="true" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sıralama"
            className="h-9 cursor-pointer appearance-none rounded-full border border-[var(--line-strong)] bg-[var(--raised)] py-2 pl-9 pr-8 text-[14px] font-semibold text-[var(--ink)] outline-none transition-colors hover:border-[var(--accent)] focus-visible:border-[var(--accent)]"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 size-3.5 text-[var(--muted)]" aria-hidden="true" />
        </div>

        <div className="no-scrollbar -mx-1 flex max-w-full gap-2 overflow-x-auto px-1 py-0.5">
          {cfg.cats.map((c) => (
            <button
              key={c}
              type="button"
              className="filter"
              data-active={cat === c}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-4 text-[13.5px] text-[var(--muted)]">{filtered.length} məhsul tapıldı</p>

      {/* Məhsul gridi */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((p) => (
          <article key={p.name} className="pl-card overflow-hidden">
            <div className="relative aspect-[4/3]">
              <img
                src={p.image}
                alt={p.name}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
              {p.badge && (
                <span
                  className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold uppercase tracking-wide ${badgeClass(p.badge)}`}
                >
                  {p.badge}
                </span>
              )}
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[var(--surface)]/85 px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] backdrop-blur">
                {p.cat}
              </span>
            </div>

            <div className="p-4">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[var(--accent-text)]">{p.brand}</p>
              <h3 className="mt-1 text-[15px] font-semibold leading-snug text-[var(--ink)]">{p.name}</h3>

              <div className="mt-2 flex items-center gap-1.5">
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]" />
                  ))}
                </span>
                <span className="text-[12.5px] text-[var(--muted)]">({p.ratings})</span>
              </div>

              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-[18px] font-bold text-[var(--accent-text)]">{p.price} ₼</span>
                {p.oldPrice && (
                  <span className="text-[13.5px] text-[var(--muted)] line-through">{p.oldPrice} ₼</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleAddToCart(p)}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[14px] border border-[var(--line)] bg-[var(--tint)] py-2.5 text-[14px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/10"
              >
                <ShoppingCart className="size-4" aria-hidden="true" />
                Səbətə at
              </button>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-[14px] text-[var(--muted)]">
          Bu kateqoriyada məhsul tapılmadı.
        </p>
      )}
    </div>
  )
}
