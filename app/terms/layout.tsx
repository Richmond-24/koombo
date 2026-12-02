import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Review the terms that apply to using Koombo, interacting with sellers, creating listings, and participating in the marketplace.',
  alternates: { canonical: '/terms' },
  robots: { index: true, follow: true },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
