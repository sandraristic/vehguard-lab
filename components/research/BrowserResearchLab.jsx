import { useEffect, useId, useRef, useState } from 'react';

import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Tooltip from '@mui/material/Tooltip';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { CircleCheck, Info, Play, SlidersHorizontal, Square, Timer } from 'lucide-react';

import { LivePairedDisplays } from '@/components/research/LivePairedDisplays';
import { ExperimentEvidence } from '@/components/research/ExperimentEvidence';
import { ExperimentDetails } from '@/components/research/ExperimentDetails';

import { scoreSignals } from '@/lib/research/researchMetrics';
import { buildPlan } from '@/lib/research/researchPlan';
import { keys, policies, signals } from '@/lib/telemetry/model';
import {
  connectedAt,
  createTrace,
  durationMs,
  faultEndMs,
  faultStartMs,
  referenceBudgets,
  warmupMs,
} from '@/lib/research/researchTrace';
import { saveExperiment } from '@/services/experimentHistory';

const styles = {
  workbench: {
    display: 'grid',
    gap: '16px',
    minWidth: 0,
    '& > .panel': {
      marginBottom: 0,
    },
    '#main-content & .MuiButton-root': {
      minHeight: '32px',
      padding: '5px 10px',
      fontSize: '12px',
    },
  },

  configuration: {
    containerType: 'inline-size',
    minWidth: 0,
  },

  heading: {
    mb: '16px',
    '& h2': {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      fontSize: '20px',
      fontWeight: 700,
      letterSpacing: '-0.025em',
      margin: '0 0 8px',
      '& svg': {
        color: 'var(--accent)',
        flexShrink: 0,
      },
    },
    '& p': {
      maxWidth: '850px',
      color: 'var(--muted)',
      fontSize: '13px',
      lineHeight: 1.7,
      margin: 0,
    },
  },

  visibilityAlert: {
    '&.MuiAlert-root': {
      margin: '12px 0 16px',
      padding: '6px 12px',
      alignItems: 'flex-start',
      fontSize: '12px',
      border: '1px solid var(--amber)',
      backgroundColor: 'var(--amber-bg)',
      color: 'var(--amber)',
      borderRadius: '14px',
    },
    '& .MuiAlert-message': {
      padding: '4px 0',
      width: '100%',
      lineHeight: 1.55,
    },
    '& .MuiAlertTitle-root': {
      margin: '0 0 3px',
      fontSize: '13px',
      fontWeight: 700,
    },
    '& .MuiAlert-icon': {
      color: 'var(--amber)',
    },
  },

  visibilityDetails: {
    mt: '5px',
    lineHeight: 1.5,
    '& summary': {
      width: 'fit-content',
      cursor: 'pointer',
      fontWeight: 600,
      textDecoration: 'underline',
      textUnderlineOffset: '3px',
    },
    '&[open] summary': {
      mb: '5px',
    },
  },

  configGroup: {
    mt: '14px',
  },

  dividedGroup: {
    pt: '12px',
    borderTop: '1px solid var(--edge)',
  },

  configHeading: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    margin: '0 0 9px',
    fontSize: '13px',
    fontWeight: 700,
    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  configGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '12px',
    '@container (max-width: 860px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
    '@container (max-width: 420px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  configField: {
    minWidth: 0,
    '& .MuiOutlinedInput-root': {
      minHeight: '36px',
      fontSize: '12px',
      borderRadius: '9px !important',
    },
    '& .MuiSelect-select.MuiSelect-outlined': {
      minHeight: '18px',
      padding: '8px 30px 8px 10px',
      lineHeight: '18px',
    },
    '& .MuiSelect-icon': {
      fontSize: '18px',
    },
  },

  configLabel: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '4px',
    minHeight: '26px',
    mb: '4px',
    color: 'var(--muted)',
    '& .MuiTypography-root': {
      fontSize: '11px',
      fontWeight: 600,
      lineHeight: 1.3,
    },
  },

  configHelp: {
    flexShrink: 0,
    padding: '5px',
    color: 'var(--muted)',
    '&:hover': {
      color: 'var(--accent)',
    },
  },

  console: {
    mt: '24px',
    p: '12px',
    minWidth: 0,
    border: '1px solid var(--edge)',
    borderRadius: '18px',
    backgroundColor: 'var(--surface-low)',
    color: 'var(--ink)',
    boxShadow: 'none',
    '& progress': {
      display: 'block',
      appearance: 'none',
      width: '100%',
      height: '9px',
      overflow: 'hidden',
      border: 0,
      borderRadius: '999px',
      margin: '12px 0 10px',
      backgroundColor: 'var(--surface-high)',
      accentColor: 'var(--accent)',
      '&::-webkit-progress-bar': {
        borderRadius: '999px',
        backgroundColor: 'var(--surface-high)',
      },
      '&::-webkit-progress-value': {
        borderRadius: '999px',
        backgroundColor: 'var(--accent)',
        transition: 'width 220ms linear',
      },
      '&::-moz-progress-bar': {
        borderRadius: '999px',
        backgroundColor: 'var(--accent)',
      },
      '@media (prefers-reduced-motion: reduce)': {
        '&::-webkit-progress-value': {
          transition: 'none',
        },
      },
    },
  },

  consoleHeading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '10px',
  },

  state: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--ink)',
  },

  indicator: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
    backgroundColor: '#7894aa',
  },

  runningIndicator: {
    backgroundColor: '#67e5ee',
    boxShadow: '0 0 0 5px #43d9eb20, 0 0 14px #43d9eb70',
    animation: 'vehguard-experiment-pulse 1.6s ease-in-out infinite',
    '@keyframes vehguard-experiment-pulse': {
      '50%': { opacity: 0.48 },
    },
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },

  completedIndicator: {
    backgroundColor: '#69e5aa',
    boxShadow: '0 0 0 5px #69e5aa15',
  },

  duration: {
    fontSize: '12px',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted)',
  },

  buttons: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    margin: '22px 0 26px',
    '@media (max-width: 560px)': {
      '& > span': { width: '100%' },
      '& .MuiButton-root': { width: '100%' },
    },
  },

  button: {
    minWidth: 0,
    minHeight: '38px',
    padding: '12px 20px',
    fontSize: '13px',
    fontWeight: 650,
    textTransform: 'none',
    borderRadius: '20px',
    boxShadow: 'none',
    transition: 'background 180ms ease, box-shadow 180ms ease, transform 180ms ease',
    '&.Mui-disabled': {
      backgroundColor: 'var(--surface-high)',
      color: 'var(--muted)',
      borderColor: 'var(--edge)',
      boxShadow: 'none',
    },
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  runButton: {
    '&:not(.Mui-disabled)': {
      backgroundColor: 'var(--primary)',
      color: 'var(--primary-ink)',
    },
    '&:not(.Mui-disabled):hover': {
      backgroundColor: 'var(--primary)',
      color: 'var(--primary-ink)',
      boxShadow: '0 6px 24px #43d9eb40',
      transform: 'translateY(-1px)',
    },
    '&.Mui-disabled': {
      border: '1px solid var(--edge)',
    },
  },

  stopButton: {
    '&:not(.Mui-disabled), &:not(.Mui-disabled):hover': {
      backgroundColor: 'var(--danger-bg)',
      color: 'var(--danger)',
      borderColor: 'var(--danger)',
    },
  },

  progressHeading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '10px',
    fontSize: '13px',
    color: 'var(--ink)',
    '& strong': {
      fontSize: '20px',
      fontVariantNumeric: 'tabular-nums',
      color: 'var(--accent)',
    },
  },

  progressFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '10px',
    fontSize: '12px',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted)',
  },
};

