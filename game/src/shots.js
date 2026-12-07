// The screenshot scenes behind ?shot=start|play|inventory|end. Each one sets the
// real world state a player would reach, queues the line Wren would be saying,
// and renders synchronously, so a still frame is exactly what the game looks like.
import { DIALOGUE } from './config.js';

export function stageShot(name, world, dialogue) {
  const state = world.state;
  dialogue.setInstant(true);
  dialogue.clear();
  if (name === 'play') {
    state.hasKey = true;
    state.chestOpen = true;
    state.hasMatches = true;
    state.selected = 'matches';
    state.hover = 'chest';
    dialogue.say('Wren', DIALOGUE.chestOpened);
  } else if (name === 'inventory') {
    state.hasKey = true;
    state.hasMatches = true;
    state.selected = 'key';
    state.hover = 'lens';
    dialogue.say('Wren', DIALOGUE.chestOpened);
  } else if (name === 'end') {
    state.hasKey = true;
    state.chestOpen = true;
    state.hasMatches = true;
    state.lampLit = true;
    state.ended = true;
    state.endAt = 0;
    state.selected = 'matches';
    dialogue.say('Wren', DIALOGUE.ending);
  } else {
    // start (and any unknown name): the opening moment.
    state.hover = null;
    dialogue.say('Wren', DIALOGUE.opening);
  }
  dialogue.update(performance.now());
}
