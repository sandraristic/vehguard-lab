import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

import {
  ArrowRight,
  BookOpen,
  Database,
  FlaskConical,
  ShieldCheck,
  ExternalLink,
  Info,
  Activity,
  SlidersHorizontal,
  FileJson,
  FileText,
  Code2,
  ClipboardCheck,
  Network,
  CheckCircle2,
} from 'lucide-react';

const RESEARCH_REPOSITORY = 'https://github.com/sandraristic/vehguard-experiments';

const RESEARCH_METRICS = [
  {
    icon: FlaskConical,
    value: '236',
    label: 'Experimental trials',
  },
  {
    icon: SlidersHorizontal,
    value: '23',
    label: 'Configurations',
  },
  {
    icon: Activity,
    value: '7',
    label: 'Telemetry signals',
  },
  {
    icon: ShieldCheck,
    value: '3',
    label: 'Monitoring policies',
  },
];

const VERIFICATION_METRICS = [
  {
    value: '14,868',
    label: 'Metric records',
  },
  {
    value: '178,416',
    label: 'Numerical comparisons',
  },
  {
    value: '0',
    label: 'Detected mismatches',
    success: true,
  },
];

const POLICIES = [
  {
    number: '01',
    title: 'Connection-only',
    description: 'Connection-based acceptance',
  },
  {
    number: '02',
    title: 'Common timeout',
    description: 'Shared freshness threshold',
  },
  {
    number: '03',
    title: 'Signal-specific timeout',
    description: 'Individual signal thresholds',
  },
];

