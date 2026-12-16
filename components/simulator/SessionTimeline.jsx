import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

import {
  Activity,
  Download,
  History,
  Wifi,
  Timer,
  ShieldCheck,
  CircleCheck,
  CircleAlert,
  Info,
  Radio,
} from 'lucide-react';

import { ActionButton } from '@/components/common/ActionButton';

import { names, policies, signals, valid } from '@/lib/telemetry/model';

const GLOBAL_TIMEOUT_MS = 1500;

const POLICY_DETAILS = [
  {
    icon: Wifi,
    description: 'Connection-based acceptance',
  },
  {
    icon: Timer,
    description: 'Fixed threshold: 1,500 ms',
  },
  {
    icon: ShieldCheck,
    description: 'Signal-dependent threshold',
  },
];

const styles = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '16px',
    minWidth: 0,

    '@media (max-width: 600px)': {
      gap: '12px',
      marginBottom: '12px',
    },
  },

  panel: {
    backgroundColor: 'var(--surface)',
    border: '1px solid var(--edge)',
    borderRadius: '16px',
    padding: 'clamp(16px, 2.5vw, 24px)',
    minWidth: 0,
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '14px',
    marginBottom: '20px',
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    minWidth: 0,
  },

  headingIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
    borderRadius: '11px',
    backgroundColor: 'var(--accent-bg)',
    border: '1px solid var(--accent-edge)',
    color: 'var(--accent)',
    flexShrink: 0,
  },

  eyebrow: {
    color: 'var(--accent)',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.08em',
    marginBottom: '5px',
  },

  title: {
    color: 'var(--ink)',
    fontSize: 'clamp(17px, 2vw, 21px)',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    lineHeight: 1.4,
    margin: 0,
  },

  subtitle: {
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.5,
    marginTop: '4px',
  },

  liveStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '11px',
    fontWeight: 600,
  },

  liveDot: {
    width: '7px',
    height: '7px',
    backgroundColor: 'currentColor',
    borderRadius: '50%',
    flexShrink: 0,
  },

  pulsingDot: {
    animation: 'sessionObservationPulse 2s ease-in-out infinite',

    '@keyframes sessionObservationPulse': {
      '0%, 100%': {
        boxShadow: '0 0 0 0 transparent',
      },
      '50%': {
        boxShadow: '0 0 0 5px color-mix(in srgb, var(--green) 12%, transparent)',
      },
    },

    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },

  impactGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '14px',

    '@media (max-width: 750px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: '10px',
    },
  },

  impactCard: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--surface-low)',
    border: '1px solid var(--edge)',
    borderRadius: '13px',
    padding: '18px',
    minWidth: 0,
    overflow: 'hidden',
    transition: 'border-color 200ms ease',

    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '2px',
      backgroundColor: 'var(--decision-color)',
      opacity: 0.65,
    },

    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
  },

  acceptedCard: {
    '--decision-color': 'var(--green)',
  },

  unavailableCard: {
    '--decision-color': 'var(--amber)',

    borderColor: 'color-mix(in srgb, var(--amber) 40%, var(--edge))',

    background: `
      linear-gradient(
        145deg,
        color-mix(in srgb, var(--amber) 5%, transparent),
        transparent 85%
      ),
      var(--surface-low)
    `,
  },

  policyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 600,
  },

  policyIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '9px',
    backgroundColor: 'var(--accent-bg)',
    color: 'var(--accent)',
    flexShrink: 0,
  },

  reading: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '24px 0 18px',
    minHeight: '105px',
  },

  readingValue: {
    color: 'var(--decision-color)',
    fontSize: 'clamp(30px, 3.5vw, 44px)',
    fontWeight: 700,
    lineHeight: 1.1,
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '-0.035em',
    textAlign: 'center',
    overflowWrap: 'anywhere',
  },

  readingUnit: {
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.5,
    minHeight: '16px',
  },

  decision: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '7px',
    color: 'var(--decision-color)',
    fontSize: '11px',
    fontWeight: 600,
    marginBottom: '16px',
  },

  policyDescription: {
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.5,
    textAlign: 'center',
    paddingTop: '12px',
    borderTop: '1px solid var(--edge)',
    marginTop: 'auto',
  },

  note: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '9px',
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.7,
    marginTop: '16px',

    '& > svg': {
      color: 'var(--accent)',
      flexShrink: 0,
      marginTop: '2px',
    },
  },

  timelineActions: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },

  eventCount: {
    color: 'var(--muted)',
    fontSize: '11px',
    fontVariantNumeric: 'tabular-nums',
  },

  exportButton: {
    '& .MuiButton-root': {
      borderRadius: '8px',
      textTransform: 'none',
      fontSize: '11px',
    },
  },

  tableContainer: {
    border: '1px solid var(--edge)',
    borderRadius: '12px',
    maxHeight: '360px',
    overflow: 'auto',

    scrollbarWidth: 'thin',
    scrollbarColor: 'var(--edge) transparent',

    '&::-webkit-scrollbar': {
      width: '6px',
      height: '6px',
    },

    '&::-webkit-scrollbar-thumb': {
      backgroundColor: 'var(--edge)',
      borderRadius: '10px',
    },
  },

  table: {
    minWidth: '760px',

    '& .MuiTableCell-root': {
      fontFamily: 'inherit',
      fontSize: '12px',
      color: 'var(--ink)',
      borderBottom: '1px solid var(--edge)',
      padding: '14px 16px',
    },

    '& .MuiTableCell-head': {
      backgroundColor: 'var(--surface-low)',
      color: 'var(--muted)',
      fontWeight: 700,
      fontSize: '10px',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      whiteSpace: 'nowrap',
    },

    '& .MuiTableRow-root:last-of-type .MuiTableCell-body': {
      borderBottom: 'none',
    },

    '@media (hover: hover)': {
      '& .MuiTableRow-root:hover .MuiTableCell-body': {
        backgroundColor: 'var(--surface-low)',
      },
    },
  },

  time: {
    color: 'var(--muted)',
    fontSize: '11px',
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
  },

  signalName: {
    color: 'var(--ink)',
    fontSize: '12px',
    fontWeight: 600,
  },

  tableDecision: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    whiteSpace: 'nowrap',
    fontSize: '11px',
    fontWeight: 600,

    '& > svg': {
      flexShrink: 0,
    },
  },

  generalEvent: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minWidth: 0,
    color: 'var(--ink)',
    fontSize: '12px',
    lineHeight: 1.6,
    overflowWrap: 'anywhere',

  },

  eventDot: {
    display: 'inline-block',
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    flexShrink: 0,
    marginTop: '5px',
    backgroundColor: 'var(--green)',
    boxShadow: '0 0 12px #65e7a266',
  },
  faultDot: {
    backgroundColor: 'var(--amber)',
    boxShadow: '0 0 12px #fbbf2455',
  },

  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    textAlign: 'center',
    minHeight: '180px',
    padding: '24px',
    border: '1px dashed var(--edge)',
    borderRadius: '12px',

    '& > svg': {
      color: 'var(--accent)',
    },
  },

  emptyTitle: {
    color: 'var(--ink)',
    fontSize: '15px',
    fontWeight: 600,
    margin: 0,
  },

  emptyDescription: {
    color: 'var(--muted)',
    fontSize: '12px',
    lineHeight: 1.7,
    margin: 0,
  },
};

