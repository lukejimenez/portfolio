// Sketch & Repeat (v7), ported from Processing (Java) to plain JavaScript.
//
// This file holds all of the logic (doodles, normalization, playback,
// transformations, limits) with no p5 or DOM dependency, so it can be tested
// on its own. The pen hardware layer (tendon mapping, serial/motor commands)
// from the original sketch is intentionally not included: in the browser the
// "pen" is just the red tip drawn on the canvas.

import { STAMP_POINTS } from "./stampPoints.js";

// ===== Coordinate system (grid units, matching the original) =====
export const GRID_MIN = -12.5;
export const GRID_MAX = 12.5;
const MIN_DIST = 0.2; // min spacing between recorded points, in grid space
const MAX_FLOAT = Number.MAX_VALUE;

const radians = (deg) => (deg * Math.PI) / 180;
const constrain = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const lerp = (a, b, t) => a + (b - a) * t;
const mapRange = (v, a1, a2, b1, b2) => b1 + ((v - a1) * (b2 - b1)) / (a2 - a1);

// ---------------------------
// Minimal PVector
// ---------------------------
export class Vec {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
  copy() {
    return new Vec(this.x, this.y, this.z);
  }
  mult(s) {
    this.x *= s;
    this.y *= s;
    this.z *= s;
    return this;
  }
  // 2D rotation about z, like PVector.rotate
  rotate(theta) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const x = this.x;
    this.x = x * c - this.y * s;
    this.y = x * s + this.y * c;
    return this;
  }
  dist(o) {
    return Math.hypot(this.x - o.x, this.y - o.y, this.z - o.z);
  }
  static lerp(a, b, t) {
    return new Vec(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t));
  }
}

// ---------------------------
// Timed drawing point
// ---------------------------
export class TimedPoint {
  constructor(pos, time = 0) {
    this.pos = pos.copy();
    this.time = time;
  }
}

const easeSymmetrical = (t, k) => Math.pow((1 - Math.cos(Math.PI * t)) / 2, k);

// ---------------------------
// Stroke (a single stroke)
// ---------------------------
export class Stroke {
  constructor() {
    this.points = [];
    this.isTransition = false;
  }

  // Jump transition stroke between two points (parabolic lift of height h)
  static transition(start, end, height = 3) {
    const s = new Stroke();
    s.isTransition = true;
    s._buildTransition(start, end, height);
    return s;
  }

  getDuration() {
    if (this.points.length === 0) return 0;
    return Math.trunc(this.points[this.points.length - 1].time);
  }
  getCount() {
    return this.points.length;
  }
  getPointAtIndex(i) {
    return i < 0 || i >= this.points.length ? null : this.points[i];
  }
  getAllPoints() {
    return [...this.points];
  }
  getLastPoint() {
    return this.points.length ? this.points[this.points.length - 1].pos : null;
  }
  getFirstPoint() {
    return this.points.length ? this.points[0].pos : null;
  }
  addPoint(p) {
    if (p) this.points.push(p);
  }
  setPoints(p) {
    if (p) this.points = [...p];
  }
  copy() {
    const c = new Stroke();
    c.isTransition = this.isTransition;
    for (const tp of this.points) c.points.push(new TimedPoint(tp.pos, tp.time));
    return c;
  }

  _buildTransition(start, end, h) {
    const transitionTime = start.dist(end) * 20 + 50;
    const steps = 30;
    for (let i = 1; i <= steps; i++) {
      const t = i / (steps + 1);
      const easedT = easeSymmetrical(t, 2);
      const x = lerp(start.x, end.x, easedT);
      const y = lerp(start.y, end.y, easedT);
      const baseZ = lerp(start.z, end.z, easedT);
      const sharpness = 3.0;
      const raw = Math.pow(t, sharpness) * Math.pow(1 - t, sharpness);
      const maxVal = Math.pow(0.5, sharpness) * Math.pow(0.5, sharpness);
      const lift = (raw / maxVal) * h;
      this.points.push(new TimedPoint(new Vec(x, y, baseZ - lift), t * transitionTime));
    }
    this.points.push(new TimedPoint(end, transitionTime));
  }
}