const RESOURCES = [
  {
    icon: FileJson,
    title: 'Experimental datasets',
    description: 'Raw evidence and summary results',
  },
  {
    icon: FileText,
    title: 'Research protocols',
    description: 'Experimental design and methodology',
  },
  {
    icon: Code2,
    title: 'Validation and analysis tools',
    description: 'Numerical checks and statistical analysis',
  },
  {
    icon: ClipboardCheck,
    title: 'Verification reports',
    description: 'Documented numerical consistency checks',
  },
];

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    minWidth: 0,

    '@media (max-width: 600px)': {
      gap: '12px',
    },
  },

  panel: {
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--edge)',
    borderRadius: '16px',
    padding: 'clamp(18px, 2.5vw, 26px)',
    minWidth: 0,
  },

  hero: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.7fr) minmax(0, 1fr)',
    alignItems: 'center',
    gap: '24px',
    padding: 'clamp(22px, 3.5vw, 42px)',
    borderRadius: '18px',
    border: '1px solid var(--accent-edge)',
    overflow: 'hidden',

    background: `
      radial-gradient(
        ellipse at 90% 30%,
        var(--accent-bg),
        transparent 65%
      ),
      var(--surface)
    `,

    '@media (max-width: 1100px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  heroContent: {
    position: 'relative',
    zIndex: 1,
    minWidth: 0,
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--accent)',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.1em',
    marginBottom: '16px',

    '& svg': {
      flexShrink: 0,
    },
  },

  heroTitle: {
    color: 'var(--ink)',
    fontSize: 'clamp(24px, 3vw, 38px)',
    fontWeight: 750,
    lineHeight: 1.2,
    letterSpacing: '-0.035em',
    margin: 0,
  },

  heroSubtitle: {
    display: 'block',
    color: 'var(--accent)',
    fontSize: 'clamp(19px, 2.1vw, 28px)',
    fontWeight: 600,
    lineHeight: 1.35,
    marginTop: '8px',
    letterSpacing: '-0.02em',
  },

  heroDescription: {
    color: 'var(--muted)',
    fontSize: '14px',
    lineHeight: 1.8,
    maxWidth: '680px',
    marginTop: '20px',
    marginBottom: '22px',
  },

  actions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '10px',

    '@media (max-width: 480px)': {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
  },

  primaryButton: {
    textTransform: 'none',
    fontSize: '12px',
    fontWeight: 600,
    borderRadius: '9px',
    padding: '9px 15px',
    boxShadow: 'none',

    '&:hover': {
      boxShadow: 'none',
    },
  },

  secondaryButton: {
    color: 'var(--accent)',
    borderColor: 'var(--accent-edge)',
    borderRadius: '9px',
    textTransform: 'none',
    fontSize: '12px',
    fontWeight: 600,
    padding: '8px 14px',

    '&:hover': {
      borderColor: 'var(--accent)',
      backgroundColor: 'var(--accent-bg)',
    },
  },

  illustration: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    minWidth: 0,

    '& svg': {
      width: '100%',
      maxWidth: '440px',
      height: 'auto',
      overflow: 'visible',
    },

    '@media (max-width: 1100px)': {
      display: 'none',
    },

    '@keyframes telemetryFlow': {
      from: {
        strokeDashoffset: 32,
      },
      to: {
        strokeDashoffset: 0,
      },
    },

    '@keyframes telemetryPulse': {
      '0%, 100%': {
        opacity: 0.45,
      },
      '50%': {
        opacity: 1,
      },
    },

    '& .telemetry-flow': {
      animation: 'telemetryFlow 1.4s linear infinite',
    },

    '& .telemetry-pulse': {
      animation: 'telemetryPulse 2.4s ease-in-out infinite',
    },

    '@media (prefers-reduced-motion: reduce)': {
      '& .telemetry-flow, & .telemetry-pulse': {
        animation: 'none',
      },
    },
  },

  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '14px',

    '@media (max-width: 900px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },

    '@media (max-width: 480px)': {
      gap: '10px',
    },
  },

  metricCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--edge)',
    borderRadius: '14px',
    padding: '20px',
    minWidth: 0,
    transition: 'border-color 200ms ease',

    '@media (hover: hover)': {
      '&:hover': {
        borderColor: 'var(--accent-edge)',
      },
    },

    '@media (max-width: 1250px)': {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '12px',
    },

    '@media (max-width: 480px)': {
      padding: '14px',
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  iconBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '42px',
    height: '42px',
    borderRadius: '11px',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
    color: 'var(--accent)',
    flexShrink: 0,
  },

  metricValue: {
    fontSize: 'clamp(24px, 2.5vw, 32px)',
    fontWeight: 700,
    lineHeight: 1.1,
    color: 'var(--ink)',
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '-0.035em',
  },

  metricLabel: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.5,
    marginTop: '6px',
  },

  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    alignItems: 'stretch',
    gap: '16px',

    '@media (max-width: 950px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },

  cardTitle: {
    fontSize: '17px',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    color: 'var(--ink)',
    margin: 0,
  },

  paragraph: {
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: 1.8,
    margin: 0,
  },

  policyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginTop: '20px',
  },

  policyItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',
    borderRadius: '10px',
  },

  itemNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
    fontSize: '11px',
    fontWeight: 700,
    flexShrink: 0,
  },

  itemTitle: {
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 600,
    lineHeight: 1.5,
  },

  itemDescription: {
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.5,
    marginTop: '4px',
  },

  methodologyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    padding: 0,
    margin: '22px 0 0',
    listStyle: 'none',
  },

  methodologyItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',

    '& > svg': {
      color: 'var(--accent)',
      flexShrink: 0,
      marginTop: '2px',
    },
  },

  verification: {
    position: 'relative',
    overflow: 'hidden',

    background: `
      radial-gradient(
        ellipse at 100% 0%,
        color-mix(in srgb, var(--green) 7%, transparent),
        transparent 65%
      ),
      var(--surface)
    `,
  },

  verificationHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '20px',
  },

  verificationStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    color: 'var(--green)',
    fontSize: '12px',
    fontWeight: 600,
  },

  verificationGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '14px',
    marginBottom: '20px',

    '@media (max-width: 600px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: '10px',
    },
  },

  verificationMetric: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    minWidth: 0,
    padding: '20px',
    borderRadius: '12px',
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',
  },

  verificationValue: {
    fontSize: 'clamp(28px, 3.5vw, 42px)',
    fontWeight: 700,
    letterSpacing: '-0.04em',
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1.1,
  },

  verificationNote: {
    paddingTop: '16px',
    borderTop: '1px solid var(--edge)',
  },

  resourcesHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '8px',
  },

  resourcesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '12px',
    marginTop: '20px',

    '@media (max-width: 1150px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },

    '@media (max-width: 480px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },

  resource: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',
    padding: '16px',
    borderRadius: '10px',
    minWidth: 0,

    '& > svg': {
      color: 'var(--accent)',
      flexShrink: 0,
      marginTop: '2px',
    },
  },

  limitations: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    borderLeft: '3px solid var(--amber)',
  },

  limitationIcon: {
    color: 'var(--amber)',
    backgroundColor: 'color-mix(in srgb, var(--amber) 9%, transparent)',
    borderColor: 'color-mix(in srgb, var(--amber) 24%, transparent)',
  },
};

