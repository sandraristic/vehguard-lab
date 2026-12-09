import { useEffect, useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import {
  ArrowRight,
  CarFront,
  CircleCheck,
  CircleAlert,
  Maximize,
  Minimize,
  Monitor,
  Radio,
  ShieldCheck,
} from 'lucide-react';

import { VehicleArtwork } from '@/components/simulator/VehicleArtwork';
import { keys, names, policies, signals, valid } from '@/lib/telemetry/model';

const FAULT_MESSAGES = {
  nominal: 'Normal telemetry delivery',
  silence: 'Signal suppression',
  replay: 'Stale-message replay',
  jitter: 'Communication delay',
  disconnect: 'Connection loss',
};

const formatSignalValue = (signal, value) => {
  if (value == null) {
    return 'N/A';
  }

  if (signal === 'assist') {
    return value ? 'Active' : 'Inactive';
  }

  const digits = signal === 'acceleration' ? 1 : 0;

  return `${value.toFixed(digits)} ${signals[signal].unit}`;
};

const getPolicyLimit = (policy, target, globalMs) => {
  if (policy === 'connection') {
    return null;
  }

  return policy === 'global' ? globalMs : signals[target].period * 3;
};

const getDashboardDecision = (connected, sample, accepted, limit) => {
  if (!connected) {
    return {
      title: 'Connection unavailable',
      explanation: 'The last received value is retained for inspection only.',
    };
  }

  if (!sample) {
    return {
      title: 'Awaiting measurement',
      explanation: 'No sample has arrived for this signal.',
    };
  }

  if (!accepted) {
    return {
      title: 'Value withheld',
      explanation: 'The measurement exceeds the selected policy’s age limit.',
    };
  }

  return {
    title: 'Value accepted',
    explanation:
      limit === null
        ? 'The connection-only policy does not check source age.'
        : 'The measurement meets the selected policy’s age limit.',
  };
};

export const DrivingScene = ({
  truth,
  snapshot,
  now,
  connected,
  manual,
  fault,
  target,
  policy,
  globalMs,
  setPolicy,
}) => {
  const scene = useRef(null);

  const [fullscreen, setFullscreen] = useState(false);
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState('');

  const signal = signals[target];
  const sample = snapshot[target];

  const isAccepted = valid(policy, sample, now, connected, globalMs);

  const policyLimit = getPolicyLimit(policy, target, globalMs);

  const sourceAge = sample ? Math.max(0, now - sample.sourceMs) : null;

  const isDisturbed = !connected || fault !== 'nominal';

  const decision = getDashboardDecision(connected, sample, isAccepted, policyLimit);

  const connectionMessage = connected ? FAULT_MESSAGES[fault] : 'Simulator disconnected';

  const getConnectionDetails = () => {
    if (!connected) {
      return 'Reconnect to resume live telemetry';
    }

    if (fault === 'nominal') {
      return 'WebSocket connected';
    }

    return `Affected signal: ${signal.label}`;
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setFullscreen(document.fullscreenElement === scene.current);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    setChanging(true);
    setError('');

    try {
      if (document.fullscreenElement === scene.current) {
        await document.exitFullscreen();
      } else if (scene.current?.requestFullscreen) {
        await scene.current.requestFullscreen();
      } else {
        throw new Error('Fullscreen is unavailable in this browser.');
      }
    } catch (error) {
      setError(String(error));
    } finally {
      setChanging(false);
    }
  };

  const handlePolicyChange = (_, nextPolicy) => {
    if (nextPolicy) {
      setPolicy(nextPolicy);
    }
  };

  const stages = [
    {
      id: 'vehicle',
      icon: CarFront,
      title: 'Vehicle',
      detail: connected ? 'Synthetic source' : 'Reference unavailable',
      state: connected ? 'normal' : 'warning',
    },
    {
      id: 'channel',
      icon: Radio,
      title: 'Channel',
      detail: connected ? FAULT_MESSAGES[fault] : 'Disconnected',
      state: isDisturbed ? 'warning' : 'normal',
    },
    {
      id: 'policy',
      icon: ShieldCheck,
      title: 'Policy',
      detail: names[policy],
      state: 'normal',
    },
    {
      id: 'display',
      icon: Monitor,
      title: 'Display',
      detail: decision.title,
      state: isAccepted ? 'normal' : 'warning',
    },
  ];

  return (
    <Box ref={scene} className="simulator-v28">
      <Box className="sim-header">
        <Box>
          <Typography component="h2" variant="inherit">
            Vehicle telemetry simulator
          </Typography>

          <Typography component="p" variant="inherit">
            Compare generated, received and displayed values under a communication disturbance.
          </Typography>
        </Box>

        <Button
          size="small"
          variant="outlined"
          loading={changing}
          startIcon={fullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
          onClick={handleToggleFullscreen}
        >
          {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        </Button>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Box className={`sim-status ${isDisturbed ? 'warning' : 'normal'}`} role="status">
        <Radio size={18} />

        <Box>
          <strong>{connectionMessage}</strong>
          <small>{getConnectionDetails()}</small>
        </Box>
      </Box>

      <Box className="sim-policy">
        <span>Dashboard policy</span>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={policy}
          onChange={handlePolicyChange}
          aria-label="Simulator dashboard policy"
        >
          {policies.map((item) => (
            <ToggleButton key={item} value={item}>
              {names[item]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      <Box className="sim-main-grid">
        <Box className="sim-vehicle">
          <Box className="sim-vehicle-label">
            <span>SIMULATED VEHICLE</span>

            <small>{manual ? 'Manual' : 'Automatic'}</small>
          </Box>

          <VehicleArtwork
            connected={connected}
            steering={truth.steering ?? 0}
            speed={truth.speed ?? 0}
          />

          <Box className="sim-speed">
            {connected ? formatSignalValue('speed', truth.speed) : 'N/A'}
          </Box>

          <small>Generated speed · illustrative vehicle</small>
        </Box>

        <Box className="sim-focus">
          <Typography component="h3" variant="inherit">
            {signal.label}
          </Typography>

          <Box className="sim-value-pair">
            <Box>
              <small>Generated</small>

              <strong>{connected ? formatSignalValue(target, truth[target]) : 'N/A'}</strong>
            </Box>

            <Box>
              <small>Last received</small>

              <strong>{formatSignalValue(target, sample?.value)}</strong>
            </Box>
          </Box>

          <Box className={`sim-decision ${isAccepted ? 'normal' : 'warning'}`}>
            <Box>
              <small>Dashboard display</small>

              <strong>
                {isAccepted ? formatSignalValue(target, sample?.value) : 'Unavailable'}
              </strong>
            </Box>

            {isAccepted ? <CircleCheck size={23} /> : <CircleAlert size={23} />}

            <Typography component="p" variant="inherit">
              {decision.explanation}
            </Typography>
          </Box>

          <Box className="sim-age">
            <span>
              Source age{' '}
              <strong>{sourceAge === null ? 'N/A' : `${sourceAge.toFixed(0)} ms`}</strong>
            </span>

            <span>
              Policy limit <strong>{policyLimit === null ? 'None' : `${policyLimit} ms`}</strong>
            </span>
          </Box>
        </Box>
      </Box>

      <Box className="sim-flow" aria-label="Current telemetry pipeline">
        {stages.map(({ id, icon: Icon, title, detail, state }, index) => (
          <Box className="sim-flow-item" key={id}>
            <Box className={`sim-flow-node ${state}`}>
              <Icon size={18} />

              <Box>
                <strong>{title}</strong>
                <small>{detail}</small>
              </Box>
            </Box>

            {index < stages.length - 1 && <ArrowRight className="sim-flow-arrow" size={15} />}
          </Box>
        ))}
      </Box>

      <Box className="sim-table-wrap">
        <table className="sim-table">
          <thead>
            <tr>
              <th>Signal</th>
              <th>Generated</th>
              <th>Received</th>
              <th>Display</th>
            </tr>
          </thead>

          <tbody>
            {keys.map((key) => {
              const currentSample = snapshot[key];

              const isSignalAccepted = valid(policy, currentSample, now, connected, globalMs);

              return (
                <tr key={key} className={key === target ? 'sim-target' : ''}>
                  <td>{signals[key].label}</td>

                  <td>{connected ? formatSignalValue(key, truth[key]) : 'N/A'}</td>

                  <td>{formatSignalValue(key, currentSample?.value)}</td>

                  <td className={isSignalAccepted ? 'sim-ok' : 'sim-blocked'}>
                    <Box component="span" fontWeight="bold">
                      {isSignalAccepted
                        ? formatSignalValue(key, currentSample?.value)
                        : 'Unavailable'}
                    </Box>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Box>

      <Typography component="p" variant="inherit" className="sim-footnote">
        The reference feed bypasses simulated message faults. Dashboard decisions use received data
        only. This is a live demonstration, separate from the controlled Research laboratory.
      </Typography>
    </Box>
  );
};
