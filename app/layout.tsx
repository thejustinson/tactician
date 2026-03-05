import type { Metadata } from 'next';
import { Playfair_Display, Cormorant_Garamond, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: ['400', '700', '900'],
  variable: '--font-playfair',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: ['300', '400', '600'],
  variable: '--font-cormorant',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  style: ['normal'],
  weight: ['300', '400', '600'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'Tactician — Chess Puzzle Trainer',
  description: 'Chess Puzzle Trainer for pattern recognition',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${cormorant.variable} ${jetbrains.variable}`}>
      <body className={`${cormorant.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}
