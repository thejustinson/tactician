'use client'

import React, { useState } from 'react'
import { 
  RiShieldFlashLine, 
  RiSwordLine, 
  RiAwardLine, 
  RiLoginBoxLine, 
  RiLogoutBoxRLine, 
  RiFireLine, 
  RiCalendarLine, 
  RiMegaphoneLine, 
  RiMenuLine, 
  RiEyeLine,
  RiDashboardLine
} from '@remixicon/react'
import { Button } from '@/components/ui/button'
import ChessboardHero from '@/components/ChessboardHero'
import AuthModal from '@/components/AuthModal'
import { logout } from '@/app/actions/auth'

interface HomepageClientProps {
  initialUser: any | null
  initialProfile: any | null
  initialStreak: any | null
  initialLeaderboard: any[]
  initialLiveGames: any[]
}

export default function HomepageClient({
  initialUser,
  initialProfile,
  initialStreak,
  initialLeaderboard,
  initialLiveGames
}: HomepageClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalStep, setModalStep] = useState<'email' | 'onboarding'>('email')
  const [isNavSheetOpen, setIsNavSheetOpen] = useState(false)
  const [logoutLoading, setLogoutLoading] = useState(false)

  const isLoggedIn = !!initialUser && !!initialProfile

  // Auto-open onboarding if user exists but has no profile record yet
  React.useEffect(() => {
    if (initialUser && !initialProfile) {
      setModalStep('onboarding')
      setIsModalOpen(true)
    }
  }, [initialUser, initialProfile])

  const handleSignOut = async () => {
    setLogoutLoading(true)
    try {
      await logout()
      window.location.reload()
    } catch (e) {
      console.error(e)
    } finally {
      setLogoutLoading(false)
    }
  }

  const handleAuthSuccess = () => {
    window.location.reload()
  }

  // Mock Leaderboard Fallback
  const leaderboard = initialLeaderboard.length > 0 ? initialLeaderboard : [
    { username: 'tactician_gm', undefeated_streak: 18 },
    { username: 'magnus_fan', undefeated_streak: 14 },
    { username: 'chess_king', undefeated_streak: 12 },
    { username: 'justin', undefeated_streak: 9 },
    { username: 'bot_alpha', undefeated_streak: 7 }
  ]

  // Mock Live Games Fallback
  const liveGames = initialLiveGames.length > 0 ? initialLiveGames : [
    { id: '1', white: 'GM_Nakamura', black: 'GM_Carlsen', mode: 'Chaos Mode' },
    { id: '2', white: 'AlphaBot', black: 'BetaBot', mode: 'Normal Chess' },
    { id: '3', white: 'Player_X', black: 'Player_Y', mode: 'Chaos Mode' }
  ]

  // Nav menu items
  const navItems = (
    <div className="flex flex-col gap-2 w-full mt-6">
      <button 
        className="flex items-center gap-3 px-4 py-3 rounded-lg border border-transparent bg-accent/10 text-accent font-semibold text-sm cursor-pointer w-full text-left"
        onClick={() => setIsNavSheetOpen(false)}
      >
        <RiSwordLine className="w-5 h-5" />
        Play Arena
      </button>
      
      <button 
        className="flex items-center gap-3 px-4 py-3 rounded-lg border border-transparent text-foreground/75 hover:bg-surface hover:text-foreground text-sm cursor-pointer w-full text-left transition-colors font-semibold"
        onClick={() => {
          setIsNavSheetOpen(false)
          const el = document.getElementById('leaderboard-section')
          if (el) el.scrollIntoView({ behavior: 'smooth' })
        }}
      >
        <RiAwardLine className="w-5 h-5" />
        Leaderboards
      </button>

      {isLoggedIn ? (
        <button
          onClick={handleSignOut}
          disabled={logoutLoading}
          className="flex items-center gap-3 px-4 py-3 rounded-lg border border-transparent text-red-400 hover:bg-red-500/10 hover:text-red-300 text-sm cursor-pointer w-full text-left transition-colors mt-auto font-semibold"
        >
          <RiLogoutBoxRLine className="w-5 h-5" />
          Sign Out
        </button>
      ) : (
        <button
          onClick={() => {
            setIsNavSheetOpen(false)
            setModalStep('email')
            setIsModalOpen(true)
          }}
          className="flex items-center gap-3 px-4 py-3 rounded-lg border border-transparent text-accent hover:bg-accent/10 text-sm cursor-pointer w-full text-left transition-colors mt-auto font-semibold"
        >
          <RiLoginBoxLine className="w-5 h-5" />
          Login / Sign Up
        </button>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col pt-safe pb-safe select-none">
      
      {/* Desktop Main Grid (3 Columns) */}
      <div className="w-full max-w-7xl mx-auto flex-grow grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 p-4 md:p-6 gap-6">
        
        {/* COLUMN 1: Persistent Desktop Sidebar Navigation */}
        <aside className="hidden md:flex flex-col border border-border bg-surface p-5 rounded-2xl md:col-span-1 min-h-[85vh]">
          {/* Logo */}
          <div className="flex items-center gap-3 border-b border-border pb-5">
            <div className="w-9 h-9 bg-accent rounded-xl flex items-center justify-center">
              <RiShieldFlashLine className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wider uppercase font-sans text-foreground leading-none">
                Tactician
              </h2>
              <p className="text-[8px] text-text-muted font-mono tracking-widest uppercase mt-0.5">
                Chess / Chaos
              </p>
            </div>
          </div>

          {/* Nav Items */}
          {navItems}
        </aside>

        {/* COLUMN 2: Center Chessboard Hero */}
        <main className="w-full md:col-span-2 lg:col-span-3 flex flex-col items-center justify-center p-2">
          {/* Mobile Header (Sidebar is hidden on mobile) */}
          <div className="md:hidden flex items-center gap-3 w-full border-b border-border pb-4 mb-4 justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-accent rounded-xl flex items-center justify-center">
                <RiShieldFlashLine className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-wider uppercase font-sans">
                Tactician
              </span>
            </div>
            {!isLoggedIn && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setModalStep('email')
                  setIsModalOpen(true)
                }}
                className="text-xs py-1 h-8 px-3 uppercase tracking-wider font-bold"
              >
                Login
              </Button>
            )}
          </div>

          {/* Active Chessboard Hero */}
          <ChessboardHero
            isLoggedIn={isLoggedIn}
            onLoginTrigger={() => {
              setModalStep('email')
              setIsModalOpen(true)
            }}
          />

          {/* Mobile Stacking: Render Right Panel below board fold */}
          <div className="w-full mt-8 md:hidden flex flex-col gap-6" id="leaderboard-section">
            {isLoggedIn ? (
              <LoggedInSidebar streak={initialStreak} profile={initialProfile} />
            ) : (
              <GuestSidebar leaderboard={leaderboard} liveGames={liveGames} />
            )}
          </div>
        </main>

        {/* COLUMN 3: Right Sidebar Panel (Auth-Conditional) */}
        <aside className="hidden md:flex flex-col gap-6 md:col-span-1 lg:col-span-1">
          {isLoggedIn ? (
            <LoggedInSidebar streak={initialStreak} profile={initialProfile} />
          ) : (
            <GuestSidebar leaderboard={leaderboard} liveGames={liveGames} />
          )}
        </aside>

      </div>

      {/* MOBILE FLOATING TRIGGER BUTTON */}
      <button
        onClick={() => setIsNavSheetOpen(prev => !prev)}
        className="fixed bottom-6 right-6 z-40 md:hidden w-14 h-14 bg-accent text-white rounded-full flex items-center justify-center border border-transparent shadow-none hover:bg-accent/90 transition-all duration-150 cursor-pointer active:scale-95"
        style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <RiMenuLine className="w-6 h-6" />
      </button>

      {/* MOBILE BOTTOM SHEET NAVIGATION DRAWER */}
      {isNavSheetOpen && (
        <div 
          onClick={() => setIsNavSheetOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs md:hidden"
        >
          <div 
            onClick={e => e.stopPropagation()}
            className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border rounded-t-2xl flex flex-col p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] transition-transform duration-300 transform translate-y-0 max-h-[360px]"
          >
            {/* Sheet Handle */}
            <div className="w-12 h-1 bg-border rounded-full mx-auto mb-4"></div>
            
            {/* Logo */}
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <div className="w-8 h-8 bg-accent rounded-xl flex items-center justify-center">
                <RiShieldFlashLine className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold uppercase tracking-wider font-sans">
                Navigation Menu
              </span>
            </div>

            {/* Menu */}
            {navItems}
          </div>
        </div>
      )}

      {/* AUTHENTICATION & ONBOARDING MODAL */}
      <AuthModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleAuthSuccess}
        initialStep={modalStep}
        initialEmail={initialUser?.email || ''}
      />
    </div>
  )
}

