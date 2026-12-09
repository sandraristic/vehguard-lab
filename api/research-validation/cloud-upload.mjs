import { randomUUID } from 'node:crypto';
import { issueSignedToken, presignUrl, del } from '@vercel/blob';
import { authorized, MAX_CLOUD_EVIDENCE_BYTES, validPath, reply } from '../../server/cloud-validation-config.mjs';

export default async (req, res) => {
  if (req.method !== 'POST') return reply(res, 405, { error: 'POST required.' });
  if (!authorized(req)) return reply(res, 403, { error: 'Cloud validation access denied.' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (body?.action === 'cleanup') {
      if (!validPath(body.pathname)) return reply(res, 400, { error: 'Invalid evidence path.' });
      await del(body.pathname, { token });
      return reply(res, 200, { deleted: true });
    }
    const size = body?.size;
    if (!Number.isSafeInteger(size) || size < 1 || size > MAX_CLOUD_EVIDENCE_BYTES) {
      return reply(res, 413, { error: 'Evidence must be between 1 byte and 512 MiB.' });
    }
    const pathname = `validation/${randomUUID()}.json`;
    const validUntil = Date.now() + 15 * 60 * 1000;
    const constraints = { allowedContentTypes: ['application/json'], maximumSizeInBytes: size };
    const signed = await issueSignedToken({ token, pathname, operations: ['put'], validUntil, ...constraints });
    const { presignedUrl } = await presignUrl(signed, {
      pathname, operation: 'put', access: 'private', validUntil, ...constraints,
      addRandomSuffix: false, allowOverwrite: false, ttlDays: 1, cacheControlMaxAge: 60,
    });
    return reply(res, 200, { pathname, uploadUrl: presignedUrl });
  } catch {
    return reply(res, 503, { error: 'Cloud storage operation failed.' });
  }
};
