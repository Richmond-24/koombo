import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Koombo',
  description: 'Contact Koombo for seller onboarding, buyer support, partnerships, and questions about the Koombo platform.',
  alternates: { canonical: '/contact' },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
