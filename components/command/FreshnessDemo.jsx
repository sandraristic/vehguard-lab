import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';

import { ArrowRight, Play } from 'lucide-react';

import { names, policies, signals, valid } from '@/lib/telemetry/model';

const DEMO_DURATION_MS = 12000;
const GLOBAL_TIMEOUT_MS = 1500;
const SPEED_LIMIT_MS = signals.speed.period * 3;

const POLICY_DETAILS = {
  connection: 'Checks the connection, not the age of the message.',
  global: `Accepts speed up to ${GLOBAL_TIMEOUT_MS} ms old.`,
  specific: `Accepts speed up to ${SPEED_LIMIT_MS} ms old (3 × ${signals.speed.period} ms).`,
};

const styles = {
  root: {
    minWidth: 0,
  },

  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',
    margin: '14px 0',

    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: '8px',

      '& > button': {
        width: '100%',
      },
    },
  },

  status: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.5,
  },

  readings: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '10px',
    margin: '12px 0',

    '@media (max-width: 1100px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },

    '@media (max-width: 380px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  policies: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '10px',
    margin: '12px 0',

    '@media (max-width: 600px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    minWidth: 0,
    padding: '13px',
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    background: 'var(--surface-low)',

    '& small': {
      color: 'var(--muted)',
      fontSize: '12px',
    },

    '& strong': {
      fontSize: '20px',
      fontWeight: 700,
      fontVariantNumeric: 'tabular-nums',
      overflowWrap: 'anywhere',
    },

    '& h3, & p': {
      margin: 0,
    },

    '& p': {
      fontSize: '12px',
      lineHeight: 1.5,
    },

    '@media (max-width: 600px)': {
      padding: '10px',

      '& strong': {
        fontSize: '17px',
      },
    },
  },

  accepted: {
    color: 'var(--green)',
  },

  unavailable: {
    color: 'var(--amber)',
  },

  note: {
    margin: '14px 0',

    '@media (max-width: 600px)': {
      fontSize: '12px',
    },
  },

  next: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    paddingTop: '12px',
    borderTop: '1px solid var(--edge)',

    '& > div': {
      minWidth: 0,
    },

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

  scope: {
    color: 'var(--muted)',
    fontSize: '12px',
    marginBottom: 0,
    lineHeight: 1.5,
  },
};

const formatSpeed = (value) =>
  Number.isFinite(value) ? `${value.toFixed(1)} km/h` : 'Unavailable';

const Reading = ({ label, value }) => (
  <Box sx={styles.card}>
    <Typography component="small" variant="inherit">
      {label}
    </Typography>

    <Typography component="strong" variant="inherit">
      {value}
    </Typography>
  </Box>
);

export const FreshnessDemo = observer(({ store, navigate }) => {
  const sample = store.snapshot.speed;

  const age = sample ? Math.max(0, store.now - sample.sourceMs) : null;

  const active =
    store.connected && store.activeFault === 'silence' && store.faultTarget === 'speed';

  const ready =
    store.connected && Boolean(sample) && !store.pendingFault && store.activeFault === 'nominal';

  const remaining = Math.max(0, (store.faultEnd - store.now) / 1000);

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
    <Box
      component="section"
      className="panel"
      sx={styles.root}
      aria-labelledby="freshness-demo-title"
    >
      <Box className="eyebrow">TRY IT YOURSELF · LIVE SIMULATOR</Box>

      <Typography component="h2" variant="inherit" id="freshness-demo-title">
        One signal, three dashboard decisions
      </Typography>

      <Typography component="p" variant="inherit">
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

        <Typography component="span" variant="inherit" sx={styles.status}>
          {getStatus()}
        </Typography>
      </Box>

      <Box sx={styles.readings}>
        <Reading
          label="Simulated speed"
          value={store.connected ? formatSpeed(store.truth.speed) : 'Unavailable'}
        />

        <Reading label="Last received speed" value={formatSpeed(sample?.value)} />

        <Reading label="Source age" value={age === null ? 'Unavailable' : `${age.toFixed(0)} ms`} />

        <Reading label="Connection" value={store.connected ? 'Online' : 'Offline'} />
      </Box>

      <Box sx={styles.policies}>
        {policies.map((policy) => {
          const accepted = valid(policy, sample, store.now, store.connected, GLOBAL_TIMEOUT_MS);

          return (
            <Box key={policy} sx={styles.card}>
              <Typography component="h3" variant="inherit">
                {names[policy]}
              </Typography>

              <Typography
                component="strong"
                variant="inherit"
                sx={accepted ? styles.accepted : styles.unavailable}
              >
                {accepted ? formatSpeed(sample.value) : 'Unavailable'}
              </Typography>

              <Typography component="small" variant="inherit">
                {accepted ? 'Displaying measurement' : 'Measurement not displayed'}
              </Typography>

              <Typography component="p" variant="inherit">
                {POLICY_DETAILS[policy]}
              </Typography>
            </Box>
          );
        })}
      </Box>

      <Alert severity="info" sx={styles.note}>
        <strong>What does this demonstrate?</strong> An online connection does not guarantee fresh
        data. Shorter timeouts can reduce stale-value exposure, but may also reduce availability
        during delivery delays. This live example is illustrative, not a controlled research trial.
      </Alert>

      <Box sx={styles.next}>
        <Box>
          <Typography component="h3" variant="inherit">
            Test the trade-off yourself
          </Typography>

          <Typography component="p" variant="inherit">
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
    </Box>
  );
});

FreshnessDemo.displayName = 'FreshnessDemo';
