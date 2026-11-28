// The painter: a soft night sky, a sleeping moon, three rings of tiles, the
// settled spokes glowing, and the closing breathing cue. Everything is drawn
// in code on one canvas; dusk darkens the scene as the session goes on.

import {
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  BREATHS_BEFORE_SLEEP,
  PALETTE,
  SEGMENTS_PER_RING,
  SPOKE_ANGLES,
  STEP_ANGLE,
  SYMBOL_CLOUD,
  SYMBOL_CRESCENT,
  SYMBOL_DROP,
  SYMBOL_STAR,
} from './config.js';

/** Scatter the fixed stars for a seeded sky. */
export function createStars(random, count) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({ x: random(), y: random(), size: 0.6 + random() * 1.6, twinkle: random() * Math.PI * 2 });
  }
  return stars;
}

/** Mix two hex colours by t (0 = first, 1 = second). */
export function mixColour(first, second, t) {
  const parse = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  const a = parse(first);
  const b = parse(second);
  const mixed = a.map((value, i) => Math.round(value + (b[i] - value) * t));
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}

/** Draw one tile symbol at (x, y), sized by radius r. */
export function drawSymbol(context, symbol, x, y, r, colour) {
  context.save();
  context.translate(x, y);
  context.fillStyle = colour;
  context.strokeStyle = colour;
  context.lineWidth = Math.max(1.5, r * 0.12);
  context.lineJoin = 'round';
  context.lineCap = 'round';
  if (symbol === SYMBOL_CRESCENT) {
    context.beginPath();
    context.arc(0, 0, r, Math.PI * 0.15, Math.PI * 1.85);
    context.arc(r * 0.45, -r * 0.2, r * 0.82, Math.PI * 1.75, Math.PI * 0.25, true);
    context.closePath();
    context.fill();
  } else if (symbol === SYMBOL_STAR) {
    context.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const radius = i % 2 === 0 ? r : r * 0.45;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fill();
  } else if (symbol === SYMBOL_CLOUD) {
    context.beginPath();
    context.arc(-r * 0.45, r * 0.15, r * 0.45, 0, Math.PI * 2);
    context.arc(0, -r * 0.25, r * 0.55, 0, Math.PI * 2);
    context.arc(r * 0.45, r * 0.15, r * 0.45, 0, Math.PI * 2);
    context.fill();
    context.fillRect(-r * 0.85, -r * 0.05, r * 1.7, r * 0.55);
  } else if (symbol === SYMBOL_DROP) {
    context.beginPath();
    context.moveTo(0, -r);
    context.bezierCurveTo(r * 0.75, -r * 0.1, r * 0.7, r * 0.6, 0, r * 0.7);
    context.bezierCurveTo(-r * 0.7, r * 0.6, -r * 0.75, -r * 0.1, 0, -r);
    context.closePath();
    context.fill();
  }
  context.restore();
}

