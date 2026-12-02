import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shop on Koombo',
  description: 'Browse approved products and discover local sellers through the Koombo marketplace as the platform prepares for wider availability.',
  alternates: { canonical: '/shop' },
  robots: { index: false, follow: true },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
