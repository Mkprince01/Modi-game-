import * as THREE from 'three';
import { CHUNK_LENGTH, LANE_WIDTH, LANES } from './constants';
import { PowerupType } from '../types/game';

/**
 * 3D Procedural Meshes for Railway Tracks, Trains, Obstacles, City Scenery & Collectibles
 * Shared geometries, materials, and procedural textures for mobile 60fps & zero-404s.
 */

function createBallastTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2d2b2a';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = 35 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${v + 4}, ${v}, ${v - 2})`;
    ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 14);
  return tex;
}

function createPlatformTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#646970';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle tile grid
  ctx.strokeStyle = '#52575d';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Noise grain
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 10);
  return tex;
}

const ballastTex = createBallastTexture();
const platformTex = createPlatformTexture();

// --- Shared Materials ---
const railMat = new THREE.MeshStandardMaterial({
  color: 0xb0b8c1,
  metalness: 0.9,
  roughness: 0.2,
});

const sleeperMat = new THREE.MeshStandardMaterial({
  color: 0x453b32,
  roughness: 0.9,
});

const ballastMat = new THREE.MeshStandardMaterial({
  map: ballastTex,
  roughness: 0.95,
});

const platformMat = new THREE.MeshStandardMaterial({
  map: platformTex,
  roughness: 0.85,
});

const outerGroundMat = new THREE.MeshStandardMaterial({
  color: 0x26292e,
  roughness: 0.95,
});

const safetyLineMat = new THREE.MeshStandardMaterial({
  color: 0xfacc15,
  roughness: 0.5,
});

const curbMat = new THREE.MeshStandardMaterial({
  color: 0x52525b,
  roughness: 0.85,
});

const poleMat = new THREE.MeshStandardMaterial({
  color: 0x475569,
  metalness: 0.75,
  roughness: 0.28,
});

const wireMat = new THREE.MeshStandardMaterial({
  color: 0x1e293b,
  metalness: 0.8,
  roughness: 0.3,
});

const signalMat = new THREE.MeshStandardMaterial({
  color: 0x10b981,
  emissive: 0x10b981,
  emissiveIntensity: 0.9,
});

const lampGlowMat = new THREE.MeshStandardMaterial({
  color: 0xfff3c4,
  emissive: 0xffb703,
  emissiveIntensity: 1.2,
});

const trunkMat = new THREE.MeshStandardMaterial({
  color: 0x5c3a21,
  roughness: 0.9,
});

const foliageMatA = new THREE.MeshStandardMaterial({
  color: 0x2d6a4f,
  roughness: 0.82,
});

const foliageMatB = new THREE.MeshStandardMaterial({
  color: 0x40916c,
  roughness: 0.8,
});

const buildingMats = [
  new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }),
  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 }),
  new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 }),
];

const windowGlowMat = new THREE.MeshStandardMaterial({
  color: 0xfde68a,
  emissive: 0xf59e0b,
  emissiveIntensity: 0.5,
});

const trainWhiteMat = new THREE.MeshStandardMaterial({
  color: 0xfafafa,
  metalness: 0.35,
  roughness: 0.25,
});

const trainBlueMat = new THREE.MeshStandardMaterial({
  color: 0x003399,
  metalness: 0.45,
  roughness: 0.28,
});

const trainOrangeMat = new THREE.MeshStandardMaterial({
  color: 0xff6600,
  roughness: 0.38,
});

const trainWindowMat = new THREE.MeshStandardMaterial({
  color: 0x0f172a,
  roughness: 0.08,
  metalness: 0.92,
});

const headlightMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0xfff1d6,
  emissiveIntensity: 1.5,
});

const pantoMat = new THREE.MeshStandardMaterial({
  color: 0x334155,
  metalness: 0.8,
  roughness: 0.2,
});

const bogieMat = new THREE.MeshStandardMaterial({
  color: 0x1f2937,
  metalness: 0.8,
});

const yellowBarrierMat = new THREE.MeshStandardMaterial({
  color: 0xfacc15,
  roughness: 0.4,
});

const redBarrierMat = new THREE.MeshStandardMaterial({
  color: 0xef4444,
  roughness: 0.4,
});

