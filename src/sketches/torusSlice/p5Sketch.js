// p5.js (WEBGL, instance mode) renderer for the torus-slice viewer.
// Static geometry (the reachable-point cloud and its convex hull) is built once
// into retained meshes; the selected point's swept slice is redrawn each frame.

import p5 from "p5";
import { TRI, cameraFor, effectiveZoom, pickPoint } from "./kinematics.js";

// Colours. The sketch's red dots / blue hull on a light grey background,
// with the background and hull edges adjusted for the site's dark theme.
const BG = [17, 17, 20];
const HULL_FILL = [100, 100, 255, 100];
const HULL_EDGE = [140, 160, 255, 150];
const CLOUD_ALL = [255, 0, 0];
const CLOUD_DIM = [200, 200, 200, 150];

const ASPECT = 0.7; // canvas height / width (the sketch's 1000 x 700)

// octahedron used for each point (a tiny stand-in for the sketch's sphere(0.2))
const OCT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const OCT_FACES = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]];

let geometryCounter = 0;
const newGeometry = (name) => {
  const g = new p5.Geometry(1, 1);
  g.gid = `torus-${name}-${geometryCounter++}`;
  return g;
};

function buildCloudGeometry(points, radius = 0.2) {
  const g = newGeometry("cloud");
  for (let i = 0; i < points.length; i += 3) {
    const base = g.vertices.length;
    for (const o of OCT) {
      g.vertices.push(new p5.Vector(points[i] + o[0] * radius, points[i + 1] + o[1] * radius, points[i + 2] + o[2] * radius));
      g.vertexNormals.push(new p5.Vector(o[0], o[1], o[2]));
    }
    for (const f of OCT_FACES) g.faces.push([base + f[0], base + f[1], base + f[2]]);
  }
  return g;
}

function buildHullGeometry(points, polygons) {
  const g = newGeometry("hull");
  for (const poly of polygons) {
    const corners = poly.map((idx) => [points[3 * idx], points[3 * idx + 1], points[3 * idx + 2]]);
    // flat normal from the first three corners
    const [a, b, c] = corners;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const m = Math.hypot(...n) || 1;
    n = n.map((x) => x / m);

    const base = g.vertices.length;
    for (const p of corners) {
      g.vertices.push(new p5.Vector(p[0], p[1], p[2]));
      g.vertexNormals.push(new p5.Vector(n[0], n[1], n[2]));
    }
    for (let k = 1; k < corners.length - 1; k++) g.faces.push([base, base + k, base + k + 1]); // fan
    for (let k = 0; k < corners.length; k++) g.edges.push([base + k, base + ((k + 1) % corners.length)]); // outline
  }
  return g;
}

