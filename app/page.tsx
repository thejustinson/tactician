import { createClient } from '@/lib/supabase/server'
import HomepageClient from '@/components/HomepageClient'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = await createClient()
  
  let user = null
  try {
    const { data } = await supabase.auth.getUser()
    user = data.user
  } catch (err) {
    console.error('Auth error:', err)
  }

  let profile = null
  let streakInfo = { current_streak: 0, undefeated_streak: 0, longest_streak: 0 }
  let leaderboard: any[] = []
  let liveGames: any[] = []

  try {
    if (user) {
      const { data: profileData } = await supabase
        .from('users')
        .select('username, email, wallet_address, privy_wallet_id, created_at')
        .eq('id', user.id)
        .maybeSingle()
      profile = profileData

      const { data: streaks } = await supabase
        .from('streaks')
        .select('streak_type, current_count, longest_count')
        .eq('user_id', user.id)
      
      if (streaks) {
        const daily = streaks.find(s => s.streak_type === 'daily')
        const undefeated = streaks.find(s => s.streak_type === 'undefeated')
        streakInfo = {
          current_streak: daily?.current_count || 0,
          undefeated_streak: undefeated?.current_count || 0,
          longest_streak: Math.max(daily?.longest_count || 0, undefeated?.longest_count || 0)
        }
      }
    }

    // Fetch public leaderboard sorted by undefeated streak
    const { data: streaksData } = await supabase
      .from('streaks')
      .select('current_count, users(username)')
      .eq('streak_type', 'undefeated')
      .order('current_count', { ascending: false })
      .limit(5)
    
    if (streaksData) {
      leaderboard = streaksData.map((item: any) => ({
        username: item.users?.username || 'unknown',
        undefeated_streak: item.current_count || 0
      }))
    }

    // Fetch active live games (joining white and black players)
    const { data: gamesData } = await supabase
      .from('games')
      .select('id, mode, player_white:users!player_white(username), player_black:users!player_black(username)')
      .eq('status', 'active')
      .limit(5)
    
    if (gamesData) {
      liveGames = gamesData.map((g: any) => ({
        id: g.id,
        white: g.player_white?.username || 'unknown',
        black: g.player_black?.username || 'unknown',
        mode: g.mode === 'chaos' ? 'Chaos Chess' : 'Normal Chess'
      }))
    }
  } catch (err) {
    console.error('Error fetching database data:', err)
  }

  return (
    <HomepageClient
      initialUser={user}
      initialProfile={profile}
      initialStreak={streakInfo}
      initialLeaderboard={leaderboard}
      initialLiveGames={liveGames}
    />
  )
}
