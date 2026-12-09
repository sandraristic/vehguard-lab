import { makeAutoObservable } from 'mobx';
import { sampleSchema, valid, policies, names, signals } from '../lib/telemetry/model.js';
export class TelemetryStore {
    frames = [];
    recording = false;
    recordingStart = 0;
    lastFrame = -Infinity;
    startRecording() {
        this.frames = [];
        this.recordingStart = performance.now();
        this.lastFrame = -Infinity;
        this.recording = true;
    }
    stopRecording() {
        this.recording = false;
    }
    captureFrame() {
        const time = performance.now();
        if (!this.recording || time - this.lastFrame < 100)
            return;
        if (time - this.recordingStart > 120000) {
            this.stopRecording();
            return;
        }
        this.lastFrame = time;
        this.frames.push({
            elapsed: time - this.recordingStart,
            now: this.now,
            connected: this.connected,
            fault: this.activeFault,
            truth: { ...this.truth },
            snapshot: Object.fromEntries(Object.entries(this.snapshot).map(([key, sample]) => [key, { ...sample }])),
        });
    }
    events = [];
    sessionStart = performance.now();
    eventId = 0;
    lastDecisions = '';
    log(message, kind = 'normal') {
        this.events.push({
            id: ++this.eventId,
            elapsed: performance.now() - this.sessionStart,
            kind,
            message,
        });
        if (this.events.length > 200)
            this.events.shift();
    }
    snapshot = {};
    truth = {};
    received = {};
    connected = false;
    connecting = false;
    pendingFault = false;
    pendingTimer = null;
    now = 0;
    socket = null;
    inbox = [];
    offset = 0;
    clockReady = false;
    activeFault = 'nominal';
    faultTarget = 'speed';
    faultEnd = 0;
    truthMs = 0;
    constructor() {
        makeAutoObservable(this, { socket: false, inbox: false, enqueue: false });
    }
    connect() {
        if (this.socket && this.socket.readyState < 2)
            return;
        this.connecting = true;
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = process.env.NODE_ENV === 'development' ? `${window.location.hostname}:8787` : window.location.host;
        const ws = new WebSocket(`${protocol}//${host}/ws`);
        this.socket = ws;
        ws.onopen = () => { if (this.socket === ws)
            this.open(); };
        ws.onmessage = event => {
            if (this.socket === ws)
                this.enqueue(event.data);
        };
        ws.onclose = () => {
            if (this.socket === ws)
                this.closed();
        };
    }
    open() {
        this.inbox = [];
        this.snapshot = {};
        this.truth = {};
        this.received = {};
        this.clockReady = false;
        this.connected = true;
        this.connecting = false;
        this.activeFault = 'nominal';
        this.now = 0;
        this.lastDecisions = '';
        this.log('Simulator connected');
    }
    enqueue(raw) {
        this.inbox.push({ raw, arrival: performance.now() });
    }
    flushInbox() {
        const batch = this.inbox;
        this.inbox = [];
        for (const { raw, arrival } of batch)
            this.receive(raw, arrival);
    }
    receive(raw, local) {
        try {
            const m = JSON.parse(raw);
            if (m.type === 'fault-state') {
                this.clearPending();
                this.log(m.fault === 'nominal' ? 'Fault interval ended' : `Fault started: ${m.fault} · ${signals[m.target]?.label ?? m.target}`, m.fault === 'nominal' ? 'normal' : 'fault');
                this.activeFault = m.fault;
                this.faultTarget = m.target;
                this.faultEnd = m.endMs;
                return;
            }
            if (!Number.isFinite(m.serverMs))
                return;
            if (!this.clockReady) {
                this.offset = local - m.serverMs;
                this.clockReady = true;
            }
            this.now = local - this.offset;
            if (m.type === 'truth') {
                this.truth = m.values;
                this.truthMs = m.serverMs;
                return;
            }
            const parsed = sampleSchema.safeParse(m.sample);
            if (!parsed.success)
                return;
            this.snapshot = { ...this.snapshot, [parsed.data.signal]: parsed.data };
            this.received = { ...this.received, [parsed.data.signal]: this.now };
        }
        catch { /* Ignore malformed messages. */ }
    }
    closed() {
        this.flushInbox();
        this.connecting = false;
        this.clearPending();
        this.connected = false;
        this.log('Simulator disconnected', 'fault');
    }
    tick() {
        // One observable transaction per tick; preserve all source and arrival timestamps.
        this.flushInbox();
        if (this.clockReady)
            this.now = performance.now() - this.offset;
        this.captureFrame();
        const sample = this.snapshot[this.faultTarget];
        const decisions = policies.map(policy => valid(policy, sample, this.now, this.connected, 1500));
        const signature = `${this.faultTarget}:${decisions.join(',')}`;
        if (signature !== this.lastDecisions && sample) {
            this.lastDecisions = signature;
            this.log(`${signals[this.faultTarget].label}: ${policies.map((policy, i) => `${names[policy]} ${decisions[i] ? 'accepted' : 'unavailable'}`).join(' · ')}`, decisions.every(Boolean) ? 'normal' : 'fault');
        }
    }
    drive(manual, speed, steering) {
        if (this.socket?.readyState === 1) {
            this.socket.send(JSON.stringify({ type: 'drive', manual, speed, steering }));
        }
    }
    faultTimeout() {
        this.clearPending();
        this.log('No scenario acknowledgement received', 'fault');
    }
    clearPending() {
        if (this.pendingTimer !== null)
            clearTimeout(this.pendingTimer);
        this.pendingTimer = null;
        this.pendingFault = false;
    }
    inject(fault, target, durationMs = 4000) {
        if (this.socket?.readyState !== 1 || this.pendingFault || this.activeFault !== 'nominal')
            return;
        this.pendingFault = true;
        this.pendingTimer = setTimeout(() => this.faultTimeout(), 5000);
        this.socket.send(JSON.stringify({ type: 'fault', fault, target, durationMs }));
    }
}
