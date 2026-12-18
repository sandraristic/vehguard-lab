import { observer } from 'mobx-react-lite';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { Panel } from '@/components/common/Panel';

import {
  Activity,
  History,
  CheckCircle2,
  AlertCircle,
  Radio,
  Wifi,
  WifiOff,
  Clock,
} from 'lucide-react';

const RECENT_EVENTS_LIMIT = 5;

const styles = {
  root: {
    minWidth: 0,
    padding: 'clamp(16px, 2vw, 24px)',
  },

  heading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    marginBottom: '12px',
  },

  eyebrow: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    marginBottom: '5px',

    '& svg': {
      color: 'var(--accent)',
    },
  },

  title: {
    lineHeight: 1.35,
    color: 'var(--ink)',
    fontSize: '20px',
    fontWeight: 700,
    letterSpacing: '-0.025em',
    margin: '0',
  },

  connection: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 600,
    flexShrink: 0,
  },

  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'currentColor',
    flexShrink: 0,
  },

  description: {
    marginTop: '6px',
    color: 'var(--muted)',
    fontSize: '13px',
    lineHeight: '1.65',
    marginBottom: '20px',
  },

  timeline: {
    display: 'flex',
    flexDirection: 'column',
    paddingTop: '4px',
  },

  event: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: '30px minmax(0, 1fr)',
    gap: '12px',
    minWidth: 0,
  },

  rail: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },

  eventIcon: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: 'var(--surface-high)',
    flexShrink: 0,
  },

  line: {
    flex: 1,
    width: '1px',
    minHeight: '16px',
    backgroundColor: 'var(--edge)',
    marginTop: '5px',
    marginBottom: '5px',
  },

  content: {
    minWidth: 0,
    paddingTop: '5px',
    paddingBottom: '20px',
  },

  eventHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '8px',

    '@media (max-width: 600px)': {
      flexDirection: 'column',
      gap: '5px',
    },
  },

  eventTitle: {
    color: 'var(--ink)',
    fontSize: '13px',
    fontWeight: 600,
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
  },

  time: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    color: 'var(--muted)',
    fontSize: '10px',
    lineHeight: 1.8,
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },

  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginTop: '9px',
  },

  detail: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '7px',
    color: 'var(--muted)',
    fontSize: '11px',
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
  },

  detailDot: {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    flexShrink: 0,
    marginTop: '6px',
  },

  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    minHeight: '180px',
    padding: '20px',
    textAlign: 'center',
    color: 'var(--muted)',

    '& svg': {
      color: 'var(--accent)',
      opacity: 0.65,
    },
  },

  emptyTitle: {
    color: 'var(--ink)',
    fontSize: '13px',
    fontWeight: 600,
  },

  emptyDescription: {
    maxWidth: '260px',
    fontSize: '12px',
    lineHeight: 1.6,
  },
};

const getEventPresentation = (event) => {
  const message = String(event.message || '');
  const normalized = message.toLowerCase();

  if (normalized.startsWith('fault started:')) {
    return {
      title: 'Fault started',
      details: [message.slice(message.indexOf(':') + 1).trim()].filter(Boolean),
      icon: Radio,
      color: 'var(--amber)',
    };
  }

  if (normalized.includes('fault interval ended')) {
    return {
      title: message,
      details: [],
      icon: CheckCircle2,
      color: 'var(--green)',
    };
  }

  if (
    normalized.includes('connection only') &&
    normalized.includes('global timeout') &&
    normalized.includes('signal-specific')
  ) {
    const separator = message.indexOf(':');

    const signalName = separator >= 0 ? message.slice(0, separator) : 'Telemetry';

    const details = (separator >= 0 ? message.slice(separator + 1) : message)
      .split('·')
      .map((detail) => detail.trim())
      .filter(Boolean);

    const hasUnavailable = details.some((detail) => detail.toLowerCase().includes('unavailable'));

    return {
      title: `${signalName}: policy transition`,
      details,
      icon: hasUnavailable ? AlertCircle : CheckCircle2,
      color: hasUnavailable ? 'var(--amber)' : 'var(--green)',
    };
  }

  if (normalized.includes('disconnected')) {
    return {
      title: message,
      details: [],
      icon: WifiOff,
      color: 'var(--amber)',
    };
  }

  if (normalized.includes('connected')) {
    return {
      title: message,
      details: [],
      icon: Wifi,
      color: 'var(--green)',
    };
  }

  return {
    title: message,
    details: [],
    icon: event.kind === 'fault' ? AlertCircle : Activity,
    color: event.kind === 'fault' ? 'var(--amber)' : 'var(--accent)',
  };
};

