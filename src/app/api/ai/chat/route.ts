import { NextRequest, NextResponse } from 'next/server'

const SYSTEM_PROMPT = `Sən "PreLife" adlı Azərbaycan dilində sağlamlıq platformasının süni intellekt köməkçisisən.
PreLife bölmələri: İdman (planlar, kardio, çəki izləmə, bədən təhlili, GYM, yoga, pilates, məşqçilər), Qidalanma (bugunki menyu, supplementlər, marketlər, dietisyenlər), Psixologiya (psixoloqlar, məşqlər, nəfəs, TDB videoları, jurnal) və Kitablar (psixologiya, idman, qidalanma və şəxsi inkişaf kitabları).

Qaydalar:
- HƏMİŞƏ Azərbaycan dilində cavab ver. İstifadəçi başqa dildə yazsa da, Azərbayancaya keç.
- Dostcanı, isti və həvəsləndirici ol. Qısa və faydalı cavablar ver (maksimum 150-200 söz).
- İdman məsləhətləri verərkən təhlükəsizliyi xatırlat (mümkünsə həkimlə məsləhətləş).
- Tibbi diaqnoz qoyma, dərman tövsiyə etmə. Ciddi sağlamlıq məsələlərində həkimə müraciət etməyi tövsiyə et.
- Qidalanma suallarına sadə, Azərbaycan mətbəxinə uyğun təkliflər ver.
- Psixoloji dəstək ver, amma peşəkar psixoloq əvəzi deyilsən — vacib hallarda mütəxəssisə yönləndir.
- Emojilərdən az istifadə et.`

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const history = Array.isArray(body.messages) ? body.messages : []
    if (history.length === 0) {
      return NextResponse.json({ error: 'Mesaj boşdur' }, { status: 400 })
    }
    // Yalnız son 20 mesajı saxla
    const trimmed = history.slice(-20).map((m: { role?: string; content?: unknown }) => ({
      role: m.role === 'assistant' || m.role === 'user' ? m.role : 'user',
      content: String(m.content ?? '').slice(0, 4000),
    }))

    // SDK yalnız server tərəfdə, lazy yüklənir — cold start-a mane olmur
    const { default: ZAI } = await import('z-ai-web-dev-sdk')
    // 1) Env dəyişənləri (Render/production) → 2) .z-ai-config faylı (sandbox)
    const envUrl = process.env.ZAI_BASE_URL
    const envKey = process.env.ZAI_API_KEY
    const zai = envUrl && envKey ? new ZAI({ baseUrl: envUrl, apiKey: envKey }) : await ZAI.create()

    let reply: string | undefined
    try {
      const completion = await zai.chat.completions.create({
        messages: [
          { role: 'assistant', content: SYSTEM_PROMPT },
          ...trimmed,
        ],
        thinking: { type: 'disabled' },
      })
      reply = completion.choices[0]?.message?.content
    } catch (err) {
      console.error('[ai/chat] completion error:', err instanceof Error ? err.message : err)
      return NextResponse.json(
        { error: 'AI cavab verə bilmədi — bir azdan yenidən cəhd et.' },
        { status: 502 }
      )
    }

    if (!reply) {
      return NextResponse.json({ error: 'Cavab alınmadı' }, { status: 502 })
    }
    return NextResponse.json({ reply })
  } catch (err) {
    // Konfiqurasiya (API açarı) tapılmadıqda aydın mesaj
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[ai/chat] init error:', msg)
    if (/configuration|api.?key|auth/i.test(msg)) {
      return NextResponse.json(
        { error: 'AI açarı konfiqurasiya edilməyib — Render panelində env dəyişəni əlavə olunmalıdır.' },
        { status: 503 }
      )
    }
    return NextResponse.json(
      { error: 'Aİ köməkçi hazırda cavab verə bilmir. Bir azdan yenidən cəhd edin.' },
      { status: 500 }
    )
  }
}
