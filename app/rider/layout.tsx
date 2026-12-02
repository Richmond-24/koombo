import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Become a Koombo Delivery Partner',
  description: 'Discover Koombo’s delivery partner concept and register your interest in delivering for local vendors and shoppers.',
  alternates: { canonical: '/rider' },
};

export default function RiderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
