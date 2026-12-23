import { useEffect, useState } from 'react'
import { dayRange } from './time'

/** Today's date. Changes by itself at midnight, so an open tab moves on to the new day. */
export function useToday(): Date {
  const [today, setToday] = useState(() => dayRange(new Date()).start)
  useEffect(() => {
    const untilMidnight = dayRange(today).end.getTime() - Date.now()
    const timer = setTimeout(() => setToday(dayRange(new Date()).start), Math.max(untilMidnight, 1000))
    return () => clearTimeout(timer)
  }, [today])
  return today
}
