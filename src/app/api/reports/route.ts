import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { IntakeLineSchema } from '@/lib/intake-schema';
import { saveReport } from '@/lib/storage';

const CreateReportSchema = z.object({
  title: z.string().trim().max(100).optional(),
  lines: z.array(IntakeLineSchema).min(1).max(20),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = CreateReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Invalid workload lines.',
      },
      { status: 400 }
    );
  }

  const id = crypto.randomBytes(5).toString('base64url');
  try {
    await saveReport({
      id,
      createdAt: new Date().toISOString(),
      title: parsed.data.title,
      lines: parsed.data.lines,
    });

    return NextResponse.json({
      ok: true,
      id,
      url: `/report/${id}`,
    });
  } catch (err) {
    console.error('Report save error:', err);
    return NextResponse.json(
      { error: 'Unable to create shareable report right now.' },
      { status: 500 }
    );
  }
}
