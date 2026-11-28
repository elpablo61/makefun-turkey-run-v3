// Gobble Dash — the three stages of the escape, farmyard to kitchen.
// Each stage is data: its length, its obstacles, its hiding spots and its
// pickups. The difficulty climbs: Gus gets faster, the pumpkins multiply,
// and the kitchen adds the oven and the throwing knives.

import { GROUND_Y } from './config.js';

function cornRow(startX, count, gap, y = GROUND_Y - 26) {
  const corn = [];
  for (let i = 0; i < count; i += 1) corn.push({ x: startX + i * gap, y, taken: false });
  return corn;
}

function cornArc(cx, cy, count) {
  const corn = [];
  for (let i = 0; i < count; i += 1) {
    const t = (i / (count - 1) - 0.5) * 2;
    corn.push({ x: cx + t * 70, y: cy - 60 * (1 - t * t), taken: false });
  }
  return corn;
}

export const STAGES = [
  {
    name: 'STAGE 1 — THE FARMYARD',
    subtitle: 'Thanksgiving morning. Gus is coming for you. RUN!',
    theme: 'farmyard',
    length: 3400,
    turkeyStart: 280,
    farmerStart: 90,
    farmerSpeed: 240,
    knifeThrowing: false,
    fences: [{ x: 700, w: 70 }, { x: 1500, w: 70 }, { x: 2350, w: 70 }],
    haystacks: [{ x: 1050, w: 96 }, { x: 2050, w: 96 }],
    corn: [
      ...cornRow(420, 4, 46),
      ...cornArc(700, GROUND_Y, 5),
      ...cornRow(1250, 4, 46),
      ...cornArc(1500, GROUND_Y, 5),
      ...cornRow(2600, 5, 46),
    ],
    feathers: [{ x: 1900, y: GROUND_Y - 120, taken: false }],
    ovens: [],
    knives: [],
    pumpkins: [{ x: 2900, vx: -170, spawnIn: 0 }],
    rakes: [1150],
    checkpoints: [{ x: 1700, reached: false }],
    gateX: 3280,
    gateLabel: 'TO THE GARDEN',
  },
  {
    name: 'STAGE 2 — THE GARDEN & BARN',
    subtitle: 'Through the pumpkin patch. Gus is faster now — and angrier.',
    theme: 'garden',
    length: 3900,
    turkeyStart: 280,
    farmerStart: 90,
    farmerSpeed: 272,
    knifeThrowing: false,
    fences: [{ x: 800, w: 70 }, { x: 1700, w: 70 }, { x: 2600, w: 70 }, { x: 3300, w: 70 }],
    haystacks: [{ x: 1250, w: 96 }, { x: 2950, w: 96 }],
    corn: [
      ...cornRow(450, 4, 46),
      ...cornArc(800, GROUND_Y, 5),
      ...cornRow(1450, 4, 46),
      ...cornArc(1700, GROUND_Y, 5),
      ...cornRow(2350, 4, 46),
      ...cornArc(2600, GROUND_Y, 5),
      ...cornRow(3500, 4, 46),
    ],
    feathers: [{ x: 2150, y: GROUND_Y - 120, taken: false }],
    ovens: [],
    knives: [],
    pumpkins: [
      { x: 1100, vx: -180, spawnIn: 1.5 },
      { x: 2400, vx: -190, spawnIn: 2.5 },
      { x: 3100, vx: -200, spawnIn: 3.5 },
    ],
    rakes: [1000, 2200],
    checkpoints: [{ x: 1950, reached: false }],
    gateX: 3780,
    gateLabel: 'INTO THE KITCHEN',
  },
  {
    name: 'STAGE 3 — THE KITCHEN',
    subtitle: 'The oven is lit. The carving knife is out. One last dash to the woods!',
    theme: 'kitchen',
    length: 3700,
    turkeyStart: 280,
    farmerStart: 90,
    farmerSpeed: 298,
    knifeThrowing: true,
    fences: [{ x: 900, w: 70 }, { x: 2100, w: 70 }],
    haystacks: [{ x: 1500, w: 96 }],
    corn: [
      ...cornRow(480, 4, 46),
      ...cornArc(900, GROUND_Y, 5),
      ...cornRow(1750, 4, 46),
      ...cornRow(2450, 5, 46),
      ...cornArc(2900, GROUND_Y, 5),
    ],
    feathers: [{ x: 2650, y: GROUND_Y - 120, taken: false }],
    ovens: [{ x: 1250, w: 120, h: 110 }, { x: 2900, w: 120, h: 110 }],
    knives: [700, 1850, 2400, 3150],
    pumpkins: [{ x: 3300, vx: -190, spawnIn: 2 }],
    rakes: [2050],
    checkpoints: [{ x: 1850, reached: false }],
    gateX: 3580,
    gateLabel: 'FREEDOM!',
  },
];

// A fresh, mutable copy of a stage: pickups reset, checkpoints unreached.
export function buildStage(index) {
  const stage = JSON.parse(JSON.stringify(STAGES[index]));
  stage.index = index;
  return stage;
}

export function stageCount() {
  return STAGES.length;
}
