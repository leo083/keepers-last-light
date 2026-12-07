// Boot and the one loop: input is read as it arrives, the world advances, the
// dialogue types, and the renderer paints what is there.
//
// ?seed=N fixes the painted scene. ?shot=start|play|inventory|end (with &seed=N)
// stages that scene instead of running the loop, paints it at once and sets
// window.__shotReady for a screenshot.
import { DIALOGUE, HOTSPOTS } from './config.js';
import { createRandom } from './random.js';
import { createPainter } from './paint.js';
import { createWorld, SOUND_CHORD, SOUND_HORN } from './world.js';
import { createDialogue } from './dialogue.js';
import { createInput, KEY_INVENTORY, KEY_MUTE, KEY_RESTART } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const painter = createPainter(seed);
const world = createWorld();
const dialogue = createDialogue();
const audio = createAudio();
const renderer = createRenderer(canvas, painter);

function announce(message) {
  status.textContent = message;
}

function startFresh() {
  world.reset();
  dialogue.clear();
  dialogue.say('Wren', DIALOGUE.opening);
  announce("The Keeper's Last Light. Relight the great lamp before the Meridian arrives.");
}

function clickHotspot(id, now) {
  const result = world.activate(id, now);
  if (result.line !== null) dialogue.say('Wren', result.line);
  if (result.sound !== null) audio.play(result.sound);
  if (result.line !== null) announce(`Wren: ${result.line}`);
}

function clickInventory(x, y) {
  const box = renderer.INVENTORY_BOX;
  if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h) return false;
  const slot = x < box.x + box.w / 2 ? 'key' : 'matches';
  const held = slot === 'key' ? world.state.hasKey : world.state.hasMatches;
  if (held) {
    world.state.selected = slot;
    audio.play('click');
  }
  return true;
}

function runShot(name) {
  dialogue.setInstant(true);
  stageShot(name, world, dialogue);
  // Paint synchronously, twice, so the frame is settled before any screenshot.
  renderer.drawNow(world.state, dialogue, 1200);
  renderer.drawNow(world.state, dialogue, 1200);
  window.__shotReady = true;
}

function runGame() {
  startFresh();
  let last = performance.now();

  const input = createInput(canvas, {
    onHover(x, y) {
      const spot = world.hotspotAt(x, y);
      world.state.hover = spot === null ? null : spot.id;
      canvas.style.cursor = spot === null ? 'default' : 'pointer';
    },
    onClick(x, y) {
      audio.unlock();
      const now = performance.now();
      if (clickInventory(x, y)) return;
      const spot = world.hotspotAt(x, y);
      if (spot !== null) {
        clickHotspot(spot.id, now);
        return;
      }
      // A click on empty scene advances the dialogue.
      dialogue.advance();
    },
    onTab(direction) {
      const count = HOTSPOTS.length;
      world.state.focus = (world.state.focus + direction + count) % count;
      const spot = HOTSPOTS[world.state.focus];
      world.state.hover = spot.id;
      announce(`${spot.label}. Press Enter to use it.`);
    },
    onConfirm() {
      audio.unlock();
      if (dialogue.isBusy()) {
        dialogue.advance();
        return;
      }
      clickHotspot(HOTSPOTS[world.state.focus].id, performance.now());
    },
    onKey(kind) {
      if (kind === KEY_RESTART) {
        audio.unlock();
        startFresh();
        audio.play('click');
        return;
      }
      if (kind === KEY_MUTE) {
        const muted = audio.toggleMute();
        announce(muted ? 'Sound off.' : 'Sound on.');
        return;
      }
      if (kind === KEY_INVENTORY) {
        const items = world.inventory();
        if (items.length === 0) return;
        const current = items.findIndex((item) => item.id === world.state.selected);
        const next = items[(current + 1) % items.length];
        world.state.selected = next.id;
        announce(`${next.name} selected. ${next.hint}.`);
      }
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    dialogue.update(now);
    const chord = world.update(now);
    if (chord === SOUND_CHORD) {
      audio.play(SOUND_CHORD);
      audio.play(SOUND_HORN);
      dialogue.say('Wren', DIALOGUE.ending);
      announce(`Wren: ${DIALOGUE.ending}`);
    }
    renderer.draw(world.state, dialogue, now);
    last = now;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) dialogue.update(performance.now());
  });

  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
