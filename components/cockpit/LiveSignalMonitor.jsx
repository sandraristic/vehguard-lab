import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import LinearProgress from '@mui/material/LinearProgress';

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

import { keys, signals, names } from '@/lib/telemetry/model';

const SIGNAL_ICONS = {
  'Vehicle speed': Gauge,
  'Steering angle': CircleDot,
  Acceleration: TrendingUp,
  'Driving assistance': ShieldCheck,
  'Battery charge': BatteryCharging,
  'Battery temperature': Thermometer,
  'Estimated range': Route,
};

const styles = {
  root: {
    minWidth: 0,
    padding: 'clamp(16px, 2.5vw, 26px) !important',
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '12px',
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '6px',

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  title: {
    fontSize: 'clamp(20px, 2vw, 24px) !important',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    margin: '0 !important',
  },

  summary: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    flexShrink: 0,
    gap: '5px',
  },

  summaryValue: {
    fontSize: 'clamp(23px, 3vw, 30px)',
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: '-0.04em',
    fontVariantNumeric: 'tabular-nums',
  },

  summaryLabel: {
    color: 'var(--muted)',
    fontSize: '10px',
    whiteSpace: 'nowrap',
  },

  activePolicy: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '7px',
    marginBottom: '12px',
    fontSize: '12px',
    color: 'var(--muted)',

    '& svg': {
      color: 'var(--accent)',
    },
  },

  policyName: {
    color: 'var(--accent)',
    fontWeight: 600,
  },

  description: {
    fontSize: '13px !important',
    lineHeight: '1.7 !important',
    marginBottom: '22px !important',
  },

  tableContainer: {
    overflow: 'visible',
  },

  table: {
    width: '100%',
    tableLayout: 'fixed',

    '& .MuiTableCell-root': {
      borderBottom: '1px solid var(--edge)',
      color: 'var(--ink)',
      padding: '14px 12px',
      fontFamily: 'inherit',
      fontSize: '12px',
    },

    '& .MuiTableCell-head': {
      backgroundColor: 'var(--surface-low)',
      color: 'var(--muted)',
      fontSize: '10px',
      fontWeight: 700,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
    },

    '& .MuiTableCell-head:first-of-type': {
      borderTopLeftRadius: '10px',
    },

    '& .MuiTableCell-head:last-of-type': {
      borderTopRightRadius: '10px',
    },

    '& .MuiTableRow-root:last-of-type .MuiTableCell-body': {
      borderBottom: 'none',
    },
  },

  row: {
    transition: 'background-color 200ms ease',

    '@media (hover: hover)': {
      '&:hover': {
        backgroundColor: 'var(--surface-low)',
      },
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  unavailableRow: {
    backgroundColor: 'color-mix(in srgb, var(--amber) 5%, transparent)',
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
    width: '32px',
    height: '32px',
    borderRadius: '9px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
    flexShrink: 0,
  },

  signalName: {
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 600,
    lineHeight: 1.5,
  },

  value: {
    fontSize: '14px',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'anywhere',
  },

  age: {
    display: 'flex',
    flexDirection: 'column',
    gap: '7px',
    maxWidth: '190px',
    minWidth: 0,
  },

  ageLabels: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '5px',
    fontSize: '11px',
    fontVariantNumeric: 'tabular-nums',
  },

  limit: {
    color: 'var(--muted)',
    fontSize: '10px',
  },

  progress: {
    height: '5px',
    borderRadius: '6px',
    backgroundColor: 'var(--surface-high)',

    '& .MuiLinearProgress-bar': {
      borderRadius: '6px',
      transition: 'none',
    },
  },

  period: {
    color: 'var(--muted)',
    fontSize: '12px',
    fontVariantNumeric: 'tabular-nums',
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '12px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },

  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    flexShrink: 0,
  },

  desktop: {
    '@media (max-width: 900px)': {
      display: 'none',
    },
  },

  mobile: {
    display: 'none',

    '@media (max-width: 900px)': {
      display: 'block',
    },
  },

  mobileRow: {
    padding: '16px 0',
    borderTop: '1px solid var(--edge)',
  },

  mobileHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    marginBottom: '14px',
  },

  mobileReadings: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '14px',
  },

  mobileLabel: {
    color: 'var(--muted)',
    fontSize: '10px',
    marginBottom: '6px',
  },

  mobileAge: {
    gridColumn: '1 / -1',

    '& > div:last-child': {
      maxWidth: 'none',
    },
  },
};

const SignalName = ({ signal }) => {
  const Icon = SIGNAL_ICONS[signal.label] || Activity;

  return (
    <Box sx={styles.signal}>
      <Box sx={styles.signalIcon}>
        <Icon size={17} strokeWidth={1.8} />
      </Box>

      <Box sx={styles.signalName}>{signal.label}</Box>
    </Box>
  );
};

const SignalStatus = ({ accepted }) => (
  <Box
    sx={{
      ...styles.status,
      color: accepted ? 'var(--green)' : 'var(--amber)',
    }}
  >
    <Box sx={styles.dot} />

    {accepted ? 'Accepted' : 'Unavailable'}
  </Box>
);

