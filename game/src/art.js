// Gobble Dash — all art is drawn in code, no image files.
// Each function draws one thing at (x, y), where y is the ground (feet)
// line, facing right when facing = 1 and left when facing = -1.
// The turkey is Pip, a plump brown bird with a fanned tail; the farmer is
// Gus, in overalls and a straw hat, pitchfork in hand.

import { PALETTE as P } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Pip the turkey. phase animates the legs and bob while running;
// scared widens the eye and ruffles the tail; crouch squashes the body
// for hiding in a haystack.
export function drawTurkey(ctx, x, y, facing, phase, opts = {}) {
  const { scared = false, crouch = false, dash = false, blink = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  if (crouch) ctx.scale(1, 0.62);
  const bob = Math.sin(phase * 2) * (crouch ? 0 : 2);
  const legSwing = Math.sin(phase * 2) * 7;

  // Fanned tail feathers, left of the body.
  const tailColors = [P.featherRed, P.featherOrange, P.featherGold, P.featherGreen, P.featherBlue];
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI * (0.12 + i * 0.19) + (scared ? -0.12 : 0);
    const len = scared ? 34 : 30;
    ctx.save();
    ctx.translate(-14, -26 + bob);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, 7, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    circle(ctx, 0, -len + 5, 3);
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -12 + bob);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -12 + bob);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Body.
  ctx.fillStyle = P.turkeyBrown;
  ellipse(ctx, 0, -26 + bob, 20, 17);
  ctx.fillStyle = P.turkeyDark;
  ellipse(ctx, -3, -22 + bob, 13, 11);

  // Wing.
  ctx.fillStyle = P.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-2, -26 + bob, 11, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.featherGold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-10, -28 + bob);
  ctx.lineTo(-2, -22 + bob);
  ctx.stroke();

  // Neck and head.
  ctx.fillStyle = P.turkeyBrown;
  ctx.beginPath();
  ctx.ellipse(14, -42 + bob, 7, 10, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d97b6c';
  circle(ctx, 17, -52 + bob, 7.5);

  // Beak.
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(22, -54 + bob);
  ctx.lineTo(31, -51 + bob);
  ctx.lineTo(22, -48 + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c94f32';
  ctx.beginPath();
  ctx.ellipse(24, -46 + bob, 3, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Eye.
  if (!blink) {
    ctx.fillStyle = '#fff';
    circle(ctx, 19, -54 + bob, 3);
    ctx.fillStyle = '#1d1206';
    circle(ctx, 20, -54 + bob, scared ? 2.2 : 1.6);
  } else {
    ctx.strokeStyle = '#1d1206';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, -54 + bob);
    ctx.lineTo(22, -54 + bob);
    ctx.stroke();
  }

  // Dash speed lines.
  if (dash) {
    ctx.strokeStyle = 'rgba(255,246,224,0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const ly = -18 - i * 9 + bob;
      ctx.beginPath();
      ctx.moveTo(-30 - i * 4, ly);
      ctx.lineTo(-44 - i * 4, ly);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Gus the farmer. walkPhase swings legs and arms; alert shows a red "!"
// above his hat; stunned draws dizzy spiral eyes and stars.
export function drawFarmer(ctx, x, y, facing, walkPhase, opts = {}) {
  const { alert = false, stunned = false, searching = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const swing = Math.sin(walkPhase) * 9;
  const bob = Math.abs(Math.sin(walkPhase)) * 2;

  // Legs (overalls).
  ctx.strokeStyle = P.farmerOveralls;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -34);
  ctx.lineTo(-5 + swing, 0);
  ctx.moveTo(5, -34);
  ctx.lineTo(5 - swing, 0);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2f16';
  ellipse(ctx, -5 + swing, -2, 8, 4);
  ellipse(ctx, 5 - swing, -2, 8, 4);

  // Body: plaid shirt.
  ctx.fillStyle = P.farmerShirt;
  ctx.fillRect(-14, -62 + bob, 28, 30);
  ctx.fillStyle = '#c94f32';
  ctx.fillRect(-14, -52 + bob, 28, 3);
  ctx.fillRect(-14, -42 + bob, 28, 3);
  ctx.fillRect(-2, -62 + bob, 3, 30);
  // Overall straps and buttons.
  ctx.fillStyle = P.farmerOveralls;
  ctx.fillRect(-10, -62 + bob, 4, 16);
  ctx.fillRect(6, -62 + bob, 4, 16);
  ctx.fillStyle = '#e9b949';
  circle(ctx, -8, -46 + bob, 2);
  circle(ctx, 8, -46 + bob, 2);

  // Arms: one holds the pitchfork, the other swings.
  ctx.strokeStyle = P.farmerShirt;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -56 + bob);
  ctx.lineTo(20, -38 + bob - swing * 0.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, -56 + bob);
  ctx.lineTo(-16, -40 + bob + swing * 0.4);
  ctx.stroke();

  // Pitchfork, held in the right hand.
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, -38 + bob - swing * 0.4);
  ctx.lineTo(30, -78 + bob);
  ctx.stroke();
  ctx.strokeStyle = P.knifeSteel;
  ctx.lineWidth = 2.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 4, -78 + bob);
    ctx.lineTo(30 + i * 5, -88 + bob);
    ctx.stroke();
  }

  // Head.
  ctx.fillStyle = '#e8b58a';
  circle(ctx, 2, -70 + bob, 10);
  // Beard.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(4, -63 + bob, 8, 5, 0, 0, Math.PI);
  ctx.fill();
  // Eyes.
  if (stunned) {
    ctx.strokeStyle = '#1d1206';
    ctx.lineWidth = 1.5;
    for (const ex of [-1, 5]) {
      ctx.beginPath();
      ctx.moveTo(ex - 2, -73 + bob);
      ctx.lineTo(ex + 2, -69 + bob);
      ctx.moveTo(ex + 2, -73 + bob);
      ctx.lineTo(ex - 2, -69 + bob);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#1d1206';
    circle(ctx, 0, -71 + bob, 1.8);
    circle(ctx, 6, -71 + bob, 1.8);
    // Angry brows while chasing or searching.
    if (alert || searching) {
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2, -76 + bob);
      ctx.lineTo(2, -74 + bob);
      ctx.moveTo(4, -74 + bob);
      ctx.lineTo(8, -76 + bob);
      ctx.stroke();
    }
  }
  // Nose.
  ctx.fillStyle = '#d99a6c';
  circle(ctx, 6, -67 + bob, 2.5);

  // Straw hat.
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(2, -77 + bob, 17, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -81 + bob, 10, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c94f32';
  ctx.fillRect(-8, -82 + bob, 20, 3);

  // Dizzy stars when stunned.
  if (stunned) {
    ctx.fillStyle = '#e9b949';
    for (let i = 0; i < 3; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + walkPhase * 0.5;
      circle(ctx, 2 + Math.cos(a) * 16, -86 + bob + Math.sin(a) * 5, 2.5);
    }
  }
  ctx.restore();

  // Alert bubble, drawn unflipped above the hat.
  if (alert) {
    ctx.save();
    ctx.translate(x, y - 108);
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

// A haystack: the turkey's hiding spot. The turkey crouches inside it.
export function drawHaystack(ctx, x, y, w) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.quadraticCurveTo(0, -w * 0.85, w / 2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b5852c';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo((i * w) / 6, -w * 0.1);
    ctx.quadraticCurveTo((i * w) / 6 + 6, -w * 0.45, (i * w) / 6 + 12, -w * 0.62);
    ctx.stroke();
  }
  ctx.fillStyle = '#c94f32';
  ctx.beginPath();
  ctx.moveTo(-4, -w * 0.8);
  ctx.lineTo(4, -w * 0.8);
  ctx.lineTo(0, -w * 0.8 - 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFence(ctx, x, y, w) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = P.wood;
  ctx.fillRect(-w / 2, -34, 6, 34);
  ctx.fillRect(w / 2 - 6, -34, 6, 34);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-w / 2 - 4, -32, w + 8, 6);
  ctx.fillRect(-w / 2 - 4, -18, w + 8, 6);
  ctx.restore();
}

export function drawCorn(ctx, x, y, bobPhase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bobPhase) * 3);
  ctx.fillStyle = P.featherGold;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a1b';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i * 4, 0, 1.6, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7a9a3d';
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.quadraticCurveTo(-14, 2, -12, -8);
  ctx.quadraticCurveTo(-6, -2, -4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, 8);
  ctx.quadraticCurveTo(14, 2, 12, -8);
  ctx.quadraticCurveTo(6, -2, 4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFeatherPickup(ctx, x, y, bobPhase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bobPhase) * 4);
  ctx.rotate(Math.sin(bobPhase * 0.7) * 0.25);
  ctx.fillStyle = P.featherGold;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 14, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff6e0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, r, roll) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(roll);
  ctx.fillStyle = '#e07b39';
  circle(ctx, 0, 0, r);
  ctx.strokeStyle = '#b85a1e';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i * r * 0.35, 0, r * 0.22, r * 0.92, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d7a3a';
  ctx.fillRect(-2, -r - 6, 5, 8);
  ctx.fillStyle = '#1d1206';
  circle(ctx, -r * 0.35, -r * 0.2, 2.5);
  circle(ctx, r * 0.35, -r * 0.2, 2.5);
  ctx.beginPath();
  ctx.arc(0, r * 0.1, r * 0.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

export function drawOven(ctx, x, y, w, h, time) {
  ctx.save();
  ctx.translate(x, y);
  // Body.
  ctx.fillStyle = '#5a5a66';
  ctx.fillRect(-w / 2, -h, w, h);
  ctx.fillStyle = '#3d3d46';
  ctx.fillRect(-w / 2, -h, w, 8);
  // Glowing door.
  const flicker = 0.75 + Math.sin(time * 9) * 0.12 + Math.sin(time * 23) * 0.08;
  ctx.fillStyle = `rgba(255, 122, 26, ${flicker})`;
  ctx.fillRect(-w / 2 + 10, -h + 26, w - 20, h - 40);
  ctx.fillStyle = '#2b1608';
  ctx.fillRect(-w / 2 + 16, -h + 32, w - 32, 8);
  // Flames licking out of the door.
  for (let i = 0; i < 3; i += 1) {
    const fx = -w / 2 + 22 + i * ((w - 44) / 2);
    const fh = 14 + Math.sin(time * 11 + i * 2.4) * 5;
    ctx.fillStyle = i % 2 ? '#ffc93d' : '#ff7a1a';
    ctx.beginPath();
    ctx.moveTo(fx - 8, -h + 34);
    ctx.quadraticCurveTo(fx, -h + 34 - fh, fx + 8, -h + 34);
    ctx.closePath();
    ctx.fill();
  }
  // Hot grate strip on the floor in front of the oven.
  ctx.fillStyle = 'rgba(255, 122, 26, 0.55)';
  ctx.fillRect(-w / 2 - 14, -4, w + 28, 4);
  ctx.fillStyle = '#3d3d46';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(-w / 2 - 10 + i * ((w + 20) / 5), -6, 3, 6);
  }
  // Warning sign.
  ctx.fillStyle = '#fff6e0';
  ctx.fillRect(-16, -h - 22, 32, 18);
  ctx.fillStyle = '#c94f32';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOT!', 0, -h - 13);
  ctx.restore();
}

