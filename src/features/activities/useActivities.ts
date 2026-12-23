import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { useUserId } from '../auth/useUserId'

export type Activity = { id: string; name: string; emoji: string }

/** Instead activities: the 30 presets plus the person's own (PRD I1). */
export function useActivities() {
  const userId = useUserId()
  return useQuery({
    queryKey: [userId, 'activities'],
    queryFn: async (): Promise<Activity[]> => {
      const { data, error } = await supabase.from('activities').select('id, name, emoji').order('name')
      if (error) throw error
      return data
    },
  })
}
