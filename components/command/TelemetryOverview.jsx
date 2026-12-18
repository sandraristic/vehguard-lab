import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import LinearProgress from '@mui/material/LinearProgress';

import { Panel } from '@/components/common/Panel';

import {
  Activity,
  Gauge,
  CircleDot,
  TrendingUp,
  ShieldCheck,
  BatteryCharging,
  Thermometer,
  Route,
} from 'lucide-react';

import { keys, signals, valid } from '@/lib/telemetry/model';

const AGE_REFRESH_INTERVAL = 500;
const GLOBAL_TIMEOUT_MS = 1500;
const SIGNAL_PERIOD_MULTIPLIER = 3;

const SIGNAL_ICONS = {
  'Vehicle speed': Gauge,
  'Steering angle': CircleDot,
  Acceleration: TrendingUp,
  'Driving assistance': ShieldCheck,
  'Battery charge': BatteryCharging,
  'Battery temperature': Thermometer,
  'Estimated range': Route,
};

const readSignalAges = (store) =>
  keys.map((key) => {
    const sample = store?.snapshot?.[key];

    return sample ? Math.max(0, store.now - sample.sourceMs) : null;
  });

const styles = {
  root: {
    minWidth: 0,
    padding: 'clamp(16px, 2vw, 24px)',
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '12px',
  },

  headingCopy: {
    minWidth: 0,
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    marginBottom: '5px',

    '& svg': {
      color: 'var(--accent)',
    },
  },

  title: {
    lineHeight: 1.35,
    color: 'var(--ink)',
    fontSize: '20px',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    margin: '0',
  },

  summary: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    flexShrink: 0,
    gap: '4px',
  },

  summaryValue: {
    fontSize: '26px',
    fontWeight: 700,
    letterSpacing: '-0.04em',
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',

    '@media (max-width: 600px)': {
      fontSize: '22px',
    },
  },

  summaryLabel: {
    color: 'var(--muted)',
    fontSize: '10px',
    whiteSpace: 'nowrap',
  },

  description: {
    marginTop: '6px',
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: '1.65',
    marginBottom: '14px',
  },

  header: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr 100px',
    alignItems: 'center',
    gap: '16px',
    padding: '10px 0',
    color: 'var(--muted)',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.07em',
    textTransform: 'uppercase',

    '@media (max-width: 600px)': {
      display: 'none',
    },
  },

  row: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr 100px',
    alignItems: 'center',
    gap: '16px',
    padding: '14px 0',
    borderTop: '1px solid var(--edge)',

    '@media (max-width: 600px)': {
      gridTemplateColumns: '1fr auto',
      gap: '10px 12px',
      padding: '12px 0',
    },
  },

  signal: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minWidth: 0,
  },

  signalIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    flexShrink: 0,
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    borderRadius: '9px',
  },

  signalName: {
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 600,
    lineHeight: 1.5,
  },

  meter: {
    minWidth: 0,

    '@media (max-width: 600px)': {
      gridColumn: '1 / -1',
      gridRow: 2,
    },
  },

  meterLabels: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    marginBottom: '7px',
    fontSize: '11px',
    fontVariantNumeric: 'tabular-nums',
  },

  age: {
    color: 'var(--ink)',
    fontFamily: 'monospace',
    fontWeight: 600,
  },

  limit: {
    color: 'var(--muted)',
  },

  progress: {
    height: '5px',
    borderRadius: '6px',
    backgroundColor: 'var(--surface-high)',

    '& .MuiLinearProgress-bar': {
      borderRadius: '6px',
      transition: 'transform 180ms ease, background-color 180ms ease',
    },

    '@media (prefers-reduced-motion: reduce)': {
      '& .MuiLinearProgress-bar': {
        transition: 'none',
      },
    },
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 600,
    whiteSpace: 'nowrap',

    '@media (max-width: 600px)': {
      gridColumn: 2,
      gridRow: 1,
    },
  },

  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    flexShrink: 0,
  },
};