export function makeSketch(viewer, initialWidth) {
  return (p) => {
    let width = initialWidth;
    let height = Math.round(width * ASPECT);
    let cloudGeom = null;
    let hullGeom = null;

    p.setup = () => {
      p.createCanvas(width, height, p.WEBGL);
      p.setAttributes("antialias", true); // recreates the canvas, so grab the element afterwards
      const el = p.canvas;
      el.tabIndex = 0;
      el.style.touchAction = "none";
      el.style.cursor = "grab";
      el.style.outline = "none";

      cloudGeom = buildCloudGeometry(viewer.points);
      hullGeom = buildHullGeometry(viewer.points, viewer.hullFaces);

      // ----- input: drag to rotate, wheel/pinch to zoom, click to pick -----
      const pointers = new Map(); // active pointers: id -> {x, y}
      let downAt = null;
      let moved = false;
      let pinch = 0;

      const local = (e) => {
        const r = el.getBoundingClientRect();
        return { x: ((e.clientX - r.left) * width) / r.width, y: ((e.clientY - r.top) * height) / r.height };
      };

      el.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        el.focus({ preventScroll: true });
        el.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, local(e));
        if (pointers.size === 1) {
          downAt = local(e);
          moved = false;
          el.style.cursor = "grabbing";
        } else if (pointers.size === 2) {
          const [a, b] = [...pointers.values()];
          pinch = Math.hypot(a.x - b.x, a.y - b.y);
          moved = true; // a two-finger gesture is never a click
        }
        e.preventDefault();
      });

      el.addEventListener("pointermove", (e) => {
        if (!pointers.has(e.pointerId)) return;
        const prev = pointers.get(e.pointerId);
        const now = local(e);
        pointers.set(e.pointerId, now);

        if (pointers.size === 1) {
          if (!moved && Math.hypot(now.x - downAt.x, now.y - downAt.y) > 4) moved = true;
          if (moved) viewer.rotateBy(now.x - prev.x, now.y - prev.y);
        } else if (pointers.size === 2) {
          const [a, b] = [...pointers.values()];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinch > 0 && d > 0) viewer.zoomBy(d / pinch);
          pinch = d;
        }
      });

      const end = (e) => {
        if (!pointers.has(e.pointerId)) return;
        const wasSingle = pointers.size === 1;
        const pos = pointers.get(e.pointerId);
        pointers.delete(e.pointerId);
        if (pointers.size === 0) el.style.cursor = "grab";
        if (wasSingle && !moved && e.type === "pointerup") {
          const radius = e.pointerType === "mouse" ? 8 : 16;
          const i = pickPoint(viewer.points, viewer.view, width, height, pos.x, pos.y, radius);
          if (i >= 0) viewer.select(i);
          else viewer.clearSelection();
        }
      };
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);

      // wheel zooms only once the canvas has focus, so the page still scrolls normally
      el.addEventListener(
        "wheel",
        (e) => {
          if (document.activeElement !== el) return;
          e.preventDefault();
          viewer.zoomBy(Math.exp(-e.deltaY * 0.0005));
        },
        { passive: false }
      );
    };

    p.setCanvasWidth = (w) => {
      if (w === width) return;
      width = w;
      height = Math.round(w * ASPECT);
      p.resizeCanvas(width, height);
    };

    p.draw = () => {
      const { view } = viewer;
      const { fov, camZ, near, far } = cameraFor(height);

      p.background(...BG);
      p.perspective(fov, width / height, near, far);
      p.camera(0, 0, camZ, 0, 0, 0, 0, 1, 0);

      // lights() + ambientLight(60) + directionalLight(...) from the sketch
      p.ambientLight(128);
      p.directionalLight(128, 128, 128, 0, 0, -1);
      p.ambientLight(60);
      p.directionalLight(200, 200, 200, -0.5, -0.8, -0.3);

      p.push();
      p.scale(effectiveZoom(view, height));
      p.rotateX(view.rotX);
      p.rotateY(view.rotY);
      p.translate(-view.pivot[0], -view.pivot[1], -view.pivot[2]); // orbit around the workspace centre

      drawTriangle();

      const selected = viewer.selected !== -1;
      if (viewer.showCloud) {
        p.noStroke();
        if (selected) p.fill(...CLOUD_DIM);
        else p.fill(...CLOUD_ALL);
        p.model(cloudGeom);
      }
      if (selected) drawSelection();

      if (viewer.showHull) {
        const gl = p.drawingContext;
        gl.depthMask(false); // translucent: don't hide what's behind it
        p.fill(...HULL_FILL);
        if (viewer.showEdges) {
          p.stroke(...HULL_EDGE);
          p.strokeWeight(0.5);
        } else {
          p.noStroke();
        }
        p.model(hullGeom);
        gl.depthMask(true);
      }

      p.pop();
    };

    function drawTriangle() {
      p.stroke(255, 255, 255, 220);
      p.strokeWeight(1);
      p.noFill();
      p.beginShape();
      for (const v of TRI) p.vertex(v[0], v[1], v[2]);
      p.endShape(p.CLOSE);

      p.noStroke();
      p.fill(255, 255, 255, 150);
      for (const v of TRI) {
        p.push();
        p.translate(v[0], v[1], v[2]);
        p.sphere(2, 8, 6);
        p.pop();
      }
    }

    function drawSelection() {
      const pt = [viewer.points[3 * viewer.selected], viewer.points[3 * viewer.selected + 1], viewer.points[3 * viewer.selected + 2]];

      // the selected point, bigger and red
      p.noStroke();
      p.fill(255, 0, 0);
      p.push();
      p.translate(...pt);
      p.sphere(1, 12, 8);
      p.pop();

      // the swept slice: one coloured flat-shaded triangle at a time
      p.noStroke();
      p.beginShape(p.TRIANGLES);
      for (const t of viewer.sweep.tris) {
        p.fill(...t.rgb);
        p.normal(...t.n);
        for (const v of t.v) p.vertex(v[0], v[1], v[2]);
      }
      p.endShape();

      // tip line + end marker
      const { from, to } = viewer.sweep.tip;
      p.stroke(255, 0, 0);
      p.strokeWeight(1);
      p.line(from[0], from[1], from[2], to[0], to[1], to[2]);
      p.noStroke();
      p.fill(255, 0, 0);
      p.push();
      p.translate(...to);
      p.sphere(0.2, 6, 4);
      p.pop();
    }

    p.disposeGeometry = () => {
      if (cloudGeom) p.freeGeometry(cloudGeom);
      if (hullGeom) p.freeGeometry(hullGeom);
    };
  };
}
