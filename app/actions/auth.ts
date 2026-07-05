'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function sendOtp(email: string) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: 'Please enter a valid email address.' }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    })

    if (error) {
      const msg = error.message === '{}' 
        ? 'Failed to send verification code. Please check your Supabase Auth/SMTP configuration, email templates, or database triggers in the dashboard logs.' 
        : error.message
      return { success: false, error: msg }
    }

    return { success: true }
  } catch (err: any) {
    const msg = (!err.message || err.message === '{}') 
      ? 'Failed to connect to authentication server. Please check your network connection and Supabase dashboard logs.' 
      : err.message
    return { success: false, error: msg }
  }
}

export async function verifyOtp(email: string, token: string) {
  if (!email || !token || token.length !== 6) {
    return { success: false, error: 'Please enter the 6-digit code.' }
  }

  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })

    if (error) {
      const msg = error.message === '{}'
        ? 'Verification failed. Please check the code and your Supabase Auth logs.'
        : error.message
      return { success: false, error: msg }
    }

    const authUser = data.user
    if (!authUser) {
      return { success: false, error: 'Authentication failed. Please try again.' }
    }

    // Check if the user already has a profile in our public `users` table
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('username')
      .eq('id', authUser.id)
      .maybeSingle()

    // If no profile exists, the user is a new signup and must choose a username and get a Privy wallet
    const isNewUser = !profile

    return { success: true, isNewUser }
  } catch (err: any) {
    const msg = (!err.message || err.message === '{}')
      ? 'Verification failed. Please check your Supabase Auth logs.'
      : err.message
    return { success: false, error: msg }
  }
}

export async function logout() {
  try {
    const supabase = await createClient()
    await supabase.auth.signOut()
    revalidatePath('/')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to sign out.' }
  }
}