export const TelemetryOverview = observer(({ store }) => {
  const [displayAges, setDisplayAges] = useState(() => readSignalAges(store));

  useEffect(() => {
    if (!store) return;

    setDisplayAges(readSignalAges(store));

    const timer = window.setInterval(() => {
      setDisplayAges(readSignalAges(store));
    }, AGE_REFRESH_INTERVAL);

    return () => window.clearInterval(timer);
  }, [store]);

  if (!store) return null;

  const isSignalAccepted = (key) =>
    valid('specific', store.snapshot[key], store.now, store.connected, GLOBAL_TIMEOUT_MS);

  const acceptedCount = keys.filter(isSignalAccepted).length;

  const summaryColor = acceptedCount === keys.length ? 'var(--green)' : 'var(--amber)';

  return (
    <Panel sx={styles.root}>
      <Box sx={styles.heading}>
        <Box sx={styles.headingCopy}>
          <Box className="eyebrow" sx={styles.eyebrow}>
            <Activity size={15} />
            LIVE SIGNAL HEALTH
          </Box>

          <Typography component="h2" variant="inherit" sx={styles.title}>
            Telemetry overview
          </Typography>
        </Box>

        <Box sx={styles.summary}>
          <Box
            sx={{
              ...styles.summaryValue,
              color: summaryColor,
            }}
          >
            {acceptedCount} / {keys.length}
          </Box>

          <Box sx={styles.summaryLabel}>Signals accepted</Box>
        </Box>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        Age snapshots refresh every {AGE_REFRESH_INTERVAL} ms. Status updates live using the
        signal-specific policy ({SIGNAL_PERIOD_MULTIPLIER} × nominal period).
      </Typography>

      <Box sx={styles.header}>
        <span>Signal</span>
        <span>Age / limit</span>

        <Box textAlign="right">Status</Box>
      </Box>

      {keys.map((key, index) => {
        const signal = signals[key];
        const sample = store.snapshot[key];

        const Icon = SIGNAL_ICONS[signal.label] || Activity;

        const age = sample ? displayAges[index] : null;

        const limit = signal.period * SIGNAL_PERIOD_MULTIPLIER;

        const isAccepted = isSignalAccepted(key);

        const progress = age === null ? 0 : Math.min((age / limit) * 100, 100);

        const statusColor = isAccepted ? 'var(--green)' : 'var(--amber)';

        const meterColor = age !== null && age > limit ? 'var(--amber)' : 'var(--green)';

        return (
          <Box key={key} sx={styles.row}>
            <Box sx={styles.signal}>
              <Box sx={styles.signalIcon}>
                <Icon size={16} />
              </Box>

              <Typography component="span" variant="inherit" sx={styles.signalName}>
                {signal.label}
              </Typography>
            </Box>

            <Box sx={styles.meter}>
              <Box sx={styles.meterLabels}>
                <Tooltip title={`Source age snapshot, refreshed every ${AGE_REFRESH_INTERVAL} ms.`}>
                  <Box component="span" sx={styles.age}>
                    {age === null ? 'N/A' : `${age.toFixed(0)} ms`}
                  </Box>
                </Tooltip>

                <Box component="span" sx={styles.limit}>
                  {limit} ms
                </Box>
              </Box>

              <LinearProgress
                variant="determinate"
                value={progress}
                aria-label={`${signal.label} source age relative to limit`}
                aria-valuetext={
                  age === null ? 'No measurement available' : `${age.toFixed(0)} ms of ${limit} ms`
                }
                sx={{
                  ...styles.progress,

                  '& .MuiLinearProgress-bar': {
                    ...styles.progress['& .MuiLinearProgress-bar'],
                    backgroundColor: meterColor,
                  },
                }}
              />
            </Box>

            <Box
              component="span"
              sx={{
                ...styles.status,
                color: statusColor,
              }}
            >
              <Box component="span" sx={styles.dot} />

              {isAccepted ? 'Accepted' : 'Unavailable'}
            </Box>
          </Box>
        );
      })}
    </Panel>
  );
});

TelemetryOverview.displayName = 'TelemetryOverview';
