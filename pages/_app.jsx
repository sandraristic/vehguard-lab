import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/rajdhani/600.css';

import '@/styles/globals.css';
import '@/styles/theme.css';
import '@/styles/workspace-layout.css';
import '@/styles/archive.css';
import '@/styles/workspace-components.css';
import '@/styles/simulator.css';

import dynamic from 'next/dynamic';
import Head from 'next/head';

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

const WorkspaceLoader = () => (
  <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center">
    <CircularProgress aria-label="Loading workspace" />
  </Box>
);

const Workspace = dynamic(() => import('@/components/workspace/Root'), {
  ssr: false,
  loading: WorkspaceLoader,
});

const App = ({ Component, pageProps }) => {
  const workspacePage = Component.workspacePage;

  return (
    <>
      <Head>
        <title>VehGuard Lab</title>

        <meta name="viewport" content="width=device-width, initial-scale=1" />

        <link rel="icon" type="image/svg+xml" href="/vehguard.svg" />
      </Head>

      {workspacePage ? (
        <Box id="root">
          <Workspace Component={Component} pageProps={pageProps} page={workspacePage} />
        </Box>
      ) : (
        <Component {...pageProps} />
      )}
    </>
  );
};

export default App;
