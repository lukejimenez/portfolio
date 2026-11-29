// p5.js (instance mode) renderer for Sketch & Repeat.
// Draws the paper square, the doodle (with the current size/angle applied) and
// the red pen tip, and forwards pointer input to the app as grid positions.

import { toGridFromSquare, toSquareFromGrid } from "./core.js";

const PEN_DOWN_EPS = 1e-3; // |z| below this counts as "pen down"

export function makeSketch(app, initialSize) {
  return (p) => {
    let size = initialSize; // the drawing square is `size` px on a side

    p.setup = () => {
      const cnv = p.createCanvas(size, size);
      const el = cnv.elt;
      el.style.touchAction = "none"; // let drawing gestures through on touch screens
      el.style.cursor = "crosshair";
      p.strokeJoin(p.ROUND);
      p.strokeCap(p.ROUND);

      // Pointer events (mouse, touch and pen) with capture, so a stroke keeps
      // tracking even if the pointer leaves the canvas mid-drag.
      const gridAt = (e) => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) * size) / r.width;
        const y = ((e.clientY - r.top) * size) / r.height;
        return toGridFromSquare(x, y, size);
      };
      el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        el.setPointerCapture(e.pointerId);
        app.pointerDown(gridAt(e));
        e.preventDefault();
      });
      el.addEventListener("pointermove", (e) => app.pointerMove(gridAt(e)));
      el.addEventListener("pointerup", () => app.pointerUp());
      el.addEventListener("pointercancel", () => app.pointerUp());
    };

    // called by the React wrapper when its container is resized
    p.setSquareSize = (s) => {
      if (s === size) return;
      size = s;
      p.resizeCanvas(size, size);
    };

    p.draw = () => {
      const tip = app.update();

      p.background(255);
      drawDoodle();

      if (app.currentDoodle.getCount() === 0 && !app.getUIState().drawing) {
        p.noStroke();
        p.fill(185);
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(size * 0.045);
        p.text("draw here, or pick a preset", size / 2, size * 0.9); // low, clear of the idle pen tip
      }

      if (tip) drawTip(tip);
    };

    function drawDoodle() {
      const pm = app.playback;
      p.noFill();
      p.stroke(0);
      p.strokeWeight(Math.max(2, size * 0.01));

      const doodle = app.currentDoodle;
      for (let s = 0; s < doodle.getStrokeCount(); s++) {
        const stroke = doodle.getStroke(s);
        let run = []; // current pen-down run of screen points
        const flush = () => {
          if (run.length === 1) {
            p.point(run[0].x, run[0].y); // a single click leaves a dot
          } else if (run.length > 1) {
            p.beginShape();
            run.forEach((v) => p.vertex(v.x, v.y));
            p.endShape();
          }
          run = [];
        };
        for (let i = 0; i < stroke.getCount(); i++) {
          const world = stroke.getPointAtIndex(i).pos;
          if (Math.abs(world.z) < PEN_DOWN_EPS) {
            run.push(toSquareFromGrid(pm.applyTransformations(world), size));
          } else {
            flush();
          }
        }
        flush();
      }
    }

    function drawTip(tip) {
      const pm = app.playback;
      const v = toSquareFromGrid(tip, size);
      // solid while playing/paused; faint outline otherwise
      const alpha = pm.isPlaying() || pm.isPaused() ? 255 : 50;
      p.noStroke();
      p.fill(255, 0, 0, alpha);
      p.circle(v.x, v.y, size * 0.04);
    }
  };
}
