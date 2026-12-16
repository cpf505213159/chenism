import type { Metadata } from 'next';
import { UnlockForm } from './UnlockForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '访问验证',
  robots: { index: false, follow: false },
};

export default async function UnlockPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const raw = typeof params.next === 'string' ? params.next : '/';
  const next = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';

  return <UnlockForm next={next} />;
}