// ---------------------------
// Doodle (collection of strokes)
// ---------------------------
export class Doodle {
  constructor() {
    this.strokes = [];
  }
  addDrawingStroke() {
    const s = new Stroke();
    this.strokes.push(s);
    return s;
  }
  addPoint(p) {
    if (!p) return;
    if (this.strokes.length === 0) this.strokes.push(new Stroke());
    this.strokes[this.strokes.length - 1].addPoint(p);
  }
  getCount() {
    return this.strokes.reduce((n, s) => n + s.getCount(), 0);
  }
  getStrokeCount() {
    return this.strokes.length;
  }
  getStroke(i) {
    return i < 0 || i >= this.strokes.length ? null : this.strokes[i];
  }
  getLastStroke() {
    return this.strokes.length ? this.strokes[this.strokes.length - 1] : null;
  }
  copy() {
    const c = new Doodle();
    for (const s of this.strokes) c.strokes.push(s.copy());
    return c;
  }
}

// ---------------------------
// Default presets
// ---------------------------
function createLine() {
  const d = new Doodle();
  const a = new Vec(-6, 0);
  const b = new Vec(6, 0);
  d.addPoint(new TimedPoint(a, 0));
  d.addPoint(new TimedPoint(b, 75));
  d.addPoint(new TimedPoint(a, 150));
  return d;
}

function createTriangle() {
  const d = new Doodle();
  const pts = [
    new Vec(0.0, 5.8923),
    new Vec(6, -4.5),
    new Vec(-6, -4.5),
    new Vec(0.0, 5.8923), // back to the start
  ];
  pts.forEach((p, i) => d.addPoint(new TimedPoint(p, i * 50)));
  return d;
}

function createCircle() {
  const d = new Doodle();
  for (let i = 0; i < 19; i++) {
    const a = radians(i * 20);
    d.addPoint(new TimedPoint(new Vec(6 * Math.cos(a), 6 * Math.sin(a)), i * 10));
  }
  return d;
}

function createStamp() {
  const d = new Doodle();
  STAMP_POINTS.forEach(([x, y], i) => d.addPoint(new TimedPoint(new Vec(x, y), i * 30)));
  return d;
}

// ---------------------------
// Normalization ("motion smoothing"): resample each stroke to a constant speed
// ---------------------------
function normalizeSegment(seg, targetSpeed, easingFactor) {
  if (seg.length === 0) return [];
  const out = [];

  let totalLength = 0;
  const segLengths = [];
  for (let j = 0; j < seg.length - 1; j++) {
    const l = seg[j].pos.dist(seg[j + 1].pos);
    segLengths.push(l);
    totalLength += l;
  }
  if (totalLength === 0) {
    out.push(new TimedPoint(seg[0].pos, seg[0].time));
    return out;
  }

  const newCount = Math.max(Math.trunc(totalLength * 4), 2);
  const totalTime = totalLength / targetSpeed;
  const timePerPoint = totalTime / (newCount - 1);

  for (let k = 0; k < newCount; k++) {
    const alpha = k / (newCount - 1);
    const easedAlpha = (1 - Math.cos(Math.PI * alpha)) / 2;
    const distanceAlpha = lerp(alpha, easedAlpha, easingFactor);
    const targetDist = distanceAlpha * totalLength;
    const time = seg[0].time + k * timePerPoint;

    let accum = 0;
    let segIdx = 0;
    while (segIdx < segLengths.length && accum + segLengths[segIdx] < targetDist) {
      accum += segLengths[segIdx];
      segIdx++;
    }
    segIdx = Math.min(segIdx, segLengths.length - 1);
    const remain = targetDist - accum;
    const t = segLengths[segIdx] === 0 ? 0 : constrain(remain / segLengths[segIdx], 0, 1);

    out.push(new TimedPoint(Vec.lerp(seg[segIdx].pos, seg[segIdx + 1].pos, t), time));
  }
  return out;
}

