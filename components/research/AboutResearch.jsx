import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

import {
  ArrowRight,
  BookOpen,
  Database,
  FlaskConical,
  ShieldCheck,
  ExternalLink,
  Info,
} from 'lucide-react';

function ResearchCard({ icon: Icon, title, children }) {
  return (
    <Box component="section" className="panel">
      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Icon size={24} />

        <Typography component="h2" variant="inherit">
          {title}
        </Typography>
      </Stack>

      {children}
    </Box>
  );
}

export function AboutResearch({ onExplore }) {
  return (
    <Box className="about-research">
      <Box component="section" className="panel about-hero">
        <Box className="eyebrow">VEHGUARD LAB · RESEARCH PROJECT</Box>

        <Typography component="h2" variant="inherit">
          Freshness–Availability Trade-offs in Automotive Telemetry: A Browser-Based Empirical
          Evaluation of Timeout Policies
        </Typography>

        <p>
          Investigating the relationship between telemetry freshness and data availability through
          controlled browser-based experiments and numerical verification.
        </p>

        <Button variant="contained" endIcon={<ArrowRight size={17} />} onClick={onExplore}>
          Open research laboratory
        </Button>
      </Box>

      <Box className="about-grid">
        <ResearchCard icon={BookOpen} title="Research scope">
          <p>
            The study compares connection-only, common timeout and signal-specific timeout policies
            under controlled synthetic communication disturbances. Its primary objective is to
            characterize the trade-off between stale-data exposure and fresh-data availability at
            the presentation layer.
          </p>
        </ResearchCard>

        <ResearchCard icon={FlaskConical} title="Experimental methodology">
          <p>
            The experimental evaluation comprises 236 trials across 23 configurations, involving
            seven synthetic telemetry signals and three freshness policies. Matched input sequences
            and hypothetical reference freshness budgets support controlled comparisons.
          </p>
        </ResearchCard>

        <ResearchCard icon={ShieldCheck} title="Numerical verification">
          <p>
            A separate Python implementation was used to verify 14,868 metric records through
            178,416 numerical comparisons, with no detected mismatches. These checks establish
            numerical consistency rather than independent experimental replication.
          </p>
        </ResearchCard>

        <ResearchCard icon={Database} title="Research data and reproducibility">
          <p>
            Experimental datasets, research protocols, numerical validation tools, statistical
            analysis scripts and verification reports are maintained in a dedicated research
            repository.
          </p>

          <Button
            component="a"
            href="https://github.com/sandraristic/vehguard-experiments"
            target="_blank"
            rel="noopener"
            variant="outlined"
            endIcon={<ExternalLink size={16} />}
          >
            Research repository
          </Button>
        </ResearchCard>

        <ResearchCard icon={Info} title="Scientific limitations">
          <p>
            The experimental environment uses synthetic telemetry and hypothetical freshness
            budgets. Measurements are based on browser DOM observations rather than physical screen
            rendering. The results do not establish operational vehicle safety or universally
            optimal freshness thresholds.
          </p>
        </ResearchCard>

      </Box>
    </Box>
  );
}
