import { PrivyClient } from '@privy-io/node';

if (!process.env.NEXT_PUBLIC_PRIVY_APP_ID || !process.env.PRIVY_APP_SECRET) {
  throw new Error('Privy environment variables NEXT_PUBLIC_PRIVY_APP_ID or PRIVY_APP_SECRET are missing.');
}

export const privy = new PrivyClient({
  appId: process.env.NEXT_PUBLIC_PRIVY_APP_ID,
  appSecret: process.env.PRIVY_APP_SECRET,
});