// Presentation-only parser.
// Unrecognized events retain their original message.
const parsePolicyEvent = (message) => {
  if (typeof message !== 'string') {
    return null;
  }

  const separatorIndex = message.indexOf(':');

  if (separatorIndex === -1) {
    return null;
  }

  const signalName = message.slice(0, separatorIndex).trim();

  const decisions = message
    .slice(separatorIndex + 1)
    .split('·')
    .map((part) => part.trim());

  if (decisions.length !== policies.length) {
    return null;
  }

  const statuses = policies.map((policy) => {
    const label = names[policy];

    const decision = decisions.find(
      (item) => item === `${label} accepted` || item === `${label} unavailable`,
    );

    if (!decision) {
      return null;
    }

    return {
      policy,
      accepted: decision === `${label} accepted`,
    };
  });

  if (statuses.some((status) => status === null)) {
    return null;
  }

  return {
    signalName,
    statuses,
  };
};

function PolicyDecision({ accepted }) {
  const Icon = accepted ? CircleCheck : CircleAlert;

  return (
    <Box
      sx={{
        ...styles.tableDecision,
        color: accepted ? 'var(--green)' : 'var(--amber)',
      }}
    >
      <Icon size={14} strokeWidth={1.8} />

      {accepted ? 'Accepted' : 'Unavailable'}
    </Box>
  );
}

function ImpactCard({ policy, signal, sample, accepted, details }) {
  const Icon = details?.icon || ShieldCheck;

  const hasValue = accepted && sample;

  return (
    <Box
      sx={{
        ...styles.impactCard,
        ...(accepted ? styles.acceptedCard : styles.unavailableCard),
      }}
    >
      <Box sx={styles.policyHeader}>
        <Box sx={styles.policyIcon}>
          <Icon size={17} strokeWidth={1.8} />
        </Box>

        {names[policy]}
      </Box>

      <Box sx={styles.reading}>
        <Box sx={styles.readingValue}>{hasValue ? sample.value.toFixed(1) : 'N/A'}</Box>

        <Box sx={styles.readingUnit}>{hasValue ? signal.unit : ' '}</Box>
      </Box>

      <Box sx={styles.decision}>
        {accepted ? <CircleCheck size={15} /> : <CircleAlert size={15} />}

        {accepted ? 'Measurement accepted' : 'Measurement unavailable'}
      </Box>

      <Box sx={styles.policyDescription}>{details?.description || names[policy]}</Box>
    </Box>
  );
}

