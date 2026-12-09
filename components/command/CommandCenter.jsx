import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';

import {
  Activity,
  ArrowRight,
  CarFront,
  FlaskConical,
  Radio,
  ShieldCheck,
  History,
} from 'lucide-react';

import { MetricGuide } from '@/components/research/MetricGuide';
import { FreshnessDemo } from '@/components/command/FreshnessDemo';
import { HeroVehicle } from '@/components/command/HeroVehicle';

import { keys, policies, signals, valid } from '@/lib/telemetry/model';

const AGE_REFRESH_INTERVAL = 500;
const GLOBAL_TIMEOUT_MS = 1500;
const SIGNAL_PERIOD_MULTIPLIER = 3;
const RECENT_EVENTS_LIMIT = 5;

const WORKFLOWS = [
  {
    id: 'cockpit',
    icon: CarFront,
    title: 'Explore the cockpit',
    description: 'See how the same received measurement appears under three monitoring policies.',
    action: 'Open cockpit',
  },
  {
    id: 'drive',
    icon: ShieldCheck,
    title: 'Simulate a communication fault',
    description: 'Control the vehicle and observe suppressed, delayed or replayed telemetry.',
    action: 'Open security lab',
  },
  {
    id: 'lab',
    icon: FlaskConical,
    title: 'Collect research evidence',
    description: 'Run paired controlled browser traces and export the measurements.',
    action: 'Open research lab',
  },
  {
    id: 'history',
    icon: History,
    title: 'Review saved experiments',
    description: 'Inspect previously recorded runs, statistics and evidence files.',
    action: 'Open history',
  },
];

function readSignalAges(store) {
  return keys.map((key) => {
    const sample = store.snapshot[key];

    return sample ? Math.max(0, store.now - sample.sourceMs) : null;
  });
}

