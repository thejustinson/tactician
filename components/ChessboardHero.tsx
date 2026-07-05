'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import { RiUser3Line, RiEyeLine, RiPlayLine, RiAwardLine, RiLogoutBoxRLine, RiQuestionLine } from '@remixicon/react'
import { Button } from '@/components/ui/button'

const DEMO_MOVES = [
  'e4', 'e5',
  'Nf3', 'd6',
  'Bc4', 'Bg4',
  'Nc3', 'Nc6',
  'Nxe5', 'Bxd1',
  'Bxf7+', 'Ke7',
  'Nd5#'
]

interface ChessboardHeroProps {
  isLoggedIn: boolean
  onLoginTrigger: () => void
  onGameSaved?: (outcome: 'win' | 'loss' | 'draw') => void
}

export default function ChessboardHero({ isLoggedIn, onLoginTrigger, onGameSaved }: ChessboardHeroProps) {
  const [mode, setMode] = useState<'ambient' | 'play_bot' | 'spectate'>('ambient')
  
  const [game, setGame] = useState<Chess | null>(null)
  const [gameFen, setGameFen] = useState('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
  const [moveIndex, setMoveIndex] = useState(0)
  const [activeColor, setActiveColor] = useState<'w' | 'b'>('w')
  
  // Clocks
  const [whiteTime, setWhiteTime] = useState(300)
  const [blackTime, setBlackTime] = useState(300)
  const [spectators, setSpectators] = useState(1482)

  // Game End States
  const [gameEnded, setGameEnded] = useState(false)
  const [gameResult, setGameResult] = useState('')
  const [showPrompt, setShowPrompt] = useState(false)

  const moveTimerRef = useRef<NodeJS.Timeout | null>(null)
  const clockTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Initialize Chess instance
  useEffect(() => {
    const chessInstance = new Chess()
    setGame(chessInstance)
    setGameFen(chessInstance.fen())
  }, [])

  // Spectator count drift
  useEffect(() => {
    const interval = setInterval(() => {
      setSpectators(prev => prev + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3))
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  // Clock ticking logic
  useEffect(() => {
    if (clockTimerRef.current) clearInterval(clockTimerRef.current)

    if (mode === 'play_bot' && !gameEnded) {
      clockTimerRef.current = setInterval(() => {
        if (activeColor === 'w') {
          setWhiteTime(prev => {
            if (prev <= 1) {
              handleGameOver('loss', 'Black won on time.')
              return 0
            }
            return prev - 1
          })
        } else {
          setBlackTime(prev => {
            if (prev <= 1) {
              handleGameOver('win', 'White won on time.')
              return 0
            }
            return prev - 1
          })
        }
      }, 1000)
    } else if (mode === 'ambient') {
      clockTimerRef.current = setInterval(() => {
        if (moveIndex < DEMO_MOVES.length) {
          if (activeColor === 'w') {
            setWhiteTime(prev => Math.max(0, prev - 1))
          } else {
            setBlackTime(prev => Math.max(0, prev - 1))
          }
        }
      }, 1000)
    }

    return () => {
      if (clockTimerRef.current) clearInterval(clockTimerRef.current)
    }
  }, [activeColor, mode, gameEnded, moveIndex])

  // Move script replaying logic (Ambient Loop)
  useEffect(() => {
    if (!game || mode !== 'ambient') return

    const makeMove = () => {
      if (moveIndex < DEMO_MOVES.length) {
        try {
          const moveString = DEMO_MOVES[moveIndex]
          game.move(moveString)
          setGameFen(game.fen())
          setActiveColor(game.turn())
          setMoveIndex(prev => prev + 1)
        } catch (e) {
          console.error('Error making scripted move:', e)
        }
      } else {
        if (moveTimerRef.current) clearTimeout(moveTimerRef.current)
        moveTimerRef.current = setTimeout(() => {
          game.reset()
          setGameFen(game.fen())
          setMoveIndex(0)
          setActiveColor('w')
          setWhiteTime(300)
          setBlackTime(300)
        }, 4000)
      }
    }

    const delay = moveIndex === DEMO_MOVES.length ? 4000 : 1600
    moveTimerRef.current = setTimeout(makeMove, delay)

    return () => {
      if (moveTimerRef.current) clearTimeout(moveTimerRef.current)
    }
  }, [game, moveIndex, mode])

  // Simple Bot Move Trigger
  useEffect(() => {
    if (!game || mode !== 'play_bot' || activeColor !== 'b' || gameEnded) return

    const triggerBotMove = () => {
      const moves = game.moves({ verbose: true })
      if (moves.length === 0) {
        checkGameStatus()
        return
      }

      // Slightly smart choice: prioritize captures, otherwise pick random
      const captureMoves = moves.filter(m => m.captured)
      const chosenMove = captureMoves.length > 0
        ? captureMoves[Math.floor(Math.random() * captureMoves.length)]
        : moves[Math.floor(Math.random() * moves.length)]

      try {
        game.move(chosenMove.san)
        setGameFen(game.fen())
        setActiveColor('w')
        checkGameStatus()
      } catch (err) {
        console.error('Bot move execution error:', err)
      }
    }

    const timer = setTimeout(triggerBotMove, 600)
    return () => clearTimeout(timer)
  }, [game, activeColor, mode, gameEnded])

  // Check game outcome status
  const checkGameStatus = () => {
    if (!game) return
    if (game.isGameOver()) {
      if (game.isCheckmate()) {
        const winnerColor = game.turn() === 'w' ? 'b' : 'w' // turn is the player who is mated
        if (winnerColor === 'w') {
          handleGameOver('win', 'White won by checkmate.')
        } else {
          handleGameOver('loss', 'Black won by checkmate.')
        }
      } else if (game.isDraw()) {
        handleGameOver('draw', 'Game drawn (stalemate, repetition, or insufficient material).')
      }
    }
  }

  // Handle game termination
  const handleGameOver = (outcome: 'win' | 'loss' | 'draw', resultText: string) => {
    setGameEnded(true)
    setGameResult(resultText)
    setShowPrompt(true)

    // Call callback to save result if logged in
    if (isLoggedIn && onGameSaved) {
      onGameSaved(outcome)
    }
  }

  const formatTime = (timeInSecs: number) => {
    const mins = Math.floor(timeInSecs / 60)
    const secs = timeInSecs % 60
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`
  }

  // Trigger Play Bot Mode
  const startBotGame = () => {
    if (!game) return
    if (moveTimerRef.current) clearTimeout(moveTimerRef.current)
    
    game.reset()
    setGameFen(game.fen())
    setMoveIndex(0)
    setActiveColor('w')
    setWhiteTime(300)
    setBlackTime(300)
    setGameEnded(false)
    setGameResult('')
    setShowPrompt(false)
    setMode('play_bot')
  }

  // Trigger Spectate Mode (starts/restarts Légal's Mate loop)
  const startSpectate = () => {
    if (!game) return
    if (moveTimerRef.current) clearTimeout(moveTimerRef.current)
    
    game.reset()
    setGameFen(game.fen())
    setMoveIndex(0)
    setActiveColor('w')
    setWhiteTime(300)
    setBlackTime(300)
    setGameEnded(false)
    setGameResult('')
    setShowPrompt(false)
    setMode('ambient')
  }

  // Resign Game
  const resignGame = () => {
    if (gameEnded) return
    handleGameOver('loss', 'White resigned. Black won.')
  }

  // Handle guest user move drops
  const onPieceDrop = ({ sourceSquare, targetSquare }: { sourceSquare: string; targetSquare: string | null }): boolean => {
    if (!game || mode !== 'play_bot' || activeColor !== 'w' || gameEnded) return false
    if (!targetSquare) return false

    try {
      const move = game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q' // Auto-promote to Queen for simplicity
      })

      if (move === null) return false

      setGameFen(game.fen())
      setActiveColor('b')
      checkGameStatus()
      return true
    } catch (e) {
      return false
    }
  }

  return (
    <div className="w-full flex flex-col gap-4 font-sans items-center">
      {/* Top Status Bar: Spectators / Active Mode */}
      <div className="w-full max-w-[440px] flex items-center justify-between px-1 text-xs text-text-muted uppercase tracking-wider font-mono">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              mode === 'play_bot' ? 'bg-amber-500' : 'bg-accent'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${
              mode === 'play_bot' ? 'bg-amber-500' : 'bg-accent'
            }`}></span>
          </span>
          <span className="text-foreground font-sans font-semibold">
            {mode === 'play_bot' ? 'Bot Challenge Active' : 'Live Spectate Loop'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <RiEyeLine className="w-3.5 h-3.5 text-text-muted" />
          <span className="font-mono">{spectators.toLocaleString()} watching</span>
        </div>
      </div>

      {/* Black Player Bar */}
      <div className="w-full max-w-[440px] flex items-center justify-between p-3 bg-surface border border-border rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg border border-border flex items-center justify-center bg-background/50">
            <RiUser3Line className="w-4 h-4 text-foreground/70" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-wide text-foreground">
              {mode === 'play_bot' ? 'Tactician_AI_Bot' : 'Alpha_Tactician'}
            </div>
            <div className="text-[10px] text-text-muted uppercase tracking-widest font-mono">
              Rating: {mode === 'play_bot' ? '1800' : '2480'}
            </div>
          </div>
        </div>
        <div 
          className={`px-3 py-1 rounded-md text-base font-bold font-mono tracking-widest border transition-colors ${
            activeColor === 'b' && !gameEnded
              ? 'bg-accent/10 border-accent text-accent' 
              : 'bg-background/40 border-border text-foreground/80'
          }`}
        >
          {formatTime(blackTime)}
        </div>
      </div>

      {/* Chessboard Box */}
      <div className="w-full max-w-[440px] aspect-square border border-border rounded-2xl overflow-hidden bg-surface p-1 relative">
        <Chessboard 
          options={{
            position: gameFen,
            allowDragging: mode === 'play_bot' && activeColor === 'w' && !gameEnded,
            boardOrientation: 'white',
            boardStyle: {
              borderRadius: '12px',
            },
            darkSquareStyle: { backgroundColor: '#474645' },
            lightSquareStyle: { backgroundColor: '#7a7876' },
            onPieceDrop: onPieceDrop
          }}
        />

        {/* Game Ended Prompt Overlay */}
        {gameEnded && showPrompt && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-6 z-10 rounded-2xl">
            <div className="bg-surface border border-border rounded-xl p-5 w-full max-w-xs flex flex-col items-center text-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-accent/15 border border-accent/25 flex items-center justify-center text-accent">
                <RiAwardLine className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold uppercase tracking-wide text-foreground">
                  Game Over
                </h4>
                <p className="text-xs text-text-muted mt-1 leading-normal font-body">
                  {gameResult}
                </p>
              </div>

              {!isLoggedIn ? (
                <div className="flex flex-col gap-2 w-full mt-1">
                  <div className="text-[10px] text-amber-500 font-medium font-body leading-tight mb-1">
                    Sign in to save this result and start your competitive streak records!
                  </div>
                  <Button variant="primary" onClick={onLoginTrigger} className="w-full text-xs py-2">
                    Login / Sign Up
                  </Button>
                  <Button variant="outline" onClick={() => setShowPrompt(false)} className="w-full text-xs py-2">
                    Dismiss
                  </Button>
                </div>
              ) : (
                <Button variant="primary" onClick={startSpectate} className="w-full text-xs mt-1">
                  Reset Board
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* White Player Bar */}
      <div className="w-full max-w-[440px] flex items-center justify-between p-3 bg-surface border border-border rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg border border-border flex items-center justify-center bg-background/50">
            <RiUser3Line className="w-4 h-4 text-foreground/70" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-wide text-foreground">
              {isLoggedIn && game?.header() ? 'You' : (mode === 'play_bot' ? 'Guest_Player' : 'Grandmaster_Bot')}
            </div>
            <div className="text-[10px] text-text-muted uppercase tracking-widest font-mono">
              Rating: {mode === 'play_bot' ? 'Unrated' : '2512'}
            </div>
          </div>
        </div>
        <div 
          className={`px-3 py-1 rounded-md text-base font-bold font-mono tracking-widest border transition-colors ${
            activeColor === 'w' && !gameEnded
              ? 'bg-accent/10 border-accent text-accent' 
              : 'bg-background/40 border-border text-foreground/80'
          }`}
        >
          {formatTime(whiteTime)}
        </div>
      </div>

      {/* Chessboard Mode Actions */}
      <div className="w-full max-w-[440px] flex gap-2 mt-2">
        {mode === 'play_bot' && !gameEnded ? (
          <Button 
            variant="outline" 
            onClick={resignGame}
            className="flex-grow py-2 text-xs uppercase tracking-wider font-bold h-10 border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
          >
            Resign
          </Button>
        ) : (
          <Button 
            variant="primary" 
            onClick={startBotGame}
            className="flex-grow py-2 text-xs uppercase tracking-wider font-bold h-10"
          >
            <RiPlayLine className="w-4 h-4 mr-1.5" /> Play Bot
          </Button>
        )}

        {isLoggedIn && (
          <Button 
            variant="outline"
            className="flex-grow py-2 text-xs uppercase tracking-wider font-bold h-10"
            onClick={() => alert('Matchmaking coming in Step 3')}
          >
            Play Online
          </Button>
        )}

        {mode !== 'ambient' && (
          <Button 
            variant="outline" 
            onClick={startSpectate}
            className="py-2 px-4 text-xs uppercase tracking-wider font-bold h-10"
            title="Return to Spectating Feed"
          >
            Spectate
          </Button>
        )}
      </div>
    </div>
  )
}
