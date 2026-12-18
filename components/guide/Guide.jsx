import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';

import { Panel } from '@/components/common/Panel';

import {
  ArrowRight,
  Play
} from 'lucide-react';

import { TelemetryFlow } from '@/components/guide/TelemetryFlow';

const styles = {
  hero: {
    padding: 'clamp(20px, 2.5vw, 34px)',
    overflow: 'hidden',
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  dot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: 'var(--accent)',
    boxShadow: '0 0 10px var(--accent)',
    flexShrink: 0,
  },

  title: {
    fontSize: 'clamp(24px, 2.5vw, 36px)',
    fontWeight: 700,
    lineHeight: '1.22',
    letterSpacing: '-0.035em',
    margin: '0 0 14px',
  },

  highlight: {
    color: 'var(--accent)',
  },

  description: {
    maxWidth: '780px',
    fontSize: '14px',
    lineHeight: '1.75',
    margin: '0',
    color: 'var(--muted)',
  },

  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '22px',

    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'stretch',

      '& > button, & > span': {
        width: '100%',
      },
    },
  },
};

export function Guide({ onDemo, onCockpit, onDrive }) {
  return (
    <>
      <Panel sx={styles.hero}>
        <Box className="eyebrow" sx={styles.eyebrow}>
          <Box component="span" sx={styles.dot} />
          INTERACTIVE RESEARCH SIMULATOR · LOCAL SYNTHETIC TELEMETRY
        </Box>

        <Typography component="h1" variant="inherit" sx={styles.title}>
          Explore{' '}
          <Box component="span" sx={styles.highlight}>
            telemetry freshness
          </Box>
        </Typography>

        <Typography component="p" variant="inherit" sx={styles.description}>
          Follow a simulated vehicle measurement from source to dashboard. Explore communication
          faults and compare monitoring policies.
        </Typography>

        <Box sx={styles.actions}>
          <Tooltip title="Launches the quickest end-to-end demonstration for first-time users.">
            <Button variant="contained" startIcon={<Play size={15} />} onClick={onDemo}>
              Start guided demo
            </Button>
          </Tooltip>

          <Button endIcon={<ArrowRight size={16} />} onClick={onCockpit}>
            Explore live cockpit
          </Button>

          <Button variant="outlined" onClick={onDrive}>
            Open security laboratory
          </Button>
        </Box>

        <TelemetryFlow />
      </Panel>
    </>
  );
}
