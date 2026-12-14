import { useState } from 'react';
import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';

import {
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  Compass,
  Lightbulb,
  Gauge,
  Radio,
  Timer,
  Wifi,
  ShieldCheck,
  FlaskConical,
  History,
} from 'lucide-react';

import { names, policies, valid } from '@/lib/telemetry/model';

const DEMO_DURATION_MS = 12000;
const GLOBAL_TIMEOUT_MS = 1500;

const TUTORIAL_STEPS = [
  {
    id: 'introduction',
    icon: Lightbulb,
    title: 'Understand the problem',
    description:
      'A connected dashboard may continue showing an old vehicle measurement. Connection status alone cannot tell us whether the displayed information is current.',
    watch:
      'A message has a value and an original generation timestamp. Its age increases even if the same message is delivered again.',
  },
  {
    id: 'communication',
    icon: Radio,
    title: 'Observe normal communication',
    description:
      'The local simulator generates speed measurements and sends them over WebSocket. The reference value represents the synthetic vehicle state; the received value is the latest message delivered to the dashboard.',
    watch:
      'When communication is normal, both readings should track each other closely. Small differences are expected between updates.',
  },
  {
    id: 'fault',
    icon: ActivityIcon,
    title: 'Simulate a communication fault',
    description:
      'Interrupt only the speed signal for 12 seconds without closing the connection. This demonstrates how an online dashboard can continue showing an older measurement.',
    watch:
      'Watch the received speed freeze and its source age increase while the simulated speed continues changing.',
  },
  {
    id: 'policies',
    icon: ShieldCheck,
    title: 'Compare monitoring policies',
    description:
      'The same received speed is evaluated by three policies. Connection only checks the connection; Global timeout checks a common age limit of 1,500 ms; Signal-specific uses 3 × the nominal speed period (150 ms).',
    watch:
      'A stricter policy can mark the old value unavailable sooner, but may also hide measurements unnecessarily. The research experiment measures this trade-off.',
  },
  {
    id: 'experiment',
    icon: FlaskConical,
    title: 'Run a controlled experiment',
    description:
      'The research laboratory uses paired synthetic traces and observes browser DOM states for all three policies. Select a fault, target signal, thresholds and number of paired seeds.',
    watch:
      'Start with one paired seed (24 seconds of active trial time). Keep the tab visible. Export both CSV summary and JSON evidence; a single pilot is not a final scientific result.',
  },
  {
    id: 'results',
    icon: History,
    title: 'Interpret the results',
    description:
      'Compare stale-value exposure, false warnings, detection latency and recovery latency. Lower stale exposure is desirable, but must be considered together with unnecessary warnings and recovery.',
    watch:
      'Use Experiment History to review saved runs. Missing detection or recovery is not zero latency. The results concern synthetic browser displays, not real-world vehicle safety.',
  },
];

function ActivityIcon(props) {
  return <Radio {...props} />;
}

