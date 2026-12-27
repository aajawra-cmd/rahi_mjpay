'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SessionGuard() {
  const router = useRouter();

  useEffect(() => {
    let stopped = false;

    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/session-check', {
          cache: 'no-store',
        });
        if (!stopped && res.status === 401) {
          router.replace('/login?reason=session_replaced');
          router.refresh();
        }
      } catch {
        // Temporary offline — ignore until next tick
      }
    };

    const interval = setInterval(checkSession, 20000);
    const onFocus = () => checkSession();
    window.addEventListener('focus', onFocus);

    return () => {
      stopped = true;
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [router]);

  return null;
}