import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Watch the Koombo Demo',
  description: 'Explore how Koombo is preparing to connect buyers, sellers, and AI-powered shopping experiences across Africa.',
  alternates: { canonical: '/watch-demo' },
};

export default function WatchDemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
