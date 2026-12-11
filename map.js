// Zoomable, pannable map. Tap (or click) places a point; drag pans; pinch / wheel / buttons zoom.
// Coordinates are fractions of the map image: x,y in 0..1.
function createMap(box, opts) {
  opts = opts || {};
  const MAX = 4;
  box.classList.add('map');
  box.innerHTML =
    '<div class="vp"><div class="pan"><img src="map.png" alt="Deadlock map" draggable="false">' +
    '<svg viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg></div></div>' +
    '<div class="zoomctl"><button type="button" data-z="in" aria-label="Zoom in">+</button>' +
    '<button type="button" data-z="out" aria-label="Zoom out">−</button>' +
    '<button type="button" data-z="reset" aria-label="Reset zoom">⤢</button></div>';
  const vp = box.querySelector('.vp'), pan = box.querySelector('.pan'), svg = box.querySelector('svg');
  let s = 1, tx = 0, ty = 0, pins = [], line = null;
  const pts = new Map();
  let start = null, pinch = null, moved = false, pinched = false;

  function clamp() {
    const w = vp.clientWidth, h = vp.clientHeight;
    s = Math.min(MAX, Math.max(1, s));
    tx = Math.min(0, Math.max(w - w * s, tx));
    ty = Math.min(0, Math.max(h - h * s, ty));
  }
  function apply() {
    clamp();
    pan.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
    draw();
  }
  function draw() {
    const r = 20 / s, sw = 5 / s;
    let o = '';
    if (line) o += '<line x1="' + line[0] * 1000 + '" y1="' + line[1] * 1000 + '" x2="' + line[2] * 1000 + '" y2="' + line[3] * 1000 +
      '" stroke="#fff" stroke-width="' + sw + '" stroke-dasharray="' + 14 / s + ' ' + 10 / s + '"/>';
    for (const p of pins) o += '<circle cx="' + p.x * 1000 + '" cy="' + p.y * 1000 + '" r="' + r + '" fill="' + p.c +
      '" stroke="#fff" stroke-width="' + sw + '"/>';
    svg.innerHTML = o;
  }
  function zoomAt(cx, cy, ns) {
    const r = vp.getBoundingClientRect(), mx = cx - r.left, my = cy - r.top;
    const px = (mx - tx) / s, py = (my - ty) / s;
    s = Math.min(MAX, Math.max(1, ns));
    tx = mx - px * s; ty = my - py * s;
    apply();
  }
  function local(e) { const r = vp.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  vp.addEventListener('pointerdown', e => {
    vp.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, local(e));
    if (pts.size === 1) { const p = local(e); start = { x: p.x, y: p.y, tx, ty }; moved = false; pinched = false; }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, s, tx, ty };
      pinched = true;
    }
  });
  vp.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    if (pts.size >= 2 && pinch) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const px = (pinch.mx - pinch.tx) / pinch.s, py = (pinch.my - pinch.ty) / pinch.s;
      s = Math.min(MAX, Math.max(1, pinch.s * d / pinch.d));
      tx = mx - px * s; ty = my - py * s;
      apply();
    } else if (pts.size === 1 && start) {
      const p = local(e), dx = p.x - start.x, dy = p.y - start.y;
      if (Math.hypot(dx, dy) > 6) moved = true;
      if (moved && s > 1) { tx = start.tx + dx; ty = start.ty + dy; apply(); }
    }
  });
  function up(e) {
    if (!pts.has(e.pointerId)) return;
    const wasSingle = pts.size === 1;
    if (wasSingle && !moved && !pinched && opts.onTap) {
      const p = local(e), w = vp.clientWidth, h = vp.clientHeight;
      const x = (p.x - tx) / (s * w), y = (p.y - ty) / (s * h);
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) opts.onTap({ x, y });
    }
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 1) { const p = [...pts.values()][0]; start = { x: p.x, y: p.y, tx, ty }; moved = true; }
    if (pts.size === 0) start = null;
  }
  vp.addEventListener('pointerup', up);
  vp.addEventListener('pointercancel', up);
  vp.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, s * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  box.querySelector('.zoomctl').addEventListener('click', e => {
    const b = e.target.closest('[data-z]'); if (!b) return;
    const r = vp.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (b.dataset.z === 'in') zoomAt(cx, cy, s * 1.6);
    else if (b.dataset.z === 'out') zoomAt(cx, cy, s / 1.6);
    else { s = 1; tx = 0; ty = 0; apply(); }
  });
  window.addEventListener('resize', apply);

  return {
    set(p, l) { pins = p || []; line = l || null; draw(); },
    reset() { s = 1; tx = 0; ty = 0; apply(); },
  };
}
