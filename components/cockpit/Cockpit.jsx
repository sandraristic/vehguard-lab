import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';

import { LiveComparison } from '@/components/cockpit/LiveComparison';
import { FaultControls } from '@/components/cockpit/FaultControls';
import { DrivingSystem } from '@/components/cockpit/DrivingSystem';
import { EnergySystem } from '@/components/cockpit/EnergySystem';
import { VehicleSpeed } from '@/components/cockpit/VehicleSpeed';
import { LiveSignalMonitor } from '@/components/cockpit/LiveSignalMonitor';

import { signals, names, valid } from '@/lib/telemetry/model.js';

import { store } from '@/stores/telemetryStore.js';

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

      <FaultControls
        store={store}
        policy={policy}
        fault={fault}
        setFault={setFault}
        target={target}
        setTarget={setTarget}
        globalMs={globalMs}
        setGlobalMs={setGlobalMs}
      />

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
