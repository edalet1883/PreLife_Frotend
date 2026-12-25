// E-poçt göndərən — OTP kodları üçün.
// SMTP dəyişənləri (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM)
// təyin olunmayıbsa DEMO REJİMİ işləyir: kod real göndərilmir, əvəzinə
// server loguna yazılır və API cavabında "devCode" qaytarılır ki, saytı
// SMTP olmadan da sınamaq mümkün olsun. Render panelində SMTP doldurulanda
// kodlar real göndərilir və devCode heç vaxt qaytarılmır.
import nodemailer from 'nodemailer'

const hasSmtp = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)

export interface MailResult {
  sent: boolean // real SMTP ilə göndərildimi
  devCode?: string // yalnız demo rejimində (SMTP yoxdur)
}

export async function sendOtpEmail(to: string, code: string): Promise<MailResult> {
  if (!hasSmtp()) {
    // Demo rejimi — kodu logla və qaytar (SMTP qoşulanda bu blok işləmir)
    console.log(`[OTP-DEMO] ${to} → kod: ${code}`)
    return { sent: false, devCode: code }
  }
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS! },
    })
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject: `PreLife giriş kodu: ${code}`,
      text: `Salam! PreLife saytına giriş kodunuz: ${code}\n\nKod 10 dəqiqə etibarlıdır. Bu siz deyilsinizsə, bu e-poçtu ignore edin.`,
      html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <h2 style="color:#1a1a2e">PreLife giriş kodu</h2>
        <p>Salam! Sayta giriş üçün təsdiq kodunuz:</p>
        <p style="font-size:32px;font-weight:800;letter-spacing:6px;color:#7c5cff;background:#f4f2ff;border-radius:14px;padding:16px;text-align:center">${code}</p>
        <p style="color:#666;font-size:13px">Kod 10 dəqiqə etibarlıdır. Bu girişi siz açmamısınızsa, bu e-poçtu ignore edin.</p>
      </div>`,
    })
    return { sent: true }
  } catch (e) {
    console.error('OTP e-poçtu göndərilə bilmədi:', e)
    // SMTP xəta versə belə istifadəçi bloklanmasın — kodu qaytar (demo)
    console.log(`[OTP-FALLBACK] ${to} → kod: ${code}`)
    return { sent: false, devCode: code }
  }
}