const styles = {
  root: {
    minWidth: 0,
    padding: 'clamp(16px, 2.5vw, 30px) !important',
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '18px',
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '6px',

    '& svg': {
      color: 'var(--accent)',
    },
  },

  title: {
    fontSize: 'clamp(20px, 2vw, 25px) !important',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    margin: '0 !important',
  },

  counter: {
    textAlign: 'right',
    flexShrink: 0,
  },

  counterValue: {
    color: 'var(--accent)',
    fontSize: '26px',
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: '-0.04em',
    fontVariantNumeric: 'tabular-nums',

    '@media (max-width: 600px)': {
      fontSize: '22px',
    },
  },

  counterLabel: {
    color: 'var(--muted)',
    fontSize: '10px',
    marginTop: '6px',
  },

  progress: {
    height: '5px',
    borderRadius: '8px',
    backgroundColor: 'var(--surface-high)',

    '& .MuiLinearProgress-bar': {
      borderRadius: '8px',
      backgroundColor: 'var(--accent)',
      transition: 'transform 350ms ease',
    },

    '@media (prefers-reduced-motion: reduce)': {
      '& .MuiLinearProgress-bar': {
        transition: 'none',
      },
    },
  },

  stepper: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
    margin: '26px 0',
    minWidth: 0,

    '@media (max-width: 700px)': {
      margin: '22px 0',
    },
  },

  stepButton: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: '10px',
    minWidth: 0,
    padding: '0 5px',

    '&.Mui-focusVisible .step-number': {
      outline: '2px solid var(--accent)',
      outlineOffset: '4px',
    },
  },

  stepLine: {
    position: 'absolute',
    top: '19px',
    left: '50%',
    width: '100%',
    height: '1px',
    pointerEvents: 'none',

    '@media (max-width: 700px)': {
      top: '15px',
    },
  },

  stepNumber: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    border: '1px solid var(--edge)',
    backgroundColor: 'var(--surface-low)',
    color: 'var(--muted)',
    fontSize: '13px',
    fontWeight: 700,
    transition: 'background-color 200ms ease, border-color 200ms ease, color 200ms ease',

    '@media (max-width: 700px)': {
      width: '30px',
      height: '30px',
      fontSize: '11px',
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  activeStep: {
    backgroundColor: 'var(--accent)',
    borderColor: 'var(--accent)',
    color: 'var(--primary-ink)',
    boxShadow: '0 0 0 4px var(--accent-bg)',
  },

  previousStep: {
    borderColor: 'var(--accent-edge)',
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
  },

  stepLabel: {
    color: 'var(--muted)',
    fontSize: '11px',
    fontWeight: 500,
    lineHeight: 1.5,
    textAlign: 'center',
    maxWidth: '140px',

    '@media (max-width: 700px)': {
      display: 'none',
    },
  },

  content: {
    minWidth: 0,
    padding: 'clamp(16px, 2.5vw, 26px)',
    border: '1px solid var(--edge)',
    borderRadius: '16px',
    backgroundColor: 'var(--surface-low)',
  },

  contentHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '16px',
  },

  contentIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    borderRadius: '13px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
    flexShrink: 0,

    '@media (max-width: 600px)': {
      width: '38px',
      height: '38px',
    },
  },

  contentEyebrow: {
    color: 'var(--accent)',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.1em',
    marginBottom: '5px',
  },

  contentTitle: {
    fontSize: 'clamp(17px, 2vw, 23px) !important',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    margin: '0 !important',
  },

  description: {
    color: 'var(--muted)',
    fontSize: '14px !important',
    lineHeight: '1.8 !important',
    margin: '0 !important',
  },

  readings: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '12px',
    marginTop: '20px',

    '@media (max-width: 1000px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },

    '@media (max-width: 600px)': {
      gap: '8px',
    },
  },

  policyReadings: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '12px',
    marginTop: '20px',

    '@media (max-width: 700px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: '8px',
    },
  },

  reading: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    minWidth: 0,
    padding: '14px',
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    backgroundColor: 'var(--surface)',

    '@media (max-width: 600px)': {
      padding: '11px',
      gap: '8px',
    },
  },

  readingLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.5,

    '& svg': {
      flexShrink: 0,
      color: 'var(--accent)',
    },
  },

  readingValue: {
    fontSize: 'clamp(18px, 2vw, 26px)',
    fontWeight: 700,
    letterSpacing: '-0.035em',
    fontVariantNumeric: 'tabular-nums',
    overflowWrap: 'anywhere',

    '@media (max-width: 600px)': {
      fontSize: '18px',
    },
  },

  demo: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginTop: '18px',

    '@media (max-width: 600px)': {
      flexDirection: 'column',
      alignItems: 'stretch',

      '& > button': {
        width: '100%',
      },
    },
  },

  demoStatus: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.6,
  },

  note: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    marginTop: '22px',
    padding: '16px',
    border: '1px solid var(--accent-edge)',
    borderRadius: '12px',
    backgroundColor: 'var(--accent-bg)',

    '@media (max-width: 600px)': {
      padding: '12px',
      gap: '9px',
    },
  },

  noteIcon: {
    color: 'var(--accent)',
    flexShrink: 0,
    marginTop: '2px',
  },

  noteTitle: {
    color: 'var(--accent)',
    fontSize: '13px',
    fontWeight: 700,
    marginBottom: '5px',
  },

  noteDescription: {
    color: 'var(--ink)',
    fontSize: '13px !important',
    lineHeight: '1.7 !important',
    margin: '0 !important',
  },

  externalAction: {
    marginTop: '20px',

    '@media (max-width: 600px)': {
      width: '100%',
    },
  },

  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    marginTop: '22px',
    paddingTop: '18px',
    borderTop: '1px solid var(--edge)',
  },
};

