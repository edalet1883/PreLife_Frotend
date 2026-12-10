'use client'

import { useState } from 'react'
import { usePreLife } from '@/lib/store'
import { cn } from '@/lib/utils'
import { groupOfView } from './sidebar'
import { GROUP_IMAGE } from './group-images'

/** Bəzi alt-görünüşlərin özəl şəkli — bölmə şəklindən fərqli.
 *  Meditasiya üçün “tarazlıq” metaforası (ipi keçən insan). */
const VIEW_IMAGE_OVERRIDE: Record<string, { dark: string; light: string }> = {
  meditasiya: {
    dark: '/images/ambience/meditasiya.jpg',
    light: '/images/ambience/light/meditasiya.jpg',
  },
}

/**
 * Crossfade şəkil — eyni anda maksimum 2 şəkil DOM-da olur.
 * Bölmə DƏYİŞƏNDƏ və TEMA DƏYİŞƏNDƏ köhnə şəkil yavaşda itir,
 * yenisi onun üstündə görünür.
 * (State render zamanı yönləndirilir — effect lazım deyil.)
 */
function CrossfadeImg({ src }: { src: string }) {
  const [cur, setCur] = useState(src)
  const [prev, setPrev] = useState(src)
  if (src !== cur) {
    setPrev(cur)
    setCur(src)
  }
  return (
    <>
      {/* Altda qalan köhnə şəkil */}
      <img
        src={prev}
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover"
      />
      {/* Üstdə görünən yeni şəkil — crossfade + yavaş ken-burns */}
      <img
        key={cur}
        src={cur}
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable={false}
        className="pl-amb-img absolute inset-0 h-full w-full select-none object-cover"
      />
    </>
  )
}

