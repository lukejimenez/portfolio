// Interactive browser version of the penPal "Sketch & Repeat" interface.
// This module (and p5) is loaded lazily, only after the visitor clicks to start it.

import { useEffect, useRef, useState } from "react";
import p5 from "p5";
import { SketchAndRepeatApp } from "./core.js";
import { makeSketch } from "./p5Sketch.js";
import { renderThumbnail } from "./thumbnails.js";

const DEFAULT_PRESETS = [
  { index: 4, label: "line" },
  { index: 5, label: "triangle" },
  { index: 6, label: "circle" },
  { index: 7, label: "cat" },
];
const CUSTOM_PRESETS = [0, 1, 2, 3];

const MIN_SQUARE = 220;
const MAX_SQUARE = 460;

export default function SketchAndRepeat() {
  const hostRef = useRef(null);
  const wrapRef = useRef(null);

  // one app instance for the life of this component
  const appRef = useRef(null);
  if (!appRef.current) appRef.current = new SketchAndRepeatApp();
  const app = appRef.current;

  const [ui, setUi] = useState(() => app.getUIState());
  const [thumbs, setThumbs] = useState(() => app.presets.map((d) => renderThumbnail(d)));

  // mount p5 into the host div; keep the canvas square sized to its container
  useEffect(() => {
    const host = hostRef.current;
    const fit = () => Math.round(Math.min(MAX_SQUARE, Math.max(MIN_SQUARE, host.clientWidth)));

    const unsubscribe = app.subscribe(() => setUi(app.getUIState()));
    const instance = new p5(makeSketch(app, fit()), host);
    const observer = new ResizeObserver(() => instance.setSquareSize?.(fit()));
    observer.observe(host);

    return () => {
      observer.disconnect();
      unsubscribe();
      instance.remove();
    };
  }, [app]);

  const onSave = () => {
    const slot = app.save();
    if (slot === null) return;
    setThumbs((t) => t.map((url, i) => (i === slot ? renderThumbnail(app.presets[slot]) : url)));
  };

  // keyboard shortcuts from the original sketch, only while the demo has focus
  const onKeyDown = (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === " ") {
      e.preventDefault();
      app.handleTogglePlayback();
    } else if (e.key === "c") {
      app.handleClear();
    } else if (e.key === "n") {
      app.handleNormalize();
    }
  };

  const presetButton = (index, label) => (
    <button
      key={index}
      type="button"
      className={`sar__preset${ui.selectedPreset === index ? " is-selected" : ""}`}
      onClick={() => app.selectPreset(index)}
      aria-label={label}
      aria-pressed={ui.selectedPreset === index}
    >
      <img src={thumbs[index]} alt="" draggable={false} />
    </button>
  );

  const isDefaultSelected = ui.selectedPreset >= 4;

  return (
    <div
      className="sar"
      ref={wrapRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={() => wrapRef.current?.focus({ preventScroll: true })}
    >
      <div className="sar__canvas" ref={hostRef} />

      <div className="sar__controls">
        <label className="sar__slider">
          <span>speed</span>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.01"
            value={ui.speed}
            onChange={(e) => app.setReplaySpeed(parseFloat(e.target.value))}
          />
          <output>{ui.speed.toFixed(2)}</output>
        </label>

        <label className="sar__slider">
          <span>size</span>
          <input
            type="range"
            min="0.1"
            max={ui.maxSize}
            step="0.01"
            value={Math.min(ui.size, ui.maxSize)}
            onChange={(e) => app.setSize(parseFloat(e.target.value))}
          />
          <output>{ui.size.toFixed(2)}</output>
        </label>

        <label className="sar__slider">
          <span>angle</span>
          <input
            type="range"
            min={ui.minAngle}
            max={ui.maxAngle}
            step="1"
            value={ui.angle}
            disabled={ui.minAngle === ui.maxAngle}
            onChange={(e) => app.setAngle(parseInt(e.target.value, 10))}
          />
          <output>{ui.angle}°</output>
        </label>

        <div className="sar__label">default presets</div>
        <div className="sar__presets">
          {DEFAULT_PRESETS.map(({ index, label }) => presetButton(index, label))}
        </div>

        <div className="sar__label">custom presets</div>
        <div className="sar__presets">
          {CUSTOM_PRESETS.map((index) => presetButton(index, `custom preset ${index + 1}`))}
        </div>

        <div className="sar__actions">
          <button type="button" onClick={() => app.handleTogglePlayback()} disabled={ui.isEmpty}>
            {ui.playing ? "pause" : "play"}
          </button>
          <button type="button" onClick={() => app.handleClear()}>
            clear
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isDefaultSelected}
            title={isDefaultSelected ? "Select a custom preset slot to save into" : "Save into this custom slot"}
          >
            save
          </button>
          <button
            type="button"
            className={ui.useNormalized ? "is-on" : ""}
            aria-pressed={ui.useNormalized}
            onClick={() => app.handleNormalize()}
            title="Resample the path to a constant speed (motion smoothing)"
          >
            normalize
          </button>
        </div>
      </div>
    </div>
  );
}
