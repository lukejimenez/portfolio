// Triangular torus slice (v3), ported from Processing (Java) to plain JavaScript.
//
// A triangle in the XY plane is swept around an axis (also in the z = 0 plane)
// by an angle theta, which carries a tip point out to a target. The three edge
// arc lengths are the tendon lengths, and the set of targets whose tendon
// lengths stay within the motor limits is the pen's reachable workspace.
//
// This file is pure math (no p5, no DOM) so it can be tested on its own.
// Vectors are plain [x, y, z] arrays. All units are mm.

import quickhull from "quickhull3d";

// ===== Geometry & hardware constants (same as the sketch) =====
const SIDE = 10;
const R = SIDE / Math.sqrt(3); // centre -> vertex
const r = SIDE / (2 * Math.sqrt(3)); // centre -> side
export const TRI = [
  [0, R, 0],
  [-SIDE / 2, -r, 0],
  [SIDE / 2, -r, 0],
];
export const TIP_LENGTH = 13.0;
export const SPOOL_DIAMETER = 14.0;
export const SWEEP_STEPS = 72;

const EPS = 1e-9;

// ===== vector helpers =====
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mag = (a) => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function faceNormal(a, b, c) {
  const n = cross(sub(b, a), sub(c, a));
  const m = mag(n);
  if (m === 0) return [0, 0, 1];
  return mul(n, 1 / m);
}

// distance from point p to the line through a1 -> a2
function distancePointLine(p, a1, a2) {
  const ap = sub(p, a1);
  const ab = sub(a2, a1);
  const abLen = mag(ab);
  if (abLen === 0) return mag(ap);
  const abNorm = mul(ab, 1 / abLen);
  return mag(sub(ap, mul(abNorm, dot(ap, abNorm))));
}

// rotate p about the line through axisPoint with unit direction axisDir (Rodrigues)
export function rotateAroundAxis(p, axisPoint, axisDir, ang) {
  const v = sub(p, axisPoint);
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const term1 = mul(v, c);
  const term2 = mul(cross(axisDir, v), s);
  const term3 = mul(axisDir, dot(axisDir, v) * (1 - c));
  return add(axisPoint, add(add(term1, term2), term3));
}

