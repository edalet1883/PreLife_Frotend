'use client'

import { useMemo, useState } from 'react'
import {
  BadgeCheck, Banknote, Briefcase, CalendarClock, Check, Clock, Copy, Lightbulb,
  Megaphone, Plus, Target, Trash2, TrendingUp, Users,
} from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import {
  BIZNES_CANVAS, FIKIR_HEKAYESI, REKLAM_KAMPANIYALARI, REKLAM_POSTLARI,
  REKLAM_SLOGANLARI, SATIS_KANALLARI, SATIS_SEED,
} from '@/lib/data'
import { usePreLife, dateKey, uid, type SrsSaleEntry } from '@/lib/store'
import { cn } from '@/lib/utils'

/** Kanvas blok ikonları */
const CANVAS_ICONS: Record<string, React.ReactNode> = {
  'deyer-teklifi': <Target className="size-4" aria-hidden="true" />,
  musteri: <Users className="size-4" aria-hidden="true" />,
  gelir: <Banknote className="size-4" aria-hidden="true" />,
  kanallar: <Megaphone className="size-4" aria-hidden="true" />,
  munasibet: <BadgeCheck className="size-4" aria-hidden="true" />,
  resurslar: <Briefcase className="size-4" aria-hidden="true" />,
  fealiyyet: <TrendingUp className="size-4" aria-hidden="true" />,
  terefdasslar: <Users className="size-4" aria-hidden="true" />,
  xerc: <Banknote className="size-4" aria-hidden="true" />,
}