const gantrySignMat = new THREE.MeshStandardMaterial({
  color: 0x1e3a8a,
  roughness: 0.4,
});

const whitePlateMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.3,
});

const coinMat = new THREE.MeshStandardMaterial({
  color: 0xffd700,
  metalness: 0.88,
  roughness: 0.14,
  emissive: 0xffa500,
  emissiveIntensity: 0.25,
});

const coinInnerMat = new THREE.MeshStandardMaterial({
  color: 0xffea00,
  metalness: 0.92,
  roughness: 0.1,
  emissive: 0xffaa00,
  emissiveIntensity: 0.4,
});

const chaiCupMat = new THREE.MeshStandardMaterial({
  color: 0xc87d55,
  roughness: 0.85,
});

const teaMat = new THREE.MeshStandardMaterial({
  color: 0x78350f,
  roughness: 0.2,
});

// --- Shared Geometries ---
const bedGeo = new THREE.BoxGeometry(LANE_WIDTH * 3 + 4, 0.4, CHUNK_LENGTH);
const curbGeo = new THREE.BoxGeometry(0.45, 0.75, CHUNK_LENGTH);
const platformGeo = new THREE.BoxGeometry(5.5, 0.72, CHUNK_LENGTH);
const safetyStripGeo = new THREE.BoxGeometry(0.28, 0.03, CHUNK_LENGTH);
const outerGroundGeo = new THREE.BoxGeometry(28, 0.2, CHUNK_LENGTH);
const railGeo = new THREE.BoxGeometry(0.08, 0.12, CHUNK_LENGTH);
const wireGeo = new THREE.BoxGeometry(0.035, 0.035, CHUNK_LENGTH);
const sleeperGeo = new THREE.BoxGeometry(1.8, 0.08, 0.32);
const mastGeo = new THREE.CylinderGeometry(0.12, 0.14, 6.2, 8);
const beamGeo = new THREE.BoxGeometry(LANE_WIDTH * 3 + 2.8, 0.18, 0.2);
const signalGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.28, 8);

const lampPostGeo = new THREE.CylinderGeometry(0.06, 0.09, 4.6, 6);
const lampHeadGeo = new THREE.BoxGeometry(0.45, 0.12, 0.22);
const trunkGeo = new THREE.CylinderGeometry(0.18, 0.26, 2.2, 7);
const crownGeoA = new THREE.DodecahedronGeometry(1.25);
const crownGeoB = new THREE.DodecahedronGeometry(0.95);

const barrierLegGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.1, 8);
const barrierBarGeo = new THREE.BoxGeometry(2.2, 0.35, 0.12);
const barrierStripeGeo = new THREE.BoxGeometry(0.3, 0.36, 0.14);

const gantryMastGeo = new THREE.BoxGeometry(0.14, 3.8, 0.14);
const gantrySignGeo = new THREE.BoxGeometry(2.3, 1.1, 0.16);
const gantryBorderGeo = new THREE.BoxGeometry(2.34, 0.08, 0.18);
const gantryPlateGeo = new THREE.BoxGeometry(1.6, 0.5, 0.18);

const coinGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.08, 14);
const coinInnerGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.09, 10);
const chaiCupGeo = new THREE.CylinderGeometry(0.3, 0.2, 0.5, 10);
const chaiTeaGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10);

export interface ObstacleObject {
  group: THREE.Group;
  type: 'LOW_BARRIER' | 'HIGH_GANTRY' | 'TRAIN' | 'RAMP_TRAIN';
  lane: number;
  z: number;
  length: number;
  height: number;
  isRamp?: boolean;
  hit?: boolean;
}

