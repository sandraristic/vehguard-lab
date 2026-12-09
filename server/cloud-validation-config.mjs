import { timingSafeEqual, createHash } from 'node:crypto';

export const MAX_CLOUD_EVIDENCE_BYTES = 512 * 1024 * 1024;

export const cloudEnabled = () => {
  const checks = {
    enabled: process.env.CLOUD_VALIDATION_ENABLED === '1',
    codeValid: (process.env.CLOUD_VALIDATION_CODE || '').length >= 6,
    tokenExists: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    hostValid: /^[a-z0-9_-]+\.private\.blob\.vercel-storage\.com$/i.test(
      process.env.CLOUD_BLOB_HOST || '',
    ),
    originExists: Boolean(process.env.PUBLIC_ORIGIN),
  };

  console.log('Cloud validation configuration:', checks);

  return Object.values(checks).every(Boolean);
};

const digest = (value) => createHash('sha256').update(value).digest();

export const authorized = (req) => {
  const code = process.env.CLOUD_VALIDATION_CODE || '';

  return (
    cloudEnabled() &&
    req.headers.origin === process.env.PUBLIC_ORIGIN &&
    typeof req.headers.authorization === 'string' &&
    timingSafeEqual(digest(req.headers.authorization), digest(`Bearer ${code}`))
  );
};

export const validPath = (path) =>
  typeof path === 'string' &&
  /^validation\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.json$/.test(path);

export const reply = (res, status, data) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });

  res.end(JSON.stringify(data));
};
