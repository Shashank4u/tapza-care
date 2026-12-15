import i18n from '@/i18n';

/** ₹1,499 — Indian digit grouping (1,00,000). */
export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function locale(): string {
  const l = i18n.language;
  return l === 'hi' ? 'hi-IN' : l === 'te' ? 'te-IN' : 'en-IN';
}

export function formatTime(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return d.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function formatDay(d: Date): { weekday: string; day: string; month: string } {
  return {
    weekday: d.toLocaleDateString(locale(), { weekday: 'short' }),
    day: String(d.getDate()),
    month: d.toLocaleDateString(locale(), { month: 'short' }),
  };
}

export function formatLongDate(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return d.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });
}

export function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
