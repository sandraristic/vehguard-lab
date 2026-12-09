# VehGuard Lab

**A Browser-Based Research Platform for Automotive Telemetry**

Developed by Sandra Ristić · Version 3.0.0

**[Open the live application](https://vehguard-lab.vercel.app)** · [Research materials](https://github.com/sandraristic/vehguard-experiments)

## Overview

VehGuard Lab investigates how telemetry freshness policies affect the availability of fresh information and exposure to outdated vehicle data in browser-based automotive interfaces.

An active communication connection does not necessarily guarantee that displayed measurements are current. Missing updates, delayed delivery, repeated samples, and connection interruptions can leave outdated values visible. More restrictive acceptance policies can reduce stale-data exposure, but may also withhold reference-fresh measurements.

The platform combines a live synthetic vehicle simulator, interactive policy comparisons, controlled browser experiments, evidence export, and numerical verification using a separate Python implementation.

It accompanies the research study **Freshness–Availability Trade-offs in Automotive Telemetry: A Browser-Based Empirical Evaluation of Timeout Policies**. Experimental datasets, statistical analysis, validation reports, and reproducibility documentation are maintained separately in [VehGuard Experiments](https://github.com/sandraristic/vehguard-experiments).

## Try it yourself

1. Open the [live application](https://vehguard-lab.vercel.app) and go to **Command center** and locate the interactive demonstration, **One signal, three dashboard decisions**.
2. Wait for the simulator to connect and select **Pause speed updates · 12 s**.
3. Compare simulated speed, last received speed, source age, and connection status.
4. Observe when each of the three policies stops displaying the measurement and when fresh measurements return.

The demonstration illustrates why connection status alone cannot establish data freshness. It uses live synthetic telemetry and is not a controlled research trial.

To investigate the freshness–availability trade-off quantitatively, open **Research laboratory** and run a pilot experiment with the following settings:

| Parameter | Setting |
| --- | --- |
| Run mode | Single configuration |
| Fault scenario | Stale-message replay |
| Target signal | Vehicle speed |
| Common limit | 1500 ms |
| Individual limit | 3× period |
| Reference budget scale | 1× |
| Paired seeds | 1 |

Keep the browser tab visible. Compare stale exposure, fresh display time, and warning timing. Export the raw JSON evidence and open **Research validation** to verify the calculated metrics locally or through an explicitly enabled, protected cloud validator. One paired seed is a pilot, not sufficient evidence for a general scientific conclusion.

## Application workspaces

| Workspace | Route | Purpose |
| --- | --- | --- |
| Command center | `/` | Live system overview and interactive freshness demonstration |
| Start here | `/guide` | Guided introduction and research workflows |
| Vehicle cockpit | `/cockpit` | Compare reference, received, and policy-dependent displayed values |
| Security laboratory | `/security-lab` | Explore synthetic driving and communication disturbances |
| Research laboratory | `/research-lab` | Execute controlled paired experiments and export evidence |
| Experiment history | `/history` | Review locally saved experiments, analytics, and exports |
| Research validation | `/research-validation` | Recalculate experimental metrics with a separate Python implementation |
| About the research | `/about` | Study scope, methodology, and reproducibility |

The Security laboratory demonstrates communication disturbances rather than authenticated cybersecurity attacks.

## Telemetry and freshness policies

Seven synthetic signals are evaluated: speed, steering, acceleration, assist, battery, temperature, and range. Signals have distinct configured update periods and reference freshness budgets. These budgets are hypothetical experimental parameters, not established automotive safety requirements.

| Policy | Acceptance rule |
| --- | --- |
| Connection-only validation | Accepts an existing sample while the connection is operational, regardless of source age |
| Common timeout | Evaluates each signal against a common maximum source-age threshold |
| Signal-specific timeout | Evaluates each signal against a threshold derived from its update period and a timeout multiplier |

## Experimental evaluation

The controlled benchmark generates telemetry traces independently of the live WebSocket simulator. Within each trial, all three policies receive matched generated inputs. Browser-level observations record displayed DOM states for metric calculation and evidence export.

Evaluated disturbances include stale-sample repetition, signal suppression, fixed additional delivery delay, and simulated connection loss. The primary comparison concerns accepted reference-stale telemetry and rejected reference-fresh telemetry; additional metrics characterize suppression, restoration, and presentation-state timing.

The associated research reports the following experimental series:

| Series | Configurations | Trials |
| --- | ---: | ---: |
| Main evaluation | 7 | 140 |
| Threshold sensitivity | 10 | 60 |
| Delay sensitivity | 6 | 36 |
| **Total** | **23** | **236** |

### Numerical verification

| Verification measure | Reported result |
| --- | ---: |
| Experimental trials | 236 |
| Metric records | 14,868 |
| Numerical comparisons | 178,416 |
| Detected numerical mismatches | 0 |

These results establish numerical consistency between the available recorded observations and calculated metrics. They do not constitute independent third-party replication or confirmation of operational vehicle safety.

**Source provenance:** The exact historical application build used during experimental execution could not be independently established. This repository represents the available application implementation. Source-provenance limitations are documented in the associated experimental repository.

## Getting started

### Prerequisites

- Node.js 24.x
- Yarn Classic
- Python 3.9 or later (required for numerical verification; standard library only)

Ensure `python3` is available on the system PATH.

### Installation

```bash
git clone https://github.com/sandraristic/vehguard-lab.git
cd vehguard-lab
yarn install --frozen-lockfile
```

### Development

```bash
yarn dev
```

Open <http://127.0.0.1:3000>. The local Node.js server provides WebSocket communication and numerical validation on port 8787.

The frontend and backend can also be started separately using `yarn dev:frontend` and `yarn dev:backend`.

### Production build

```bash
yarn build
yarn start
```

Open <http://localhost:8787>. The Node.js production server serves the static application, WebSocket endpoint, and numerical validation API.

### Research checks and formatting

```bash
yarn test
yarn format
```

The research checks cover experimental plan sizes, paired trace delays, interval clipping, stale exposure, and a controlled timing example. The formatting command uses Prettier.

## Research evidence validation

The Research validation workspace accepts saved experiments or imported version 3.0 raw evidence JSON files. The separate Python implementation checks twelve per-signal metrics, policy acceptance decisions, observation interval coverage, result identities, completeness metadata, and reference freshness budgets. The absolute numerical tolerance is 0.000001 milliseconds or percentage points, depending on the metric.

| Status | Meaning |
| --- | --- |
| PASS | Metrics agree with recalculated values and completion metadata is consistent |
| FAIL | Numerical or structural discrepancies were detected |
| INCONCLUSIVE | Evidence is incomplete, malformed, or unsupported |

Validation does not modify the original experiment records. Reports include a SHA-256 identifier of the submitted evidence bytes.

### Standalone validator

```bash
python3 validation/validate_signals.py vehguard-browser-evidence.json --output validation-report.json
```

The local application API accepts raw JSON evidence up to 256 MiB, allows one active validation process at a time, and has a 180-second execution timeout. Large evidence files can require substantial memory; use the standalone validator for datasets exceeding these limits.

### Online validation

Open [Research validation](https://vehguard-lab.vercel.app/research-validation), choose a saved experiment or import raw evidence JSON, enter the reviewer access code, and select **Run Python validation**. Export the resulting report if needed. No account is required for the simulator or browser experiments; online numerical validation requires a shared access code available to authorized reviewers.

The browser uploads evidence directly to a dedicated private Vercel Blob store using a short-lived, path-scoped signed URL. The Python function downloads the evidence, computes its SHA-256 digest and invokes the independent validator. The browser requests deletion after processing; a configured one-day expiry provides a fallback. Do not submit confidential or personal data. Use the local CLI if cloud processing fails or if evidence must remain on your own machine.

### Hosted implementation checks

The public deployment was tested on Vercel Hobby on 9 December 2026. The following are developer-reported functional checks, not independent replication of the scientific study.

| Check | Observed result |
| --- | --- |
| Public frontend and live WebSocket simulator | Working |
| Small evidence file (2 trials, 126 signal rows) | PASS; 1,512 comparisons, 0 discrepancies |
| Evidence files of approximately 33, 83, 139 and 325 MiB | PASS for all four tested files |
| Incorrect reviewer access code | Rejected |
| Temporary evidence cleanup after a successful validation | Store observed empty |

The configured cloud upload cap is 512 MiB. Successful processing of the largest tested file (approximately 325 MiB) does not establish a universal processing limit or guarantee success for every file of that size. Memory, execution duration, input structure and provider quotas affect availability. Automatic expiry after interrupted uploads, concurrent load, and sustained operation at the upload cap have not been verified.

## Architecture and technology

The application uses Next.js Pages Router, React, JavaScript, Material UI, Emotion, MobX, Zod, Lucide React, Node.js, WebSocket, IndexedDB, and Python. The hosted version additionally uses Vercel Functions and private Vercel Blob storage.

A persistent workspace maintains shared simulator state during client-side navigation. The interactive WebSocket simulator is separate from the controlled experimental engine. Incoming telemetry structures are validated using Zod. Experimental observations and metrics can be saved locally with IndexedDB and exported for analysis or numerical verification.

```text
vehguard-lab/
├── api/          # Vercel function entry points
├── components/   # Interface and research workspaces
├── config/       # Navigation and theme configuration
├── hooks/        # Shared React hooks
├── lib/          # Telemetry models and research algorithms
├── pages/        # Next.js routes and application entry points
├── public/       # Static assets and branding
├── server/       # HTTP, WebSocket, and validation services
├── services/     # Experiment persistence and exports
├── stores/       # MobX state management
├── styles/       # Global styles
├── validation/   # Python validator and research unit checks
├── next.config.mjs
├── package.json
├── yarn.lock
├── vercel.json
├── RESEARCH_PROTOCOL.md
├── DEPLOYMENT.md
├── CITATION.cff
├── LICENSE
└── README.md
```

During active experiments, navigation and selected layout controls are restricted. Experiments may be interrupted when browser visibility changes or observation intervals exceed the configured interruption limit. A full reload resets in-memory simulator state, while saved experiment records remain available in the browser archive.

## Deployment and scientific limitations

VehGuard Lab supports local research and a public demonstration deployment at <https://vehguard-lab.vercel.app>. The hosted simulator and controlled browser experiments are accessible without registration. Online numerical validation is enabled for authorized reviewers using private storage and a shared access code. The unauthenticated local numerical validation API must remain on a trusted local interface and is disabled in public mode; the hosted validation flow uses separate protected endpoints.

The implementation uses origin checks, bounded WebSocket payloads and buffers, connection and message limits, scoped upload URLs, server-side access-code verification, and HTTP security headers. The hosted validation routes have IP-based firewall rate limiting. WebSocket limits are per server instance rather than global. Origin checks are not authentication, and shared credentials do not provide individual object ownership or global resource quotas. These protections and functional tests do not constitute a formal security audit. Keep the reviewer code private, use a strong unique credential, and monitor hosting usage. Public operation remains subject to provider quotas and service availability.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment configuration and [RESEARCH_PROTOCOL.md](RESEARCH_PROTOCOL.md) for experimental methodology. The standalone validator remains available independently of hosting availability.

The platform uses synthetic telemetry and observes browser DOM states rather than physical screen rendering. It does not establish operational vehicle safety, real-world automotive network performance, cybersecurity protection, driver behavior or human-factors outcomes, universally optimal freshness thresholds, or compliance with automotive safety standards. It must not be used for production vehicle control or safety-critical automotive functions.

## Associated research and citation

Research materials: [VehGuard Experiments](https://github.com/sandraristic/vehguard-experiments).

When referencing the software, identify the application version or repository commit used.

> Ristić, S. (2026). *VehGuard Lab: A Browser-Based Research Platform for Automotive Telemetry* (Version 3.0.0) [Computer software]. GitHub. https://github.com/sandraristic/vehguard-lab

A machine-readable software citation is provided in [CITATION.cff](CITATION.cff). The live demonstration URL is not a substitute for a versioned source reference. Formal publication details will be added when available.

## Author

**Sandra Ristić** — Software Development and Applied Research · [GitHub](https://github.com/sandraristic)

## License

Copyright © 2026 Sandra Ristić.

Application source code and accompanying software documentation are licensed under the MIT License (see [LICENSE](LICENSE)). Research manuscripts, datasets, figures and materials in the separate experimental repository are not covered by this software license unless explicitly indicated. Third-party dependencies retain their respective licenses.
