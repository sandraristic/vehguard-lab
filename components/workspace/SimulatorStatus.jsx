import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import { RefreshCw } from 'lucide-react';

import { store } from '@/stores/telemetryStore';

const styles = {
  root: {
    mt: 'auto',
    minWidth: 0,
    p: '12px',
    borderRadius: '12px',
    border: '1px solid var(--edge)',
    backgroundColor: 'var(--surface-low)',
    color: 'var(--ink)',
  },

  collapsed: {
    padding: '12px 0',
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    whiteSpace: 'nowrap',
  },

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

  hiddenText: {
    position: 'absolute',
    width: 0,
    overflow: 'hidden',
    opacity: 0,
    pointerEvents: 'none',
  },

  reconnect: {
    mt: '12px',
    width: '100%',
    gap: '6px',
  },

  collapsedReconnect: {
    minWidth: 0,
    padding: '8px 0',
    '& .MuiButton-startIcon': {
      margin: 0,
    },
  },
};

export const SimulatorStatus = observer(({ researchBusy, collapsed = false }) => {
  const { connected, connecting } = store;

  const status = connected ? 'Simulator online' : 'Simulator offline';

  return (
    <Box sx={[styles.root, collapsed && styles.collapsed]}>
      <Box
        sx={[
          styles.heading,
          collapsed && { justifyContent: 'center' },
        ]}
        title={status}
        role="status"
      >
        <Box
          component="span"
          sx={[styles.dot, !connected && styles.offline]}
          aria-hidden="true"
        />

        <Box component="strong" sx={collapsed ? styles.hiddenText : undefined}>
          {status}
        </Box>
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
          sx={[styles.reconnect, collapsed && styles.collapsedReconnect]}
        >
          <Box component="span" sx={collapsed ? styles.hiddenText : undefined}>
            Reconnect
          </Box>
        </Button>
      )}
    </Box>
  );
});

SimulatorStatus.displayName = 'SimulatorStatus';
