import { describe, it, expect } from 'vitest';
import { LeadRequestSchema, checkLeadRateLimit } from '@/lib/lead-schema';

describe('LeadRequestSchema', () => {
  it('accepts valid price alert and audit call payloads', () => {
    const res = LeadRequestSchema.safeParse({
      email: '  Dev@Example.com ',
      leadType: 'price_alert',
      monthlySpendUsd: 450,
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe('dev@example.com');
    }
  });

  it('rejects invalid email addresses', () => {
    const res = LeadRequestSchema.safeParse({
      email: 'not-an-email',
      leadType: 'audit_call',
      monthlySpendUsd: 1200,
    });
    expect(res.success).toBe(false);
  });

  it('rejects negative monthly spend', () => {
    const res = LeadRequestSchema.safeParse({
      email: 'dev@example.com',
      leadType: 'price_alert',
      monthlySpendUsd: -50,
    });
    expect(res.success).toBe(false);
  });
});

describe('checkLeadRateLimit', () => {
  it('blocks requests above the hourly threshold per IP', () => {
    const ip = 'test-ip-limit-1';
    expect(checkLeadRateLimit(ip, 2)).toBe(true);
    expect(checkLeadRateLimit(ip, 2)).toBe(true);
    expect(checkLeadRateLimit(ip, 2)).toBe(false);
  });
});
