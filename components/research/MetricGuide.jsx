import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Info } from 'lucide-react';

const METRICS = [
  {
    id: 'stale-exposure',
    title: 'Stale-value exposure',
    unit: 'Signal-ms · lower is better',
    description:
      'Total time across signals when an over-age measurement is still displayed without an unavailable indication. Two signals exposed for 100 ms each count as 200 signal-ms.',
  },
  {
    id: 'false-warnings',
    title: 'False warnings',
    unit: '% of fresh signal-time · lower is better',
    description:
      'During nominal trials, the proportion of fresh measurement time incorrectly marked unavailable. This captures unnecessary loss of information.',
  },
  {
    id: 'detection-latency',
    title: 'Detection latency',
    unit: 'ms · lower is better',
    description:
      'For the target signal, time from the first observed stale interval during the fault to an observed unavailable indication. N/A means no qualifying detection was measured.',
  },
  {
    id: 'recovery-latency',
    title: 'Recovery latency',
    unit: 'ms · lower is better',
    description:
      'Time from the first qualifying fresh target measurement delivered after the fault to the first observed fresh accepted display.',
  },
  {
    id: 'maximum-frame-gap',
    title: 'Maximum frame gap',
    unit: 'ms · timing diagnostic',
    description:
      'Largest interval between browser animation callbacks during a trial. Helps identify scheduling interruptions; it is not CPU utilization or a safety measure.',
  },
  {
    id: 'source-age',
    title: 'Source age',
    unit: 'ms · measurement age',
    description:
      'Elapsed time since a measurement was generated, not since its last delivery. Replaying an older message does not reset its age. Live estimates and controlled experiment timings use different clock arrangements.',
  },
];

export const MetricGuide = () => {
  return (
    <Box component="section" className="panel metric-guide">
      <Box className="eyebrow">
        <Info size={16} />
        UNDERSTANDING THE RESULTS
      </Box>

      <Typography component="h2" variant="inherit">
        What do the research metrics mean?
      </Typography>

      <Typography component="p" variant="inherit">
        These metrics describe the controlled browser experiment, not driver safety or real vehicle
        performance.
      </Typography>

      <Box className="metric-guide-grid">
        {METRICS.map(({ id, title, unit, description }) => (
          <Box component="article" key={id} className="metric-guide-card">
            <Typography component="h3" variant="inherit">
              {title}
            </Typography>

            <small>{unit}</small>

            <Typography component="p" variant="inherit">
              {description}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