export function drawKnifeOnGround(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5 + Math.sin(time * 2) * 0.03);
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(-16, -4, 14, 5);
  ctx.fillStyle = P.knifeSteel;
  ctx.beginPath();
  ctx.moveTo(-2, -6);
  ctx.lineTo(20, -2);
  ctx.lineTo(-2, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillRect(2, -4, 12, 1.5);
  ctx.restore();
}

export function drawThrownKnife(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(-18, -3, 12, 6);
  ctx.fillStyle = P.knifeSteel;
  ctx.beginPath();
  ctx.moveTo(-6, -5);
  ctx.lineTo(18, 0);
  ctx.lineTo(-6, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawRake(ctx, x, y, tripped) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tripped ? -1.2 : 0.12);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(tripped ? 26 : 8, tripped ? -34 : -40);
  ctx.stroke();
  ctx.strokeStyle = '#9aa5ab';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo((tripped ? 26 : 8) + i * 5, (tripped ? -34 : -40) - 3);
    ctx.lineTo((tripped ? 26 : 8) + i * 5, (tripped ? -34 : -40) + 6);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGate(ctx, x, y, label) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = P.wood;
  ctx.fillRect(-8, -150, 10, 150);
  ctx.fillRect(52, -150, 10, 150);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-8, -146, 70, 10);
  ctx.fillRect(-8, -96, 70, 10);
  ctx.fillRect(-8, -46, 70, 10);
  ctx.fillStyle = '#5d7a3a';
  ctx.beginPath();
  ctx.moveTo(27, -190);
  ctx.quadraticCurveTo(60, -170, 27, -150);
  ctx.quadraticCurveTo(-6, -170, 27, -190);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 27, -128);
  ctx.restore();
}

