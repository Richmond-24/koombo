import type { Metadata } from 'next'
import KoomboHero from './components/KoomboHero'
import PartnerPage from './components/PartnerPage'
import Faq from './components/Faq'
import Banner from './components/Banner'
import FeaturedSection from './components/FeaturedSection'
import KoomboRider from './components/KoomboRider'
import KoomboConnector from './components/KoomboConnector'
import Display from './components/Display'
import Footer from './components/Footer'
import { defaultDescription, siteName, siteUrl } from '../lib/site'
import Add from './components/Add'

export const metadata: Metadata = {
  title: `${siteName} | Discover products & trusted sellers`,
  description: defaultDescription,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${siteName} | Discover products & trusted sellers`,
    description: defaultDescription,
    url: siteUrl,
    siteName,
    type: 'website',
    images: [{ url: `${siteUrl}/favicon-v2.png?v=20261122`, width: 500, height: 500, alt: `${siteName} favicon` }],
  },
}

export default function Home() {
  return (
    <main>
      <KoomboHero />
      <PartnerPage />
      <FeaturedSection />
      <Banner />
      <Add />
      <KoomboRider />
      <KoomboConnector />
      <Faq />
      <Display />
      <Footer />
    </main>
  )
}