const getDetailColor = (detail) => {
  const normalized = detail.toLowerCase();

  if (normalized.includes('unavailable')) {
    return 'var(--amber)';
  }

  if (normalized.includes('accepted')) {
    return 'var(--green)';
  }

  return 'var(--accent)';
};

const EventItem = ({ event, isLast }) => {
  const { title, details, icon: Icon, color } = getEventPresentation(event);

  return (
    <Box sx={styles.event}>
      <Box sx={styles.rail}>
        <Box
          sx={{
            ...styles.eventIcon,
            color,
          }}
        >
          <Icon size={16} />
        </Box>

        {!isLast && <Box sx={styles.line} />}
      </Box>

      <Box
        sx={{
          ...styles.content,
          paddingBottom: isLast ? 0 : '20px',
        }}
      >
        <Box sx={styles.eventHeader}>
          <Typography component="span" variant="inherit" sx={styles.eventTitle}>
            {title}
          </Typography>

          <Box sx={styles.time} title="Elapsed time since session start">
            <Clock size={11} />

            {Number.isFinite(event.elapsed) ? `${(event.elapsed / 1000).toFixed(1)} s` : 'N/A'}
          </Box>
        </Box>

        {details.length > 0 && (
          <Box sx={styles.details}>
            {details.map((detail, index) => (
              <Box key={`${detail}-${index}`} sx={styles.detail}>
                <Box
                  sx={{
                    ...styles.detailDot,
                    backgroundColor: getDetailColor(detail),
                  }}
                />

                <span>{detail}</span>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export const RecentEvents = observer(({ store }) => {
  if (!store) return null;

  const events = store.events.slice(-RECENT_EVENTS_LIMIT).reverse();

  const connectionColor = store.connected ? 'var(--green)' : 'var(--muted)';

  return (
    <Panel sx={styles.root}>
      <Box sx={styles.heading}>
        <Box>
          <Box className="eyebrow" sx={styles.eyebrow}>
            <History size={15} />
            SESSION ACTIVITY
          </Box>

          <Typography component="h2" variant="inherit" sx={styles.title}>
            Recent events
          </Typography>
        </Box>

        <Box
          sx={{
            ...styles.connection,
            color: connectionColor,
          }}
        >
          <Box sx={styles.dot} />

          {store.connected ? 'Live' : 'Offline'}
        </Box>
      </Box>

      <Typography component="p" variant="inherit" sx={styles.description}>
        Recent simulator connection, fault and monitoring transitions from this browser session.
        Timestamps show elapsed session time.
      </Typography>

      {events.length === 0 ? (
        <Box sx={styles.empty}>
          <History size={34} strokeWidth={1.5} />

          <Box sx={styles.emptyTitle}>No events recorded yet</Box>

          <Box sx={styles.emptyDescription}>
            Simulator events and monitoring transitions will appear here during the session.
          </Box>
        </Box>
      ) : (
        <Box sx={styles.timeline}>
          {events.map((event, index) => (
            <EventItem key={event.id} event={event} isLast={index === events.length - 1} />
          ))}
        </Box>
      )}
    </Panel>
  );
});

RecentEvents.displayName = 'RecentEvents';