function ResearchIllustration() {
  return (
    <Box sx={styles.illustration} aria-hidden="true">
      <svg viewBox="0 0 440 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Background grid */}

        {Array.from({ length: 11 }, (_, index) => (
          <path
            key={`vertical-${index}`}
            d={`M ${20 + index * 40} 20 V 300`}
            stroke="var(--accent)"
            strokeWidth="0.6"
            opacity="0.07"
          />
        ))}

        {Array.from({ length: 8 }, (_, index) => (
          <path
            key={`horizontal-${index}`}
            d={`M 20 ${20 + index * 40} H 420`}
            stroke="var(--accent)"
            strokeWidth="0.6"
            opacity="0.07"
          />
        ))}

        {/* Telemetry source */}

        <rect
          x="20"
          y="116"
          width="100"
          height="88"
          rx="14"
          fill="var(--surface-low)"
          stroke="var(--accent-edge)"
        />

        <path
          d="M 37 151 H 48 L 55 137 L 64 168 L 74 145 L 82 154 H 102"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <text x="70" y="186" textAnchor="middle" fill="var(--muted)" fontSize="10" fontWeight="600">
          TELEMETRY
        </text>

        {/* Incoming telemetry */}

        <path d="M 120 160 H 166" stroke="var(--accent-edge)" strokeWidth="1.5" />

        <path
          className="telemetry-flow"
          d="M 120 160 H 166"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeDasharray="8 8"
        />

        {/* Central monitoring node */}

        <circle
          cx="205"
          cy="160"
          r="49"
          stroke="var(--accent)"
          strokeWidth="1"
          strokeDasharray="4 7"
          opacity="0.35"
        />

        <circle
          cx="205"
          cy="160"
          r="38"
          fill="var(--surface)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />

        <path
          d="M 205 138 L 222 144 V 159
             C 222 170 213 177 205 181
             C 197 177 188 170 188 159
             V 144 Z"
          stroke="var(--accent)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        <path
          d="M 197 159 L 203 165 L 214 153"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Policy branches */}

        {[
          {
            y: 45,
            path: 'M 243 160 H 269 Q 281 160 281 148 V 83 Q 281 71 293 71 H 306',
            label: 'CONNECTION',
            number: '01',
          },
          {
            y: 134,
            path: 'M 243 160 H 306',
            label: 'TIMEOUT',
            number: '02',
          },
          {
            y: 223,
            path: 'M 243 160 H 269 Q 281 160 281 172 V 237 Q 281 249 293 249 H 306',
            label: 'SIGNAL',
            number: '03',
          },
        ].map(({ y, path, label, number }) => (
          <g key={number}>
            <path d={path} stroke="var(--accent-edge)" strokeWidth="1.5" />

            <path
              className="telemetry-flow"
              d={path}
              stroke="var(--accent)"
              strokeWidth="1.6"
              strokeDasharray="6 10"
              opacity="0.8"
            />

            <rect
              x="306"
              y={y}
              width="114"
              height="52"
              rx="10"
              fill="var(--surface-low)"
              stroke="var(--accent-edge)"
            />

            <circle cx="321" cy={y + 17} r="3" fill="var(--accent)" className="telemetry-pulse" />

            <text x="331" y={y + 21} fill="var(--muted)" fontSize="9" fontWeight="600">
              POLICY {number}
            </text>

            <text x="321" y={y + 38} fill="var(--ink)" fontSize="11" fontWeight="700">
              {label}
            </text>
          </g>
        ))}

        {/* Caption */}

        <text
          x="220"
          y="310"
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="9"
          letterSpacing="2"
        >
          COMPARATIVE TELEMETRY EVALUATION
        </text>
      </svg>
    </Box>
  );
}

function RepositoryButton() {
  return (
    <Button
      component="a"
      href={RESEARCH_REPOSITORY}
      target="_blank"
      rel="noopener"
      variant="outlined"
      endIcon={<ExternalLink size={14} />}
      sx={styles.secondaryButton}
    >
      Research repository
    </Button>
  );
}