/* ============================================================================
   RIGHT PANEL: LOGGED IN USER VIEW (Stats, Streaks, Announcements)
   ============================================================================ */
function LoggedInSidebar({ streak, profile }: { streak: any; profile: any }) {
  const currentStreak = streak?.current_streak || 0
  const undefeatedStreak = streak?.undefeated_streak || 0
  const longestStreak = streak?.longest_streak || 0

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Profile/User Overview Card */}
      <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-accent border-b border-border pb-2.5">
          Competitive Profile
        </h3>
        <div className="flex flex-col">
          <span className="text-lg font-bold text-foreground">@{profile?.username}</span>
          <span className="text-[10px] text-text-muted font-mono tracking-wide mt-0.5 truncate">{profile?.email}</span>
        </div>
        <div className="mt-1 flex flex-col gap-1.5 font-mono text-[10px] text-foreground/80 bg-background/25 p-3 rounded-xl border border-border leading-normal">
          <div className="truncate">
            <span className="text-text-muted block font-sans font-medium uppercase text-[8px] mb-0.5">Solana Address</span>
            {profile?.wallet_address}
          </div>
        </div>
      </div>

      {/* Streak Dashboard Card */}
      <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-border pb-2.5">
          <RiFireLine className="w-5 h-5 text-amber-500" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Current Streaks
          </h3>
        </div>
        
        <div className="grid grid-cols-2 gap-3 mt-1 text-center">
          <div className="border border-border p-3 bg-background/10 rounded-xl">
            <span className="block text-2xl font-bold font-mono tracking-widest text-amber-500">{currentStreak}</span>
            <span className="text-[9px] text-text-muted font-semibold uppercase tracking-wider mt-0.5 block">Daily Play</span>
          </div>
          <div className="border border-border p-3 bg-background/10 rounded-xl">
            <span className="block text-2xl font-bold font-mono tracking-widest text-accent">{undefeatedStreak}</span>
            <span className="text-[9px] text-text-muted font-semibold uppercase tracking-wider mt-0.5 block">Undefeated</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-text-muted border-t border-border pt-2.5 mt-1 font-body">
          <span>Personal Longest Streak</span>
          <span className="font-bold text-foreground font-mono">{longestStreak} days</span>
        </div>
      </div>

      {/* Game Announcements */}
      <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-border pb-2.5">
          <RiMegaphoneLine className="w-5 h-5 text-accent" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Announcements
          </h3>
        </div>
        
        <div className="flex flex-col gap-3 font-body text-xs mt-1">
          <div className="flex gap-2">
            <RiCalendarLine className="w-4 h-4 text-accent shrink-0" />
            <div>
              <span className="font-semibold text-foreground block">Step 3 Launch Coming</span>
              <span className="text-[10px] text-text-muted">Real-time matchmaking and online chess boards will be wired next.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================================
   RIGHT PANEL: GUEST USER VIEW (Live Matches, Global Leaderboard)
   ============================================================================ */
