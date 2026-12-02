import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Koombo Connectors',
  description: 'Invite sellers, track referral growth, and earn from successful seller sales.',
  alternates: { canonical: '/about/connectors' },
};

export default function ConnectorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
