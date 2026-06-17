import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/providers';

const plusJakartaSans = Plus_Jakarta_Sans({ 
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Brainnetic Portal',
  description: 'Manage, collaborate, and train in a secure admin space.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`h-full ${plusJakartaSans.variable}`}>
      <body className={`${plusJakartaSans.className} h-full antialiased text-slate-900 bg-slate-50 dark:bg-slate-950 dark:text-slate-50`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
