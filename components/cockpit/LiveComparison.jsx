import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import LinearProgress from '@mui/material/LinearProgress';

import { Panel } from '@/components/common/Panel';

import {
  CarFront,
  Radio,
  Monitor,
  Activity,
  Play,
  Wifi,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Circle,
  Info,
} from 'lucide-react';

import { DigitalSpeedometer } from '@/components/cockpit/DigitalSpeedometer';

import { names, policies, signals, valid } from '@/lib/telemetry/model';

const DEMO_DURATION_MS = 12000;

export const descriptions = {
  connection: 'Trusts the last received measurement while the socket is connected.',

  global: 'Uses one maximum source age for every signal.',

  specific: 'Uses a separate maximum source age based on each signal’s expected update period.',
};

const POLICY_ICONS = {
  connection: Wifi,
  global: Clock,
  specific: ShieldCheck,
};

const FAULT_EXPLANATIONS = {
  silence:
    'The selected telemetry signal stops arriving; other signals and the reference feed continue.',

  replay: 'Old source timestamps and sequence numbers are delivered again.',

  jitter: 'Delivery is delayed.',
};

const styles = {
  root: {
    margin: 0,
    minWidth: 0,
    padding: 'clamp(16px, 2.5vw, 28px)',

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
    gap: '16px',

    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: '12px',
    },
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
    fontSize: 'clamp(20px, 2vw, 25px)',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    margin: '0',
  },

  description: {
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: '1.7',
    margin: '12px 0 20px',
  },

  demoButton: {
    flexShrink: 0,

    '@media (max-width: 600px)': {
      width: '100%',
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
    fontSize: '22px',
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

  picker: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px 16px',
    padding: '14px',
    marginBottom: '24px',
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    backgroundColor: 'var(--surface-low)',

    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: '10px',
    },
  },

  pickerLabel: {
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 700,
  },

  toggleGroup: {
    '& .MuiToggleButton-root': {
      padding: '7px 13px',
      borderColor: 'var(--edge)',
      color: 'var(--muted)',
      textTransform: 'none',
      fontSize: '11px',
      fontWeight: 600,
    },

    '& .MuiToggleButton-root.Mui-selected': {
      backgroundColor: 'var(--accent-bg)',
      color: 'var(--accent)',
      borderColor: 'var(--accent-edge)',
    },

    '& .MuiToggleButton-root.Mui-selected:hover': {
      backgroundColor: 'var(--accent-bg)',
    },

    '@media (max-width: 600px)': {
      width: '100%',

      '& .MuiToggleButton-root': {
        flex: 1,
        padding: '8px 5px',
        fontSize: '10px',
      },
    },
  },

  pickerNote: {
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.5,
  },

  pipeline: {
    display: 'flex',
    alignItems: 'stretch',
    minWidth: 0,

    '@media (max-width: 1000px)': {
      flexDirection: 'column',
    },
  },

  instrument: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    flex: '1 1 0',
    minWidth: 0,
    padding: '20px',
    overflow: 'hidden',
    border: '1px solid var(--edge)',
    borderRadius: '16px',
    backgroundColor: 'var(--surface-low)',
    transition: 'border-color 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },

    '@media (max-width: 1000px)': {
      flex: '0 0 auto',
      width: '100%',
      boxSizing: 'border-box',
    },

    '@media (max-width: 600px)': {
      padding: '16px',
    },
  },

  instrumentAccent: {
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

  instrumentHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },

  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    flexShrink: 0,
    borderRadius: '11px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
  },

  instrumentNumber: {
    color: 'var(--muted)',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.08em',
    marginBottom: '4px',
  },

  instrumentTitle: {
    color: 'var(--ink)',
    fontSize: '14px',
    fontWeight: 700,
    lineHeight: 1.5,
  },

  instrumentValue: {
    display: 'flex',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
    padding: '12px 0',

    '@media (max-width: 600px)': {
      padding: '8px 0',
    },
  },

  numericValue: {
    fontSize: 'clamp(26px, 3vw, 38px)',
    fontWeight: 700,
    letterSpacing: '-0.04em',
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'anywhere',
    textAlign: 'center',
  },

  instrumentFooter: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: 'auto',
    paddingTop: '14px',
    borderTop: '1px solid var(--edge)',
  },

  instrumentNote: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.6,
  },

  detailRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '6px',
    fontSize: '11px',
  },

  detailLabel: {
    color: 'var(--muted)',
  },

  detailValue: {
    color: 'var(--ink)',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '12px',
    fontWeight: 600,
    lineHeight: 1.5,
  },

  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    flexShrink: 0,
  },

  connector: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: '0 0 48px',
    minWidth: 0,
    pointerEvents: 'none',
    color: 'var(--accent)',

    '& svg': {
      display: 'block',
      width: '48px',
      height: '24px',
      overflow: 'visible',
      flexShrink: 0,
    },

    '& .flow-line': {
      stroke: 'currentColor',
      strokeOpacity: 0.4,
    },

    '& .flow-arrow': {
      stroke: 'currentColor',
    },

    '& .flow-pulse': {
      stroke: 'currentColor',
      strokeDasharray: '10 50',
      strokeDashoffset: 60,
      filter: 'drop-shadow(0 0 4px currentColor)',
      animation: 'cockpitFlowPulse 2s linear infinite',

      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
      },
    },

    '@keyframes cockpitFlowPulse': {
      '0%': {
        strokeDashoffset: 60,
        opacity: 0,
      },

      '15%, 75%': {
        opacity: 1,
      },

      '100%': {
        strokeDashoffset: 0,
        opacity: 0,
      },
    },

    '@media (max-width: 1000px)': {
      flex: '0 0 42px',
      width: '100%',
      height: '42px',
      minHeight: '42px',

      '& svg': {
        width: '42px',
        transform: 'rotate(90deg)',
      },
    },

    '@media (prefers-reduced-motion: reduce)': {
      '& .flow-pulse': {
        display: 'none',
      },
    },
  },

  explanation: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '14px 16px',
    marginTop: '18px',
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    backgroundColor: 'var(--surface-low)',
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.7,

    '& svg': {
      flexShrink: 0,
      marginTop: '2px',
    },
  },

  comparisonHeading: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '26px',
    marginBottom: '8px',

    '& svg': {
      color: 'var(--accent)',
    },
  },

  comparisonTitle: {
    color: 'var(--ink)',
    lineHeight: 1.4,
    fontSize: '18px',
    fontWeight: 700,
    margin: '0',
  },

  comparisonDescription: {
    color: 'var(--muted)',
    marginTop: '6px',
    fontSize: '13px',
    lineHeight: '1.7',
    marginBottom: '16px',
  },

  policies: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '14px',

    '@media (max-width: 900px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: '10px',
    },
  },

  policy: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    gap: '14px',
    minWidth: 0,
    padding: '18px',
    overflow: 'hidden',
    border: '1px solid var(--edge)',
    borderRadius: '14px',
    backgroundColor: 'var(--surface-low)',
    color: 'var(--ink)',
    textAlign: 'left',
    fontFamily: 'inherit',
    transition: 'background-color 200ms ease, border-color 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },

    '@media (hover: hover)': {
      '&:hover': {
        borderColor: 'var(--accent-edge)',
      },
    },

    '&.Mui-focusVisible': {
      outline: '2px solid var(--accent)',
      outlineOffset: '3px',
    },

    '@media (max-width: 600px)': {
      padding: '14px',
      gap: '12px',
    },
  },

  selectedPolicy: {
    backgroundColor: 'var(--accent-bg)',
    borderColor: 'var(--accent)',
  },

  policyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },

  policyTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: '13px',
    fontWeight: 700,
    lineHeight: 1.5,
  },

  selectionIcon: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },

  policyValue: {
    fontSize: 'clamp(23px, 2.5vw, 30px)',
    fontWeight: 700,
    letterSpacing: '-0.04em',
    lineHeight: 1.2,
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'anywhere',
    transition: 'color 200ms ease',

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  policyFooter: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    paddingTop: '14px',
    marginTop: 'auto',
    borderTop: '1px solid var(--edge)',
  },

  policyDescription: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.7,
  },

  threshold: {
    color: 'var(--accent)',
    fontSize: '11px',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
  },

  selectionText: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 600,
    minHeight: '17px',
  },

  note: {
    color: 'var(--muted)',
    lineHeight: 1.55,
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontSize: '11px',
    marginTop: '16px',
    marginBottom: '0',

    '& svg': {
      color: 'var(--muted)',
      flexShrink: 0,
    },
  },
};

