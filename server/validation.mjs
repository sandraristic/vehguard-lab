import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const VALIDATION_SCRIPT = fileURLToPath(
  new URL('../validation/validate_signals.py', import.meta.url),
);

const LIMITED_VALIDATION_SCRIPT = fileURLToPath(
  new URL('../validation/limited_validator.py', import.meta.url),
);

const MEMORY_LIMIT_MIB = process.env.VALIDATION_MEMORY_MIB;
if (
  MEMORY_LIMIT_MIB &&
  (process.platform !== 'linux' ||
    !/^\d+$/.test(MEMORY_LIMIT_MIB) ||
    !Number.isSafeInteger(Number(MEMORY_LIMIT_MIB)) ||
    Number(MEMORY_LIMIT_MIB) <= 0)
) {
  throw new Error('VALIDATION_MEMORY_MIB requires a positive integer on Linux.');
}

const MAX_EVIDENCE_SIZE = 256 * 1024 * 1024;
const MAX_OUTPUT_SIZE = 2 * 1024 * 1024;
const MAX_STDERR_SIZE = 4096;
const VALIDATION_TIMEOUT_MS = 180000;

const ALLOWED_DEV_ORIGINS = ['http://127.0.0.1:3000', 'http://localhost:3000'];

let busy = false;

const isOriginAllowed = (request, production, localOrigins) => {
  const origin = request.headers.origin;
  return production ? localOrigins.has(origin) : ALLOWED_DEV_ORIGINS.includes(origin);
};

const sendJsonResponse = (response, status, body) => {
  if (response.destroyed || response.writableEnded) {
    return;
  }

  response
    .writeHead(status, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    })
    .end(JSON.stringify(body));
};

const setCorsHeaders = (request, response) => {
  response.setHeader('Access-Control-Allow-Origin', request.headers.origin);
  response.setHeader('Vary', 'Origin');
};

const handlePreflightRequest = (response) => {
  response
    .writeHead(204, {
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    .end();
};

const isJsonRequest = (request) => {
  const contentType = request.headers['content-type']?.split(';')[0];

  return request.method === 'POST' && contentType === 'application/json';
};

export const validationRequest = (request, response, production, localOrigins = new Set()) => {
  const reply = (status, body) => {
    sendJsonResponse(response, status, body);
  };

  if (!isOriginAllowed(request, production, localOrigins)) {
    return reply(403, {
      error: 'Origin not allowed.',
    });
  }

  setCorsHeaders(request, response);

  if (request.method === 'OPTIONS') {
    handlePreflightRequest(response);
    return;
  }

  if (!isJsonRequest(request)) {
    return reply(415, {
      error: 'POST raw JSON evidence only.',
    });
  }

  if (busy) {
    return reply(429, {
      error: 'A validation is already running.',
    });
  }

  if (Number(request.headers['content-length']) > MAX_EVIDENCE_SIZE) {
    return reply(413, {
      error: 'Evidence exceeds 256 MiB. Use the Python CLI.',
    });
  }

  busy = true;

  let child;
  try {
    child = spawn(
      process.env.PYTHON_BIN || 'python3',
      [MEMORY_LIMIT_MIB ? LIMITED_VALIDATION_SCRIPT : VALIDATION_SCRIPT],
      {
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: false,
      },
    );
  } catch {
    busy = false;
    return reply(503, { error: 'Unable to start Python validator.' });
  }

  let receivedSize = 0;
  const output = [];
  let outputSize = 0;
  let stderr = Buffer.alloc(0);
  let finished = false;

  const stop = (status, message) => {
    if (finished) {
      return;
    }

    finished = true;

    child.kill('SIGKILL');

    request.unpipe(child.stdin);
    request.resume();

    reply(status, {
      error: message,
    });
  };

  const timer = setTimeout(() => {
    stop(504, 'Validation exceeded 180 seconds. Use the Python CLI for large evidence.');
  }, VALIDATION_TIMEOUT_MS);

  const handleRequestData = (chunk) => {
    receivedSize += chunk.length;

    if (receivedSize > MAX_EVIDENCE_SIZE) {
      stop(413, 'Evidence exceeds 256 MiB. Use the Python CLI.');
    }
  };

  const handleRequestError = () => {
    stop(400, 'Upload interrupted.');
  };

  const handleResponseClose = () => {
    if (!response.writableEnded) {
      stop(499, 'Client disconnected.');
    }
  };

  const handleValidatorOutput = (chunk) => {
    if (finished) return;
    outputSize += chunk.length;
    if (outputSize > MAX_OUTPUT_SIZE) {
      stop(500, 'Unexpected validator output size.');
      return;
    }
    output.push(chunk);
  };

  const handleValidatorStderr = (chunk) => {
    if (stderr.length < MAX_STDERR_SIZE) {
      stderr = Buffer.concat([stderr, chunk.subarray(0, MAX_STDERR_SIZE - stderr.length)]);
    }
  };

  const handleValidatorError = () => {
    stop(503, 'Python 3 is unavailable. Install it or set PYTHON_BIN.');
  };

  const handleValidatorClose = (code) => {
    clearTimeout(timer);

    busy = false;

    if (finished) {
      return;
    }

    finished = true;

    if (code !== 0) {
      console.error('Validator failed:', stderr.toString('utf8'));

      return reply(500, {
        error: 'Python validation failed. Check the server logs.',
      });
    }

    try {
      reply(200, JSON.parse(Buffer.concat(output).toString('utf8')));
    } catch {
      reply(500, {
        error: 'Invalid Python response.',
      });
    }
  };

  request.on('data', handleRequestData);
  request.on('error', handleRequestError);
  request.on('aborted', handleRequestError);

  response.on('close', handleResponseClose);

  child.stdin.on('error', () => {});
  child.stdout.on('data', handleValidatorOutput);
  child.stderr.on('data', handleValidatorStderr);

  child.on('error', handleValidatorError);
  child.on('close', handleValidatorClose);

  request.pipe(child.stdin);
};
