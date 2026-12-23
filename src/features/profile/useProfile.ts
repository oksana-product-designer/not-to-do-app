import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'
import { useUserId } from '../auth/useUserId'

/** The signed-in person's own profile row. */
export function useProfile() {
  const userId = useUserId()
  return useQuery({
    queryKey: [userId, 'profile'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('name').eq('id', userId).single()
      if (error) throw error
      return data
    },
  })
}
