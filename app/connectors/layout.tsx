import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Become a Koombo Connector',
  description: 'Join the Koombo Connector programme to introduce vendors and share products through referral links.',
  alternates: { canonical: '/connectors' },
};

export default function ConnectorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
