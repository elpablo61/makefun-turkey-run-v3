// Gobble Dash — Pip the turkey: running, jumping, dashing and hiding.
// Movement lives here; collisions and scoring live in main.js, so this
// file only answers "where is the turkey and what is it doing".

import {
  GRAVITY, GROUND_Y, TURKEY_RUN_SPEED, TURKEY_DASH_SPEED, TURKEY_DASH_TIME,
  TURKEY_DASH_COOLDOWN, TURKEY_JUMP_SPEED, TURKEY_WIDTH, TURKEY_HEIGHT,
} from './config.js';
import { drawTurkey, drawHaystack } from './art.js';

export function createTurkey(x) {
  return {
    x, y: GROUND_Y, vx: 0, vy: 0,
    facing: 1,
    onGround: true,
    hiding: false,
    hideSpot: null,
    dashTime: 0,
    dashCooldown: 0,
    runPhase: 0,
    stumble: 0,
    invuln: 0,
    blinkTimer: 2 + Math.random() * 2,
    blink: false,
    scared: false,
  };
}

export function updateTurkey(turkey, input, dt, level, floors = []) {
  const left = input.isHeld('left');
  const right = input.isHeld('right');
  const wantHide = input.isHeld('hide');

  turkey.blinkTimer -= dt;
  if (turkey.blinkTimer <= 0) {
    turkey.blink = !turkey.blink;
    turkey.blinkTimer = turkey.blink ? 0.12 : 1.8 + Math.random() * 2.4;
  }
  if (turkey.invuln > 0) turkey.invuln -= dt;
  if (turkey.stumble > 0) turkey.stumble -= dt;
  if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;

  // Hiding: only inside a haystack, only on the ground, never mid-dash.
  const spot = level.haystacks.find((h) => Math.abs(turkey.x - h.x) < h.w / 2 + 10);
  if (wantHide && spot && turkey.onGround && turkey.dashTime <= 0) {
    if (!turkey.hiding) {
      turkey.hiding = true;
      turkey.hideSpot = spot;
      turkey.x = spot.x;
      turkey.vx = 0;
    }
  } else if (turkey.hiding && (!wantHide || !spot)) {
    turkey.hiding = false;
    turkey.hideSpot = null;
  }

  if (turkey.hiding) {
    turkey.vy = 0;
    turkey.y = GROUND_Y;
    return;
  }

  // Dash: a short burst, then a cooldown. The turkey cannot steer mid-dash.
  if (input.wasPressed('dash') && turkey.dashCooldown <= 0 && turkey.stumble <= 0) {
    turkey.dashTime = TURKEY_DASH_TIME;
    turkey.dashCooldown = TURKEY_DASH_COOLDOWN;
  }

  let speed = TURKEY_RUN_SPEED;
  if (turkey.stumble > 0) speed *= 0.62;
  if (turkey.dashTime > 0) {
    turkey.dashTime -= dt;
    turkey.vx = turkey.facing * TURKEY_DASH_SPEED;
  } else if (left && !right) {
    turkey.vx = -speed;
    turkey.facing = -1;
  } else if (right && !left) {
    turkey.vx = speed;
    turkey.facing = 1;
  } else {
    turkey.vx = 0;
  }

  if (input.wasPressed('jump') && turkey.onGround && turkey.stumble <= 0) {
    turkey.vy = -TURKEY_JUMP_SPEED;
    turkey.onGround = false;
  }

  const prevY = turkey.y;
  turkey.vy += GRAVITY * dt;
  turkey.x += turkey.vx * dt;
  turkey.y += turkey.vy * dt;
  // Land on an oven top (a floor) when falling onto it, else the ground.
  let landed = false;
  if (turkey.vy >= 0) {
    for (const floor of floors) {
      if (prevY <= floor.top && turkey.y >= floor.top
        && turkey.x + 12 > floor.left && turkey.x - 12 < floor.right) {
        turkey.y = floor.top;
        turkey.vy = 0;
        turkey.onGround = true;
        landed = true;
        break;
      }
    }
  }
  if (!landed) {
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
    } else if (turkey.onGround && turkey.y < GROUND_Y) {
      // Walked off a floor's edge: no longer supported, start falling.
      const supported = floors.some((floor) => turkey.y === floor.top
        && turkey.x + 12 > floor.left && turkey.x - 12 < floor.right);
      if (!supported) turkey.onGround = false;
    }
  }

  // The turkey never runs off the stage: the farm gate at the left and the
  // exit gate at the right are the walls of the world.
  turkey.x = Math.max(30, Math.min(level.length - 30, turkey.x));

  if (Math.abs(turkey.vx) > 10 && turkey.onGround) {
    turkey.runPhase += dt * (turkey.dashTime > 0 ? 22 : 11);
  }
}

export function turkeyBounds(turkey) {
  return {
    left: turkey.x - TURKEY_WIDTH / 2 + 6,
    right: turkey.x + TURKEY_WIDTH / 2 - 6,
    top: turkey.y - TURKEY_HEIGHT,
    bottom: turkey.y,
  };
}

export function drawTurkeyEntity(ctx, turkey, time) {
  if (turkey.invuln > 0 && Math.floor(time * 14) % 2 === 0) return; // hurt flash
  if (turkey.hiding && turkey.hideSpot) {
    // Crouched inside the haystack: body low, head peeking out the top.
    drawTurkey(ctx, turkey.x, turkey.y + 16, turkey.facing, 0, { crouch: true, blink: turkey.blink });
    drawHaystack(ctx, turkey.hideSpot.x, GROUND_Y, turkey.hideSpot.w);
    return;
  }
  drawTurkey(ctx, turkey.x, turkey.y, turkey.facing, turkey.runPhase, {
    scared: turkey.scared,
    dash: turkey.dashTime > 0,
    blink: turkey.blink,
  });
}
