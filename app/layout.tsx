import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = { title: 'Agilent Staff Party 2026', description: 'Register, vote and watch the leaderboard' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-white/10 px-4 py-3 text-sm">
          <span className="mr-auto font-bold text-amber-300"><span className="max-sm:hidden">Agilent </span>Staff Party 2026</span>
          <Link href="/">Vote</Link>
          <Link href="/register">Register</Link>
          <Link href="/dashboard">Leaderboard</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
