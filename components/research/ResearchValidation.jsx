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

import { ClipboardCheck, Upload, Download, Eye, EyeOff } from 'lucide-react';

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
    <Box className="research-workbench">
      <Box component="section" className="panel research-hero">
        <Box className="eyebrow">
          <ClipboardCheck size={16} />
          INDEPENDENT VERIFICATION
        </Box>

        <Typography component="h2" variant="inherit">
          Validate experimental evidence
        </Typography>

        <Typography component="p" variant="inherit">
          Compare the recorded JavaScript results with an independent Python calculation based on
          observed DOM intervals. No experiment is modified or rerun.
        </Typography>
      </Box>

      <Stack component="section" className="panel" spacing={2}>
        <Typography component="h2" variant="inherit">
          Evidence source
        </Typography>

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

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: 'repeat(2, minmax(0, 1fr))',
            },
            gap: 2,
            alignItems: 'center',
          }}

        >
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

        <Typography variant="body2">
          Or import a raw evidence JSON export from Research laboratory (up to{' '}
          {maxBytes / 1024 / 1024} MiB).
        </Typography>

        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
          <Button
            component="label"
            variant="outlined"
            startIcon={<Upload size={18} />}
            disabled={busy}
          >
            Choose JSON
            <input
              hidden
              type="file"
              accept=".json,application/json"
              disabled={busy}
              onChange={handleFileChange}
            />
          </Button>

          {file && (
            <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
              {file.name}
            </Typography>
          )}
        </Stack>

        <Box className="actions">
          <Button
            variant="contained"
            disabled={isValidationDisabled}
            onClick={handleValidate}
            startIcon={
              busy ? <CircularProgress color="inherit" size={16} /> : <ClipboardCheck size={18} />
            }
          >
            {busy ? 'Validating…' : 'Run Python validation'}
          </Button>
        </Box>

        {busy && (
          <Typography role="status" variant="body2">
            Recalculating metrics on the local server. Keep this page open.
          </Typography>
        )}

        {error && <Alert severity="error">{error}</Alert>}
      </Stack>

      {report && (
        <Stack component="section" className="panel" spacing={2}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            spacing={2}
            useFlexGap
          >
            <Typography component="h2" variant="inherit">
              Validation results
            </Typography>

            <Chip label={report.status} color={validationStatus.severity} />
          </Stack>

          <Alert severity={validationStatus.severity}>
            {report.error || validationStatus.message}
          </Alert>

          {report.trialCount != null && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: 2,
              }}
            >
              {reportMetrics.map(({ label, value }) => (
                <Box
                  key={label}
                  sx={{
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 2,
                  }}
                >
                  <Typography variant="body2">{label}</Typography>

                  <Typography variant="h5" fontWeight={700}>
                    {value}
                  </Typography>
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

              <Box className="scroll">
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
                          <td key={columnIndex}>{formatValue(value)}</td>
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

      <Box component="section" className="panel">
        <Typography component="h2" variant="inherit">
          Validation scope
        </Typography>

        <Typography component="p" variant="inherit">
          Checks exposure, fresh and stale duration, blocked-fresh percentage, first warning and
          stale events, detection lag and recovery for each policy, signal and reference scale. A
          PASS is numerical agreement, not proof of real-world vehicle safety, trace authenticity or
          scientific validity. Legacy summary metrics are not checked here.
        </Typography>
      </Box>
    </Box>
  );
};
