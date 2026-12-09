import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

import { Activity, Download, History } from 'lucide-react';

import { ActionButton } from '@/components/common/ActionButton';
import { names, policies, signals, valid } from '@/lib/telemetry/model';

const GLOBAL_TIMEOUT_MS = 1500;

export const SessionTimeline = observer(({ store }) => {
  const target = store.faultTarget;
  const signal = signals[target];
  const sample = store.snapshot[target];

  const events = store.events.slice().reverse();

  const exportSession = () => {
    const blob = new Blob([JSON.stringify(store.events, null, 2)], { type: 'application/json' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'vehguard-session.json';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <Box component="section" className="panel mission-panel">
      <Box className="section-head">
        <Box>
          <Box className="eyebrow">
            <Activity size={16} />
            LIVE IMPACT ANALYSIS
          </Box>

          <Typography component="h2" variant="inherit">
            {signal.label} · display decisions
          </Typography>
        </Box>

        <span className="session-tag">Live observation</span>
      </Box>

      <Box className="impact-grid">
        {policies.map((policy) => {
          const isAccepted = valid(policy, sample, store.now, store.connected, GLOBAL_TIMEOUT_MS);

          return (
            <Box key={policy} className={`impact-card ${isAccepted ? 'accepted' : 'rejected'}`}>
              <small>{names[policy]}</small>

              <strong>
                {isAccepted && sample ? `${sample.value.toFixed(1)} ${signal.unit}` : 'N/A'}
              </strong>

              <span>{isAccepted ? 'Measurement accepted' : 'Measurement unavailable'}</span>
            </Box>
          );
        })}
      </Box>

      <Typography component="p" variant="inherit">
        Same received measurement, three display decisions. The global timeout here is fixed at{' '}
        {GLOBAL_TIMEOUT_MS.toLocaleString('en-US')} ms.
      </Typography>

      <Box className="section-head timeline-heading">
        <Stack direction="row" alignItems="center" spacing={1}>
          <History size={18} />

          <Typography component="h2" variant="inherit">
            Session timeline
          </Typography>
        </Stack>

        <ActionButton
          variant="outlined"
          disabled={!events.length}
          action={exportSession}
          startIcon={<Download size={15} />}
        >
          Export log
        </ActionButton>
      </Box>

      <Box className="event-list" aria-live="polite">
        {!events.length && (
          <Typography component="p" variant="inherit">
            Connect the simulator to begin recording events.
          </Typography>
        )}

        {events.map((event) => (
          <Box className="event-row" key={event.id}>
            <span className={`event-dot ${event.kind}`} aria-hidden="true" />

            <time>{(event.elapsed / 1000).toFixed(2)} s</time>

            <span>{event.message}</span>
          </Box>
        ))}
      </Box>

      <Typography component="p" variant="inherit">
        Session events use browser elapsed time and are intended for interactive inspection, not
        final experimental statistics.
      </Typography>
    </Box>
  );
});

SessionTimeline.displayName = 'SessionTimeline';
