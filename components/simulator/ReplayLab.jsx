import simulatorStyles from '@/components/simulator/Simulator.module.css';

import { useState } from 'react';
import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Slider from '@mui/material/Slider';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';

import {
  History,
  Download } from 'lucide-react';

import { ActionButton } from '@/components/common/ActionButton';
import { keys, names, policies, signals, valid } from '@/lib/telemetry/model';

const withSimulatorStyles = (value) =>
  [value, ...value.split(/\s+/).map((name) => simulatorStyles[name]).filter(Boolean)]
    .filter(Boolean)
    .join(' ');


const RECORDING_INTERVAL_MS = 100;
const GLOBAL_TIMEOUT_MS = 1500;

export const ReplayLab = observer(({ store }) => {
  const [target, setTarget] = useState('speed');
  const [index, setIndex] = useState(0);
  const [follow, setFollow] = useState(true);

  const frames = store.frames;
  const signal = signals[target];

  const lastFrameIndex = Math.max(0, frames.length - 1);

  const position = follow ? lastFrameIndex : Math.min(index, lastFrameIndex);

  const frame = frames[position];
  const sample = frame?.snapshot[target];

  const sourceAge = sample ? Math.max(0, frame.now - sample.sourceMs) : null;

  const handleStartRecording = () => {
    store.startRecording();
    setFollow(true);
  };

  const handleStopRecording = () => {
    store.stopRecording();
  };

  const handleTargetChange = (event) => {
    setTarget(event.target.value);
  };

  const handlePositionChange = (_, value) => {
    store.stopRecording();
    setFollow(false);
    setIndex(value);
  };

  const handleLatestFrame = () => {
    setFollow(true);
  };

  const exportFrames = () => {
    const evidence = {
      intervalMs: RECORDING_INTERVAL_MS,
      frames,
      events: store.events,
    };

    const blob = new Blob([JSON.stringify(evidence, null, 2)], { type: 'application/json' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'vehguard-replay.json';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <Box component="section" className="panel mission-panel replay-panel">
      <Box className="section-head">
        <Box>
          <Box className="eyebrow">
            <History size={16} />
            SESSION REPLAY
          </Box>

          <Typography component="h2" variant="inherit">
            Inspect any recorded moment
          </Typography>
        </Box>

        <span className={`session-tag ${simulatorStyles['session-tag']}`}>{store.recording ? 'Recording' : 'Paused'}</span>
      </Box>

      <Typography component="p" variant="inherit">
        Record a local simulation, then scrub through the captured telemetry. The replay does not
        change the live vehicle or send messages.
      </Typography>

      <Box className="actions">
        <Button variant="contained" loading={store.recording} onClick={handleStartRecording}>
          {store.recording ? 'Recording…' : 'New recording'}
        </Button>

        <Button variant="outlined" onClick={handleStopRecording} disabled={!store.recording}>
          Stop recording
        </Button>

        <ActionButton
          variant="outlined"
          action={exportFrames}
          disabled={!frames.length}
          startIcon={<Download size={16} />}
        >
          Export recording
        </ActionButton>
      </Box>

      <Box component="label" className={`stack-label ${simulatorStyles['stack-label']}`}>
        Inspect signal
        <Select
          size="small"
          value={target}
          onChange={handleTargetChange}
          inputProps={{ 'aria-label': 'Inspect signal' }}
        >
          {keys.map((key) => (
            <MenuItem key={key} value={key}>
              {signals[key].label}
            </MenuItem>
          ))}
        </Select>
      </Box>

      {frame ? (
        <>
          <Box className={`inspector-values ${simulatorStyles['inspector-values']}`}>
            <Box>
              <small>REFERENCE</small>

              <strong>
                {frame.truth[target]?.toFixed(1) ?? 'N/A'} {signal.unit}
              </strong>
            </Box>

            <Box>
              <small>LAST RECEIVED</small>

              <strong>
                {sample?.value.toFixed(1) ?? 'N/A'} {signal.unit}
              </strong>
            </Box>

            <Box>
              <small>SOURCE AGE</small>

              <strong>{sourceAge === null ? 'N/A' : sourceAge.toFixed(0)} ms</strong>
            </Box>
          </Box>

          <Box className={`replay-track ${simulatorStyles['replay-track']}`} aria-hidden="true">
            {frames.map((item, frameIndex) => {
              const isDisturbed = item.fault !== 'nominal' || !item.connected;

              return (
                <span key={frameIndex} className={isDisturbed ? 'fault-frame' : 'normal-frame'} />
              );
            })}
          </Box>

          <Slider
            aria-label="Recorded moment"
            min={0}
            max={Math.max(1, lastFrameIndex)}
            value={position}
            disabled={frames.length < 2}
            onChange={handlePositionChange}
          />

          <Box className="section-head">
            <span>
              {(frame.elapsed / 1000).toFixed(2)} s ·{' '}
              {frame.connected ? frame.fault : 'disconnected'}
            </span>

            <Button onClick={handleLatestFrame}>Latest frame</Button>
          </Box>

          <Box className={`impact-grid ${simulatorStyles['impact-grid']}`}>
            {policies.map((policy) => {
              const isAccepted = valid(
                policy,
                sample,
                frame.now,
                frame.connected,
                GLOBAL_TIMEOUT_MS,
              );

              return (
                <Box key={policy} className={withSimulatorStyles(`impact-card ${isAccepted ? 'accepted' : 'rejected'}`)}>
                  <small>{names[policy]}</small>

                  <strong>{isAccepted && sample ? sample.value.toFixed(1) : 'N/A'}</strong>

                  <span>{isAccepted ? 'Accepted' : 'Unavailable'}</span>
                </Box>
              );
            })}
          </Box>
        </>
      ) : (
        <Typography component="p" variant="inherit">
          No recording yet. Start a recording while the simulator is connected.
        </Typography>
      )}

      <Typography component="p" variant="inherit">
        Captures browser-observed state every approximately {RECORDING_INTERVAL_MS} ms, up to 120
        seconds. This is a diagnostic replay, not a render-latency measurement.
      </Typography>
    </Box>
  );
});

ReplayLab.displayName = 'ReplayLab';