/** The breathing phase: 0..1 through inhale, then 0..1 back through exhale. */
export function breathProgress(seconds) {
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const at = seconds % cycle;
  if (at < BREATH_IN_SECONDS) return { phase: 'in', t: at / BREATH_IN_SECONDS };
  return { phase: 'out', t: (at - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS };
}

/** The sky's bottom colour at this dusk: the page background behind the canvas. */
export function skyBottomColour(dusk) {
  return mixColour(PALETTE.skyBottom, PALETTE.skyBottomDim, dusk);
}

/** Paint one frame of the session onto the canvas. */
export function renderFrame(context, session, width, height) {
  const { puzzle, dusk, stars, breathing } = session;
  const d = dusk.value;
  const centre = { x: width / 2, y: height / 2 + 18 };
  session.centre = centre;

  // Night sky, deepening with dusk.
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, mixColour(PALETTE.skyTop, PALETTE.skyTopDim, d));
  sky.addColorStop(1, mixColour(PALETTE.skyBottom, PALETTE.skyBottomDim, d));
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  // Stars, fading as the room darkens.
  const starAlpha = 0.9 - d * 0.55;
  for (const star of stars) {
    const twinkle = 0.75 + 0.25 * Math.sin(session.seconds * 0.5 + star.twinkle);
    context.globalAlpha = starAlpha * twinkle;
    context.fillStyle = '#e8ecff';
    context.beginPath();
    context.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;

  if (breathing.active) {
    renderBreathing(context, session, centre, width, height);
    return;
  }
  renderPuzzle(context, session, centre, width, height);
}

/** The puzzle scene: moon, rings, spokes, and the quiet HUD. */
export function renderPuzzle(context, session, centre, width, height) {
  const { puzzle, dusk } = session;
  const d = dusk.value;
  const base = Math.min(width, height);
  const moonRadius = base * 0.085;
  const ringGap = base * 0.085;
  const ringWidth = base * 0.062;
  const radii = [];
  for (let ring = 0; ring < 3; ring++) {
    const mid = moonRadius + ringGap * 0.6 + ring * (ringWidth + base * 0.022) + ringWidth / 2;
    radii.push([mid - ringWidth / 2, mid + ringWidth / 2]);
  }
  session.ringRadii = radii;
  const outer = radii[2][1] + base * 0.02;

  // The sleeping moon at the centre.
  const moonGlow = context.createRadialGradient(centre.x, centre.y, moonRadius * 0.4, centre.x, centre.y, moonRadius * 2.6);
  moonGlow.addColorStop(0, PALETTE.moonGlow);
  moonGlow.addColorStop(1, 'rgba(244, 234, 210, 0)');
  context.fillStyle = moonGlow;
  context.fillRect(centre.x - moonRadius * 3, centre.y - moonRadius * 3, moonRadius * 6, moonRadius * 6);
  context.fillStyle = mixColour(PALETTE.moon, '#8a90ad', d * 0.55);
  context.beginPath();
  context.arc(centre.x, centre.y, moonRadius, 0, Math.PI * 2);
  context.fill();
  // Closed, sleeping eyes and a small smile.
  context.strokeStyle = 'rgba(60, 66, 96, 0.85)';
  context.lineWidth = Math.max(1.5, moonRadius * 0.05);
  context.lineCap = 'round';
  for (const side of [-1, 1]) {
    context.beginPath();
    context.arc(centre.x + side * moonRadius * 0.36, centre.y - moonRadius * 0.08, moonRadius * 0.16, Math.PI * 0.15, Math.PI * 0.85);
    context.stroke();
  }
  context.beginPath();
  context.arc(centre.x, centre.y + moonRadius * 0.28, moonRadius * 0.18, Math.PI * 0.2, Math.PI * 0.8);
  context.stroke();

  // The three rings, each a band of six tiles.
  for (let ring = 0; ring < 3; ring++) {
    const [inner, outerR] = radii[ring];
    const mid = (inner + outerR) / 2;
    for (let slot = 0; slot < SEGMENTS_PER_RING; slot++) {
      const a0 = puzzle.angle[ring] + slot * STEP_ANGLE - STEP_ANGLE / 2;
      const a1 = a0 + STEP_ANGLE;
      const shade = slot % 2 === 0 ? PALETTE.tileA : PALETTE.tileB;
      context.fillStyle = mixColour(shade, '#10142a', d * 0.6);
      context.beginPath();
      context.arc(centre.x, centre.y, outerR, a0, a1);
      context.arc(centre.x, centre.y, inner, a1, a0, true);
      context.closePath();
      context.fill();
      context.strokeStyle = PALETTE.tileLine;
      context.globalAlpha = 1 - d * 0.4;
      context.lineWidth = 1;
      context.stroke();
      context.globalAlpha = 1;
      const midAngle = puzzle.angle[ring] + slot * STEP_ANGLE;
      const sx = centre.x + Math.cos(midAngle) * mid;
      const sy = centre.y + Math.sin(midAngle) * mid;
      const symbol = puzzle.tiles[ring][slot];
      drawSymbol(context, symbol, sx, sy, ringWidth * 0.3, mixColour(PALETTE.symbol, PALETTE.symbolDim, d * 0.6));
    }
    // The chosen ring wears a soft outline.
    if (ring === puzzle.selectedRing) {
      context.strokeStyle = PALETTE.ringPick;
      context.globalAlpha = 0.85 - d * 0.3;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(centre.x, centre.y, outerR + 3, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(centre.x, centre.y, inner - 3, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;
    }
  }

  // Settled spokes glow along their star-path, out past the rings.
  for (let spoke = 0; spoke < 3; spoke++) {
    if (!puzzle.settled[spoke]) continue;
    const angle = SPOKE_ANGLES[spoke];
    const x2 = centre.x + Math.cos(angle) * (outer + base * 0.015);
    const y2 = centre.y + Math.sin(angle) * (outer + base * 0.015);
    context.strokeStyle = PALETTE.spokeGlow;
    context.globalAlpha = 0.85 - d * 0.25;
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(centre.x + Math.cos(angle) * (moonRadius * 0.4), centre.y + Math.sin(angle) * (moonRadius * 0.4));
    context.lineTo(x2, y2);
    context.stroke();
    context.globalAlpha = 1;
    drawSymbol(context, SYMBOL_STAR, x2, y2, base * 0.014, PALETTE.spokeGlow);
  }

  // The quiet HUD: title, a line of guidance, and three settling dots.
  const titleSize = Math.max(30, base * 0.052);
  context.textAlign = 'center';
  context.fillStyle = PALETTE.text;
  context.globalAlpha = 1 - d * 0.25;
  context.font = `300 ${titleSize}px Georgia, 'Times New Roman', serif`;
  context.fillText('Lullock', width / 2, Math.max(44, height * 0.075));
  context.font = `italic 300 ${Math.max(14, base * 0.02)}px Georgia, serif`;
  context.fillStyle = PALETTE.textSoft;
  context.fillText('a bedtime puzzle — turn the rings, gently', width / 2, Math.max(70, height * 0.075) + titleSize * 0.62);
  context.globalAlpha = 1;

  // Settled spokes as three small moons under the title.
  const dotY = Math.max(96, height * 0.075) + titleSize * 1.15;
  for (let spoke = 0; spoke < 3; spoke++) {
    const dx = width / 2 + (spoke - 1) * 30;
    context.beginPath();
    context.arc(dx, dotY, 6, 0, Math.PI * 2);
    if (puzzle.settled[spoke]) {
      context.fillStyle = PALETTE.spokeGlow;
      context.fill();
    } else {
      context.strokeStyle = PALETTE.textSoft;
      context.lineWidth = 1.5;
      context.stroke();
    }
  }
  context.font = `300 ${Math.max(13, base * 0.018)}px Georgia, serif`;
  context.fillStyle = PALETTE.textSoft;
  context.fillText('spokes settled', width / 2, dotY + 24);

  context.font = `300 ${Math.max(14, base * 0.019)}px Georgia, serif`;
  context.fillStyle = PALETTE.textSoft;
  context.globalAlpha = 0.95 - d * 0.3;
  context.fillText('Drag a ring · click to nudge · ← → turn · ↑ ↓ choose a ring', width / 2, height - 26);
  context.fillText('No score. No hurry. Just the rings, slowing down.', width / 2, height - 52);
  context.globalAlpha = 1;
}

/** The closing scene: a slow breathing circle under a dark sky. */
export function renderBreathing(context, session, centre, width, height) {
  const d = session.dusk.value;
  const base = Math.min(width, height);
  const breath = breathProgress(session.breathing.seconds);
  const grow = breath.phase === 'in' ? breath.t : 1 - breath.t;
  const radius = base * (0.1 + 0.13 * grow);

  const glow = context.createRadialGradient(centre.x, centre.y, radius * 0.3, centre.x, centre.y, radius * 2.2);
  glow.addColorStop(0, 'rgba(244, 234, 210, 0.16)');
  glow.addColorStop(1, 'rgba(244, 234, 210, 0)');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  context.fillStyle = PALETTE.breathRing;
  context.globalAlpha = 0.9;
  context.beginPath();
  context.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 0.35;
  context.strokeStyle = PALETTE.breathRing;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(centre.x, centre.y, radius + 18, 0, Math.PI * 2);
  context.stroke();
  context.globalAlpha = 1;

  const titleSize = Math.max(30, base * 0.052);
  context.textAlign = 'center';
  context.fillStyle = PALETTE.text;
  context.font = `300 ${titleSize}px Georgia, 'Times New Roman', serif`;
  context.fillText('Lullock', width / 2, Math.max(44, height * 0.075));
  context.font = `italic 300 ${Math.max(14, base * 0.02)}px Georgia, serif`;
  context.fillStyle = PALETTE.textSoft;
  context.fillText('the rings are settled — now just breathe', width / 2, Math.max(70, height * 0.075) + titleSize * 0.62);

  const wordSize = Math.max(34, base * 0.055);
  context.fillStyle = PALETTE.text;
  context.font = `300 ${wordSize}px Georgia, serif`;
  context.fillText(breath.phase === 'in' ? 'Breathe in…' : 'Breathe out…', width / 2, centre.y + radius + Math.max(52, base * 0.07));
  context.font = `italic 300 ${Math.max(15, base * 0.021)}px Georgia, serif`;
  context.fillStyle = PALETTE.textSoft;
  context.fillText('slow breaths, in through the nose, out through the mouth', width / 2, centre.y + radius + Math.max(84, base * 0.1));
  if (session.breathing.seconds > (BREATH_IN_SECONDS + BREATH_OUT_SECONDS) * BREATHS_BEFORE_SLEEP) {
    context.fillStyle = PALETTE.text;
    context.font = `300 ${Math.max(18, base * 0.026)}px Georgia, serif`;
    context.fillText('Sleep well.', width / 2, height - 40);
  }
  // Keep the dusk variable read: the breathing sky is already at full dusk.
  void d;
}
