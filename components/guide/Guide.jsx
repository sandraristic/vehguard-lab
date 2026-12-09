import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Stack from '@mui/material/Stack';

import {
  ArrowRight,
  CarFront,
  Radio,
  Monitor,
  FlaskConical,
  Play,
  ShieldCheck,
  Activity,
} from 'lucide-react';

const TELEMETRY_STEPS = [
  {
    id: 'vehicle',
    icon: CarFront,
    title: '1. Simulated vehicle',
    description:
      'A local Node.js service generates synthetic speed, battery, range, steering and assistance measurements.',
  },
  {
    id: 'communication',
    icon: Radio,
    title: '2. Communication channel',
    description:
      'WebSocket delivers measurements while fault injection lets you suppress, delay, replay or disconnect signals.',
  },
  {
    id: 'policy',
    icon: ShieldCheck,
    title: '3. Monitoring policy',
    description:
      'The selected policy decides whether the latest received measurement is acceptable for display.',
  },
  {
    id: 'display',
    icon: Monitor,
    title: '4. Browser display',
    description:
      'The dashboard either shows the accepted value or marks the reading as unavailable.',
  },
];

const WORKFLOWS = [
  {
    id: 'cockpit',
    icon: CarFront,
    title: 'Vehicle cockpit',
    description:
      'Best for intuitive explanation. Compare reference values, received messages, and dashboard output in a simpler live setting.',
    action: 'Open cockpit',
  },
  {
    id: 'drive',
    icon: Activity,
    title: 'Security laboratory',
    description:
      'Best for demonstrations. Drive the vehicle, trigger scenarios, inspect signal divergence, and present the simulator visually.',
    action: 'Open security lab',
  },
  {
    id: 'lab',
    icon: FlaskConical,
    title: 'Research laboratory',
    description:
      'Best for evidence collection. Run paired browser experiments, then export summary CSV and raw JSON observations.',
    action: 'Open laboratory',
  },
];

const GuideCard = ({ icon: Icon, title, description, action, onAction }) => {
  return (
    <Box className="flow-step guide-card">
      <Stack direction="row" alignItems="center" className="guide-card-heading">
        <Box className="guide-card-icon">
          <Icon size={20} />
        </Box>

        <Typography component="h3" variant="inherit">
          {title}
        </Typography>
      </Stack>

      <Typography component="p" variant="inherit" className="guide-card-description">
        {description}
      </Typography>

      {action && (
        <Button className="guide-card-action" endIcon={<ArrowRight size={15} />} onClick={onAction}>
          {action}
        </Button>
      )}
    </Box>
  );
};

export function Guide({ onDemo, onCockpit, onLab, onDrive }) {
  const workflowActions = {
    cockpit: onCockpit,
    drive: onDrive,
    lab: onLab,
  };

  return (
    <>
      <Box component="section" className="panel hero command-hero">
        <Box className="eyebrow">INTERACTIVE RESEARCH SIMULATOR · LOCAL SYNTHETIC TELEMETRY</Box>

        <Typography component="h1" variant="inherit">
          Explore telemetry freshness
        </Typography>

        <Typography component="p" variant="inherit">
          Follow a simulated vehicle measurement from source to dashboard. Explore communication
          faults and compare monitoring policies.
        </Typography>

        <Box className="actions">
          <Tooltip title="Launches the quickest end-to-end demonstration for first-time users.">
            <Button
              variant="contained"
              startIcon={<Play size={14} />}
              onClick={onDemo}
              sx={{
                '& .MuiButton-startIcon > svg': {
                  width: 14,
                  height: 14,
                },
              }}
            >
              Start guided demo
            </Button>
          </Tooltip>

          <Button endIcon={<ArrowRight size={16} />} onClick={onCockpit}>
            Explore live cockpit
          </Button>

          <Button variant="outlined" onClick={onDrive}>
            Open security laboratory
          </Button>
        </Box>

        <Box className="flow guide-telemetry-grid">
          {TELEMETRY_STEPS.map(({ id, ...step }) => (
            <GuideCard key={id} {...step} />
          ))}
        </Box>
      </Box>

      <Box component="section" className="panel">
        <Box className="eyebrow">WHAT EACH PAGE IS FOR</Box>

        <Typography component="h2" variant="inherit">
          Choose the workflow that matches your goal
        </Typography>

        <Box className="flow guide-workflow-grid">
          {WORKFLOWS.map(({ id, ...workflow }) => (
            <GuideCard key={id} {...workflow} onAction={workflowActions[id]} />
          ))}
        </Box>
      </Box>
    </>
  );
}
