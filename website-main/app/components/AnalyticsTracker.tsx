'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { extractUtmParams, trackAnalyticsEvent } from '@/lib/analytics';

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;

    const search = searchParams?.toString() ?? '';
    const fullPath = search ? `${pathname}?${search}` : pathname;

    if (lastPath.current === fullPath) return;
    lastPath.current = fullPath;

    trackAnalyticsEvent('page_view', {
      path: fullPath,
      title: typeof document !== 'undefined' ? document.title : undefined,
      referrer: typeof document !== 'undefined' ? document.referrer || undefined : undefined,
      ...extractUtmParams(searchParams),
    });
  }, [pathname, searchParams]);

  return null;
}