function ResearchHero({ onExplore }) {
  return (
    <Box component="section" sx={styles.hero}>
      <Box sx={styles.heroContent}>
        <Box sx={styles.eyebrow}>
          <Network size={16} strokeWidth={1.8} />
          VEHGUARD LAB · RESEARCH PROJECT
        </Box>

        <Typography component="h2" variant="inherit" sx={styles.heroTitle}>
          Freshness-Availability Trade-offs in Automotive Telemetry:
          <Box component="span" sx={styles.heroSubtitle}>
            A Browser-Based Empirical Evaluation of Timeout Policies
          </Box>
        </Typography>

        <Typography component="p" variant="inherit" sx={styles.heroDescription}>
          Investigating the relationship between telemetry freshness and data availability through
          controlled browser-based experiments and numerical verification.
        </Typography>

        <Box sx={styles.actions}>
          <Button
            variant="contained"
            endIcon={<ArrowRight size={16} />}
            onClick={onExplore}
            sx={styles.primaryButton}
          >
            Open research laboratory
          </Button>

          <RepositoryButton />
        </Box>
      </Box>

      <ResearchIllustration />
    </Box>
  );
}

function ResearchMetrics() {
  return (
    <Box component="section" aria-label="Research metrics" sx={styles.metricsGrid}>
      {RESEARCH_METRICS.map(({ icon: Icon, value, label }) => (
        <Box key={label} sx={styles.metricCard}>
          <Box sx={styles.iconBox}>
            <Icon size={21} strokeWidth={1.8} />
          </Box>

          <Box minWidth={0}>
            <Box sx={styles.metricValue}>{value}</Box>

            <Box sx={styles.metricLabel}>{label}</Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function CardHeader({ icon: Icon, title }) {
  return (
    <Box sx={styles.cardHeader}>
      <Box sx={styles.iconBox}>
        <Icon size={21} strokeWidth={1.8} />
      </Box>

      <Typography component="h2" variant="inherit" sx={styles.cardTitle}>
        {title}
      </Typography>
    </Box>
  );
}

function ResearchScope() {
  return (
    <Box component="section" sx={styles.panel}>
      <CardHeader icon={BookOpen} title="Research scope" />

      <Typography component="p" variant="inherit" sx={styles.paragraph}>
        The study compares connection-only, common timeout and signal-specific timeout policies
        under controlled synthetic communication disturbances. Its primary objective is to
        characterize the trade-off between stale-data exposure and fresh-data availability at the
        presentation layer.
      </Typography>

      <Box sx={styles.policyList}>
        {POLICIES.map((policy) => (
          <Box key={policy.number} sx={styles.policyItem}>
            <Box sx={styles.itemNumber}>{policy.number}</Box>

            <Box>
              <Box sx={styles.itemTitle}>{policy.title}</Box>

              <Box sx={styles.itemDescription}>{policy.description}</Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function ExperimentalMethodology() {
  const steps = [
    {
      title: 'Matched input sequences',
      description: 'Paired telemetry traces support controlled policy comparisons.',
    },
    {
      title: 'Controlled communication disturbances',
      description: 'Synthetic telemetry is evaluated under controlled experimental conditions.',
    },
    {
      title: 'Browser DOM observations',
      description: 'Measurements capture the dashboard presentation state.',
    },
    {
      title: 'Freshness and availability evaluation',
      description: 'Hypothetical reference freshness budgets support the comparison.',
    },
  ];

  return (
    <Box component="section" sx={styles.panel}>
      <CardHeader icon={FlaskConical} title="Experimental methodology" />

      <Typography component="p" variant="inherit" sx={styles.paragraph}>
        The experimental evaluation comprises 236 trials across 23 configurations, involving seven
        synthetic telemetry signals and three freshness policies. Matched input sequences and
        hypothetical reference freshness budgets support controlled comparisons.
      </Typography>

      <Box component="ul" sx={styles.methodologyList}>
        {steps.map(({ title, description }) => (
          <Box component="li" key={title} sx={styles.methodologyItem}>
            <CheckCircle2 size={17} strokeWidth={1.8} />

            <Box>
              <Box sx={styles.itemTitle}>{title}</Box>

              <Box sx={styles.itemDescription}>{description}</Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function NumericalVerification() {
  return (
    <Box
      component="section"
      sx={{
        ...styles.panel,
        ...styles.verification,
      }}
    >
      <Box sx={styles.verificationHeader}>
        <Box
          sx={{
            ...styles.cardHeader,
            marginBottom: 0,
          }}
        >
          <Box
            sx={{
              ...styles.iconBox,
              color: 'var(--green)',
              backgroundColor: 'color-mix(in srgb, var(--green) 9%, transparent)',
              borderColor: 'color-mix(in srgb, var(--green) 25%, transparent)',
            }}
          >
            <ShieldCheck size={22} strokeWidth={1.8} />
          </Box>

          <Box>
            <Typography component="h2" variant="inherit" sx={styles.cardTitle}>
              Numerical verification
            </Typography>

            <Box sx={styles.itemDescription}>Separate Python implementation</Box>
          </Box>
        </Box>

        <Box sx={styles.verificationStatus}>
          <CheckCircle2 size={16} />
          No detected mismatches
        </Box>
      </Box>

      <Box sx={styles.verificationGrid}>
        {VERIFICATION_METRICS.map(({ value, label, success }) => (
          <Box key={label} sx={styles.verificationMetric}>
            <Box
              sx={{
                ...styles.verificationValue,
                color: success ? 'var(--green)' : 'var(--ink)',
              }}
            >
              {value}
            </Box>

            <Box sx={styles.metricLabel}>{label}</Box>
          </Box>
        ))}
      </Box>

      <Box sx={styles.verificationNote}>
        <Typography component="p" variant="inherit" sx={styles.paragraph}>
          A separate Python implementation was used to verify 14,868 metric records through 178,416
          numerical comparisons, with no detected mismatches. These checks establish numerical
          consistency rather than independent experimental replication.
        </Typography>
      </Box>
    </Box>
  );
}

function ResearchResources() {
  return (
    <Box component="section" sx={styles.panel}>
      <Box sx={styles.resourcesHeader}>
        <Box
          sx={{
            ...styles.cardHeader,
            marginBottom: 0,
          }}
        >
          <Box sx={styles.iconBox}>
            <Database size={21} strokeWidth={1.8} />
          </Box>

          <Typography component="h2" variant="inherit" sx={styles.cardTitle}>
            Research data and reproducibility
          </Typography>
        </Box>

        <RepositoryButton />
      </Box>

      <Typography component="p" variant="inherit" sx={styles.paragraph}>
        Experimental datasets, research protocols, numerical validation tools, statistical analysis
        scripts and verification reports are maintained in a dedicated research repository.
      </Typography>

      <Box sx={styles.resourcesGrid}>
        {RESOURCES.map(({ icon: Icon, title, description }) => (
          <Box key={title} sx={styles.resource}>
            <Icon size={20} strokeWidth={1.8} />

            <Box minWidth={0}>
              <Box sx={styles.itemTitle}>{title}</Box>

              <Box sx={styles.itemDescription}>{description}</Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function ScientificLimitations() {
  return (
    <Box
      component="section"
      sx={{
        ...styles.panel,
        ...styles.limitations,
      }}
    >
      <Box
        sx={{
          ...styles.iconBox,
          ...styles.limitationIcon,
        }}
      >
        <Info size={21} strokeWidth={1.8} />
      </Box>

      <Box minWidth={0}>
        <Typography
          component="h2"
          variant="inherit"
          sx={{
            ...styles.cardTitle,
            marginBottom: '10px',
          }}
        >
          Scientific limitations
        </Typography>

        <Typography component="p" variant="inherit" sx={styles.paragraph}>
          The experimental environment uses synthetic telemetry and hypothetical freshness budgets.
          Measurements are based on browser DOM observations rather than physical screen rendering.
          The results do not establish operational vehicle safety or universally optimal freshness
          thresholds.
        </Typography>
      </Box>
    </Box>
  );
}

export function AboutResearch({ onExplore }) {
  return (
    <Box sx={styles.root}>
      <ResearchHero onExplore={onExplore} />

      <ResearchMetrics />

      <Box sx={styles.contentGrid}>
        <ResearchScope />

        <ExperimentalMethodology />
      </Box>

      <NumericalVerification />

      <ResearchResources />

      <ScientificLimitations />
    </Box>
  );
}
