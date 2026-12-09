import { cloudEnabled, MAX_CLOUD_EVIDENCE_BYTES, reply } from '../../server/cloud-validation-config.mjs';
export default (req, res) => {
  if (req.method !== 'GET') return reply(res, 405, { error: 'GET required.' });
  const enabled = cloudEnabled();
  return reply(res, 200, { enabled, mode: enabled ? 'cloud' : 'disabled', maxBytes: MAX_CLOUD_EVIDENCE_BYTES });
};
