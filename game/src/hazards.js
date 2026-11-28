// Gobble Dash — the dangers: the oven's hot grate, carving knives stuck
// in the ground and thrown by Gus, rolling pumpkins and a rake to trip on.
// Each hazard knows how to move, how to draw itself and how it hurts.

import { GROUND_Y, GRAVITY } from './config.js';
import { drawOven, drawKnifeOnGround, drawThrownKnife, drawPumpkin, drawRake } from './art.js';
import { stunFarmer } from './farmer.js';

export function createHazards(stage) {
  return {
    ovens: stage.ovens.map((o) => ({ ...o })),
    knives: stage.knives.map((x) => ({ x, y: GROUND_Y })),
    thrown: [],
    pumpkins: stage.pumpkins.map((p) => ({ ...p, roll: 0, active: false, spawnIn: p.spawnIn ?? 0 })),
    rakes: stage.rakes.map((x) => ({ x, y: GROUND_Y, tripped: false })),
    throwTimer: 2.2,
    pumpkinTimer: 3.5,
  };
}

// Gus hurls a carving knife at the turkey — only in the kitchen, only
// while he is chasing, and never more often than every 2.4 seconds.
export function updateHazards(hazards, stage, farmer, turkey, dt, time, onThrow) {
  // Thrown knives fly in an arc and stick in the ground.
  for (const knife of hazards.thrown) {
    knife.vy += GRAVITY * 0.55 * dt;
    knife.x += knife.vx * dt;
    knife.y += knife.vy * dt;
    knife.angle += dt * 9;
    if (knife.y >= GROUND_Y - 4) {
      knife.y = GROUND_Y - 4;
      knife.stuck = true;
      knife.stuckTime = 0;
    }
    if (knife.stuck) {
      knife.stuckTime += dt;
      if (knife.stuckTime > 1.4) knife.gone = true;
    }
  }
  hazards.thrown = hazards.thrown.filter((k) => !k.gone && k.x > -100 && k.x < stage.length + 100);

  if (stage.knifeThrowing && farmer.state === 'chase') {
    hazards.throwTimer -= dt;
    if (hazards.throwTimer <= 0 && Math.abs(farmer.x - turkey.x) < 620 && !turkey.hiding) {
      hazards.throwTimer = 2.4 + Math.random() * 0.8;
      const dir = Math.sign(turkey.x - farmer.x) || 1;
      hazards.thrown.push({
        x: farmer.x + dir * 24,
        y: farmer.y - 60,
        vx: dir * 430,
        vy: -160,
        angle: 0,
        stuck: false,
        stuckTime: 0,
        gone: false,
      });
      onThrow();
    }
  }

  // Rolling pumpkins spawn ahead of the turkey and roll toward it.
  hazards.pumpkinTimer -= dt;
  for (const pumpkin of hazards.pumpkins) {
    if (!pumpkin.active) {
      pumpkin.spawnIn -= dt;
      if (pumpkin.spawnIn <= 0 && turkey.x > pumpkin.x - 900 && turkey.x < pumpkin.x - 300) {
        pumpkin.active = true;
      }
      continue;
    }
    pumpkin.x += pumpkin.vx * dt;
    pumpkin.roll += (pumpkin.vx / 18) * dt;
    // A pumpkin under Gus's boots sends him sprawling — comic relief.
    if (Math.abs(pumpkin.x - farmer.x) < 30 && Math.abs(farmer.y - GROUND_Y) < 4) {
      stunFarmer(farmer);
      pumpkin.active = false;
      pumpkin.used = true;
    }
    if (pumpkin.x < -60 || pumpkin.x > stage.length + 60) {
      pumpkin.active = false;
      pumpkin.used = true;
    }
  }
  if (hazards.pumpkinTimer <= 0) {
    hazards.pumpkinTimer = 4 + Math.random() * 2;
    const idle = hazards.pumpkins.find((p) => !p.active && !p.used);
    if (idle) {
      idle.active = true;
      idle.x = Math.min(stage.length - 80, turkey.x + 700);
      idle.vx = -170 - Math.random() * 60;
    }
  }
}

export function hazardHitsTurkey(hazards, turkey) {
  const hits = [];
  if (turkey.invuln > 0 || turkey.hiding) return hits;
  // Ground hazards only bite feet on the floor: standing on an oven top
  // (or mid-jump) is safe from them. Thrown knives are checked separately.
  const onFloor = turkey.y >= GROUND_Y - 2;
  const b = {
    left: turkey.x - 17, right: turkey.x + 17,
    top: turkey.y - 50, bottom: turkey.y,
  };
  // Oven grate: only dangerous on the ground — jump clean over it.
  for (const oven of hazards.ovens) {
    const zoneLeft = oven.x - oven.w / 2 - 14;
    const zoneRight = oven.x + oven.w / 2 + 14;
    if (onFloor && turkey.onGround && b.right > zoneLeft && b.left < zoneRight) {
      hits.push({ kind: 'oven', x: oven.x });
    }
  }
  // Knives stuck in the ground.
  for (const knife of hazards.knives) {
    if (onFloor && turkey.onGround && Math.abs(turkey.x - knife.x) < 24) {
      hits.push({ kind: 'knife', x: knife.x });
    }
  }
  // Thrown knives in flight.
  for (const knife of hazards.thrown) {
    if (!knife.stuck && Math.abs(knife.x - turkey.x) < 22 && knife.y > b.top && knife.y < b.bottom + 6) {
      hits.push({ kind: 'knife', x: knife.x });
      knife.gone = true;
    }
  }
  // Rolling pumpkins.
  for (const pumpkin of hazards.pumpkins) {
    if (pumpkin.active && onFloor && turkey.onGround && Math.abs(turkey.x - pumpkin.x) < 34) {
      hits.push({ kind: 'pumpkin', x: pumpkin.x });
      pumpkin.active = false;
      pumpkin.used = true;
    }
  }
  // The rake: a trip, not a wound — it stumbles the turkey.
  for (const rake of hazards.rakes) {
    if (!rake.tripped && onFloor && turkey.onGround && Math.abs(turkey.x - rake.x) < 20) {
      rake.tripped = true;
      hits.push({ kind: 'rake', x: rake.x });
    }
  }
  return hits;
}

export function drawHazards(ctx, hazards, time) {
  for (const oven of hazards.ovens) drawOven(ctx, oven.x, GROUND_Y, oven.w, oven.h, time);
  for (const knife of hazards.knives) drawKnifeOnGround(ctx, knife.x, GROUND_Y, time);
  for (const knife of hazards.thrown) {
    if (knife.stuck) drawKnifeOnGround(ctx, knife.x, GROUND_Y, time);
    else drawThrownKnife(ctx, knife.x, knife.y, knife.angle);
  }
  for (const pumpkin of hazards.pumpkins) {
    if (pumpkin.active) drawPumpkin(ctx, pumpkin.x, GROUND_Y - 18, 18, pumpkin.roll);
  }
  for (const rake of hazards.rakes) drawRake(ctx, rake.x, GROUND_Y, rake.tripped);
}
