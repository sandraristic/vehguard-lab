import { createServer } from "node:http";
import { createReadStream, statSync, realpathSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";

import { WebSocket, WebSocketServer } from "ws";

import { validationRequest } from "./validation.mjs";
import { createVehicleEnergy } from "./vehicle-energy.mjs";

const IS_PRODUCTION = process.env.NODE_ENV === "production";
const DIST_DIRECTORY = fileURLToPath(new URL("../out/", import.meta.url));

const PORT = Number(process.env.PORT || 8787);
const HOST = "127.0.0.1";
const IS_VERCEL = process.env.VERCEL === "1";
const PUBLIC_DEMO = IS_VERCEL || process.env.PUBLIC_DEMO === "1";

// Public traffic must arrive through an HTTPS reverse proxy.
// Never derive the trusted origin from an incoming Host header.
const getPublicOrigin = () => {
  if (!PUBLIC_DEMO) return null;
  if (!IS_PRODUCTION) throw new Error("PUBLIC_DEMO requires production mode.");
  const origin = new URL(process.env.PUBLIC_ORIGIN || "");
  if (
    origin.protocol !== "https:" ||
    origin.origin !== process.env.PUBLIC_ORIGIN
  ) {
    throw new Error(
      "PUBLIC_ORIGIN must be an exact HTTPS origin without a trailing slash.",
    );
  }
  return origin.origin;
};

const PUBLIC_ORIGIN = getPublicOrigin();
const LOCAL_ORIGINS = new Set([
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
]);
const MAX_UPGRADES_PER_MINUTE = 60;
const MAX_MESSAGES_PER_SECOND = 120;
const HEARTBEAT_INTERVAL_MS = 30000;
let upgradeWindowStart = performance.now();
let upgradeCount = 0;

const allowUpgrade = () => {
  const now = performance.now();
  if (now - upgradeWindowStart >= 60000) {
    upgradeWindowStart = now;
    upgradeCount = 0;
  }
  if (upgradeCount >= MAX_UPGRADES_PER_MINUTE) return false;
  upgradeCount += 1;
  return true;
};

const MAX_CLIENTS = 20;
const MAX_PAYLOAD = 4096;
const MAX_BUFFER_SIZE = 1024 * 1024;

const TICK_INTERVAL_MS = 10;
const TRUTH_INTERVAL_MS = 100;

const DEFAULT_FAULT_DURATION_MS = 4000;
const MIN_FAULT_DURATION_MS = 2000;
const MAX_FAULT_DURATION_MS = 30000;

const DELIVERY_DELAY_FACTOR = 1.4;

const ALLOWED_METHODS = ["GET", "HEAD"];
const ALLOWED_DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];

const ALLOWED_FAULTS = ["nominal", "silence", "replay", "jitter", "disconnect"];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".json": "application/json",
};

const SIGNAL_PERIODS = {
  speed: 50,
  steering: 50,
  acceleration: 100,
  assist: 100,
  battery: 1000,
  temperature: 1000,
  range: 2000,
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const isOriginAllowed = (request) => {
  const origin = request.headers.origin;
  if (PUBLIC_DEMO) return origin === PUBLIC_ORIGIN;
  return IS_PRODUCTION
    ? LOCAL_ORIGINS.has(origin)
    : ALLOWED_DEV_ORIGINS.includes(origin);
};

const serveStaticFile = (request, response) => {
  try {
    const pathname = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname,
    );

    const pagePath =
      pathname === "/" ? "/index.html" : pathname.replace(/\/$/, "");

    const file = resolve(
      DIST_DIRECTORY,
      `.${extname(pagePath) ? pagePath : `${pagePath}.html`}`,
    );

    const isInsideDist = file.startsWith(resolve(DIST_DIRECTORY) + sep);

    if (!isInsideDist || !statSync(file).isFile()) {
      response.writeHead(404).end();
      return;
    }

    const realDist = realpathSync(DIST_DIRECTORY);
    const realFile = realpathSync(file);
    if (!realFile.startsWith(realDist + sep)) {
      response.writeHead(404).end();
      return;
    }

    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });

    if (request.method === "HEAD") {
      response.end();
      return;
    }

    createReadStream(realFile)
      .on("error", () => response.destroy())
      .pipe(response);
  } catch {
    response.writeHead(404).end();
  }
};

