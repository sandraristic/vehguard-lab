import { useEffect, useLayoutEffect, useState } from 'react';
import Head from 'next/head';

import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import useMediaQuery from '@mui/material/useMediaQuery';

import { WorkspaceSidebar } from '@/components/workspace/WorkspaceSidebar';
import { WorkspaceHeader } from '@/components/workspace/WorkspaceHeader';
import { SectionIntro } from '@/components/workspace/SectionIntro';
import { pageMeta } from '@/config/navigation';
import { useNavigationGuard } from '@/hooks/useNavigationGuard';
import { useSidebar } from '@/hooks/useSidebar';
import { store } from '@/stores/telemetryStore';

const TELEMETRY_TICK_INTERVAL = 50;
const DEMO_DURATION_MS = 12000;
const DEFAULT_GLOBAL_TIMEOUT_MS = 1500;
const PAGES_WITHOUT_INTRO = ['guide', 'command', 'about'];

export const WorkspaceLayout = ({ appearance, onAppearance, Component, pageProps, page }) => {
  const { researchBusy, onBusyChange, navigate } = useNavigationGuard();
  const { sidebarCollapsed, toggleSidebar } = useSidebar();
  const isMobile = useMediaQuery('(max-width: 900px)', { noSsr: true });
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const openMobileMenu = () => {
    if (!researchBusy) setMobileMenuOpen(true);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [page, isMobile, researchBusy]);

  const [policy, setPolicy] = useState('specific');
  const [fault, setFault] = useState('silence');
  const [target, setTarget] = useState('speed');
  const [globalMs, setGlobalMs] = useState(DEFAULT_GLOBAL_TIMEOUT_MS);

  const meta = pageMeta[page];
  const showSectionIntro = !PAGES_WITHOUT_INTRO.includes(page);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'auto' });
  }, [page]);

  useEffect(() => {
    store.connect();
    const timer = window.setInterval(() => store.tick(), TELEMETRY_TICK_INTERVAL);

    return () => {
      window.clearInterval(timer);
      store.socket?.close();
    };
  }, []);

  const startDemo = () => {
    navigate('cockpit');
    setTarget('speed');
    setFault('silence');
    setPolicy('connection');
  };

  const injectDemo = () => {
    startDemo();
    store.inject('silence', 'speed', DEMO_DURATION_MS);
  };

  return (
    <>
      <Head>
        <title>{meta.title} | VehGuard Lab</title>
      </Head>

      <a className="skip-link" href="#main-content">Skip to main content</a>

      {isMobile ? (
        <Drawer
          anchor="left"
          variant="temporary"
          open={mobileMenuOpen && !researchBusy}
          onClose={closeMobileMenu}
          transitionDuration={reduceMotion ? 0 : undefined}
          slotProps={{
            paper: {
              className: 'mobile-workspace-drawer',
              id: 'mobile-workspace-menu',
              role: 'dialog',
              'aria-modal': true,
              'aria-label': 'Workspace navigation',
            },
          }}
        >
          <WorkspaceSidebar
            page={page}
            researchBusy={researchBusy}
            sidebarCollapsed={false}
            onClose={closeMobileMenu}
          />
        </Drawer>
      ) : (
        <WorkspaceSidebar
          page={page}
          researchBusy={researchBusy}
          sidebarCollapsed={sidebarCollapsed}
        />
      )}

      <Box component="main" id="main-content" tabIndex={-1}>
        <WorkspaceHeader
          title={meta.title}
          appearance={appearance}
          onAppearance={onAppearance}
          researchBusy={researchBusy}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={toggleSidebar}
          isMobile={isMobile}
          mobileMenuOpen={mobileMenuOpen && !researchBusy}
          onOpenMobileMenu={openMobileMenu}
        />

        {showSectionIntro && <SectionIntro key={page} page={page} />}

        <Component
          {...pageProps}
          workspace={{
            store,
            navigate,
            policy,
            setPolicy,
            fault,
            setFault,
            target,
            setTarget,
            globalMs,
            setGlobalMs,
            injectDemo,
            onBusyChange,
          }}
        />
      </Box>
    </>
  );
};
