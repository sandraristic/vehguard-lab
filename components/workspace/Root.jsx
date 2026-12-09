import { useMemo } from 'react';

import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, StyledEngineProvider } from '@mui/material/styles';

import { AppErrorBoundary } from '@/components/common/AppErrorBoundary';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';
import { makeTheme } from '@/config/theme';
import { useAppearance } from '@/hooks/useAppearance';

const Root = ({ Component, pageProps, page }) => {
  const { appearance, setAppearance } = useAppearance();
  const theme = useMemo(() => makeTheme(appearance), [appearance]);

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />

        <AppErrorBoundary>
          <WorkspaceLayout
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
