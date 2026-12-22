import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE_NAME}: ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    title: `${SITE_NAME}: ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
};

function Wordmark() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label={`${SITE_NAME} home`}>
      <span aria-hidden className="flex h-7 w-7 overflow-hidden rounded-md">
        <span className="h-full w-1/2 bg-brand" />
        <span className="h-full w-1/2 bg-rival" />
      </span>
      <span className="whitespace-nowrap text-base font-extrabold tracking-tight text-brand-deep sm:text-lg">{SITE_NAME}</span>
    </Link>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
            <Wordmark />
            <nav aria-label="Main" className="flex items-center gap-4 text-sm font-medium sm:gap-7 sm:text-[0.9375rem]">
              <Link href="/#comparisons" className="hover:text-brand">
                Comparisons
              </Link>
              <Link
                href="/#newsletter"
                className="rounded-lg bg-brand px-3.5 py-2 font-semibold text-white hover:bg-brand-deep"
              >
                Subscribe
              </Link>
            </nav>
          </div>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>

        <footer className="mt-24 border-t border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1fr_2fr]">
            <div>
              <Wordmark />
              <p className="mt-3 text-sm text-muted">{SITE_TAGLINE}.</p>
            </div>
            <div className="max-w-2xl text-sm leading-relaxed text-muted">
              <p>
                Some links on this site are affiliate links. If you buy through one, we may earn a
                commission, and you pay the same price. Prices and plans change often, so confirm
                the details on the vendor&rsquo;s own pricing page before you buy.
              </p>
              <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-medium text-ink">
                <Link href="/disclosure" className="underline underline-offset-4 hover:text-brand">
                  Disclosure and how comparisons are made
                </Link>
                <Link href="/terms" className="underline underline-offset-4 hover:text-brand">
                  Terms
                </Link>
                <Link href="/privacy" className="underline underline-offset-4 hover:text-brand">
                  Privacy
                </Link>
                <Link href="/media-kit" className="underline underline-offset-4 hover:text-brand">
                  Media kit
                </Link>
                <a href="/sitemap.xml" className="underline underline-offset-4 hover:text-brand">
                  Sitemap
                </a>
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
