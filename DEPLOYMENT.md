# Deployment

Live application: <https://vehguard-lab.vercel.app>.

## Local development and production

Requirements: Node.js 24.x, Yarn Classic and Python 3.9+ on PATH. The Python validator uses only the standard library.

```sh
yarn install --frozen-lockfile
yarn test
yarn dev
```

Open http://127.0.0.1:3000. The backend listens on port 8787. For local production:

```sh
yarn build
yarn start
```

Open http://localhost:8787. Keep the unauthenticated local validation API on a trusted local interface. It accepts up to 256 MiB, one active validation at a time, with a 180-second timeout. For larger inputs or offline verification use:

```sh
python3 validation/validate_signals.py evidence.json --output validation-report.json
```

## Vercel deployment

The application was deployed and tested on a personal Hobby project on 9 December 2026. Hosting availability, quotas and pricing may change. See [function limits](https://vercel.com/docs/functions/limitations), [configuration reference](https://vercel.com/docs/project-configuration/vercel-json) and [pricing](https://vercel.com/pricing).

| Setting | Value |
| --- | --- |
| Framework preset | Other |
| Root directory | Repository root |
| Node.js | 24.x |
| Fluid Compute | Enabled |
| Build command | `yarn build` |
| Output directory | `out` |
| Install command | `yarn install --frozen-lockfile` |
| Function duration configuration | 300 seconds |
| Plan used for testing | Hobby |

The static Next.js export is served alongside standalone API functions. The `/ws` route is rewritten to `/api/ws`. WebSocket connections may end at provider duration limits; reconnection and intentional disconnect scenarios should be checked after changes. The configuration does not request 4 GB of memory. The tested Hobby environment has a 2 GB function memory limit.

The cloud adapter requires `@vercel/blob` (the tested installation was pinned to 2.9.0); retain the dependency and lockfile. No additional Python library is needed. Import the GitHub repository into Vercel and deploy with the settings above. For an initial deployment keep cloud validation disabled until the storage and access controls are configured.

## Production environment variables

| Name | Value / purpose |
| --- | --- |
| `PUBLIC_ORIGIN` | Exact HTTPS origin, `https://vehguard-lab.vercel.app` for the current deployment, no trailing slash |
| `BLOB_READ_WRITE_TOKEN` | Secret read/write token for dedicated private Blob storage |
| `CLOUD_BLOB_HOST` | Actual private Blob hostname, without scheme or path |
| `CLOUD_VALIDATION_CODE` | Secret shared reviewer credential; use a strong unique passphrase |
| `CLOUD_VALIDATION_ENABLED` | `1` to enable configured cloud validation, `0` to disable |

Create a dedicated **Private** Blob store (the current store was created in Frankfurt). Connect it to the production project and enable the read/write token environment variable. Do not reuse a store containing unrelated data. Keep secrets out of Git, browser bundles, public environment variables and logs. Redeploy after changing environment variables. Preview origins require separate explicit configuration. Never publish the reviewer code in documentation.

## Protected validation and resource controls

The browser requests a scoped signed PUT URL from `/api/research-validation/cloud-upload`, uploads directly to private Blob storage, then invokes `/api/cloud-validation` with the generated pathname. The independent Python validator is unchanged. The server checks authorization, origin, filename and download size; the evidence SHA-256 is computed from the downloaded bytes. The browser requests deletion in a finally block. Upload URLs expire after 15 minutes, and a one-day Blob TTL is configured as fallback. Expiry after interruption has not been independently tested. Signed URLs are not single-use tickets.

The cloud upload cap is 512 MiB. JSON parsing and calculation can consume substantial memory; successful upload is not a guarantee of successful processing. Use the local CLI when hosted resources are insufficient. Do not upload personal or confidential information.

The tested firewall rule uses an IP-based fixed window of 10 requests per 60 seconds, returning 429, matching paths beginning with `/api/research-validation` OR `/api/cloud-validation`. Keep the rule published. Monitor usage and configure additional controls for WebSocket abuse and spending where available. WebSocket connection and message limits apply per instance, not globally. Origin checks are not authentication. A shared reviewer code does not provide individual object ownership; global resource quotas and individual accounts are not implemented. A short code is weak protection; use a high-entropy passphrase and rotate it when needed. Disable cloud validation if abuse is suspected.

## Hosted smoke-test results

Developer-reported checks on 9 December 2026:

| Check | Result |
| --- | --- |
| Frontend and live WebSocket simulator | Working |
| Small evidence (2 trials, 126 signal rows) | PASS, 1,512 comparisons, zero discrepancies |
| Approximately 33, 83, 139 and 325 MiB evidence files | PASS, as reported during interactive testing |
| Incorrect reviewer code | Access denied |
| Cleanup after successful validation | Private store observed empty |
| Hobby usage | Displayed resource usage remained below 7% of each displayed quota at the time of inspection |

The usage snapshot covered the workspace, not isolated per-test measurements, and may lag. No guarantee of zero future hosting costs is implied. The full 512 MiB cap, interrupted-upload expiry, concurrent load, sustained WebSocket operation and formal penetration testing remain unverified. These software checks do not replicate the scientific study.

## Regression checklist

After changes, run `yarn test` and `yarn build`, then check the hosted simulator, small controlled experiment and export. GET `/api/research-validation/status` should report `enabled: true`, `mode: cloud`, and `maxBytes: 536870912` when configured. Verify incorrect credentials are rejected, a small valid evidence file produces the expected report and SHA-256, and temporary storage is empty afterward. Test reconnection and monitor logs and usage. Keep the original evidence and reports separately from the application repository. If cloud validation is disabled, local validation and the standalone CLI remain available.

See [RESEARCH_PROTOCOL.md](RESEARCH_PROTOCOL.md) for scientific methodology and [README.md](README.md) for scope and limitations.
