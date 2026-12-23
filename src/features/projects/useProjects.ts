import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { useUserId } from '../auth/useUserId'

/** The person's projects for the picker. Archived ones stay out (PRD P3). */
export function useProjects() {
  const userId = useUserId()
  return useQuery({
    queryKey: [userId, 'projects'],
    queryFn: async () => {
      const { data, error } = await supabase.from('projects').select('id, name').is('archived_at', null).order('name')
      if (error) throw error
      return data
    },
  })
}
