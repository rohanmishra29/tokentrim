const MAX_DAILY_SPEND_USD = 4.5; // Hard cap well below the $5.00/day ceiling
const MAX_REQUESTS_PER_MINUTE_PER_IP = 10;
const MAX_REQUESTS_PER_DAY_PER_IP = 30;
export const MAX_INTAKE_CHARS = 1200;

interface IpWindow {
  minuteCount: number;
  minuteResetAt: number;
  dayCount: number;
  dayResetAt: number;
}

const ipStore = new Map<string, IpWindow>();

let currentUtcDay = new Date().toISOString().slice(0, 10);
let dailySpendUsd = 0;

function resetIfNewDay() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentUtcDay) {
    currentUtcDay = today;
    dailySpendUsd = 0;
  }
}

export function checkAbuseAndBudget(ip: string): {
  allowed: boolean;
  reason?: 'rate_limited' | 'daily_cap_reached';
  message?: string;
} {
  resetIfNewDay();

  if (dailySpendUsd >= MAX_DAILY_SPEND_USD) {
    return {
      allowed: false,
      reason: 'daily_cap_reached',
      message:
        'Daily AI intake budget ($5.00/day safety cap) has been reached. Please use the manual workload editor below—all cost calculations still work offline.',
    };
  }

  const now = Date.now();
  const existing = ipStore.get(ip);

  if (!existing) {
    ipStore.set(ip, {
      minuteCount: 1,
      minuteResetAt: now + 60_000,
      dayCount: 1,
      dayResetAt: now + 86_400_000,
    });
    return { allowed: true };
  }

  if (now > existing.minuteResetAt) {
    existing.minuteCount = 0;
    existing.minuteResetAt = now + 60_000;
  }
  if (now > existing.dayResetAt) {
    existing.dayCount = 0;
    existing.dayResetAt = now + 86_400_000;
  }

  if (
    existing.minuteCount >= MAX_REQUESTS_PER_MINUTE_PER_IP ||
    existing.dayCount >= MAX_REQUESTS_PER_DAY_PER_IP
  ) {
    return {
      allowed: false,
      reason: 'rate_limited',
      message:
        'Too many AI parsing requests from your IP. Please wait a minute or edit the workload lines manually below.',
    };
  }

  existing.minuteCount += 1;
  existing.dayCount += 1;
  return { allowed: true };
}

export function recordLlmSpend(estimatedCostUsd: number) {
  resetIfNewDay();
  dailySpendUsd += Math.max(0, estimatedCostUsd);
}

export function getDailySpendStatus() {
  resetIfNewDay();
  return {
    utcDate: currentUtcDay,
    dailySpendUsd: Number(dailySpendUsd.toFixed(6)),
    capUsd: MAX_DAILY_SPEND_USD,
  };
}
