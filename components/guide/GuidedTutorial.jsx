import { useState } from 'react';
import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';

import { ArrowLeft, ArrowRight, Play, RotateCcw } from 'lucide-react';

import { names, policies, valid } from '@/lib/telemetry/model';

const DEMO_DURATION_MS = 12000;
const GLOBAL_TIMEOUT_MS = 1500;

const TUTORIAL_STEPS = [
  {
    id: 'introduction',
    title: 'Understand the problem',
    description:
      'A connected dashboard may continue showing an old vehicle measurement. Connection status alone cannot tell us whether the displayed information is current.',
    watch:
      'A message has a value and an original generation timestamp. Its age increases even if the same message is delivered again.',
  },
  {
    id: 'communication',
    title: 'Observe normal communication',
    description:
      'The local simulator generates speed measurements and sends them over WebSocket. The reference value represents the synthetic vehicle state; the received value is the latest message delivered to the dashboard.',
    watch:
      'When communication is normal, both readings should track each other closely. Small differences are expected between updates.',
  },
  {
    id: 'fault',
    title: 'Simulate a communication fault',
    description:
      'Interrupt only the speed signal for 12 seconds without closing the connection. This demonstrates how an online dashboard can continue showing an older measurement.',
    watch:
      'Watch the received speed freeze and its source age increase while the simulated speed continues changing.',
  },
  {
    id: 'policies',
    title: 'Compare monitoring policies',
    description:
      'The same received speed is evaluated by three policies. Connection only checks the connection; Global timeout checks a common age limit of 1,500 ms; Signal-specific uses 3 × the nominal speed period (150 ms).',
    watch:
      'A stricter policy can mark the old value unavailable sooner, but may also hide measurements unnecessarily. The research experiment measures this trade-off.',
  },
  {
    id: 'experiment',
    title: 'Run a controlled experiment',
    description:
      'The research laboratory uses paired synthetic traces and observes browser DOM states for all three policies. Select a fault, target signal, thresholds and number of paired seeds.',
    watch:
      'Start with one paired seed (24 seconds of active trial time). Keep the tab visible. Export both CSV summary and JSON evidence; a single pilot is not a final scientific result.',
  },
  {
    id: 'results',
    title: 'Interpret the results',
    description:
      'Compare stale-value exposure, false warnings, detection latency and recovery latency. Lower stale exposure is desirable, but must be considered together with unnecessary warnings and recovery.',
    watch:
      'Use Experiment History to review saved runs. Missing detection or recovery is not zero latency. The results concern synthetic browser displays, not real-world vehicle safety.',
  },
];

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

function TutorialReading({ label, value, className }) {
  return (
    <Box>
      <small>{label}</small>

      <strong className={className}>{value}</strong>
    </Box>
  );
}

export const GuidedTutorial = observer(function GuidedTutorial({ store, onLab, onHistory }) {
  const [step, setStep] = useState(0);

  const currentStep = TUTORIAL_STEPS[step];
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

  const receivedSpeed = sample?.value.toFixed(1) ?? 'N/A';

  const handleStartDemo = () => {
    store.inject('silence', 'speed', DEMO_DURATION_MS);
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
    <Box component="section" className="panel tutorial-panel" aria-label="Guided tutorial">
      <Box className="eyebrow">
        GUIDED WALKTHROUGH · STEP {step + 1} OF {totalSteps}
      </Box>

      <LinearProgress variant="determinate" value={progress} aria-label="Tutorial progress" />

      <Box className="tutorial-steps" aria-label="Tutorial steps">
        {TUTORIAL_STEPS.map((item, index) => (
          <ButtonBase
            key={item.id}
            type="button"
            disableRipple
            aria-current={index === step ? 'step' : undefined}
            className={index === step ? 'current' : ''}
            onClick={() => setStep(index)}
          >
            {index + 1}. {item.title}
          </ButtonBase>
        ))}
      </Box>

      <Typography component="h2" variant="inherit">
        {currentStep.title}
      </Typography>

      <Typography component="p" variant="inherit">
        {currentStep.description}
      </Typography>

      {showReadings && (
        <>
          <Box className="tutorial-readings">
            <TutorialReading label="Simulated speed" value={`${simulatedSpeed} km/h`} />

            <TutorialReading label="Last received speed" value={`${receivedSpeed} km/h`} />

            <TutorialReading label="Source age" value={`${sourceAge?.toFixed(0) ?? 'N/A'} ms`} />

            <TutorialReading label="Connection" value={store.connected ? 'Online' : 'Offline'} />
          </Box>

          {showDemo && (
            <>
              <Button
                variant="contained"
                startIcon={<Play size={17} />}
                loading={isDemoLoading}
                disabled={!isDemoReady}
                onClick={handleStartDemo}
              >
                Interrupt speed · {DEMO_DURATION_MS / 1000}s
              </Button>

              <Typography component="p" variant="inherit">
                {getFaultText(store)}
              </Typography>
            </>
          )}

          {showPolicyComparison && (
            <Box className="tutorial-readings">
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
                    label={names[policy]}
                    className={isAccepted ? 'good' : 'warn'}
                    value={isAccepted ? `${sample.value.toFixed(1)} km/h` : 'Unavailable'}
                  />
                );
              })}
            </Box>
          )}
        </>
      )}

      <Box className="tutorial-note">
        <strong>What to look for</strong>

        <Typography component="p" variant="inherit">
          {currentStep.watch}
        </Typography>
      </Box>

      {step === 4 && (
        <Button variant="contained" onClick={onLab}>
          Open research laboratory
        </Button>
      )}

      {step === 5 && (
        <Button variant="contained" onClick={onHistory}>
          Open experiment history
        </Button>
      )}

      <Box className="tutorial-footer">
        <Button disabled={isFirstStep} startIcon={<ArrowLeft size={16} />} onClick={handlePrevious}>
          Previous
        </Button>

        {!isLastStep ? (
          <Button variant="outlined" endIcon={<ArrowRight size={16} />} onClick={handleNext}>
            Next step
          </Button>
        ) : (
          <Button startIcon={<RotateCcw size={16} />} onClick={handleRestart}>
            Restart walkthrough
          </Button>
        )}
      </Box>
    </Box>
  );
});
