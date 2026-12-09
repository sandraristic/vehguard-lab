import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import { RefreshCw } from 'lucide-react';

import { store } from '@/stores/telemetryStore';

export const SimulatorStatus = observer(({ researchBusy }) => {
  const { connected, connecting } = store;

  const status = connected ? 'Simulator online' : 'Simulator offline';

  const handleReconnect = () => {
    store.connect();
  };

  return (
    <Box className="sidebar-status-card">
      <Box className="sidebar-status-head" title={status} role="status">
        <span className={connected ? 'live-dot' : 'offline-dot'} aria-hidden="true" />

        <strong className="status-copy">{status}</strong>
      </Box>

      {!connected && (
        <Button
          variant="outlined"
          size="small"
          loading={connecting}
          disabled={researchBusy}
          onClick={handleReconnect}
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
