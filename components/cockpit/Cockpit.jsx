import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';

import { Activity, BatteryCharging, CarFront, Gauge } from 'lucide-react';

import { LiveComparison, descriptions } from '@/components/cockpit/LiveComparison';
import { SpeedGauge } from '@/components/cockpit/SpeedGauge';

import { keys, signals, names, valid, faults } from '@/lib/telemetry/model.js';

import { store } from '@/stores/telemetryStore.js';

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

export const Cockpit = observer(function Cockpit({
  policy,
  setPolicy,
  fault,
  setFault,
  target,
  setTarget,
  globalMs,
  setGlobalMs,
  onDemo,
}) {
  const isSignalAccepted = (key) =>
    valid(policy, store.snapshot[key], store.now, store.connected, globalMs);

  const getSignalValue = (key) => (isSignalAccepted(key) ? store.snapshot[key].value : null);

  const formatSignalValue = (key, digits = 0) => getSignalValue(key)?.toFixed(digits) ?? 'N/A';

  const unavailableCount = keys.filter((key) => !isSignalAccepted(key)).length;

  const speed = getSignalValue('speed');
  const assist = getSignalValue('assist');
  const battery = getSignalValue('battery');

  const batteryPercentage = Math.max(0, Math.min(100, battery ?? 0));

  const isFaultActive = store.activeFault !== 'nominal' && store.connected;

  const isFaultLoading = store.pendingFault || isFaultActive;

  const isFaultDisabled = !store.connected || store.activeFault !== 'nominal';

  const assistStatus =
    assist === null ? 'Status unknown' : assist ? 'Assist active' : 'Assist inactive';

  const handleApplyFault = () => {
    store.inject(fault, target);
  };

  return (
    <>
      <LiveComparison
        store={store}
        target={target}
        policy={policy}
        globalMs={globalMs}
        setPolicy={setPolicy}
        onDemo={onDemo}
      />

      <Box component="section" className="panel">
        <Box className="eyebrow">CUSTOM LIVE SCENARIO</Box>

        <Typography component="h2" variant="inherit">
          Choose a communication fault
        </Typography>

        <Typography component="p" variant="inherit">
          Select a signal and fault, then apply it for four seconds. Closing the connection requires
          manual reconnection.
        </Typography>

        <Box className="controls">
          <Box component="label">
            Fault scenario
            <Select size="small" value={fault} onChange={(event) => setFault(event.target.value)}>
              {faults.map((item) => (
                <MenuItem key={item} value={item}>
                  {FAULT_LABELS[item]}
                </MenuItem>
              ))}
            </Select>
          </Box>

          <Box component="label">
            Target signal
            <Select
              size="small"
              disabled={isFaultActive}
              value={target}
              onChange={(event) => setTarget(event.target.value)}
            >
              {keys.map((key) => (
                <MenuItem key={key} value={key}>
                  {signals[key].label}
                </MenuItem>
              ))}
            </Select>
          </Box>

          <Box component="label">
            Global timeout (ms)
            <TextField
              size="small"
              type="number"
              value={globalMs}
              onChange={(event) => setGlobalMs(Math.max(10, Number(event.target.value)))}
            />
          </Box>

          <Tooltip title="Applies the selected communication fault to the chosen signal for four seconds.">
            <Box component="span">
              <Button
                variant="contained"
                loading={isFaultLoading}
                disabled={isFaultDisabled}
                onClick={handleApplyFault}
              >
                Apply fault · 4s
              </Button>
            </Box>
          </Tooltip>
        </Box>

        <Box className="inline-help-grid three">
          <Box className="help-card compact">
            <small>FAULT DESCRIPTION</small>

            <strong>{FAULT_DESCRIPTIONS[fault]}</strong>
          </Box>

          <Box className="help-card compact emphasis">
            <small>ACTIVE POLICY</small>

            <strong>{descriptions[policy]}</strong>
          </Box>

          <Box className="help-card compact">
            <small>QUICK INTERPRETATION</small>

            <strong>
              Use replay when you want the connection to stay active while an old but valid-looking
              message is shown again.
            </strong>
          </Box>
        </Box>
      </Box>

      <Box className="cockpit">
        <Box component="section" className="panel speed">
          <Box className="eyebrow">
            <Gauge size={15} />
            VEHICLE SPEED
          </Box>

          <SpeedGauge speed={speed} />

          <Box className="speednumber">
            {formatSignalValue('speed')}

            <small>{speed === null ? 'UNAVAILABLE' : 'km/h'}</small>
          </Box>

          <Box className="gear">
            D <span>SIMULATED DRIVE</span>
          </Box>
        </Box>

        <Box component="section" className="panel vehicle">
          <Box className="eyebrow">DRIVING SYSTEM</Box>

          <Box className="vehicle-art">
            <Box className="lane left" />
            <Box className="lane right" />

            <CarFront size={110} strokeWidth={0.8} />
          </Box>

          <Typography component="h2" variant="inherit">
            {assistStatus}
          </Typography>

          <Typography component="p" variant="inherit">
            Simulated assistance status
          </Typography>

          <Box className="split">
            <Box>
              <small>STEERING</small>

              <strong>{formatSignalValue('steering', 1)}°</strong>
            </Box>

            <Box>
              <small>ACCELERATION</small>

              <strong>{formatSignalValue('acceleration', 1)} m/s²</strong>
            </Box>
          </Box>
        </Box>

        <Box component="section" className="panel battery">
          <Box className="eyebrow">
            <BatteryCharging size={18} />
            ENERGY SYSTEM
          </Box>

          <Box className="big">
            {formatSignalValue('battery')}
            <small>%</small>
          </Box>

          <Box className="batterybar">
            <Box sx={{ width: `${batteryPercentage}%` }} />
          </Box>

          <Typography component="p" variant="inherit">
            State of charge
          </Typography>

          <Box className="big">
            {formatSignalValue('range')}
            <small> km</small>
          </Box>

          <Typography component="p" variant="inherit">
            Estimated range
          </Typography>

          <Box className="split">
            <Box>
              <small>BATTERY TEMP.</small>

              <strong>{formatSignalValue('temperature', 1)} °C</strong>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box className="statusline">
        <Activity size={20} />

        <strong>
          {unavailableCount
            ? `${unavailableCount} / ${keys.length} signals unavailable`
            : `All ${keys.length} signals accepted by selected policy`}
        </strong>

        <span>Policy: {names[policy]}</span>
      </Box>

      <Box component="section" className="panel">
        <Typography component="h2" variant="inherit">
          Live signal monitor: all seven signals
        </Typography>

        <Typography component="p" variant="inherit">
          This table summarizes what the selected policy currently allows the dashboard to display.
          “Displayed value” is not the raw reference state; it is the accepted value after policy
          checks.
        </Typography>

        <table>
          <thead>
            <tr>
              <th>Signal</th>
              <th>Displayed value</th>
              <th>Source age (ms)</th>
              <th>Expected period</th>
              <th>Policy status</th>
            </tr>
          </thead>

          <tbody>
            {keys.map((key) => {
              const signal = signals[key];
              const sample = store.snapshot[key];
              const isAccepted = isSignalAccepted(key);

              const sourceAge = sample
                ? Math.max(0, store.now - sample.sourceMs).toFixed(0)
                : 'N/A';

              return (
                <tr key={key}>
                  <td>{signal.label}</td>

                  <td>
                    {formatSignalValue(key, 1)}
                    {signal.unit}
                  </td>

                  <td>{sourceAge}</td>

                  <td>{signal.period} ms</td>

                  <td>
                    <Box
                      component="span"
                      className={isAccepted ? 'good' : 'warn'}
                      fontWeight="bold"
                    >
                      {isAccepted ? 'Accepted' : 'Unavailable'}
                    </Box>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Box>
    </>
  );
});
