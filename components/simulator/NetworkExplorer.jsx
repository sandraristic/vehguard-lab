import simulatorStyles from '@/components/simulator/Simulator.module.css';

import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import {
  Radio,
  ShieldCheck
} from 'lucide-react';

import { signals } from '@/lib/telemetry/model';

const withSimulatorStyles = (value) =>
  [value, ...value.split(/\s+/).map((name) => simulatorStyles[name]).filter(Boolean)]
    .filter(Boolean)
    .join(' ');


export const NetworkExplorer = observer(({ store }) => {
  const isFaultActive = store.connected && store.activeFault !== 'nominal';

  const stages = [
    {
      id: 'vehicle',
      title: 'Vehicle simulator',
      detail: 'Seven synthetic source signals',
      state: store.connected ? 'Generating' : 'Offline',
    },
    {
      id: 'fault',
      title: 'Fault injection',
      detail: 'Controlled local delivery changes',
      state: isFaultActive
        ? `${store.activeFault} · ${signals[store.faultTarget].label}`
        : 'Normal',
      isWarning: isFaultActive,
    },
    {
      id: 'channel',
      title: 'WebSocket channel',
      detail: 'Telemetry transport',
      state: store.connected ? 'Connected' : 'Disconnected',
    },
    {
      id: 'monitoring',
      title: 'Frontend monitoring',
      detail: 'Three source-age policies',
      state: store.connected ? 'Evaluating' : 'Unavailable',
    },
    {
      id: 'dashboard',
      title: 'Vehicle dashboard',
      detail: 'Accepted value or unavailable state',
      state: store.connected ? 'Displaying' : 'Offline',
    },
  ];

  return (
    <Box component="section" className="panel network-panel">
      <Box className="eyebrow">
        <Radio size={16} />
        NETWORK EXPLORER
      </Box>

      <Typography component="h2" variant="inherit">
        Follow the telemetry path
      </Typography>

      <Box className={`network-stages ${simulatorStyles['network-stages']}`}>
        {stages.map((stage, index) => (
          <Box key={stage.id} className={withSimulatorStyles(`network-stage${stage.isWarning ? ' network-fault' : ''}`)}>
            <small>{String(index + 1).padStart(2, '0')}</small>

            <strong>{stage.title}</strong>

            <span>{stage.detail}</span>

            <b>{stage.state}</b>
          </Box>
        ))}
      </Box>

      <Typography component="p" variant="inherit">
        <ShieldCheck size={14} /> A separate reference feed supports observation only. Monitoring
        decisions never use the reference value.
      </Typography>
    </Box>
  );
});

NetworkExplorer.displayName = 'NetworkExplorer';