// ===== does the (infinite) axis line cross the triangle? =====
function pointInTriangle(p, a, b, c) {
  const sign = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function axisIntersectsTriangle(P1, P2) {
  const d = sub(P2, P1);
  for (let i = 0; i < 3; i++) {
    const v1 = TRI[i];
    const v2 = TRI[(i + 1) % 3];
    const e = sub(v2, v1);
    const det = d[0] * e[1] - d[1] * e[0];
    if (Math.abs(det) > 1e-6) {
      const diff = sub(v1, P1);
      const u = (diff[0] * d[1] - diff[1] * d[0]) / det;
      if (u >= 0 && u <= 1) return true;
    }
  }
  return pointInTriangle(P1, TRI[0], TRI[1], TRI[2]);
}

// ===== solver =====
// Finds the axis (in z = 0) and angle that rotate S onto target.
// Returns { A, u, theta } or null when there is no valid solution.
function solvePointRotation(S, target) {
  const d = sub(target, S);

  // same XY projection but different Z: impossible with an axis in z = 0
  if (Math.abs(d[0]) < EPS && Math.abs(d[1]) < EPS) {
    if (Math.abs(d[2]) < EPS) return { A: [0, 0, 0], u: [1, 0, 0], theta: 0 }; // trivial
    return null;
  }

  // axis direction: in the XY plane, perpendicular to the projection of (target - S)
  let u = [-d[1], d[0], 0];
  if (mag(u) < EPS) return null;
  u = mul(u, 1 / mag(u));
  if (u[0] < -EPS || (Math.abs(u[0]) < EPS && u[1] < 0)) u = mul(u, -1); // canonical sign

  // two linear equations for the axis point A = (Ax, Ay, 0)
  const e = dot(u, S);
  const rhs = (dot(target, target) - dot(S, S)) * 0.5;
  const det = u[0] * d[1] - u[1] * d[0];
  if (Math.abs(det) < 1e-10) return null;

  const Ax = (e * d[1] - u[1] * rhs) / det;
  const Ay = (u[0] * rhs - e * d[0]) / det;
  const A = [Ax, Ay, 0];

  const v = sub(S, A);
  const w = sub(target, A);
  const theta = Math.atan2(dot(u, cross(v, w)), dot(v, w));

  // verify by rotating S about (A, u, theta)
  const err = mag(sub(rotateAroundAxis(S, A, u, theta), target));
  if (!(err < 1e-4)) return null;

  // an axis that cuts through the triangle isn't a valid sweep
  if (axisIntersectsTriangle(A, add(A, u))) return null;

  return { A, u, theta };
}

// Tries the tip along +n0, then (like the sketch) flipped to -n0.
export function findAxisAndTheta(target) {
  const C = [0, 0, 0]; // the sketch's centroidOfTriangle() returns the origin
  const n0 = faceNormal(TRI[0], TRI[1], TRI[2]);
  return (
    solvePointRotation(add(C, mul(n0, TIP_LENGTH)), target) ||
    solvePointRotation(add(C, mul(n0, -TIP_LENGTH)), target)
  );
}

// How the tip gets to a target: a sweep about an axis, or (for points exactly
// on the pen's axis) a straight extension where all three tendons lengthen
// equally. Returns null if neither applies.
export function findMotion(target) {
  const sol = findAxisAndTheta(target);
  if (sol) return sol;
  if (target[0] === 0 && target[1] === 0 && target[2] > TIP_LENGTH) {
    return { straight: true, length: target[2] - TIP_LENGTH, theta: 0 };
  }
  return null;
}

// ===== tendons / motors =====
export const arcLengthToMotorPosition = (arcLength) => (arcLength * 360) / (Math.PI * SPOOL_DIAMETER) - 10;

// arc length each triangle vertex travels for a given solution
export function arcLengths(sol) {
  if (sol.straight) return [sol.length, sol.length, sol.length];
  const P2 = add(sol.A, sol.u);
  return TRI.map((p) => distancePointLine(p, sol.A, P2) * Math.abs(sol.theta));
}

// Tendon lengths for a target (the three edge arc lengths), or zeros if the
// target needs a sweep of 90 degrees or more / has no solution.
export function getTendonLengths(pos) {
  const sol = findAxisAndTheta(pos);
  let arcLens = [0, 0, 0];
  if (sol && Math.abs(sol.theta) < Math.PI / 2) {
    arcLens = arcLengths(sol); // enforce a 90 degree limit
  } else if (!sol && pos[0] === 0 && pos[1] === 0 && pos[2] > TIP_LENGTH) {
    arcLens = [pos[2] - TIP_LENGTH, pos[2] - TIP_LENGTH, pos[2] - TIP_LENGTH]; // straight ahead
  }
  return arcLens;
}

// motor positions for a set of tendon lengths, or null if any is out of range
export function getMotorPositions(tendonLengths) {
  const m = tendonLengths.map(arcLengthToMotorPosition);
  if (m.some((v) => v < 10 || v > 310)) return null;
  return m;
}

export const isReachable = (point) => getMotorPositions(getTendonLengths(point)) !== null;

// ===== reachable workspace (spherical sampling, same as the sketch) =====
// Returns a flat Float64Array of x, y, z triples.
export function findReachablePointsSpherical() {
  const rMin = 5;
  const rMax = 70;
  const rStep = 3;
  const numPhi = 72;
  let numTheta = 144;
  let total = numPhi * numTheta;
  if (total % 3 !== 0) total += 3 - (total % 3);
  numTheta = total / numPhi;

  const out = [];
  for (let rad = rMin; rad <= rMax; rad += rStep) {
    for (let i = 0; i < numPhi; i++) {
      const u = -1 + 2 * (i / (numPhi - 1)); // uniform in cos(phi)
      for (let j = 0; j < numTheta; j++) {
        const theta = (j / numTheta) * 2 * Math.PI;
        const x = rad * Math.sqrt(1 - u * u) * Math.cos(theta);
        const y = rad * Math.sqrt(1 - u * u) * Math.sin(theta);
        const z = rad * u;
        const p = [x, y, z];
        if (z > 10 && isReachable(p)) out.push(x, y, z);
      }
    }
  }
  return Float64Array.from(out);
}

// ===== convex hull of the workspace =====
// Returns polygons (arrays of indices into `points`), merged like QuickHull3D's getFaces().
export function buildHullFaces(points) {
  const pts = [];
  for (let i = 0; i < points.length; i += 3) pts.push([points[i], points[i + 1], points[i + 2]]);
  return quickhull(pts, { skipTriangulation: true });
}

// ===== the swept slice for one target =====
// HSB (h in degrees; s, b in 0-100) -> [r, g, b] in 0-255, like Processing's HSB colour mode
export function hsbToRgb(h, s, b) {
  const hh = (((h % 360) + 360) % 360) / 60;
  const sat = s / 100;
  const val = b / 100;
  const i = Math.floor(hh);
  const f = hh - i;
  const p = val * (1 - sat);
  const q = val * (1 - sat * f);
  const t = val * (1 - sat * (1 - f));
  const [rr, gg, bb] = [
    [val, t, p],
    [q, val, p],
    [p, val, t],
    [p, q, val],
    [t, p, val],
    [val, p, q],
  ][i % 6];
  return [Math.round(rr * 255), Math.round(gg * 255), Math.round(bb * 255)];
}

// Triangles (with flat normals and colours) for the swept surface and its two
// caps, plus the tip line from the end cap. Same construction as drawTendons().
export function buildSweep(sol, steps = SWEEP_STEPS) {
  const hueBase = 210;

  const sweep = [];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    if (sol.straight) {
      sweep.push(TRI.map((p) => [p[0], p[1], p[2] + f * sol.length])); // straight extrusion along +z
    } else {
      sweep.push(TRI.map((p) => rotateAroundAxis(p, sol.A, sol.u, f * sol.theta)));
    }
  }

  const tris = [];
  const push = (v0, v1, v2, hsb) => tris.push({ v: [v0, v1, v2], n: faceNormal(v0, v1, v2), rgb: hsbToRgb(...hsb) });

  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < 3; j++) {
      const jNext = (j + 1) % 3;
      const v0 = sweep[i][j];
      const v1 = sweep[i][jNext];
      const v2 = sweep[i + 1][jNext];
      const v3 = sweep[i + 1][j];
      const hsb = [hueBase + j * 30 + (i / steps) * 40, 60, 90];
      push(v0, v1, v2, hsb);
      push(v0, v2, v3, hsb);
    }
  }

  // start cap
  push(sweep[0][0], sweep[0][1], sweep[0][2], [hueBase + 180, 40, 92]);
  // end cap, reversed winding so it faces outward
  push(sweep[steps][0], sweep[steps][2], sweep[steps][1], [hueBase + 200, 48, 85]);

  // tip line from the end cap's centre along its normal
  const [aCap, bCap, cCap] = sweep[steps];
  const centroid = mul(add(add(aCap, bCap), cCap), 1 / 3);
  const nCap = faceNormal(aCap, bCap, cCap);
  const tipEnd = add(centroid, mul(nCap, TIP_LENGTH));

  return { tris, tip: { from: centroid, to: tipEnd } };
}

