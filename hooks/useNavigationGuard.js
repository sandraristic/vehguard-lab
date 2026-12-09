import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';

import { pagePaths } from '@/config/navigation';

export const useNavigationGuard = () => {
  const router = useRouter();
  const [researchBusy, setResearchBusy] = useState(false);
  const busyRef = useRef(false);
  const currentEntry = useRef(null);

  const onBusyChange = useCallback((busy) => {
    busyRef.current = busy;
    setResearchBusy(busy);
  }, []);

  const navigate = useCallback((id) => {
    if (!busyRef.current && pagePaths[id]) {
      void router.push(pagePaths[id]);
    }
  }, [router]);

  useEffect(() => {
    const rememberCurrentEntry = () => {
      currentEntry.current = {
        state: window.history.state,
        url: window.location.href,
      };
    };

    const handleBeforePopState = () => {
      if (!busyRef.current) return true;

      const entry = currentEntry.current;
      if (entry) window.history.pushState(entry.state, '', entry.url);
      return false;
    };

    const guardNavigation = (url) => {
      if (!busyRef.current) return;

      const error = Object.assign(
        new Error('Navigation locked during experiment'),
        { cancelled: true },
      );

      router.events.emit('routeChangeError', error, url, { shallow: false });
      throw error;
    };

    rememberCurrentEntry();
    router.beforePopState(handleBeforePopState);
    router.events.on('routeChangeStart', guardNavigation);
    router.events.on('routeChangeComplete', rememberCurrentEntry);

    return () => {
      router.beforePopState(() => true);
      router.events.off('routeChangeStart', guardNavigation);
      router.events.off('routeChangeComplete', rememberCurrentEntry);
    };
  }, [router]);

  return { researchBusy, onBusyChange, navigate };
};
