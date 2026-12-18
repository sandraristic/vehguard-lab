import simulatorStyles from '@/components/simulator/Simulator.module.css';

import { useEffect, useRef, useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import {
  BatteryCharging,
  Zap,
  Gauge,
  Wind,
  Thermometer,
  ArrowDownUp,
  CarFront,
  CircleCheck,
  CircleAlert,
  Maximize,
  Minimize,
  Monitor,
  Radio,
  Power,
  ShieldCheck,
} from 'lucide-react';

import { VehicleArtwork } from '@/components/simulator/VehicleArtwork';
import { keys, names, policies, signals, valid } from '@/lib/telemetry/model';

const withSimulatorStyles = (value) =>
  [
    value,
    ...value
      .split(/\s+/)
      .map((name) => simulatorStyles[name])
      .filter(Boolean),
  ]
    .filter(Boolean)
    .join(' ');

const styles = {
  header: {
    alignItems: 'center',
    paddingBottom: '14px',
    borderBottom: '1px solid var(--edge)',
  },
  heading: { display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 },
  icon: {
    display: 'grid',
    placeItems: 'center',
    width: '42px',
    height: '42px',
    borderRadius: '11px',
    flexShrink: 0,
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
  },
  eyebrow: {
    color: 'var(--accent)',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '.08em',
    mb: '5px',
  },
  status: {
    padding: '12px 14px',
    gap: '12px',
    borderRadius: '11px',
    '& > svg': { flexShrink: 0 },
    '& strong': { fontSize: '12px' },
  },
  policy: {
    p: '10px',
    border: '1px solid var(--edge)',
    borderRadius: '11px',
    backgroundColor: 'var(--surface-low)',
    '& .MuiToggleButtonGroup-root': { flexWrap: 'wrap', maxWidth: '100%' },
    '@media (max-width: 600px)': {
      alignItems: 'stretch',
      '& .MuiToggleButtonGroup-root': { width: '100%' },
    },
  },
  vehicle: {
    padding: '16px',
    gap: '12px',
    borderRadius: '14px',
    justifyContent: 'flex-start',
    background:
      'radial-gradient(ellipse at 50% 42%, var(--accent-bg), transparent 70%), var(--surface-low)',
  },
  vehicleLabel: { flexWrap: 'wrap', gap: '6px', flexShrink: 0 },
  vehicleBody: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: '1 1 auto',
    width: '100%',
    minWidth: 0,
    gap: '8px',
    padding: '8px 0',
    '&&& .sim-car-art': {
      display: 'block',
      width: '100%',
      maxWidth: 'none',
      height: 'auto',
      aspectRatio: '340 / 250',
      flexShrink: 0,
    },
    '.simulator-v28:fullscreen &&& .sim-car-art': {
      height: 'auto',
      maxHeight: '35vh',
    },
    '& > small': { fontSize: '10px', textAlign: 'center', color: 'var(--muted)' },
  },
  speed: {
    '&&': {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'center',
      gap: '7px',
      fontSize: 'clamp(38px, 4vw, 54px)',
      lineHeight: 1,
      fontWeight: 750,
      fontVariantNumeric: 'tabular-nums',
      color: 'var(--ink)',
    },
  },
  speedUnit: { fontSize: '14px', fontWeight: 500, color: 'var(--muted)', letterSpacing: 0 },
  vehicleButton: {
    '&&': {
      borderRadius: '10px',
      padding: '8px 18px',
      fontSize: '12px',
      fontWeight: 650,
      textTransform: 'none',
      minHeight: '38px',
      boxShadow: 'none',
      marginTop: '6px',
    },
  },
  flow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '8px',
    '@media (max-width: 1250px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
    '@media (max-width: 600px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  flowItem: { display: 'flex', alignItems: 'stretch', gap: '6px', minWidth: 0 },
  flowNode: {
    display: 'flex',
    flex: 1,
    alignItems: 'center',
    gap: '9px',
    minWidth: 0,
    padding: '12px 9px',
    borderRadius: '10px',
    border: '1px solid var(--edge)',
    backgroundColor: 'var(--surface-low)',
    '& strong': { display: 'block', color: 'var(--ink)', fontSize: '12px' },
    '& small': {
      display: 'block',
      color: 'var(--muted)',
      fontSize: '10px',
      marginTop: '4px',
      overflowWrap: 'anywhere',
    },
  },
  flowIcon: {
    display: 'grid',
    placeItems: 'center',
    width: '30px',
    height: '30px',
    flexShrink: 0,
    borderRadius: '8px',
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
  },
  connector: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '25px',
    flexShrink: 0,
    '@keyframes telemetryPacketTravel': {
      from: { strokeDashoffset: 18 },
      to: { strokeDashoffset: 0 },
    },
    '& .packet-flow': { animation: 'telemetryPacketTravel 850ms linear infinite' },
    '@media (prefers-reduced-motion: reduce)': { '& .packet-flow': { animation: 'none' } },
    '@media (max-width: 600px)': { display: 'none' },
  },
  focus: { padding: '16px', gap: '12px', borderRadius: '14px' },
  readings: {
    gap: '10px',
    '& > div': { padding: '12px', borderRadius: '10px' },
    '& strong': { fontSize: 'clamp(16px, 1.6vw, 22px)' },
  },
  decision: { padding: '14px', borderRadius: '11px' },
  energy: {
    border: '1px solid var(--edge)',
    borderRadius: '9px',
    backgroundColor: 'var(--surface)',
    p: '12px',
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    '& .MuiTypography-root': { overflowWrap: 'anywhere' },
    '& .MuiTypography-caption': { color: 'var(--muted)' },
    '& .MuiTypography-body2': {
      color: 'var(--ink)',
      fontVariantNumeric: 'tabular-nums',
      fontSize: 'clamp(16px, 1.5vw, 20px)',
      fontWeight: 700,
    },
  },
  energyIcon: {
    display: 'grid',
    placeItems: 'center',
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    color: 'var(--accent)',
    backgroundColor: 'var(--accent-bg)',
    flexShrink: 0,
  },
};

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

  const digits =
    signal === 'battery' ? 2 : ['acceleration', 'temperature'].includes(signal) ? 1 : 0;

  return `${value.toFixed(digits)} ${signals[signal].unit}`;
};

