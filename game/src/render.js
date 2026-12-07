// Per-frame compositing: the painted scene, then the hotspot halos and labels,
// then the title, objective, dialogue box, inventory strip and ending overlay.
// The canvas backing store is the fixed 1280x800 field; CSS scales it to fit.
import { DIALOGUE, END_SUB, END_TITLE, FIELD, FONT_SERIF, FONT_SANS, HOTSPOTS, OBJECTIVE, PALETTE, RESTART_HINT, TITLE } from './config.js';

const DIALOGUE_BOX = { x: 24, y: 664, w: 748, h: 120 };
const INVENTORY_BOX = { x: 788, y: 664, w: 468, h: 120 };

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas, painter) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, font = FONT_SANS, weight = '') {
    ctx.font = `${weight} ${size}px ${font}`.trim();
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function drawHotspots(state, time) {
    const pulse = 0.55 + Math.sin(time * 0.0022) * 0.25;
    for (let i = 0; i < HOTSPOTS.length; i += 1) {
      const spot = HOTSPOTS[i];
      const isHover = state.hover === spot.id;
      const isFocus = state.focus === i;
      const cx = spot.x + spot.w / 2;
      const cy = spot.y + spot.h / 2;
      // Soft amber halo, brighter on hover or keyboard focus.
      const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, spot.w * 0.75);
      halo.addColorStop(0, `rgba(242,165,65,${isHover || isFocus ? 0.30 : 0.13 * pulse + 0.06})`);
      halo.addColorStop(1, 'rgba(242,165,65,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(spot.x - 30, spot.y - 30, spot.w + 60, spot.h + 60);
      // Dashed outline so the hotspot reads as usable in a still frame.
      ctx.save();
      ctx.strokeStyle = isHover || isFocus ? 'rgba(255,217,119,0.95)' : `rgba(242,165,65,${0.45 + 0.3 * pulse})`;
      ctx.lineWidth = isHover || isFocus ? 3 : 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 0.01;
      ctx.beginPath();
      ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 14);
      ctx.stroke();
      ctx.restore();
      // Sparkle marker at the hotspot's corner.
      const sx = spot.x + spot.w - 8;
      const sy = spot.y + 8;
      const tw = 5 + Math.sin(time * 0.003 + i) * 2;
      ctx.fillStyle = 'rgba(255,243,196,0.95)';
      ctx.beginPath();
      ctx.moveTo(sx, sy - tw);
      ctx.quadraticCurveTo(sx, sy, sx + tw, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + tw);
      ctx.quadraticCurveTo(sx, sy, sx - tw, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - tw);
      ctx.fill();
      // Label on hover or keyboard focus.
      if (isHover || isFocus) {
        ctx.font = `600 17px ${FONT_SANS}`;
        const labelWidth = ctx.measureText(spot.label).width + 24;
        const lx = Math.min(Math.max(cx - labelWidth / 2, 8), FIELD.width - labelWidth - 8);
        const ly = spot.y - 34;
        ctx.fillStyle = 'rgba(20,16,10,0.85)';
        ctx.beginPath();
        ctx.roundRect(lx, ly, labelWidth, 26, 8);
        ctx.fill();
        text(spot.label, lx + labelWidth / 2, ly + 18, 17, '#f6e7c8', 'center', FONT_SANS, '600');
      }
    }
  }

  function drawTitleBar(state) {
    ctx.fillStyle = 'rgba(16,26,48,0.72)';
    ctx.beginPath();
    ctx.roundRect(20, 16, 470, 66, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,165,65,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(20, 16, 470, 66, 10);
    ctx.stroke();
    text(TITLE, 38, 44, 25, '#f6e7c8', 'left', FONT_SERIF, '700');
    text(state.lampLit ? 'The lamp burns — the Meridian is coming home.' : OBJECTIVE, 38, 68, 14, '#c9b98f', 'left', FONT_SANS);
  }

  function drawDialogueBox(dialogue) {
    const box = DIALOGUE_BOX;
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.parchmentDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, 12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,100,60,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(box.x + 6, box.y + 6, box.w - 12, box.h - 12, 8);
    ctx.stroke();
    const { speaker, line } = dialogue.text();
    text(speaker, box.x + 22, box.y + 30, 16, '#7a5a1e', 'left', FONT_SERIF, '700');
    ctx.font = `19px ${FONT_SERIF}`;
    ctx.fillStyle = '#2b2118';
    ctx.textAlign = 'left';
    const lines = wrapText(ctx, line, box.w - 44);
    for (let i = 0; i < lines.length; i += 1) {
      ctx.fillText(lines[i], box.x + 22, box.y + 60 + i * 26);
    }
  }

  function drawKeyIcon(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-6, 20);
    ctx.moveTo(-6, 14);
    ctx.lineTo(2, 14);
    ctx.moveTo(-6, 20);
    ctx.lineTo(2, 20);
    ctx.stroke();
    ctx.restore();
  }

  function drawMatchesIcon(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = PALETTE.matchRed;
    ctx.beginPath();
    ctx.roundRect(-16, -8, 32, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#f6e7c8';
    ctx.fillRect(-11, -4, 22, 12);
    ctx.fillStyle = '#7a6a4a';
    ctx.font = 'bold 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 0, 5);
    ctx.strokeStyle = '#d9c48f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(-12, -16);
    ctx.moveTo(4, -8);
    ctx.lineTo(8, -17);
    ctx.stroke();
    ctx.fillStyle = '#8a5a1e';
    ctx.beginPath();
    ctx.arc(-12, -17, 2.5, 0, Math.PI * 2);
    ctx.arc(8, -18, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawInventory(state) {
    const box = INVENTORY_BOX;
    ctx.fillStyle = 'rgba(16,26,48,0.78)';
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,165,65,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, 12);
    ctx.stroke();
    text('Satchel', box.x + 18, box.y + 26, 13, '#c9b98f', 'left', FONT_SANS, '600');
    const slots = [
      { id: 'key', name: 'Brass key', held: state.hasKey, draw: drawKeyIcon },
      { id: 'matches', name: 'Box of matches', held: state.hasMatches, draw: drawMatchesIcon },
    ];
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i];
      const sx = box.x + 18 + i * 222;
      const sy = box.y + 36;
      const sw = 204;
      const sh = 68;
      const selected = state.selected === slot.id;
      ctx.fillStyle = selected ? 'rgba(242,165,65,0.22)' : 'rgba(246,231,200,0.07)';
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#f2a541' : 'rgba(246,231,200,0.3)';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 10);
      ctx.stroke();
      if (slot.held) {
        slot.draw(sx + 34, sy + sh / 2, 1.15);
        text(slot.name, sx + 62, sy + 30, 16, '#f6e7c8', 'left', FONT_SANS, '600');
        text(selected ? 'Selected — click its use' : 'Click to select', sx + 62, sy + 52, 12, '#9aa7b8', 'left', FONT_SANS);
      } else {
        ctx.strokeStyle = 'rgba(246,231,200,0.25)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.roundRect(sx + 14, sy + 16, 40, 36, 8);
        ctx.stroke();
        ctx.setLineDash([]);
        text('Empty', sx + 62, sy + 30, 16, '#7d8aa0', 'left', FONT_SANS);
        text(slot.name, sx + 62, sy + 52, 12, '#5d6b80', 'left', FONT_SANS);
      }
    }
  }

  function drawEnding(state) {
    if (!state.ended) return;
    ctx.fillStyle = 'rgba(10,14,28,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const pw = 640;
    const ph = 210;
    const px = (FIELD.width - pw) / 2;
    const py = 250;
    ctx.fillStyle = 'rgba(16,26,48,0.92)';
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 16);
    ctx.stroke();
    text(END_TITLE, FIELD.width / 2, py + 62, 40, '#ffd977', 'center', FONT_SERIF, '700');
    text(DIALOGUE.ending, FIELD.width / 2, py + 106, 20, '#f6e7c8', 'center', FONT_SERIF);
    text(END_SUB, FIELD.width / 2, py + 142, 16, '#c9b98f', 'center', FONT_SANS);
    text(RESTART_HINT, FIELD.width / 2, py + 176, 15, '#9aa7b8', 'center', FONT_SANS);
  }

  // Paint one frame: scene, hotspots, chrome. `dialogue` is the dialogue module.
  function draw(state, dialogue, time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.deepNight;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    painter.drawScene(ctx, state, time);
    drawHotspots(state, time);
    drawTitleBar(state);
    drawDialogueBox(dialogue);
    drawInventory(state);
    drawEnding(state);
  }

  function drawNow(state, dialogue, time) {
    resize();
    draw(state, dialogue, time);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, drawNow, DIALOGUE_BOX, INVENTORY_BOX };
}
