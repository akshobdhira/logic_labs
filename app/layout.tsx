import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import AnomalyAlert from '@/components/AnomalyAlert';
import WeatherBar from '@/components/WeatherBar';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'CampusCarbon — Alliance University',
  description: 'Energy waste monitoring and AI-powered sustainability platform',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body style={{ background: '#0F172A', color: 'white', minHeight: '100vh' }}>
        <nav
          className="sticky top-0 z-50"
          style={{ background: '#1E293B', borderBottom: '1px solid #334155' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link
                href="/"
                className="text-xl font-bold text-white hover:text-blue-400 transition-colors"
              >
                ⚡ CampusCarbon
              </Link>
              <div className="hidden md:flex items-center gap-8">
                {[
                  { href: '/', label: 'Dashboard' },
                  { href: '/map', label: 'Campus Map' },
                  { href: '/whatif', label: 'What-If' },
                  { href: '/copilot', label: 'Copilot' },
                ].map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className="text-gray-300 hover:text-white text-sm font-medium transition-colors"
                  >
                    {label}
                  </Link>
                ))}
              </div>
              <div className="flex md:hidden items-center gap-4 text-xs">
                <Link href="/" className="text-gray-300 hover:text-white">Home</Link>
                <Link href="/map" className="text-gray-300 hover:text-white">Map</Link>
                <Link href="/whatif" className="text-gray-300 hover:text-white">What-If</Link>
                <Link href="/copilot" className="text-gray-300 hover:text-white">AI</Link>
              </div>
            </div>
          </div>
        </nav>
        <AnomalyAlert />
        <WeatherBar />
        <main>{children}</main>
      </body>
    </html>
  );
}