const SourceAge = ({ age, limit, signalName }) => {
  const hasLimit = Number.isFinite(limit) && limit > 0;

  const hasAge = age !== null;

  const exceedsLimit = hasLimit && hasAge && age > limit;

  const color = exceedsLimit ? 'var(--amber)' : 'var(--green)';

  const progress = hasLimit && hasAge ? Math.max(0, Math.min(100, (age / limit) * 100)) : 0;

  return (
    <Box sx={styles.age}>
      <Box sx={styles.ageLabels}>
        <Box component="span" color={exceedsLimit ? 'var(--amber)' : 'var(--ink)'}>
          {hasAge ? `${age.toFixed(0)} ms` : 'N/A'}
        </Box>

        {hasLimit && <Box sx={styles.limit}>Limit: {limit} ms</Box>}
      </Box>

      {hasLimit && hasAge && (
        <LinearProgress
          variant="determinate"
          value={progress}
          aria-label={`${signalName} source age relative to policy limit`}
          aria-valuetext={`${age.toFixed(0)} ms of ${limit} ms`}
          sx={{
            ...styles.progress,

            '& .MuiLinearProgress-bar': {
              ...styles.progress['& .MuiLinearProgress-bar'],
              backgroundColor: color,
            },
          }}
        />
      )}

      {!hasLimit && <Box sx={styles.limit}>No age threshold</Box>}
    </Box>
  );
};

export const LiveSignalMonitor = observer(function LiveSignalMonitor({
  store,
  policy,
  globalMs,
  isSignalAccepted,
  formatSignalValue,
}) {
  const rows = keys.map((key) => {
    const signal = signals[key];
    const sample = store.snapshot[key];

    const accepted = isSignalAccepted(key);

    const age = sample ? Math.max(0, store.now - sample.sourceMs) : null;

    const limit =
      policy === 'connection' ? null : policy === 'global' ? globalMs : signal.period * 3;

    return {
      key,
      signal,
      accepted,
      age,
      limit,
      value: formatSignalValue(key, 1),
    };
  });

  const acceptedCount = rows.filter((row) => row.accepted).length;

  const allAccepted = acceptedCount === keys.length;

  const summaryColor = allAccepted ? 'var(--green)' : 'var(--amber)';

  return (
    <Box
      component="section"
      className="panel"
      sx={styles.root}
      aria-labelledby="live-signal-monitor-title"
    >
      <Box sx={styles.heading}>
        <Box minWidth={0}>
          <Box className="eyebrow" sx={styles.eyebrow}>
            <Activity size={15} />
            REAL-TIME TELEMETRY
          </Box>

          <Typography
            id="live-signal-monitor-title"
            component="h2"
            variant="inherit"
            sx={styles.title}
          >
            Live signal monitor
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

      <Box sx={styles.activePolicy}>
        <ShieldCheck size={15} />
        Active policy:
        <Box component="span" sx={styles.policyName}>
          {names[policy]}
        </Box>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        This table summarizes what the selected policy currently allows the dashboard to display.
        “Displayed value” is not the raw reference state; it is the accepted value after policy
        checks.
      </Typography>

      {/* Desktop table */}

      <Box sx={styles.desktop}>
        <TableContainer sx={styles.tableContainer}>
          <Table size="small" sx={styles.table} aria-label="Live telemetry measurements">
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: '25%' }}>Signal</TableCell>

                <TableCell sx={{ width: '19%' }}>Displayed value</TableCell>

                <TableCell sx={{ width: '24%' }}>Source age</TableCell>

                <TableCell sx={{ width: '16%' }}>Expected period</TableCell>

                <TableCell sx={{ width: '16%' }}>Policy status</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row.key}
                  sx={{
                    ...styles.row,
                    ...(!row.accepted ? styles.unavailableRow : {}),
                  }}
                >
                  <TableCell component="th" scope="row">
                    <SignalName signal={row.signal} />
                  </TableCell>

                  <TableCell>
                    <Box
                      sx={{
                        ...styles.value,
                        color: row.accepted ? 'var(--ink)' : 'var(--amber)',
                      }}
                    >
                      {row.value}
                    </Box>
                  </TableCell>

                  <TableCell>
                    <SourceAge age={row.age} limit={row.limit} signalName={row.signal.label} />
                  </TableCell>

                  <TableCell>
                    <Box sx={styles.period}>{row.signal.period} ms</Box>
                  </TableCell>

                  <TableCell>
                    <SignalStatus accepted={row.accepted} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Mobile layout */}

      <Box sx={styles.mobile}>
        {rows.map((row) => (
          <Box key={row.key} sx={styles.mobileRow}>
            <Box sx={styles.mobileHeader}>
              <SignalName signal={row.signal} />

              <SignalStatus accepted={row.accepted} />
            </Box>

            <Box sx={styles.mobileReadings}>
              <Box>
                <Box sx={styles.mobileLabel}>Displayed value</Box>

                <Box
                  sx={{
                    ...styles.value,
                    color: row.accepted ? 'var(--ink)' : 'var(--amber)',
                  }}
                >
                  {row.value}
                </Box>
              </Box>

              <Box>
                <Box sx={styles.mobileLabel}>Expected period</Box>

                <Box sx={styles.value}>{row.signal.period} ms</Box>
              </Box>

              <Box sx={styles.mobileAge}>
                <Box sx={styles.mobileLabel}>Source age</Box>

                <SourceAge age={row.age} limit={row.limit} signalName={row.signal.label} />
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
});