function GuestSidebar({ leaderboard, liveGames }: { leaderboard: any[]; liveGames: any[] }) {
  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Live Feed List */}
      <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            <RiEyeLine className="w-4 h-4 text-accent" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Live Arenas
            </h3>
          </div>
          <span className="text-[9px] px-2 py-0.5 bg-accent/15 text-accent font-semibold tracking-wider uppercase rounded-full">
            Watch
          </span>
        </div>

        <div className="flex flex-col gap-2 mt-1">
          {liveGames.map((game, i) => (
            <div key={game.id || i} className="flex items-center justify-between p-2.5 bg-background/25 border border-border rounded-lg text-xs leading-normal">
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold text-foreground/90 font-mono text-[10px]">
                  {game.white} <span className="text-text-muted font-sans font-normal text-[9px]">vs</span> {game.black}
                </span>
                <span className="text-[8px] text-text-muted font-mono uppercase tracking-wider">
                  {game.mode}
                </span>
              </div>
              <button 
                onClick={() => alert('Spectating active match coming in Step 3')}
                className="text-[9px] uppercase font-bold tracking-wider text-accent border border-border hover:border-accent hover:bg-accent/5 px-2 py-1 rounded-md transition-all cursor-pointer font-sans"
              >
                Join
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Leaderboard Ranking Card */}
      <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-border pb-2.5">
          <RiAwardLine className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Top Streaks
          </h3>
        </div>

        <div className="flex flex-col gap-2 mt-1">
          {leaderboard.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-background/10 border border-transparent rounded-lg text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono text-text-muted font-semibold w-3 text-right">
                  {index + 1}
                </span>
                <span className="font-semibold text-foreground/90 font-body">
                  @{item.username}
                </span>
              </div>
              <div className="flex items-center gap-1 text-amber-500 font-semibold font-mono text-[11px] tracking-wide">
                <RiFireLine className="w-3.5 h-3.5" />
                {item.undefeated_streak}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