export interface CollectibleObject {
  mesh: THREE.Group;
  type: 'COIN' | 'CHAI' | PowerupType;
  lane: number;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface TrackChunk {
  group: THREE.Group;
  zStart: number;
  length: number;
  obstacles: ObstacleObject[];
  collectibles: CollectibleObject[];
}

/**
 * Creates one modular railway track chunk with platforms, catenary wires, trees & city backdrop
 */
export function createTrackChunkMesh(chunkLength: number = CHUNK_LENGTH): THREE.Group {
  const chunk = new THREE.Group();
  chunk.name = 'track_chunk';

  const useShared = chunkLength === CHUNK_LENGTH;

  // 1. Gravel ballast bed
  const bedMesh = new THREE.Mesh(
    useShared ? bedGeo : new THREE.BoxGeometry(LANE_WIDTH * 3 + 4, 0.4, chunkLength),
    ballastMat
  );
  bedMesh.position.set(0, -0.2, chunkLength / 2);
  bedMesh.receiveShadow = true;
  chunk.add(bedMesh);

  // 2. Concrete Metro Platforms & Yellow Tactile Safety Strips on Both Sides
  const cGeo = useShared ? curbGeo : new THREE.BoxGeometry(0.45, 0.75, chunkLength);
  const trackHalfSpan = LANE_WIDTH * 1.5 + 1.8;

  const leftCurb = new THREE.Mesh(cGeo, curbMat);
  leftCurb.position.set(trackHalfSpan, 0.18, chunkLength / 2);
  chunk.add(leftCurb);

  const rightCurb = new THREE.Mesh(cGeo, curbMat);
  rightCurb.position.set(-trackHalfSpan, 0.18, chunkLength / 2);
  chunk.add(rightCurb);

  if (useShared) {
    const leftPlatform = new THREE.Mesh(platformGeo, platformMat);
    leftPlatform.position.set(trackHalfSpan + 2.95, 0.18, chunkLength / 2);
    leftPlatform.receiveShadow = true;
    chunk.add(leftPlatform);

    const rightPlatform = new THREE.Mesh(platformGeo, platformMat);
    rightPlatform.position.set(-trackHalfSpan - 2.95, 0.18, chunkLength / 2);
    rightPlatform.receiveShadow = true;
    chunk.add(rightPlatform);

    const leftStrip = new THREE.Mesh(safetyStripGeo, safetyLineMat);
    leftStrip.position.set(trackHalfSpan + 0.55, 0.55, chunkLength / 2);
    chunk.add(leftStrip);

    const rightStrip = new THREE.Mesh(safetyStripGeo, safetyLineMat);
    rightStrip.position.set(-trackHalfSpan - 0.55, 0.55, chunkLength / 2);
    chunk.add(rightStrip);

    // Outer urban ground plane extending outward
    const outerL = new THREE.Mesh(outerGroundGeo, outerGroundMat);
    outerL.position.set(trackHalfSpan + 19, -0.1, chunkLength / 2);
    chunk.add(outerL);

    const outerR = new THREE.Mesh(outerGroundGeo, outerGroundMat);
    outerR.position.set(-trackHalfSpan - 19, -0.1, chunkLength / 2);
    chunk.add(outerR);
  }

  // 3. Rails, Sleepers & Overhead Electric Contact Wires
  const laneOffsets = [LANES.LEFT, LANES.CENTER, LANES.RIGHT];
  const sleeperSpacing = 2.2;
  const numSleepers = Math.floor(chunkLength / sleeperSpacing);
  const rGeo = useShared ? railGeo : new THREE.BoxGeometry(0.08, 0.12, chunkLength);

  laneOffsets.forEach((laneX) => {
    const leftRail = new THREE.Mesh(rGeo, railMat);
    leftRail.position.set(laneX - 0.75, 0.08, chunkLength / 2);
    chunk.add(leftRail);

    const rightRail = new THREE.Mesh(rGeo, railMat);
    rightRail.position.set(laneX + 0.75, 0.08, chunkLength / 2);
    chunk.add(rightRail);

    if (useShared) {
      const catenaryWire = new THREE.Mesh(wireGeo, wireMat);
      catenaryWire.position.set(laneX, 5.55, chunkLength / 2);
      chunk.add(catenaryWire);
    }

    for (let i = 0; i < numSleepers; i++) {
      const sleeper = new THREE.Mesh(sleeperGeo, sleeperMat);
      sleeper.position.set(laneX, 0.04, i * sleeperSpacing + sleeperSpacing / 2);
      sleeper.receiveShadow = true;
      chunk.add(sleeper);
    }
  });

  // 4. Overhead Catenary Electric Poles & Crossbeams (Every 24 units)
  const poleSpacing = 24;
  const numPoles = Math.floor(chunkLength / poleSpacing);

  for (let p = 0; p < numPoles; p++) {
    const pZ = p * poleSpacing + 10;
    const gantry = new THREE.Group();
    gantry.position.set(0, 0, pZ);

    const leftMast = new THREE.Mesh(mastGeo, poleMat);
    leftMast.position.set(LANE_WIDTH * 1.5 + 1.2, 3.1, 0);
    gantry.add(leftMast);

    const rightMast = new THREE.Mesh(mastGeo, poleMat);
    rightMast.position.set(-LANE_WIDTH * 1.5 - 1.2, 3.1, 0);
    gantry.add(rightMast);

    const beam = new THREE.Mesh(beamGeo, poleMat);
    beam.position.set(0, 5.8, 0);
    gantry.add(beam);

    const signal = new THREE.Mesh(signalGeo, signalMat);
    signal.position.set(0, 5.4, 0);
    gantry.add(signal);

    chunk.add(gantry);
  }

  // 5. Realistic Scenery: Platform Lamps, Trees & Indian City Buildings
  if (useShared) {
    // Platform streetlights every 23 units
    for (let l = 0; l < 3; l++) {
      const lZ = l * 23 + 11;
      [-1, 1].forEach((side) => {
        const lampX = side * (trackHalfSpan + 4.3);
        const post = new THREE.Mesh(lampPostGeo, poleMat);
        post.position.set(lampX, 2.7, lZ);
        chunk.add(post);

        const head = new THREE.Mesh(lampHeadGeo, lampGlowMat);
        head.position.set(lampX - side * 0.2, 5.0, lZ);
        chunk.add(head);
      });
    }

    // Trees & Urban Metro Buildings flanking outside the platforms
    for (let b = 0; b < 3; b++) {
      const bZ = b * 23 + 12;
      [-1, 1].forEach((side) => {
        // Tree closer to platform
        const treeX = side * (trackHalfSpan + 7.2);
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(treeX, 1.1, bZ - 5);
        chunk.add(trunk);

        const crownA = new THREE.Mesh(crownGeoA, b % 2 === 0 ? foliageMatA : foliageMatB);
        crownA.position.set(treeX, 2.7, bZ - 5);
        chunk.add(crownA);

        const crownB = new THREE.Mesh(crownGeoB, foliageMatB);
        crownB.position.set(treeX + side * 0.4, 3.4, bZ - 4.7);
        chunk.add(crownB);

        // City building behind trees
        const bHeight = 9 + ((b * 7 + (side > 0 ? 3 : 5)) % 10);
        const bWidth = 7;
        const bDepth = 15;
        const bGeo = new THREE.BoxGeometry(bWidth, bHeight, bDepth);
        const bMat = buildingMats[(b + (side > 0 ? 1 : 0)) % buildingMats.length];
        const building = new THREE.Mesh(bGeo, bMat);
        building.position.set(side * (trackHalfSpan + 13.5), bHeight / 2 - 0.1, bZ);
        chunk.add(building);

        // Warm lit apartment/office window strips on building face
        const winStripGeo = new THREE.BoxGeometry(0.1, 0.55, bDepth - 3);
        for (let wy = 2.5; wy < bHeight - 1.5; wy += 2.2) {
          const strip = new THREE.Mesh(winStripGeo, windowGlowMat);
          strip.position.set(
            side * (trackHalfSpan + 13.5) - side * (bWidth / 2 + 0.05),
            wy,
            bZ
          );
          chunk.add(strip);
        }
      });
    }
  }

  return chunk;
}

/**
 * Creates a low barrier (roadblock) that Modi must JUMP over
 */
export function createLowBarrier(): THREE.Group {
  const barrier = new THREE.Group();
  barrier.name = 'low_barrier';

  const legL = new THREE.Mesh(barrierLegGeo, yellowBarrierMat);
  legL.position.set(-0.95, 0.55, 0);
  legL.castShadow = true;
  barrier.add(legL);

  const legR = new THREE.Mesh(barrierLegGeo, yellowBarrierMat);
  legR.position.set(0.95, 0.55, 0);
  legR.castShadow = true;
  barrier.add(legR);

  const bar = new THREE.Mesh(barrierBarGeo, yellowBarrierMat);
  bar.position.set(0, 0.85, 0);
  bar.castShadow = true;
  barrier.add(bar);

  for (let s = -0.7; s <= 0.7; s += 0.45) {
    const redStripe = new THREE.Mesh(barrierStripeGeo, redBarrierMat);
    redStripe.position.set(s, 0.85, 0);
    barrier.add(redStripe);
  }

  return barrier;
}

/**
 * Creates a high overhead sign / gantry that Modi must SLIDE / ROLL under
 */
export function createHighGantry(): THREE.Group {
  const gantry = new THREE.Group();
  gantry.name = 'high_gantry';

  const leftMast = new THREE.Mesh(gantryMastGeo, poleMat);
  leftMast.position.set(-1.1, 1.9, 0);
  leftMast.castShadow = true;
  gantry.add(leftMast);

  const rightMast = new THREE.Mesh(gantryMastGeo, poleMat);
  rightMast.position.set(1.1, 1.9, 0);
  rightMast.castShadow = true;
  gantry.add(rightMast);

  const sign = new THREE.Mesh(gantrySignGeo, gantrySignMat);
  sign.position.set(0, 2.2, 0);
  sign.castShadow = true;
  gantry.add(sign);

  const borderBottom = new THREE.Mesh(gantryBorderGeo, yellowBarrierMat);
  borderBottom.position.set(0, 1.62, 0);
  gantry.add(borderBottom);

  const plate = new THREE.Mesh(gantryPlateGeo, whitePlateMat);
  plate.position.set(0, 2.2, 0);
  gantry.add(plate);

  return gantry;
}

// Shared train geometries
const TRAIN_DEFAULT_LEN = 20;
const trainWidth = 2.45;
const trainHeight = 3.2;
const trainBodyGeo = new THREE.BoxGeometry(trainWidth, trainHeight, TRAIN_DEFAULT_LEN);
const trainBandGeo = new THREE.BoxGeometry(0.08, 0.9, TRAIN_DEFAULT_LEN - 1.5);
const trainStripeGeo = new THREE.BoxGeometry(trainWidth + 0.06, 0.12, TRAIN_DEFAULT_LEN);
const trainWinGeo = new THREE.BoxGeometry(0.12, 0.65, 1.4);
const trainDoorGeo = new THREE.BoxGeometry(0.1, 2.1, 0.95);
const trainAcPodGeo = new THREE.BoxGeometry(1.5, 0.28, 2.6);
const trainRampLength = 6.0;
const trainRampGeo = new THREE.BoxGeometry(trainWidth, 0.25, trainRampLength);
const trainSideRailGeo = new THREE.BoxGeometry(0.1, 0.3, trainRampLength);
const trainNoseGeo = new THREE.CylinderGeometry(0.6, trainWidth / 2, 2.4, 12, 1, false, 0, Math.PI);
const trainWindshieldGeo = new THREE.BoxGeometry(1.65, 0.72, 0.15);
const trainLightGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10);
const trainPantoGeo = new THREE.BoxGeometry(0.85, 0.38, 1.2);
const trainWheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.18, 10);