export const CommandCenter = observer(function CommandCenter({ store, navigate }) {
  const [displayAges, setDisplayAges] = useState(() => readSignalAges(store));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDisplayAges(readSignalAges(store));
    }, AGE_REFRESH_INTERVAL);

    return () => window.clearInterval(timer);
  }, [store]);

  const isSignalAccepted = (key) =>
    valid('specific', store.snapshot[key], store.now, store.connected, GLOBAL_TIMEOUT_MS);

  const receivedCount = keys.filter((key) => Boolean(store.snapshot[key])).length;

  const acceptedCount = keys.filter(isSignalAccepted).length;

  const isFaultActive = store.connected && store.activeFault !== 'nominal';

  const connectionStatus = store.connected ? 'Online' : store.connecting ? 'Connecting' : 'Offline';

  const recentEvents = store.events.slice(-RECENT_EVENTS_LIMIT).reverse();

  const metrics = [
    {
      id: 'connection',
      label: 'Simulator connection',
      value: connectionStatus,
      icon: Radio,
      description: 'Current WebSocket connection state.',
      className: store.connected ? 'metric-online' : 'metric-offline',
    },
    {
      id: 'received',
      label: 'Signals received',
      value: `${receivedCount} / ${keys.length}`,
      icon: Activity,
      description: 'Signals with at least one received measurement in this session.',
    },
    {
      id: 'accepted',
      label: 'Accepted signals',
      value: `${acceptedCount} / ${keys.length}`,
      icon: ShieldCheck,
      description: 'Current decisions of the signal-specific policy (3 × nominal period).',
    },
    {
      id: 'scenario',
      label: 'Active scenario',
      value: isFaultActive ? store.activeFault : 'None',
      icon: FlaskConical,
      description: 'Current induced fault in the connected local simulator.',
    },
  ];

  return (
    <Box className="command-center">
      <Box component="section" className="panel cc-hero">
        <Box className="hero-copy">
          <Box className="eyebrow">VEHICLE TELEMETRY RESEARCH</Box>

          <Typography component="h2" variant="inherit">
            Can a connected dashboard show outdated data?
          </Typography>

          <Typography component="p" variant="inherit">
            Interrupt a simulated speed signal while the connection stays online. See how three
            monitoring policies respond to the same aging measurement, then collect controlled
            browser evidence in the research laboratory.
          </Typography>

          <Box className="actions">
            <Button
              variant="contained"
              endIcon={<ArrowRight size={17} />}
              onClick={() => navigate('guide')}
            >
              Learn step by step
            </Button>

            <Button variant="outlined" onClick={() => navigate('drive')}>
              Explore security lab
            </Button>
          </Box>
        </Box>

        <HeroVehicle />
      </Box>

      <FreshnessDemo store={store} navigate={navigate} />

      <Box component="section" className="cc-metrics" aria-label="Live simulator metrics">
        {metrics.map(({ id, label, value, icon: Icon, description, className }) => (
          <Tooltip key={id} title={description}>
            <Box className={`cc-metric${className ? ` ${className}` : ''}`}>
              <Box className="metric-top">
                <Box component="span" className="metric-icon">
                  <Icon size={21} />
                </Box>

                <small>{label}</small>
              </Box>

              <strong>{value}</strong>

              <Typography component="p" variant="inherit">
                {description}
              </Typography>
            </Box>
          </Tooltip>
        ))}
      </Box>

      <Box className="cc-split">
        <Box component="section" className="panel">
          <Box className="eyebrow">LIVE SIGNAL HEALTH</Box>

          <Typography component="h2" variant="inherit">
            Telemetry overview
          </Typography>

          <Typography component="p" variant="inherit">
            Age snapshots refresh every {AGE_REFRESH_INTERVAL} ms. Status updates live using the
            signal-specific policy ({SIGNAL_PERIOD_MULTIPLIER} × nominal period).
          </Typography>

          <Box className="cc-signal cc-signal-header">
            <span>Signal</span>
            <span>Age</span>
            <span>Limit</span>
            <span>Status</span>
          </Box>

          {keys.map((key, index) => {
            const signal = signals[key];
            const sample = store.snapshot[key];

            const age = sample ? displayAges[index] : null;
            const isAccepted = isSignalAccepted(key);

            return (
              <Box className="cc-signal" key={key}>
                <span>{signal.label}</span>

                <Tooltip
                  title={`Snapshot of source age: current simulator time minus original source timestamp. Updated every ${AGE_REFRESH_INTERVAL} ms.`}
                >
                  <span>{age == null ? 'N/A' : `${age.toFixed(0)} ms`}</span>
                </Tooltip>

                <span>{signal.period * SIGNAL_PERIOD_MULTIPLIER} ms</span>

                <Box component="span" className={isAccepted ? 'good' : 'warn'} fontWeight="bold">
                  <span className="signal-status-dot" />

                  {isAccepted ? 'Accepted' : 'Unavailable'}
                </Box>
              </Box>
            );
          })}
        </Box>

        <Box component="section" className="panel">
          <Box className="eyebrow">SESSION ACTIVITY</Box>

          <Typography component="h2" variant="inherit">
            Recent events
          </Typography>

          <Typography component="p" variant="inherit">
            Actual simulator connection, fault and monitoring transitions from this browser session.
          </Typography>

          {recentEvents.length === 0 && (
            <Typography component="p" variant="inherit">
              No events recorded yet. Connect the simulator to begin.
            </Typography>
          )}

          {recentEvents.map((event) => (
            <Box className="cc-event" key={event.id}>
              <span className={`cc-event-dot${event.kind === 'fault' ? ' fault' : ''}`} />

              <Box>
                <strong>{event.message}</strong>

                <small>{(event.elapsed / 1000).toFixed(1)} s into session</small>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      <MetricGuide />

      <Box component="section" className="panel">
        <Box className="eyebrow">YOUR WORKSPACE</Box>

        <Typography component="h2" variant="inherit">
          Choose your next step
        </Typography>

        <Box className="cc-workflows">
          {WORKFLOWS.map(({ id, icon: Icon, title, description, action }) => (
            <Box className="cc-workflow" key={id}>
              <Icon size={24} />

              <Typography component="h3" variant="inherit">
                {title}
              </Typography>

              <Typography component="p" variant="inherit">
                {description}
              </Typography>

              <Button endIcon={<ArrowRight size={15} />} onClick={() => navigate(id)}>
                {action}
              </Button>
            </Box>
          ))}
        </Box>

        <Typography component="p" variant="inherit">
          {policies.length} monitoring policies · synthetic telemetry · controlled local experiments
        </Typography>
      </Box>
    </Box>
  );
});
