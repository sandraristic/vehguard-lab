import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';

import { LiveComparison, descriptions } from '@/components/cockpit/LiveComparison';

import { DrivingSystem } from '@/components/cockpit/DrivingSystem';
import { EnergySystem } from '@/components/cockpit/EnergySystem';
import { VehicleSpeed } from '@/components/cockpit/VehicleSpeed';
import { LiveSignalMonitor } from '@/components/cockpit/LiveSignalMonitor';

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

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    minWidth: 0,

    '& > .panel': {
      margin: 0,
      minWidth: 0,
    },

    '@media (max-width: 600px)': {
      gap: '12px',
    },
  },

  cockpit: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    alignItems: 'stretch',
    gap: '16px',
    minWidth: 0,

    '& > .panel': {
      margin: 0,
      minWidth: 0,
    },

    '@media (max-width: 1100px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },

    '@media (max-width: 600px)': {
      gap: '12px',
    },
  },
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

  const formatSignalValue = (key, digits = 0) => {
    const value = getSignalValue(key);

    if (value == null) {
      return 'N/A';
    }

    if (key === 'assist') {
      return value ? 'Active' : 'Inactive';
    }

    return `${value.toFixed(digits)} ${signals[key].unit}`;
  };

  const speed = getSignalValue('speed');
  const assist = getSignalValue('assist');

  const isFaultActive = store.activeFault !== 'nominal' && store.connected;

  const isFaultLoading = store.pendingFault || isFaultActive;

  const isFaultDisabled = !store.connected || store.activeFault !== 'nominal';

  const handleApplyFault = () => {
    store.inject(fault, target);
  };

  return (
    <Box sx={styles.root}>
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


      <Box sx={styles.cockpit}>
        <VehicleSpeed speed={speed} policyName={names[policy]} />

        <DrivingSystem
          assist={assist}
          steering={getSignalValue('steering')}
          acceleration={getSignalValue('acceleration')}
        />

        <EnergySystem
          battery={getSignalValue('battery')}
          range={getSignalValue('range')}
          temperature={getSignalValue('temperature')}
        />
      </Box>


      <LiveSignalMonitor
        store={store}
        policy={policy}
        globalMs={globalMs}
        isSignalAccepted={isSignalAccepted}
        formatSignalValue={formatSignalValue}
      />
    </Box>
  );
});
