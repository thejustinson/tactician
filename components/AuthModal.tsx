'use client'

import React, { useState, useEffect } from 'react'
import { RiCloseLine, RiMailLine, RiShieldKeyholeLine, RiUserAddLine, RiLoader4Line } from '@remixicon/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { OTPInput } from '@/components/OTPInput'
import { sendOtp, verifyOtp } from '@/app/actions/auth'
import { registerUsername } from '@/app/actions/signup'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  initialStep?: 'email' | 'onboarding'
  initialEmail?: string
}

export default function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  initialStep = 'email',
  initialEmail = ''
}: AuthModalProps) {
  const [step, setStep] = useState<'email' | 'verify' | 'onboarding'>(initialStep)
  const [email, setEmail] = useState(initialEmail)
  const [otp, setOtp] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cooldown, setCooldown] = useState(0)

  // Resend OTP cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(prev => prev - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [cooldown])

  // If initialStep updates externally (e.g. from LandingPage when user state updates)
  useEffect(() => {
    setStep(initialStep)
  }, [initialStep])

  if (!isOpen) return null

  // Step C is strictly modal: cannot dismiss
  const isDismissible = step !== 'onboarding'

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (isDismissible && e.target === e.currentTarget) {
      onClose()
    }
  }

  // STEP A: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    setError('')
    setLoading(true)

    try {
      const res = await sendOtp(email)
      if (res.success) {
        setStep('verify')
        setCooldown(30)
      } else {
        setError(res.error || 'Failed to send OTP. Please try again.')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  // STEP B: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length !== 6) return

    setError('')
    setLoading(true)

    try {
      const res = await verifyOtp(email, otp)
      if (res.success) {
        if (res.isNewUser) {
          setStep('onboarding')
        } else {
          // Returning user: completed
          onSuccess()
        }
      } else {
        setError(res.error || 'Verification failed.')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  // Resend OTP trigger
  const handleResendOtp = async () => {
    if (cooldown > 0 || !email) return
    setError('')
    setLoading(true)

    try {
      const res = await sendOtp(email)
      if (res.success) {
        setCooldown(30)
        setOtp('')
      } else {
        setError(res.error || 'Failed to resend code.')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  // STEP C: Choose Username & Create Account
  const handleOnboarding = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username) return

    setError('')
    setLoading(true)

    try {
      const res = await registerUsername(username)
      if (res.success) {
        onSuccess()
      } else {
        setError(res.error || 'Failed to save profile.')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div 
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 pt-safe pb-safe transition-opacity duration-300"
    >
      <div 
        className="w-full max-w-md bg-surface border border-border rounded-2xl flex flex-col p-6 md:p-8 relative overflow-hidden transition-all duration-200 transform scale-100"
      >
        {/* Header Close Button */}
        {isDismissible && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg border border-border text-foreground/50 hover:text-foreground hover:border-border-strong transition-all duration-150 cursor-pointer"
            aria-label="Close modal"
          >
            <RiCloseLine className="w-5 h-5" />
          </button>
        )}

        {/* STEP A: Email Input */}
        <div 
          className={`flex flex-col gap-5 ${
            step === 'email' ? 'opacity-100 scale-100 block' : 'opacity-0 scale-95 hidden'
          } transition-all duration-200`}
        >
          <div className="flex flex-col gap-2">
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <RiMailLine className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold tracking-wide uppercase text-foreground mt-2">
              Sign In or Register
            </h3>
            <p className="text-xs text-text-muted font-body leading-relaxed">
              Enter your email to receive a secure 6-digit OTP code. If you are new, this will start your registration.
            </p>
          </div>

          {error && (
            <div className="p-3 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg font-body leading-normal">
              {error}
            </div>
          )}

          <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
            <Button type="submit" className="w-full mt-2" isLoading={loading}>
              Continue
            </Button>
          </form>
        </div>

        {/* STEP B: Verification OTP */}
        <div 
          className={`flex flex-col gap-5 ${
            step === 'verify' ? 'opacity-100 scale-100 block' : 'opacity-0 scale-95 hidden'
          } transition-all duration-200`}
        >
          <div className="flex flex-col gap-2">
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <RiShieldKeyholeLine className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold tracking-wide uppercase text-foreground mt-2">
              Enter Code
            </h3>
            <p className="text-xs text-text-muted font-body leading-relaxed">
              We sent a 6-digit verification code to <span className="text-foreground/80 font-semibold">{email}</span>.
            </p>
          </div>

          {error && (
            <div className="p-3 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg font-body leading-normal">
              {error}
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-5">
            <OTPInput
              value={otp}
              onChange={setOtp}
              disabled={loading}
            />
            <Button 
              type="submit" 
              className="w-full mt-1" 
              isLoading={loading}
              disabled={otp.length !== 6}
            >
              Verify Code
            </Button>
          </form>

          <div className="flex justify-between items-center text-xs mt-1 border-t border-border pt-4">
            <button
              onClick={() => {
                setError('')
                setStep('email')
              }}
              disabled={loading}
              className="text-foreground/60 hover:text-foreground hover:underline transition-all cursor-pointer font-sans"
            >
              Change Email
            </button>
            
            {cooldown > 0 ? (
              <span className="text-text-muted font-mono uppercase tracking-wider">
                Resend in {cooldown}s
              </span>
            ) : (
              <button
                onClick={handleResendOtp}
                disabled={loading}
                className="text-accent hover:text-accent/80 hover:underline transition-all cursor-pointer font-sans font-semibold"
              >
                Resend Code
              </button>
            )}
          </div>
        </div>

        {/* STEP C: Onboarding Username */}
        <div 
          className={`flex flex-col gap-5 ${
            step === 'onboarding' ? 'opacity-100 scale-100 block' : 'opacity-0 scale-95 hidden'
          } transition-all duration-200`}
        >
          <div className="flex flex-col gap-2">
            <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <RiUserAddLine className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold tracking-wide uppercase text-foreground mt-2">
              Choose Username
            </h3>
            <p className="text-xs text-text-muted font-body leading-relaxed">
              Complete your profile setup. This username will represent you in chess matches. We will also auto-generate a secure Solana server wallet.
            </p>
          </div>

          {error && (
            <div className="p-3 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg font-body leading-normal">
              {error}
            </div>
          )}

          <form onSubmit={handleOnboarding} className="flex flex-col gap-4">
            <Input
              label="Username"
              type="text"
              placeholder="e.g. magnus_99"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              required
            />
            
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-2.5 py-4 border border-border bg-background/20 rounded-xl mt-2 font-sans">
                <RiLoader4Line className="w-6 h-6 text-accent animate-spin" />
                <div className="text-xs font-semibold text-foreground/80">
                  Creating secure Solana wallet...
                </div>
                <div className="text-[10px] text-text-muted font-body">
                  This takes about 5-8 seconds. Please do not close this window.
                </div>
              </div>
            ) : (
              <Button type="submit" className="w-full mt-2">
                Create Account & Wallet
              </Button>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
