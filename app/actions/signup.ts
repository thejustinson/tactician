'use server'

import { createClient, createAdminClient } from '@/lib/supabase/server'
import { privy } from '@/lib/privy'
import { revalidatePath } from 'next/cache'

export async function registerUsername(username: string) {
  // Validate username format
  const cleanUsername = username.trim().toLowerCase()
  if (!cleanUsername || cleanUsername.length < 3 || cleanUsername.length > 15) {
    return { success: false, error: 'Username must be between 3 and 15 characters.' }
  }

  if (!/^[a-z0-9_]+$/.test(cleanUsername)) {
    return { success: false, error: 'Username can only contain lowercase letters, numbers, and underscores.' }
  }

  try {
    const supabase = await createClient()
    
    // Get currently authenticated auth user
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    if (authError || !authUser) {
      return { success: false, error: 'You must be logged in to choose a username.' }
    }

    if (!authUser.email) {
      return { success: false, error: 'Auth user email is missing.' }
    }

    const adminSupabase = createAdminClient()

    // Check if the user already has a profile
    const { data: existingProfile } = await adminSupabase
      .from('users')
      .select('id')
      .eq('id', authUser.id)
      .maybeSingle()

    if (existingProfile) {
      return { success: false, error: 'You have already registered.' }
    }

    // Check if the username is already taken
    const { data: takenUser, error: queryError } = await adminSupabase
      .from('users')
      .select('username')
      .eq('username', cleanUsername)
      .maybeSingle()

    if (takenUser) {
      return { success: false, error: 'This username is already taken.' }
    }

    // Step 4: Call Privy's Server SDK to create a server wallet for the user
    let wallet;
    try {
      wallet = await privy.wallets().create({
        chain_type: 'solana'
      })
    } catch (privyErr: any) {
      console.error('Privy Wallet Creation Error:', privyErr)
      return {
        success: false,
        error: 'Failed to create your server wallet. Please try again. Details: ' + (privyErr.message || String(privyErr))
      }
    }

    if (!wallet || !wallet.id || !wallet.address) {
      return { success: false, error: 'Invalid wallet returned from server wallet provider.' }
    }

    // Insert user record in public.users table (bypassing RLS since it is a secure server action)
    const { error: insertError } = await adminSupabase
      .from('users')
      .insert({
        id: authUser.id,
        username: cleanUsername,
        email: authUser.email,
        privy_wallet_id: wallet.id,
        wallet_address: wallet.address,
      })

    if (insertError) {
      console.error('Database Insert Error:', insertError)
      return { success: false, error: `Failed to save your profile: ${insertError.message}` }
    }

    revalidatePath('/')
    return { success: true }
  } catch (err: any) {
    console.error('Signup Action Error:', err)
    return { success: false, error: err.message || 'An unexpected error occurred during signup.' }
  }
}
