import { dayRange, formatEstimate, formatTracked, formatWhen, nextHourToday, toDateTimeInput, trackedMinutes } from './time'

describe('time', () => {
  it('runs a day from midnight to midnight', () => {
    const { start, end } = dayRange(new Date(2026, 11, 31, 15, 20))
    expect(start).toEqual(new Date(2026, 11, 31))
    expect(end).toEqual(new Date(2027, 0, 1))
  })

  it('formats tracked time and estimations', () => {
    expect([0, 192, 2850.9].map(formatTracked)).toEqual(['0h 00m', '3h 12m', '47h 30m'])
    expect([180, 90, 45].map(formatEstimate)).toEqual(['3h', '1h 30m', '45m'])
  })

  it('says Today for today and the date for other days', () => {
    const now = new Date(2026, 11, 23, 9)
    expect(formatWhen(new Date(2026, 11, 23, 14), now)).toBe('Today, 2:00\u00a0PM')
    expect(formatWhen(new Date(2026, 11, 24, 16, 30), now)).toBe('Dec 24, 4:30\u00a0PM')
  })

  it('suggests the next full hour and stays inside today', () => {
    expect(toDateTimeInput(nextHourToday(new Date(2026, 11, 23, 13, 5)))).toBe('2026-12-23T14:00')
    expect(toDateTimeInput(nextHourToday(new Date(2026, 11, 23, 23, 10)))).toBe('2026-12-23T23:59')
  })

  it('adds finished sessions and adjustments, and skips a running session', () => {
    expect(
      trackedMinutes({
        sessions: [
          { started_at: '2026-12-23T10:00:00Z', ended_at: '2026-12-23T11:30:00Z' },
          { started_at: '2026-12-23T12:00:00Z', ended_at: null },
        ],
        time_adjustments: [{ minutes: -15 }],
      }),
    ).toBe(75)
  })
})