function getNormalizedDoodle(d, targetSpeed, easingFactor) {
  const nd = new Doodle();
  for (let i = 0; i < d.getStrokeCount(); i++) {
    const ns = nd.addDrawingStroke();
    ns.setPoints(normalizeSegment(d.getStroke(i).getAllPoints(), targetSpeed, easingFactor));
  }
  return nd;
}

// ---------------------------
// Playback manager
// ---------------------------
const IDLE = "IDLE";
const PLAYING = "PLAYING";
const PAUSED = "PAUSED";

export class PlaybackManager {
  constructor(now) {
    this.now = now;

    // state
    this.currentStrokeIndex = 0;
    this.currentPointIndex = 0;
    this.strokeStartTime = 0;
    this.state = IDLE;
    this.pauseStartTime = 0;
    this.lastPoint = new Vec(0, 0); // last (transformed) tip position

    // transition state
    this.transitionStroke = null;
    this.isPlayingTransition = false;
    this.transitionTargetIndex = 0;

    // settings
    this.replaySpeed = 1.0;
    this.normalizedTargetSpeed = 0.05; // grid units / ms at replaySpeed 1.0
    this.angle = 0;
    this.size = 1.0;
    this.useNormalized = true; // "motion smoothing"
    this.easingFactor = 0.05;
    this.transitionGapThreshold = 0.5; // closer than this and the pen doesn't "jump"

    // computed limits
    this.maxSize = MAX_FLOAT;
    this.minAngle = -180;
    this.maxAngle = 180;

    this.doodleOriginal = null;
    this.doodleNormalized = null;
  }

  // ----- public API -----
  play(d) {
    if (!d || d.getCount() === 0) return;
    this.state = PLAYING;
    this.reset();
    this.startReturnToStart(0);
  }

  pause() {
    if (this.state === PLAYING) {
      this.state = PAUSED;
      this.pauseStartTime = this.now();
    }
  }

  resume() {
    if (!this.getCurrentDoodle()) return;
    if (this.state === PLAYING) return;

    if (this.state === IDLE) {
      this.state = PLAYING;
      this.startReturnToStart(0);
    } else if (this.state === PAUSED) {
      if (this.currentPointIndex === 0 && this.currentStrokeIndex === 0) {
        this.strokeStartTime = this.now();
      } else {
        this.strokeStartTime += this.now() - this.pauseStartTime;
      }
      this.state = PLAYING;
    }
  }

  togglePauseResume() {
    if (this.state === PLAYING) this.pause();
    else this.resume();
  }

  clear(d) {
    this.makeIdle();
    this.setDoodle(d);
    this.size = 1.0;
    this.angle = 0;
  }

  makeIdle() {
    this.state = IDLE;
  }

  setDoodle(d) {
    if (!d) return;
    this.doodleOriginal = d;
    this.doodleNormalized = getNormalizedDoodle(d, this.normalizedTargetSpeed, this.easingFactor);
    this.computeLimits();
  }

  computeLimits() {
    this.maxSize = this.computeMaxSize();
    this.computeMaxAngles();
  }

  computeMaxSize() {
    const d = this.getCurrentDoodle();
    if (!d) return MAX_FLOAT;
    let maxExtent = 0;
    for (let i = 0; i < d.getStrokeCount(); i++) {
      const s = d.getStroke(i);
      for (let j = 0; j < s.getCount(); j++) {
        const p = this.applyAngle(s.getPointAtIndex(j).pos);
        maxExtent = Math.max(maxExtent, Math.abs(p.x), Math.abs(p.y));
      }
    }
    if (maxExtent === 0) return 2.0;
    return 12.5 / maxExtent;
  }

  computeMaxAngles() {
    this.maxAngle = 0;
    for (let a = this.angle; a <= 180; a++) {
      if (this.allPointsFit(this.size, a)) this.maxAngle = a;
      else break;
    }
    this.minAngle = 0;
    for (let a = this.angle; a >= -180; a--) {
      if (this.allPointsFit(this.size, a)) this.minAngle = a;
      else break;
    }
  }

