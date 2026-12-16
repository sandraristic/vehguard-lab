import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import { RefreshCw } from 'lucide-react';

import { store } from '@/stores/telemetryStore';

const styles = {
  dot: {
    display: 'inline-block',
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
    backgroundColor: 'var(--green)',
    boxShadow: '0 0 12px #65e7a266',
  },

  offline: {
    backgroundColor: 'var(--amber)',
    boxShadow: '0 0 12px #fbbf2455',
  },
};

export const SimulatorStatus = observer(({ researchBusy }) => {
  const { connected, connecting } = store;

  const status = connected ? 'Simulator online' : 'Simulator offline';

  return (
    <Box className="sidebar-status-card">
      <Box className="sidebar-status-head" title={status} role="status">
        <Box
          component="span"
          sx={{
            ...styles.dot,
            ...(!connected ? styles.offline : {}),
          }}
          aria-hidden="true"
        />

        <strong className="status-copy">{status}</strong>
      </Box>

      {!connected && (
        <Button
          variant="outlined"
          size="small"
          loading={connecting}
          disabled={researchBusy}
          onClick={() => store.connect()}
          startIcon={<RefreshCw size={16} />}
          aria-label="Reconnect simulator"
        >
          <span className="reconnect-copy">Reconnect</span>
        </Button>
      )}
    </Box>
  );
});

SimulatorStatus.displayName = 'SimulatorStatus';
