# Deployment

## Local development and production

Requirements: Node.js 24.x, Yarn Classic, and Python 3.9+ on PATH. The Python numerical validator uses the standard library.

```sh
yarn install --frozen-lockfile
yarn test
yarn dev
```

Open http://127.0.0.1:3000. For local production:

```sh
yarn build
yarn start
```

Open http://localhost:8787. The local API is intended for trusted local access only. Do not expose the development or production server directly to untrusted networks. Keep secrets out of Git, frontend environment variables and logs. For large evidence files use the standalone CLI:

```sh
python3 validation/validate_signals.py evidence.json --output validation-report.json
```

## Initial Vercel deployment (Hobby)

Import the GitHub repository into a personal Hobby project, select the repository root, and use the settings below. Keep `CLOUD_VALIDATION_ENABLED` unset or `0` for the initial deployment. No paid plan is required merely to attempt this deployment. Hosting limits and free quotas may change. See the [function limits](https://vercel.com/docs/functions/limitations), [configuration reference](https://vercel.com/docs/project-configuration/vercel-json) and [pricing](https://vercel.com/pricing). The current configuration is a deployment candidate, not a verified hosted release.

## Vercel settings
- Framework preset: Other (static export plus standalone root `api/` functions).
- Node.js: 24.x; Fluid compute enabled.
- Build command: `yarn build`; output directory: `out`; install: `yarn install --frozen-lockfile`.
- Production environment variable `PUBLIC_ORIGIN`: exact HTTPS origin, e.g. `https://vehguard-lab.vercel.app` if that is your assigned domain. No trailing slash. Preview deployments with other origins are intentionally rejected unless configured separately.
- Vercel supplies `VERCEL=1` and production NODE_ENV. Keep system environment variables exposed to functions.
- Start with Hobby; this patch sets the WebSocket function's maximum duration to 300 seconds. The provider can close a connection when its duration expires. Use the existing reconnect control; intentional disconnect scenarios must remain observable.

The browser's existing `/ws` URL is rewritten to `/api/ws`. Confirm upgrade routing in the actual deployment. If the platform does not forward an upgrade through this rewrite, update only the production Vercel socket path in the telemetry store to `/api/ws` (retain `/ws` for local operation), using a build-time public flag such as `NEXT_PUBLIC_VERCEL_DEPLOYMENT=1` on Vercel. Do not change simulator timing or message schemas.

## Smoke test
1. Run `yarn test`, `yarn build`, `yarn start` locally; confirm simulator and Python validation work locally.
2. Deploy; inspect the browser Network > WS panel for successful upgrade and messages, then test the guided demo, manual driving and all fault scenarios. Test reconnection after the function duration expires.
3. Run a small browser experiment, export JSON and CSV, and check history.
4. Before enabling cloud validation, confirm GET `/api/research-validation/status` reports `enabled: false`, and POST `/api/research-validation` returns 403. Online validation is intentionally disabled until explicitly enabled. Local validation and CLI remain available.
5. Inspect Vercel usage and configure firewall/rate limits and spend controls before inviting public traffic. In-process limits apply per function instance, not globally.

## Direct upload limitations
Direct function request limits are 4.5 MB by default or 20 MiB in the eligible large-body beta. A private Blob upload and separate Python function are required for larger files. Before enabling this feature, verify access controls, bounded processing, cleanup including failed uploads, and available usage controls. Distributed quotas and individual object ownership are not implemented; do not enable unrestricted public uploads. Test memory and duration using real evidence; the earlier evidence files include one larger than 256 MiB. Cloud upload endpoints are included below and disabled by default. No credentials are included.

## Prior implementation checks
Node 22 syntax checks for the server and API entrypoints, JSON parsing of vercel.json, and a local integration test of the exported HTTP server with Vercel environment variables: telemetry delivery, rejection of an incorrect origin, disabled status and HTTP 403 on validation. This is not an actual Vercel deployment; routing, build, browser behavior, Python local operation after merging, and Node 24 still need to be checked.

## Optional protected cloud validation

Ensure the stage 2 implementation is present and the original numerical validator remains unchanged. If not already installed, add the Blob SDK:

```sh
yarn add @vercel/blob@2.9.0 --exact
yarn test
yarn build
```

The SDK version is the documented release that introduced signed upload TTL support. Commit both package.json and yarn.lock. No extra Python package is needed by the cloud adapter. The local server does not import the Blob SDK.

Start with cloud validation disabled on Hobby. With Fluid Compute, memory is managed through the dashboard; the configuration does not request 4096 MB. Hobby provides up to 2 GB; consider Pro only if measurements justify a larger allocation. To enable after controlled testing:

1. Create a dedicated **Private** Blob store in the project, not a public one. Do not reuse storage containing unrelated objects.
2. Configure these environment variables in Production, not in source control:
   - `PUBLIC_ORIGIN`: exact HTTPS origin, no trailing slash.
   - `BLOB_READ_WRITE_TOKEN`: server-side read/write token from the dedicated private store. If only OIDC is configured, create a static read/write token for this adapter.
   - `CLOUD_BLOB_HOST`: the exact hostname of the private store, without `https://` or a path (for example `your-store-id.private.blob.vercel-storage.com`).
   - `CLOUD_VALIDATION_CODE`: generate a high-entropy shared access code, e.g. `openssl rand -hex 32`. Share only with trusted reviewers. It is entered on the validation page and must not be bundled in the client or put in a `NEXT_PUBLIC_` variable.
   - `CLOUD_VALIDATION_ENABLED`: `1` only after firewall/spend configuration and deployment checks.
3. Configure Vercel Firewall rate limits on `/api/research-validation/cloud-upload` and `/api/cloud-validation` (including rejected requests), and on the WebSocket upgrade route. Use conservative limits for a small review group, then monitor utilization. Enable spend alerts and hard pause/limits where offered. This patch does not implement distributed quotas or per-user accounts; a shared code is not suitable for unrestricted anonymous cloud validation.
4. Redeploy, confirm status returns `mode: cloud`, and check that missing or incorrect access codes receive 403. Test one small JSON file before using a full dataset. Confirm upload to the private store, successful validation, matching SHA-256 and comparison counts, deletion in the dashboard, and the configured one-day TTL. Check invalid JSON, upload interruption, expired URLs, and oversized files. An interrupted upload or cleanup failure may leave data until expiry. Signed upload URLs can remain usable until expiry; they are not one-use tickets.
5. Monitor actual function memory, execution time, disk usage and costs. The 512 MiB limit is an upload cap, not a guarantee that the standard-library JSON parser and independent validator can process that much within the available RAM or 300 seconds. Large inputs may require the existing local CLI. Browser upload uses a signed PUT; retry using a newly issued URL if the upload fails. The local API retains its 256 MiB limit.

Cloud flow: the authenticated Node function issues a size- and path-scoped upload URL; the browser uploads directly to Blob; the Python function fetches only a strict validation pathname from the configured private host, hashes the bytes and invokes the unchanged `validate` function. The browser requests cleanup in a finally block; the Blob TTL is the fallback. The browser never receives the storage credential. The shared access code authorizes the review group, not individual object ownership. Do not share it publicly.

Previously reported stage 2 checks (not rerun for this documentation release): Node 22 syntax checks, cloud configuration and authorization/path helper assertions, Python syntax check, JSX syntax parsing, and a mocked private download of an existing 4.8 MB evidence file. The adapter report exactly matched the original Python CLI report (1,512 comparisons, zero mismatches, identical SHA-256); the download size guard also rejected an oversized mock. The actual Blob SDK call, Vercel Python packaging, network upload, TTL and deletion, WebSocket deployment, production build and largest evidence processing have not been tested in Vercel. Keep cloud validation disabled until these checks pass.

