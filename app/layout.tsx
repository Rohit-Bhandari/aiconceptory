import type { Metadata } from 'next';
import { Provider } from '@/components/search/Provider';
import './global.css';
import 'katex/dist/katex.min.css';
import { Instrument_Sans, JetBrains_Mono } from 'next/font/google';
import { author, appName, siteUrl } from '@/lib/shared';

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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${appName}: ${tagline}`, template: `%s | ${appName}` },
  description,
  authors: [{ name: author.name, url: author.portfolio }],
  creator: author.name,
  openGraph: {
    type: 'website',
    siteName: appName, // title and text come from the page itself
  },
  twitter: {
    card: 'summary_large_image', // title and text come from the page itself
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