  allPointsFit(testSize, testAngle) {
    const d = this.getCurrentDoodle();
    if (!d) return true;
    const a = radians(-testAngle);
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    for (let i = 0; i < d.getStrokeCount(); i++) {
      const s = d.getStroke(i);
      for (let j = 0; j < s.getCount(); j++) {
        const p = s.getPointAtIndex(j).pos;
        const x = p.x * testSize;
        const y = p.y * testSize;
        const xr = x * cosA - y * sinA;
        const yr = x * sinA + y * cosA;
        if (Math.abs(xr) > 12.5 || Math.abs(yr) > 12.5) return false;
      }
    }
    return true;
  }

  setReplaySpeed(speed) {
    const oldSpeed = this.replaySpeed;
    this.replaySpeed = Math.max(0.01, speed);
    if (this.isPlayingTransition) return; // transitions ignore speed
    const rawElapsed = this.now() - this.strokeStartTime;
    const scaledElapsed = rawElapsed * oldSpeed;
    this.strokeStartTime = Math.trunc(this.now() - scaledElapsed / this.replaySpeed);
  }

  setAngle(a) {
    this.angle = constrain(Math.round(a), this.minAngle, this.maxAngle);
    this.maxSize = this.computeMaxSize();
    if (this.state === PAUSED) this.state = IDLE;
  }

  setSize(s) {
    this.size = constrain(s, 0.01, this.maxSize);
    this.computeMaxAngles();
    if (this.state === PAUSED) this.state = IDLE;
  }

  swapUseNormalized() {
    this.useNormalized = !this.useNormalized;
    this.resetAndReturn();
  }

  reset() {
    this.currentStrokeIndex = 0;
    this.currentPointIndex = 0;
    this.isPlayingTransition = false;
    this.transitionStroke = null;
    this.transitionTargetIndex = 0;
    this.strokeStartTime = this.now();
  }

  resetAndReturn() {
    this.reset();
    this.startReturnToStart(5);
  }

  isPlaying() {
    return this.state === PLAYING;
  }
  isPaused() {
    return this.state === PAUSED;
  }
  isIdle() {
    return this.state === IDLE;
  }

  // ----- main update: call every frame; returns the current tip location -----
  update() {
    if (this.state !== PLAYING) return this.lastPoint;

    if (this.isPlayingTransition) {
      const sendingPt = this.updateTransition();
      if (sendingPt) this.lastPoint = this.applyTransformations(sendingPt);
      return this.lastPoint;
    }

    const doodle = this.getCurrentDoodle();
    if (!doodle || doodle.getStrokeCount() === 0) return this.lastPoint;

    const stroke = doodle.getStroke(this.currentStrokeIndex);
    if (!stroke || stroke.getCount() === 0) {
      this.advanceStroke(doodle);
      return this.lastPoint;
    }

    const elapsed = this.computeElapsed();
    const tp = this.findPointForElapsed(stroke, elapsed);
    if (!tp) return this.lastPoint;

    this.lastPoint = this.applyTransformations(tp.pos);

    if (elapsed >= stroke.getDuration()) this.advanceStroke(doodle);

    return this.lastPoint;
  }

  // ----- stroke advancement -----
  advanceStroke(doodle) {
    let nextIndex = this.currentStrokeIndex + 1;
    if (nextIndex >= doodle.getStrokeCount()) nextIndex = 0;

    const currentStroke = doodle.getStroke(this.currentStrokeIndex);
    const endPos = currentStroke.getLastPoint();
    const startPos = doodle.getStroke(nextIndex).getFirstPoint();

    if (endPos.dist(startPos) > this.transitionGapThreshold) {
      this.transitionTargetIndex = nextIndex;
      this.startTransition(endPos, startPos);
    } else {
      this.currentStrokeIndex = nextIndex;
      this.currentPointIndex = 0;
      this.strokeStartTime =
        this.strokeStartTime + Math.trunc(currentStroke.getDuration() / this.replaySpeed);
    }
  }

