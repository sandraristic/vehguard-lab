import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';

import { Panel } from '@/components/common/Panel';

import {
  Activity,
  ArrowRight,
  Gauge,
  Play,
  Radio,
  Timer,
  Wifi,
  WifiOff,
  ShieldCheck,
  FlaskConical,
  Clock,
} from 'lucide-react';

import { names, policies, signals, valid } from '@/lib/telemetry/model';

const DEMO_DURATION_MS = 12000;
const GLOBAL_TIMEOUT_MS = 1500;
const SPEED_LIMIT_MS = signals.speed.period * 3;

const POLICY_CONFIG = {
  connection: {
    icon: Wifi,
    description: 'Connection-based monitoring',
    detail: 'Checks the connection, not the age of the message.',
    limit: 'No freshness limit',
  },

  global: {
    icon: Clock,
    description: 'Fixed freshness threshold',
    detail: `Accepts speed up to ${GLOBAL_TIMEOUT_MS} ms old.`,
    limit: `${GLOBAL_TIMEOUT_MS} ms`,
  },

  specific: {
    icon: ShieldCheck,
    description: 'Signal-dependent threshold',
    detail: `Accepts speed up to ${SPEED_LIMIT_MS} ms old (3 × ${signals.speed.period} ms).`,
    limit: `${SPEED_LIMIT_MS} ms`,
  },
};

