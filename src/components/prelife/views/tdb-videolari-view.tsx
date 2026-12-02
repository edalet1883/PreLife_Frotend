'use client'

import { useState } from 'react'
import { Play, MonitorPlay } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { TDB_VIDEOS, type TdbVideo } from '@/lib/data'
import { cn } from '@/lib/utils'

const CATS = ['Hamısı', 'Sakitləşmə', 'Yuxu', 'Diqqət', 'Dincəlmə'] as const

export default function TdbVideolariView() {
  const [cat, setCat] = useState<(typeof CATS)[number]>('Hamısı')
  const [playing, setPlaying] = useState<TdbVideo | null>(null)

  const list = cat === 'Hamısı' ? TDB_VIDEOS : TDB_VIDEOS.filter((v) => v.cat === cat)

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · TDB videoları"
        title="TDB videoları"
        sub="Təbii sakitləşdirici səhnələr — diqqəti toplayır, yuxunu yumşaldır"
      />

      {/* Kateqoriyalar */}
      <div className="flex flex-wrap gap-1.5">
        {CATS.map((c) => (
          <button key={c} type="button" className="filter" data-active={cat === c} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      <SectionHead eyebrow="Səhnələr" title={`${list.length} video hazırdır`} />

      {/* Video gridi */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setPlaying(v)}
            className="pl-card group flex flex-col overflow-hidden p-0 text-left transition-shadow hover:shadow-[var(--shadow-2)]"
            aria-label={`${v.title} videosunu oynat`}
          >
            <span className="relative block aspect-video overflow-hidden bg-[var(--deep)]">
              {/* Poster yalnız dialoq açılmamış kartlarda yüklənir (lazy) */}
              <img
                src={v.poster}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-85 transition-transform duration-500 ease-[var(--ease)] group-hover:scale-[1.04]"
              />
              <span
                className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/10"
                aria-hidden="true"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface)]/90 shadow-[var(--shadow-2)]">
                  <Play className="size-5 translate-x-0.5 fill-[var(--accent-text)] text-[var(--accent-text)]" />
                </span>
              </span>
              <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[12px] font-semibold text-white">
                {v.dur}
              </span>
            </span>
            <span className="flex flex-1 flex-col p-4">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-[15px] font-semibold text-[var(--ink)]">{v.title}</span>
                <span className="tag shrink-0">{v.cat}</span>
              </span>
              <span className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted)]">{v.desc}</span>
            </span>
          </button>
        ))}
      </div>

      <TipNote>
        Bütün səhnələr təbii səslə gedir — səs düyməsini açıb saxla. Videolar 1.5 dəqiqəlik
        dövrlə təkrarlanır: ekranda qoyub gözünü bağla, mənzərə öz işini görür.
      </TipNote>

      {/* Pleyer dialoqu — video yalnız burada yüklənir */}
      <Dialog open={!!playing} onOpenChange={(o) => !o && setPlaying(null)}>
        <DialogContent className="max-w-2xl" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{playing?.title}</DialogTitle>
            <DialogDescription>{playing?.desc}</DialogDescription>
          </DialogHeader>
          {playing && (
            <video
              key={playing.id}
              src={playing.file}
              poster={playing.poster}
              controls
              autoPlay
              loop
              playsInline
              preload="metadata"
              className="aspect-video w-full rounded-[14px] bg-black"
            />
          )}
          <p className="flex items-center gap-2 text-[13px] text-[var(--muted)]">
            <MonitorPlay className="size-4 shrink-0" aria-hidden="true" />
            Təbii səslə, 1:30 dövrlə təkrarlanır — bağlayanda yüklənmə dayanır.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  )
}
