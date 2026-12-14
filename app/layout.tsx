import type {Metadata} from 'next';
import {Space_Grotesk, JetBrains_Mono} from 'next/font/google';
import './globals.css'; // Global styles

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--font-grotesk',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-mono-face',
});

export const metadata: Metadata = {
  title: 'eqsvsall - Sistem Verifikasi Akun Alight Motion',
  description: 'Layanan verifikasi akun Alight Motion via magic link dengan antarmuka web modern dan aman.',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: 'eqsvsall - Sistem Verifikasi Akun Alight Motion',
    description: 'Layanan verifikasi akun Alight Motion via magic link dengan antarmuka web modern dan aman.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'eqsvsall - Sistem Verifikasi Akun Alight Motion',
    description: 'Layanan verifikasi akun Alight Motion via magic link dengan antarmuka web modern dan aman.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="id">
      <body suppressHydrationWarning className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} bg-[#f0ece2]`}>
        {children}
      </body>
    </html>
  );
}
