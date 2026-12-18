import { z } from 'zod';

export const LeadRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(200),
  leadType: z.enum(['price_alert', 'audit_call']),
  monthlySpendUsd: z.number().finite().min(0).max(100_000_000),
  note: z.string().trim().max(500).optional(),
  // Honeypot field — bots fill it, humans leave it blank
  website: z.string().max(200).optional(),
});

export type ValidatedLeadRequest = z.infer<typeof LeadRequestSchema>;

const leadIpWindows = new Map<string, { count: number; resetAt: number }>();

export function checkLeadRateLimit(ip: string, maxPerHour = 10): boolean {
  const now = Date.now();
  const entry = leadIpWindows.get(ip);
  if (!entry || now > entry.resetAt) {
    leadIpWindows.set(ip, { count: 1, resetAt: now + 3_600_000 });
    return true;
  }
  if (entry.count >= maxPerHour) return false;
  entry.count += 1;
  return true;
}
