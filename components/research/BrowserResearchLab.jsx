import researchStyles from '@/components/research/BrowserResearchLab.module.css';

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

import {
  CircleCheck,
  Download,
  Info,
  Play,
  SlidersHorizontal,
  Square,
  Timer
} from 'lucide-react';

import { ActionButton } from '@/components/common/ActionButton';
import { scoreSignals } from '@/lib/research/researchMetrics';
import { buildPlan } from '@/lib/research/researchPlan';
import { keys, names, policies, signals } from '@/lib/telemetry/model';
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

const withResearchStyles = (value) =>
  [value, ...value.split(/\s+/).map((name) => researchStyles[name]).filter(Boolean)]
    .filter(Boolean)
    .join(' ');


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
    <Box className={`research-config-field ${researchStyles['research-config-field']}`}>
      <Box className={`research-config-label ${researchStyles['research-config-label']}`}>
        <Typography component="span" id={labelId}>{label}</Typography>
        <Tooltip title={helperText} placement="top" enterTouchDelay={0}>
          <IconButton size="small" aria-label={`${label}: ${helperText}`} className="research-config-help">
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
    <div className={`research-workbench ${researchStyles['research-workbench']}`}>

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

      <section className={`panel research-configuration ${researchStyles['research-configuration']}`}>
        <h2>Experiment configuration</h2>
        <p>
          Start with one paired seed to learn the workflow. For a study, choose and document
          thresholds before collecting results. Each pair uses identical random jitter draws across
          its nominal and fault traces.
        </p>
        <Alert severity="warning" variant="outlined" className={`research-visibility-alert ${researchStyles['research-visibility-alert']}`}>
          <AlertTitle>Keep this browser tab visible</AlertTitle>
          Switching tabs, minimizing the browser, or a frame gap above 500 ms stops the run.
          <details className={`research-visibility-details ${researchStyles['research-visibility-details']}`}>
            <summary>Why is this important?</summary>
            Browser experiments measure actual dashboard DOM updates. Browsers may pause or throttle
            these updates in background tabs. Switching tabs, minimizing the browser, or a frame gap
            above 500 ms stops the run to protect measurement validity. Completed trials are retained;
            the unfinished trial is discarded. Closing or reloading the page may lose unsaved data.
          </details>
        </Alert>

        <Box className={`research-config-group ${researchStyles['research-config-group']}`}>
          <Typography component="h3" className={`research-config-heading ${researchStyles['research-config-heading']}`}>
            <SlidersHorizontal size={16} />
            Experiment setup
          </Typography>
          <Box className={`research-config-grid ${researchStyles['research-config-grid']}`}>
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
        <Box className={`research-config-group ${researchStyles['research-config-group']}`}>
          <Typography component="h3" className={`research-config-heading ${researchStyles['research-config-heading']}`}>
            <Timer size={16} />
            Policy parameters and delay
          </Typography>
          <Box className={`research-config-grid ${researchStyles['research-config-grid']}`}>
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
        <details className={`research-details ${researchStyles['research-details']}`} open={mode !== 'single'}>
          <summary>Planned configurations ({plan.length})</summary>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Configuration</th>
                  <th>Fault</th>
                  <th>Target</th>
                  <th>Common (ms)</th>
                  <th>Individual factor</th>
                  <th>Delay factor</th>
                  <th>Seeds</th>
                </tr>
              </thead>
              <tbody>
                {plan.map((c) => (
                  <tr key={c.configurationId}>
                    <td>{c.configurationId}</td>
                    <td>{faultNames[c.fault]}</td>
                    <td>{c.fault === 'disconnect' ? 'All signals' : signals[c.target].label}</td>
                    <td>{c.globalMs}</td>
                    <td>{c.multiplier}×</td>
                    <td>{c.fault === 'jitter' ? c.delayFactor : 'N/A'}</td>
                    <td>{c.repeats}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <details className={`research-details ${researchStyles['research-details']}`}>
          <summary>Inspect reference budgets and thresholds</summary>
          <p>
            Reference budgets are hypothetical application requirements, not policy thresholds or
            vehicle standards. Nominal delivery jitter is 0-20% of each period.
          </p>
          <table>
            <thead>
              <tr>
                <th>Signal</th>
                <th>Period</th>
                <th>Reference age</th>
                <th>Common limit</th>
                <th>Individual limit</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k}>
                  <td>{signals[k].label}</td>
                  <td>{signals[k].period} ms</td>
                  <td>{referenceBudgets[k] * config.referenceScale} ms</td>
                  <td>{config.globalMs} ms</td>
                  <td>{signals[k].period * config.multiplier} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        {overLimit && (
          <Alert severity="warning">
            For memory and browser stability, use at most 10 paired seeds for the full suite and 3
            for sensitivity or delay suites. Larger studies should be split into separately exported
            sessions.
          </Alert>
        )}
        <div className={`experiment-console ${researchStyles['experiment-console']}`} aria-busy={running}>
          <div className={`experiment-console-heading ${researchStyles['experiment-console-heading']}`}>
            <div className={`experiment-state ${researchStyles['experiment-state']}`}>
              <span
                className={withResearchStyles(`experiment-indicator ${running ? 'is-running' : completed ? 'is-complete' : ''}`)}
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
            </div>
            <span className={`experiment-duration ${researchStyles['experiment-duration']}`}>
              {plannedTotal} trials · {plannedTotal * 12} s active time
            </span>
          </div>
          <div className={`experiment-buttons ${researchStyles['experiment-buttons']}`}>
            <Tooltip title="Starts the paired browser benchmark using the currently selected configuration.">
              <span>
                <Button
                  className="experiment-run-button"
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
              </span>
            </Tooltip>
            <Tooltip title="Gracefully stops the current run and retains only completed trials.">
              <span>
                <Button
                  className="experiment-stop-button"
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
              </span>
            </Tooltip>
          </div>
          <div className={`experiment-progress-heading ${researchStyles['experiment-progress-heading']}`}>
            <span role="status">{status}</span>
            <strong ref={progressLabel}>{Math.round(progress * 100)}%</strong>
          </div>
          <progress ref={progressBar} max={1} aria-label="Experiment completion" />
          <div className={`experiment-progress-footer ${researchStyles['experiment-progress-footer']}`}>
            <span>
              {trials.length} / {displayTotal} completed trials
            </span>
            <span ref={elapsedLabel}>
              0:00 / {Math.floor((displayTotal * durationMs) / 60000)}:
              {String(((displayTotal * durationMs) / 1000) % 60).padStart(2, '0')}
            </span>
          </div>
        </div>
      </section>
      <section className="panel">
        <h2>Live paired displays</h2>
        <p>
          All three displays receive the same scheduled samples. The interface replaces rejected
          values with “Unavailable”. Keep this tab visible.
        </p>
        <div className={`research-displays ${researchStyles['research-displays']}`} ref={root}>
          {policies.map((policy) => (
            <div className={`research-display ${researchStyles['research-display']}`} key={policy}>
              <h3>{names[policy]}</h3>
              {keys.map((signal) => (
                <div className={`research-reading ${researchStyles['research-reading']}`} key={signal}>
                  <span>{signals[signal].label}</span>
                  <strong data-research-cell={cellId(policy, signal)}>Unavailable</strong>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Experiment evidence</h2>
        <p>
          Summary CSV retains legacy pilot metrics for comparison. The corrected per-signal export
          clips intervals at warm-up and scores all observed states. Signal results CSV provides
          per-signal exposure, reference sensitivity, warning onset, detection and recovery. Missing
          events are N/A. Do not pool different configurations. Frame-observed DOM states are not
          physical screen-paint measurements.
        </p>
        <div className={`actions evidence-actions ${researchStyles['evidence-actions']}`}>
          <ActionButton
            variant="contained"
            successMessage="Summary download requested."
            startIcon={<Download />}
            disabled={!rows.length || running}
            action={exportCsv}
          >
            Summary CSV
          </ActionButton>
          <ActionButton
            variant="outlined"
            successMessage="Evidence download requested."
            startIcon={<Download />}
            disabled={(!rows.length && !interruptionNotice) || running}
            action={exportEvidence}
          >
            Raw evidence JSON
          </ActionButton>
          <ActionButton
            variant="outlined"
            successMessage="Per-signal download requested."
            startIcon={<Download />}
            disabled={!rows.length || running}
            action={exportSignalCsv}
          >
            Signal results CSV
          </ActionButton>
        </div>
        <p>
          Showing the latest {Math.min(rows.length, 60)} of {rows.length} policy rows. Exports
          include every completed trial.
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Seed</th>
                <th>Scenario</th>
                <th>Policy</th>
                <th>Exposure (signal-ms)</th>
                <th>False warning (%)</th>
                <th>Detection (ms)</th>
                <th>Recovery (ms)</th>
                <th>Max frame gap (ms)</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(-60).map((row) => (
                <tr key={`${row.configurationId}-${row.seed}-${row.scenario}-${row.policy}`}>
                  <td>{row.configurationId}</td>
                  <td>{row.seed}</td>
                  <td>{faultNames[row.scenario]}</td>
                  <td>{names[row.policy]}</td>
                  <td>{row.exposure.toFixed(1)}</td>
                  <td>{row.falseWarningPct?.toFixed(2) ?? 'N/A'}</td>
                  <td>{row.detectionMs?.toFixed(1) ?? 'N/A'}</td>
                  <td>{row.recoveryMs?.toFixed(1) ?? 'N/A'}</td>
                  <td>{row.maxFrameGapMs.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
