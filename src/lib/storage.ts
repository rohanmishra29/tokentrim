import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { WorkloadLine } from '@/types/workload';

export interface StoredLead {
  id: string;
  email: string;
  leadType: 'price_alert' | 'audit_call';
  monthlySpendUsd: number;
  note?: string;
  createdAt: string;
  sourceIpHash: string;
}

export interface StoredReport {
  id: string;
  createdAt: string;
  title?: string;
  lines: WorkloadLine[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const REPORTS_DIR = path.join(DATA_DIR, 'reports');

function hasUpstash(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

async function upstashCommand(command: string[]): Promise<unknown> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!res.ok) {
    throw new Error(`Upstash command failed: ${res.status}`);
  }
  const data = (await res.json()) as { result?: unknown };
  return data.result ?? null;
}

export function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 12);
}

export async function saveLead(lead: StoredLead): Promise<'upstash' | 'local'> {
  if (hasUpstash()) {
    await upstashCommand(['LPUSH', 'tokentrim:leads', JSON.stringify(lead)]);
    return 'upstash';
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  let existing: StoredLead[] = [];
  try {
    const raw = await fs.readFile(LEADS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) existing = parsed;
  } catch {
    existing = [];
  }
  existing.unshift(lead);
  await fs.writeFile(LEADS_FILE, JSON.stringify(existing, null, 2), 'utf8');
  return 'local';
}

export async function saveReport(
  report: StoredReport
): Promise<'upstash' | 'local'> {
  if (hasUpstash()) {
    await upstashCommand([
      'SET',
      `tokentrim:report:${report.id}`,
      JSON.stringify(report),
      'EX',
      String(60 * 60 * 24 * 90), // 90-day TTL
    ]);
    return 'upstash';
  }

  await fs.mkdir(REPORTS_DIR, { recursive: true });
  const filePath = path.join(REPORTS_DIR, `${report.id}.json`);
  await fs.writeFile(filePath, JSON.stringify(report, null, 2), 'utf8');
  return 'local';
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!/^[a-zA-Z0-9_-]{6,32}$/.test(id)) return null;

  if (hasUpstash()) {
    const raw = await upstashCommand(['GET', `tokentrim:report:${id}`]);
    if (typeof raw !== 'string') return null;
    try {
      return JSON.parse(raw) as StoredReport;
    } catch {
      return null;
    }
  }

  try {
    const filePath = path.join(REPORTS_DIR, `${id}.json`);
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as StoredReport;
  } catch {
    return null;
  }
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; provider: 'resend' | 'none' }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, provider: 'none' };
  }

  const from =
    process.env.RESEND_FROM_EMAIL || 'TokenTrim <onboarding@resend.dev>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: params.subject,
      html: params.html,
    }),
  });

  return { sent: res.ok, provider: 'resend' };
}
