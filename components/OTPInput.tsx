'use client'

import React, { useRef, useState, useEffect } from 'react'

interface OTPInputProps {
  value: string
  onChange: (otp: string) => void
  disabled?: boolean
}

export function OTPInput({ value, onChange, disabled }: OTPInputProps) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  // Keep internal digits in sync with parent value if changed externally
  useEffect(() => {
    if (value.length === 6) {
      setDigits(value.split(''))
    } else if (value === '') {
      setDigits(Array(6).fill(''))
    }
  }, [value])

  const triggerChange = (newDigits: string[]) => {
    setDigits(newDigits)
    onChange(newDigits.join(''))
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const val = e.target.value
    if (!val) return

    const lastChar = val[val.length - 1]
    if (!/^[0-9]$/.test(lastChar)) return // Enforce numeric only

    const newDigits = [...digits]
    newDigits[index] = lastChar
    triggerChange(newDigits)

    // Auto-advance
    if (index < 5) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      const newDigits = [...digits]
      
      if (digits[index] !== '') {
        // Clear current value
        newDigits[index] = ''
        triggerChange(newDigits)
      } else if (index > 0) {
        // Clear previous value and move focus back
        newDigits[index - 1] = ''
        triggerChange(newDigits)
        inputsRef.current[index - 1]?.focus()
      }
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (disabled) return

    const pastedText = e.clipboardData.getData('text')
    // Extract first 6 digits
    const numericText = pastedText.replace(/[^0-9]/g, '').slice(0, 6)
    
    if (numericText.length === 0) return

    const newDigits = [...digits]
    for (let i = 0; i < 6; i++) {
      if (i < numericText.length) {
        newDigits[i] = numericText[i]
      }
    }
    triggerChange(newDigits)

    // Focus the appropriate input after paste
    const focusIndex = Math.min(numericText.length, 5)
    inputsRef.current[focusIndex]?.focus()
  }

  return (
    <div className="flex justify-center gap-3 md:gap-4 w-full max-w-sm mx-auto" onPaste={handlePaste}>
      {Array(6)
        .fill(null)
        .map((_, index) => (
          <input
            key={index}
            ref={(el) => {
              inputsRef.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6} // allow paste on any box but capture on container
            value={digits[index]}
            disabled={disabled}
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold rounded-lg border border-border bg-background/10 text-foreground focus:outline-none focus:border-accent focus:ring-0 transition-all duration-150 disabled:opacity-50 font-sans"
          />
        ))}
    </div>
  )
}
