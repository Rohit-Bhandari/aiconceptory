import type { Metadata } from 'next';
import { Provider } from '@/components/search/Provider';
import './global.css';
import 'katex/dist/katex.min.css';
import { Instrument_Sans, JetBrains_Mono } from 'next/font/google';
import { appName } from '@/lib/shared';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const description = 'A structured journey to understand, build and master artificial intelligence.';
const tagline = 'From zero to AI engineer.';

// Set NEXT_PUBLIC_SITE_URL once the site has a public address.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: `${appName}: ${tagline}`, template: `%s | ${appName}` },
  description,
  openGraph: {
    type: 'website',
    siteName: appName,
    title: `${appName}: ${tagline}`,
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${appName}: ${tagline}`,
    description,
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