const styles = {
  root: {
    minWidth: 0,
    padding: 'clamp(16px, 2vw, 26px)',

    '@media (prefers-reduced-motion: reduce)': {
      '& .MuiButtonBase-root, & .MuiCircularProgress-root, & .MuiCircularProgress-circle': {
        animation: 'none',
        transition: 'none',
      },
    },
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',

    '& svg': {
      color: 'var(--accent)',
    },
  },

  title: {
    margin: '0 0 8px',
    lineHeight: 1.35,
    color: 'var(--ink)',
    fontSize: 'clamp(19px, 2vw, 24px)',
    fontWeight: 700,
    letterSpacing: '-0.025em',
  },

  description: {
    margin: '6px 0 10px',
    color: 'var(--muted)',
    fontSize: '14px',
    maxWidth: '1000px',
    lineHeight: '1.7',
  },

  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    margin: '20px 0',

    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'stretch',

      '& > button': {
        width: '100%',
      },
    },
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.5,
  },

  dot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    flexShrink: 0,
  },

  pulse: {
    animation: 'freshnessPulse 2s ease-in-out infinite',

    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },

    '@keyframes freshnessPulse': {
      '0%, 100%': {
        opacity: 1,
        boxShadow: '0 0 0 0 currentColor',
      },

      '50%': {
        opacity: 0.5,
        boxShadow: '0 0 0 4px transparent',
      },
    },
  },

  scenario: {
    padding: '14px 16px',
    marginBottom: '18px',
    border: '1px solid var(--accent-edge)',
    borderRadius: '12px',
    backgroundColor: 'var(--accent-bg)',
  },

  scenarioHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    marginBottom: '12px',
  },

  scenarioTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--accent)',
    fontSize: '13px',
    fontWeight: 600,
  },

  countdown: {
    color: 'var(--accent)',
    fontSize: '20px',
    fontWeight: 700,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },

  scenarioFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '8px',
    marginTop: '8px',
    color: 'var(--muted)',
    fontSize: '11px',
  },

  progress: {
    height: '6px',
    borderRadius: '6px',
    backgroundColor: 'var(--surface-high)',

    '& .MuiLinearProgress-bar': {
      borderRadius: '6px',
      backgroundColor: 'var(--accent)',
      transition: 'transform 150ms linear',

      '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
      },
    },
  },

  readings: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '12px',
    margin: '16px 0 22px',

    '@media (max-width: 1100px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },

    '@media (max-width: 380px)': {
      gap: '8px',
    },
  },

  reading: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    minWidth: 0,
    padding: '16px',
    border: '1px solid var(--edge)',
    borderRadius: '14px',
    backgroundColor: 'var(--surface-low)',
    transition: 'border-color 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },

    '@media (max-width: 600px)': {
      padding: '12px',
      gap: '10px',
    },
  },

  readingHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',

    '@media (max-width: 600px)': {
      alignItems: 'flex-start',
      flexDirection: 'column',
      gap: '7px',
    },
  },

  icon: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '35px',
    height: '35px',
    flexShrink: 0,
    borderRadius: '10px',
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',

    '@media (max-width: 600px)': {
      width: '30px',
      height: '30px',
    },
  },

  readingLabel: {
    color: 'var(--muted)',
    fontSize: '12px',
    fontWeight: 600,
  },

  valueRow: {
    display: 'flex',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: '5px',
  },

  value: {
    color: 'var(--ink)',
    fontSize: 'clamp(21px, 2.2vw, 30px)',
    fontWeight: 700,
    lineHeight: 1.15,
    letterSpacing: '-0.04em',
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'anywhere',

    '@media (max-width: 600px)': {
      fontSize: '21px',
    },
  },

  unit: {
    color: 'var(--muted)',
    fontSize: '12px',
    fontWeight: 500,
  },

  caption: {
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.5,
  },

  connection: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '11px',
    fontWeight: 500,
  },

  policyHeading: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: '22px 0 12px',
    color: 'var(--ink)',
    fontSize: '13px',
    fontWeight: 700,

    '& svg': {
      color: 'var(--accent)',
    },
  },

  policies: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '12px',

    '@media (max-width: 800px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  policy: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    minWidth: 0,
    overflow: 'hidden',
    padding: '18px',
    border: '1px solid var(--edge)',
    borderRadius: '14px',
    backgroundColor: 'var(--surface-low)',
    transition: 'border-color 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },

    '@media (max-width: 600px)': {
      padding: '14px',
      gap: '12px',
    },
  },

  policyAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '2px',
    transition: 'background-color 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  policyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },

  policyTitle: {
    lineHeight: 1.4,
    color: 'var(--ink)',
    margin: '0',
    fontSize: '14px',
    fontWeight: 600,
  },

  policyDescription: {
    color: 'var(--muted)',
    fontSize: '11px',
    marginTop: '3px',
  },

  policyValue: {
    fontSize: 'clamp(23px, 2.5vw, 32px)',
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: '-0.04em',
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'anywhere',
    transition: 'color 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },

    '@media (max-width: 600px)': {
      fontSize: '25px',
    },
  },

  policyStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '12px',
    fontWeight: 600,
  },

  policyFooter: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    paddingTop: '12px',
    marginTop: 'auto',
    borderTop: '1px solid var(--edge)',
  },

  limitRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '6px',
  },

  limitValue: {
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
  },

  policyDetail: {
    color: 'var(--muted)',
    fontSize: '14px',
    lineHeight: 1.55,
    margin: '0',
  },

  note: {
    marginTop: '18px',
    border: '1px solid var(--accent-edge)',
    borderRadius: '12px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--ink)',
    fontSize: '12px',
    lineHeight: 1.7,

    '& .MuiAlert-icon': {
      color: 'var(--accent)',
    },
  },

  next: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '18px',
    marginTop: '20px',
    paddingTop: '18px',
    borderTop: '1px solid var(--edge)',

    '& > button': {
      flexShrink: 0,
    },

    '@media (max-width: 1100px)': {
      flexDirection: 'column',
      alignItems: 'flex-start',
    },

    '@media (max-width: 600px)': {
      '& > button': {
        width: '100%',
      },
    },
  },

  nextTitle: {
    margin: '4px 0 7px',
    lineHeight: 1.4,
    fontSize: '14px',
    color: 'var(--ink)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: 600,

    '& svg': {
      color: 'var(--accent)',
    },
  },

  nextDescription: {
    margin: '6px 0 10px',
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: '1.7',
  },

  scope: {
    lineHeight: 1.55,
    color: 'var(--muted)',
    fontSize: '11px',
    marginBottom: '0',
    marginTop: '14px',
  },
};

const formatNumber = (value) => (Number.isFinite(value) ? value.toFixed(1) : 'Unavailable');

const Reading = ({ icon: Icon, label, value, unit, caption, color, children }) => (
  <Box sx={styles.reading}>
    <Box sx={styles.readingHeader}>
      <Box sx={styles.icon}>
        <Icon size={18} />
      </Box>

      <Typography component="span" variant="inherit" sx={styles.readingLabel}>
        {label}
      </Typography>
    </Box>

    <Box sx={styles.valueRow}>
      <Typography
        component="strong"
        variant="inherit"
        sx={{
          ...styles.value,
          color: color || 'var(--ink)',
        }}
      >
        {value}
      </Typography>

      {unit && value !== 'Unavailable' && (
        <Box component="span" sx={styles.unit}>
          {unit}
        </Box>
      )}
    </Box>

    {caption && <Box sx={styles.caption}>{caption}</Box>}

    {children}
  </Box>
);