function LiveImpactAnalysis({ store, signal, sample }) {
  return (
    <Box component="section" sx={styles.panel}>
      <Box sx={styles.header}>
        <Box sx={styles.heading}>
          <Box sx={styles.headingIcon}>
            <Activity size={21} strokeWidth={1.8} />
          </Box>

          <Box minWidth={0}>
            <Box sx={styles.eyebrow}>LIVE IMPACT ANALYSIS</Box>

            <Typography component="h2" variant="inherit" sx={styles.title}>
              {signal.label} · display decisions
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            ...styles.liveStatus,
            color: store.connected ? 'var(--green)' : 'var(--muted)',
          }}
        >
          <Box
            sx={{
              ...styles.liveDot,
              ...(store.connected ? styles.pulsingDot : {}),
            }}
          />

          {store.connected ? 'Live observation' : 'Disconnected'}
        </Box>
      </Box>

      <Box sx={styles.impactGrid}>
        {policies.map((policy, index) => {
          const accepted = valid(policy, sample, store.now, store.connected, GLOBAL_TIMEOUT_MS);

          return (
            <ImpactCard
              key={policy}
              policy={policy}
              signal={signal}
              sample={sample}
              accepted={accepted}
              details={POLICY_DETAILS[index]}
            />
          );
        })}
      </Box>

      <Box sx={styles.note}>
        <Info size={16} />

        <Box>
          Same received measurement, three display decisions. The global timeout here is fixed at{' '}
          {GLOBAL_TIMEOUT_MS.toLocaleString('en-US')} ms.
        </Box>
      </Box>
    </Box>
  );
}

function SessionEvents({ events, onExport }) {
  return (
    <Box component="section" sx={styles.panel}>
      <Box sx={styles.header}>
        <Box sx={styles.heading}>
          <Box sx={styles.headingIcon}>
            <History size={21} strokeWidth={1.8} />
          </Box>

          <Box>
            <Box sx={styles.eyebrow}>SESSION ACTIVITY</Box>

            <Typography component="h2" variant="inherit" sx={styles.title}>
              Session timeline
            </Typography>

            <Box sx={styles.subtitle}>Live policy decisions and session events</Box>
          </Box>
        </Box>

        <Box sx={styles.timelineActions}>
          <Box sx={styles.eventCount}>
            {events.length} {events.length === 1 ? 'event' : 'events'}
          </Box>

          <Box sx={styles.exportButton}>
            <ActionButton
              variant="outlined"
              disabled={!events.length}
              action={onExport}
              startIcon={<Download size={15} />}
            >
              Export log
            </ActionButton>
          </Box>
        </Box>
      </Box>

      {!events.length ? (
        <Box sx={styles.empty}>
          <Radio size={32} strokeWidth={1.5} />

          <Typography component="h3" variant="inherit" sx={styles.emptyTitle}>
            No session events yet
          </Typography>

          <Typography component="p" variant="inherit" sx={styles.emptyDescription}>
            Connect the simulator to begin recording events.
          </Typography>
        </Box>
      ) : (
        <TableContainer sx={styles.tableContainer}>
          <Table
            stickyHeader
            size="small"
            sx={styles.table}
            aria-label="Session policy decision history"
          >
            <TableHead>
              <TableRow>
                <TableCell>Time</TableCell>

                <TableCell>Signal / event</TableCell>

                {policies.map((policy) => (
                  <TableCell key={policy}>{names[policy]}</TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {events.map((event) => {
                const parsed = parsePolicyEvent(event.message);

                return (
                  <TableRow key={event.id}>
                    <TableCell>
                      <Box component="time" sx={styles.time}>
                        {(event.elapsed / 1000).toFixed(2)} s
                      </Box>
                    </TableCell>

                    {parsed ? (
                      <>
                        <TableCell>
                          <Box sx={styles.signalName}>{parsed.signalName}</Box>
                        </TableCell>

                        {parsed.statuses.map(({ policy, accepted }) => (
                          <TableCell key={policy}>
                            <PolicyDecision accepted={accepted} />
                          </TableCell>
                        ))}
                      </>
                    ) : (
                      <TableCell colSpan={policies.length + 1}>
                        <Box sx={styles.generalEvent}>
                          <Box
                            component="span"
                            sx={{
                              ...styles.eventDot,
                              ...(event.kind === 'fault' ? styles.faultDot : {}),
                            }}
                            aria-hidden="true"
                          />

                          {event.message}
                        </Box>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Box sx={styles.note}>
        <Info size={16} />

        <Box>
          Session events use browser elapsed time and are intended for interactive inspection, not
          final experimental statistics.
        </Box>
      </Box>
    </Box>
  );
}

export const SessionTimeline = observer(({ store }) => {
  const target = store.faultTarget;
  const signal = signals[target];
  const sample = store.snapshot[target];

  const events = store.events.slice().reverse();

  const exportSession = () => {
    const blob = new Blob([JSON.stringify(store.events, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'vehguard-session.json';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={styles.root}>
      <LiveImpactAnalysis store={store} signal={signal} sample={sample} />

      <SessionEvents events={events} onExport={exportSession} />
    </Box>
  );
});

SessionTimeline.displayName = 'SessionTimeline';
