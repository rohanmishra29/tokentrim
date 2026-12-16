import { NextRequest, NextResponse } from 'next/server';
import { MODEL_MAP } from '@/data/models';
import { IntakeResponseSchema } from '@/lib/intake-schema';
import { INTAKE_SYSTEM_PROMPT } from '@/lib/prompts';
import {
  checkAbuseAndBudget,
  MAX_INTAKE_CHARS,
  recordLlmSpend,
} from '@/lib/rate-limit';

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') ?? '127.0.0.1';
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const guard = checkAbuseAndBudget(ip);
    if (!guard.allowed) {
      return NextResponse.json(
        { fallback: true, reason: guard.reason, message: guard.message },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const description =
      typeof body?.description === 'string' ? body.description.trim() : '';

    if (!description) {
      return NextResponse.json(
        {
          fallback: true,
          reason: 'empty_input',
          message: 'Please describe your workload or fill in the manual form below.',
        },
        { status: 400 }
      );
    }

    if (description.length > MAX_INTAKE_CHARS) {
      return NextResponse.json(
        {
          fallback: true,
          reason: 'input_too_long',
          message: `Description exceeds the ${MAX_INTAKE_CHARS}-character safety limit. Please shorten it or use the manual form below.`,
        },
        { status: 400 }
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (!geminiKey && !openaiKey) {
      return NextResponse.json({
        fallback: true,
        reason: 'ai_disabled',
        message:
          'AI intake key is not configured on this server. Using the manual workload editor—all deterministic cost calculations work offline.',
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    let rawJsonText = '';

    try {
      if (geminiKey) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
              contents: [{ role: 'user', parts: [{ text: description }] }],
              generationConfig: {
                temperature: 0.1,
                maxOutputTokens: 1024,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (!res.ok) {
          throw new Error(`Gemini upstream status ${res.status}`);
        }
        const data = await res.json();
        rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        // Track conservative spend (~1,200 input + ~500 output tokens at Flash rates < $0.002)
        recordLlmSpend(0.002);
      } else if (openaiKey) {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            temperature: 0.1,
            max_tokens: 1024,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: INTAKE_SYSTEM_PROMPT },
              { role: 'user', content: description },
            ],
          }),
        });

        if (!res.ok) {
          throw new Error(`OpenAI upstream status ${res.status}`);
        }
        const data = await res.json();
        rawJsonText = data?.choices?.[0]?.message?.content ?? '';
        recordLlmSpend(0.002);
      }
    } finally {
      clearTimeout(timeoutId);
    }

    const parsedJson = JSON.parse(rawJsonText);
    // Normalize provider to match authoritative MODEL_MAP entry before Zod validation
    if (Array.isArray(parsedJson?.lines)) {
      parsedJson.lines = parsedJson.lines.map((line: Record<string, unknown>, idx: number) => {
        const spec = typeof line.modelId === 'string' ? MODEL_MAP.get(line.modelId) : undefined;
        return {
          ...line,
          id: typeof line.id === 'string' && line.id ? line.id : `line-${idx + 1}`,
          provider: spec ? spec.provider : line.provider,
        };
      });
    }

    const validated = IntakeResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      return NextResponse.json({
        fallback: true,
        reason: 'schema_validation_failed',
        message:
          'AI returned an incomplete workload structure. Switched to manual editor so you can review and adjust the fields directly.',
      });
    }

    return NextResponse.json({
      fallback: false,
      data: validated.data,
    });
  } catch {
    return NextResponse.json({
      fallback: true,
      reason: 'upstream_error_or_timeout',
      message:
        'AI parser timed out or was unavailable. Falling back to the manual workload form—all calculations remain 100% functional.',
    });
  }
}