  // ----- transitions (handled in grid space, transformed in update()) -----
  startTransition(from, dest) {
    this.transitionStroke = Stroke.transition(from, dest);
    this.isPlayingTransition = true;
    this.currentPointIndex = 0;
    this.strokeStartTime = this.now();
  }

  startReturnToStart(h) {
    const d = this.getCurrentDoodle();
    if (!d) return;
    const first = d.getStroke(0);
    const dest = first && first.getPointAtIndex(0) ? first.getPointAtIndex(0).pos : null;
    if (!dest) return;

    // lastPoint is post-transformation; undo it to get the matching grid point
    const lastPointGrid = this.undoTransformations(this.lastPoint);
    if (lastPointGrid.dist(dest) < this.transitionGapThreshold) return;

    this.transitionStroke = Stroke.transition(lastPointGrid, dest, h);
    this.isPlayingTransition = true;
    this.currentPointIndex = 0;
    this.strokeStartTime = this.now();
  }

  updateTransition() {
    if (!this.transitionStroke) {
      this.finishTransition();
      return null;
    }
    const elapsed = this.now() - this.strokeStartTime;
    const tp = this.findPointForElapsed(this.transitionStroke, elapsed);
    if (elapsed >= this.transitionStroke.getDuration()) this.finishTransition();
    return tp ? tp.pos : null;
  }

  finishTransition() {
    this.isPlayingTransition = false;
    this.transitionStroke = null;
    this.currentStrokeIndex = this.transitionTargetIndex;
    this.currentPointIndex = 0;
    this.transitionTargetIndex = 0;
    this.strokeStartTime = this.now();
  }

  // ----- time / point helpers -----
  computeElapsed() {
    return (this.now() - this.strokeStartTime) * this.replaySpeed;
  }

  findPointForElapsed(stroke, elapsed) {
    let result = null;
    for (let i = this.currentPointIndex; i < stroke.getCount(); i++) {
      const tp = stroke.getPointAtIndex(i);
      if (tp.time <= elapsed) {
        result = tp;
        this.currentPointIndex = i;
      } else {
        break;
      }
    }
    if (!result && stroke.getCount() > 0) result = stroke.getPointAtIndex(0);
    return result;
  }

  getCurrentDoodle() {
    return this.useNormalized ? this.doodleNormalized : this.doodleOriginal;
  }

  applyTransformations(original) {
    return original.copy().mult(this.size).rotate(radians(-this.angle));
  }
  applyAngle(original) {
    return original.copy().rotate(radians(-this.angle));
  }
  undoTransformations(transformed) {
    return transformed.copy().mult(1 / this.size).rotate(radians(this.angle));
  }
}

// ---------------------------
// Coordinate conversions (square = the drawing area, `size` px on a side)
// ---------------------------
export function toSquareFromGrid(p, size) {
  return { x: mapRange(p.x, GRID_MIN, GRID_MAX, 0, size), y: mapRange(p.y, GRID_MAX, GRID_MIN, 0, size) };
}

// Returns a grid position, or null if (x, y) is outside the drawing square.
export function toGridFromSquare(x, y, size) {
  const gx = mapRange(x, 0, size, GRID_MIN, GRID_MAX);
  const gy = mapRange(y, 0, size, GRID_MAX, GRID_MIN);
  if (gx < GRID_MIN || gx > GRID_MAX || gy < GRID_MIN || gy > GRID_MAX) return null;
  return new Vec(gx, gy);
}

// ---------------------------
// The app: the original sketch's main tab (state, input, handlers)
// ---------------------------
export const NUM_PRESETS = 8;
const DRAWING = "DRAWING";
const PLAYBACK = "PLAYBACK";
const DORMANT = "DORMANT";