export function drawCheckpointFlag(ctx, x, y, reached, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -72);
  ctx.stroke();
  const wave = Math.sin(time * 5) * 3;
  ctx.fillStyle = reached ? '#5d7a3a' : '#c9c9c9';
  ctx.beginPath();
  ctx.moveTo(0, -72);
  ctx.quadraticCurveTo(18, -70 + wave, 34, -64);
  ctx.lineTo(34, -52);
  ctx.quadraticCurveTo(18, -58 + wave, 0, -56);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = P.barnRed;
  ctx.fillRect(-90, -120, 180, 120);
  ctx.beginPath();
  ctx.moveTo(-100, -120);
  ctx.lineTo(0, -180);
  ctx.lineTo(100, -120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.barnDark;
  ctx.beginPath();
  ctx.moveTo(-100, -120);
  ctx.lineTo(0, -180);
  ctx.lineTo(100, -120);
  ctx.lineTo(100, -132);
  ctx.lineTo(0, -192);
  ctx.lineTo(-100, -132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.fillRect(-28, -64, 56, 64);
  ctx.strokeStyle = P.barnDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-28, -64);
  ctx.lineTo(28, 0);
  ctx.moveTo(28, -64);
  ctx.lineTo(-28, 0);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(-70, -100, 28, 24);
  ctx.fillRect(42, -100, 28, 24);
  ctx.restore();
}

export function drawAutumnTree(ctx, x, y, scale, hue) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6e4423';
  ctx.fillRect(-7, -70, 14, 70);
  ctx.fillStyle = hue;
  circle(ctx, 0, -96, 42);
  circle(ctx, -32, -76, 28);
  circle(ctx, 32, -76, 28);
  ctx.fillStyle = 'rgba(255,246,224,0.25)';
  circle(ctx, -14, -108, 14);
  ctx.restore();
}
