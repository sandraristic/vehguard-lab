import { useEffect, useLayoutEffect, useState, useRef, useCallback, useMemo } from 'react';

import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import CssBaseline from '@mui/material/CssBaseline';
import Tooltip from '@mui/material/Tooltip';

import { ThemeProvider, StyledEngineProvider } from '@mui/material/styles';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { store } from '@/stores/telemetryStore';

import { makeTheme } from '@/config/theme';
import { navItems, pageMeta, pagePaths } from '@/config/navigation';

import { ThemeSwitch } from '@/components/common/ThemeSwitch';
import { MenuButton } from '@/components/common/MenuButton';
import { AppErrorBoundary } from '@/components/common/AppErrorBoundary';

import { SectionIntro } from '@/components/workspace/SectionIntro';
import { SimulatorStatus } from '@/components/workspace/SimulatorStatus';

const STORAGE_KEYS = {
  appearance: 'vehguard-appearance',
  sidebarCollapsed: 'vehguard-sidebar-collapsed',
};

const TELEMETRY_TICK_INTERVAL = 50;
const DEMO_DURATION_MS = 12000;
const DEFAULT_GLOBAL_TIMEOUT_MS = 1500;

const PAGES_WITHOUT_INTRO = ['guide', 'command', 'about'];

const getInitialAppearance = () => {
  if (typeof window === 'undefined') {
    return 'light';
  }

  try {
    const value = window.localStorage.getItem(STORAGE_KEYS.appearance);

    if (value === 'light' || value === 'dark') {
      return value;
    }
  } catch {
    // Storage unavailable.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const getInitialSidebarState = () => {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    return window.localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === 'true';
  } catch {
    return false;
  }
};

const App = ({ appearance, onAppearance, Component, pageProps, page }) => {
  const router = useRouter();

  const busyRef = useRef(false);
  const currentEntry = useRef(null);

  const [researchBusy, setResearchBusy] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialSidebarState);

  const [policy, setPolicy] = useState('specific');
  const [fault, setFault] = useState('silence');
  const [target, setTarget] = useState('speed');
  const [globalMs, setGlobalMs] = useState(DEFAULT_GLOBAL_TIMEOUT_MS);

  const meta = pageMeta[page];

  const showSectionIntro = !PAGES_WITHOUT_INTRO.includes(page);

  const sidebarToggleLabel = sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar';

  const sidebarTooltip = researchBusy ? 'Layout locked during experiment' : sidebarToggleLabel;

  const onBusyChange = useCallback((busy) => {
    busyRef.current = busy;
    setResearchBusy(busy);
  }, []);

  const navigate = useCallback(
    (id) => {
      if (!busyRef.current && pagePaths[id]) {
        void router.push(pagePaths[id]);
      }
    },
    [router],
  );

  useEffect(() => {
    const rememberCurrentEntry = () => {
      currentEntry.current = {
        state: window.history.state,
        url: window.location.href,
      };
    };

    const handleBeforePopState = () => {
      if (!busyRef.current) {
        return true;
      }

      const entry = currentEntry.current;

      if (entry) {
        window.history.pushState(entry.state, '', entry.url);
      }

      return false;
    };

    const guardNavigation = (url) => {
      if (!busyRef.current) {
        return;
      }

      const error = Object.assign(new Error('Navigation locked during experiment'), {
        cancelled: true,
      });

      router.events.emit('routeChangeError', error, url, {
        shallow: false,
      });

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

  useLayoutEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });

    document.getElementById('main-content')?.scrollTo({
      top: 0,
      behavior: 'auto',
    });
  }, [page]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, String(sidebarCollapsed));
    } catch {
      // Storage unavailable.
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    store.connect();

    const timer = window.setInterval(() => {
      store.tick();
    }, TELEMETRY_TICK_INTERVAL);

    return () => {
      window.clearInterval(timer);
      store.socket?.close();
    };
  }, []);

  const handleToggleSidebar = () => {
    setSidebarCollapsed((value) => !value);
  };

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

      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Box
        component="aside"
        id="workspace-sidebar"
        className={`workspace-sidebar${sidebarCollapsed ? ' is-collapsed' : ''}`}
        aria-label="VehGuard workspace"
      >
        <Box className="brand-panel">
          <Box
            component={researchBusy ? 'span' : Link}
            {...(researchBusy ? { 'aria-disabled': true } : { href: '/' })}
            className="brand-mark"
          >
            <img src="/vehguard.svg" alt="VehGuard logo" />
          </Box>

          <Box className="brand-copy">
            <Box className="brand-title">VehGuard Lab</Box>

            <Box className="brand-subtitle">Vehicle telemetry research</Box>
          </Box>
        </Box>

        <Box className="navlabel">WORKSPACE</Box>

        <Box component="nav" className="nav-stack" aria-label="Main navigation">
          {navItems.map((item) => (
            <MenuButton
              key={item.id}
              item={item}
              active={page === item.id}
              disabled={researchBusy}
              href={pagePaths[item.id]}
            />
          ))}
        </Box>

        <SimulatorStatus researchBusy={researchBusy} />

        <Box className="workspace-version">
          <span className="version-copy">VehGuard Lab</span>
        </Box>
      </Box>

      <Box component="main" id="main-content" tabIndex={-1}>
        <Box component="header" className="workspace-topbar">
          <Box className="workspace-heading">
            <Tooltip title={sidebarTooltip}>
              <span className="sidebar-toggle-wrap">
                <ButtonBase
                  disableRipple
                  type="button"
                  className="sidebar-toggle"
                  aria-label={sidebarToggleLabel}
                  aria-expanded={!sidebarCollapsed}
                  aria-controls="workspace-sidebar"
                  disabled={researchBusy}
                  onClick={handleToggleSidebar}
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen size={21} aria-hidden="true" />
                  ) : (
                    <PanelLeftClose size={21} aria-hidden="true" />
                  )}
                </ButtonBase>
              </span>
            </Tooltip>

            <Box className="workspace-heading-copy">
              <Box className="eyebrow">AUTOMOTIVE TELEMETRY / RESEARCH</Box>

              <Typography component="h1" variant="inherit" className="title">
                {meta.title}
              </Typography>
            </Box>
          </Box>

          <ThemeSwitch appearance={appearance} onChange={onAppearance} disabled={researchBusy} />
        </Box>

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

const Root = ({ Component, pageProps, page }) => {
  const [appearance, setAppearance] = useState(getInitialAppearance);

  const theme = useMemo(() => makeTheme(appearance), [appearance]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = appearance;
  }, [appearance]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.appearance, appearance);
    } catch {
      // Storage unavailable.
    }
  }, [appearance]);

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        <AppErrorBoundary>
          <App
            appearance={appearance}
            onAppearance={setAppearance}
            Component={Component}
            pageProps={pageProps}
            page={page}
          />
        </AppErrorBoundary>
      </ThemeProvider>
    </StyledEngineProvider>
  );
};

export default Root;
