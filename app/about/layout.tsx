import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Koombo',
  description: 'Learn how Koombo is building agentic social commerce in Africa and helping Ghanaian and African businesses connect with buyers.',
  alternates: { canonical: '/about' },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
