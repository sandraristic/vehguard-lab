import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import LinearProgress from '@mui/material/LinearProgress';
import Tooltip from '@mui/material/Tooltip';

import { Panel } from '@/components/common/Panel';

import {
  SlidersHorizontal,
  Activity,
  Radio,
  ShieldCheck,
  Lightbulb,
  Play,
  WifiOff,
} from 'lucide-react';

import { descriptions } from '@/components/cockpit/LiveComparison';
import { keys, signals, names, faults } from '@/lib/telemetry/model';

const FAULT_DURATION_MS = 4000;

const FAULT_LABELS = {
  nominal: 'Normal communication',
  silence: 'Signal stops arriving',
  replay: 'Repeat old measurement',
  jitter: 'Delayed delivery',
  disconnect: 'Close connection',
};

const FAULT_DESCRIPTIONS = {
  nominal: 'No induced fault.',

  silence: 'No new messages for the selected signal while the connection stays open.',

  replay: 'A previously generated measurement is resent with its original timestamp and sequence.',

  jitter: 'Live delivery is delayed by 1.4 nominal periods for the target signal.',

  disconnect: 'The entire WebSocket closes; the target signal does not matter.',
};

const FAULT_OBSERVATIONS = {
  nominal:
    'Observe how received measurements follow the simulated vehicle reference during normal communication.',

  silence: 'Watch the source age increase while the last received measurement remains unchanged.',

  replay:
    'Observe how an older measurement retains its original source timestamp even when delivered again.',

  jitter:
    'Watch how delivery delays affect source age and the decisions of each monitoring policy.',

  disconnect:
    'Observe how all monitoring policies reject measurements after the connection closes.',
};

const styles = {
  root: {
    margin: 0,
    minWidth: 0,
    padding: 'clamp(16px, 2.5vw, 26px)',

    '@media (prefers-reduced-motion: reduce)': {
      '& .MuiButtonBase-root, & .MuiOutlinedInput-root, & .MuiOutlinedInput-notchedOutline, & .MuiInputLabel-root, & .MuiSelect-icon, & .MuiCircularProgress-root, & .MuiCircularProgress-circle': {
        animation: 'none',
        transition: 'none',
      },
    },
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '7px',

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  title: {
    color: 'var(--ink)',
    lineHeight: 1.35,
    fontSize: 'clamp(20px, 2vw, 24px)',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    margin: '0',
  },

  description: {
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: '1.7',
    margin: '12px 0 22px',
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '12px',
    fontWeight: 600,
  },

  dot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    flexShrink: 0,
  },

  pulse: {
    animation: 'faultStatusPulse 2s ease-in-out infinite',

    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },

    '@keyframes faultStatusPulse': {
      '0%, 100%': {
        opacity: 1,
      },

      '50%': {
        opacity: 0.4,
      },
    },
  },

  controls: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, 0.8fr) auto',
    alignItems: 'end',
    gap: '14px',
    marginBottom: '22px',

    '@media (max-width: 1100px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },

    '@media (max-width: 600px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: '12px',
    },
  },

  field: {
    minWidth: 0,

    '& .MuiOutlinedInput-root': {
      backgroundColor: 'var(--surface-low)',
      borderRadius: '11px',
      fontSize: '13px',
    },

    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--edge)',
    },
  },

  action: {
    display: 'block',
    minWidth: 0,

    '& > button': {
      width: '100%',
      minHeight: '40px',
      whiteSpace: 'nowrap',
    },
  },

  scenario: {
    padding: '16px',
    marginBottom: '22px',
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
    gap: '9px',
    color: 'var(--accent)',
    fontSize: '13px',
    fontWeight: 600,

    '& svg': {
      flexShrink: 0,
    },
  },

  countdown: {
    color: 'var(--accent)',
    fontSize: '23px',
    fontWeight: 700,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },

  progress: {
    height: '5px',
    borderRadius: '6px',
    backgroundColor: 'var(--surface-high)',

    '& .MuiLinearProgress-bar': {
      backgroundColor: 'var(--accent)',
      borderRadius: '6px',
      transition: 'transform 150ms linear',

      '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
      },
    },
  },

  scenarioFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '9px',
    color: 'var(--muted)',
    fontSize: '11px',
  },

  information: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '18px',
    paddingTop: '20px',
    borderTop: '1px solid var(--edge)',

    '@media (max-width: 1000px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: '16px',
    },
  },

  infoItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    minWidth: 0,
  },

  infoIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    flexShrink: 0,
    borderRadius: '10px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
  },

  infoTitle: {
    color: 'var(--ink)',
    fontSize: '13px',
    fontWeight: 700,
    lineHeight: 1.5,
    marginBottom: '5px',
  },

  infoDescription: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.7,
  },

  policyName: {
    color: 'var(--accent)',
    fontSize: '11px',
    fontWeight: 600,
    marginBottom: '5px',
  },
};

