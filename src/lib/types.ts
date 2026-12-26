export type Attempt = { id: string; startedAt: number; endedAt: number }
export type AppData = {
  version: 1
  habit: string
  currentStartAt: number
  dailySpend: number
  currency: string
  attempts: Attempt[]
  createdAt: number
  updatedAt: number
}
export const STORAGE_KEY = 'unbound.app-data.v1'
export const DEFAULT_CURRENCY = 'USD'
export const CURRENCIES = ['USD','EUR','GBP','CAD','AUD','INR','IRR','JPY','CHF','AED']
export function createAppData(habit: string, startedAt = Date.now()): AppData {
  return { version: 1, habit: habit.trim(), currentStartAt: startedAt, dailySpend: 0, currency: DEFAULT_CURRENCY, attempts: [], createdAt: startedAt, updatedAt: startedAt }
}
export function isValidAppData(value: unknown): value is AppData {
  if (!value || typeof value !== 'object') return false
  const d = value as Record<string, unknown>
  if (d.version !== 1 || typeof d.habit !== 'string' || !d.habit.trim() || d.habit.length > 60 || typeof d.currentStartAt !== 'number' || !Number.isFinite(d.currentStartAt) || d.currentStartAt <= 0) return false
  if (typeof d.dailySpend !== 'number' || !Number.isFinite(d.dailySpend) || d.dailySpend < 0 || typeof d.currency !== 'string' || !CURRENCIES.includes(d.currency)) return false
  if (!Array.isArray(d.attempts) || typeof d.createdAt !== 'number' || !Number.isFinite(d.createdAt) || d.createdAt <= 0 || typeof d.updatedAt !== 'number' || !Number.isFinite(d.updatedAt) || d.updatedAt <= 0) return false
  return d.attempts.every((a) => !!a && typeof a === 'object' && typeof a.id === 'string' && typeof a.startedAt === 'number' && Number.isFinite(a.startedAt) && typeof a.endedAt === 'number' && Number.isFinite(a.endedAt) && a.endedAt >= a.startedAt)
}
export function loadAppData(): AppData | null {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (!raw) return null; const parsed: unknown = JSON.parse(raw); return isValidAppData(parsed) ? parsed : null } catch { return null }
}
export function saveAppData(data: AppData) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) }
export function resetCurrentAttempt(data: AppData, now = Date.now()): AppData {
  const attempts = now > data.currentStartAt
    ? [...data.attempts, { id: `${now}-${data.attempts.length}`, startedAt: data.currentStartAt, endedAt: now }]
    : data.attempts
  return { ...data, attempts, currentStartAt: now, updatedAt: now }
}
export function elapsedMs(start: number, now = Date.now()) { return Math.max(0, now - start) }
export function getLongestStreak(data: AppData, now = Date.now()) {
  return Math.max(elapsedMs(data.currentStartAt, now), ...data.attempts.map(a => a.endedAt - a.startedAt), 0)
}
export function getTotalTime(data: AppData, now = Date.now()) { return elapsedMs(data.currentStartAt, now) + data.attempts.reduce((total, attempt) => total + (attempt.endedAt - attempt.startedAt), 0) }
export function getMoneySaved(data: AppData, now = Date.now()) { return data.dailySpend * getTotalTime(data, now) / 86_400_000 }
export function formatDuration(ms: number) {
  const total = Math.floor(Math.max(0, ms) / 1000)
  const days = Math.floor(total / 86400), hours = Math.floor(total % 86400 / 3600), minutes = Math.floor(total % 3600 / 60), seconds = total % 60
  return { days, hours, minutes, seconds }
}
export const MILESTONES = [
  { label: '24 hours', ms: 86_400_000 }, { label: '3 days', ms: 3 * 86_400_000 }, { label: '1 week', ms: 7 * 86_400_000 },
  { label: '2 weeks', ms: 14 * 86_400_000 }, { label: '1 month', ms: 30 * 86_400_000 }, { label: '100 days', ms: 100 * 86_400_000 },
  { label: '3 months', ms: 90 * 86_400_000 }, { label: '6 months', ms: 180 * 86_400_000 }, { label: '1 year', ms: 365 * 86_400_000 }
].sort((a,b) => a.ms - b.ms)
export function getMilestoneProgress(elapsed: number) {
  const next = MILESTONES.find(m => m.ms > elapsed)
  if (!next) return { next: null, previous: MILESTONES[MILESTONES.length - 1], progress: 100 }
  const index = MILESTONES.indexOf(next), previous = index > 0 ? MILESTONES[index - 1] : { label: 'Start', ms: 0 }
  return { next, previous, progress: Math.max(0, Math.min(100, (elapsed - previous.ms) / (next.ms - previous.ms) * 100)) }
}
export function formatDate(timestamp: number) { return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(timestamp) }
export function formatMoney(amount: number, currency: string) {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount) }
  catch { return `${amount.toFixed(2)} ${currency}` }
}
