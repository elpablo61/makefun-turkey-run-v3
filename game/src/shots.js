// Gobble Dash — screenshot poses, driven by the URL (?shot=start|play|
// kitchen|end|caught&seed=N). Each pose sets the real game state to a
// lively moment and freezes it, so the screenshot is a true render of the
// game's own code, held still long enough to capture. No gameplay code
// reads the shot parameter; it only poses what the player would see.

import { GROUND_Y, VIEW_W } from './config.js';
import { FARMER_STATES } from './farmer.js';

function freeze(game) {
  game.freezePose = true;
  game.banner = null;
}

function poseChase(game, stageIndex, turkeyX, farmerGap, opts = {}) {
  game.state = 'playing';
  game.loadStage(stageIndex);
  game.banner = null;
  game.turkey.x = turkeyX;
  game.turkey.y = opts.jump ? GROUND_Y - 90 : GROUND_Y;
  game.turkey.vy = 0;
  game.turkey.onGround = !opts.jump;
  game.turkey.facing = 1;
  game.turkey.runPhase = 2.4;
  game.farmer.x = turkeyX - farmerGap;
  game.farmer.state = FARMER_STATES.CHASE;
  game.farmer.stateTime = 0.8;
  game.farmer.facing = 1;
  game.farmer.walkPhase = 1.2;
  game.camX = Math.max(0, Math.min(game.stage.length - VIEW_W, turkeyX - 300));
  game.cornCount = opts.corn ?? 7;
  game.maxDistance = turkeyX;
  game.lives = opts.lives ?? 3;
  // A few dust puffs behind the turkey, as if it just dashed.
  for (let i = 0; i < 4; i += 1) {
    game.particles.push({
      kind: 'dust', x: turkeyX - 30 - i * 18, y: GROUND_Y - 2,
      vx: -30, vy: -14, life: 0.4, maxLife: 0.45,
    });
  }
  freeze(game);
}

export function poseForScreenshot(game, params) {
  const shot = params.get('shot') || 'start';

  if (shot === 'start') {
    // The title screen, exactly as a player sees it. Nothing to pose.
    return;
  }

  if (shot === 'play') {
    // Farmyard, mid-chase: Gus right behind Pip, corn ahead, HUD live.
    poseChase(game, 0, 980, 130, { corn: 7 });
    return;
  }

  if (shot === 'kitchen') {
    // The kitchen: Pip jumping the oven's hot grate as Gus hurls a knife.
    poseChase(game, 2, 1290, 170, { jump: true, corn: 14, lives: 2 });
    game.hazards.thrown.push({
      x: 1090, y: GROUND_Y - 130, vx: 430, vy: -60,
      angle: 0.6, stuck: false, stuckTime: 0, gone: false,
    });
    return;
  }

  if (shot === 'end') {
    // The escape: Pip made it to the woods, score on the board.
    game.state = 'playing';
    game.loadStage(2);
    game.banner = null;
    game.cornCount = 26;
    game.distanceBase = 3400 + 3900;
    game.maxDistance = 3500;
    game.lives = 2;
    game.turkey.x = 3400;
    game.camX = Math.max(0, game.stage.length - VIEW_W);
    game.endRun(true);
    freeze(game);
    return;
  }

  if (shot === 'caught') {
    // Caught: Gus got his dinner, with the farmyard behind the panel.
    game.state = 'playing';
    game.loadStage(0);
    game.banner = null;
    game.cornCount = 5;
    game.maxDistance = 1400;
    game.lives = 0;
    game.endRun(false);
    freeze(game);
  }
}
