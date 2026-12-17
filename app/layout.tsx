import type { Metadata } from 'next';
import '@fontsource-variable/fredoka';
import '@fontsource/mali/thai-400.css';
import '@fontsource/mali/thai-700.css';
import Link from 'next/link';
import { Floaters } from '@/components/Party';
import './globals.css';

export const metadata: Metadata = { title: 'Agilent Staff Party 2026', description: 'Register, vote and watch the leaderboard' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Floaters />
        <nav className="flex flex-wrap items-center gap-2 px-4 py-3 text-sm font-semibold">
          <span className="mr-auto text-lg font-bold text-pink-700">
            <span aria-hidden className="animate-wiggle mr-1 inline-block">🪩</span>
            <span className="max-sm:hidden">Agilent </span>Staff Party 2026
          </span>
          {[['/', 'Vote'], ['/register', 'Join'], ['/dashboard', 'Scores'], ['/showcase', 'Show']].map(([href, label]) => (
            <Link key={href} href={href} className={`${href === '/showcase' ? 'max-sm:hidden ' : ''}rounded-full bg-white/80 px-3 py-1.5 transition-transform hover:-translate-y-0.5 hover:-rotate-3 hover:bg-amber-200`}>{label}</Link>
          ))}
        </nav>
        {children}
      </body>
    </html>
  );
}
