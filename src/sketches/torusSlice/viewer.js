// State for the torus-slice viewer: camera, selection and display toggles.
// (The sketch's mouse/keyboard handlers, minus the drawing.)

import {
  findReachablePointsSpherical,
  buildHullFaces,
  workspaceCenter,
  findMotion,
  buildSweep,
  arcLengths,
  arcLengthToMotorPosition,
} from "./kinematics.js";

// The sketch starts with sceneRotX = -0.5, sceneRotY = 0.8, zoom 4, but its
// resetView() ('r' key) uses these. The web version starts from the reset view.
export const RESET_VIEW = { rotX: 0.75, rotY: 0, zoom: 5.0 };

export class TorusViewer {
  constructor() {
    this.points = findReachablePointsSpherical(); // flat x, y, z triples
    this.hullFaces = buildHullFaces(this.points);
    this.count = this.points.length / 3;

    // orbit around the middle of the workspace, not the pen base at the origin
    this.pivot = workspaceCenter(this.points);
    this.view = { ...RESET_VIEW, pivot: this.pivot };
    this.selected = -1;
    this.sweep = null; // swept-slice geometry for the selected point
    this.info = null; // numbers for the HUD

    this.showCloud = true;
    this.showHull = true;
    this.showEdges = true;

    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit() {
    this.listeners.forEach((fn) => fn());
  }

  getUIState() {
    return {
      count: this.count,
      selected: this.selected,
      info: this.info,
      showCloud: this.showCloud,
      showHull: this.showHull,
      showEdges: this.showEdges,
    };
  }

  // ----- camera -----
  rotateBy(dx, dy) {
    // same as mouseDragged(): drag right -> rotY up, drag down -> rotX down
    this.view.rotY += dx * 0.01;
    this.view.rotX -= dy * 0.01;
  }
  zoomBy(factor) {
    this.view.zoom *= factor;
  }
  resetView() {
    this.view = { ...RESET_VIEW, pivot: this.pivot };
  }

  // ----- selection -----
  select(i) {
    if (i < 0 || i >= this.count) return this.clearSelection();
    const target = [this.points[3 * i], this.points[3 * i + 1], this.points[3 * i + 2]];
    const sol = findMotion(target);
    if (!sol) return this.clearSelection();

    const arcs = arcLengths(sol);
    this.selected = i;
    this.sweep = buildSweep(sol);
    this.info = {
      position: target,
      thetaDeg: (sol.theta * 180) / Math.PI,
      arcLengths: arcs,
      motors: arcs.map(arcLengthToMotorPosition),
    };
    this.emit();
  }

  clearSelection() {
    if (this.selected === -1) return;
    this.selected = -1;
    this.sweep = null;
    this.info = null;
    this.emit();
  }

  // ----- display toggles -----
  toggleCloud() {
    this.showCloud = !this.showCloud;
    this.emit();
  }
  toggleHull() {
    this.showHull = !this.showHull;
    this.emit();
  }
  toggleEdges() {
    this.showEdges = !this.showEdges;
    this.emit();
  }
  resetAndEmit() {
    this.resetView();
    this.emit();
  }
}
