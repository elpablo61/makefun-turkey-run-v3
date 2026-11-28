// Gobble Dash — everything the player sees: the autumn scenes, the HUD,
// the title and end screens, the stage banners. No game logic lives here,
// only drawing from the state main.js hands over.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE as P, MAX_LIVES } from './config.js';
import {
  drawHaystack, drawFence, drawCorn, drawFeatherPickup, drawGate,
  drawCheckpointFlag, drawBarn, drawAutumnTree, drawPumpkin, drawTurkey,
} from './art.js';
import { drawHazards } from './hazards.js';
import { drawTurkeyEntity } from './player.js';
import { drawFarmerEntity } from './farmer.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, theme) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  if (theme === 'kitchen') {
    grad.addColorStop(0, '#7a4a2b');
    grad.addColorStop(0.6, '#a86f35');
    grad.addColorStop(1, '#c98a4b');
  } else {
    grad.addColorStop(0, P.skyTop);
    grad.addColorStop(0.55, P.skyMid);
    grad.addColorStop(1, P.skyLow);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);
  if (theme === 'kitchen') return; // the kitchen window has its own sun.
  // Low autumn sun.
  ctx.fillStyle = P.sun;
  ctx.beginPath();
  ctx.arc(790, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(790, 92, 52, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(ctx, time, camX) {
  ctx.fillStyle = 'rgba(255, 246, 224, 0.85)';
  const clouds = [
    { x: 140, y: 70, s: 1 }, { x: 420, y: 110, s: 0.7 }, { x: 700, y: 56, s: 0.9 },
  ];
  for (const c of clouds) {
    const cx = ((c.x - camX * 0.15 + time * 6) % (VIEW_W + 240)) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, 52 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30 * c.s, c.y + 4, 34 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 32 * c.s, c.y + 5, 30 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, camX) {
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const wx = x + camX * 0.4;
    ctx.lineTo(x, GROUND_Y - 46 - Math.sin(wx * 0.004) * 26);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const wx = x + camX * 0.6;
    ctx.lineTo(x, GROUND_Y - 18 - Math.sin(wx * 0.006 + 2) * 12);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawFarmyardBackdrop(ctx, camX, stage) {
  drawBarn(ctx, 620 - (camX * 0.25 % 2600), GROUND_Y, 1);
  drawAutumnTree(ctx, 180 - (camX * 0.3 % 1800), GROUND_Y, 1, P.leafOrange);
  drawAutumnTree(ctx, 880 - (camX * 0.3 % 2200), GROUND_Y, 0.8, P.leafRed);
  // A distant pumpkin patch.
  for (let i = 0; i < 5; i += 1) {
    drawPumpkin(ctx, 300 + i * 60 - (camX * 0.5 % 900), GROUND_Y - 8, 9, 0);
  }
}

function drawGardenBackdrop(ctx, camX) {
  drawAutumnTree(ctx, 120 - (camX * 0.3 % 1500), GROUND_Y, 1.1, P.leafYellow);
  drawAutumnTree(ctx, 520 - (camX * 0.3 % 1900), GROUND_Y, 0.9, P.leafOrange);
  drawAutumnTree(ctx, 900 - (camX * 0.3 % 2400), GROUND_Y, 1, P.leafRed);
  for (let i = 0; i < 6; i += 1) {
    drawPumpkin(ctx, 240 + i * 70 - (camX * 0.5 % 1000), GROUND_Y - 8, 10, 0);
  }
}

function drawKitchenBackdrop(ctx, camX) {
  // Tiled wall.
  ctx.strokeStyle = 'rgba(58, 31, 13, 0.25)';
  ctx.lineWidth = 1;
  for (let y = 40; y < GROUND_Y; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let x = 0; x < VIEW_W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Window with the dusk sky outside.
  ctx.fillStyle = '#f7c873';
  ctx.fillRect(90, 60, 170, 130);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(210, 110, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(90, 56, 170, 8);
  ctx.fillRect(90, 186, 170, 8);
  ctx.fillRect(170, 56, 8, 138);
  ctx.fillRect(86, 56, 8, 138);
  ctx.fillRect(254, 56, 8, 138);
  // Hanging pots.
  for (const px of [420, 540, 660]) {
    ctx.strokeStyle = '#3a1f0d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, 54);
    ctx.stroke();
    ctx.fillStyle = '#4a4a55';
    ctx.beginPath();
    ctx.arc(px, 72, 22, 0, Math.PI);
    ctx.fill();
  }
  // A high wall shelf with the Thanksgiving plates, clear of the playfield.
  ctx.fillStyle = '#6e4423';
  ctx.fillRect(300, 218, 560, 12);
  ctx.fillStyle = '#fff6e0';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(360 + i * 110, 214, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = P.featherGold;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(415 + i * 110, 208, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, theme) {
  if (theme === 'kitchen') {
    ctx.fillStyle = '#9a6a3a';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.strokeStyle = 'rgba(58, 31, 13, 0.3)';
    ctx.lineWidth = 1;
    for (let x = 0; x < VIEW_W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x - 20, VIEW_H);
      ctx.stroke();
    }
    ctx.fillStyle = P.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    // A braided rug on the floor.
    ctx.fillStyle = 'rgba(201, 79, 50, 0.4)';
    ctx.beginPath();
    ctx.ellipse(480, GROUND_Y + 46, 220, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(233, 185, 73, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(480, GROUND_Y + 46, 180, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = P.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = P.grass;
  for (let x = 0; x < VIEW_W; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 10);
    ctx.lineTo(x + 5, GROUND_Y - 2);
    ctx.lineTo(x + 10, GROUND_Y + 10);
    ctx.closePath();
    ctx.fill();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    if (p.kind === 'leaf') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'dust') {
      ctx.fillStyle = `rgba(214, 178, 120, ${p.life / p.maxLife})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 + (1 - p.life / p.maxLife) * 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'featherBurst') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'heart') {
      ctx.fillStyle = `rgba(201, 79, 50, ${p.life / p.maxLife})`;
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('♥', p.x, p.y);
    }
  }
}

export function drawWorld(ctx, view) {
  const { stage, camX, time, turkey, farmer, hazards, particles } = view;
  ctx.save();
  drawSky(ctx, stage.theme);
  if (stage.theme !== 'kitchen') drawClouds(ctx, time, camX);
  // Hills first, then the mid-ground props, so the barn stands whole
  // instead of sinking into the hill behind it.
  if (stage.theme !== 'kitchen') drawHills(ctx, camX);
  if (stage.theme === 'farmyard') drawFarmyardBackdrop(ctx, camX, stage);
  if (stage.theme === 'garden') drawGardenBackdrop(ctx, camX);
  if (stage.theme === 'kitchen') drawKitchenBackdrop(ctx, camX);
  drawGround(ctx, stage.theme);

  ctx.save();
  ctx.translate(-camX, 0);
  // Gate at the end of the stage, checkpoint flags, fences, haystacks.
  drawGate(ctx, stage.gateX, GROUND_Y, stage.gateLabel);
  for (const cp of stage.checkpoints) drawCheckpointFlag(ctx, cp.x, GROUND_Y, cp.reached, time);
  for (const fence of stage.fences) drawFence(ctx, fence.x, GROUND_Y, fence.w);
  for (const hay of stage.haystacks) drawHaystack(ctx, hay.x, GROUND_Y, hay.w);
  for (const corn of stage.corn) {
    if (!corn.taken) drawCorn(ctx, corn.x, corn.y, time * 3 + corn.x);
  }
  for (const feather of stage.feathers) {
    if (!feather.taken) drawFeatherPickup(ctx, feather.x, feather.y, time * 3);
  }
  drawHazards(ctx, hazards, time);
  drawFarmerEntity(ctx, farmer, time);
  drawTurkeyEntity(ctx, turkey, time);
  drawParticles(ctx, particles);
  ctx.restore();
  ctx.restore();
}

function drawHeart(ctx, x, y, filled) {
  ctx.font = '22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = filled ? '#c94f32' : 'rgba(255, 246, 224, 0.35)';
  ctx.fillText('♥', x, y);
}

export function drawHUD(ctx, view) {
  const { score, lives, distance, best, stage, turkey, muted } = view;
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(43, 22, 8, 0.72)';
  roundRect(ctx, 10, 10, VIEW_W - 20, 52, 12);
  ctx.fill();

  for (let i = 0; i < MAX_LIVES; i += 1) drawHeart(ctx, 34 + i * 28, 36, i < lives);

  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${score}`, 130, 36);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#f7c873';
  ctx.fillText(`${Math.floor(distance)} m  •  BEST ${best.score}`, 300, 37);

  // Stage progress bar.
  const barX = 520;
  const barW = 220;
  ctx.fillStyle = 'rgba(255, 246, 224, 0.25)';
  roundRect(ctx, barX, 26, barW, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#e9b949';
  const progress = Math.max(0, Math.min(1, turkey.x / stage.length));
  roundRect(ctx, barX, 26, barW * progress, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, barX + barW / 2, 50);

  // Dash cooldown pip.
  const dashReady = turkey.dashCooldown <= 0;
  ctx.fillStyle = dashReady ? '#7a9a3d' : 'rgba(255, 246, 224, 0.35)';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(dashReady ? 'DASH READY [SHIFT]' : 'DASH…', VIEW_W - 46, 30);
  ctx.fillStyle = muted ? '#c94f32' : '#fff6e0';
  ctx.fillText(muted ? 'MUTED [M]' : 'SOUND [M]', VIEW_W - 46, 48);

  // "SPOTTED!" warning when Gus is chasing.
  if (view.farmer.state === 'chase') {
    ctx.fillStyle = '#c94f32';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ GUS IS ONTO YOU — RUN! ⚠', VIEW_W / 2, 92);
  }
  ctx.restore();
}

export function drawStageBanner(ctx, banner, time) {
  if (!banner) return;
  const age = time - banner.startedAt;
  const alpha = age < 0.4 ? age / 0.4 : age > 2.6 ? Math.max(0, 1 - (age - 2.6) / 0.6) : 1;
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(43, 22, 8, 0.78)';
  roundRect(ctx, 130, 180, VIEW_W - 260, 130, 16);
  ctx.fill();
  ctx.fillStyle = '#e9b949';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(banner.title, VIEW_W / 2, 222);
  ctx.fillStyle = '#fff6e0';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(banner.subtitle, VIEW_W / 2, 262);
  ctx.restore();
}

export function drawTitleScreen(ctx, view) {
  const { time, best } = view;
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#f9a55c');
  grad.addColorStop(0.6, '#f7c873');
  grad.addColorStop(1, '#fbe3a1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawClouds(ctx, time, 0);
  // Rolling hills and a barn behind the title.
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(240, 400, 480, 450);
  ctx.quadraticCurveTo(720, 500, VIEW_W, 440);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();
  drawBarn(ctx, 130, 470, 0.9);
  drawAutumnTree(ctx, 830, 470, 1, P.leafOrange);
  drawAutumnTree(ctx, 740, 470, 0.75, P.leafRed);
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, 470, VIEW_W, VIEW_H - 470);

  // The turkey, front and centre, bobbing proudly.
  const bobY = Math.sin(time * 3) * 4;
  ctx.save();
  ctx.translate(480, 466 + bobY);
  ctx.scale(1.5, 1.5);
  drawTurkey(ctx, 0, 0, 1, time * 2, { scared: false });
  ctx.restore();

  ctx.fillStyle = P.ink;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GOBBLE DASH', VIEW_W / 2, 120);
  ctx.fillStyle = '#c94f32';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('— The Great Thanksgiving Escape —', VIEW_W / 2, 168);
  ctx.fillStyle = P.ink;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Pip the turkey is on the menu tonight. Outrun Gus the farmer,', VIEW_W / 2, 210);
  ctx.fillText('dodge the oven and the carving knife — and make it to the woods!', VIEW_W / 2, 234);

  ctx.fillStyle = 'rgba(43, 22, 8, 0.8)';
  roundRect(ctx, 250, 258, VIEW_W - 500, 118, 12);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('← → / A D — run      SPACE — jump      SHIFT — dash', VIEW_W / 2, 284);
  ctx.fillText('↓ / S — hide in a haystack      P — pause      M — mute', VIEW_W / 2, 310);
  ctx.fillText('Grab corn for points. A golden feather restores a heart.', VIEW_W / 2, 336);
  ctx.fillText('Three stages: farmyard → garden → kitchen. Escape all three!', VIEW_W / 2, 360);

  const pulse = 0.85 + Math.sin(time * 4) * 0.15;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = 'rgba(43, 22, 8, 0.85)';
  roundRect(ctx, 300, 492, VIEW_W - 600, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('PRESS ENTER OR CLICK TO START', VIEW_W / 2, 510);
  ctx.globalAlpha = 1;

  if (best.score > 0) {
    ctx.fillStyle = 'rgba(43, 22, 8, 0.8)';
    roundRect(ctx, VIEW_W - 330, 14, 316, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#e9b949';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`BEST ESCAPE: ${best.score} pts — ${Math.floor(best.distance)} m`, VIEW_W - 172, 32);
  }
  ctx.restore();
}

export function drawPausedScreen(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 22, 8, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2 - 20);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press P to keep running — Gus is waiting.', VIEW_W / 2, VIEW_H / 2 + 24);
  ctx.restore();
}

export function drawEndScreen(ctx, view) {
  const { escaped, score, distance, corn, stageReached, best, time, isNewBest } = view;
  ctx.save();
  ctx.fillStyle = 'rgba(43, 22, 8, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = escaped ? '#7a9a3d' : '#c94f32';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 110);
  ctx.fillStyle = '#fff6e0';
  ctx.font = '21px Georgia, serif';
  ctx.fillText(
    escaped
      ? 'Pip slipped past the oven, the knife and Gus himself —'
      : 'Gus got his Thanksgiving dinner after all…',
    VIEW_W / 2, 162,
  );
  ctx.fillText(
    escaped ? 'and vanished into the autumn woods. Gobble gobble!' : 'But a turkey never gives up. Run it back!',
    VIEW_W / 2, 190,
  );

  ctx.fillStyle = 'rgba(255, 246, 224, 0.12)';
  roundRect(ctx, 280, 220, VIEW_W - 560, 150, 14);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE        ${score}`, 320, 252);
  ctx.fillText(`DISTANCE     ${Math.floor(distance)} m`, 320, 284);
  ctx.fillText(`CORN         ${corn} × 50`, 320, 316);
  ctx.fillText(`STAGE        ${stageReached} / 3`, 320, 348);
  if (isNewBest) {
    ctx.fillStyle = '#e9b949';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ NEW BEST ESCAPE! ★', VIEW_W / 2, 402);
  }
  ctx.fillStyle = '#f7c873';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Best escape so far: ${best.score} points`, VIEW_W / 2, 432);

  const pulse = 0.85 + Math.sin(time * 4) * 0.15;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('PRESS ENTER OR CLICK TO RUN AGAIN  •  R TO RESTART', VIEW_W / 2, 478);
  ctx.globalAlpha = 1;
  ctx.restore();
}
