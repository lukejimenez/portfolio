// Renders a preset doodle to a small PNG data URL for the preset buttons.
// Each stroke is fit to the thumbnail (aspect preserved) and drawn separately.

export function renderThumbnail(doodle, px = 128) {
  const canvas = document.createElement("canvas");
  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(0, 0, px, px);

  const strokes = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let s = 0; s < doodle.getStrokeCount(); s++) {
    const pts = doodle.getStroke(s).getAllPoints().map((tp) => tp.pos);
    if (!pts.length) continue;
    strokes.push(pts);
    for (const { x, y } of pts) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }

  if (strokes.length) {
    const pad = px * 0.12;
    const avail = px - 2 * pad;
    const w = maxX - minX;
    const h = maxY - minY;
    let scale = Math.min(avail / w, avail / h);
    if (!Number.isFinite(scale)) scale = 1; // a single point, or a perfectly straight axis-aligned line
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    ctx.strokeStyle = "#000";
    ctx.fillStyle = "#000";
    ctx.lineWidth = px * 0.025;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const pts of strokes) {
      const at = (v) => [(v.x - cx) * scale + px / 2, -(v.y - cy) * scale + px / 2];
      if (pts.length === 1) {
        const [x, y] = at(pts[0]);
        ctx.beginPath();
        ctx.arc(x, y, ctx.lineWidth, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      pts.forEach((v, i) => {
        const [x, y] = at(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  }
  return canvas.toDataURL("image/png");
}
