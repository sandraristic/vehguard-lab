# Research protocol

## Purpose and scope

VehGuard Lab accompanies *Freshness–Availability Trade-offs in Automotive Telemetry: A Browser-Based Empirical Evaluation of Timeout Policies*. The study compares the exposure to stale telemetry and the withholding of reference-fresh telemetry under controlled synthetic communication disturbances. It is an empirical comparison, not a claim of a new safety algorithm. The [companion research repository](https://github.com/sandraristic/vehguard-experiments) contains the historical evidence, as-executed protocol, analysis scripts and reported verification results. This document describes the application-level reproduction procedure; use the archived protocol and configuration manifest for exact historical settings.

## Experimental model

Seven signals are considered: speed, steering, acceleration, assist, battery, temperature and range. Each has a configured update period and hypothetical reference freshness budget. Source age is observation time minus sample generation time. The reference budget defines the freshness scoring criterion and is distinct from the acceptance thresholds under evaluation. A connection being active does not imply that a sample is fresh.

| Policy | Acceptance |
| --- | --- |
| Connection-only | Existing sample and operational connection |
| Common timeout | Connection-only conditions plus source age within a common limit |
| Signal-specific timeout | Connection-only conditions plus source age within the configured signal period multiplied by a factor |

The controlled browser engine is independent of the live WebSocket simulator. For each trial, all three policies receive matched generated inputs. DOM observations are integrated over recorded intervals. Neither physical screen paint nor real vehicle transport is measured.

## Design

The historical main evaluation uses a common threshold of 1500 ms and a signal-specific multiplier of 3. Trials last 12 seconds, with 3 seconds of warmup and a fault window from 4 to 8 seconds. Each paired seed provides nominal and fault trials. Disturbances comprise stale-sample repetition, signal suppression, fixed additional delivery delay and simulated connection loss.

| Series | Configurations | Paired seeds per configuration | Trials |
| --- | ---: | ---: | ---: |
| Main | 7 | 10 | 140 |
| Threshold sensitivity | 10 | 3 | 60 |
| Delay sensitivity | 6 | 3 | 36 |
| Total | 23 | — | 236 |

The two sensitivity series are exploratory. Do not pool reused seeds across configurations as independent observations. Pilot runs are excluded from the historical analysis. Preserve paired inputs and nominal/fault identity throughout analysis.

## Reproduction procedure

1. Record the Git commit, application version, operating system, browser version, CPU, memory, Node and Yarn versions. Record any deviations from the archived execution environment.
2. Run `yarn test` and open Research laboratory. Do not use live simulator observations as controlled experiment evidence.
3. For a pilot, select Single configuration, Stale-message replay, Vehicle speed, common limit 1500 ms, individual limit 3× period, reference budget scale 1× and one paired seed.
4. Keep the tab visible throughout execution and avoid navigation, throttling and competing CPU-intensive work. Preserve interruption metadata and do not treat incomplete runs as successful trials.
5. For full replication use the archived configuration list and seeds from the companion repository. Do not substitute the pilot for the full design.
6. Save and export raw JSON and CSV, record hashes and preserve the originals. Verify the JSON with the separate Python implementation.
7. Analyze each configuration using matched comparisons and the companion analysis scripts. Record any excluded or interrupted runs, and keep original and regenerated results separate.

## Metrics

Primary outcomes are stale exposure (integrated duration of accepted reference-stale samples) and fresh-data withholding (reference-fresh duration rejected, also expressed as a percentage of reference-fresh duration). Additional outcomes describe suppression, restoration and observed presentation-state timing. The validator checks twelve per-signal metrics using the recorded observation intervals and acceptance rules.

For disconnect trials, duration totals across signals are expressed in signal-ms, and withholding percentages use pooled fresh duration as the denominator. Do not compare summed signal-ms directly with single-signal milliseconds as if they represented the same unit. Do not average per-signal withholding percentages as a substitute for pooled withholding.

The historical analysis uses configuration-level paired comparisons and Holm correction over the planned comparison family. A nonsignificant comparison does not establish equivalence. The post hoc interval-gap sensitivity analysis removes intervals exceeding selected cutoffs (50, 100 and 150 ms); it is not a new experiment on a faster browser.

## Independent numerical implementation

Run from the application root:

```sh
python3 validation/validate_signals.py vehguard-browser-evidence.json --output validation-report.json
```

The Python implementation recomputes metrics from exported observations, checks structural consistency, policy decisions, completeness, reference budgets and interval coverage. Absolute tolerance is 1e-6 milliseconds or percentage points as appropriate. PASS means agreement within the validator's scope; FAIL indicates discrepancies; INCONCLUSIVE indicates incomplete or unsupported evidence. Preserve the original JSON and its SHA-256 identifier. Cloud validation is optional and does not change the numerical implementation. The [hosted application](https://vehguard-lab.vercel.app) offers protected online validation for authorized reviewers. The local CLI remains the reference option for offline verification, confidential inputs and evidence exceeding cloud resources.

The companion repository reports 236 trials, 14,868 metric records and 178,416 numerical comparisons with zero mismatches. These are reported historical results, not newly executed tests or independent third-party replication. For historical data verification, use the companion repository's own full-study checks and analysis instructions.

## Hosted software verification

On 9 December 2026, the developer reported successful hosted validation of a small evidence file (1,512 comparisons, zero discrepancies) and four files of approximately 33, 83, 139 and 325 MiB. These are implementation smoke tests, not additional experimental trials or independent replication. The configured 512 MiB upload cap is not a verified processing capacity. Use the actual browser environment and software revision when recording new experimental runs.

## Limitations and provenance

The exact historical execution build could not be independently established. The available application is a candidate implementation, and subsequent deployment and interface changes do not retrospectively establish source identity. Record the actual revision used for any new run. Synthetic telemetry, hypothetical budgets, fixed delay faults and DOM observations limit external validity. No conclusions about operational vehicle safety, cybersecurity protection, driver behavior, physical display timing or automotive standards compliance are established. Numerical agreement does not establish authenticity of the original trace or independent experimental replication.
