'use client'

// Giriş qapısı — sayt bölümləri yalnız DOĞRULAMADAN SONRA görünür.
//   1. Qeydiyyat (ad, e-poçt, parol) və ya Giriş (e-poçt + parol)
//   2. E-poçtuna gələn 6 rəqəmli OTP kodunu yazır
//   3. Token alınır → sayt açılır
import { useEffect, useRef, useState } from 'react'
import { AtSign, BadgeCheck, KeyRound, Loader2, Lock, Mail, Phone, UserRound } from 'lucide-react'
import { Logo } from '@/components/prelife/logo'
import { usePreLife, type AuthUser } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

type Mode = 'login' | 'register' | 'otp'

export default function AuthGate() {
  const setAuth = usePreLife((s) => s.setAuth)
  const setView = usePreLife((s) => s.setView)
  const { toast } = useToast()

  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [devCode, setDevCode] = useState('') // SMTP yoxdursa göstərilən demo kod
  const [resendIn, setResendIn] = useState(0)
  const codeRef = useRef<HTMLInputElement>(null)

  // OTP mərhələsində kod sahəsinə fokus + geri sayım
  useEffect(() => {
    if (mode === 'otp') codeRef.current?.focus()
  }, [mode])
  useEffect(() => {
    if (resendIn <= 0) return
    const t = setInterval(() => setResendIn((r) => r - 1), 1000)
    return () => clearInterval(t)
  }, [resendIn])

  /** Mərhələ 1: parol düzgündürsə OTP göndərilir */
  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const url = mode === 'register' ? '/api/auth/register' : '/api/auth/login'
      const payload = mode === 'register' ? { name, email, password, phone: phone || undefined } : { email, password }
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Alınmadı')
      setDevCode(j.devCode ?? '')
      setMode('otp')
      setResendIn(60)
      toast({
        title: 'Kod göndərildi',
        description: `${email} ünvanına 6 rəqəmli doğrulama kodu göndərildi.`,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Server xətası')
    } finally {
      setBusy(false)
    }
  }

  /** Yenidən göndər */
  const resend = async () => {
    setBusy(true)
    setError('')
    try {
      const r = await fetch('/api/auth/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Alınmadı')
      setDevCode(j.devCode ?? '')
      setResendIn(60)
      toast({ title: 'Yeni kod göndərildi', description: email })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Alınmadı')
    } finally {
      setBusy(false)
    }
  }

  /** Mərhələ 2: OTP kodunu yoxla → token al */
  const submitOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(code)) {
      setError('6 rəqəmli kodu yazın')
      return
    }
    setBusy(true)
    setError('')
    try {
      const r = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Kod yanlışdır')
      // Giriş tamam — sayt açılır
      const me: AuthUser = { ...j.me, unread: 0 }
      setAuth(me, j.token)
      // Psixoloq doğrulama vəziyyətini /api/auth/me ilə dəqiqləşdir
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${j.token}` }, cache: 'no-store' })
        .then((r2) => (r2.ok ? r2.json() : null))
        .then((d) => {
          if (d?.me) setAuth({ ...d.me, psyVerified: d.psy?.verified, dietVerified: d.diet?.verified, unread: d.unread ?? 0 }, j.token)
        })
        .catch(() => {})
      setView('plan')
      toast({ title: `Xoş gəlmisiniz, ${me.name.split(' ')[0]}!`, description: 'Uğurla giriş etdiniz.' })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Server xətası')
    } finally {
      setBusy(false)
    }
  }

  const inputCls =
    'w-full rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-[15px] outline-none transition-colors focus:border-[var(--accent)] placeholder:text-[var(--muted)]'
  const iconCls = 'size-4 shrink-0 text-[var(--muted)]'

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-[440px]">
        {/* Loqo + başlıq (loqo özü “PreLife” yazır — təkrar yox) */}
        <div className="flex flex-col items-center text-center">
          <Logo size="lg" />
          <p className="mt-2 text-[12.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
            İdman · Qidalanma · Psixologiya · Kitablar
          </p>
          <p className="mt-2 max-w-[300px] text-[13.5px] leading-relaxed text-[var(--muted)]">
            Davam etmək üçün hesabınıza giriş edin — e-poçtunuza gələn təsdiq kodu ilə.
          </p>
        </div>

        {/* Kart */}
        <div className="pl-card mt-6 p-6 sm:p-7">
          {mode !== 'otp' ? (
            <form onSubmit={submitPassword} className="space-y-3.5">
              {/* Rejim başlığı */}
              <div className="mb-1 flex rounded-[14px] bg-[var(--tint)] p-1">
                {(['login', 'register'] as Mode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setMode(m); setError('') }}
                    className={cn(
                      'flex-1 rounded-[11px] py-2 text-[13.5px] font-semibold transition-colors',
                      mode === m ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm' : 'text-[var(--muted)]'
                    )}
                  >
                    {m === 'login' ? 'Giriş' : 'Qeydiyyat'}
                  </button>
                ))}
              </div>

              {mode === 'register' && (
                <label className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-4 transition-colors focus-within:border-[var(--accent)]">
                  <UserRound className={iconCls} aria-hidden="true" />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ad və soyadınız"
                    className="w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-[var(--muted)]"
                  />
                </label>
              )}

              <label className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-4 transition-colors focus-within:border-[var(--accent)]">
                <AtSign className={iconCls} aria-hidden="true" />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-poçt ünvanı"
                  className="w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-[var(--muted)]"
                />
              </label>

              {mode === 'register' && (
                <label className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-4 transition-colors focus-within:border-[var(--accent)]">
                  <Phone className={iconCls} aria-hidden="true" />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Telefon (istəyə görə)"
                    className="w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-[var(--muted)]"
                  />
                </label>
              )}

              <label className="flex items-center gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-4 transition-colors focus-within:border-[var(--accent)]">
                <Lock className={iconCls} aria-hidden="true" />
                <input
                  required
                  type="password"
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Parol (ən azı 6 simvol)"
                  className="w-full bg-transparent py-3 text-[15px] outline-none placeholder:text-[var(--muted)]"
                />
              </label>

              {error && <p className="text-[13px] font-semibold text-[var(--alert)]">{error}</p>}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--deep)] py-3 text-[15px] font-bold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {mode === 'register' ? 'Qeydiyyatdan keç' : 'Davam et'}
              </button>

              <p className="text-center text-[12px] leading-relaxed text-[var(--muted)]">
                Parol düzgündürsə növbəti addımda e-poçtunuza 6 rəqəmli təsdiq kodu göndəriləcək.
              </p>
            </form>
          ) : (
            <form onSubmit={submitOtp} className="space-y-3.5">
              <div className="flex flex-col items-center text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-[var(--accent)]/12 text-[var(--accent-text)]">
                  <Mail className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-3 text-[17px] font-bold text-[var(--ink)]">E-poçtunu yoxla</h2>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
                  <span className="font-semibold text-[var(--ink)]">{email}</span> ünvanına 6 rəqəmli kod göndərdik.
                </p>
              </div>

              {/* Demo kod (SMTP olmadığında) */}
              {devCode && (
                <p className="rounded-[12px] border border-[var(--accent)]/40 bg-[var(--accent)]/8 p-3 text-center text-[13px] leading-relaxed text-[var(--accent-text)]">
                  <BadgeCheck className="mr-1 inline size-4" aria-hidden="true" />
                  Demo rejimi: kodunuz <span className="font-mono text-[15px] font-extrabold tracking-widest">{devCode}</span>
                  <span className="mt-0.5 block text-[11.5px] opacity-80">(SMTP qoşulanda kod yalnız e-poçtla gedir)</span>
                </p>
              )}

              <input
                ref={codeRef}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="______"
                aria-label="6 rəqəmli təsdiq kodu"
                className="w-full rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-4 py-3.5 text-center font-mono text-[24px] font-bold tracking-[0.5em] outline-none transition-colors focus:border-[var(--accent)]"
              />

              {error && <p className="text-center text-[13px] font-semibold text-[var(--alert)]">{error}</p>}

              <button
                type="submit"
                disabled={busy || code.length !== 6}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--deep)] py-3 text-[15px] font-bold text-[var(--deep-ink)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <KeyRound className="size-4" aria-hidden="true" />}
                Təsdiqlə və daxil ol
              </button>

              <div className="flex items-center justify-between text-[12.5px]">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setCode(''); setError('') }}
                  className="font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                >
                  ← Geri
                </button>
                <button
                  type="button"
                  onClick={resend}
                  disabled={busy || resendIn > 0}
                  className="font-semibold text-[var(--accent-text)] transition-colors hover:opacity-80 disabled:opacity-50"
                >
                  {resendIn > 0 ? `Yenidən göndər (${resendIn}s)` : 'Kodu yenidən göndər'}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="mt-4 text-center text-[11.5px] leading-relaxed text-[var(--muted)]">
          Psixoloq, dietoloq və digər yetkili rolları yalnız baş admin verir. Adi qeydiyyat bütün istifadəçilər üçündür.
        </p>
      </div>
    </div>
  )
}
