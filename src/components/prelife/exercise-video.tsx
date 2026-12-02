'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Maximize, Play, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'

/** '/videos/bench.mp4' → '/videos/posters/bench.jpg' */
function posterOf(src: string): string {
  return src.replace(/\/videos\/(.+)\.mp4$/, '/videos/posters/$1.jpg')
}

/**
 * Məşq videosu — sürətli yüklənmə üçün optimallaşdırılıb:
 * - video faylı YALNIZ karta yaxınlaşanda yüklənir (poster vizual olaraq əvəz edir)
 * - görünüş sahəsində olanda oynayır, çıxanda dayanır
 * - klik ilə oynat/dayandır, səs aç/bağla, tam ekran
 */
export function ExerciseVideo({ src, name, label }: { src: string; name: string; label?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(
    // IntersectionObserver yoxdursa (köhnə brauzer) birbaşa yüklə
    () => typeof IntersectionObserver === 'undefined'
  ) // src qoşulub (yaxınlıq zonasında)
  const [inView, setInView] = useState(false) // real görünür
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(true) // görünəndə avtomatik oynat
  const [muted, setMuted] = useState(true)

  // Kart viewport-a yaxındır? (400px qabaqcadan src qoşulur — sürətli keçid üçün)
  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setActive(true)
        io.disconnect()
      }
    }, { rootMargin: '400px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Real görünüş — oynat/dayandır
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.25 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Keşlənmiş videolarda "loadeddata" handler qoşulmazdan əvvəl baş verə bilər
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const onReady = () => setReady(true)
    v.addEventListener('loadeddata', onReady)
    v.addEventListener('canplay', onReady)
    v.addEventListener('playing', onReady)
    v.addEventListener('timeupdate', onReady)
    return () => {
      v.removeEventListener('loadeddata', onReady)
      v.removeEventListener('canplay', onReady)
      v.removeEventListener('playing', onReady)
      v.removeEventListener('timeupdate', onReady)
    }
  }, [active])

  // Görünəndə avtomatik oynat, çıxanda dayandır
  useEffect(() => {
    const v = videoRef.current
    if (!v || !active) return
    if (inView && playing) {
      v.play().catch(() => setPlaying(false))
    } else {
      v.pause()
    }
  }, [inView, playing, active])

  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      setPlaying(true)
      v.play().catch(() => setPlaying(false))
    } else {
      setPlaying(false)
      v.pause()
    }
  }, [])

  const toggleMute = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    const next = !v.muted
    v.muted = next
    setMuted(next)
  }, [])

  const toggleFullscreen = useCallback(() => {
    const el = wrapRef.current
    if (!el) return
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    } else {
      el.requestFullscreen().catch(() => {})
    }
  }, [])

  return (
    <div ref={wrapRef} className="group/vid relative aspect-video w-full overflow-hidden bg-[var(--tint)]">
      {/* Poster (video hələ yüklənməyib) — vizual yerini doldurur */}
      {(!ready || !active) && (
        <img
          src={posterOf(src)}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {active && (
        <video
          ref={videoRef}
          src={src}
          poster={posterOf(src)}
          muted={muted}
          loop
          playsInline
          preload="none"
          onClick={togglePlay}
          tabIndex={0}
          role="button"
          aria-label={`${name} — texnika videosu (oynatmaq üçün kliklə)`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              togglePlay()
            }
          }}
          className={cn(
            'absolute inset-0 h-full w-full cursor-pointer object-cover transition-opacity duration-300',
            ready ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}

      {/* Qrup etiketi */}
      {label && (
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 rounded-full bg-[var(--surface)]/85 px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] backdrop-blur">
          {label}
        </span>
      )}

      {/* İdarə düymələri (yuxarı sağ) */}
      <div
        className={cn(
          'absolute right-2 top-2 z-10 flex gap-1.5 transition-opacity duration-200',
          playing ? 'opacity-0 group-hover/vid:opacity-100' : 'opacity-100'
        )}
      >
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Səsi aç' : 'Səsi bağla'}
          title={muted ? 'Səsi aç' : 'Səsi bağla'}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface)]/85 text-[var(--ink)] shadow-sm backdrop-blur transition-colors hover:bg-[var(--surface)]"
        >
          {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label="Tam ekran"
          title="Tam ekran"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface)]/85 text-[var(--ink)] shadow-sm backdrop-blur transition-colors hover:bg-[var(--surface)]"
        >
          <Maximize className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Dayandırılmış vəziyyətdə mərkəzi play düyməsi */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`${name} videosunu oynat`}
          className="absolute inset-0 z-10 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface)]/90 text-[var(--ink)] shadow-[var(--shadow-2)] backdrop-blur transition-transform hover:scale-105"
        >
          <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
        </button>
      )}

    </div>
  )
}