/** Yeni satış formu */
function SaleForm({ onAdd }: { onAdd: (s: SrsSaleEntry) => void }) {
  const { toast } = useToast()
  const [date, setDate] = useState(dateKey())
  const [product, setProduct] = useState('')
  const [customer, setCustomer] = useState('')
  const [amount, setAmount] = useState('')
  const [channel, setChannel] = useState<string>(SATIS_KANALLARI[0])
  const [note, setNote] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const a = Number(amount.replace(',', '.'))
    if (!product.trim() || !customer.trim() || !Number.isFinite(a) || a <= 0) {
      toast({ title: 'Sahələri yoxla', description: 'Məhsul, müştəri və müsbət məbləğ mütləqdir.' })
      return
    }
    onAdd({
      id: uid(),
      date,
      product: product.trim(),
      customer: customer.trim(),
      amount: Math.round(a * 100) / 100,
      channel,
      status: 'ödənilib',
      note: note.trim() || undefined,
    })
    setProduct('')
    setCustomer('')
    setAmount('')
    setNote('')
    toast({ title: 'Satış jurnala yazıldı' })
  }

  return (
    <form className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" onSubmit={handleSubmit}>
      <div className="sm:col-span-2">
        <Label htmlFor="satis-date" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Tarix
        </Label>
        <Input
          id="satis-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <Label htmlFor="satis-product" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Nə satıldı
        </Label>
        <Input
          id="satis-product"
          placeholder="Pro abunəlik (3 ay)"
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <Label htmlFor="satis-customer" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Müştəri
        </Label>
        <Input
          id="satis-customer"
          placeholder="Elnur K."
          value={customer}
          onChange={(e) => setCustomer(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <Label htmlFor="satis-amount" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Məbləğ (₼)
        </Label>
        <Input
          id="satis-amount"
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          placeholder="54.90"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div>
        <Label htmlFor="satis-channel" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Kanal
        </Label>
        <select
          id="satis-channel"
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          className="mt-1.5 h-9 w-full rounded-[var(--r-sm)] border border-[var(--line)] bg-[var(--bg)] px-3 text-[14px] outline-none transition-colors focus:border-[var(--accent)]"
        >
          {SATIS_KANALLARI.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="satis-note" className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">
          Qeyd (istəyə görə)
        </Label>
        <Input
          id="satis-note"
          placeholder="Kampaniya, endirim kodu..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-1.5"
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" className="w-full rounded-[var(--r-md)] font-semibold sm:w-auto sm:px-6">
          <Plus className="size-4" aria-hidden="true" />
          Jurnala yaz
        </Button>
      </div>
    </form>
  )
}

export default function SrsJurnaliView() {
  const { toast } = useToast()
  const srsSales = usePreLife((s) => s.srsSales)
  const addSrsSale = usePreLife((s) => s.addSrsSale)
  const deleteSrsSale = usePreLife((s) => s.deleteSrsSale)
  const [copied, setCopied] = useState<string | null>(null)

  /** Demo qeydlər + istifadəçinin əlavə etdikləri */
  const allSales = useMemo(() => [...srsSales, ...SATIS_SEED].sort((x, y) => y.date.localeCompare(x.date)), [srsSales])

  const totalPaid = allSales.filter((s) => s.status === 'ödənilib').reduce((a, s) => a + s.amount, 0)
  const totalPending = allSales.filter((s) => s.status === 'gözləyir').reduce((a, s) => a + s.amount, 0)
  const avgCheck = allSales.length > 0 ? totalPaid / allSales.filter((s) => s.status === 'ödənilib').length : 0
  const thisMonth = dateKey().slice(0, 7)
  const monthTotal = allSales
    .filter((s) => s.date.startsWith(thisMonth) && s.status === 'ödənilib')
    .reduce((a, s) => a + s.amount, 0)

  /** Kanal üzrə gəlir */
  const byChannel = useMemo(() => {
    const m = new Map<string, number>()
    for (const s of allSales) {
      if (s.status !== 'ödənilib') continue
      m.set(s.channel, (m.get(s.channel) || 0) + s.amount)
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [allSales])

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      toast({ title: 'Mətn kopyalandı — reklam üçün hazır' })
      window.setTimeout(() => setCopied(null), 2000)
    } catch {
      toast({ title: 'Kopyalama alınmadı', description: 'Mətni əl ilə seçib kopyala.' })
    }
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife · SRS Jurnalı"
        title="Biznes Modeli"
        sub="Satışlar nələr olub, fikir hardan çıxıb, reklam üçün hazır materiallar — hamısı bir jurnalda"
      />

      {/* ==== Gəlir xülasəsi ==== */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="pl-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Ümumi gəlir</p>
          <p className="mt-1 text-2xl font-bold text-[var(--accent-text)]">{totalPaid.toFixed(2)} ₼</p>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{allSales.filter((s) => s.status === 'ödənilib').length} ödənilmiş satış</p>
        </div>
        <div className="pl-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Bu ay</p>
          <p className="mt-1 text-2xl font-bold text-[var(--accent-text)]">{monthTotal.toFixed(2)} ₼</p>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{dateKey().slice(0, 4)} · ay {dateKey().slice(5, 7)}</p>
        </div>
        <div className="pl-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Gözləyən</p>
          <p className="mt-1 text-2xl font-bold text-[var(--alert)]">{totalPending.toFixed(2)} ₼</p>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{allSales.filter((s) => s.status === 'gözləyir').length} gözləyən hesab</p>
        </div>
        <div className="pl-card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Orta çek</p>
          <p className="mt-1 text-2xl font-bold text-[var(--accent-text)]">{avgCheck > 0 ? `${avgCheck.toFixed(2)} ₼` : '—'}</p>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">satış başına</p>
        </div>
      </div>

      {/* ==== Satış jurnalı ==== */}
      <SectionHead eyebrow="Satış jurnalı" title="Nə satıldı, kim aldı, hardan gəldi" />

      <div className="pl-card p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[16px] font-semibold">Yeni satış qeydi</h2>
          <p className="text-[13px] text-[var(--muted)]">Bütün satışlar tarixçə ilə bir yerdə</p>
        </div>
        <SaleForm onAdd={addSrsSale} />
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        {allSales.map((s) => (
          <article
            key={s.id}
            className={cn(
              'flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-[14px] border px-4 py-3 transition-colors',
              s.status === 'ödənilib'
                ? 'border-[var(--line)] bg-[var(--raised)]'
                : 'border-[var(--alert)]/35 bg-[var(--alert)]/6',
            )}
          >
            <span className="flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-[var(--muted)]">
              {s.status === 'ödənilib' ? (
                <Check className="size-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              ) : (
                <Clock className="size-3.5 text-[var(--alert)]" aria-hidden="true" />
              )}
              {s.date}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold text-[var(--ink)]">{s.product}</span>
              <span className="block truncate text-[12.5px] text-[var(--muted)]">
                {s.customer} · {s.channel}
                {s.note ? ` · ${s.note}` : ''}
              </span>
            </span>
            <span className="shrink-0 text-[16px] font-bold text-[var(--accent-text)]">{s.amount.toFixed(2)} ₼</span>
            {/* Yalnız istifadəçinin öz qeydləri silinə bilər (demo qeydlər yox) */}
            {srsSales.some((x) => x.id === s.id) ? (
              <button
                type="button"
                onClick={() => {
                  deleteSrsSale(s.id)
                  toast({ title: 'Satış qeydi silindi' })
                }}
                aria-label={`Qeydi sil: ${s.product}`}
                className="shrink-0 rounded-full p-1.5 text-[var(--muted)] transition-colors hover:bg-[var(--alert)]/10 hover:text-[var(--alert)]"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </article>
        ))}
      </div>

      {/* Kanal üzrə gəlir */}
      <div className="mt-4 rounded-[16px] border border-[var(--line)] bg-[var(--raised)] p-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">Kanal üzrə ödənilmiş gəlir</p>
        <div className="mt-2.5 flex flex-col gap-2">
          {byChannel.map(([ch, sum]) => (
            <div key={ch} className="flex items-center gap-3">
              <span className="w-28 shrink-0 truncate text-[13px] font-semibold text-[var(--ink)]">{ch}</span>
              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--tint)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)]"
                  style={{ width: `${Math.max(4, (sum / (byChannel[0]?.[1] || 1)) * 100)}%` }}
                />
              </div>
              <span className="w-20 shrink-0 text-right text-[13px] font-bold text-[var(--accent-text)]">{sum.toFixed(2)} ₼</span>
            </div>
          ))}
        </div>
      </div>

      <TipNote>Jurnala yazdıqların brauzerində yadda saxlanılır — demo qeydlər nümunə kimi durur.</TipNote>

      {/* ==== Fikir hardan çıxıb ==== */}
      <SectionHead eyebrow="Fikir hardan çıxıb" title={FIKIR_HEKAYESI.basliq} />

      <div className="pl-card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-text)]"
            aria-hidden="true"
          >
            <Lightbulb className="size-5" />
          </span>
          <div className="min-w-0 space-y-3">
            {FIKIR_HEKAYESI.hekaye.map((p, i) => (
              <p key={i} className="text-[14.5px] leading-relaxed text-[var(--ink)]">
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {FIKIR_HEKAYESI.menbeler.map((m) => (
          <article key={m.title} className="pl-card p-5">
            <p className="flex items-center gap-2 text-[15px] font-semibold text-[var(--ink)]">
              <span className="text-[var(--accent-text)]" aria-hidden="true">
                #
              </span>
              {m.title}
            </p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">{m.text}</p>
          </article>
        ))}
      </div>

      {/* ==== Biznes modeli kanvası ==== */}
      <SectionHead eyebrow="Biznes modeli" title="9 bloqda PreLife" />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {BIZNES_CANVAS.map((b) => (
          <article key={b.id} className="pl-card p-5">
            <p className="flex items-center gap-2.5 text-[15px] font-semibold text-[var(--ink)]">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-text)]"
                aria-hidden="true"
              >
                {CANVAS_ICONS[b.id] ?? <Briefcase className="size-4" aria-hidden="true" />}
              </span>
              {b.title}
            </p>
            <ul className="mt-3 space-y-2">
              {b.items.map((it, i) => (
                <li key={i} className="flex items-start gap-2 text-[13.5px] leading-relaxed text-[var(--muted)]">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                  {it}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      {/* ==== Reklam üçün ==== */}
      <SectionHead eyebrow="Reklam üçün" title="Hazır materiallar — kopyala və yay" />

      {/* Sloganlar */}
      <div className="flex flex-wrap gap-2.5">
        {REKLAM_SLOGANLARI.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => copyText(`slogan-${s}`, s)}
            className="group flex items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13.5px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            aria-label={`Sloganı kopyala: ${s}`}
          >
            {s}
            <Copy className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
          </button>
        ))}
      </div>

      {/* Post mətnləri */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {REKLAM_POSTLARI.map((p) => (
          <article key={p.id} className="pl-card flex flex-col p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="tag border-[var(--accent)] text-[var(--accent-text)]">{p.kanal}</span>
              <button
                type="button"
                onClick={() => copyText(p.id, `${p.basliq}\n\n${p.metn}`)}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3 py-1.5 text-[12.5px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                aria-label="Post mətnini kopyala"
              >
                {copied === p.id ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                {copied === p.id ? 'Kopyalandı' : 'Kopyala'}
              </button>
            </div>
            <p className="mt-3 text-[15.5px] font-semibold text-[var(--ink)]">{p.basliq}</p>
            <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[var(--muted)]">{p.metn}</p>
            <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--muted)]">
              <Users className="size-3.5" aria-hidden="true" />
              Hədəf auditoriya: {p.hedef}
            </p>
          </article>
        ))}
      </div>

      {/* Kampaniyalar */}
      <div className="mt-4 overflow-x-auto rounded-[16px] border border-[var(--line)] bg-[var(--raised)]">
        <table className="w-full min-w-[640px] text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-[var(--line)] text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
              <th scope="col" className="px-4 py-3">Kampaniya</th>
              <th scope="col" className="px-4 py-3">Kanal</th>
              <th scope="col" className="px-4 py-3">Büdcə</th>
              <th scope="col" className="px-4 py-3">Hədəf</th>
              <th scope="col" className="px-4 py-3">Vəziyyət</th>
            </tr>
          </thead>
          <tbody>
            {REKLAM_KAMPANIYALARI.map((k) => (
              <tr key={k.ad} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-semibold text-[var(--ink)]">{k.ad}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{k.kanal}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{k.byudce}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{k.hedef}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'tag',
                      k.vaziyyet.startsWith('Yekun') && 'border-[var(--accent)] text-[var(--accent-text)]',
                      k.vaziyyet === 'Aktivdir' && 'border-[var(--deep)] text-[var(--ink)]',
                    )}
                  >
                    {k.vaziyyet}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TipNote>
        <CalendarClock className="mr-1 inline size-3.5 align-[-2px]" aria-hidden="true" />
        Reklam mətnlərini kopyalayaraq Instagram, TikTok və Telegram-da birbaşa istifadə et — hər post
        öz hədəf auditoriyası ilə eşlənib.
      </TipNote>
    </div>
  )
}
