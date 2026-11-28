// Gobble Dash — the game itself: state machine, loop, collisions, score.
// main.js wires the pieces together (player, farmer, hazards, levels,
// render, audio) and owns everything that spans more than one of them:
// lives, distance, stage changes, the camera, particles and screen shake.

import { VIEW_W, VIEW_H, GROUND_Y, CORN_SCORE, STAGE_BONUS, FEATHER_SCORE, MAX_LIVES, INVULN_TIME } from './config.js';
import { createInput } from './input.js';
import { createSoundEngine } from './audio.js';
import { createTurkey, updateTurkey } from './player.js';
import { createFarmer, updateFarmer, FARMER_STATES } from './farmer.js';
import { createHazards, updateHazards, hazardHitsTurkey } from './hazards.js';
import { buildStage, stageCount } from './levels.js';
import { drawWorld, drawHUD, drawStageBanner, drawTitleScreen, drawPausedScreen, drawEndScreen } from './render.js';
import { loadBest, saveBest } from './storage.js';
import { mulberry32, pick } from './random.js';
import { poseForScreenshot } from './shots.js';

const STATES = { TITLE: 'title', PLAYING: 'playing', PAUSED: 'paused', CAUGHT: 'caught', ESCAPED: 'escaped' };
const LEAF_COLORS = ['#e07b39', '#c94f32', '#e9b949', '#d99a3d'];

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = createInput(canvas);
    this.sound = createSoundEngine();
    this.rng = mulberry32(20261128);
    this.best = loadBest();
    this.state = STATES.TITLE;
    this.time = 0;
    this.camX = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.particles = [];
    this.leafTimer = 0;
    this.dustTimer = 0;
    this.gobbleTimer = 5;
    this.banner = null;
    this.muted = false;
    this.shotReady = false;
    this.resetRun();
    this.fitCanvas();
    window.addEventListener('resize', () => this.fitCanvas());
  }

  fitCanvas() {
    const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
    this.canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
    this.canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  }

  resetRun() {
    this.stageIndex = 0;
    this.stage = buildStage(0);
    this.turkey = createTurkey(this.stage.turkeyStart);
    this.farmer = createFarmer(this.stage.farmerStart, this.stage.farmerSpeed);
    this.hazards = createHazards(this.stage);
    this.score = 0;
    this.cornCount = 0;
    this.lives = MAX_LIVES;
    this.distanceBase = 0;
    this.maxDistance = this.stage.turkeyStart;
    this.respawnX = this.stage.turkeyStart;
    this.particles = [];
    this.camX = 0;
    this.banner = { title: this.stage.name, subtitle: this.stage.subtitle, startedAt: this.time };
    this.endStats = null;
    this.isNewBest = false;
  }

  get distance() {
    return (this.distanceBase + Math.max(0, this.maxDistance - this.stage.turkeyStart)) / 50;
  }

  get computedScore() {
    const stageBonus = this.stageIndex * STAGE_BONUS + (this.state === STATES.ESCAPED ? 1000 : 0);
    return Math.floor(this.distance) + this.cornCount * CORN_SCORE + stageBonus;
  }

  startRun() {
    this.resetRun();
    this.state = STATES.PLAYING;
    this.sound.unlock();
    this.sound.gobble();
  }

  loadStage(index) {
    this.stageIndex = index;
    this.stage = buildStage(index);
    this.turkey = createTurkey(this.stage.turkeyStart);
    this.farmer = createFarmer(this.stage.farmerStart, this.stage.farmerSpeed);
    this.hazards = createHazards(this.stage);
    this.respawnX = this.stage.turkeyStart;
    this.maxDistance = this.stage.turkeyStart;
    this.camX = 0;
    this.banner = { title: this.stage.name, subtitle: this.stage.subtitle, startedAt: this.time };
    this.sound.stageClear();
    this.sound.gobble();
  }

  hurtTurkey(kind, x) {
    if (this.turkey.invuln > 0 || this.state !== STATES.PLAYING) return;
    this.lives -= 1;
    window.__deaths = window.__deaths || [];
    window.__deaths.push({ kind, x: Math.round(this.turkey.x), lives: this.lives, t: +this.time.toFixed(2) });
    this.turkey.invuln = INVULN_TIME;
    this.turkey.stumble = kind === 'rake' ? 0.9 : 0;
    this.shake(0.35, 7);
    this.sound.hurt();
    if (kind === 'oven') this.sound.sizzle();
    // Knock the turkey away from what hurt it, and up off the ground.
    const dir = this.turkey.x < x ? -1 : 1;
    this.turkey.x += dir * 46;
    this.turkey.vy = -420;
    this.turkey.onGround = false;
    this.turkey.hiding = false;
    this.turkey.hideSpot = null;
    if (this.lives <= 0) this.endRun(false);
  }

  caughtByFarmer() {
    if (this.turkey.invuln > 0 || this.state !== STATES.PLAYING) return;
    this.lives -= 1;
    window.__deaths = window.__deaths || [];
    window.__deaths.push({ kind: 'caught', x: Math.round(this.turkey.x), farmerX: Math.round(this.farmer.x), lives: this.lives, t: +this.time.toFixed(2) });
    this.shake(0.6, 10);
    if (this.lives <= 0) {
      this.sound.caught();
      this.endRun(false);
      return;
    }
    this.sound.hurt();
    this.sound.gobble();
    // Gus drags Pip back to the last checkpoint and stalks off behind him.
    this.turkey.x = this.respawnX;
    this.turkey.y = GROUND_Y;
    this.turkey.vy = 0;
    this.turkey.onGround = true;
    this.turkey.hiding = false;
    this.turkey.hideSpot = null;
    this.turkey.invuln = INVULN_TIME + 0.6;
    this.farmer.x = Math.max(40, this.respawnX - 380);
    this.farmer.state = FARMER_STATES.PATROL;
    this.farmer.stateTime = 0;
    this.farmer.patrolMin = Math.max(40, this.farmer.x - 140);
    this.farmer.patrolMax = Math.min(this.stage.length - 40, this.farmer.x + 140);
    this.camX = Math.max(0, this.turkey.x - 280);
  }

  endRun(escaped) {
    this.state = escaped ? STATES.ESCAPED : STATES.CAUGHT;
    this.score = this.computedScore;
    if (escaped) this.sound.escape();
    this.isNewBest = this.score > this.best.score;
    if (this.isNewBest) {
      this.best = { score: this.score, distance: Math.floor(this.distance) };
      saveBest(this.best);
    }
    this.endStats = {
      escaped,
      score: this.score,
      distance: Math.floor(this.distance),
      corn: this.cornCount,
      stageReached: escaped ? 3 : this.stageIndex + 1,
      best: this.best,
      isNewBest: this.isNewBest,
    };
  }

  shake(duration, magnitude) {
    this.shakeTime = Math.max(this.shakeTime, duration);
    this.shakeMag = magnitude;
  }

  burstFeathers(x, y) {
    for (let i = 0; i < 10; i += 1) {
      this.particles.push({
        kind: 'featherBurst',
        x, y,
        vx: (this.rng() - 0.5) * 160,
        vy: -40 - this.rng() * 120,
        rot: this.rng() * Math.PI * 2,
        rotSpeed: (this.rng() - 0.5) * 8,
        life: 0.8,
        maxLife: 0.8,
        color: pick(this.rng, LEAF_COLORS),
      });
    }
  }

  spawnLeaf() {
    this.particles.push({
      kind: 'leaf',
      x: this.camX + this.rng() * VIEW_W,
      y: -10,
      vx: -12 - this.rng() * 20,
      vy: 34 + this.rng() * 30,
      rot: this.rng() * Math.PI * 2,
      rotSpeed: (this.rng() - 0.5) * 3,
      life: 9,
      maxLife: 9,
      color: pick(this.rng, LEAF_COLORS),
    });
  }

  updateParticles(dt) {
    // Ambient autumn leaves outdoors; none inside the kitchen.
    if (this.stage.theme !== 'kitchen') {
      this.leafTimer -= dt;
      if (this.leafTimer <= 0) {
        this.leafTimer = 0.22;
        this.spawnLeaf();
      }
    }
    // Dust puffs at the turkey's feet while it runs.
    if (this.state === STATES.PLAYING && this.turkey.onGround && Math.abs(this.turkey.vx) > 60) {
      this.dustTimer -= dt;
      if (this.dustTimer <= 0) {
        this.dustTimer = this.turkey.dashTime > 0 ? 0.04 : 0.14;
        this.particles.push({
          kind: 'dust',
          x: this.turkey.x - this.turkey.facing * 14,
          y: GROUND_Y - 2,
          vx: -this.turkey.facing * 30,
          vy: -14,
          life: 0.45,
          maxLife: 0.45,
        });
      }
    }
    for (const p of this.particles) {
      p.life -= dt;
      p.x += (p.vx ?? 0) * dt;
      p.y += (p.vy ?? 0) * dt;
      if (p.kind === 'leaf') p.x += Math.sin(this.time * 2 + p.rot) * 14 * dt;
      if (p.rotSpeed) p.rot += p.rotSpeed * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0 && p.y < VIEW_H + 20 && this.particles.length < 140);
  }

  update(dt) {
    this.time += dt;
    if (this.shakeTime > 0) this.shakeTime -= dt;

    // Screenshot poses freeze the action but keep the scene animated.
    if (this.freezePose && this.state === STATES.PLAYING) {
      this.updateParticles(dt);
      this.input.endFrame();
      return;
    }

    if (this.input.wasPressed('mute')) {
      this.muted = this.sound.toggleMute();
    }

    if (this.state === STATES.TITLE) {
      if (this.input.wasPressed('confirm') || this.input.consumeClick() || this.input.consumeAnyKey()) {
        this.sound.click();
        this.startRun();
      }
      this.updateParticles(dt);
      this.input.endFrame();
      return;
    }

    if (this.state === STATES.PAUSED) {
      if (this.input.wasPressed('pause') || this.input.wasPressed('confirm')) {
        this.state = STATES.PLAYING;
        this.sound.click();
      }
      this.input.endFrame();
      return;
    }

    if (this.state === STATES.CAUGHT || this.state === STATES.ESCAPED) {
      if (this.input.wasPressed('confirm') || this.input.wasPressed('restart') || this.input.consumeClick()) {
        this.sound.click();
        this.startRun();
      }
      this.updateParticles(dt);
      this.input.endFrame();
      return;
    }

    // PLAYING
    if (this.input.wasPressed('pause')) {
      this.state = STATES.PAUSED;
      this.input.endFrame();
      return;
    }

    const turkey = this.turkey;
    const wasOnGround = turkey.onGround;
    const wasDashing = turkey.dashTime > 0;

    // Oven tops are floors the turkey can land on; their sides block.
    const floors = this.stage.ovens.map((oven) => ({
      top: GROUND_Y - oven.h,
      left: oven.x - oven.w / 2,
      right: oven.x + oven.w / 2,
    }));
    updateTurkey(turkey, this.input, dt, this.stage, floors);
    if (!wasOnGround && turkey.onGround) {
      // Landed.
    } else if (wasOnGround && !turkey.onGround && turkey.vy < 0) {
      this.sound.jump();
    }
    if (!wasDashing && turkey.dashTime > 0) this.sound.dash();

    // Fences block the turkey on the ground; jump clean over them.
    for (const fence of this.stage.fences) {
      if (turkey.y > GROUND_Y - 36 && Math.abs(turkey.x - fence.x) < fence.w / 2 + 16) {
        turkey.x = turkey.x < fence.x
          ? fence.x - fence.w / 2 - 16
          : fence.x + fence.w / 2 + 16;
        if (turkey.dashTime > 0) turkey.dashTime = 0;
      }
    }

    // Ovens block from the side below their top; landing is handled by
    // the floor list passed to updateTurkey.
    for (const oven of this.stage.ovens) {
      const top = GROUND_Y - oven.h;
      const overlapX = turkey.x + 14 > oven.x - oven.w / 2 && turkey.x - 14 < oven.x + oven.w / 2;
      if (overlapX && turkey.y > top + 30) {
        turkey.x = turkey.x < oven.x
          ? oven.x - oven.w / 2 - 14
          : oven.x + oven.w / 2 + 14;
      }
    }

    updateFarmer(this.farmer, turkey, this.stage, dt, () => {
      this.sound.alert();
      turkey.scared = true;
      window.setTimeout(() => { turkey.scared = false; }, 1200);
    });
    updateHazards(this.hazards, this.stage, this.farmer, turkey, dt, this.time, () => this.sound.sizzle());

    // Farmer catches the turkey.
    if (!turkey.hiding && turkey.invuln <= 0) {
      const f = this.farmer;
      if (Math.abs(f.x - turkey.x) < 34 && Math.abs(f.y - turkey.y) < 60) {
        this.caughtByFarmer();
      }
    }

    // Hazard hits.
    for (const hit of hazardHitsTurkey(this.hazards, turkey)) {
      if (hit.kind === 'rake') {
        this.sound.hurt();
        turkey.stumble = 0.6;
        this.shake(0.25, 4);
      } else {
        this.hurtTurkey(hit.kind, hit.x);
      }
      if (this.state !== STATES.PLAYING) break;
    }

    // Corn and feathers.
    for (const corn of this.stage.corn) {
      if (!corn.taken && Math.abs(turkey.x - corn.x) < 32 && Math.abs(turkey.y - corn.y) < 46) {
        corn.taken = true;
        this.cornCount += 1;
        this.sound.pickup();
        this.burstFeathers(corn.x, corn.y);
      }
    }
    for (const feather of this.stage.feathers) {
      if (!feather.taken && Math.abs(turkey.x - feather.x) < 34 && Math.abs(turkey.y - feather.y) < 48) {
        feather.taken = true;
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        this.score += FEATHER_SCORE;
        this.sound.feather();
        this.particles.push({
          kind: 'heart', x: turkey.x, y: turkey.y - 70, vx: 0, vy: -30, life: 1, maxLife: 1,
        });
      }
    }

    // Checkpoints.
    for (const cp of this.stage.checkpoints) {
      if (!cp.reached && turkey.x >= cp.x) {
        cp.reached = true;
        this.respawnX = cp.x;
        this.sound.pickup();
      }
    }

    // Distance and camera.
    this.maxDistance = Math.max(this.maxDistance, turkey.x);
    const targetCam = Math.max(0, Math.min(this.stage.length - VIEW_W, turkey.x - 300));
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 6);

    // Reaching the gate ends the stage — or the whole escape.
    if (turkey.x >= this.stage.gateX) {
      if (this.stageIndex + 1 < stageCount()) {
        this.distanceBase += this.stage.length;
        this.score = this.computedScore;
        this.loadStage(this.stageIndex + 1);
      } else {
        this.score = this.computedScore;
        this.endRun(true);
      }
    }

    // The turkey gobbles to itself now and then. Comic timing.
    this.gobbleTimer -= dt;
    if (this.gobbleTimer <= 0) {
      this.gobbleTimer = 6 + this.rng() * 5;
      this.sound.gobble();
    }

    this.updateParticles(dt);
    this.input.endFrame();
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeTime > 0) {
      ctx.translate((this.rng() - 0.5) * this.shakeMag, (this.rng() - 0.5) * this.shakeMag);
    }
    const view = {
      stage: this.stage,
      camX: this.camX,
      time: this.time,
      turkey: this.turkey,
      farmer: this.farmer,
      hazards: this.hazards,
      particles: this.particles,
      score: this.computedScore,
      lives: this.lives,
      distance: this.distance,
      best: this.best,
      muted: this.muted,
      banner: this.banner,
    };
    if (this.state === STATES.TITLE) {
      drawTitleScreen(ctx, { time: this.time, best: this.best });
    } else {
      drawWorld(ctx, view);
      drawHUD(ctx, view);
      drawStageBanner(ctx, this.banner, this.time);
      if (this.state === STATES.PAUSED) drawPausedScreen(ctx);
      if (this.state === STATES.CAUGHT || this.state === STATES.ESCAPED) {
        drawEndScreen(ctx, { ...this.endStats, time: this.time });
      }
    }
    ctx.restore();
    if (!this.shotReady) this.shotReady = true;
  }

  frame(now) {
    const dt = Math.min(1 / 30, (now - (this.lastNow ?? now)) / 1000 || 0.016);
    this.lastNow = now;
    this.update(dt);
    this.render();
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('shot')) poseForScreenshot(this, params);
    requestAnimationFrame((t) => this.frame(t));
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
window.__gobble = game;
// Collect page errors for the playtest driver (and for honest debugging).
window.__errors = [];
window.addEventListener('error', (event) => {
  window.__errors.push(String(event.message || event.error || 'unknown error'));
});
window.addEventListener('unhandledrejection', (event) => {
  window.__errors.push(`unhandled rejection: ${String(event.reason)}`);
});
game.start();

// Announce the state for screen readers, without ever showing the text.
const status = document.getElementById('status');
window.setInterval(() => {
  if (!status) return;
  const s = game.state;
  status.textContent = s === 'playing'
    ? `Playing stage ${game.stageIndex + 1} of 3, score ${game.computedScore}, ${game.lives} lives.`
    : s === 'title'
      ? 'Gobble Dash title screen. Press Enter to start.'
      : s === 'paused'
        ? 'Paused.'
        : game.endStats?.escaped
          ? `Escaped! Final score ${game.endStats.score}.`
          : 'Caught! Press Enter to run again.';
}, 500);
