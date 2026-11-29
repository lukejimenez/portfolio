// Interactive browser version of the penPal triangular-torus-slice viewer.
// Loaded lazily (with p5) only after the visitor clicks to start it.

import { useEffect, useRef, useState } from "react";
import p5 from "p5";
import { TorusViewer } from "./viewer.js";
import { makeSketch } from "./p5Sketch.js";

const MIN_WIDTH = 280;
const MAX_WIDTH = 760;

const fmt = (n, d = 2) => n.toFixed(d);

function Viewer({ viewer }) {
  const hostRef = useRef(null);
  const wrapRef = useRef(null);
  const [ui, setUi] = useState(() => viewer.getUIState());

  useEffect(() => {
    const host = hostRef.current;
    const fit = () => Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, host.clientWidth)));

    const unsubscribe = viewer.subscribe(() => setUi(viewer.getUIState()));
    const instance = new p5(makeSketch(viewer, fit()), host);
    const observer = new ResizeObserver(() => instance.setCanvasWidth?.(fit()));
    observer.observe(host);

    return () => {
      observer.disconnect();
      unsubscribe();
      instance.disposeGeometry?.();
      instance.remove();
    };
  }, [viewer]);

  // keyboard shortcuts from the sketch (space / h / c / e / r), while the demo has focus
  const onKeyDown = (e) => {
    if (e.target.tagName === "BUTTON") return;
    if (e.key === " ") {
      e.preventDefault();
      viewer.clearSelection();
    } else if (e.key === "h") viewer.toggleHull();
    else if (e.key === "c") viewer.toggleCloud();
    else if (e.key === "e") viewer.toggleEdges();
    else if (e.key === "r") viewer.resetAndEmit();
  };

  const toggle = (label, on, onClick, title) => (
    <button type="button" className={on ? "is-on" : ""} aria-pressed={on} onClick={onClick} title={title}>
      {label}
    </button>
  );

  const { info } = ui;

  return (
    <div className="tor" ref={wrapRef} onKeyDown={onKeyDown}>
      <div className="tor__canvas" ref={hostRef} />

      <div className="tor__hud" aria-live="polite">
        {info ? (
          <>
            <div>
              <span>target</span> ({fmt(info.position[0], 1)}, {fmt(info.position[1], 1)}, {fmt(info.position[2], 1)}) mm
            </div>
            <div>
              <span>theta</span> {fmt(info.thetaDeg)}°
            </div>
            <div>
              <span>arc lengths</span> {info.arcLengths.map((a) => fmt(a, 3)).join(", ")} mm
            </div>
            <div>
              <span>motor commands</span> {info.motors.map((m) => fmt(m)).join(", ")}
            </div>
          </>
        ) : (
          <div className="tor__hint">
            {ui.count.toLocaleString()} reachable points. Click a dot to see how the tendons carry the pen tip there.
          </div>
        )}
      </div>

      <div className="tor__actions">
        <button type="button" onClick={() => viewer.resetAndEmit()} title="Reset camera (r)">
          reset camera
        </button>
        <button type="button" onClick={() => viewer.zoomBy(1 / 1.25)} aria-label="zoom out">
          −
        </button>
        <button type="button" onClick={() => viewer.zoomBy(1.25)} aria-label="zoom in">
          +
        </button>
        <button type="button" onClick={() => viewer.clearSelection()} disabled={ui.selected === -1} title="Clear selection (space)">
          clear
        </button>
        {toggle("points", ui.showCloud, () => viewer.toggleCloud(), "Toggle point cloud (c)")}
        {toggle("hull", ui.showHull, () => viewer.toggleHull(), "Toggle convex hull (h)")}
        {toggle("edges", ui.showEdges, () => viewer.toggleEdges(), "Toggle hull edges (e)")}
      </div>

      <p className="tor__help">drag to rotate · click the canvas, then scroll or pinch to zoom</p>
    </div>
  );
}

export default function TorusSlice() {
  const [viewer, setViewer] = useState(null);

  // computing the workspace takes a moment: let the "computing" message paint first
  useEffect(() => {
    const id = setTimeout(() => setViewer(new TorusViewer()), 30);
    return () => clearTimeout(id);
  }, []);

  if (!viewer) return <p className="demo__loading">Computing the reachable workspace…</p>;
  return <Viewer viewer={viewer} />;
}