const handleHttpRequest = (request, response) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );

  if (request.url === "/api/research-validation/status") {
    if (request.method !== "GET") {
      response.writeHead(405).end();
      return;
    }
    if (
      !IS_PRODUCTION &&
      ALLOWED_DEV_ORIGINS.includes(request.headers.origin)
    ) {
      response.setHeader("Access-Control-Allow-Origin", request.headers.origin);
      response.setHeader("Vary", "Origin");
    }
    response
      .writeHead(200, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      })
      .end(JSON.stringify({ enabled: !PUBLIC_DEMO }));
    return;
  }

  if (request.url === "/api/research-validation") {
    if (PUBLIC_DEMO) {
      response
        .writeHead(403, {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          Connection: "close",
        })
        .end(
          JSON.stringify({
            error:
              "Server-side validation is disabled in public demo mode. Export evidence and use the local application or Python CLI.",
          }),
        );
      return;
    }
    validationRequest(request, response, IS_PRODUCTION, LOCAL_ORIGINS);
    return;
  }

  if (!ALLOWED_METHODS.includes(request.method)) {
    response.writeHead(405).end();
    return;
  }

  if (request.url === "/health") {
    response.writeHead(200, { "Content-Type": "text/plain" }).end("ok");

    return;
  }

  if (!IS_PRODUCTION) {
    response.writeHead(404).end();
    return;
  }

  serveStaticFile(request, response);
};

const httpServer = createServer(
  {
    headersTimeout: 10000,
    requestTimeout: PUBLIC_DEMO ? 30000 : 180000,
    keepAliveTimeout: 5000,
    maxHeaderSize: 16384,
  },
  handleHttpRequest,
);

if (PUBLIC_DEMO) {
  httpServer.maxConnections = 128;
  httpServer.maxRequestsPerSocket = 1000;
}

const webSocketServer = new WebSocketServer({
  noServer: true,
  maxPayload: MAX_PAYLOAD,
  perMessageDeflate: false,
});

const handleUpgrade = (request, socket, head) => {
  const isAllowed =
    ["/ws", "/api/ws"].includes(request.url) &&
    isOriginAllowed(request) &&
    webSocketServer.clients.size < MAX_CLIENTS;

  if (isAllowed && PUBLIC_DEMO && !allowUpgrade()) {
    socket.end(
      "HTTP/1.1 429 Too Many Requests\r\nConnection: close\r\nRetry-After: 60\r\n\r\n",
    );
    return;
  }

  if (!isAllowed) {
    socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");

    return;
  }

  webSocketServer.handleUpgrade(request, socket, head, (webSocket) => {
    webSocketServer.emit("connection", webSocket, request);
  });
};

httpServer.on("upgrade", handleUpgrade);