const PolicyCard = ({ policy, sample, age, store }) => {
  const config = POLICY_CONFIG[policy];
  const Icon = config.icon;

  const accepted = valid(policy, sample, store.now, store.connected, GLOBAL_TIMEOUT_MS);

  const exceedsSpecificLimit = accepted && age !== null && age > SPEED_LIMIT_MS;

  const color = !accepted || exceedsSpecificLimit ? 'var(--amber)' : 'var(--green)';

  const status = !accepted
    ? 'Measurement suppressed'
    : exceedsSpecificLimit
      ? 'Displayed · exceeds signal-specific limit'
      : 'Displaying measurement';

  return (
    <Box sx={styles.policy}>
      <Box
        sx={{
          ...styles.policyAccent,
          backgroundColor: color,
        }}
      />

      <Box sx={styles.policyHeader}>
        <Box sx={styles.icon}>
          <Icon size={19} />
        </Box>

        <Box minWidth={0}>
          <Typography component="h3" variant="inherit" sx={styles.policyTitle}>
            {names[policy]}
          </Typography>

          <Box sx={styles.policyDescription}>{config.description}</Box>
        </Box>
      </Box>

      <Box sx={styles.valueRow}>
        <Typography
          component="strong"
          variant="inherit"
          sx={{
            ...styles.policyValue,
            color,
          }}
        >
          {accepted ? formatNumber(sample?.value) : 'Unavailable'}
        </Typography>

        {accepted && Number.isFinite(sample?.value) && (
          <Box component="span" sx={styles.unit}>
            km/h
          </Box>
        )}
      </Box>

      <Box
        sx={{
          ...styles.policyStatus,
          color,
        }}
      >
        <Box sx={styles.dot} />

        {status}
      </Box>

      <Box sx={styles.policyFooter}>
        <Box sx={styles.limitRow}>
          <Box sx={styles.caption}>Freshness limit</Box>

          <Box sx={styles.limitValue}>{config.limit}</Box>
        </Box>

        <Typography component="p" variant="inherit" sx={styles.policyDetail}>
          {config.detail}
        </Typography>
      </Box>
    </Box>
  );
};