/** Sağ kənar paneli — şəkil + tərpənən işıqlar + proqressiv blur + fon qarışması */
function Panel({ img, dark }: { img: string; dark: boolean }) {
  // Mərkəzə doğru istiqamət (blur və qarışma bu tərəfə artır) — panel artıq yalnız sağda
  const dir = 'to left'
  // Çöl kənarına doğru (yumşaldma üçün əks istiqamət)
  const out = 'to right'

  // Duman ləkləri — tünddə isti kəhrəba, açıqda yumşaq qızıl günəş istisi
  const hazeA = dark
    ? 'radial-gradient(ellipse 42% 36% at 32% 38%, rgba(238, 106, 65, 0.16), transparent 70%)'
    : 'radial-gradient(ellipse 42% 36% at 32% 38%, rgba(255, 185, 120, 0.11), transparent 70%)'
  const hazeB = dark
    ? 'radial-gradient(ellipse 38% 30% at 66% 64%, rgba(255, 178, 120, 0.13), transparent 72%)'
    : 'radial-gradient(ellipse 38% 30% at 66% 64%, rgba(255, 205, 150, 0.09), transparent 72%)'

  // Tərpənən işıq mənbələri — tünddə lampa parıltısı (screen),
  // açıqda günəş ləkələri (soft-light) kimi əlavə olunur
  const blend = dark ? 'screen' : 'soft-light'
  const lightA = dark
    ? 'radial-gradient(ellipse 30% 26% at 30% 24%, rgba(255, 176, 90, 0.42), transparent 70%)'
    : 'radial-gradient(ellipse 34% 30% at 28% 20%, rgba(255, 196, 120, 0.55), transparent 72%)'
  const lightB = dark
    ? 'radial-gradient(ellipse 24% 22% at 68% 72%, rgba(255, 140, 70, 0.36), transparent 70%)'
    : 'radial-gradient(ellipse 28% 26% at 66% 76%, rgba(255, 170, 100, 0.45), transparent 72%)'
  // Sağ panel üçün faza
  const delayA = '0s'
  const delayB = '-4.5s'

  return (
    <div
      className="absolute inset-y-0 right-0 overflow-hidden"
      style={{ width: 'calc(100vw - min(2400px, calc(100vw - 300px)))' }}
    >
      <div className="relative h-full w-full">
        {/* Şəkil (crossfade + ken-burns) — açıq rejimdə bir az yumşaldılır
            ki, açıq fonla rəng harmoniyası qursun */}
        <div
          className="absolute inset-0 overflow-hidden opacity-90"
          style={dark ? undefined : { filter: 'saturate(0.85) brightness(1.05) contrast(0.97)' }}
        >
          <CrossfadeImg src={img} />
        </div>

        {/* Tərpənən işıq mənbələri — parıltı nəfəs alır, yerini dəyişir */}
        <div
          className="pl-light-a absolute"
          style={{
            inset: '-25%',
            background: lightA,
            filter: 'blur(16px)',
            mixBlendMode: blend,
            animationDelay: delayA,
          }}
        />
        <div
          className="pl-light-b absolute"
          style={{
            inset: '-30%',
            background: lightB,
            filter: 'blur(20px)',
            mixBlendMode: blend,
            animationDelay: delayB,
          }}
        />

        {/* Sürünən isti duman — şəkilin üstünde canlı atmosfer */}
        <div
          className="pl-haze-a absolute"
          style={{ inset: '-30%', background: hazeA, filter: 'blur(18px)' }}
        />
        <div
          className="pl-haze-b absolute"
          style={{ inset: '-35%', background: hazeB, filter: 'blur(22px)' }}
        />
        {/* Dumanın fonla qarışması üçün yumşaldıcı */}
        <div
          className="absolute"
          style={{
            inset: '-30%',
            background:
              'radial-gradient(ellipse 45% 40% at 50% 50%, rgba(255, 205, 160, 0.05), transparent 75%)',
            filter: 'blur(26px)',
          }}
        />

        {/* Proqressiv blur — mərkəzdəki məlumatlara yaxınlaşdıqca artır */}
        <div
          className="absolute inset-0"
          style={{
            backdropFilter: 'blur(3px)',
            WebkitBackdropFilter: 'blur(3px)',
            maskImage: `linear-gradient(${dir}, transparent, black)`,
            WebkitMaskImage: `linear-gradient(${dir}, transparent, black)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            maskImage: `linear-gradient(${dir}, transparent 45%, black)`,
            WebkitMaskImage: `linear-gradient(${dir}, transparent 45%, black)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            maskImage: `linear-gradient(${dir}, transparent 72%, black)`,
            WebkitMaskImage: `linear-gradient(${dir}, transparent 72%, black)`,
          }}
        />

        {/* Fon rənginə qarışma — mərkəzə doğru tam yox olur */}
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(${dir}, transparent 20%, var(--bg) 97%)` }}
        />
        {/* Çöl kənarında nazik yumşaldma */}
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(${out}, transparent 94%, var(--bg))` }}
        />
        {/* Üst/alt yumşaldma */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            background:
              'linear-gradient(to bottom, var(--bg), transparent 9%, transparent 91%, var(--bg))',
          }}
        />
      </div>
    </div>
  )
}

/**
 * Kənar ambiyent — menyu yığılıykən məzmun SOLA sürüşür (ölçüsü dəyişmir),
 * sağda qalan zolaqda (minimum 300px — boş sidebar yerində) bölməyə məxsus
 * dekorativ şəkil görünür. Sol tərəf boş qalır.
 * Tünd rejimdə gecə (kəhrəba işıqlar), açıq rejimdə gündüz
 * (günəşli, aydın) variantları göstərilir. Şəkil mərkəzə
 * yaxınlaşdıqca blur-la yumşalıb fonla qarışır, üstündə
 * tərpənən işıq-duman layları canlı atmosfer yaradır.
 * Menyu açıqda gizlənir, lg-dən kiçik ekranlarda yoxdur (yer yoxdur).
 */
export function SideAmbience() {
  const view = usePreLife((s) => s.view)
  const sidebarOpen = usePreLife((s) => s.sidebarOpen)
  const dark = usePreLife((s) => s.dark)
  const g = VIEW_IMAGE_OVERRIDE[view] ?? GROUP_IMAGE[groupOfView(view)] ?? GROUP_IMAGE.idman
  const img = dark ? g.dark : g.light

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-y-0 left-0 right-0 z-0 hidden transition-opacity duration-500 lg:block',
        sidebarOpen ? 'opacity-0' : 'opacity-100'
      )}
    >
      <Panel img={img} dark={dark} />
    </div>
  )
}