function getFaultText(store) {
  if (store.pendingFault) {
    return 'Waiting for simulator acknowledgement…';
  }

  if (!store.connected) {
    return 'Simulator offline. Reconnect using the sidebar.';
  }

  if (store.activeFault !== 'nominal') {
    const remainingSeconds = Math.max(0, (store.faultEnd - store.now) / 1000).toFixed(1);

    return `Active scenario: ${store.activeFault} (${store.faultTarget}) · ${remainingSeconds} s remaining`;
  }

  return 'No active fault. Run the demonstration to observe the difference.';
}

const TutorialReading = ({ icon: Icon, label, value, color = 'var(--ink)' }) => (
  <Box sx={styles.reading}>
    <Box sx={styles.readingLabel}>
      {Icon && <Icon size={15} />}

      {label}
    </Box>

    <Typography
      component="strong"
      variant="inherit"
      sx={{
        ...styles.readingValue,
        color,
      }}
    >
      {value}
    </Typography>
  </Box>
);

const TutorialStepper = ({ step, onChange }) => (
  <Box sx={styles.stepper} aria-label="Tutorial steps">
    {TUTORIAL_STEPS.map((item, index) => {
      const isActive = index === step;
      const isPrevious = index < step;
      const isLast = index === TUTORIAL_STEPS.length - 1;

      return (
        <ButtonBase
          key={item.id}
          type="button"
          disableRipple
          aria-label={`Step ${index + 1}: ${item.title}`}
          aria-current={isActive ? 'step' : undefined}
          onClick={() => onChange(index)}
          sx={styles.stepButton}
        >
          {!isLast && (
            <Box
              sx={{
                ...styles.stepLine,
                backgroundColor: isPrevious ? 'var(--accent)' : 'var(--edge)',
              }}
            />
          )}

          <Box
            className="step-number"
            sx={{
              ...styles.stepNumber,
              ...(isPrevious ? styles.previousStep : {}),
              ...(isActive ? styles.activeStep : {}),
            }}
          >
            {index + 1}
          </Box>

          <Box
            sx={{
              ...styles.stepLabel,
              ...(isActive
                ? {
                    color: 'var(--accent)',
                    fontWeight: 700,
                  }
                : {}),
            }}
          >
            {item.title}
          </Box>
        </ButtonBase>
      );
    })}
  </Box>
);

