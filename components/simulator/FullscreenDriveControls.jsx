import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  CircleStop
} from 'lucide-react';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const CONTROL_KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ']);
const isEditable = (element) => element?.isContentEditable || Boolean(element?.closest?.('input, textarea, select, button, [role="slider"], [role="combobox"], [contenteditable="true"]'));

export const FullscreenDriveControls = ({ connected, manual, speed, steering, actualSpeed, actualSteering, setManual, setSpeed, setSteering }) => {
  const latest = useRef(null);
  latest.current = { connected, manual, speed, steering, actualSpeed, actualSteering, setManual, setSpeed, setSteering };

  const command = (action) => {
    const current = latest.current;
    if (!current.connected) return;
    const baseSpeed = current.manual ? current.speed : Math.round(current.actualSpeed ?? 72);
    const baseSteering = current.manual ? current.steering : Math.round(current.actualSteering ?? 0);
    const nextSpeed = clamp(action === 'brake' ? 0 : baseSpeed + (action === 'faster' ? 5 : action === 'slower' ? -5 : 0), 0, 150);
    const nextSteering = clamp(action === 'center' ? 0 : baseSteering + (action === 'left' ? -5 : action === 'right' ? 5 : 0), -30, 30);
    latest.current = { ...current, manual: true, speed: nextSpeed, steering: nextSteering };
    current.setManual(true);
    current.setSpeed(nextSpeed);
    current.setSteering(nextSteering);
  };
  const commandRef = useRef(command);
  commandRef.current = command;

  useEffect(() => {
    let last = 0;
    const handleKey = (event) => {
      const key = event.key.toLowerCase();
      if (!CONTROL_KEYS.has(key) || isEditable(event.target) || event.ctrlKey || event.altKey || event.metaKey || !latest.current.connected) return;
      event.preventDefault();
      const now = performance.now();
      if (event.repeat && now - last < 100) return;
      last = now;
      const action = { w: 'faster', arrowup: 'faster', s: 'slower', arrowdown: 'slower', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', ' ': 'brake' }[key];
      commandRef.current(action);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <Stack spacing={1.5} sx={{ width: '100%', textAlign: 'left', mt: 1, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 2, color: 'text.primary' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Typography variant="subtitle2">Driving controls</Typography>
        <Button size="small" variant={manual ? 'outlined' : 'contained'} disabled={!connected} onClick={() => {
          if (manual) setManual(false);
          else { setSpeed(clamp(Math.round(actualSpeed ?? 72), 0, 150)); setSteering(clamp(Math.round(actualSteering ?? 0), -30, 30)); setManual(true); }
        }}>{manual ? 'Automatic drive' : 'Manual control'}</Button>
      </Stack>
      <Box>
        <Typography variant="caption">Target speed · {manual ? speed : Math.round(actualSpeed ?? 0)} km/h</Typography>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Button size="small" aria-label="Decrease speed" disabled={!connected} onClick={() => command('slower')}><Minus size={18} /></Button>
          <Slider size="small" aria-label="Target speed" min={0} max={150} value={manual ? speed : clamp(Math.round(actualSpeed ?? 0), 0, 150)} disabled={!connected || !manual} onChange={(_, value) => setSpeed(value)} />
          <Button size="small" aria-label="Increase speed" disabled={!connected} onClick={() => command('faster')}><Plus size={18} /></Button>
        </Stack>
      </Box>
      <Box>
        <Typography variant="caption">Steering · {manual ? steering : Math.round(actualSteering ?? 0)}°</Typography>
        <Slider size="small" aria-label="Steering angle" min={-30} max={30} value={manual ? steering : clamp(Math.round(actualSteering ?? 0), -30, 30)} disabled={!connected || !manual} onChange={(_, value) => setSteering(value)} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1 }}>
        <Button size="small" variant="outlined" disabled={!connected} onClick={() => command('left')} startIcon={<ArrowLeft size={16} />}>Left</Button>
        <Button size="small" variant="outlined" disabled={!connected} onClick={() => command('brake')} startIcon={<CircleStop size={16} />}>Brake</Button>
        <Button size="small" variant="outlined" disabled={!connected} onClick={() => command('right')} endIcon={<ArrowRight size={16} />}>Right</Button>
      </Box>
      <Button size="small" disabled={!connected} onClick={() => command('center')}>Center steering</Button>
      <Typography variant="caption" color="text.secondary">Keyboard: W/S or ↑/↓ speed · A/D or ←/→ steering · Space brake. Controls affect the synthetic reference vehicle only.</Typography>
    </Stack>
  );
};