// ===== camera (matches Processing's default P3D camera) =====
// Scene transform in the sketch: translate(centre), scale(zoom), rotateX, rotateY.
// The web version adds one more step, translate(-pivot), so the view orbits
// around `view.pivot` (the middle of the workspace) rather than the world
// origin (the base of the pen tip).

// the middle of the bounding box of the workspace points
export function workspaceCenter(points) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], points[i + k]);
      hi[k] = Math.max(hi[k], points[i + k]);
    }
  }
  return [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
}
export const REFERENCE_HEIGHT = 700; // the original window was 1000 x 700

export function cameraFor(height) {
  const fov = Math.PI / 3;
  const camZ = height / 2 / Math.tan(fov / 2);
  return { fov, camZ, near: camZ / 10, far: camZ * 10 };
}

// effective scale: the sketch's zoom factor, scaled with the canvas so the
// scene is framed the same way at any canvas size
export const effectiveZoom = (view, height) => view.zoom * (height / REFERENCE_HEIGHT);

// screen position of a world point: { x, y, depth } (depth = distance in front of the camera)
export function projectPoint(pt, view, width, height) {
  const k = effectiveZoom(view, height);
  const pv = view.pivot || [0, 0, 0];
  const p = [pt[0] - pv[0], pt[1] - pv[1], pt[2] - pv[2]];
  const cy = Math.cos(view.rotY);
  const sy = Math.sin(view.rotY);
  const cx = Math.cos(view.rotX);
  const sx = Math.sin(view.rotX);
  // rotateY, then rotateX (the sketch applies rotateX first in the matrix stack)
  const x1 = cy * p[0] + sy * p[2];
  const z1 = -sy * p[0] + cy * p[2];
  const y2 = cx * p[1] - sx * z1;
  const z2 = sx * p[1] + cx * z1;
  const { camZ } = cameraFor(height);
  const zs = k * z2;
  const depth = camZ - zs;
  if (depth <= 0) return null; // behind the camera
  const persp = camZ / depth;
  return { x: width / 2 + k * x1 * persp, y: height / 2 + k * y2 * persp, depth };
}

// index of the point under (mx, my) within `radius` px, or -1. Prefers the
// closest on screen, breaking near-ties toward the point nearer the camera.
export function pickPoint(points, view, width, height, mx, my, radius = 8) {
  let best = -1;
  let bestScore = Infinity;
  const p = [0, 0, 0];
  for (let i = 0; i < points.length; i += 3) {
    p[0] = points[i];
    p[1] = points[i + 1];
    p[2] = points[i + 2];
    const s = projectPoint(p, view, width, height);
    if (!s) continue;
    const d = Math.hypot(s.x - mx, s.y - my);
    if (d > radius) continue;
    const score = d + s.depth * 0.002;
    if (score < bestScore) {
      bestScore = score;
      best = i / 3;
    }
  }
  return best;
}