export const GuidedTutorial = observer(function GuidedTutorial({ store, onLab, onHistory }) {
  const [step, setStep] = useState(0);

  if (!store) return null;

  const currentStep = TUTORIAL_STEPS[step];
  const StepIcon = currentStep.icon;

  const totalSteps = TUTORIAL_STEPS.length;
  const isFirstStep = step === 0;
  const isLastStep = step === totalSteps - 1;

  const progress = ((step + 1) / totalSteps) * 100;

  const showReadings = step >= 1 && step <= 3;
  const showDemo = step === 2 || step === 3;
  const showPolicyComparison = step === 3;

  const sample = store.snapshot.speed;

  const isFaultActive = store.connected && store.activeFault !== 'nominal';

  const isDemoReady =
    store.connected && Boolean(sample) && store.activeFault === 'nominal' && !store.pendingFault;

  const isDemoLoading =
    store.pendingFault ||
    (isFaultActive && store.activeFault === 'silence' && store.faultTarget === 'speed');

  const sourceAge = sample ? Math.max(0, store.now - sample.sourceMs) : null;

  const simulatedSpeed = store.connected ? (store.truth.speed?.toFixed(1) ?? 'N/A') : 'N/A';

  const receivedSpeed = sample?.value?.toFixed(1) ?? 'N/A';

  const handleStartDemo = () => {
    if (isDemoReady) {
      store.inject('silence', 'speed', DEMO_DURATION_MS);
    }
  };

  const handlePrevious = () => {
    setStep((previous) => Math.max(0, previous - 1));
  };

  const handleNext = () => {
    setStep((previous) => Math.min(totalSteps - 1, previous + 1));
  };

  const handleRestart = () => {
    setStep(0);
  };

  return (
    <Box
      component="section"
      className="panel tutorial-panel"
      sx={styles.root}
      aria-label="Guided tutorial"
    >
      <Box sx={styles.heading}>
        <Box minWidth={0}>
          <Box className="eyebrow" sx={styles.eyebrow}>
            <Compass size={15} />
            GUIDED WALKTHROUGH
          </Box>

          <Typography component="h2" variant="inherit" sx={styles.title}>
            Learn through exploration
          </Typography>
        </Box>

        <Box sx={styles.counter}>
          <Box sx={styles.counterValue}>
            {step + 1} / {totalSteps}
          </Box>

          <Box sx={styles.counterLabel}>Current step</Box>
        </Box>
      </Box>

      <LinearProgress
        variant="determinate"
        value={progress}
        aria-label="Tutorial position"
        aria-valuetext={`Step ${step + 1} of ${totalSteps}`}
        sx={styles.progress}
      />

      <TutorialStepper step={step} onChange={setStep} />

      <Box sx={styles.content}>
        <Box sx={styles.contentHeader}>
          <Box sx={styles.contentIcon}>
            <StepIcon size={24} strokeWidth={1.7} />
          </Box>

          <Box minWidth={0}>
            <Box sx={styles.contentEyebrow}>STEP {String(step + 1).padStart(2, '0')}</Box>

            <Typography component="h3" variant="inherit" sx={styles.contentTitle}>
              {currentStep.title}
            </Typography>
          </Box>
        </Box>

        <Typography component="p" variant="inherit" sx={styles.description}>
          {currentStep.description}
        </Typography>

        {showReadings && (
          <Box sx={styles.readings}>
            <TutorialReading
              icon={Gauge}
              label="Simulated speed"
              value={simulatedSpeed === 'N/A' ? 'N/A' : `${simulatedSpeed} km/h`}
            />

            <TutorialReading
              icon={Radio}
              label="Last received speed"
              value={receivedSpeed === 'N/A' ? 'N/A' : `${receivedSpeed} km/h`}
            />

            <TutorialReading
              icon={Timer}
              label="Source age"
              value={sourceAge === null ? 'N/A' : `${sourceAge.toFixed(0)} ms`}
            />

            <TutorialReading
              icon={Wifi}
              label="Connection"
              value={store.connected ? 'Online' : 'Offline'}
              color={store.connected ? 'var(--green)' : 'var(--amber)'}
            />
          </Box>
        )}

        {showDemo && (
          <Box sx={styles.demo}>
            <Button
              variant="contained"
              startIcon={<Play size={16} />}
              loading={isDemoLoading}
              disabled={!isDemoReady}
              onClick={handleStartDemo}
            >
              Interrupt speed · {DEMO_DURATION_MS / 1000}s
            </Button>

            <Box sx={styles.demoStatus}>{getFaultText(store)}</Box>
          </Box>
        )}

        {showPolicyComparison && (
          <Box sx={styles.policyReadings}>
            {policies.map((policy) => {
              const isAccepted = valid(
                policy,
                sample,
                store.now,
                store.connected,
                GLOBAL_TIMEOUT_MS,
              );

              return (
                <TutorialReading
                  key={policy}
                  icon={ShieldCheck}
                  label={names[policy]}
                  color={isAccepted ? 'var(--green)' : 'var(--amber)'}
                  value={isAccepted ? `${sample.value.toFixed(1)} km/h` : 'Unavailable'}
                />
              );
            })}
          </Box>
        )}

        <Box sx={styles.note}>
          <Box sx={styles.noteIcon}>
            <Lightbulb size={21} strokeWidth={1.8} />
          </Box>

          <Box minWidth={0}>
            <Box sx={styles.noteTitle}>What to look for</Box>

            <Typography component="p" variant="inherit" sx={styles.noteDescription}>
              {currentStep.watch}
            </Typography>
          </Box>
        </Box>

        {step === 4 && (
          <Button
            variant="contained"
            startIcon={<FlaskConical size={16} />}
            endIcon={<ArrowRight size={16} />}
            onClick={onLab}
            sx={styles.externalAction}
          >
            Open research laboratory
          </Button>
        )}

        {step === 5 && (
          <Button
            variant="contained"
            startIcon={<History size={16} />}
            endIcon={<ArrowRight size={16} />}
            onClick={onHistory}
            sx={styles.externalAction}
          >
            Open experiment history
          </Button>
        )}
      </Box>

      <Box sx={styles.footer}>
        <Button disabled={isFirstStep} startIcon={<ArrowLeft size={16} />} onClick={handlePrevious}>
          Previous
        </Button>

        {!isLastStep ? (
          <Button variant="contained" endIcon={<ArrowRight size={16} />} onClick={handleNext}>
            Next step
          </Button>
        ) : (
          <Button variant="outlined" startIcon={<RotateCcw size={16} />} onClick={handleRestart}>
            Restart walkthrough
          </Button>
        )}
      </Box>
    </Box>
  );
});
