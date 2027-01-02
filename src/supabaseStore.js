export function createSupabaseStore(client, userId) {
  if (!client || !userId) throw new Error('A Supabase client and user ID are required.')

  return {
    async load() {
      const { data, error } = await client.from('planner_snapshots').select('state').eq('user_id', userId).maybeSingle()
      if (error) throw error
      return data?.state ?? null
    },
    async save(state) {
      const { error } = await client.from('planner_snapshots').upsert({
        user_id: userId,
        state,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' })
      if (error) throw error
    }
  }
}