/**
 * Creates a Vande Bharat Express Train
 */
export function createVandeBharatTrain(length: number = TRAIN_DEFAULT_LEN, isRamp: boolean = false): THREE.Group {
  const train = new THREE.Group();
  train.name = 'vande_bharat_train';
  const useDefault = length === TRAIN_DEFAULT_LEN;

  const body = new THREE.Mesh(
    useDefault ? trainBodyGeo : new THREE.BoxGeometry(trainWidth, trainHeight, length),
    trainWhiteMat
  );
  body.position.set(0, trainHeight / 2 + 0.3, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  train.add(body);

  const bGeo = useDefault ? trainBandGeo : new THREE.BoxGeometry(0.08, 0.9, length - 1.5);
  const bandL = new THREE.Mesh(bGeo, trainBlueMat);
  bandL.position.set(-trainWidth / 2 - 0.02, 2.0, 0);
  train.add(bandL);

  const bandR = new THREE.Mesh(bGeo, trainBlueMat);
  bandR.position.set(trainWidth / 2 + 0.02, 2.0, 0);
  train.add(bandR);

  const stripe = new THREE.Mesh(
    useDefault ? trainStripeGeo : new THREE.BoxGeometry(trainWidth + 0.06, 0.12, length),
    trainOrangeMat
  );
  stripe.position.set(0, 1.25, 0);
  train.add(stripe);

  // Side doors at ends
  [-length / 2 + 2.0, length / 2 - 2.0].forEach((dz) => {
    const doorL = new THREE.Mesh(trainDoorGeo, trainBlueMat);
    doorL.position.set(-trainWidth / 2 - 0.01, 1.65, dz);
    train.add(doorL);
    const doorR = new THREE.Mesh(trainDoorGeo, trainBlueMat);
    doorR.position.set(trainWidth / 2 + 0.01, 1.65, dz);
    train.add(doorR);
  });

  // Passenger windows
  const numWindows = Math.floor((length - 6) / 2.4);
  for (let w = 0; w < numWindows; w++) {
    const wZ = -length / 2 + 4.0 + w * 2.4;
    const winL = new THREE.Mesh(trainWinGeo, trainWindowMat);
    winL.position.set(-trainWidth / 2 - 0.03, 2.05, wZ);
    train.add(winL);

    const winR = new THREE.Mesh(trainWinGeo, trainWindowMat);
    winR.position.set(trainWidth / 2 + 0.03, 2.05, wZ);
    train.add(winR);
  }

  // Roof HVAC AC pods
  [-length / 4, length / 4].forEach((az) => {
    const ac = new THREE.Mesh(trainAcPodGeo, pantoMat);
    ac.position.set(0, trainHeight + 0.38, az);
    train.add(ac);
  });

  const frontZ = -length / 2;

  if (isRamp) {
    const rampAngle = -Math.atan2(trainHeight + 0.3, trainRampLength);
    const ramp = new THREE.Mesh(trainRampGeo, trainWhiteMat);
    ramp.rotation.x = rampAngle;
    ramp.position.set(0, (trainHeight + 0.3) / 2, frontZ - trainRampLength / 2);
    ramp.castShadow = true;
    ramp.receiveShadow = true;
    train.add(ramp);

    const sRailL = new THREE.Mesh(trainSideRailGeo, trainBlueMat);
    sRailL.rotation.x = rampAngle;
    sRailL.position.set(-trainWidth / 2, (trainHeight + 0.3) / 2 + 0.1, ramp.position.z);
    train.add(sRailL);

    const sRailR = new THREE.Mesh(trainSideRailGeo, trainBlueMat);
    sRailR.rotation.x = rampAngle;
    sRailR.position.set(trainWidth / 2, (trainHeight + 0.3) / 2 + 0.1, ramp.position.z);
    train.add(sRailR);
  } else {
    const nose = new THREE.Mesh(trainNoseGeo, trainWhiteMat);
    nose.rotation.z = Math.PI / 2;
    nose.rotation.y = Math.PI / 2;
    nose.position.set(0, trainHeight / 2 + 0.2, frontZ - 0.6);
    nose.castShadow = true;
    train.add(nose);

    const windshield = new THREE.Mesh(trainWindshieldGeo, trainWindowMat);
    windshield.rotation.x = 0.35;
    windshield.position.set(0, 2.4, frontZ - 1.2);
    train.add(windshield);

    const lightL = new THREE.Mesh(trainLightGeo, headlightMat);
    lightL.rotation.x = Math.PI / 2;
    lightL.position.set(-0.65, 1.1, frontZ - 1.25);
    train.add(lightL);

    const lightR = new THREE.Mesh(trainLightGeo, headlightMat);
    lightR.rotation.x = Math.PI / 2;
    lightR.position.set(0.65, 1.1, frontZ - 1.25);
    train.add(lightR);
  }

  const panto = new THREE.Mesh(trainPantoGeo, pantoMat);
  panto.position.set(0, trainHeight + 0.45, 0);
  train.add(panto);

  const wheelZOffsets = [-length / 3, length / 3];
  wheelZOffsets.forEach((wz) => {
    [-0.9, 0.9].forEach((wx) => {
      const wheel = new THREE.Mesh(trainWheelGeo, bogieMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.35, wz);
      train.add(wheel);
    });
  });

  return train;
}

/**
 * Creates a spinning 3D Gold Coin
 */
export function createCoinMesh(): THREE.Group {
  const coinGroup = new THREE.Group();
  coinGroup.name = 'coin';

  const coin = new THREE.Mesh(coinGeo, coinMat);
  coin.rotation.x = Math.PI / 2;
  coinGroup.add(coin);

  const inner = new THREE.Mesh(coinInnerGeo, coinInnerMat);
  inner.rotation.x = Math.PI / 2;
  coinGroup.add(inner);

  return coinGroup;
}

/**
 * Creates a Kulhad Chai cup collectible
 */
export function createChaiCupMesh(): THREE.Group {
  const chaiGroup = new THREE.Group();
  chaiGroup.name = 'chai_cup';

  const cup = new THREE.Mesh(chaiCupGeo, chaiCupMat);
  cup.position.y = 0.25;
  chaiGroup.add(cup);

  const tea = new THREE.Mesh(chaiTeaGeo, teaMat);
  tea.position.y = 0.48;
  chaiGroup.add(tea);

  return chaiGroup;
}

const auraGeo = new THREE.TorusGeometry(0.55, 0.05, 8, 16);
const powerupMatCache: Partial<Record<PowerupType, THREE.MeshStandardMaterial>> = {};

/**
 * Creates 3D powerup pickup meshes: Magnet, Jetpack, Sneakers, Multiplier
 */
export function createPowerupPickupMesh(type: PowerupType): THREE.Group {
  const group = new THREE.Group();
  group.name = `powerup_${type}`;

  if (!powerupMatCache[type]) {
    powerupMatCache[type] = new THREE.MeshStandardMaterial({
      color: type === 'MAGNET' ? 0x38bdf8 : type === 'JETPACK' ? 0xf97316 : type === 'SNEAKERS' ? 0x22c55e : 0xeab308,
      emissive: type === 'MAGNET' ? 0x0284c7 : type === 'JETPACK' ? 0xea580c : type === 'SNEAKERS' ? 0x16a34a : 0xca8a04,
      emissiveIntensity: 0.8,
    });
  }

  const aura = new THREE.Mesh(auraGeo, powerupMatCache[type]);
  group.add(aura);

  if (type === 'MAGNET') {
    const magnetCurve = new THREE.TorusGeometry(0.32, 0.1, 8, 14, Math.PI);
    const magnet = new THREE.Mesh(magnetCurve, redBarrierMat);
    magnet.rotation.z = Math.PI;
    group.add(magnet);

    const poleGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
    const poleL = new THREE.Mesh(poleGeo, trainWhiteMat);
    poleL.position.set(-0.32, -0.15, 0);
    group.add(poleL);
    const poleR = new THREE.Mesh(poleGeo, trainWhiteMat);
    poleR.position.set(0.32, -0.15, 0);
    group.add(poleR);
  } else if (type === 'JETPACK') {
    const rocketGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.6, 8);
    const rL = new THREE.Mesh(rocketGeo, trainWhiteMat);
    rL.position.x = -0.18;
    group.add(rL);
    const rR = new THREE.Mesh(rocketGeo, trainWhiteMat);
    rR.position.x = 0.18;
    group.add(rR);

    const flameGeo = new THREE.ConeGeometry(0.1, 0.25, 8);
    const fL = new THREE.Mesh(flameGeo, trainOrangeMat);
    fL.rotation.x = Math.PI;
    fL.position.set(-0.18, -0.4, 0);
    group.add(fL);
    const fR = new THREE.Mesh(flameGeo, trainOrangeMat);
    fR.rotation.x = Math.PI;
    fR.position.set(0.18, -0.4, 0);
    group.add(fR);
  } else if (type === 'SNEAKERS') {
    const shoeGeo = new THREE.BoxGeometry(0.5, 0.25, 0.3);
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, metalness: 0.3, roughness: 0.4 });
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    group.add(shoe);

    const springGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.25, 8);
    const spring = new THREE.Mesh(springGeo, yellowBarrierMat);
    spring.position.y = -0.22;
    group.add(spring);
  } else {
    const starGeo = new THREE.OctahedronGeometry(0.38);
    const star = new THREE.Mesh(starGeo, coinMat);
    group.add(star);
  }

  return group;
}