export class SketchAndRepeatApp {
  constructor(now = () => performance.now()) {
    this.now = now;
    this.systemState = DORMANT;
    this.strokeStartMillis = 0;
    this.listeners = new Set();

    // 0-3 are empty custom slots; 4-7 are the defaults (line, triangle, circle, cat)
    this.presets = [new Doodle(), new Doodle(), new Doodle(), new Doodle(), createLine(), createTriangle(), createCircle(), createStamp()];
    this.selectedPreset = 0;
    this.currentDoodle = this.presets[0].copy();

    this.playback = new PlaybackManager(now);
    this.playback.setDoodle(this.currentDoodle);
  }

  // UI components subscribe to hear about user-driven state changes
  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit() {
    this.listeners.forEach((fn) => fn());
  }

  getUIState() {
    const pm = this.playback;
    return {
      playing: pm.isPlaying(),
      paused: pm.isPaused(),
      useNormalized: pm.useNormalized,
      speed: pm.replaySpeed,
      size: pm.size,
      maxSize: Math.max(0.1, Math.min(2.0, pm.maxSize)),
      angle: pm.angle,
      minAngle: pm.minAngle,
      maxAngle: pm.maxAngle,
      selectedPreset: this.selectedPreset,
      isEmpty: this.currentDoodle.getCount() === 0,
      drawing: this.systemState === DRAWING,
    };
  }

  // every frame; returns the latest tip position
  update() {
    return this.playback.update();
  }

  // ----- pointer input (grid positions, or null when outside the square) -----
  pointerDown(grid) {
    if (!grid) return;
    this.systemState = DRAWING;
    this.strokeStartMillis = this.now();
    this.playback.pause();
    this.currentDoodle.addDrawingStroke();
    this.appendGridPos(grid);
    this.emit();
  }

  pointerMove(grid) {
    if (this.systemState !== DRAWING) return;
    if (!grid) {
      // dragged out of bounds: end the stroke
      this.playback.setDoodle(this.currentDoodle);
      this.systemState = DORMANT;
      this.emit();
      return;
    }
    this.appendGridPos(grid);
  }

  pointerUp() {
    if (this.systemState === DRAWING) {
      this.playback.setDoodle(this.currentDoodle);
      this.systemState = DORMANT;
      this.emit();
    }
  }

  appendGridPos(grid) {
    const t = this.now() - this.strokeStartMillis;
    const last = this.currentDoodle.getLastStroke().getLastPoint();
    if (last && grid.dist(last) < MIN_DIST) return;
    this.currentDoodle.addPoint(new TimedPoint(this.playback.undoTransformations(grid), t));
  }

  // ----- UI handlers -----
  handleTogglePlayback() {
    if (this.systemState !== PLAYBACK) {
      if (this.currentDoodle.getCount() === 0) return; // nothing to play
      this.playback.play(this.currentDoodle);
      this.systemState = PLAYBACK;
    } else {
      this.playback.togglePauseResume();
    }
    this.emit();
  }

  handleClear() {
    this.currentDoodle = new Doodle();
    this.playback.clear(this.currentDoodle);
    this.systemState = DORMANT;
    this.emit();
  }

  handleNormalize() {
    this.playback.swapUseNormalized();
    this.emit();
  }

  setReplaySpeed(v) {
    this.playback.setReplaySpeed(v);
    this.emit();
  }

  setAngle(a) {
    this.playback.setAngle(a);
    this.emit();
  }

  setSize(s) {
    this.playback.setSize(s);
    this.emit();
  }

  selectPreset(i) {
    this.playback.makeIdle();
    this.currentDoodle = this.presets[i].copy();
    this.selectedPreset = i;
    this.playback.setDoodle(this.currentDoodle);
    this.systemState = DORMANT;
    this.emit();
  }

  // Saves the current doodle into the selected custom slot. Returns the slot
  // index, or null if the selected preset is a (read-only) default.
  save() {
    if (this.selectedPreset >= 4 && this.selectedPreset < NUM_PRESETS) return null;
    this.presets[this.selectedPreset] = this.currentDoodle;
    return this.selectedPreset;
  }
}