const Status = ({ color, children }) => (
  <Box
    sx={{
      ...styles.status,
      color,
    }}
  >
    <Box sx={styles.dot} />

    {children}
  </Box>
);

const DetailRow = ({ label, value, color }) => (
  <Box sx={styles.detailRow}>
    <Box sx={styles.detailLabel}>{label}</Box>

    <Box
      sx={{
        ...styles.detailValue,
        ...(color ? { color } : {}),
      }}
    >
      {value}
    </Box>
  </Box>
);

const FlowConnector = ({ active = true, warning = false, delay = 0 }) => (
  <Box
    sx={{
      ...styles.connector,
      color: warning ? 'var(--amber)' : 'var(--accent)',

      '& .flow-pulse': {
        ...styles.connector['& .flow-pulse'],
        animationDelay: `${delay}s`,
        display: active ? 'initial' : 'none',
      },
    }}
    aria-hidden="true"
  >
    <svg viewBox="0 0 48 24" fill="none" focusable="false">
      <path className="flow-line" d="M2 12H43" strokeWidth="1.5" strokeLinecap="round" />

      <path className="flow-pulse" d="M2 12H35" strokeWidth="2.5" strokeLinecap="round" />

      <path
        className="flow-arrow"
        d="M36 6L43 12L36 18"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </Box>
);

