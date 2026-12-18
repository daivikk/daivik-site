import type { Metadata } from 'next';

const meta: { [slug: string]: Metadata } = {
  visx: {
    title: 'VisX: Do AI Scientists Need Visualization?',
    description: 'We gave AI agents the same experimental results as tables and as plots, and watched what they did next.',
    openGraph: { images: ['https://daivik-site.vercel.app/visx-og.png'] },
    twitter: { card: 'summary_large_image', images: ['https://daivik-site.vercel.app/visx-og.png'] },
  },
};

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return meta[params.slug] || {};
}

export default function PostLayout({ children }: { children: React.ReactNode }) {
  return children;
}
