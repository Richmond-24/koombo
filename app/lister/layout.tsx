import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sell with Koombo',
  description: 'Learn about the Koombo seller platform and prepare to list your Ghanaian or African business as vendor onboarding continues.',
  alternates: { canonical: '/lister' },
};

export default function ListerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
