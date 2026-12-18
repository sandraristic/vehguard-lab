import { memo } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Monitor, Radio, Timer, SlidersHorizontal } from 'lucide-react';

import { keys, names, policies, signals } from '@/lib/telemetry/model';

const POLICY_ICONS = {
  connection: Radio,
  global: Timer,
  specific: SlidersHorizontal,
};

const styles = {
  section: {
    minWidth: 0,
    containerType: 'inline-size',
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    mb: '8px',

    '& h2': {
      m: 0,
    },
  },

  icon: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
  },

  description: {
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: 1.6,
    mb: '16px',
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '12px',

    '@container (max-width: 790px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  card: {
    minWidth: 0,
    overflow: 'hidden',
    border: '1px solid var(--edge)',
    borderRadius: '14px',
    backgroundColor: 'var(--surface-low)',
  },

  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minHeight: '58px',
    px: '14px',
    py: '10px',
    backgroundColor: 'var(--surface-high)',
    borderBottom: '1px solid var(--edge)',

    '& > svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },

    '& h3': {
      m: 0,
      fontSize: '14px',
      fontWeight: 700,
      color: 'var(--ink)',
    },
  },

  readings: {
    px: '12px',
    py: '4px',
  },

  reading: {
    minHeight: '43px',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: '8px',
    py: '8px',
    borderBottom: '1px solid var(--edge)',

    '&:last-of-type': {
      borderBottom: 0,
    },

    '& > span': {
      minWidth: 0,
      fontSize: '12px',
      lineHeight: 1.5,
      color: 'var(--muted)',
    },

    // The runner owns the measured element's text and className.
    '& > [data-research-cell]': {
      display: 'block',
      textAlign: 'right',
      fontSize: '12px',
      fontWeight: 650,
      fontVariantNumeric: 'tabular-nums',
      whiteSpace: 'nowrap',
      borderRadius: '6px',
      padding: '4px 7px',
      color: 'var(--muted)',
      backgroundColor: 'var(--surface-high)',
    },

    '& > .research-accepted': {
      color: 'var(--green)',
      backgroundColor: 'var(--green-bg)',
    },

    '& > .research-unavailable': {
      color: 'var(--amber)',
      backgroundColor: 'var(--amber-bg)',
    },
  },
};

export const LivePairedDisplays = memo(function LivePairedDisplays({ displayRef, cellId }) {
  return (
    <Box component="section" className="panel" sx={styles.section}>
      <Box sx={styles.heading}>
        <Box sx={styles.icon}>
          <Monitor size={18} aria-hidden="true" />
        </Box>

        <Typography component="h2" variant="inherit">
          Live paired displays
        </Typography>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        All three displays receive the same scheduled samples. Rejected values are marked as
        “Unavailable”. Keep this tab visible during the experiment.
      </Typography>

      <Box ref={displayRef} sx={styles.grid}>
        {policies.map((policy) => {
          const Icon = POLICY_ICONS[policy];

          return (
            <Box key={policy} sx={styles.card}>
              <Box sx={styles.cardHeader}>
                <Icon size={19} aria-hidden="true" />

                <Typography component="h3" variant="inherit">
                  {names[policy]}
                </Typography>
              </Box>

              <Box sx={styles.readings}>
                {keys.map((signal) => (
                  <Box key={signal} sx={styles.reading}>
                    <span>{signals[signal].label}</span>

                    <strong data-research-cell={cellId(policy, signal)}>Unavailable</strong>
                  </Box>
                ))}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
});
