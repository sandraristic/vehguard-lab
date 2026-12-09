import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { CarFront, Radio, Monitor, ArrowRight } from 'lucide-react';

import { names, policies, signals, valid } from '@/lib/telemetry/model';

export const descriptions = {
  connection: 'Trusts the last received measurement while the socket is connected.',
  global: 'Uses one maximum source age for every signal.',
  specific: 'Uses a separate maximum source age based on each signal’s expected update period.',
};

const FAULT_EXPLANATIONS = {
  silence:
    'The selected telemetry signal stops arriving; other signals and the reference feed continue.',
  replay: 'Old source timestamps and sequence numbers are delivered again.',
  jitter: 'Delivery is delayed.',
};

export const LiveComparison = observer(function LiveComparison({
  store,
  target,
  policy,
  globalMs,
  setPolicy,
  onDemo,
}) {
  const signal = signals[target];
  const sample = store.snapshot[target];
  const receivedAt = store.received[target];

  const sourceAge = sample ? Math.max(0, store.now - sample.sourceMs) : null;

  const receiveAge = receivedAt == null ? null : Math.max(0, store.now - receivedAt);

  const isAccepted = valid(policy, sample, store.now, store.connected, globalMs);

  const isFaultActive = store.activeFault !== 'nominal' && store.connected;

  const isDemoLoading = store.pendingFault || isFaultActive;
  const isDemoDisabled = !store.connected || isFaultActive;

  const formatValue = (value) => {
    if (value == null) {
      return 'N/A';
    }

    if (target === 'assist') {
      return value ? 'Active' : 'Inactive';
    }

    const digits = target === 'acceleration' ? 1 : 0;

    return `${value.toFixed(digits)} ${signal.unit}`;
  };

  const formatAge = (age, suffix = 'ms') => {
    return age == null ? 'N/A' : `${age.toFixed(0)} ${suffix}`;
  };

  const getPolicyThreshold = (selectedPolicy) => {
    if (selectedPolicy === 'connection') {
      return 'No age threshold';
    }

    const threshold = selectedPolicy === 'global' ? globalMs : signal.period * 3;

    return `Age limit: ${threshold} ms`;
  };

  const getFaultExplanation = () => {
    if (!store.connected) {
      return (
        'Connection is closed. All policies reject the last received value. ' +
        'Reconnect to start a new simulation.'
      );
    }

    if (!isFaultActive) {
      return (
        'Normal communication. Select a fault below to see how ' +
        'the three monitoring policies behave.'
      );
    }

    const remainingSeconds = Math.max(0, (store.faultEnd - store.now) / 1000).toFixed(1);

    const faultName = store.activeFault.toUpperCase();
    const targetLabel = signals[store.faultTarget].label;

    const explanation = FAULT_EXPLANATIONS[store.activeFault] || 'Delivery is delayed.';

    return `${faultName} · ${targetLabel} · ${remainingSeconds} s remaining. ${explanation}`;
  };

  const handlePolicyChange = (_, nextPolicy) => {
    if (nextPolicy) {
      setPolicy(nextPolicy);
    }
  };

  return (
    <Box component="section" className="panel live-compare">
      <Box className="section-head">
        <Box>
          <Box className="eyebrow">LIVE EXPLAINER · {signal.label}</Box>

          <Typography component="h2" variant="inherit">
            See why a live connection is not enough
          </Typography>
        </Box>

        <Button
          variant="outlined"
          onClick={onDemo}
          loading={isDemoLoading}
          disabled={isDemoDisabled}
        >
          Run speed demo · 12s
        </Button>
      </Box>

      <Typography component="p" variant="inherit">
        Run the speed interruption to see the reference change while the received reading freezes.
        Choose a monitoring policy to see its effect on the driver display and cockpit below.
      </Typography>

      <Box className="policy-picker">
        <strong>Dashboard monitoring policy</strong>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={policy}
          onChange={handlePolicyChange}
          aria-label="Dashboard monitoring policy"
        >
          {policies.map((item) => (
            <ToggleButton key={item} value={item}>
              {names[item]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <small>Active: {names[policy]} · Applies to the driver display and cockpit below.</small>
      </Box>

      <Box className="pipeline">
        <Box className="flow-step">
          <CarFront />

          <Box component="span" className="eyebrow">
            01 / SIMULATED VEHICLE
          </Box>

          <Box className="live-value">{formatValue(store.truth[target])}</Box>

          <Typography component="p" variant="inherit">
            {store.connected
              ? 'Current simulator reference (sampled every 100 ms)'
              : 'Last reference before disconnect'}
          </Typography>
        </Box>

        <ArrowRight className="pipeline-arrow" />

        <Box className="flow-step">
          <Radio />

          <Box component="span" className="eyebrow">
            02 / RECEIVED TELEMETRY
          </Box>

          <Box className="live-value">{formatValue(sample?.value)}</Box>

          <Typography component="p" variant="inherit">
            Source age: {formatAge(sourceAge)}
            <br />
            Last message received: {formatAge(receiveAge, 'ms ago')}
            <br />
            Sequence: {sample?.sequence ?? 'N/A'}
          </Typography>
        </Box>

        <ArrowRight className="pipeline-arrow" />

        <Box className={`flow-step${isAccepted ? '' : ' blocked'}`}>
          <Monitor />

          <Box component="span" className="eyebrow">
            03 / DRIVER DISPLAY
          </Box>

          <Box className="live-value">{formatValue(isAccepted ? sample?.value : null)}</Box>

          <Typography component="p" variant="inherit">
            {isAccepted ? `Accepted by ${names[policy]}` : 'Unavailable under selected policy'}

            <br />

            {names[policy]}
          </Typography>
        </Box>
      </Box>

      <Box className="explanation">{getFaultExplanation()}</Box>

      <Typography component="h3" variant="inherit">
        Policy comparison
      </Typography>

      <Typography component="p" variant="inherit">
        All three results use the same received measurement. Select a card or use the policy buttons
        above to change the dashboard.
      </Typography>

      <Box className="flow three">
        {policies.map((item) => {
          const isPolicyAccepted = valid(item, sample, store.now, store.connected, globalMs);

          const isSelected = item === policy;

          return (
            <ButtonBase
              key={item}
              type="button"
              disableRipple
              aria-pressed={isSelected}
              onClick={() => setPolicy(item)}
              className={`flow-step policy-card${isSelected ? ' selected' : ''}`}
            >
              <strong>{names[item]}</strong>

              <span className={isPolicyAccepted ? 'good' : 'warn'}>
                {isPolicyAccepted ? 'Accepted' : 'Unavailable'}
              </span>

              <span className="policy-value">
                {formatValue(isPolicyAccepted ? sample?.value : null)}
              </span>

              <small>{getPolicyThreshold(item)}</small>

              <span className="policy-description">{descriptions[item]}</span>

              <small>{isSelected ? 'Selected for dashboard' : 'Select policy'}</small>
            </ButtonBase>
          );
        })}
      </Box>

      <Typography component="p" variant="inherit" className="note">
        The thresholds are simulation parameters.
      </Typography>
    </Box>
  );
});
