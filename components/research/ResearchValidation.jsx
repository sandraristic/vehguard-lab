import { useEffect, useRef, useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

import {
  ClipboardCheck,
  Upload,
  Download,
  Eye,
  EyeOff,
  ShieldCheck,
  Database,
  History,
  FileJson,
  Clock,
  Activity,
  Percent,
  Bell,
  Timer,
  RefreshCw,
  Info,
  LockKeyhole
} from 'lucide-react';

import { listExperiments, getExperimentEvidence, downloadFile } from '@/services/experimentHistory';

const MAX_FILE_SIZE = 256 * 1024 * 1024;

const COMPARISON_COLUMNS = [
  'Trial',
  'Policy',
  'Signal',
  'Scale',
  'Metric',
  'Application',
  'Python',
  'Difference',
  'Result',
];

const VALIDATION_STATUSES = {
  PASS: {
    severity: 'success',
    message: 'All checked per-signal values and policy decisions agree.',
  },
  FAIL: {
    severity: 'error',
    message: 'Discrepancies found in the submitted evidence.',
  },
  INCONCLUSIVE: {
    severity: 'warning',
    message: 'Evidence is partial or unsupported; no complete-run PASS can be issued.',
  },
};

const formatValue = (value) => {
  if (value == null) {
    return 'N/A';
  }

  if (typeof value === 'number') {
    return Number(value.toFixed(8)).toString();
  }

  return String(value);
};

const getValidationApiUrl = () => {
  const base =
    process.env.NODE_ENV === 'development'
      ? `${window.location.protocol}//${window.location.hostname}:8787`
      : '';

  return `${base}/api/research-validation`;
};

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 },
  panel: { backgroundColor: 'var(--surface)', border: '1px solid var(--edge)', borderRadius: '16px', padding: 'clamp(16px, 2.5vw, 26px)', minWidth: 0 },
  hero: {
    display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) minmax(0, 1fr)', alignItems: 'center', gap: '24px',
    padding: 'clamp(22px, 3vw, 36px)', border: '1px solid var(--accent-edge)', borderRadius: '16px',
    background: 'radial-gradient(ellipse at 90% 15%, var(--accent-bg), transparent 65%), var(--surface)',
    '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  eyebrow: { display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent)', fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', mb: '12px' },
  heroTitle: { color: 'var(--ink)', fontSize: 'clamp(24px, 3vw, 34px)', fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.2, m: 0 },
  accent: { color: 'var(--accent)' },
  text: { color: 'var(--muted)', fontSize: '13px', lineHeight: 1.75, m: 0 },
  readonly: { display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent)', fontSize: '12px', mt: '16px' },
  illustration: {
    display: 'flex', justifyContent: 'center', minWidth: 0,
    '& svg': { width: '100%', maxWidth: '350px', height: 'auto' },
    '@media (max-width: 900px)': { display: 'none' },
    '@keyframes validationFlow': { from: { strokeDashoffset: 28 }, to: { strokeDashoffset: 0 } },
    '& .validation-flow': { animation: 'validationFlow 1.5s linear infinite' },
    '@media (prefers-reduced-motion: reduce)': { '& .validation-flow': { animation: 'none' } },
  },
  heading: { display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 },
  icon: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '38px', height: '38px', flexShrink: 0, borderRadius: '10px', color: 'var(--accent)', backgroundColor: 'var(--accent-bg)', border: '1px solid var(--accent-edge)' },
  title: { color: 'var(--ink)', fontSize: '18px', fontWeight: 700, letterSpacing: '-0.02em', m: 0 },
  sourceGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px', '@media (max-width: 750px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  sourceCard: { display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0, padding: '18px', border: '1px solid var(--edge)', borderRadius: '12px', backgroundColor: 'var(--surface-low)' },
  selectedSource: { borderColor: 'var(--accent)' },
  cardTitle: { color: 'var(--ink)', fontWeight: 650, fontSize: '14px', m: 0 },
  button: { textTransform: 'none', fontSize: '12px', borderRadius: '8px', boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', borderTop: '1px solid var(--edge)', pt: '16px' },
  metrics: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '12px', '@media (max-width: 950px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }, '@media (max-width: 380px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  metric: { border: '1px solid var(--edge)', borderRadius: '12px', backgroundColor: 'var(--surface-low)', padding: '16px', minWidth: 0 },
  metricValue: { color: 'var(--ink)', fontSize: 'clamp(22px, 3vw, 32px)', fontWeight: 700, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' },
  metricLabel: { color: 'var(--muted)', fontSize: '12px', mt: '5px' },
  scopeGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px', '@media (max-width: 850px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }, '@media (max-width: 480px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  scopeItem: { display: 'flex', alignItems: 'center', gap: '10px', border: '1px solid var(--edge)', borderRadius: '10px', padding: '12px', backgroundColor: 'var(--surface-low)', color: 'var(--ink)', fontSize: '12px', '& svg': { color: 'var(--accent)', flexShrink: 0 } },
  note: { display: 'flex', alignItems: 'flex-start', gap: '10px', borderTop: '1px solid var(--edge)', pt: '16px', color: 'var(--muted)', fontSize: '12px', lineHeight: 1.75, '& svg': { color: 'var(--amber)', flexShrink: 0, mt: '2px' } },
  table: { overflowX: 'auto', border: '1px solid var(--edge)', borderRadius: '10px', '& table': { width: '100%', borderCollapse: 'collapse', minWidth: '850px' }, '& th, & td': { padding: '12px', fontSize: '12px', textAlign: 'left', borderBottom: '1px solid var(--edge)', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }, '& th': { backgroundColor: 'var(--surface-low)', color: 'var(--muted)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }, '& tbody tr:last-child td': { borderBottom: 0 } },
};

function SectionHeading({ icon: Icon, title }) {
  return <Box sx={styles.heading}><Box sx={styles.icon}><Icon size={20} strokeWidth={1.8} /></Box><Typography component="h2" variant="inherit" sx={styles.title}>{title}</Typography></Box>;
}

function ValidationHero() {
  return (
    <Box component="section" sx={styles.hero}>
      <Box>
        <Box sx={styles.eyebrow}><ShieldCheck size={16} /> INDEPENDENT NUMERICAL VERIFICATION</Box>
        <Typography component="h2" variant="inherit" sx={styles.heroTitle}>Experimental evidence, <Box component="span" sx={styles.accent}>independent verification.</Box></Typography>
        <Typography component="p" variant="inherit" sx={{ ...styles.text, mt: '14px' }}>Compare the recorded JavaScript results with an independent Python calculation based on observed DOM intervals.</Typography>
        <Box sx={styles.readonly}><LockKeyhole size={15} /> No experiment is modified or rerun.</Box>
      </Box>
      <Box sx={styles.illustration} aria-hidden="true">
        <svg viewBox="0 0 350 220" fill="none" xmlns="http://www.w3.org/2000/svg">
          {Array.from({ length: 9 }, (_, i) => <path key={`v-${i}`} d={`M ${15 + i * 40} 12 V 208`} stroke="var(--accent)" opacity=".07" />)}
          {Array.from({ length: 6 }, (_, i) => <path key={`h-${i}`} d={`M 15 ${12 + i * 39} H 335`} stroke="var(--accent)" opacity=".07" />)}
          {[{ y: 25, label: 'JAVASCRIPT', caption: 'Recorded results' }, { y: 130, label: 'PYTHON', caption: 'Recalculation' }].map(({ y, label, caption }) => <g key={label}><rect x="15" y={y} width="128" height="64" rx="11" fill="var(--surface-low)" stroke="var(--accent-edge)" /><text x="79" y={y + 26} textAnchor="middle" fill="var(--accent)" fontSize="13" fontWeight="700">{label}</text><text x="79" y={y + 44} textAnchor="middle" fill="var(--muted)" fontSize="11">{caption}</text></g>)}
          {['M143 57 H172 Q184 57 184 69 V94 H222', 'M143 162 H172 Q184 162 184 150 V126 H222'].map(d => <g key={d}><path d={d} stroke="var(--accent-edge)" strokeWidth="2" /><path d={d} className="validation-flow" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 8" /></g>)}
          <circle cx="273" cy="110" r="52" stroke="var(--accent)" strokeDasharray="3 6" opacity=".35" /><circle cx="273" cy="110" r="43" fill="var(--surface-low)" stroke="var(--accent)" />
          <path d="M256 93 H290 M256 104 H281 M256 115 H290 M256 126 H281" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
          <text x="273" y="183" textAnchor="middle" fill="var(--muted)" fontSize="10">METRIC COMPARISON</text>
        </svg>
      </Box>
    </Box>
  );
}

const SCOPE_ITEMS = [
  { icon: Clock, label: 'Exposure' }, { icon: Activity, label: 'Fresh and stale duration' },
  { icon: Percent, label: 'Blocked-fresh percentage' }, { icon: Bell, label: 'First warning and stale events' },
  { icon: Timer, label: 'Detection lag' }, { icon: RefreshCw, label: 'Recovery' },
];

function ValidationScope() {
  return (
    <Stack component="section" sx={styles.panel} spacing={2}>
      <SectionHeading icon={ClipboardCheck} title="Validation scope" />
      <Typography component="p" variant="inherit" sx={styles.text}>Metrics are checked for each policy, signal and reference scale.</Typography>
      <Box sx={styles.scopeGrid}>{SCOPE_ITEMS.map(({ icon: Icon, label }) => <Box key={label} sx={styles.scopeItem}><Icon size={17} />{label}</Box>)}</Box>
      <Box sx={styles.note}><Info size={18} /><Box><Typography component="h3" variant="inherit" sx={styles.cardTitle}>Scientific interpretation</Typography>A PASS is numerical agreement, not proof of real-world vehicle safety, trace authenticity or scientific validity. Legacy summary metrics are not checked here.</Box></Box>
    </Stack>
  );
}

export const ResearchValidation = () => {
  const [runs, setRuns] = useState([]);
  const [archiveError, setArchiveError] = useState('');
  const [selected, setSelected] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [validationEnabled, setValidationEnabled] = useState(null);
  const [validationMode, setValidationMode] = useState('local');
  const [accessCode, setAccessCode] = useState('');
  const [showAccessCode, setShowAccessCode] = useState(false);
  const [maxBytes, setMaxBytes] = useState(MAX_FILE_SIZE);

  const request = useRef(null);

  useEffect(() => {
    let active = true;

    const loadExperiments = async () => {
      try {
        const experiments = await listExperiments();

        if (active) {
          setRuns(experiments);
        }
      } catch (error) {
        if (active) {
          setArchiveError(String(error));
        }
      }
    };

    void loadExperiments();

    const statusController = new AbortController();
    const loadValidationStatus = async () => {
      try {
        const response = await fetch(`${getValidationApiUrl()}/status`, {
          signal: statusController.signal,
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Validation status unavailable.');
        const result = await response.json();
        if (active) {
          setValidationEnabled(result.enabled === true);
          setValidationMode(result.mode === 'cloud' ? 'cloud' : 'local');
          setMaxBytes(result.mode === 'cloud' ? 512 * 1024 * 1024 : MAX_FILE_SIZE);
        }
      } catch (error) {
        if (active && error.name !== 'AbortError') setValidationEnabled(false);
      }
    };
    void loadValidationStatus();

    return () => {
      active = false;
      statusController.abort();
      request.current?.abort();
    };
  }, []);

  const resetValidation = () => {
    setReport(null);
    setError('');
  };

  const handleExperimentChange = (event) => {
    setSelected(event.target.value);
    setFile(null);
    resetValidation();
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      setFile(selectedFile);
      setSelected('');
      resetValidation();
    }

    event.target.value = '';
  };

  const handleValidate = async () => {
    if (validationEnabled !== true || busy || (!file && !selected) || (validationMode === 'cloud' && !accessCode)) {
      return;
    }

    resetValidation();
    setBusy(true);

    const controller = new AbortController();
    request.current = controller;

    try {
      const body =
        file ||
        new Blob([JSON.stringify(await getExperimentEvidence(selected))], {
          type: 'application/json',
        });

      if (body.size > maxBytes) {
        throw new Error(`Evidence exceeds ${maxBytes / 1024 / 1024} MiB. Use the Python CLI.`);
      }

      if (validationMode === 'cloud') {
        const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${accessCode}` };
        let pathname;
        try {
          const prepared = await fetch(`${getValidationApiUrl()}/cloud-upload`, {
            method: 'POST', headers, body: JSON.stringify({ size: body.size }), signal: controller.signal,
          });
          const upload = await prepared.json();
          if (!prepared.ok) throw new Error(upload.error || 'Upload authorization failed.');
          pathname = upload.pathname;
          const uploaded = await fetch(upload.uploadUrl, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' }, body, signal: controller.signal,
          });
          if (!uploaded.ok) throw new Error(`Private upload failed (HTTP ${uploaded.status}).`);
          const response = await fetch('/api/cloud-validation', {
            method: 'POST', headers, body: JSON.stringify({ pathname }), signal: controller.signal,
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
          setReport(result);
        } finally {
          if (pathname) {
            try {
              await fetch(`${getValidationApiUrl()}/cloud-upload`, {
                method: 'POST', headers, body: JSON.stringify({ action: 'cleanup', pathname }),
                signal: AbortSignal.timeout(10000),
              });
            } catch {
              // The signed upload has a one-day storage TTL as fallback.
            }
          }
        }
        return;
      }

      const response = await fetch(getValidationApiUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body,
        signal: controller.signal,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}`);
      }

      setReport(result);
    } catch (error) {
      if (error.name !== 'AbortError') {
        setError(String(error));
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  };

  const handleExportReport = () => {
    downloadFile(
      'vehguard-validation-report.json',
      JSON.stringify(report, null, 2),
      'application/json',
    );
  };

  const validationStatus = report
    ? VALIDATION_STATUSES[report.status] || VALIDATION_STATUSES.INCONCLUSIVE
    : null;

  const reportMetrics = report
    ? [
        { label: 'Trials', value: report.trialCount },
        { label: 'Signal rows', value: report.rowsChecked },
        { label: 'Comparisons', value: report.comparisons },
        { label: 'Discrepancies', value: report.mismatchCount },
      ]
    : [];

  const isValidationDisabled = validationEnabled !== true || busy || (!file && !selected) || (validationMode === 'cloud' && !accessCode);

  return (
    <Box sx={styles.root}>
      <ValidationHero />
      <Stack component="section" sx={styles.panel} spacing={2}>
        <SectionHeading icon={Database} title="Evidence source" />
        <Typography component="p" variant="inherit" sx={styles.text}>Select an existing experiment or import raw experimental evidence.</Typography>
        {validationEnabled === false && (
          <Alert severity="info">
            Server-side validation is disabled or unavailable. Export your raw JSON evidence and
            validate it using the local application or the Python CLI.
          </Alert>
        )}
        {validationEnabled === null && (
          <Typography variant="body2">Checking validation service availability…</Typography>
        )}

        {validationMode === 'cloud' && validationEnabled === true && (
          <Alert severity="info">
            Online validation requires an access code. Evidence is temporarily uploaded to private
            storage. The application requests deletion after validation; automatic expiry is a
            fallback.
          </Alert>
        )}

        {archiveError && (
          <Alert severity="warning">
            Archive unavailable. You can still import raw evidence JSON.
          </Alert>
        )}

          {validationMode === 'cloud' && validationEnabled === true && (
            <TextField
              label="Validation access code"
              type={showAccessCode ? 'text' : 'password'}
              size="small"
              fullWidth
              value={accessCode}
              disabled={busy}
              autoComplete="off"
              onChange={(event) => setAccessCode(event.target.value)}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        edge="end"
                        disabled={busy}
                        aria-label={showAccessCode ? 'Hide access code' : 'Show access code'}
                        onClick={() => setShowAccessCode((previous) => !previous)}
                        onMouseDown={(event) => event.preventDefault()}
                      >
                        {showAccessCode ? <EyeOff size={18} /> : <Eye size={18} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}

        <Box sx={styles.sourceGrid}>
          <Box sx={{ ...styles.sourceCard, ...(selected ? styles.selectedSource : {}) }}>
            <Box sx={styles.heading}><Box sx={styles.icon}><History size={20} /></Box><Typography component="h3" variant="inherit" sx={styles.cardTitle}>Saved experiment</Typography></Box>
            <Typography component="p" variant="inherit" sx={styles.text}>Use evidence from your local experiment archive.</Typography>
          <TextField
            select
            fullWidth
            size="small"
            label="Saved experiment"
            value={selected}
            disabled={busy || !runs.length}
            onChange={handleExperimentChange}
          >
            <MenuItem value="">Select an experiment</MenuItem>

            {runs.map((run) => (
              <MenuItem key={run.id} value={run.id}>
                {run.id} · {run.trialCount} trials · {run.complete ? 'Complete' : 'Partial'}
              </MenuItem>
            ))}
          </TextField>
          </Box>
          <Box sx={{ ...styles.sourceCard, ...(file ? styles.selectedSource : {}) }}>
            <Box sx={styles.heading}><Box sx={styles.icon}><FileJson size={20} /></Box><Typography component="h3" variant="inherit" sx={styles.cardTitle}>Import JSON evidence</Typography></Box>
            <Typography component="p" variant="inherit" sx={styles.text}>Raw evidence JSON export from Research laboratory (up to {maxBytes / 1024 / 1024} MiB).</Typography>
            <Box>
              <Button component="label" variant="outlined" startIcon={<Upload size={18} />} disabled={busy} sx={styles.button}>
                Choose JSON
                <input hidden type="file" accept=".json,application/json" disabled={busy} onChange={handleFileChange} />
              </Button>
            </Box>
            {file && <Typography variant="body2" sx={{ overflowWrap: 'anywhere', color: 'var(--accent)' }}>{file.name}</Typography>}
          </Box>
        </Box>
        <Box sx={styles.footer}>
          <Typography variant="body2" sx={styles.text}>{file || selected ? 'Evidence source selected.' : 'Select an evidence source to begin.'}</Typography>
          <Button variant="contained" disabled={isValidationDisabled} onClick={handleValidate} sx={styles.button} startIcon={busy ? <CircularProgress color="inherit" size={16} /> : <ClipboardCheck size={18} />}>
            {busy ? 'Validating…' : 'Run Python validation'}
          </Button>
        </Box>
        {busy && <Typography role="status" variant="body2">{validationMode === 'cloud' ? 'Validating evidence using the online service. Keep this page open.' : 'Recalculating metrics on the local server. Keep this page open.'}</Typography>}
        {error && <Alert severity="error">{error}</Alert>}
      </Stack>
      {report && (
        <Stack component="section" sx={styles.panel} spacing={2}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            spacing={2}
            useFlexGap
          >
            <SectionHeading icon={ShieldCheck} title="Validation results" />

            <Chip label={report.status} color={validationStatus.severity} />
          </Stack>

          <Alert severity={validationStatus.severity}>
            {report.error || validationStatus.message}
          </Alert>

          {report.trialCount != null && (
            <Box
              sx={styles.metrics}
            >
              {reportMetrics.map(({ label, value }) => (
                <Box
                  key={label}
                  sx={styles.metric}
                >
                  <Box sx={styles.metricValue}>{formatValue(value)}</Box>
                  <Box sx={styles.metricLabel}>{label}</Box>
                </Box>
              ))}
            </Box>
          )}

          <Typography variant="body2">{report.scope}</Typography>

          {report.issues?.length > 0 && (
            <Box component="details" open>
              <summary>Discrepancies (first {report.issues.length})</summary>

              <ul>
                {report.issues.map((issue, index) => (
                  <li key={index}>{issue}</li>
                ))}
              </ul>
            </Box>
          )}

          {report.examples?.length > 0 && (
            <>
              <Typography component="h3" variant="inherit">
                Metric comparison — sample and discrepancies
              </Typography>

              <Typography variant="body2">
                All rows are checked; this table shows a limited selection. Absolute tolerance:{' '}
                {report.tolerance}.
              </Typography>

              <Box sx={styles.table}>
                <table>
                  <thead>
                    <tr>
                      {COMPARISON_COLUMNS.map((column) => (
                        <th key={column}>{column}</th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {report.examples.map((row, index) => (
                      <tr key={index}>
                        {[
                          row.trial,
                          row.policy,
                          row.signal,
                          row.scale,
                          row.metric,
                          row.application,
                          row.python,
                          row.difference,
                          row.match ? 'PASS' : 'FAIL',
                        ].map((value, columnIndex) => (
                          <Box component="td" key={columnIndex} sx={columnIndex === 8 ? { '&&': { color: row.match ? 'var(--green)' : 'var(--amber)', fontWeight: 700 } } : undefined}>{formatValue(value)}</Box>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </>
          )}

          {report.sha256 && (
            <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>
              Evidence SHA-256: {report.sha256}
            </Typography>
          )}

          <Box className="actions">
            <Button
              variant="outlined"
              startIcon={<Download size={18} />}
              onClick={handleExportReport}
            >
              Export validation report
            </Button>
          </Box>
        </Stack>
      )}

      <ValidationScope />
    </Box>
  );
};
