import type { Metadata, Viewport } from 'next'
import { Outfit } from 'next/font/google'
import ShuriChatButton from './components/ShuriChatButton'
import ScrollReveal from './components/ScrollReveal'
import { CookieConsentProvider } from './components/cookies/CookieConsentProvider'
import CookieConsentBanner from './components/cookies/CookieConsentBanner'
import CookiePreferencesModal from './components/cookies/CookiePreferencesModal'
import AuthPopupProvider from './components/AuthPopupProvider'
import SellerFlyerPopup from './components/SellerFlyerPopup'
import { defaultDescription, defaultKeywords, siteName, siteUrl } from '../lib/site'
import './globals.css'

const featuredFont = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-featured',
})

const seoTitle = 'Koombo — AI-Powered Social Commerce'

const seoDescription =
  'Discover Koombo, an AI-powered social commerce platform redefining how people discover products, connect with sellers, and experience the future of agentic commerce.'

const keywords = [
  ...defaultKeywords,
  'Koombo',
  'Koombo app',
  'AI-powered social commerce',
  'social commerce platform',
  'agentic commerce',
  'AI-powered commerce',
  'intelligent online shopping',
  'smart product discovery',
  'digital commerce platform',
  'online marketplace',
  'social shopping',
  'discover products online',
  'connect buyers and sellers',
  'next generation commerce',
  'AI shopping experience',
  'online selling platform',
  'digital marketplace',
  'future of commerce',
  'Koombo Ghana',
  'social commerce Ghana',
  'social commerce Africa',
  'African digital commerce',
]

// Structured data for search engines
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: siteName,
  alternateName: ['Koombo', 'Koombo Technologies'],
  url: siteUrl,
  logo: `${siteUrl}/favicon-v2.png?v=20261122`,
  description: seoDescription,
  areaServed: [
    {
      '@type': 'Country',
      name: 'Ghana',
    },
    {
      '@type': 'Continent',
      name: 'Africa',
    },
    {
      '@type': 'Place',
      name: 'Worldwide',
    },
  ],
  knowsAbout: [
    'Social commerce',
    'Agentic commerce',
    'Artificial intelligence',
    'AI-powered product discovery',
    'Digital marketplaces',
    'Online shopping',
    'Buyer and seller connectivity',
    'Digital commerce',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    availableLanguage: ['English'],
    email: 'hello@koombo.app',
    telephone: '+233531190274',
  },
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: siteName,
  alternateName: 'Koombo',
  url: siteUrl,
  description: seoDescription,
  inLanguage: 'en',
}

// Safely serialize structured data to prevent script injection
const jsonLd = JSON.stringify([organizationSchema, websiteSchema]).replace(
  /</g,
  '\\u003c'
)

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: seoTitle,
    template: `%s | ${siteName}`,
  },

  description: seoDescription,

  applicationName: siteName,

  keywords,

  category: 'Technology',

  authors: [{ name: 'Koombo' }],

  creator: 'Koombo',

  publisher: 'Koombo',

  formatDetection: {
    telephone: true,
    email: true,
    address: false,
  },

  icons: {
    icon: [
      { url: '/favicon-v2.ico?v=20261122', type: 'image/x-icon' },
      { url: '/favicon-v2.png?v=20261122', type: 'image/png', sizes: '500x500' },
    ],
    shortcut: '/favicon-v2.ico?v=20261122',
    apple: '/apple-icon.png?v=20261122',
  },

  openGraph: {
    title: seoTitle,
    description: seoDescription,
    url: siteUrl,
    siteName,
    locale: 'en',
    type: 'website',
    images: [
      {
        url: `${siteUrl}/favicon-v2.png?v=20261122`,
        width: 1200,
        height: 630,
        alt: 'Koombo — AI-Powered Social Commerce Platform',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: seoTitle,
    description: seoDescription,
    images: [`${siteUrl}/favicon-v2.png?v=20261122`],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export const viewport: Viewport = {
  themeColor: '#5420A8',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={featuredFont.variable}>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd,
          }}
        />

        <CookieConsentProvider>
          <ScrollReveal />

          {children}

          <SellerFlyerPopup />

          <AuthPopupProvider />

          <CookieConsentBanner />
          <CookiePreferencesModal />

          <ShuriChatButton />
        </CookieConsentProvider>
      </body>
    </html>
  )
}