const handleConnection = (socket) => {
  const start = performance.now();

  let fault = "nominal";
  let target = "speed";
  let faultEnd = 0;

  let lastTruth = -Infinity;

  let manual = false;
  let desiredSpeed = 72;
  let desiredSteering = 0;
  let actualSpeed = 72;
  let lastTick = 0;
  const updateEnergy = createVehicleEnergy();
  let vehicleOn = true;
  let environment = { ambient: 22, windSpeed: 0, windDirection: "head" };

  const last = {};
  const saved = {};
  const sequences = {};
  const pending = new Set();

  const send = (message) => {
    if (socket.readyState !== WebSocket.OPEN) {
      return;
    }

    if (socket.bufferedAmount > MAX_BUFFER_SIZE) {
      socket.terminate();
      return;
    }

    socket.send(JSON.stringify(message));
  };

  const handleDriveCommand = (message) => {
    const isValid =
      typeof message.manual === "boolean" &&
      Number.isFinite(message.speed) &&
      Number.isFinite(message.steering);

    if (!isValid) {
      return;
    }

    manual = message.manual;
    desiredSpeed = clamp(message.speed, 0, 150);
    desiredSteering = clamp(message.steering, -30, 30);
  };

  const handleFaultCommand = (message) => {
    const isValid =
      Object.hasOwn(SIGNAL_PERIODS, message.target) &&
      ALLOWED_FAULTS.includes(message.fault);

    if (!isValid) {
      return;
    }

    fault = message.fault;
    target = message.target;

    const durationMs = Number.isFinite(message.durationMs)
      ? clamp(message.durationMs, MIN_FAULT_DURATION_MS, MAX_FAULT_DURATION_MS)
      : DEFAULT_FAULT_DURATION_MS;

    faultEnd = performance.now() - start + durationMs;

    send({
      type: "fault-state",
      fault,
      target,
      endMs: faultEnd,
    });

    if (fault === "disconnect") {
      socket.close(4000, "Simulated disconnect");
    }
  };

  let messageWindowStart = performance.now();
  let messageCount = 0;
  let alive = true;
  let heartbeat;

  if (PUBLIC_DEMO) {
    socket.on("pong", () => {
      alive = true;
    });
    heartbeat = setInterval(() => {
      if (!alive) {
        socket.terminate();
        return;
      }
      alive = false;
      if (socket.readyState === WebSocket.OPEN) socket.ping();
    }, HEARTBEAT_INTERVAL_MS);
  }

  const handleMessage = (raw) => {
    if (PUBLIC_DEMO) {
      const now = performance.now();
      if (now - messageWindowStart >= 1000) {
        messageWindowStart = now;
        messageCount = 0;
      }
      if (++messageCount > MAX_MESSAGES_PER_SECOND) {
        socket.terminate();
        return;
      }
    }
    try {
      const message = JSON.parse(raw);

      if (message.type === "drive") {
        handleDriveCommand(message);
        return;
      }

      if (message.type === "vehicle-power" && typeof message.on === "boolean") {
        vehicleOn = message.on;
        return;
      }
      if (message.type === "environment") {
        if (
          Number.isFinite(message.ambient) &&
          Number.isFinite(message.windSpeed) &&
          ["head", "tail", "cross"].includes(message.windDirection)
        ) {
          environment = {
            ambient: clamp(message.ambient, -20, 45),
            windSpeed: clamp(message.windSpeed, 0, 80),
            windDirection: message.windDirection,
          };
        }
        return;
      }
      if (message.type === "fault") {
        handleFaultCommand(message);
      }
    } catch {
      // Ignore malformed commands.
    }
  };

  const tick = () => {
    const t = performance.now() - start;
    const x = t / 1000;

    if (t >= faultEnd && fault !== "nominal") {
      fault = "nominal";

      send({
        type: "fault-state",
        fault,
        target,
        endMs: t,
      });
    }

    const previousSpeed = actualSpeed;
    const dt = clamp((t - lastTick) / 1000, 0.001, 0.25);

    lastTick = t;

    const targetSpeed = vehicleOn
      ? manual
        ? desiredSpeed
        : 72 + 18 * Math.sin(x / 4)
      : 0;
    const delta = clamp(targetSpeed - actualSpeed, -18 * dt, 12 * dt);
    actualSpeed = clamp(actualSpeed + delta, 0, 150);
    const powered = vehicleOn || actualSpeed > 0 || previousSpeed > 0;
    const energy = updateEnergy(previousSpeed, actualSpeed, dt, {
      ...environment,
      powered,
    });
    const vehicleState = vehicleOn
      ? "Running"
      : actualSpeed > 0
        ? "Stopping"
        : "Off";

    const values = {
      speed: actualSpeed,
      steering: vehicleOn
        ? manual
          ? desiredSteering
          : 12 * Math.sin(x / 2)
        : 0,
      acceleration: energy.acceleration,
      assist: vehicleOn ? 1 : 0,
      battery: energy.battery,
      temperature: energy.temperature,
      range: energy.range,
    };

    // Research-only reference feed.
    // Never used by the driver's monitoring policy.
    if (t - lastTruth >= TRUTH_INTERVAL_MS) {
      send({
        type: "truth",
        values,
        vehicle: {
          state: vehicleState,
          ...environment,
          batteryPower: energy.batteryPower,
          batteryChange: energy.batteryChange,
          temperatureChange: energy.temperatureChange,
          regeneration: energy.regeneration,
          consumption: energy.consumption,
          airflow: energy.airflow,
          aerodynamicForce: energy.aerodynamicForce,
        },
        serverMs: t,
      });

      lastTruth = t;
    }

    for (const [signal, period] of Object.entries(SIGNAL_PERIODS)) {
      if (last[signal] !== undefined && t - last[signal] < period) {
        continue;
      }

      last[signal] = t;

      if (fault === "silence" && target === signal) {
        continue;
      }

      sequences[signal] = (sequences[signal] ?? 0) + 1;

      let sample = {
        signal,
        value: values[signal],
        sourceMs: t,
        sequence: sequences[signal],
      };

      if (fault === "replay" && target === signal && saved[signal]) {
        sample = saved[signal];
      } else {
        saved[signal] = sample;
      }

      const message = {
        type: "sample",
        sample,
        serverMs: t,
      };

      if (fault === "jitter" && target === signal) {
        const handle = setTimeout(() => {
          pending.delete(handle);

          send({
            ...message,
            serverMs: performance.now() - start,
          });
        }, period * DELIVERY_DELAY_FACTOR);

        pending.add(handle);
      } else {
        send(message);
      }
    }
  };

  const timer = setInterval(tick, TICK_INTERVAL_MS);

  const handleClose = () => {
    clearInterval(timer);
    clearInterval(heartbeat);

    for (const handle of pending) {
      clearTimeout(handle);
    }
  };

  socket.on("message", handleMessage);
  socket.on("error", () => socket.terminate());
  socket.on("close", handleClose);
};

webSocketServer.on("connection", handleConnection);

if (!IS_VERCEL) {
  httpServer.listen(PORT, HOST, () => {
    console.log(
      `VehGuard listening on ${HOST}:${PORT} (${PUBLIC_DEMO ? "public demo" : "local research"})`,
    );
  });
}

export default httpServer;