const InfoItem = ({ icon: Icon, title, description, subtitle }) => (
  <Box sx={styles.infoItem}>
    <Box sx={styles.infoIcon}>
      <Icon size={18} strokeWidth={1.8} />
    </Box>

    <Box minWidth={0}>
      <Box sx={styles.infoTitle}>{title}</Box>

      {subtitle && <Box sx={styles.policyName}>{subtitle}</Box>}

      <Box sx={styles.infoDescription}>{description}</Box>
    </Box>
  </Box>
);

export const FaultControls = observer(function FaultControls({
  store,
  policy,
  fault,
  setFault,
  target,
  setTarget,
  globalMs,
  setGlobalMs,
}) {
  if (!store) return null;

  const isFaultActive = store.activeFault !== 'nominal' && store.connected;

  const isFaultLoading = store.pendingFault || isFaultActive;

  const isFaultDisabled = !store.connected || isFaultActive || store.pendingFault;

  const remainingMs = Math.max(0, store.faultEnd - store.now);

  const remainingSeconds = remainingMs / 1000;

  const progress = Math.min(100, Math.max(0, (remainingMs / FAULT_DURATION_MS) * 100));

  const status = !store.connected
    ? 'Offline'
    : store.pendingFault
      ? 'Waiting for acknowledgement'
      : isFaultActive
        ? 'Scenario active'
        : 'Ready';

  const statusColor = !store.connected || isFaultLoading ? 'var(--amber)' : 'var(--green)';

  const activeFaultLabel = FAULT_LABELS[store.activeFault] || store.activeFault;

  const activeTargetLabel = signals[store.faultTarget]?.label || store.faultTarget;

  const handleApplyFault = () => {
    if (!isFaultDisabled) {
      store.inject(fault, target);
    }
  };

  return (
    <Panel sx={styles.root}>
      <Box sx={styles.heading}>
        <Box minWidth={0}>
          <Box className="eyebrow" sx={styles.eyebrow}>
            <SlidersHorizontal size={15} />
            CUSTOM LIVE SCENARIO
          </Box>

          <Typography component="h2" variant="inherit" sx={styles.title}>
            Choose a communication fault
          </Typography>
        </Box>

        <Box
          sx={{
            ...styles.status,
            color: statusColor,
          }}
        >
          {!store.connected ? (
            <WifiOff size={14} />
          ) : (
            <Box
              sx={{
                ...styles.dot,
                ...(isFaultLoading ? styles.pulse : {}),
              }}
            />
          )}

          {status}
        </Box>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        Select a signal and fault, then apply it for four seconds. Closing the connection requires
        manual reconnection.
      </Typography>

      <Box sx={styles.controls}>
        <TextField
          select
          fullWidth
          size="small"
          label="Fault scenario"
          value={fault}
          onChange={(event) => setFault(event.target.value)}
          sx={styles.field}
        >
          {faults.map((item) => (
            <MenuItem key={item} value={item}>
              {FAULT_LABELS[item]}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          fullWidth
          size="small"
          label="Target signal"
          value={target}
          disabled={isFaultActive}
          onChange={(event) => setTarget(event.target.value)}
          sx={styles.field}
        >
          {keys.map((key) => (
            <MenuItem key={key} value={key}>
              {signals[key].label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          fullWidth
          size="small"
          type="number"
          label="Global timeout (ms)"
          value={globalMs}
          onChange={(event) => setGlobalMs(Math.max(10, Number(event.target.value)))}
          slotProps={{
            htmlInput: {
              min: 10,
            },
          }}
          sx={styles.field}
        />

        <Tooltip
          title={
            fault === 'disconnect'
              ? 'Closes the connection. Manual reconnection is required.'
              : 'Applies the selected communication fault for four seconds.'
          }
        >
          <Box component="span" sx={styles.action}>
            <Button
              variant="contained"
              startIcon={<Play size={15} />}
              loading={isFaultLoading}
              disabled={isFaultDisabled}
              onClick={handleApplyFault}
            >
              {fault === 'disconnect' ? 'Close connection' : 'Apply fault · 4 s'}
            </Button>
          </Box>
        </Tooltip>
      </Box>

      {isFaultActive && (
        <Box sx={styles.scenario}>
          <Box sx={styles.scenarioHeader}>
            <Box sx={styles.scenarioTitle}>
              <Activity size={18} />

              {activeFaultLabel}
            </Box>

            <Box sx={styles.countdown}>{remainingSeconds.toFixed(1)} s</Box>
          </Box>

          <LinearProgress
            variant="determinate"
            value={progress}
            aria-label="Remaining custom scenario duration"
            sx={styles.progress}
          />

          <Box sx={styles.scenarioFooter}>
            <Typography component="span" variant="inherit">
              Target: {activeTargetLabel}
            </Typography>

            <Typography component="span" variant="inherit">
              Scenario in progress
            </Typography>
          </Box>
        </Box>
      )}

      <Box sx={styles.information}>
        <InfoItem icon={Radio} title="Fault description" description={FAULT_DESCRIPTIONS[fault]} />

        <InfoItem
          icon={ShieldCheck}
          title="Active policy"
          subtitle={names[policy]}
          description={descriptions[policy]}
        />

        <InfoItem
          icon={Lightbulb}
          title="What to observe"
          description={FAULT_OBSERVATIONS[fault]}
        />
      </Box>
    </Panel>
  );
});