export const FreshnessDemo = observer(({ store, navigate }) => {
  const sample = store.snapshot.speed;

  const age = sample ? Math.max(0, store.now - sample.sourceMs) : null;

  const active =
    store.connected && store.activeFault === 'silence' && store.faultTarget === 'speed';

  const ready =
    store.connected && Boolean(sample) && !store.pendingFault && store.activeFault === 'nominal';

  const remaining = Math.max(0, (store.faultEnd - store.now) / 1000);

  const progress = Math.min(100, Math.max(0, (remaining / (DEMO_DURATION_MS / 1000)) * 100));

  const ageProgress = age === null ? 0 : Math.min((age / SPEED_LIMIT_MS) * 100, 100);

  const ageColor = age !== null && age > SPEED_LIMIT_MS ? 'var(--amber)' : 'var(--accent)';

  const connectionColor = store.connected ? 'var(--green)' : 'var(--amber)';

  const startDemo = () => {
    if (ready) {
      store.inject('silence', 'speed', DEMO_DURATION_MS);
    }
  };

  const getStatus = () => {
    if (!store.connected) {
      return 'Simulator offline. Reconnect before starting the demo.';
    }

    if (store.pendingFault) {
      return 'Waiting for simulator acknowledgement…';
    }

    if (active) {
      return `Speed delivery paused · ${remaining.toFixed(1)} s remaining`;
    }

    if (store.activeFault !== 'nominal') {
      return 'Another scenario is active. Wait for it to finish.';
    }

    if (!sample) {
      return 'Waiting for the first speed measurement…';
    }

    return 'Ready. Start the demo and watch the source age increase.';
  };

  return (
    <Panel sx={styles.root} aria-labelledby="freshness-demo-title">
      <Box className="eyebrow" sx={styles.eyebrow}>
        <Activity size={15} />
        TRY IT YOURSELF · LIVE SIMULATOR
      </Box>

      <Typography component="h2" variant="inherit" id="freshness-demo-title" sx={styles.title}>
        One signal, three dashboard decisions
      </Typography>

      <Typography component="p" variant="inherit" sx={styles.description}>
        Pause delivery of speed measurements for 12 seconds. The simulated vehicle continues to
        change speed while the last received measurement remains unchanged. Watch which policies
        stop displaying it and when fresh measurements return.
      </Typography>

      <Box sx={styles.actions}>
        <Button
          variant="contained"
          startIcon={<Play size={16} />}
          disabled={!ready}
          onClick={startDemo}
        >
          Pause speed updates · 12 s
        </Button>

        <Box sx={styles.status}>
          <Box
            sx={{
              ...styles.dot,
              color: ready ? 'var(--green)' : 'var(--amber)',
            }}
          />

          {getStatus()}
        </Box>
      </Box>

      {active && (
        <Box sx={styles.scenario}>
          <Box sx={styles.scenarioHeader}>
            <Box sx={styles.scenarioTitle}>
              <Activity size={18} />
              Speed delivery paused
            </Box>

            <Box sx={styles.countdown}>{remaining.toFixed(1)} s</Box>
          </Box>

          <LinearProgress
            variant="determinate"
            value={progress}
            aria-label="Remaining scenario duration"
            sx={styles.progress}
          />

          <Box sx={styles.scenarioFooter}>
            <span>Scenario in progress</span>
            <span>12 s duration</span>
          </Box>
        </Box>
      )}

      <Box sx={styles.readings}>
        <Reading
          icon={Gauge}
          label="Simulated speed"
          value={store.connected ? formatNumber(store.truth.speed) : 'Unavailable'}
          unit="km/h"
          caption="Simulated vehicle state"
        />

        <Reading
          icon={Radio}
          label="Last received speed"
          value={formatNumber(sample?.value)}
          unit="km/h"
          caption="Latest received measurement"
        />

        <Reading
          icon={Timer}
          label="Source age"
          value={age === null ? 'Unavailable' : age.toFixed(0)}
          unit="ms"
          color={ageColor}
        >
          <LinearProgress
            variant="determinate"
            value={ageProgress}
            aria-label="Source age relative to signal-specific limit"
            aria-valuetext={
              age === null
                ? 'No measurement available'
                : `${age.toFixed(0)} ms of ${SPEED_LIMIT_MS} ms`
            }
            sx={{
              ...styles.progress,

              '& .MuiLinearProgress-bar': {
                borderRadius: '6px',
                backgroundColor: ageColor,
                transition: 'none',
              },
            }}
          />

          <Box sx={styles.caption}>Signal-specific limit: {SPEED_LIMIT_MS} ms</Box>
        </Reading>

        <Reading
          icon={store.connected ? Wifi : WifiOff}
          label="Connection"
          value={store.connected ? 'Online' : 'Offline'}
          color={connectionColor}
        >
          <Box
            sx={{
              ...styles.connection,
              color: connectionColor,
            }}
          >
            <Box
              sx={{
                ...styles.dot,
                ...(store.connected ? styles.pulse : {}),
              }}
            />

            {store.connected ? 'WebSocket connected' : 'WebSocket disconnected'}
          </Box>
        </Reading>
      </Box>

      <Box sx={styles.policyHeading}>
        <ShieldCheck size={17} />
        Monitoring policies
      </Box>

      <Box sx={styles.policies}>
        {policies.map((policy) => (
          <PolicyCard key={policy} policy={policy} sample={sample} age={age} store={store} />
        ))}
      </Box>

      <Alert severity="info" sx={styles.note}>
        <strong>What does this demonstrate?</strong> An online connection does not guarantee fresh
        data. Shorter timeouts can reduce stale-value exposure, but may also reduce availability
        during delivery delays. This live example is illustrative, not a controlled research trial.
      </Alert>

      <Box sx={styles.next}>
        <Box minWidth={0}>
          <Typography component="h3" variant="inherit" sx={styles.nextTitle}>
            <FlaskConical size={17} />
            Test the trade-off yourself
          </Typography>

          <Typography component="p" variant="inherit" sx={styles.nextDescription}>
            In Research laboratory, select Single configuration, Stale-message replay, Vehicle
            speed, 1500 ms, 3×, reference scale 1× and one paired seed. Keep the tab visible.
            Compare stale exposure, fresh display time and warnings, then export JSON evidence for
            Research validation. One paired seed is a pilot, not a general scientific conclusion.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          endIcon={<ArrowRight size={16} />}
          onClick={() => navigate('lab')}
        >
          Run controlled experiment
        </Button>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.scope}>
        Synthetic telemetry only. This platform does not validate the safety of a real vehicle.
      </Typography>
    </Panel>
  );
});

FreshnessDemo.displayName = 'FreshnessDemo';
