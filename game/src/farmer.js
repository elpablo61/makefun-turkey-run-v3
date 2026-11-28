// Gobble Dash — Gus the farmer: patrol, suspicion, chase, search, stun.
// Gus only ever sees the turkey when it is in front of him, within sight
// range, and not hidden in a haystack. Lose him in the hay and he searches
// the last place he saw you, then gives up and goes back to patrolling.
// A rolling pumpkin under his boots sends him sprawling.

import { GROUND_Y } from './config.js';
import { drawFarmer } from './art.js';

export const FARMER_STATES = {
  PATROL: 'patrol',
  SUSPICIOUS: 'suspicious',
  CHASE: 'chase',
  SEARCH: 'search',
  STUNNED: 'stunned',
};

export function createFarmer(x, speed) {
  return {
    x, y: GROUND_Y, vx: 0,
    facing: -1,
    state: FARMER_STATES.PATROL,
    patrolMin: Math.max(40, x - 160),
    patrolMax: x + 160,
    patrolSpeed: speed * 0.45,
    chaseSpeed: speed,
    walkPhase: 0,
    stateTime: 0,
    suspiciousTime: 0.55,
    searchTime: 2.4,
    stunTime: 1.6,
    lastSeenX: x,
    lostSightTime: 0,
    alertShown: false,
    speed,
  };
}

function canSeeFarmer(farmer, turkey) {
  if (turkey.hiding) return false;
  const dx = turkey.x - farmer.x;
  const facingSign = Math.sign(dx) || 1;
  // Gus sees ahead of him, 520px, and a little behind him too.
  if (facingSign === farmer.facing) return Math.abs(dx) < 520;
  return Math.abs(dx) < 130;
}

export function updateFarmer(farmer, turkey, level, dt, onSpotted) {
  farmer.stateTime += dt;
  const seen = canSeeFarmer(farmer, turkey);
  if (seen) {
    farmer.lastSeenX = turkey.x;
    farmer.lostSightTime = 0;
  } else {
    farmer.lostSightTime += dt;
  }

  switch (farmer.state) {
    case FARMER_STATES.PATROL: {
      farmer.vx = farmer.facing * farmer.patrolSpeed;
      farmer.x += farmer.vx * dt;
      if (farmer.x < farmer.patrolMin) { farmer.x = farmer.patrolMin; farmer.facing = 1; }
      if (farmer.x > farmer.patrolMax) { farmer.x = farmer.patrolMax; farmer.facing = -1; }
      if (seen) {
        farmer.state = FARMER_STATES.SUSPICIOUS;
        farmer.stateTime = 0;
        farmer.alertShown = true;
        onSpotted();
      }
      break;
    }
    case FARMER_STATES.SUSPICIOUS: {
      farmer.vx = 0;
      farmer.facing = Math.sign(turkey.x - farmer.x) || farmer.facing;
      if (farmer.stateTime >= farmer.suspiciousTime) {
        farmer.state = seen ? FARMER_STATES.CHASE : FARMER_STATES.PATROL;
        farmer.stateTime = 0;
      }
      break;
    }
    case FARMER_STATES.CHASE: {
      const dir = Math.sign(turkey.x - farmer.x) || 1;
      farmer.facing = dir;
      let speed = farmer.chaseSpeed;
      // Fences slow Gus down while he climbs them: the turkey's head start.
      const onFence = level.fences.some((f) => Math.abs(farmer.x - f.x) < f.w / 2 + 8);
      if (onFence) speed *= 0.42;
      farmer.vx = dir * speed;
      farmer.x += farmer.vx * dt;
      // Cornered in a haystack: if Gus reaches the haystack the turkey is
      // hiding in, the jig is up — he yanks the turkey out.
      if (turkey.hiding && turkey.hideSpot && Math.abs(farmer.x - turkey.hideSpot.x) < 46) {
        turkey.hiding = false;
        turkey.hideSpot = null;
      }
      if (!seen && farmer.lostSightTime > 1.1) {
        farmer.state = FARMER_STATES.SEARCH;
        farmer.stateTime = 0;
      }
      break;
    }
    case FARMER_STATES.SEARCH: {
      farmer.vx = 0;
      const dir = Math.sign(farmer.lastSeenX - farmer.x) || 1;
      farmer.facing = dir;
      farmer.x += dir * farmer.patrolSpeed * 0.7 * dt;
      // Look left, then right, then give up.
      if (Math.floor(farmer.stateTime * 2) % 2 === 0) farmer.facing = 1;
      else farmer.facing = -1;
      if (seen) {
        farmer.state = FARMER_STATES.SUSPICIOUS;
        farmer.stateTime = 0;
        farmer.alertShown = true;
        onSpotted();
      } else if (farmer.stateTime >= farmer.searchTime) {
        farmer.state = FARMER_STATES.PATROL;
        farmer.stateTime = 0;
        farmer.patrolMin = Math.max(40, farmer.x - 160);
        farmer.patrolMax = Math.min(level.length - 40, farmer.x + 160);
      }
      break;
    }
    case FARMER_STATES.STUNNED: {
      farmer.vx = 0;
      if (farmer.stateTime >= farmer.stunTime) {
        farmer.state = FARMER_STATES.SEARCH;
        farmer.stateTime = 0;
      }
      break;
    }
    default:
      break;
  }

  farmer.x = Math.max(30, Math.min(level.length - 30, farmer.x));
  farmer.walkPhase += dt * (Math.abs(farmer.vx) > 10 ? 10 : 2);
}

export function stunFarmer(farmer) {
  if (farmer.state === FARMER_STATES.STUNNED) return;
  farmer.state = FARMER_STATES.STUNNED;
  farmer.stateTime = 0;
}

export function farmerBounds(farmer) {
  return {
    left: farmer.x - 18,
    right: farmer.x + 18,
    top: farmer.y - 88,
    bottom: farmer.y,
  };
}

export function drawFarmerEntity(ctx, farmer, time) {
  const alert = farmer.state === FARMER_STATES.SUSPICIOUS && farmer.alertShown;
  const searching = farmer.state === FARMER_STATES.SEARCH;
  const stunned = farmer.state === FARMER_STATES.STUNNED;
  drawFarmer(ctx, farmer.x, farmer.y, farmer.facing, farmer.walkPhase, {
    alert, stunned, searching,
  });
  // The "!" lingers a beat after suspicion turns to chase.
  if (farmer.state === FARMER_STATES.CHASE && farmer.stateTime < 0.5) {
    ctx.save();
    ctx.translate(farmer.x, farmer.y - 108);
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c94f32';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#c94f32';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 1);
    ctx.restore();
  }
}
