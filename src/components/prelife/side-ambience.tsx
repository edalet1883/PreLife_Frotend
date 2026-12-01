'use client'

import { useState } from 'react'
import { usePreLife } from '@/lib/store'
import { cn } from '@/lib/utils'
import { groupOfView } from './sidebar'

/** Hər bölmənin özünə məxsus ambiyent şəkli — tünd (gecə) və açıq (gündüz) versiya */
const GROUP_IMAGE: Record<string, { dark: string; light: string }> = {
  idman: { dark: '/images/ambience/idman.jpg', light: '/images/ambience/light/idman.jpg' },
  qidalanma: {
    dark: '/images/ambience/qidalanma.jpg',
    light: '/images/ambience/light/qidalanma.jpg',
  },
  psixologiya: {
    dark: '/images/ambience/psixologiya.jpg',
    light: '/images/ambience/light/psixologiya.jpg',
  },
  kitablar: { dark: '/images/ambience/kitablar.jpg', light: '/images/ambience/light/kitablar.jpg' },
  abunelik: {
    dark: '/images/ambience/abunelik.jpg',
    light: '/images/ambience/light/abunelik.jpg',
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

/** Bir kənar paneli — şəkil + tərpənən işıqlar + proqressiv blur + fon qarışması */
function Panel({ side, img, dark }: { side: 'left' | 'right'; img: string; dark: boolean }) {
  // Mərkəzə doğru istiqamət (blur və qarışma bu tərəfə artır)
  const dir = side === 'left' ? 'to right' : 'to left'
  // Çöl kənarına doğru (yumşaldma üçün əks istiqamət)
  const out = side === 'left' ? 'to left' : 'to right'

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
  // Sol/sağ panel fərqli fazada tərpəsin (eyni vaxtda oynamasınlar)
  const delayA = side === 'left' ? '0s' : '-4.5s'
  const delayB = side === 'left' ? '-7.5s' : '-2s'

  return (
    <div
      className={cn(
        'absolute inset-y-0 overflow-hidden',
        side === 'left' ? 'left-0' : 'right-0'
      )}
      style={{ width: 'calc((100vw - 1200px) / 2)' }}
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
 * Kənar ambiyent — menyu yığılıykən mərkəzdəki məlumatların
 * sağ və solunda bölməyə məxsus dekorativ şəkillər görünür.
 * Tünd rejimdə gecə (kəhrəba işıqlar), açıq rejimdə gündüz
 * (günəşli, aydın) variantları göstərilir. Şəkillər mərkəzə
 * yaxınlaşdıqca blur-la yumşalıb fonla qarışır, üstlərində
 * tərpənən işıq-duman layları canlı atmosfer yaradır.
 * Menyu açıqda gizlənir (məlumat bütün eni tutur), 1536px-dən
 * kiçik ekranlarda yoxdur (yer yoxdur).
 */
export function SideAmbience() {
  const view = usePreLife((s) => s.view)
  const sidebarOpen = usePreLife((s) => s.sidebarOpen)
  const dark = usePreLife((s) => s.dark)
  const g = GROUP_IMAGE[groupOfView(view)] ?? GROUP_IMAGE.idman
  const img = dark ? g.dark : g.light

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-y-0 left-0 right-0 z-0 hidden transition-opacity duration-500 2xl:block',
        sidebarOpen ? 'opacity-0' : 'opacity-100'
      )}
    >
      <Panel side="left" img={img} dark={dark} />
      <Panel side="right" img={img} dark={dark} />
    </div>
  )
}
