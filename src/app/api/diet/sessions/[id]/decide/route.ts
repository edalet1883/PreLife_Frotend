// PATCH /api/diet/sessions/[id]/decide — dietoloq görüş haqqında qərar verir.
//   { decision: "accept" | "cancel" | "done" | "postpone", reason?, newDate?, newTime? } — psixoloq axını ilə eyni:
//   accept: pending→accepted (eyni saata ikinci qəbul 409); cancel: ləğv + bildiriş;
//   done: accepted→done (gəlirə düşür); postpone: status dəyişmir, tarix/saat yenilənir
//   (yeni slot boş olmalıdır; keçmiş tarix qadağan; danışana yeni vaxt bildirişi).
//   Yalnız ÖZ (kind="diet") görüşünə təsir edə bilər.
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireDietitian } from '@/lib/auth'

const FLOW: Record<string, { from: string[]; to: string }> = {
  accept: { from: ['pending'], to: 'accepted' },
  cancel: { from: ['pending', 'accepted'], to: 'cancelled' },
  done: { from: ['accepted'], to: 'done' },
  // postpone: status dəyişmir — xüsusi budaqda idarə olunur (aşağıda)
  postpone: { from: ['pending', 'accepted'], to: '' },
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

async function notify(userId: string, title: string, body: string, sessionId: string) {
  try {
    await db.notification.create({ data: { userId, title, body, sessionId } })
  } catch (e) {
    console.error('bildiriş yazıla bilmədi:', e)
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await requireDietitian(req)
  if (!me) return NextResponse.json({ error: 'Bu bölmə yalnız dietoloqlar üçündür' }, { status: 403 })

  const { id } = await params
  const body = await req.json().catch(() => null)
  const decision = String(body?.decision ?? '')
  const reason = body?.reason ? String(body.reason).slice(0, 300) : null

  const rule = FLOW[decision]
  if (!rule) return NextResponse.json({ error: 'Bilinməyən əməliyyat' }, { status: 400 })

  const s = await db.session.findUnique({ where: { id } })
  // GİZLİLİK: yalnız öz diet görüşü
  if (!s || s.psychologistId !== me.id || s.kind !== 'diet') {
    return NextResponse.json({ error: 'Görüş tapılmadı' }, { status: 404 })
  }
  if (!rule.from.includes(s.status)) {
    return NextResponse.json({ error: `Bu görüşün statusu "${s.status}" — bu əməliyyat mümkün deyil` }, { status: 409 })
  }

  // TƏXİRƏ SALMA — status eyni qalır, yalnız tarix/saat dəyişir.
  // Danışana yeni vaxt haqqında bildiriş göndərilir.
  if (decision === 'postpone') {
    const newDate = String(body?.newDate ?? '')
    const newTime = String(body?.newTime ?? '')
    if (!DATE_RE.test(newDate) || !TIME_RE.test(newTime)) {
      return NextResponse.json({ error: 'Yeni tarix (YYYY-MM-DD) və saat (HH:MM) tələb olunur' }, { status: 400 })
    }
    // Bakı vaxtı ilə bugün (UTC+4) — keçmiş günlər qadağan
    const todayKey = new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10)
    if (newDate < todayKey) {
      return NextResponse.json({ error: 'Keçmiş tarixə təxirə salmaq olmaz' }, { status: 400 })
    }
    const sameNew = await db.session.findMany({
      where: { psychologistId: me.id, date: newDate, status: { in: ['pending', 'accepted'] }, id: { not: s.id } },
    })
    if (sameNew.some((x) => x.time === newTime)) {
      return NextResponse.json({ error: 'Seçilən saatda artıq başqa görüş var — başqa vaxt seç' }, { status: 409 })
    }
    const moved = await db.session.update({ where: { id }, data: { date: newDate, time: newTime } })
    await notify(s.clientId, 'Görüş təxirə salındı', `Dietoloq ${me.name} ${s.date} ${s.time} görüşünü yeni vaxta keçirdi: ${newDate}, ${newTime}.`, s.id)
    return NextResponse.json({ session: moved })
  }

  // QƏBUL: eyni gün eyni saatda başqa PENDING/ACCEPTED görüş olmasın
  if (decision === 'accept') {
    const same = await db.session.findMany({
      where: { psychologistId: me.id, date: s.date, status: { in: ['pending', 'accepted'] }, id: { not: s.id } },
    })
    if (same.some((x) => x.time === s.time)) {
      return NextResponse.json({ error: 'Bu saatda artıq qəbul edilmiş görüş var — əvvəlkini ləğv edin və ya yeni vaxt təklif edin' }, { status: 409 })
    }
  }

  const updated = await db.session.update({
    where: { id },
    data: {
      status: rule.to,
      decidedAt: decision === 'accept' ? new Date() : s.decidedAt,
      doneAt: decision === 'done' ? new Date() : s.doneAt,
      cancelReason: decision === 'cancel' ? reason : s.cancelReason,
      cancelledBy: decision === 'cancel' ? 'psychologist' : s.cancelledBy,
    },
  })

  // Danışana bildiriş
  if (decision === 'accept') {
    await notify(s.clientId, 'Görüş təsdiqləndi ✓', `Dietoloq ${me.name} ${s.date} ${s.time} görüşünü qəbul etdi.`, s.id)
  } else if (decision === 'cancel') {
    await notify(s.clientId, 'Görüş ləğv edildi', `Dietoloq ${me.name} ${s.date} ${s.time} görüşünü ləğv etdi.${reason ? ` Səbəb: ${reason}` : ''}`, s.id)
  }

  return NextResponse.json({ session: updated })
}

export const dynamic = 'force-dynamic'
