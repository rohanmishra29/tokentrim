import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { LeadRequestSchema, checkLeadRateLimit } from '@/lib/lead-schema';
import { hashIp, saveLead, sendTransactionalEmail } from '@/lib/storage';

export async function POST(req: Request) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';

  if (!checkLeadRateLimit(ip, 10)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = LeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Invalid lead submission.',
      },
      { status: 400 }
    );
  }

  // Silently accept honeypot triggers so bots think they succeeded
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, id: 'accepted' });
  }

  const id = crypto.randomBytes(6).toString('hex');
  const lead = {
    id,
    email: parsed.data.email,
    leadType: parsed.data.leadType,
    monthlySpendUsd: Math.round(parsed.data.monthlySpendUsd * 100) / 100,
    note: parsed.data.note,
    createdAt: new Date().toISOString(),
    sourceIpHash: hashIp(ip),
  };

  try {
    const store = await saveLead(lead);

    const subject =
      lead.leadType === 'audit_call'
        ? 'Your TokenTrim LLM Cost Audit Request'
        : 'You are subscribed to TokenTrim Model Price Alerts';

    const html =
      lead.leadType === 'audit_call'
        ? `<p>Thanks for requesting a TokenTrim cost audit.</p><p>Estimated current spend: <strong>$${lead.monthlySpendUsd.toLocaleString()}/mo</strong>.</p><p>We will follow up shortly with recommended optimizations.</p>`
        : `<p>Thanks for subscribing to TokenTrim price alerts.</p><p>We will notify you whenever pricing changes across OpenAI, Anthropic, Google, Mistral, DeepSeek, or Together affect your estimated <strong>$${lead.monthlySpendUsd.toLocaleString()}/mo</strong> workload.</p>`;

    const emailResult = await sendTransactionalEmail({
      to: lead.email,
      subject,
      html,
    });

    return NextResponse.json({
      ok: true,
      id,
      store,
      emailSent: emailResult.sent,
    });
  } catch (err) {
    console.error('Lead save error:', err);
    return NextResponse.json(
      { error: 'Unable to save request right now. Please try again.' },
      { status: 500 }
    );
  }
}
