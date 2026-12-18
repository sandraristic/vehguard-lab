import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Panel } from '@/components/common/Panel';

import {
  Gauge,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

import { SpeedGauge } from '@/components/cockpit/SpeedGauge';

const styles = {
  root: {
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    padding: 'clamp(16px, 2vw, 24px)',
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',

    '& svg': {
      color: 'var(--accent)',
      flexShrink: 0,
    },
  },

  visual: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    minWidth: 0,
    padding: '16px 0',
  },

  gauge: {
    position: 'relative',
    width: '100%',
    maxWidth: '320px',
    aspectRatio: '320 / 290',

    '& svg': {
      display: 'block',
      width: '100%',
      height: '100%',
    },

    '@media (max-width: 600px)': {
      maxWidth: '260px',
    },
  },

  speedNumber: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    width: '70%',
    textAlign: 'center',
  },

  value: {
    fontFamily: 'Rajdhani, "Open Sans", sans-serif',
    fontSize: 'clamp(48px, 5vw, 76px)',
    fontWeight: 600,
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',
  },

  unit: {
    color: 'var(--muted)',
    fontSize: '12px',
    letterSpacing: '0.12em',
  },

  status: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    marginTop: '4px',
    fontSize: '18px',
    fontWeight: 700,
    textAlign: 'center',

    '& svg': {
      flexShrink: 0,
    },

    '@media (max-width: 600px)': {
      fontSize: '16px',
    },
  },

  description: {
    lineHeight: 1.55,
    color: 'var(--muted)',
    fontSize: '12px',
    textAlign: 'center',
    margin: '7px 0 18px',
  },

  footer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    marginTop: 'auto',
    paddingTop: '18px',
    paddingBottom: '4px',
    borderTop: '1px solid var(--edge)',
  },

  footerIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--accent)',
  },

  footerLabel: {
    color: 'var(--muted)',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.06em',
  },

  footerValue: {
    color: 'var(--ink)',
    fontSize: '18px',
    fontWeight: 700,
    textAlign: 'center',
  },
};

export const VehicleSpeed = ({ speed, policyName }) => {
  const available = Number.isFinite(speed);

  const statusColor = available ? 'var(--green)' : 'var(--amber)';

  const StatusIcon = available ? ShieldCheck : ShieldAlert;

  return (
    <Panel sx={styles.root}>
      <Box className="eyebrow" sx={styles.eyebrow}>
        <Gauge size={16} />
        VEHICLE SPEED
      </Box>

      <Box sx={styles.visual}>
        <Box sx={styles.gauge}>
          <SpeedGauge speed={available ? speed : null} />

          <Box sx={styles.speedNumber}>
            <Box
              sx={{
                ...styles.value,
                color: available ? 'var(--ink)' : 'var(--amber)',
              }}
            >
              {available ? speed.toFixed(0) : 'N/A'}
            </Box>

            <Box sx={styles.unit}>{available ? 'km/h' : 'UNAVAILABLE'}</Box>
          </Box>
        </Box>

        <Box
          sx={{
            ...styles.status,
            color: statusColor,
          }}
        >
          <StatusIcon size={21} strokeWidth={1.8} />

          {available ? 'Measurement accepted' : 'Measurement unavailable'}
        </Box>

        <Typography component="p" variant="inherit" sx={styles.description}>
          Speed displayed under the selected policy
        </Typography>
      </Box>

      <Box sx={styles.footer}>
        <Box sx={styles.footerIcon}>
          <ShieldCheck size={18} strokeWidth={1.7} />
        </Box>

        <Box sx={styles.footerLabel}>MONITORING POLICY</Box>

        <Box sx={styles.footerValue}>{policyName}</Box>
      </Box>
    </Panel>
  );
};