const InstrumentCard = ({
  icon: Icon,
  number,
  title,
  target,
  value,
  available = true,
  color = 'var(--accent)',
  formatValue,
  children,
}) => (
  <Box sx={styles.instrument}>
    <Box
      sx={{
        ...styles.instrumentAccent,
        backgroundColor: color,
      }}
    />

    <Box sx={styles.instrumentHeader}>
      <Box sx={styles.icon}>
        <Icon size={20} strokeWidth={1.8} />
      </Box>

      <Box minWidth={0}>
        <Box sx={styles.instrumentNumber}>{number} / LIVE SIGNAL</Box>

        <Box sx={styles.instrumentTitle}>{title}</Box>
      </Box>
    </Box>

    <Box sx={styles.instrumentValue}>
      {target === 'speed' ? (
        <DigitalSpeedometer value={value} available={available} color={color} />
      ) : (
        <Box
          sx={{
            ...styles.numericValue,
            color,
          }}
        >
          {formatValue(available ? value : null)}
        </Box>
      )}
    </Box>

    <Box sx={styles.instrumentFooter}>{children}</Box>
  </Box>
);

export const LiveComparison = observer(function LiveComparison({
  store,
  target,
  policy,
  globalMs,
  setPolicy,
  onDemo,
}) {
  const signal = signals[target];
  const sample = store.snapshot[target];
  const receivedAt = store.received[target];

  const sourceAge = sample ? Math.max(0, store.now - sample.sourceMs) : null;

  const receiveAge = receivedAt == null ? null : Math.max(0, store.now - receivedAt);

  const isAccepted = valid(policy, sample, store.now, store.connected, globalMs);

  const isFaultActive = store.activeFault !== 'nominal' && store.connected;

  const isDemoLoading = store.pendingFault || isFaultActive;

  const isDemoDisabled = !store.connected || isFaultActive || store.pendingFault;

  const isSpeedDemoActive =
    isFaultActive && store.activeFault === 'silence' && store.faultTarget === 'speed';

  const remainingSeconds = Math.max(0, (store.faultEnd - store.now) / 1000);

  const remainingProgress = Math.min(
    100,
    Math.max(0, (remainingSeconds / (DEMO_DURATION_MS / 1000)) * 100),
  );

  const specificLimit = signal.period * 3;

  const isOverSpecificLimit = sourceAge !== null && sourceAge > specificLimit;

  const isTargetSilenced =
    isFaultActive && store.activeFault === 'silence' && store.faultTarget === target;

  const receivedColor =
    !sample || !store.connected || isOverSpecificLimit ? 'var(--amber)' : 'var(--accent)';

  const driverColor = !isAccepted || isOverSpecificLimit ? 'var(--amber)' : 'var(--green)';

  const formatValue = (value) => {
    if (value == null) {
      return 'N/A';
    }

    if (target === 'assist') {
      return value ? 'Active' : 'Inactive';
    }

    const digits = target === 'acceleration' ? 1 : 0;

    return `${value.toFixed(digits)} ${signal.unit}`;
  };

  const formatAge = (age, suffix = 'ms') => {
    return age == null ? 'N/A' : `${age.toFixed(0)} ${suffix}`;
  };

  const getPolicyThreshold = (selectedPolicy) => {
    if (selectedPolicy === 'connection') {
      return 'No age threshold';
    }

    const threshold = selectedPolicy === 'global' ? globalMs : specificLimit;

    return `Age limit: ${threshold} ms`;
  };

  const getFaultExplanation = () => {
    if (!store.connected) {
      return (
        'Connection is closed. All policies reject the last received value. ' +
        'Reconnect to start a new simulation.'
      );
    }

    if (!isFaultActive) {
      return (
        'Normal communication. Select a fault below to see how ' +
        'the three monitoring policies behave.'
      );
    }

    const faultName = store.activeFault.toUpperCase();

    const targetLabel = signals[store.faultTarget]?.label || store.faultTarget;

    const explanation = FAULT_EXPLANATIONS[store.activeFault] || 'Delivery is delayed.';

    return `${faultName} · ${targetLabel} · ${remainingSeconds.toFixed(1)} s remaining. ${explanation}`;
  };

  const handlePolicyChange = (_, nextPolicy) => {
    if (nextPolicy) {
      setPolicy(nextPolicy);
    }
  };

  return (
    <Panel sx={styles.root}>
      <Box sx={styles.heading}>
        <Box minWidth={0}>
          <Box className="eyebrow" sx={styles.eyebrow}>
            <Activity size={15} />
            LIVE EXPLAINER · {signal.label}
          </Box>

          <Typography component="h2" variant="inherit" sx={styles.title}>
            From signal to driver display
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Play size={16} />}
          onClick={onDemo}
          loading={isDemoLoading}
          disabled={isDemoDisabled}
          sx={styles.demoButton}
        >
          Run speed demo · 12 s
        </Button>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        Run the speed interruption to see the reference change while the received reading freezes.
        Choose a monitoring policy to see its effect on the driver display and cockpit below.
      </Typography>

      {isSpeedDemoActive && (
        <Box sx={styles.scenario}>
          <Box sx={styles.scenarioHeader}>
            <Box sx={styles.scenarioTitle}>
              <Activity size={18} />
              Speed delivery paused
            </Box>

            <Box sx={styles.countdown}>{remainingSeconds.toFixed(1)} s</Box>
          </Box>

          <LinearProgress
            variant="determinate"
            value={remainingProgress}
            aria-label="Remaining speed demo duration"
            sx={styles.progress}
          />
        </Box>
      )}

      <Box sx={styles.picker}>
        <Box sx={styles.pickerLabel}>Dashboard monitoring policy</Box>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={policy}
          onChange={handlePolicyChange}
          aria-label="Dashboard monitoring policy"
          sx={styles.toggleGroup}
        >
          {policies.map((item) => (
            <ToggleButton key={item} value={item}>
              {names[item]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Box sx={styles.pickerNote}>
          Active: {names[policy]} · Applies to the driver display and cockpit below.
        </Box>
      </Box>

      <Box sx={styles.pipeline}>
        <InstrumentCard
          icon={CarFront}
          number="01"
          title="Simulated vehicle"
          target={target}
          value={store.truth[target]}
          color={store.connected ? 'var(--accent)' : 'var(--muted)'}
          formatValue={formatValue}
        >
          <Status color={store.connected ? 'var(--green)' : 'var(--muted)'}>
            {store.connected ? 'Simulator reference' : 'Last known reference'}
          </Status>

          <Box sx={styles.instrumentNote}>
            {store.connected
              ? 'Current simulator reference (sampled every 100 ms)'
              : 'Last reference before disconnect'}
          </Box>
        </InstrumentCard>

        <FlowConnector
          active={store.connected && !isTargetSilenced}
          warning={!store.connected || isTargetSilenced}
        />

        <InstrumentCard
          icon={Radio}
          number="02"
          title="Received telemetry"
          target={target}
          value={sample?.value}
          color={receivedColor}
          formatValue={formatValue}
        >
          <DetailRow label="Source age" value={formatAge(sourceAge)} color={receivedColor} />

          <DetailRow label="Last message received" value={formatAge(receiveAge, 'ms ago')} />

          <DetailRow label="Sequence" value={sample?.sequence ?? 'N/A'} />
        </InstrumentCard>

        <FlowConnector
          active={store.connected && isAccepted}
          warning={!isAccepted || isOverSpecificLimit}
          delay={0.4}
        />

        <InstrumentCard
          icon={Monitor}
          number="03"
          title="Driver display"
          target={target}
          value={sample?.value}
          available={isAccepted}
          color={driverColor}
          formatValue={formatValue}
        >
          <Status color={driverColor}>
            {!isAccepted
              ? 'Measurement unavailable'
              : isOverSpecificLimit
                ? 'Accepted · exceeds signal-specific limit'
                : 'Measurement accepted'}
          </Status>

          <DetailRow label="Active policy" value={names[policy]} />

          <Box sx={styles.instrumentNote}>{getPolicyThreshold(policy)}</Box>
        </InstrumentCard>
      </Box>

      <Box
        sx={{
          ...styles.explanation,

          '& svg': {
            ...styles.explanation['& svg'],
            color: isFaultActive || !store.connected ? 'var(--amber)' : 'var(--green)',
          },
        }}
      >
        <Info size={17} />

        <span>{getFaultExplanation()}</span>
      </Box>

      <Box sx={styles.comparisonHeading}>
        <ShieldCheck size={19} />

        <Typography component="h3" variant="inherit" sx={styles.comparisonTitle}>
          Policy comparison
        </Typography>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.comparisonDescription}>
        All three results use the same received measurement. Select a card or use the policy buttons
        above to change the dashboard.
      </Typography>

      <Box sx={styles.policies}>
        {policies.map((item) => {
          const Icon = POLICY_ICONS[item] || ShieldCheck;

          const isPolicyAccepted = valid(item, sample, store.now, store.connected, globalMs);

          const isSelected = item === policy;

          const color = !isPolicyAccepted || isOverSpecificLimit ? 'var(--amber)' : 'var(--green)';

          return (
            <ButtonBase
              key={item}
              type="button"
              disableRipple
              aria-pressed={isSelected}
              onClick={() => setPolicy(item)}
              sx={{
                ...styles.policy,
                ...(isSelected ? styles.selectedPolicy : {}),
              }}
            >
              <Box
                sx={{
                  ...styles.instrumentAccent,
                  backgroundColor: color,
                }}
              />

              <Box sx={styles.policyHeader}>
                <Box sx={styles.icon}>
                  <Icon size={19} />
                </Box>

                <Box sx={styles.policyTitle}>{names[item]}</Box>

                <Box
                  sx={{
                    ...styles.selectionIcon,
                    color: isSelected ? 'var(--accent)' : 'var(--muted)',
                  }}
                >
                  {isSelected ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                </Box>
              </Box>

              <Box
                sx={{
                  ...styles.policyValue,
                  color,
                }}
              >
                {isPolicyAccepted ? formatValue(sample?.value) : 'Unavailable'}
              </Box>

              <Status color={color}>
                {!isPolicyAccepted
                  ? 'Measurement suppressed'
                  : isOverSpecificLimit
                    ? 'Accepted · exceeds signal-specific limit'
                    : 'Measurement accepted'}
              </Status>

              <Box sx={styles.policyFooter}>
                <Box sx={styles.threshold}>{getPolicyThreshold(item)}</Box>

                <Box sx={styles.policyDescription}>{descriptions[item]}</Box>
              </Box>

              <Box
                sx={{
                  ...styles.selectionText,
                  color: isSelected ? 'var(--accent)' : 'var(--muted)',
                }}
              >
                {isSelected && <CheckCircle2 size={13} />}

                {isSelected ? 'Selected for dashboard' : 'Select policy'}
              </Box>
            </ButtonBase>
          );
        })}
      </Box>

      <Typography component="p" variant="inherit" sx={styles.note}>
        <Info size={13} />
        The thresholds are simulation parameters.
      </Typography>
    </Panel>
  );
});