const faultNames = {
  nominal: 'Nominal + jitter',
  silence: 'Signal suppression',
  replay: 'Stale-message replay',
  jitter: 'Additional delivery delay',
  disconnect: 'Connection loss',
};
const initialMetric = () => ({
  exposure: 0,
  freshTime: 0,
  falseWarning: 0,
  staleTime: 0,
  firstStale: null,
  warning: null,
  recovery: null,
  freshArrival: null,
});
const cellId = (policy, signal) => `${policy}-${signal}`;
const save = (filename, body, type) => {
  const url = URL.createObjectURL(new Blob(typeof body === 'string' ? [body] : body, { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
const ConfigurationSelect = ({ label, helperText, children, ...props }) => {
  const id = useId();
  const labelId = `${id}-label`;

  return (
    <Box sx={styles.configField}>
      <Box sx={styles.configLabel}>
        <Typography component="span" id={labelId}>
          {label}
        </Typography>
        <Tooltip title={helperText} placement="top" enterTouchDelay={0}>
          <IconButton size="small" aria-label={`${label}: ${helperText}`} sx={styles.configHelp}>
            <Info size={14} />
          </IconButton>
        </Tooltip>
      </Box>
      <TextField
        {...props}
        id={id}
        select
        fullWidth
        size="small"
        slotProps={{ select: { labelId } }}
      >
        {children}
      </TextField>
    </Box>
  );
};

export const BrowserResearchLab = ({ onBusyChange }) => {
  const [config, setConfig] = useState({
    target: 'speed',
    fault: 'replay',
    repeats: 1,
    globalMs: 1500,
    multiplier: 3,
    referenceScale: 1,
    delayFactor: 1.4,
  });
  const [mode, setMode] = useState('single');
  const interruption = useRef('');
  const [interruptionNotice, setInterruptionNotice] = useState('');
  const [saveNotice, setSaveNotice] = useState('');
  const [confirmStop, setConfirmStop] = useState(false);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('Ready to run a paired pilot.');
  const [trials, setTrials] = useState([]);
  const [progress, setProgress] = useState(0);
  const [stopping, setStopping] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [runTotal, setRunTotal] = useState(null);
  const progressBar = useRef(null);
  const progressLabel = useRef(null);
  const elapsedLabel = useRef(null);
  const root = useRef(null);
  const cancel = useRef(false);
  const active = useRef(false);
  useEffect(
    () => () => {
      cancel.current = true;
    },
    [],
  );
  useEffect(() => {
    if (progressBar.current && !running) progressBar.current.value = progress;
  }, [running, progress]);
  const rows = trials.flatMap((trial) => trial.rows);
  const plan = buildPlan(config, mode);
  const plannedTotal = plan.reduce((sum, c) => sum + 2 * c.repeats, 0);
  const displayTotal = runTotal ?? plannedTotal;
  const overLimit =
    mode === 'suite' ? config.repeats > 10 : mode !== 'single' && config.repeats > 3;
  const update = (key, value) => setConfig((old) => ({ ...old, [key]: value }));
  // Update the progress display at low frequency, outside the measured cells.
  const updateProgress = (trialUnits, totalTrials) => {
    const fraction = Math.min(1, trialUnits / totalTrials);
    if (progressBar.current) progressBar.current.value = fraction;
    if (progressLabel.current) progressLabel.current.textContent = `${Math.floor(fraction * 100)}%`;
    if (elapsedLabel.current) {
      const elapsed = Math.floor((trialUnits * durationMs) / 1000);
      const total = (totalTrials * durationMs) / 1000;
      const format = (seconds) =>
        `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      elapsedLabel.current.textContent = `${format(elapsed)} / ${format(total)}`;
    }
  };
  const runTrial = (fixed, scenario, seed, cells, finishedCount, total) => {
    return new Promise((resolve, reject) => {
      const trace = createTrace(scenario, fixed.target, seed, fixed.delayFactor);
      const observations = [];
      const metrics = Object.fromEntries(policies.map((p) => [p, initialMetric()]));
      const snapshot = {};
      let cursor = 0;
      let start = null;
      let last = 0;
      let maxFrameGapMs = 0;
      let deliveredFreshAt = null;
      let previous = [];
      let lastProgressUpdate = -250;
      // DOM is updated at one animation callback and inspected at the next.
      // This is a frame-boundary observation, not proof of physical screen paint.
      let frameId = 0;
      let settled = false;
      const cleanup = () => {
        cancelAnimationFrame(frameId);
        document.removeEventListener('visibilitychange', hidden);
      };
      const finish = (trial) => {
        if (!settled) {
          settled = true;
          cleanup();
          resolve(trial);
        }
      };
      const hidden = () => {
        if (document.hidden) {
          interruption.current ||= 'The browser tab became hidden.';
          cancel.current = true;
          setInterruptionNotice(interruption.current);
          finish(null);
        }
      };
      document.addEventListener('visibilitychange', hidden);
      const schedule = () => {
        frameId = requestAnimationFrame((clock) => {
          try {
            frame(clock);
          } catch (error) {
            if (!settled) {
              settled = true;
              cleanup();
              reject(error);
            }
          }
        });
      };
      const frame = (clock) => {
        if (document.hidden) {
          hidden();
          return;
        }
        if (cancel.current) {
          finish(null);
          return;
        }
        if (start !== null && clock - start - last > 500) {
          interruption.current = 'A browser frame gap exceeded 500 ms.';
          setInterruptionNotice(interruption.current);
          finish(null);
          return;
        }
        start ??= clock;
        const t = Math.min(durationMs, clock - start);
        if (t - lastProgressUpdate >= 250 || t >= durationMs) {
          updateProgress(finishedCount + t / durationMs, total);
          lastProgressUpdate = t;
        }
        const dt = t - last;
        maxFrameGapMs = Math.max(maxFrameGapMs, dt);
        for (const old of previous) {
          const cell = cells.get(cellId(old.policy, old.signal));
          const accepted = cell.textContent !== 'Unavailable';
          const observed = { ...old, at: t, accepted };
          observations.push(observed);
          if (last < warmupMs || old.sourceMs === null) continue;
          const metric = metrics[old.policy];
          const boundary = old.sourceMs + referenceBudgets[old.signal] * fixed.referenceScale;
          const stale = last > boundary;
          const freshDuration = Math.max(0, Math.min(dt, boundary - last));
          const staleDuration = dt - freshDuration;
          metric.staleTime += staleDuration;
          metric.freshTime += freshDuration;
          if (accepted) metric.exposure += staleDuration;
          else metric.falseWarning += freshDuration;
          if (old.signal !== fixed.target || scenario === 'nominal') continue;
          if (last >= faultStartMs && last < faultEndMs && stale) {
            metric.firstStale ??= last;
            if (!accepted) metric.warning ??= t;
          }
          if (
            deliveredFreshAt !== null &&
            last >= deliveredFreshAt &&
            accepted &&
            !stale &&
            old.sourceMs >= faultEndMs
          ) {
            metric.recovery ??= t;
          }
        }
        if (t >= durationMs) {
          const result = policies.map((policy) => {
            const metric = metrics[policy];
            metric.freshArrival = deliveredFreshAt;
            return {
              ...fixed,
              ...metric,
              policy,
              scenario,
              seed,
              maxFrameGapMs,
              falseWarningPct:
                scenario === 'nominal' && metric.freshTime
                  ? (100 * metric.falseWarning) / metric.freshTime
                  : null,
              detectionMs:
                metric.warning !== null && metric.firstStale !== null
                  ? metric.warning - metric.firstStale
                  : null,
              recoveryMs:
                metric.recovery !== null && deliveredFreshAt !== null
                  ? metric.recovery - deliveredFreshAt
                  : null,
            };
          });
          const signalRows = scoreSignals(fixed, scenario, seed, observations);
          finish({
            config: fixed,
            scenario,
            seed,
            trace,
            observations,
            rows: result,
            signalRows,
          });
          return;
        }
        const connected = connectedAt(scenario, t);
        while (cursor < trace.length && trace[cursor].due <= t) {
          const sample = trace[cursor++].sample;
          if (!connected) continue;
          snapshot[sample.signal] = sample;
          if (
            scenario !== 'nominal' &&
            sample.signal === fixed.target &&
            sample.sourceMs >= faultEndMs &&
            t - sample.sourceMs <= referenceBudgets[sample.signal] * fixed.referenceScale
          )
            deliveredFreshAt ??= t;
        }
        previous = [];
        for (const policy of policies) {
          for (const signal of keys) {
            const sample = snapshot[signal];
            const limit =
              policy === 'global' ? fixed.globalMs : signals[signal].period * fixed.multiplier;
            const accepted =
              !!sample && connected && (policy === 'connection' || t - sample.sourceMs <= limit);
            const cell = cells.get(cellId(policy, signal));
            cell.textContent = accepted
              ? `${sample.value.toFixed(1)} ${signals[signal].unit}`
              : 'Unavailable';
            cell.className = accepted ? 'research-accepted' : 'research-unavailable';
            previous.push({
              renderedAt: t,
              at: t,
              signal,
              policy,
              accepted,
              sourceMs: sample?.sourceMs ?? null,
              sequence: sample?.sequence ?? null,
              connected,
            });
          }
        }
        last = t;
        schedule();
      };
      schedule();
    });
  };

  const run = async () => {
    if (active.current || saving || !root.current || document.hidden || overLimit) return;
    const cells = new Map();
    root.current
      .querySelectorAll('[data-research-cell]')
      .forEach((cell) => cells.set(cell.dataset.researchCell, cell));
    if (cells.size !== keys.length * policies.length) return;
    const planned = buildPlan(config, mode);
    const total = planned.reduce((sum, c) => sum + 2 * c.repeats, 0);
    interruption.current = '';
    setInterruptionNotice('');
    setSaveNotice('');
    const interrupt = () => {
      if (document.hidden && !cancel.current) {
        interruption.current = 'The browser tab became hidden.';
        cancel.current = true;
        setInterruptionNotice(interruption.current);
        setConfirmStop(false);
        setStopping(true);
      }
    };
    document.addEventListener('visibilitychange', interrupt);
    const beforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    active.current = true;
    cancel.current = false;
    setRunning(true);
    onBusyChange(true);
    setStopping(false);
    setCompleted(false);
    setRunTotal(total);
    setTrials([]);
    setProgress(0);
    updateProgress(0, total);
    const finished = [];
    try {
      for (const fixed of planned) {
        const scenarios = ['nominal', fixed.fault];
        for (let i = 0; i < fixed.repeats; i++) {
          for (const scenario of scenarios) {
            if (cancel.current) {
              setStatus(interruption.current || 'Stopped. Completed trials retained.');
              return;
            }
            const seed = 123 + i;
            setStatus(
              `Configuration ${fixed.configurationId}, trial ${finished.length + 1}/${total}: ${faultNames[scenario]}`,
            );
            const trial = await runTrial(fixed, scenario, seed, cells, finished.length, total);
            if (!trial) {
              if (!interruption.current && !cancel.current)
                interruption.current = 'A browser frame gap exceeded 500 ms.';
              if (interruption.current) setInterruptionNotice(interruption.current);
              setStatus(
                cancel.current
                  ? `${interruption.current || 'Stopped.'} Completed trials retained; incomplete trial discarded.`
                  : 'Trial interrupted. Keep this tab visible and avoid long browser stalls.',
              );
              return;
            }
            finished.push(trial);
            setTrials([...finished]);
            setProgress(finished.length / total);
            updateProgress(finished.length, total);
          }
        }
      }
      if (cancel.current) return;
      setCompleted(true);
      setStatus('Complete. Export the paired observations and summary.');
    } catch (error) {
      setStatus(`Experiment failed: ${String(error)}`);
    } finally {
      document.removeEventListener('visibilitychange', interrupt);
      setSaving(true);
      if (finished.length) {
        try {
          await saveExperiment({
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            complete: finished.length === total && !cancel.current && !interruption.current,
            evidence: {
              version: '3.0.0',
              userAgent: navigator.userAgent,
              referenceBudgets,
              trials: finished,
              complete: finished.length === total && !cancel.current && !interruption.current,
              interruptionReason: interruption.current || null,
              plannedTrials: total,
            },
          });
        } catch (error) {
          setSaveNotice(`Local save failed: ${String(error)}. Export evidence manually.`);
        }
      }
      window.removeEventListener('beforeunload', beforeUnload);
      setSaving(false);
      active.current = false;
      setRunning(false);
      onBusyChange(false);
      setStopping(false);
      updateProgress(finished.length, total);
    }
  };

  const exportEvidence = () => {
    const metadata = JSON.stringify({
      version: '3.0.0',
      userAgent: navigator.userAgent,
      referenceBudgets,
      complete: completed,
      interruptionReason: interruption.current || null,
      plannedTrials: runTotal,
    });
    const parts = [metadata.slice(0, -1), ',"trials":['];
    trials.forEach((trial, index) => {
      if (index) parts.push(',');
      parts.push(JSON.stringify(trial));
    });
    parts.push(']}');
    save('vehguard-browser-evidence.json', parts, 'application/json');
  };
  const exportSignalCsv = () => {
    const data = trials.flatMap((trial) => trial.signalRows ?? []);
    if (!data.length) return;
    const columns = Object.keys(data[0]);
    save(
      'vehguard-signal-results.csv',
      [
        columns.join(','),
        ...data.map((row) => columns.map((key) => row[key] ?? '').join(',')),
      ].join('\n'),
      'text/csv',
    );
  };
  const exportCsv = () => {
    if (!rows.length) return;
    const columns = Object.keys(rows[0]);
    save(
      'vehguard-browser-summary.csv',
      [
        columns.join(','),
        ...rows.map((row) => columns.map((key) => row[key] ?? '').join(',')),
      ].join('\n'),
      'text/csv',
    );
  };
  return (
    <Box sx={styles.workbench}>
      {confirmStop && running && !saving && (
        <Dialog open onClose={() => setConfirmStop(false)}>
          <DialogTitle>Stop the experiment?</DialogTitle>
          <DialogContent>
            Completed trials will be saved. The current unfinished trial will be discarded.
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmStop(false)}>Continue experiment</Button>
            <Button
              color="error"
              onClick={() => {
                setConfirmStop(false);
                cancel.current = true;
                setStopping(true);
              }}
            >
              Stop experiment
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {interruptionNotice && (
        <Alert
          severity="error"
          role="alert"
          sx={{ position: 'sticky', top: 8, zIndex: 10, boxShadow: 4 }}
        >
          <AlertTitle>Experiment interrupted</AlertTitle>
          {interruptionNotice} The unfinished trial was discarded. {trials.length} of {displayTotal}{' '}
          trials retained. Start a new run to repeat the experiment.
        </Alert>
      )}
      {saveNotice && <Alert severity="warning">{saveNotice}</Alert>}

      <Box component="section" className="panel" sx={styles.configuration}>
        <Box sx={styles.heading}>
          <Typography component="h2" variant="inherit">
            <SlidersHorizontal size={21} aria-hidden="true" />
            Experiment configuration
          </Typography>

          <Typography component="p" variant="inherit">
            Start with one paired seed to learn the workflow. For a study, choose and document
            thresholds before collecting results. Each pair uses identical random jitter draws
            across its nominal and fault traces.
          </Typography>
        </Box>
        <Alert severity="warning" variant="outlined" sx={styles.visibilityAlert}>
          <AlertTitle>Keep this browser tab visible</AlertTitle>
          Switching tabs, minimizing the browser, or a frame gap above 500 ms stops the run.
          <Box component="details" sx={styles.visibilityDetails}>
            <Box component="summary">Why is this important?</Box>
            Browser experiments measure actual dashboard DOM updates. Browsers may pause or throttle
            these updates in background tabs. Switching tabs, minimizing the browser, or a frame gap
            above 500 ms stops the run to protect measurement validity. Completed trials are
            retained; the unfinished trial is discarded. Closing or reloading the page may lose
            unsaved data.
          </Box>
        </Alert>

        <Box sx={styles.configGroup}>
          <Typography component="h3" sx={styles.configHeading}>
            <SlidersHorizontal size={16} />
            Experiment setup
          </Typography>
          <Box sx={styles.configGrid}>
            <ConfigurationSelect
              label="Run mode"
              value={mode}
              disabled={running}
              onChange={(e) => setMode(e.target.value)}
              helperText="Single: one configuration. Suite: seven pilot configurations. Sensitivity: replay at alternative policy thresholds. Delay suite: three delay levels per signal."
            >
              <MenuItem value="single">Single configuration</MenuItem>
              <MenuItem value="suite">Full seven-scenario suite</MenuItem>
              <MenuItem value="sensitivity">Threshold sensitivity suite</MenuItem>
              <MenuItem value="delay">Delay intensity suite</MenuItem>
            </ConfigurationSelect>
            <ConfigurationSelect
              label="Fault scenario"
              helperText="Choose what happens between seconds 4 and 8. Each seed also runs a matching nominal trial without the induced fault."
              value={config.fault}
              disabled={running || mode !== 'single'}
              onChange={(e) => update('fault', e.target.value)}
            >
              {['replay', 'silence', 'jitter', 'disconnect'].map((f) => (
                <MenuItem key={f} value={f}>
                  {faultNames[f]}
                </MenuItem>
              ))}
            </ConfigurationSelect>
            <ConfigurationSelect
              label="Target signal"
              helperText="Choose which measurement is suppressed, delayed or replayed. Connection loss affects all seven signals regardless of this choice."
              value={config.target}
              disabled={running || mode !== 'single'}
              onChange={(e) => update('target', e.target.value)}
            >
              {keys.map((k) => (
                <MenuItem key={k} value={k}>
                  {signals[k].label}
                </MenuItem>
              ))}
            </ConfigurationSelect>
            <ConfigurationSelect
              label="Paired seeds"
              helperText="Number of matched trace pairs with different deterministic jitter. One seed = two 12-second trials; all three policies see the same inputs."
              value={config.repeats}
              disabled={running}
              onChange={(e) => update('repeats', Number(e.target.value))}
            >
              {[1, 3, 5, 10, 30].map((v) => (
                <MenuItem key={v} value={v}>
                  {v}
                </MenuItem>
              ))}
            </ConfigurationSelect>
          </Box>
        </Box>
        <Box sx={[styles.configGroup, styles.dividedGroup]}>
          <Typography component="h3" sx={styles.configHeading}>
            <Timer size={16} />
            Policy parameters and delay
          </Typography>
          <Box sx={styles.configGrid}>
            <ConfigurationSelect
              label="Common limit (ms)"
              helperText="Maximum source age for the common-timeout policy. Each signal is checked independently; a new battery message cannot refresh speed."
              value={config.globalMs}
              disabled={running || mode === 'sensitivity'}
              onChange={(e) => update('globalMs', Number(e.target.value))}
            >
              {[150, 300, 750, 1500, 2500, 4500, 6000].map((v) => (
                <MenuItem key={v} value={v}>
                  {v}
                </MenuItem>
              ))}
            </ConfigurationSelect>
            <ConfigurationSelect
              label="Individual limit × period"
              helperText="Multiply each signal’s expected update interval by this factor. For example, 3 × 50 ms gives speed a 150 ms limit."
              value={config.multiplier}
              disabled={running || mode === 'sensitivity'}
              onChange={(e) => update('multiplier', Number(e.target.value))}
            >
              {[2, 3, 4, 5].map((v) => (
                <MenuItem key={v} value={v}>
                  {v}×
                </MenuItem>
              ))}
            </ConfigurationSelect>
            <ConfigurationSelect
              label="Reference budget scale"
              helperText="Selects the reference for the legacy summary. Per-signal results also score identical observations at 0.75×, 1× and 1.25× without changing either policy."
              value={config.referenceScale}
              disabled={running}
              onChange={(e) => update('referenceScale', Number(e.target.value))}
            >
              {[0.75, 1, 1.25].map((v) => (
                <MenuItem key={v} value={v}>
                  {v}×
                </MenuItem>
              ))}
            </ConfigurationSelect>
            <ConfigurationSelect
              label="Extra delivery delay × period"
              value={config.delayFactor}
              disabled={
                running ||
                mode === 'delay' ||
                mode === 'sensitivity' ||
                (mode === 'single' && config.fault !== 'jitter')
              }
              onChange={(e) => update('delayFactor', Number(e.target.value))}
              helperText="Adds this multiple of the signal period to normal delivery jitter. Applies to delay scenarios only."
            >
              {[1.4, 2, 3].map((v) => (
                <MenuItem key={v} value={v}>
                  {v}×
                </MenuItem>
              ))}
            </ConfigurationSelect>
          </Box>
        </Box>
        <ExperimentDetails plan={plan} config={config} mode={mode} faultNames={faultNames} />
        {overLimit && (
          <Alert severity="warning">
            For memory and browser stability, use at most 10 paired seeds for the full suite and 3
            for sensitivity or delay suites. Larger studies should be split into separately exported
            sessions.
          </Alert>
        )}
        <Box sx={styles.console} aria-busy={running}>
          <Box sx={styles.consoleHeading}>
            <Box sx={styles.state}>
              <Box
                component="span"
                sx={[
                  styles.indicator,
                  running ? styles.runningIndicator : completed ? styles.completedIndicator : {},
                ]}
              />
              {running
                ? stopping
                  ? 'Stopping'
                  : 'Experiment in progress'
                : completed
                  ? 'Experiment complete'
                  : interruptionNotice
                    ? 'Experiment interrupted'
                    : 'Experiment runner'}
            </Box>
            <Box component="span" sx={styles.duration}>
              {plannedTotal} trials · {plannedTotal * 12} s active time
            </Box>
          </Box>
          <Box sx={styles.buttons}>
            <Tooltip title="Starts the paired browser benchmark using the currently selected configuration.">
              <Box component="span">
                <Button
                  sx={[styles.button, styles.runButton]}
                  variant="contained"
                  startIcon={
                    running ? (
                      <CircularProgress size={18} thickness={4.5} color="inherit" />
                    ) : completed ? (
                      <CircleCheck size={19} />
                    ) : (
                      <Play size={19} />
                    )
                  }
                  disabled={running || overLimit}
                  onClick={() => void run()}
                >
                  {saving
                    ? 'Saving evidence…'
                    : running
                      ? 'Running experiment…'
                      : completed
                        ? 'Run again'
                        : 'Run experiment'}
                </Button>
              </Box>
            </Tooltip>
            <Tooltip title="Gracefully stops the current run and retains only completed trials.">
              <Box component="span">
                <Button
                  sx={[styles.button, styles.stopButton]}
                  variant="outlined"
                  startIcon={
                    stopping ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <Square size={15} fill="currentColor" />
                    )
                  }
                  disabled={!running || stopping || saving}
                  onClick={() => setConfirmStop(true)}
                >
                  {stopping ? 'Stopping…' : 'Stop experiment'}
                </Button>
              </Box>
            </Tooltip>
          </Box>
          <Box sx={styles.progressHeading}>
            <Box component="span" role="status">
              {status}
            </Box>
            <Box component="strong" ref={progressLabel}>
              {Math.round(progress * 100)}%
            </Box>
          </Box>
          <Box component="progress" ref={progressBar} max={1} aria-label="Experiment completion" />
          <Box sx={styles.progressFooter}>
            <Box component="span">
              {trials.length} / {displayTotal} completed trials
            </Box>
            <Box component="span" ref={elapsedLabel}>
              0:00 / {Math.floor((displayTotal * durationMs) / 60000)}:
              {String(((displayTotal * durationMs) / 1000) % 60).padStart(2, '0')}
            </Box>
          </Box>
        </Box>
      </Box>

      <LivePairedDisplays displayRef={root} cellId={cellId} />

      <ExperimentEvidence
        rows={rows}
        running={running}
        interruptionNotice={interruptionNotice}
        faultNames={faultNames}
        exportCsv={exportCsv}
        exportEvidence={exportEvidence}
        exportSignalCsv={exportSignalCsv}
      />
    </Box>
  );
};