const formatEstimate = (estimate, key) => {
  if (!Number.isFinite(estimate.seconds)) return 'Not expected';
  const seconds = Math.ceil(estimate.seconds);
  const duration =
    seconds >= 3600
      ? `${(seconds / 3600).toFixed(1)} h`
      : seconds >= 60
        ? `${(seconds / 60).toFixed(1)} min`
        : `${seconds} s`;
  return `${estimate.direction > 0 ? '+' : '−'}1 ${key === 'battery' ? 'pp' : '°C'} in ~${duration}`;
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
  vehicle,
  vehicleOn,
  onToggleVehicle,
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
    <Box ref={scene} className={`simulator-v28 ${simulatorStyles['simulator-v28']}`}>
      <Box className={`sim-header ${simulatorStyles['sim-header']}`} sx={styles.header}>
        <Box sx={styles.heading}>
          <Box sx={styles.icon} aria-hidden="true">
            <CarFront size={22} strokeWidth={1.8} />
          </Box>
          <Box minWidth={0}>
            <Box sx={styles.eyebrow}>INTERACTIVE SIMULATION</Box>
            <Typography component="h2" variant="inherit">
              Vehicle telemetry simulator
            </Typography>
            <Typography component="p" variant="inherit">
              Compare generated, received and displayed values under a communication disturbance.
            </Typography>
          </Box>
        </Box>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Box
        className={withSimulatorStyles(`sim-status ${isDisturbed ? 'warning' : 'normal'}`)}
        sx={styles.status}
        role="status"
      >
        <Radio size={18} />

        <Box>
          <strong>{connectionMessage}</strong>
          <small>{getConnectionDetails()}</small>
        </Box>
      </Box>

      <Box className={`sim-policy ${simulatorStyles['sim-policy']}`} sx={styles.policy}>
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
        <Button
          sx={{ ml: 'auto', flexShrink: 0 }}
          size="small"
          variant="outlined"
          loading={changing}
          startIcon={fullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
          onClick={handleToggleFullscreen}
        >
          {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        </Button>
      </Box>

      <Box className={`sim-main-grid ${simulatorStyles['sim-main-grid']}`}>
        <Box
          className={`sim-vehicle ${simulatorStyles['sim-vehicle']}`}
          sx={{
            ...styles.vehicle,
            '& .sim-airflow': { animation: 'vehguard-airflow var(--air-duration) linear infinite' },
            '@keyframes vehguard-airflow': { to: { strokeDashoffset: -32 } },
            '@media (prefers-reduced-motion: reduce)': { '& .sim-airflow': { animation: 'none' } },
          }}
        >
          <Box
            className={`sim-vehicle-label ${simulatorStyles['sim-vehicle-label']}`}
            sx={styles.vehicleLabel}
          >
            <span>SIMULATED VEHICLE</span>

            <small>
              {connected ? (vehicle?.state ?? 'Awaiting state') : 'Offline'} ·{' '}
              {manual ? 'Manual' : 'Automatic'}
            </small>
          </Box>

          <Box sx={styles.vehicleBody}>
            <VehicleArtwork
              connected={connected}
              steering={truth.steering ?? 0}
              speed={truth.speed ?? 0}
              powered={vehicle?.state !== 'Off'}
              windSpeed={vehicle?.windSpeed ?? 0}
              windDirection={vehicle?.windDirection ?? 'head'}
            />

            <Box className={`sim-speed ${simulatorStyles['sim-speed']}`} sx={styles.speed}>
              {connected && truth.speed != null ? (
                <>
                  {truth.speed.toFixed(0)}
                  <Box component="span" sx={styles.speedUnit}>
                    {signals.speed.unit}
                  </Box>
                </>
              ) : (
                'N/A'
              )}
            </Box>

            <small>Generated speed · illustrative vehicle</small>
            <Button
              size="small"
              variant={vehicleOn ? 'outlined' : 'contained'}
              sx={styles.vehicleButton}
              startIcon={<Power size={18} />}
              disabled={!connected || !vehicle}
              onClick={onToggleVehicle}
            >
              {vehicleOn ? 'Stop vehicle' : 'Start vehicle'}
            </Button>
          </Box>
        </Box>

        <Box className={`sim-focus ${simulatorStyles['sim-focus']}`} sx={styles.focus}>
          <Typography component="h3" variant="inherit">
            {signal.label}
          </Typography>

          <Box
            className={`sim-value-pair ${simulatorStyles['sim-value-pair']}`}
            sx={styles.readings}
          >
            <Box>
              <small>Generated</small>

              <strong>{connected ? formatSignalValue(target, truth[target]) : 'N/A'}</strong>
            </Box>

            <Box>
              <small>Last received</small>

              <strong>{formatSignalValue(target, sample?.value)}</strong>
            </Box>
          </Box>

          <Box
            className={withSimulatorStyles(`sim-decision ${isAccepted ? 'normal' : 'warning'}`)}
            sx={styles.decision}
          >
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

          <Box className={`sim-age ${simulatorStyles['sim-age']}`}>
            <span>
              Source age{' '}
              <strong>{sourceAge === null ? 'N/A' : `${sourceAge.toFixed(0)} ms`}</strong>
            </span>

            <span>
              Policy limit <strong>{policyLimit === null ? 'None' : `${policyLimit} ms`}</strong>
            </span>
            <span>
              Time to timeout{' '}
              <strong>
                {!connected || sourceAge === null || policyLimit === null
                  ? 'N/A'
                  : sourceAge > policyLimit
                    ? 'Expired'
                    : `${Math.max(0, Math.ceil(policyLimit - sourceAge))} ms`}
              </strong>
            </span>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(3, minmax(0, 1fr))',
              },
              mt: 2,
              gap: 1,
              width: '100%',
              textAlign: 'left',
            }}
          >
            {[
              [BatteryCharging, 'Battery power', vehicle?.batteryPower, 'kW'],
              [Zap, 'Net regeneration', vehicle?.regeneration, 'kW'],
              [
                Gauge,
                'Estimated average consumption',
                vehicle?.consumption,
                'kWh/100 km',
                'Distance-weighted estimate from positive battery draw; retained while parked. Not instantaneous consumption.',
              ],
              [Wind, 'Relative airflow', vehicle?.airflow, 'km/h'],
              [
                ArrowDownUp,
                'Aerodynamic force',
                vehicle?.aerodynamicForce,
                'N',
                'Signed longitudinal aerodynamic resistance. Negative means air pushes in the forward direction.',
              ],
              [Thermometer, 'Ambient temperature', vehicle?.ambient, '°C'],
            ].map(([Icon, label, value, unit, help]) => (
              <Box key={label} sx={styles.energy}>
                <Box sx={styles.energyIcon} aria-hidden="true">
                  <Icon size={17} strokeWidth={1.8} />
                </Box>
                <Typography variant="caption" component="div">
                  {help ? (
                    <Tooltip title={help}>
                      <Box
                        component="span"
                        tabIndex={0}
                        sx={{ cursor: 'help', textDecoration: 'underline dotted' }}
                      >
                        {label}
                      </Box>
                    </Tooltip>
                  ) : (
                    label
                  )}
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {connected && Number.isFinite(value) ? `${value.toFixed(1)} ${unit}` : 'N/A'}
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography variant="caption" component="p" sx={{ mt: 1 }}>
            Reference energy model · negative battery power indicates net charging. Average
            consumption is retained while parked.
          </Typography>
        </Box>
      </Box>

      <Box sx={styles.flow} aria-label="Current telemetry pipeline">
        {stages.map(({ id, icon: Icon, title, detail, state }, index) => {
          // A disturbed channel is not necessarily a disconnected channel.
          // Replay and delay may still deliver measurements.
          const blocked = !connected || (id === 'policy' && !isAccepted);
          const disturbed = id === 'channel' && isDisturbed;
          const animate = connected && !blocked && !disturbed;
          const color = blocked || disturbed ? 'var(--amber)' : 'var(--accent)';

          return (
            <Box key={id} sx={styles.flowItem}>
              <Box
                sx={{
                  ...styles.flowNode,
                  ...(state === 'warning'
                    ? {
                        borderColor: 'color-mix(in srgb, var(--amber) 45%, var(--edge))',
                        backgroundColor: 'color-mix(in srgb, var(--amber) 7%, var(--surface-low))',
                      }
                    : {}),
                }}
              >
                <Box
                  sx={{
                    ...styles.flowIcon,
                    ...(state === 'warning' ? { color: 'var(--amber)' } : {}),
                  }}
                >
                  <Icon size={17} strokeWidth={1.8} />
                </Box>
                <Box minWidth={0}>
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </Box>
              </Box>
              {index < stages.length - 1 && (
                <Box
                  sx={{
                    ...styles.connector,
                    ...(index === 1
                      ? {
                          '@media (max-width: 1250px)': { display: 'none' },
                        }
                      : {}),
                  }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 26 20" width="26" height="20" fill="none">
                    <path d="M1 10 H21" stroke="var(--edge)" strokeWidth="1.5" />
                    {blocked ? (
                      <path
                        d="M10 6 V14 M14 6 V14"
                        stroke={color}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    ) : (
                      <>
                        <path
                          className={animate ? 'packet-flow' : undefined}
                          d="M1 10 H21"
                          stroke={color}
                          strokeWidth="2"
                          strokeDasharray="4 5"
                        />
                        <path
                          d="M17 5 L22 10 L17 15"
                          stroke={color}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </>
                    )}
                  </svg>
                </Box>
              )}
            </Box>
          );
        })}
      </Box>

      <Box className={`sim-table-wrap ${simulatorStyles['sim-table-wrap']}`}>
        <table className={`sim-table ${simulatorStyles['sim-table']}`}>
          <thead>
            <tr>
              <th>Signal</th>
              <th>Generated</th>
              <th>Received</th>
              <th>Display</th>
              <th>Period</th>
              <th>Source age</th>
              <th>Next update</th>
              <th>Est. value change</th>
            </tr>
          </thead>

          <tbody>
            {keys.map((key) => {
              const currentSample = snapshot[key];

              const isSignalAccepted = valid(policy, currentSample, now, connected, globalMs);

              const age = currentSample ? Math.max(0, now - currentSample.sourceMs) : null;
              const period = signals[key].period;
              const estimate =
                key === 'battery'
                  ? vehicle?.batteryChange
                  : key === 'temperature'
                    ? vehicle?.temperatureChange
                    : null;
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
                  <td>{period} ms</td>
                  <td>{age === null ? 'N/A' : `${Math.round(age)} ms`}</td>
                  <td>
                    {!connected || age === null
                      ? 'N/A'
                      : age >= period
                        ? 'Overdue'
                        : `~${Math.ceil(period - age)} ms`}
                  </td>
                  <td>{connected && estimate ? formatEstimate(estimate, key) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Box>

      <Typography component="p" variant="inherit" className="sim-footnote">
        The reference feed bypasses simulated message faults. Dashboard decisions use received data
        only. This is a live demonstration, separate from the controlled Research laboratory. Next
        update is nominal, not guaranteed. Estimated value changes assume constant current model
        conditions; pp means percentage point.
      </Typography>
    </Box>
  );
};
