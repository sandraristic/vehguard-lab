import { Component, useState } from 'react';
import dynamic from 'next/dynamic';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { VehicleArtwork } from '@/components/simulator/VehicleArtwork';

const VehicleScene3D = dynamic(() => import('./VehicleScene3D'), {
  ssr: false,
  loading: () => <Typography variant="body2">Loading 3D view…</Typography>,
});

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export const VehiclePreview = ({ connected, speed, steering, fullscreen = false }) => {
  const [mode, setMode] = useState('2d');
  const [view, setView] = useState('chase');
  const props = { connected, speed, steering };
  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <ToggleButtonGroup size="small" exclusive value={mode} aria-label="Vehicle visualization"
          onChange={(_, value) => { if (value) setMode(value); }}>
          <ToggleButton value="2d">2D</ToggleButton>
          <ToggleButton value="3d">3D</ToggleButton>
        </ToggleButtonGroup>
      </Box>
      {mode === '3d' && (
        <ToggleButtonGroup size="small" exclusive value={view} aria-label="Camera perspective"
          onChange={(_, value) => { if (value) setView(value); }} sx={{ mb: 1, flexWrap: 'wrap' }}>
          <ToggleButton value="chase">Chase</ToggleButton>
          <ToggleButton value="driver">Driver</ToggleButton>
          <ToggleButton value="top">Top</ToggleButton>
        </ToggleButtonGroup>
      )}
      {mode === '3d' ? (
        <SceneBoundary fallback={<Box><Typography variant="body2">3D view unavailable. Switch to 2D or try again.</Typography><VehicleArtwork {...props} /></Box>}>
          <Box sx={{ width: '100%', height: fullscreen ? 'clamp(220px, 44vh, 520px)' : { xs: 200, sm: 260 }, position: 'relative', overflow: 'hidden', borderRadius: 2, border: 1, borderColor: 'divider' }}>
            <VehicleScene3D {...props} view={view} />
            <Box sx={{ position: 'absolute', top: 12, left: 12, background: 'rgba(10, 20, 30, .86)', color: '#e7f7ff', borderRadius: 2, px: 1.5, py: 1, pointerEvents: 'none', textAlign: 'left' }}>
              <Typography variant="caption" sx={{ color: '#bad0dd' }}>REFERENCE SPEED</Typography>
              <Typography variant="h5" fontWeight={700}>{connected ? `${Math.round(speed || 0)} km/h` : 'N/A'}</Typography>
              <Typography variant="caption" sx={{ color: connected ? '#86efac' : '#fca5a5' }}>{connected ? 'Simulator online' : 'Disconnected'}</Typography>
            </Box>
          </Box>
        </SceneBoundary>
      ) : <VehicleArtwork {...props} />}
      {mode === '3d' && <Typography variant="caption" color="text.secondary">Illustrative 3D view · reference telemetry</Typography>}
    </Box>
  );
};
