// All duration and day math (CLAUDE.md code rules). The database stores UTC;
// everything here works in the browser's time zone.

const MINUTE = 60_000

/** Midnight to midnight around `now`, in the browser's time zone. */
export function dayRange(now: Date): { start: Date; end: Date } {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  // Built from the date, not "+ 24 hours": clock-change days are 23 or 25 hours long.
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return { start, end }
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString()
}

/** Tracked time: "0h 00m", "3h 12m". Minutes keep two digits so totals line up. */
export function formatTracked(minutes: number): string {
  const whole = Math.max(0, Math.floor(minutes))
  return `${Math.floor(whole / 60)}h ${String(whole % 60).padStart(2, '0')}m`
}

/** Estimation: "3h", "1h 30m", "45m". Empty parts are left out. */
export function formatEstimate(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours ? `${hours}h` : '', rest ? `${rest}m` : ''].filter(Boolean).join(' ')
}

/** "Today, 2:00 PM", or "Dec 24, 2:00 PM" for any other day. */
export function formatWhen(when: Date, now: Date): string {
  // A no-break space keeps "2:00 PM" on one line in narrow cards.
  const time = when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s/, '\u00a0')
  const day = isSameDay(when, now) ? 'Today' : when.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${day}, ${time}`
}

/** The value a datetime-local input expects: "2026-12-23T14:00", local time. */
export function toDateTimeInput(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  const day = `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
  return `${day}T${two(date.getHours())}:${two(date.getMinutes())}`
}

/** The next full hour, but never past the end of today. */
export function nextHourToday(now: Date): Date {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1)
  return isSameDay(next, now) ? next : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59)
}

type TrackedParts = {
  sessions: { started_at: string; ended_at: string | null }[]
  time_adjustments: { minutes: number }[]
}

/** A session never counts past 12 hours (PRD T6). */
const MAX_SESSION = 12 * 60 * MINUTE

/** Length of a session in milliseconds, from 0 to 12 hours. */
export function elapsedMs(startedAt: number, now: number): number {
  return Math.min(Math.max(now - startedAt, 0), MAX_SESSION)
}

/** The running timer: "0:42:10". */
export function formatTimer(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${Math.floor(seconds / 3600)}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`
}

/**
 * Tracked time in minutes: finished sessions, the running session up to
 * `serverNow`, and manual adjustments (architecture.md section 4).
 */
export function trackedMinutes({ sessions, time_adjustments }: TrackedParts, serverNow: number): number {
  const tracked = sessions.reduce((sum, s) => {
    const started = Date.parse(s.started_at)
    return sum + (s.ended_at ? Date.parse(s.ended_at) - started : elapsedMs(started, serverNow))
  }, 0)
  return time_adjustments.reduce((sum, a) => sum + a.minutes, tracked / MINUTE)
}
