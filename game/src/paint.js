// The painted scene: everything the player sees is drawn here in code — layered
// gradients, seeded brush dabs, and hand-drawn vector shapes. The brush texture is
// precomputed once from the seed, so every frame paints the same picture.
import { FIELD, PALETTE } from './config.js';
import { createRandom } from './random.js';

// Where the room's pieces sit, in FIELD coordinates.
export const LAYOUT = {
  wallBottom: 560,
  window: { x: 1010, y: 235, r: 132, glass: 116 },
  lens: { x: 650, y: 148 },
  landing: { x: 540, y: 232, w: 220, h: 28 },
  lamp: { x: 500, y: 190 },
  desk: { x: 70, y: 470, w: 310, h: 30 },
  chest: { x: 884, y: 496, w: 292, h: 168 },
  wren: { x: 600, feetY: 648 },
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

function dab(random, x, y, w, h, colors, alphaMin, alphaMax) {
  return {
    x: random.range(x, x + w),
    y: random.range(y, y + h),
    rx: random.range(6, 26),
    ry: random.range(3, 9),
    rot: random.range(-0.6, 0.6),
    color: random.pick(colors),
    alpha: random.range(alphaMin, alphaMax),
  };
}

function makeDabs(random, x, y, w, h, count, colors) {
  const list = [];
  for (let i = 0; i < count; i += 1) list.push(dab(random, x, y, w, h, colors, 0.05, 0.16));
  return list;
}

function paintDabs(ctx, dabs) {
  for (const d of dabs) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.rot);
    ctx.fillStyle = d.color;
    ctx.globalAlpha = d.alpha;
    ctx.beginPath();
    ctx.ellipse(0, 0, d.rx, d.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function planks(ctx, x, y, w, h, gap, base, dark, light) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  for (let px = x + gap; px < x + w; px += gap) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  ctx.strokeStyle = light;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.35;
  for (let px = x + gap; px < x + w; px += gap) {
    ctx.beginPath();
    ctx.moveTo(px + 2, y);
    ctx.lineTo(px + 2, y + h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function createPainter(seed) {
  const random = createRandom(seed);
  // Seeded brush texture, fixed for the life of the painter.
  const skyDabs = makeDabs(random, 880, 110, 280, 260, 70, ['#2c4a6b', '#3d6a80', '#1b2a4a', '#54779a']);
  const seaDabs = makeDabs(random, 880, 260, 280, 120, 50, ['#3d6a80', '#16324a', '#7fa3b8']);
  const wallDabs = makeDabs(random, 0, 0, 1280, 560, 260, ['#7d5a35', '#54371f', '#8a6238', '#5d4126']);
  const floorDabs = makeDabs(random, 0, 560, 1280, 240, 200, ['#6b4a2f', '#54371f', '#8a6238', '#3d2716']);
  const cloudSeeds = [];
  for (let i = 0; i < 7; i += 1) {
    cloudSeeds.push({ x: random.range(900, 1130), y: random.range(130, 250), rx: random.range(30, 70), ry: random.range(8, 16), a: random.range(0.10, 0.22) });
  }
  const starSeeds = [];
  for (let i = 0; i < 26; i += 1) {
    starSeeds.push({ x: random.range(895, 1125), y: random.range(120, 290), r: random.range(0.8, 2.2), a: random.range(0.3, 0.9) });
  }
  const waveSeeds = [];
  for (let i = 0; i < 12; i += 1) {
    waveSeeds.push({ x: random.range(895, 1125), y: random.range(285, 350), len: random.range(18, 46), a: random.range(0.25, 0.6) });
  }

  function drawWindow(ctx, state, time) {
    const w = LAYOUT.window;
    // Brass ring and rivets.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r - 8, 0, Math.PI * 2);
    ctx.fill();
    // Glass: clip everything to the circle.
    ctx.save();
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.glass, 0, Math.PI * 2);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, w.y - w.glass, 0, w.y + w.glass);
    sky.addColorStop(0, '#0e1830');
    sky.addColorStop(0.55, PALETTE.indigo);
    sky.addColorStop(1, PALETTE.teal);
    ctx.fillStyle = sky;
    ctx.fillRect(w.x - w.glass, w.y - w.glass, w.glass * 2, w.glass * 2);
    for (const s of starSeeds) {
      ctx.fillStyle = `rgba(246,231,200,${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Moon.
    ctx.fillStyle = '#f2e3b8';
    ctx.beginPath();
    ctx.arc(1062, 178, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214,196,150,0.7)';
    ctx.beginPath();
    ctx.arc(1054, 172, 5, 0, Math.PI * 2);
    ctx.arc(1070, 186, 4, 0, Math.PI * 2);
    ctx.fill();
    // Clouds drifting slowly.
    for (const c of cloudSeeds) {
      const drift = Math.sin(time * 0.00008 + c.x) * 6;
      ctx.fillStyle = `rgba(120,140,170,${c.a})`;
      ctx.beginPath();
      ctx.ellipse(c.x + drift, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sea.
    const sea = ctx.createLinearGradient(0, 285, 0, w.y + w.glass);
    sea.addColorStop(0, PALETTE.seaLight);
    sea.addColorStop(1, PALETTE.seaDark);
    ctx.fillStyle = sea;
    ctx.fillRect(w.x - w.glass, 288, w.glass * 2, w.glass - 40);
    paintDabs(ctx, seaDabs);
    ctx.strokeStyle = 'rgba(246,231,200,0.5)';
    ctx.lineWidth = 2;
    for (const v of waveSeeds) {
      ctx.globalAlpha = v.a;
      ctx.beginPath();
      ctx.moveTo(v.x, v.y);
      ctx.quadraticCurveTo(v.x + v.len / 2, v.y - 4, v.x + v.len, v.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // The Meridian's lights, once the lamp is lit.
    if (state.lampLit || state.ended) {
      const bob = Math.sin(time * 0.0012) * 2;
      ctx.fillStyle = '#ffd977';
      ctx.beginPath();
      ctx.arc(935, 312 + bob, 3.5, 0, Math.PI * 2);
      ctx.arc(952, 312 + bob, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,217,119,0.25)';
      ctx.beginPath();
      ctx.arc(943, 312 + bob, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b2a4a';
      ctx.fillRect(922, 318 + bob, 44, 8);
    }
    // Moonlight sheen on the water.
    const sheen = ctx.createLinearGradient(1030, 288, 1090, 360);
    sheen.addColorStop(0, 'rgba(242,227,184,0.20)');
    sheen.addColorStop(1, 'rgba(242,227,184,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(1020, 288, 90, 70);
    paintDabs(ctx, skyDabs);
    ctx.restore();
    // Glass shine.
    ctx.strokeStyle = 'rgba(246,231,200,0.28)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.glass - 14, Math.PI * 1.15, Math.PI * 1.45);
    ctx.stroke();
  }

  function drawStairsAndLens(ctx, state, time) {
    // Staircase rising along the back wall to the landing.
    ctx.fillStyle = PALETTE.woodDark;
    for (let i = 0; i < 6; i += 1) {
      const sx = 300 + i * 42;
      const sy = LAYOUT.wallBottom - (i + 1) * 52;
      ctx.fillRect(sx, sy, 42, LAYOUT.wallBottom - sy);
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(sx, sy, 42, 6);
      ctx.fillStyle = PALETTE.woodDark;
    }
    // Handrail.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(296, 470);
    ctx.lineTo(548, 210);
    ctx.stroke();
    // Landing.
    const land = LAYOUT.landing;
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(land.x, land.y, land.w, land.h);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(land.x, land.y, land.w, 5);
    // Pedestal under the lens.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(606, 232);
    ctx.lineTo(694, 232);
    ctx.lineTo(682, 196);
    ctx.lineTo(618, 196);
    ctx.closePath();
    ctx.fill();
    // The great Fresnel lens.
    const lens = LAYOUT.lens;
    const lit = state.lampLit || state.ended;
    const flicker = lit ? 0.9 + Math.sin(time * 0.004) * 0.06 : 1;
    if (lit) {
      const glow = ctx.createRadialGradient(lens.x, lens.y, 10, lens.x, lens.y, 330);
      glow.addColorStop(0, `rgba(255,217,119,${0.55 * flicker})`);
      glow.addColorStop(0.5, 'rgba(242,165,65,0.18)');
      glow.addColorStop(1, 'rgba(242,165,65,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lens.x - 330, lens.y - 330, 660, 660);
    }
    // Brass frame.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, 78, 0, Math.PI * 2);
    ctx.stroke();
    // Glass: concentric rings, cold blue when dark, molten amber when lit.
    const core = ctx.createRadialGradient(lens.x, lens.y, 4, lens.x, lens.y, 74);
    if (lit) {
      core.addColorStop(0, '#fff3c4');
      core.addColorStop(0.5, PALETTE.lensHot);
      core.addColorStop(1, '#e08a1e');
    } else {
      core.addColorStop(0, '#5d7d92');
      core.addColorStop(0.6, PALETTE.lensCold);
      core.addColorStop(1, '#33505f');
    }
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lit ? 'rgba(255,243,196,0.8)' : 'rgba(246,231,200,0.35)';
    ctx.lineWidth = 2;
    for (const r of [58, 40, 22]) {
      ctx.beginPath();
      ctx.arc(lens.x, lens.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Spokes.
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(lens.x + Math.cos(a) * 22, lens.y + Math.sin(a) * 22);
      ctx.lineTo(lens.x + Math.cos(a) * 72, lens.y + Math.sin(a) * 72);
      ctx.stroke();
    }
    // Wick flame when lit.
    if (lit) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(lens.x, lens.y - 6, 7, 14 + Math.sin(time * 0.01) * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHangingLamp(ctx, state) {
    const lamp = LAYOUT.lamp;
    // Chain.
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lamp.x, 0);
    ctx.lineTo(lamp.x, 128);
    ctx.stroke();
    for (let y = 8; y < 128; y += 16) {
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(lamp.x, y, 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    const taken = state.hasKey;
    // Brass cap and glass body.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(lamp.x - 26, 132);
    ctx.lineTo(lamp.x + 26, 132);
    ctx.lineTo(lamp.x + 14, 152);
    ctx.lineTo(lamp.x - 14, 152);
    ctx.closePath();
    ctx.fill();
    const glass = ctx.createLinearGradient(lamp.x - 30, 152, lamp.x + 30, 152);
    glass.addColorStop(0, 'rgba(127,163,184,0.55)');
    glass.addColorStop(0.5, 'rgba(200,220,230,0.35)');
    glass.addColorStop(1, 'rgba(127,163,184,0.55)');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.roundRect(lamp.x - 30, 152, 60, 74, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(lamp.x - 30, 152, 60, 74, 12);
    ctx.stroke();
    // The key hangs beside the wick until Wren takes it.
    if (!taken) {
      ctx.save();
      ctx.translate(lamp.x + 46, 196);
      ctx.rotate(0.35);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -12, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(0, 26);
      ctx.moveTo(0, 18);
      ctx.lineTo(9, 18);
      ctx.moveTo(0, 26);
      ctx.lineTo(9, 26);
      ctx.stroke();
      ctx.restore();
      // A soft glint on the key so the eye finds it.
      ctx.fillStyle = 'rgba(255,243,196,0.85)';
      ctx.beginPath();
      ctx.arc(lamp.x + 40, 182, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Base.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.roundRect(lamp.x - 22, 226, 44, 12, 5);
    ctx.fill();
  }

  function drawDesk(ctx) {
    const d = LAYOUT.desk;
    // Legs and top.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(d.x + 12, d.y + d.h, 14, 90);
    ctx.fillRect(d.x + d.w - 26, d.y + d.h, 14, 90);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(d.x, d.y, d.w, 5);
    // Charts: cream paper, curled at the corner.
    ctx.fillStyle = PALETTE.cream;
    ctx.save();
    ctx.translate(120, 452);
    ctx.rotate(-0.06);
    ctx.fillRect(0, 0, 130, 44);
    ctx.restore();
    ctx.fillStyle = PALETTE.cream;
    ctx.save();
    ctx.translate(250, 448);
    ctx.rotate(0.1);
    ctx.fillRect(0, 0, 96, 40);
    ctx.restore();
    // Chart lines: a coastline and a compass rose.
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(132, 486);
    ctx.quadraticCurveTo(170, 462, 205, 480);
    ctx.quadraticCurveTo(225, 490, 240, 478);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(296, 468, 11, 0, Math.PI * 2);
    ctx.moveTo(296, 453);
    ctx.lineTo(296, 483);
    ctx.moveTo(281, 468);
    ctx.lineTo(311, 468);
    ctx.stroke();
    // Telescope, brass, pointing at the window.
    ctx.save();
    ctx.translate(150, 452);
    ctx.rotate(-0.42);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(0, -9, 120, 18);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(96, -11, 26, 22);
    ctx.fillStyle = '#1b2a4a';
    ctx.fillRect(-14, -6, 16, 12);
    ctx.restore();
    // Inkwell and quill.
    ctx.fillStyle = '#20242e';
    ctx.beginPath();
    ctx.arc(352, 462, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(360, 458);
    ctx.quadraticCurveTo(376, 436, 392, 432);
    ctx.stroke();
  }

  function drawChest(ctx, state) {
    const c = LAYOUT.chest;
    // Shadow under the chest.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(c.x + c.w / 2, c.y + c.h + 4, c.w / 2 + 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body.
    const body = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
    body.addColorStop(0, PALETTE.woodLight);
    body.addColorStop(1, PALETTE.woodDark);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(c.x, c.y + 34, c.w, c.h - 34, 8);
    ctx.fill();
    // Brass bands.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(c.x + 26, c.y + 34, 14, c.h - 34);
    ctx.fillRect(c.x + c.w - 40, c.y + 34, 14, c.h - 34);
    // Lid: closed dome, or lifted open.
    if (state.chestOpen) {
      ctx.save();
      ctx.translate(c.x + 10, c.y + 34);
      ctx.rotate(-1.15);
      ctx.fillStyle = PALETTE.wood;
      ctx.beginPath();
      ctx.roundRect(0, -34, c.w - 20, 34, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(16, -34, 14, 34);
      ctx.fillRect(c.w - 50, -34, 14, 34);
      ctx.restore();
      // Dark interior with a faint cedar glow.
      ctx.fillStyle = '#241708';
      ctx.fillRect(c.x + 16, c.y + 40, c.w - 32, 40);
      ctx.fillStyle = 'rgba(242,165,65,0.12)';
      ctx.fillRect(c.x + 16, c.y + 40, c.w - 32, 40);
    } else {
      ctx.fillStyle = PALETTE.wood;
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, 44, 14);
      ctx.fill();
      ctx.fillStyle = PALETTE.woodLight;
      ctx.fillRect(c.x, c.y + 30, c.w, 6);
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(c.x + 26, c.y, 14, 44);
      ctx.fillRect(c.x + c.w - 40, c.y, 14, 44);
      // The brass lock.
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.roundRect(c.x + c.w / 2 - 20, c.y + 22, 40, 34, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.beginPath();
      ctx.arc(c.x + c.w / 2, c.y + 40, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241708';
      ctx.beginPath();
      ctx.arc(c.x + c.w / 2, c.y + 40, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWren(ctx, state, time) {
    const w = LAYOUT.wren;
    const sway = Math.sin(time * 0.001) * 1.5;
    const x = w.x + sway;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, w.feetY + 4, 52, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Oilskin coat: a warm yellow trapezoid, hem flaring over boots.
    const coat = ctx.createLinearGradient(x - 46, 500, x + 46, 500);
    coat.addColorStop(0, PALETTE.coatDark);
    coat.addColorStop(0.5, PALETTE.coat);
    coat.addColorStop(1, PALETTE.coatDark);
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(x - 30, 508);
    ctx.lineTo(x + 30, 508);
    ctx.lineTo(x + 48, w.feetY - 14);
    ctx.lineTo(x - 48, w.feetY - 14);
    ctx.closePath();
    ctx.fill();
    // Coat buttons and belt.
    ctx.fillStyle = PALETTE.brassDark;
    for (const by of [534, 560, 586]) {
      ctx.beginPath();
      ctx.arc(x, by, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(x - 40, 606, 80, 8);
    // Collar and shoulders.
    ctx.fillStyle = PALETTE.coatDark;
    ctx.beginPath();
    ctx.moveTo(x - 30, 508);
    ctx.lineTo(x, 530);
    ctx.lineTo(x + 30, 508);
    ctx.lineTo(x + 18, 498);
    ctx.lineTo(x - 18, 498);
    ctx.closePath();
    ctx.fill();
    // Boots.
    ctx.fillStyle = '#2e2118';
    ctx.beginPath();
    ctx.roundRect(x - 34, w.feetY - 16, 26, 16, 4);
    ctx.roundRect(x + 8, w.feetY - 16, 26, 16, 4);
    ctx.fill();
    // Head, looking up at the lens.
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(x, 468, 25, 0, Math.PI * 2);
    ctx.fill();
    // Hair: dark cap with a braid falling over one shoulder.
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(x, 462, 26, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 26, 462);
    ctx.quadraticCurveTo(x - 34, 500, x - 26, 540);
    ctx.quadraticCurveTo(x - 16, 545, x - 14, 536);
    ctx.quadraticCurveTo(x - 20, 500, x - 14, 466);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(x - 24, 538, 12, 5);
    // Face: one eye glinting up, a small determined mouth.
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.arc(x + 8, 464, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 2, 480);
    ctx.lineTo(x + 12, 478);
    ctx.stroke();
    // Her hand lantern, held out to the right, dim until the end.
    const lx = x + 62;
    const ly = 566;
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 34, 540);
    ctx.lineTo(lx, ly - 14);
    ctx.stroke();
    const lampGlow = state.ended ? 0.5 : 0.16;
    const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
    lg.addColorStop(0, `rgba(255,217,119,${lampGlow})`);
    lg.addColorStop(1, 'rgba(255,217,119,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(lx - 46, ly - 46, 92, 92);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.roundRect(lx - 11, ly - 16, 22, 32, 5);
    ctx.fill();
    ctx.fillStyle = state.ended ? '#ffe9a8' : '#8a7a55';
    ctx.beginPath();
    ctx.roundRect(lx - 7, ly - 10, 14, 20, 3);
    ctx.fill();
  }

  function drawBeam(ctx, state, time) {
    if (!state.lampLit && !state.ended) return;
    const lens = LAYOUT.lens;
    // The beam sweeps slowly across the sea, out through the window.
    const sweep = state.ended ? -0.12 : Math.sin(time * 0.00045) * 0.16;
    const baseAngle = -0.18 + sweep;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(lens.x, lens.y);
    ctx.rotate(baseAngle);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255,217,119,0.55)');
    beam.addColorStop(0.6, 'rgba(255,217,119,0.18)');
    beam.addColorStop(1, 'rgba(255,217,119,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(640, -86);
    ctx.lineTo(640, 86);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Paint the whole scene, without any UI chrome. `state` carries the world's
  // flags; `time` is the animation clock in milliseconds.
  function drawScene(ctx, state, time) {
    // Back wall: warm wood planks with brush texture.
    planks(ctx, 0, 0, FIELD.width, LAYOUT.wallBottom, 92, PALETTE.wood, '#3d2716', '#8a6238');
    paintDabs(ctx, wallDabs);
    // A framed chart on the wall, and a shelf with jars.
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(96, 96, 150, 118);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(104, 104, 134, 102);
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(120, 186);
    ctx.quadraticCurveTo(150, 130, 190, 160);
    ctx.quadraticCurveTo(215, 180, 226, 140);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(200, 128, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(96, 214, 150, 10);
    // Coiled rope hanging by the stairs.
    ctx.strokeStyle = '#a8875a';
    ctx.lineWidth = 5;
    for (const r of [26, 20, 14]) {
      ctx.beginPath();
      ctx.arc(330, 180, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(330, 154);
    ctx.lineTo(330, 128);
    ctx.stroke();

    drawWindow(ctx, state, time);
    drawStairsAndLens(ctx, state, time);
    drawHangingLamp(ctx, state);
    drawDesk(ctx);
    drawChest(ctx, state);

    // Floor: darker planks, a braided rug, brush texture.
    planks(ctx, 0, LAYOUT.wallBottom, FIELD.width, FIELD.height - LAYOUT.wallBottom, 110, '#5d4126', '#3d2716', '#8a6238');
    paintDabs(ctx, floorDabs);
    ctx.fillStyle = '#7a3b2e';
    ctx.beginPath();
    ctx.ellipse(700, 700, 330, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8624a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(700, 700, 300, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(700, 700, 262, 29, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Baseboard where wall meets floor.
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(0, LAYOUT.wallBottom - 8, FIELD.width, 10);

    drawWren(ctx, state, time);
    drawBeam(ctx, state, time);

    // Warm lamplight wash once the lens burns.
    if (state.lampLit || state.ended) {
      const wash = ctx.createRadialGradient(650, 148, 40, 650, 400, 760);
      wash.addColorStop(0, 'rgba(255,190,90,0.14)');
      wash.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }

    // Vignette: the painted corners fall into shadow.
    const vig = ctx.createRadialGradient(640, 380, 260, 640, 400, 780);
    vig.addColorStop(0, 'rgba(10,12,24,0)');
    vig.addColorStop(1, 'rgba(10,12,24,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  return { drawScene, rgba };
}
