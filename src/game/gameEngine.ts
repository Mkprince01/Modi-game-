import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CharacterRig,
  createModiModel,
  createRahulModel,
  createHoverboardMesh,
} from './characterModels';
import {
  LANES,
  INITIAL_SPEED,
  MAX_SPEED,
  SPEED_ACCELERATION,
  JUMP_VELOCITY,
  SUPER_JUMP_VELOCITY,
  GRAVITY,
  SLIDE_DURATION,
  CHUNK_LENGTH,
  ACTIVE_CHUNKS_COUNT,
  CHASER_DEFAULT_DISTANCE,
  CHASER_CLOSE_DISTANCE,
  STUMBLE_DURATION,
} from './constants';
import {
  TrackChunk,
  createTrackChunkMesh,
  createLowBarrier,
  createHighGantry,
  createVandeBharatTrain,
  createCoinMesh,
  createChaiCupMesh,
  createPowerupPickupMesh,
  ObstacleObject,
  CollectibleObject,
} from './trackElements';
import { GameStatus, Lane, PlayerStats, PowerupState, PowerupType, DialogueMessage } from '../types/game';
import { soundManager } from '../audio/soundManager';

interface DialogueEntry {
  display: string;
  spoken: string;
}

const MODI_MILESTONE_LINES: DialogueEntry[] = [
  {
    display: 'Mitron! Yeh Vande Bharat rukne wali nahi hai!',
    spoken: 'मित्रों! यह वंदे भारत रुकने वाली नहीं है!',
  },
  {
    display: 'Desh badal raha hai, aage badh raha hai!',
    spoken: 'देश बदल रहा है, आगे बढ़ रहा है!',
  },
  {
    display: 'Mera Bharat mahaan, full speed mein chala!',
    spoken: 'मेरा भारत महान, फुल स्पीड में चला!',
  },
];

const RAHUL_MILESTONE_LINES: DialogueEntry[] = [
  {
    display: 'Itna tez mat bhago Modi ji, mic check karna hai!',
    spoken: 'इतना तेज़ मत भागो मोदी जी, माइक चेक करना है!',
  },
  {
    display: 'Ruko Modi ji, mera sawal toh sunte jao!',
    spoken: 'रुको मोदी जी, मेरा सवाल तो सुनते जाओ!',
  },
  {
    display: 'Chaukidar ji ruko, main bhi peeche aa raha hoon!',
    spoken: 'चौकीदार जी रुको, मैं भी पीछे आ रहा हूँ!',
  },
];

const RAHUL_STUMBLE_LINES: DialogueEntry[] = [
  {
    display: 'Arre ruko! Khatam, Tata, Bye-bye hone wala hai!',
    spoken: 'अरे रुको! ख़त्म, टाटा, बाय-बाय होने वाला है!',
  },
  {
    display: 'Modi ji sambhalke! Ab toh main bilkul paas hoon!',
    spoken: 'मोदी जी संभल के! अब तो मैं बिल्कुल पास हूँ!',
  },
];

function createGoldenSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1e3a5f');
  grad.addColorStop(0.35, '#475569');
  grad.addColorStop(0.62, '#d97706');
  grad.addColorStop(0.82, '#f59e0b');
  grad.addColorStop(1.0, '#fde68a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const sharedParticleGeo = new THREE.SphereGeometry(0.08, 6, 6);
const particleMatCache = new Map<number, THREE.MeshBasicMaterial>();

function getParticleMaterial(colorHex: number): THREE.MeshBasicMaterial {
  let mat = particleMatCache.get(colorHex);
  if (!mat) {
    mat = new THREE.MeshBasicMaterial({ color: colorHex });
    particleMatCache.set(colorHex, mat);
  }
  return mat;
}

export class SubwayGameEngine {
  private mountElement: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean = false;
  private frameId: number = 0;
  private clock: THREE.Clock;

  // Characters
  private modi: CharacterRig;
  private rahul: CharacterRig;

  // Player Kinematics
  private currentLane: Lane = 0;
  private previousLane: Lane = 0;
  private targetLaneX: number = 0;
  private playerPos = new THREE.Vector3(0, 0, 0);
  private playerVelY: number = 0;
  private isGrounded: boolean = true;
  private isSliding: boolean = false;
  private slideTimer: number = 0;
  private currentSpeed: number = INITIAL_SPEED;
  private groundY: number = 0;
  private invincibleTimer: number = 0;

  // Chaser State (Rahul Gandhi ji)
  private chaserZOffset: number = CHASER_DEFAULT_DISTANCE;
  private chaserTargetOffset: number = CHASER_DEFAULT_DISTANCE;
  private chaserStumbleTimer: number = 0;

  // Active Powerups & Usable Modi Powers
  private activePowerups: Map<PowerupType, PowerupState> = new Map();
  private chaiPowerCooldown: number = 0;
  private magnetPowerCooldown: number = 0;
  private readonly CHAI_MAX_COOLDOWN = 18;
  private readonly MAGNET_MAX_COOLDOWN = 22;
  private powerAuraMesh: THREE.Mesh;

  // Track & Chunks
  private chunks: TrackChunk[] = [];
  private nextChunkZ: number = 0;

  // Particles
  private particleGroup: THREE.Group;
  private particles: {
    mesh: THREE.Mesh;
    vel: THREE.Vector3;
    life: number;
    maxLife: number;
  }[] = [];

  // Game & UI State
  private gameStatus: GameStatus = 'TITLE';
  private stats: PlayerStats = {
    score: 0,
    highScore: 0,
    coins: 0,
    totalCoins: 0,
    multiplier: 1,
    distance: 0,
    hoverboardsOwned: 3,
    activeHoverboard: false,
    hoverboardType: 'standard',
    chaserDistance: 100,
    powers: {
      chaiReady: true,
      chaiCooldown: 0,
      chaiMaxCooldown: 18,
      magnetReady: true,
      magnetCooldown: 0,
      magnetMaxCooldown: 22,
    },
  };

  // Camera Shake
  private cameraShakeIntensity: number = 0;

  // Sky & Atmosphere
  private skyDome: THREE.Mesh;

  // Dialogue State
  private dialogueIdCounter: number = 1;
  private lastDialogueTime: number = 0;
  private nextMilestoneDist: number = 300;
  private dialogueTimerId: number | null = null;

  // Callbacks to React UI
  private onStatsUpdate: (stats: PlayerStats, activePowerups: PowerupState[]) => void;
  private onGameOver: (finalStats: PlayerStats) => void;
  private onAutoPause?: () => void;
  private onDialogue?: (msg: DialogueMessage | null) => void;

  constructor(
    mountElement: HTMLElement,
    onStatsUpdate: (stats: PlayerStats, activePowerups: PowerupState[]) => void,
    onGameOver: (finalStats: PlayerStats) => void,
    onAutoPause?: () => void,
    onDialogue?: (msg: DialogueMessage | null) => void
  ) {
    this.mountElement = mountElement;
    this.onStatsUpdate = onStatsUpdate;
    this.onGameOver = onGameOver;
    this.onAutoPause = onAutoPause;
    this.onDialogue = onDialogue;
    this.clock = new THREE.Clock();

    // 1. Detect Software WebGL
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Initialize Three.js WebGLRenderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(mountElement.clientWidth, mountElement.clientHeight);
    mountElement.appendChild(this.renderer.domElement);

    // 3. Scene, Golden Sky Dome & Atmospheric Horizon Fog
    this.scene = new THREE.Scene();
    const horizonFogColor = new THREE.Color(0xd98a3c);
    this.scene.background = horizonFogColor;
    this.scene.fog = new THREE.Fog(horizonFogColor, 48, 155);

    const skyGeo = new THREE.SphereGeometry(190, 20, 16);
    const skyMat = new THREE.MeshBasicMaterial({
      map: createGoldenSkyTexture(),
      side: THREE.BackSide,
      fog: false,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    // 4. Responsive Camera (handles both landscape & mobile portrait!)
    this.camera = new THREE.PerspectiveCamera(
      60,
      mountElement.clientWidth / Math.max(1, mountElement.clientHeight),
      0.1,
      250
    );
    this.updateCameraProjection(mountElement.clientWidth, mountElement.clientHeight);

    // 5. Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 6. Lighting Rig
    const sunLight = new THREE.DirectionalLight(0xffedd5, 1.8);
    sunLight.position.set(20, 40, 20);
    sunLight.castShadow = !this.isSoftwareGl;
    if (sunLight.shadow) {
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 0.5;
      sunLight.shadow.camera.far = 120;
      sunLight.shadow.camera.left = -15;
      sunLight.shadow.camera.right = 15;
      sunLight.shadow.camera.top = 25;
      sunLight.shadow.camera.bottom = -10;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    this.scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0xffd8a8, 0x1e293b, 0.85);
    this.scene.add(hemiLight);

    // 7. Characters & Power Aura Ring
    this.modi = createModiModel();
    this.scene.add(this.modi.group);

    const auraGeo = new THREE.TorusGeometry(0.95, 0.06, 8, 24);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xff7722,
      transparent: true,
      opacity: 0.85,
    });
    this.powerAuraMesh = new THREE.Mesh(auraGeo, auraMat);
    this.powerAuraMesh.rotation.x = Math.PI / 2;
    this.powerAuraMesh.position.y = 0.25;
    this.powerAuraMesh.visible = false;
    this.modi.group.add(this.powerAuraMesh);

    this.rahul = createRahulModel();
    this.scene.add(this.rahul.group);

    // 8. Particles
    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);

    // 9. Load Saved Stats
    const savedHighScore = localStorage.getItem('subway_safar_high_score');
    const savedCoins = localStorage.getItem('subway_safar_total_coins');
    const savedBoards = localStorage.getItem('subway_safar_boards');
    const savedBoardType =
      (localStorage.getItem('subway_safar_board_type') as PlayerStats['hoverboardType']) || 'standard';

    this.stats.highScore = savedHighScore ? parseInt(savedHighScore, 10) : 0;
    this.stats.totalCoins = savedCoins ? parseInt(savedCoins, 10) : 100;
    this.stats.hoverboardsOwned = savedBoards ? parseInt(savedBoards, 10) : 5;
    this.stats.hoverboardType = savedBoardType;

    // Apply saved hoverboard skin
    this.setHoverboardType(savedBoardType);

    // Build initial track chunks & title screen
    this.initTrackChunks();
    this.setupTitleScreenView();

    // Listeners
    window.addEventListener('resize', this.onWindowResize);
    window.addEventListener('keydown', this.onKeyDown);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    // Start render loop
    this.startLoop();
  }

  private updateCameraProjection(width: number, height: number) {
    const safeH = Math.max(1, height);
    const aspect = width / safeH;
    this.camera.aspect = aspect;

    if (aspect < 1) {
      // Keep ~58° horizontal FOV on portrait mobile screens so all 3 lanes & both characters fit
      const targetHFovRad = THREE.MathUtils.degToRad(58);
      const vFovRad = 2 * Math.atan(Math.tan(targetHFovRad / 2) / Math.max(aspect, 0.35));
      this.camera.fov = Math.min(92, THREE.MathUtils.radToDeg(vFovRad));
    } else {
      this.camera.fov = 60;
    }

    this.camera.updateProjectionMatrix();
  }

  private onWindowResize = () => {
    if (!this.mountElement || !this.renderer || !this.camera) return;
    const width = this.mountElement.clientWidth;
    const height = this.mountElement.clientHeight;
    this.updateCameraProjection(width, height);
    this.renderer.setSize(width, height);
  };

  private onVisibilityChange = () => {
    if (document.hidden && this.gameStatus === 'PLAYING') {
      this.pauseGame();
      this.onAutoPause?.();
    }
  };

  private initTrackChunks() {
    this.chunks.forEach((c) => {
      this.scene.remove(c.group);
      c.obstacles.forEach((obs) => this.scene.remove(obs.group));
      c.collectibles.forEach((item) => this.scene.remove(item.mesh));
    });
    this.chunks = [];
    this.nextChunkZ = -20;

    for (let i = 0; i < ACTIVE_CHUNKS_COUNT; i++) {
      this.spawnTrackChunk(i === 0);
    }
  }

  private spawnTrackChunk(isFirst: boolean = false) {
    const chunkLength = CHUNK_LENGTH;
    const chunkGroup = createTrackChunkMesh(chunkLength);
    chunkGroup.position.set(0, 0, this.nextChunkZ);
    this.scene.add(chunkGroup);

    const chunkData: TrackChunk = {
      group: chunkGroup,
      zStart: this.nextChunkZ,
      length: chunkLength,
      obstacles: [],
      collectibles: [],
    };

    if (!isFirst) {
      this.populateChunkContent(chunkData);
    }

    this.chunks.push(chunkData);
    this.nextChunkZ += chunkLength;
  }

  private laneToX(lane: Lane | number): number {
    if (lane <= -1) return LANES.LEFT;
    if (lane >= 1) return LANES.RIGHT;
    return LANES.CENTER;
  }

  private populateChunkContent(chunk: TrackChunk) {
    const laneKeys: Lane[] = [-1, 0, 1];
    const numObstacleSlots = 3;
    const slotLength = chunk.length / numObstacleSlots;

    for (let s = 0; s < numObstacleSlots; s++) {
      const slotZ = chunk.zStart + s * slotLength + 10;
      const patternChoice = Math.random();
      const shuffledLanes = [...laneKeys].sort(() => Math.random() - 0.5);

      if (patternChoice < 0.35) {
        // Pattern 1: Low barrier (jumpable)
        const laneIdx = shuffledLanes[0];
        const laneX = this.laneToX(laneIdx);
        const barrier = createLowBarrier();
        barrier.position.set(laneX, 0, slotZ);
        this.scene.add(barrier);

        chunk.obstacles.push({
          group: barrier,
          type: 'LOW_BARRIER',
          lane: laneIdx,
          z: slotZ,
          length: 1.0,
          height: 1.1,
        });

        for (let c = -2; c <= 2; c++) {
          const coin = createCoinMesh();
          const coinY = 0.8 + Math.sin(((c + 2) / 4) * Math.PI) * 1.6;
          coin.position.set(laneX, coinY, slotZ + c * 2.2);
          this.scene.add(coin);

          chunk.collectibles.push({
            mesh: coin,
            type: 'COIN',
            lane: laneIdx,
            x: laneX,
            y: coinY,
            z: slotZ + c * 2.2,
            collected: false,
          });
        }
      } else if (patternChoice < 0.65) {
        // Pattern 2: High gantry (slide under)
        const laneIdx = shuffledLanes[0];
        const laneX = this.laneToX(laneIdx);
        const gantry = createHighGantry();
        gantry.position.set(laneX, 0, slotZ);
        this.scene.add(gantry);

        chunk.obstacles.push({
          group: gantry,
          type: 'HIGH_GANTRY',
          lane: laneIdx,
          z: slotZ,
          length: 1.2,
          height: 3.2,
        });

        for (let c = -1; c <= 1; c++) {
          const coin = createCoinMesh();
          const coinY = 0.5;
          coin.position.set(laneX, coinY, slotZ + c * 2.0);
          this.scene.add(coin);

          chunk.collectibles.push({
            mesh: coin,
            type: 'COIN',
            lane: laneIdx,
            x: laneX,
            y: coinY,
            z: slotZ + c * 2.0,
            collected: false,
          });
        }
      } else {
        // Pattern 3: Vande Bharat Express Train (Parked or Ramp Train)
        const laneIdx = shuffledLanes[0];
        const laneX = this.laneToX(laneIdx);
        const isRamp = Math.random() > 0.45;
        const trainLength = 20;
        const trainZStart = slotZ + 3;
        const train = createVandeBharatTrain(trainLength, isRamp);
        train.position.set(laneX, 0, trainZStart + trainLength / 2);
        this.scene.add(train);

        chunk.obstacles.push({
          group: train,
          type: isRamp ? 'RAMP_TRAIN' : 'TRAIN',
          lane: laneIdx,
          z: trainZStart,
          length: trainLength,
          height: 3.5,
          isRamp,
        });

        if (isRamp) {
          for (let c = 0; c < 5; c++) {
            const coin = createCoinMesh();
            const coinY = 3.9;
            const cZ = trainZStart + 2 + c * 3.8;
            coin.position.set(laneX, coinY, cZ);
            this.scene.add(coin);

            chunk.collectibles.push({
              mesh: coin,
              type: 'COIN',
              lane: laneIdx,
              x: laneX,
              y: coinY,
              z: cZ,
              collected: false,
            });
          }
        }
      }

      // Bonus coins or powerup in an open lane
      const freeLane = shuffledLanes[1];
      const freeX = this.laneToX(freeLane);
      if (Math.random() < 0.32) {
        const powerupRoll = Math.random();
        let pType: 'CHAI' | PowerupType = 'CHAI';

        if (powerupRoll < 0.3) pType = 'MAGNET';
        else if (powerupRoll < 0.55) pType = 'JETPACK';
        else if (powerupRoll < 0.75) pType = 'SNEAKERS';
        else if (powerupRoll < 0.9) pType = 'MULTIPLIER';

        const pickupMesh = pType === 'CHAI' ? createChaiCupMesh() : createPowerupPickupMesh(pType);
        const pY = 1.0;
        pickupMesh.position.set(freeX, pY, slotZ);
        this.scene.add(pickupMesh);

        chunk.collectibles.push({
          mesh: pickupMesh,
          type: pType,
          lane: freeLane,
          x: freeX,
          y: pY,
          z: slotZ,
          collected: false,
        });
      } else if (Math.random() < 0.6) {
        // Line of coins in open lane
        for (let c = 0; c < 4; c++) {
          const coin = createCoinMesh();
          const cZ = slotZ + c * 2.4;
          coin.position.set(freeX, 0.85, cZ);
          this.scene.add(coin);

          chunk.collectibles.push({
            mesh: coin,
            type: 'COIN',
            lane: freeLane,
            x: freeX,
            y: 0.85,
            z: cZ,
            collected: false,
          });
        }
      }
    }
  }

  private setupTitleScreenView() {
    this.gameStatus = 'TITLE';
    this.playerPos.set(0, 0, 0);
    this.targetLaneX = 0;
    this.currentLane = 0;
    this.previousLane = 0;

    // Reset character poses
    this.modi.group.position.set(-0.65, 0, 0);
    this.modi.group.rotation.set(0, Math.PI, 0); // Face camera
    this.modi.torso.rotation.set(0, 0, 0);
    this.modi.torso.position.y = 1.35;
    this.modi.leftLeg.rotation.set(0, 0, 0);
    this.modi.rightLeg.rotation.set(0, 0, 0);
    this.modi.hoverboard.visible = false;
    this.modi.jetpack.visible = false;
    this.modi.sneakersL.visible = false;
    this.modi.sneakersR.visible = false;

    this.rahul.group.position.set(1.05, 0, 0.35);
    this.rahul.group.rotation.set(0, Math.PI - 0.35, 0);
    this.rahul.leftLeg.rotation.set(0, 0, 0);
    this.rahul.rightLeg.rotation.set(0, 0, 0);

    this.camera.position.set(0, 2.3, 6.0);
    this.camera.lookAt(0, 1.35, 0);
  }

  // --- Dialogue Helpers ---

  private triggerDialogue(
    speaker: 'MODI' | 'RAHUL',
    displayText: string,
    spokenHindiText: string,
    force: boolean = false
  ) {
    const now = performance.now();
    if (!force && now - this.lastDialogueTime < 3400) return;
    this.lastDialogueTime = now;

    if (this.dialogueTimerId) {
      clearTimeout(this.dialogueTimerId);
    }

    const msg: DialogueMessage = {
      id: this.dialogueIdCounter++,
      speaker,
      text: displayText,
    };
    this.onDialogue?.(msg);
    soundManager.speakDialogue(spokenHindiText, speaker);

    this.dialogueTimerId = window.setTimeout(() => {
      this.onDialogue?.(null);
    }, 3200);
  }

  private clearDialogues() {
    if (this.dialogueTimerId) {
      clearTimeout(this.dialogueTimerId);
      this.dialogueTimerId = null;
    }
    this.onDialogue?.(null);
    soundManager.stopSpeech();
  }

  // --- Game State Transitions ---

  public startGame() {
    this.clearDialogues();
    this.gameStatus = 'PLAYING';
    this.playerPos.set(0, 0, 0);
    this.targetLaneX = 0;
    this.currentLane = 0;
    this.previousLane = 0;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.slideTimer = 0;
    this.currentSpeed = INITIAL_SPEED;
    this.groundY = 0;
    this.invincibleTimer = 0;
    this.nextMilestoneDist = 300;
    this.chaiPowerCooldown = 0;
    this.magnetPowerCooldown = 0;

    this.chaserZOffset = CHASER_DEFAULT_DISTANCE;
    this.chaserTargetOffset = CHASER_DEFAULT_DISTANCE;
    this.chaserStumbleTimer = 0;

    this.activePowerups.clear();
    this.stats.score = 0;
    this.stats.coins = 0;
    this.stats.multiplier = 1;
    this.stats.distance = 0;
    this.stats.activeHoverboard = false;
    this.stats.chaserDistance = 100;
    this.syncPowerCooldownStats();

    this.modi.group.rotation.set(0, 0, 0);
    this.modi.torso.rotation.set(0, 0, 0);
    this.modi.torso.position.y = 1.35;
    this.modi.hoverboard.visible = false;
    this.modi.jetpack.visible = false;
    this.modi.sneakersL.visible = false;
    this.modi.sneakersR.visible = false;
    this.powerAuraMesh.visible = false;

    this.rahul.group.rotation.set(0, 0, 0);
    this.rahul.group.position.set(0, 0, -CHASER_DEFAULT_DISTANCE);

    this.initTrackChunks();
    this.clock.getDelta();
    soundManager.startMusic();

    // Opening dialogues for Modi ji and Rahul ji
    this.triggerDialogue(
      'MODI',
      'Mitron! Ab Vande Bharat ki speed dekho!',
      'मित्रों! अब वंदे भारत की स्पीड देखो!',
      true
    );
    window.setTimeout(() => {
      if (this.gameStatus === 'PLAYING') {
        this.triggerDialogue(
          'RAHUL',
          'Ruko Modi ji! Mera sawal toh sunte jao!',
          'रुको मोदी जी! मेरा सवाल तो सुनते जाओ!',
          true
        );
      }
    }, 3600);
  }

  public returnToTitle() {
    this.clearDialogues();
    soundManager.stopMusic();
    this.activePowerups.clear();
    this.stats.activeHoverboard = false;
    this.stats.multiplier = 1;
    this.initTrackChunks();
    this.setupTitleScreenView();
    this.onStatsUpdate({ ...this.stats }, []);
  }

  public pauseGame() {
    if (this.gameStatus === 'PLAYING') {
      this.gameStatus = 'PAUSED';
      soundManager.stopJetpackLoop();
      soundManager.stopSpeech();
    }
  }

  public resumeGame() {
    if (this.gameStatus === 'PAUSED') {
      this.gameStatus = 'PLAYING';
      this.clock.getDelta(); // Avoid huge delta spike after unpausing
      if (this.activePowerups.has('JETPACK')) {
        soundManager.startJetpackLoop();
      }
    }
  }

  // --- Input Handlers ---

  public moveLeft() {
    if (this.gameStatus !== 'PLAYING') return;
    if (this.currentLane > -1) {
      this.previousLane = this.currentLane;
      this.currentLane = (this.currentLane - 1) as Lane;
      this.targetLaneX = this.laneToX(this.currentLane);
      soundManager.playSlide();
    }
  }

  public moveRight() {
    if (this.gameStatus !== 'PLAYING') return;
    if (this.currentLane < 1) {
      this.previousLane = this.currentLane;
      this.currentLane = (this.currentLane + 1) as Lane;
      this.targetLaneX = this.laneToX(this.currentLane);
      soundManager.playSlide();
    }
  }

  public jump() {
    if (this.gameStatus !== 'PLAYING') return;
    if (this.isGrounded || this.playerPos.y <= this.groundY + 0.35) {
      const hasSneakers = this.activePowerups.has('SNEAKERS');
      this.playerVelY = hasSneakers ? SUPER_JUMP_VELOCITY : JUMP_VELOCITY;
      this.isGrounded = false;
      this.isSliding = false;
      this.slideTimer = 0;
      soundManager.playJump();
    }
  }

  public slide() {
    if (this.gameStatus !== 'PLAYING') return;
    if (!this.isGrounded) {
      this.playerVelY = -24;
    }
    this.isSliding = true;
    this.slideTimer = SLIDE_DURATION;
    soundManager.playSlide();
  }

  public activateHoverboard() {
    if (this.gameStatus !== 'PLAYING') return;
    if (this.stats.hoverboardsOwned > 0 && !this.stats.activeHoverboard) {
      this.stats.hoverboardsOwned--;
      this.stats.activeHoverboard = true;
      localStorage.setItem('subway_safar_boards', String(this.stats.hoverboardsOwned));

      this.modi.hoverboard.visible = true;
      soundManager.playHoverboard();
      this.spawnSparkBurst(this.playerPos.x, this.playerPos.y + 0.3, this.playerPos.z, 0x00e5ff, 18);
      this.triggerDialogue(
        'MODI',
        'Achhe Din aa gaye! Hoverboard chalu!',
        'अच्छे दिन आ गए! होवरबोर्ड चालू!'
      );
    }
  }

  public activateChaiBoost() {
    if (this.gameStatus !== 'PLAYING' || this.chaiPowerCooldown > 0) return;

    this.chaiPowerCooldown = this.CHAI_MAX_COOLDOWN;
    this.chaserStumbleTimer = 0;
    this.chaserTargetOffset = CHASER_DEFAULT_DISTANCE;
    this.activatePowerup('CHAI_BOOST');
    soundManager.playPowerup();
    this.cameraShakeIntensity = 0.35;
    this.spawnSparkBurst(this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z, 0xff7722, 24);
    this.triggerDialogue(
      'MODI',
      'Wah! Garma-garam Chai pi ke full energy!',
      'वाह! गरमा-गरम चाय पी के फुल एनर्जी!',
      true
    );
    this.syncPowerCooldownStats();
  }

  public activateVikasMagnet() {
    if (this.gameStatus !== 'PLAYING' || this.magnetPowerCooldown > 0) return;

    this.magnetPowerCooldown = this.MAGNET_MAX_COOLDOWN;
    this.activatePowerup('MAGNET');
    soundManager.playPowerup();
    this.cameraShakeIntensity = 0.3;

    // Golden shockwave clears nearby barriers/gantries in front of Modi ji
    const pz = this.playerPos.z;
    for (const chunk of this.chunks) {
      for (const obs of chunk.obstacles) {
        if (obs.hit) continue;
        if ((obs.type === 'LOW_BARRIER' || obs.type === 'HIGH_GANTRY') && obs.z > pz && obs.z < pz + 26) {
          obs.hit = true;
          this.scene.remove(obs.group);
          this.spawnSparkBurst(this.laneToX(obs.lane), 1.2, obs.z, 0xffd700, 12);
        }
      }
    }

    this.spawnSparkBurst(this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z, 0x38bdf8, 22);
    this.triggerDialogue(
      'MODI',
      'Sabka Saath, Sabka Vikas — saare sikke mere paas!',
      'सबका साथ, सबका विकास — सारे सिक्के मेरे पास!',
      true
    );
    this.syncPowerCooldownStats();
  }

  private syncPowerCooldownStats() {
    this.stats.powers = {
      chaiReady: this.chaiPowerCooldown <= 0,
      chaiCooldown: Math.max(0, this.chaiPowerCooldown),
      chaiMaxCooldown: this.CHAI_MAX_COOLDOWN,
      magnetReady: this.magnetPowerCooldown <= 0,
      magnetCooldown: Math.max(0, this.magnetPowerCooldown),
      magnetMaxCooldown: this.MAGNET_MAX_COOLDOWN,
    };
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
      this.moveLeft();
    } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
      this.moveRight();
    } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
      this.jump();
    } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
      this.slide();
    } else if (e.key === '1' || e.key.toLowerCase() === 'q') {
      this.activateChaiBoost();
    } else if (e.key === '2' || e.key.toLowerCase() === 'e') {
      this.activateVikasMagnet();
    } else if (e.code === 'Space') {
      if (this.gameStatus === 'TITLE') {
        this.startGame();
      } else if (this.gameStatus === 'PLAYING') {
        this.activateHoverboard();
      }
    } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      if (this.gameStatus === 'PLAYING') {
        this.pauseGame();
        this.onAutoPause?.();
      } else if (this.gameStatus === 'PAUSED') {
        this.resumeGame();
      }
    }
  };

  // --- Main Tick & Simulation Loop ---

  private startLoop() {
    const afterDraw = (cb: () => void) => {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      const rawDt = this.clock.getDelta();
      const dt = Math.min(rawDt, 0.05);

      if (this.gameStatus === 'PLAYING') {
        this.updateSimulation(dt);
      } else if (this.gameStatus === 'TITLE') {
        this.updateTitleScreen(dt);
      }

      this.updateParticles(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private updateTitleScreen(_dt: number) {
    const time = this.clock.getElapsedTime();

    this.modi.rightArm.rotation.x = Math.sin(time * 3) * 0.4 - 0.8;
    this.modi.rightArm.rotation.z = Math.cos(time * 3) * 0.2 + 0.3;
    this.modi.leftArm.rotation.x = Math.sin(time * 1.5) * 0.1;
    this.modi.torso.position.y = 1.35 + Math.sin(time * 2) * 0.04;
    this.modi.head.rotation.y = Math.sin(time * 1.2) * 0.15;

    this.rahul.rightArm.rotation.x = -1.2 + Math.sin(time * 2.5) * 0.2;
    this.rahul.leftArm.rotation.x = Math.sin(time * 2) * 0.3;
    this.rahul.torso.position.y = 1.35 + Math.cos(time * 2) * 0.04;
    this.rahul.head.rotation.y = -0.25 + Math.sin(time * 1.8) * 0.15;

    this.camera.position.x = Math.sin(time * 0.5) * 0.6;
    this.camera.position.y = 2.3 + Math.cos(time * 0.6) * 0.15;
    this.camera.lookAt(0.1, 1.35, 0);
    this.skyDome.position.copy(this.camera.position);
  }

  private updateSimulation(dt: number) {
    const time = this.clock.getElapsedTime();

    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
    }
    if (this.chaiPowerCooldown > 0) {
      this.chaiPowerCooldown = Math.max(0, this.chaiPowerCooldown - dt);
    }
    if (this.magnetPowerCooldown > 0) {
      this.magnetPowerCooldown = Math.max(0, this.magnetPowerCooldown - dt);
    }
    this.syncPowerCooldownStats();

    // 1. Ramp up speed (with Chai Boost surge)
    const baseSpeed = Math.min(
      MAX_SPEED,
      INITIAL_SPEED + (this.stats.distance / 100) * SPEED_ACCELERATION
    );
    const isChaiBoost = this.activePowerups.has('CHAI_BOOST');
    this.currentSpeed = isChaiBoost ? Math.min(MAX_SPEED + 12, baseSpeed * 1.32) : baseSpeed;

    // 2. Advance player forward along +Z (save prevZ for swept coin collision)
    const prevPlayerZ = this.playerPos.z;
    const forwardMovement = this.currentSpeed * dt;
    this.playerPos.z += forwardMovement;
    this.stats.distance += forwardMovement;
    this.stats.score += Math.floor(forwardMovement * this.stats.multiplier);

    // 3. Smooth Lane Changing (Exponential damping on X)
    this.playerPos.x = THREE.MathUtils.damp(this.playerPos.x, this.targetLaneX, 16, dt);

    // 4. Vertical Physics (Jumping & Gravity)
    const isJetpack = this.activePowerups.has('JETPACK');

    if (isJetpack) {
      const targetFlyY = 8.5;
      this.playerPos.y = THREE.MathUtils.damp(this.playerPos.y, targetFlyY, 8, dt);
      this.isGrounded = false;
      this.playerVelY = 0;
    } else {
      this.playerPos.y += this.playerVelY * dt;
      this.playerVelY -= GRAVITY * dt;

      this.groundY = this.checkGroundHeightAt(this.playerPos.x, this.playerPos.z);

      if (this.playerPos.y <= this.groundY) {
        this.playerPos.y = this.groundY;
        this.playerVelY = 0;
        this.isGrounded = true;
      } else {
        this.isGrounded = false;
      }
    }

    // 5. Sliding Mechanics
    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
      }
    }

    this.modi.group.position.copy(this.playerPos);

    // Power Aura Ring animation
    const hasActiveAura = isChaiBoost || this.activePowerups.has('MAGNET');
    this.powerAuraMesh.visible = hasActiveAura;
    if (hasActiveAura) {
      const pulseScale = 1 + Math.sin(time * 10) * 0.12;
      this.powerAuraMesh.scale.set(pulseScale, pulseScale, 1);
      (this.powerAuraMesh.material as THREE.MeshBasicMaterial).color.setHex(
        isChaiBoost ? 0xff7722 : 0x38bdf8
      );
    }

    // Grounded Contact Shadow adjusts with jump height
    const heightAboveGround = Math.max(0, this.playerPos.y - this.groundY);
    const shadowScale = Math.max(0.35, 1 - heightAboveGround * 0.14);
    this.modi.contactShadow.position.y = -heightAboveGround + 0.04;
    this.modi.contactShadow.scale.set(shadowScale, shadowScale, 1);
    this.modi.contactShadow.visible = !isJetpack && heightAboveGround < 5.5;

    // Distance milestone dialogues alternating Modi ji & Rahul ji
    if (this.stats.distance >= this.nextMilestoneDist) {
      const milestoneIdx = Math.floor(this.nextMilestoneDist / 300);
      if (milestoneIdx % 2 === 1) {
        const line = MODI_MILESTONE_LINES[milestoneIdx % MODI_MILESTONE_LINES.length];
        this.triggerDialogue('MODI', line.display, line.spoken);
      } else {
        const line = RAHUL_MILESTONE_LINES[milestoneIdx % RAHUL_MILESTONE_LINES.length];
        this.triggerDialogue('RAHUL', line.display, line.spoken);
      }
      this.nextMilestoneDist += 300;
    }

    // 6. Running Animation Kinematics
    const runCycle = time * (this.currentSpeed * 0.5);
    const legSwing = Math.sin(runCycle) * 0.75;
    const armSwing = Math.cos(runCycle) * 0.65;

    if (this.stats.activeHoverboard) {
      this.modi.torso.rotation.x = 0.08;
      this.modi.torso.position.y = 1.42 + Math.sin(time * 6) * 0.04;
      this.modi.leftLeg.rotation.x = 0.15;
      this.modi.rightLeg.rotation.x = -0.15;
      this.modi.leftArm.rotation.x = -0.25;
      this.modi.rightArm.rotation.x = 0.25;
    } else if (this.isSliding) {
      this.modi.torso.rotation.x = 0.8;
      this.modi.torso.position.y = 0.8;
      this.modi.leftLeg.rotation.x = -1.2;
      this.modi.rightLeg.rotation.x = -1.1;
      this.modi.leftArm.rotation.x = -0.8;
      this.modi.rightArm.rotation.x = -0.8;
    } else if (!this.isGrounded) {
      this.modi.torso.rotation.x = 0.15;
      this.modi.torso.position.y = 1.35;
      this.modi.leftLeg.rotation.x = -0.5;
      this.modi.rightLeg.rotation.x = 0.4;
      this.modi.leftArm.rotation.x = 1.2;
      this.modi.rightArm.rotation.x = 1.2;
    } else {
      this.modi.torso.rotation.x = 0.12;
      this.modi.torso.position.y = 1.35 + Math.abs(Math.sin(runCycle * 2)) * 0.08;
      this.modi.leftLeg.rotation.x = legSwing;
      this.modi.rightLeg.rotation.x = -legSwing;
      this.modi.leftArm.rotation.x = -armSwing;
      this.modi.rightArm.rotation.x = armSwing;
    }

    const laneDeltaX = this.targetLaneX - this.playerPos.x;
    this.modi.group.rotation.z = -laneDeltaX * 0.08;

    // 7. Rahul Gandhi ji Chaser Kinematics
    if (this.chaserStumbleTimer > 0) {
      this.chaserStumbleTimer -= dt;
      this.chaserTargetOffset = CHASER_CLOSE_DISTANCE;
      this.stats.chaserDistance = Math.max(
        18,
        Math.round(((this.chaserZOffset - CHASER_CLOSE_DISTANCE) / (CHASER_DEFAULT_DISTANCE - CHASER_CLOSE_DISTANCE)) * 60 + 20)
      );
    } else {
      this.chaserTargetOffset = CHASER_DEFAULT_DISTANCE;
      this.stats.chaserDistance = Math.min(
        100,
        Math.round((this.chaserZOffset / CHASER_DEFAULT_DISTANCE) * 100)
      );
    }

    this.chaserZOffset = THREE.MathUtils.damp(this.chaserZOffset, this.chaserTargetOffset, 4, dt);
    const rahulX = THREE.MathUtils.damp(this.rahul.group.position.x, this.playerPos.x, 10, dt);
    const rahulZ = this.playerPos.z - this.chaserZOffset;
    const rahulGroundY = this.checkGroundHeightAt(rahulX, rahulZ);
    const rahulY = THREE.MathUtils.damp(this.rahul.group.position.y, rahulGroundY, 14, dt);
    this.rahul.group.position.set(rahulX, rahulY, rahulZ);

    this.rahul.leftLeg.rotation.x = -legSwing;
    this.rahul.rightLeg.rotation.x = legSwing;
    this.rahul.leftArm.rotation.x = armSwing;
    this.rahul.rightArm.rotation.x = -0.9 + Math.sin(runCycle) * 0.3;

    // 8. Spin & bob visible collectibles
    for (const chunk of this.chunks) {
      for (const item of chunk.collectibles) {
        if (!item.collected) {
          item.mesh.rotation.y += dt * 3.0;
        }
      }
    }

    // 9. Powerup Timers & FX
    this.updatePowerupTimers(dt);

    // 10. Camera Follow Dynamics
    const cameraTargetZ = this.playerPos.z - (this.camera.aspect < 1 ? 8.5 : 7.5);
    const cameraTargetY = isJetpack ? 12.0 : Math.max(4.4, this.playerPos.y + 3.9);
    const cameraTargetX = this.playerPos.x * 0.65;

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, cameraTargetX, 8, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, cameraTargetY, 6, dt);
    this.camera.position.z = cameraTargetZ;

    if (this.cameraShakeIntensity > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShakeIntensity;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShakeIntensity;
      this.cameraShakeIntensity = THREE.MathUtils.damp(this.cameraShakeIntensity, 0, 8, dt);
    }

    const lookTargetY = isJetpack ? 9.0 : Math.max(1.8, this.playerPos.y + 1.2);
    this.camera.lookAt(this.playerPos.x * 0.4, lookTargetY, this.playerPos.z + 12);
    this.skyDome.position.copy(this.camera.position);

    // 11. Check Collisions (with swept Z segment so coins never tunnel!)
    this.checkCollisions(dt, prevPlayerZ);

    // 12. Recycle / Spawn Chunks
    this.manageTrackChunks();

    // 13. Push UI Updates
    const activePowerupsList = Array.from(this.activePowerups.values());
    this.onStatsUpdate({ ...this.stats }, activePowerupsList);
  }

  private checkGroundHeightAt(px: number, pz: number): number {
    let highestRoof = 0;

    for (const chunk of this.chunks) {
      for (const obs of chunk.obstacles) {
        if (obs.hit) continue;
        if (obs.type === 'TRAIN' || obs.type === 'RAMP_TRAIN') {
          const obsX = this.laneToX(obs.lane);
          if (Math.abs(px - obsX) > 1.4) continue;

          if (obs.isRamp && pz >= obs.z - 6.0 && pz < obs.z) {
            // Smoothly ascending the 6m ramp from Y=0 to obs.height
            const rampProgress = (pz - (obs.z - 6.0)) / 6.0;
            highestRoof = Math.max(highestRoof, rampProgress * obs.height);
          } else if (pz >= obs.z - 0.5 && pz <= obs.z + obs.length) {
            highestRoof = Math.max(highestRoof, obs.height);
          }
        }
      }
    }

    return highestRoof;
  }

  private checkCollisions(dt: number, prevZ: number) {
    const px = this.playerPos.x;
    const py = this.playerPos.y;
    const pz = this.playerPos.z;
    const playerHeight = this.isSliding ? 0.75 : 1.8;
    const isJetpack = this.activePowerups.has('JETPACK');
    const isMagnet = this.activePowerups.has('MAGNET');
    const isChaiBoost = this.activePowerups.has('CHAI_BOOST');

    for (const chunk of this.chunks) {
      // 1. Obstacle collisions
      if (!isJetpack && this.invincibleTimer <= 0) {
        for (const obs of chunk.obstacles) {
          if (obs.hit) continue;
          const obsX = this.laneToX(obs.lane);
          const isSameLane = Math.abs(px - obsX) < 1.2;

          if (obs.type === 'LOW_BARRIER') {
            if (isSameLane && obs.z >= prevZ - 0.8 && obs.z <= pz + 0.8) {
              if (isChaiBoost) {
                obs.hit = true;
                this.scene.remove(obs.group);
                this.stats.score += 100;
                this.spawnSparkBurst(obsX, 1.0, obs.z, 0xff7722, 16);
                continue;
              }
              if (py < obs.height - 0.15) {
                this.handleImpact(obs, false);
                return;
              }
            }
          } else if (obs.type === 'HIGH_GANTRY') {
            if (isSameLane && obs.z >= prevZ - 0.8 && obs.z <= pz + 0.8) {
              if (isChaiBoost) {
                obs.hit = true;
                this.scene.remove(obs.group);
                this.stats.score += 100;
                this.spawnSparkBurst(obsX, 2.0, obs.z, 0xff7722, 16);
                continue;
              }
              if (py + playerHeight > 1.45) {
                this.handleImpact(obs, false);
                return;
              }
            }
          } else if (obs.type === 'TRAIN' || obs.type === 'RAMP_TRAIN') {
            const frontEdge = obs.isRamp ? obs.z : obs.z - 1.2;
            const inTrainZ = pz >= frontEdge && pz <= obs.z + obs.length - 0.3;

            if (isSameLane && inTrainZ) {
              if (py >= obs.height - 0.35) continue;

              if (isChaiBoost) {
                obs.hit = true;
                this.scene.remove(obs.group);
                this.stats.score += 200;
                this.cameraShakeIntensity = 0.4;
                this.spawnSparkBurst(obsX, 1.8, pz + 2, 0xff7722, 24);
                continue;
              }

              const isSideClip = pz > obs.z + 1.5 && this.currentLane !== this.previousLane;
              if (isSideClip) {
                this.handleImpact(obs, true);
                return;
              }

              this.handleImpact(obs, false, true);
              return;
            }
          }
        }
      }

      // 2. Collectibles (Swept Z + generous lane hitbox + built-in micro-magnet)
      for (const item of chunk.collectibles) {
        if (item.collected) continue;

        if (isMagnet && item.type === 'COIN') {
          const distToPlayer = Math.hypot(px - item.x, pz - item.z);
          if (distToPlayer < 24) {
            item.x = THREE.MathUtils.damp(item.x, px, 18, dt);
            item.y = THREE.MathUtils.damp(item.y, py + 1.0, 18, dt);
            item.z = THREE.MathUtils.damp(item.z, pz, 18, dt);
            item.mesh.position.set(item.x, item.y, item.z);
          }
        } else if (item.type === 'COIN') {
          // Micro-magnet pull when running right into coins on same lane
          const dx = Math.abs(px - item.x);
          const dz = item.z - pz;
          if (dx < 2.1 && dz > -1.0 && dz < 3.5 && Math.abs(py + 0.9 - item.y) < 2.2) {
            item.x = THREE.MathUtils.damp(item.x, px, 16, dt);
            item.y = THREE.MathUtils.damp(item.y, py + 0.95, 16, dt);
            item.mesh.position.set(item.x, item.y, item.z);
          }
        }

        const zOverlap = item.z >= prevZ - 1.5 && item.z <= pz + 1.5;
        const xOverlap =
          Math.abs(px - item.x) < 1.65 ||
          (Math.abs(this.targetLaneX - item.x) < 1.2 && Math.abs(px - item.x) < 2.3);
        const yOverlap = item.y >= py - 0.5 && item.y <= py + 2.45;

        if (zOverlap && xOverlap && yOverlap) {
          this.collectItem(item);
        }
      }
    }
  }

  private collectItem(item: CollectibleObject) {
    item.collected = true;
    this.scene.remove(item.mesh);

    if (item.type === 'COIN') {
      this.stats.coins++;
      this.stats.totalCoins++;
      this.stats.score += 25 * this.stats.multiplier;
      // Collecting coins recharges Modi's powers slightly faster!
      if (this.chaiPowerCooldown > 0) {
        this.chaiPowerCooldown = Math.max(0, this.chaiPowerCooldown - 0.35);
      }
      if (this.magnetPowerCooldown > 0) {
        this.magnetPowerCooldown = Math.max(0, this.magnetPowerCooldown - 0.35);
      }
      localStorage.setItem('subway_safar_total_coins', String(this.stats.totalCoins));
      soundManager.playCoin();
      this.spawnSparkBurst(item.x, item.y, item.z, 0xffd700, 6);
    } else if (item.type === 'CHAI') {
      this.stats.score += 250;
      this.chaiPowerCooldown = Math.max(0, this.chaiPowerCooldown - 4);
      soundManager.playCoin();
      this.spawnSparkBurst(item.x, item.y, item.z, 0xff9900, 10);
      this.triggerDialogue(
        'MODI',
        'Wah! Garma-garam Kulhad Chai!',
        'वाह! गरमा-गरम कुल्हड़ चाय!'
      );
    } else {
      this.activatePowerup(item.type);
      soundManager.playPowerup();
      this.spawnSparkBurst(item.x, item.y, item.z, 0x00ff88, 14);
      if (item.type === 'JETPACK') {
        this.triggerDialogue(
          'MODI',
          'Sabka Saath, Sabka Vikas — ab seedha aasmaan mein!',
          'सबका साथ, सबका विकास — अब सीधा आसमान में!'
        );
      }
    }
  }

  private activatePowerup(type: PowerupType) {
    const duration =
      type === 'CHAI_BOOST' ? 5 : type === 'JETPACK' ? 8 : type === 'MAGNET' ? 10 : 10;
    this.activePowerups.set(type, {
      type,
      duration,
      timeRemaining: duration,
    });

    if (type === 'JETPACK') {
      this.modi.jetpack.visible = true;
      soundManager.startJetpackLoop();
    } else if (type === 'SNEAKERS') {
      this.modi.sneakersL.visible = true;
      this.modi.sneakersR.visible = true;
    } else if (type === 'MULTIPLIER') {
      this.stats.multiplier = Math.max(this.stats.multiplier, 2);
    } else if (type === 'CHAI_BOOST') {
      this.stats.multiplier = 3;
    }
  }

  private updatePowerupTimers(dt: number) {
    for (const [type, state] of this.activePowerups.entries()) {
      state.timeRemaining -= dt;
      if (state.timeRemaining <= 0) {
        this.activePowerups.delete(type);

        if (type === 'JETPACK') {
          this.modi.jetpack.visible = false;
          soundManager.stopJetpackLoop();
        } else if (type === 'SNEAKERS') {
          this.modi.sneakersL.visible = false;
          this.modi.sneakersR.visible = false;
        } else if (type === 'MULTIPLIER' || type === 'CHAI_BOOST') {
          this.stats.multiplier = this.activePowerups.has('CHAI_BOOST')
            ? 3
            : this.activePowerups.has('MULTIPLIER')
            ? 2
            : 1;
        }
      }
    }
  }

  private handleImpact(obs: ObstacleObject, isSideClip: boolean, isFatalTrainHit: boolean = false) {
    // 1. Hoverboard absorbs ANY crash!
    if (this.stats.activeHoverboard) {
      this.stats.activeHoverboard = false;
      this.modi.hoverboard.visible = false;
      this.invincibleTimer = 0.9;
      this.cameraShakeIntensity = 0.55;
      soundManager.playStumble();

      this.spawnSparkBurst(this.playerPos.x, this.playerPos.y + 1, this.playerPos.z, 0x00e5ff, 22);
      this.scene.remove(obs.group);
      obs.hit = true;
      return;
    }

    // 2. Side clip on a train or first hit on a barrier/gantry -> Stumble! (Rahul rushes close)
    if (!isFatalTrainHit && this.chaserStumbleTimer <= 0) {
      this.chaserStumbleTimer = STUMBLE_DURATION;
      this.invincibleTimer = 0.5;
      this.cameraShakeIntensity = 0.45;
      soundManager.playStumble();
      this.spawnSparkBurst(this.playerPos.x, this.playerPos.y + 0.8, this.playerPos.z, 0xffaa00, 14);
      const stumbleLine = RAHUL_STUMBLE_LINES[Math.floor(Math.random() * RAHUL_STUMBLE_LINES.length)];
      this.triggerDialogue('RAHUL', stumbleLine.display, stumbleLine.spoken, true);

      if (isSideClip) {
        this.currentLane = this.previousLane;
        this.targetLaneX = this.laneToX(this.currentLane);
      } else {
        this.scene.remove(obs.group);
        obs.hit = true;
      }
      return;
    }

    // 3. Fatal hit (head-on train or stumbling again while Rahul is right behind) -> Game Over!
    this.triggerGameOver();
  }

  private triggerGameOver() {
    this.gameStatus = 'GAMEOVER';
    soundManager.stopMusic();
    soundManager.playCrash();

    this.cameraShakeIntensity = 0.9;
    this.spawnSparkBurst(this.playerPos.x, this.playerPos.y + 1, this.playerPos.z, 0xff0000, 28);

    if (this.stats.score > this.stats.highScore) {
      this.stats.highScore = this.stats.score;
      localStorage.setItem('subway_safar_high_score', String(this.stats.highScore));
    }

    this.rahul.group.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z - 0.65);
    this.rahul.rightArm.rotation.x = -1.4;

    this.triggerDialogue(
      'RAHUL',
      'Khatam! Tata! Bye-bye! Pakad liya!',
      'ख़त्म! टाटा! बाय-बाय! पकड़ लिया!',
      true
    );
    this.onGameOver({ ...this.stats });
  }

  private manageTrackChunks() {
    const cullZ = this.playerPos.z - 35;

    while (this.chunks.length > 0 && this.chunks[0].zStart + this.chunks[0].length < cullZ) {
      const oldChunk = this.chunks.shift()!;
      this.scene.remove(oldChunk.group);

      oldChunk.obstacles.forEach((obs) => this.scene.remove(obs.group));
      oldChunk.collectibles.forEach((item) => this.scene.remove(item.mesh));
    }

    while (this.chunks.length < ACTIVE_CHUNKS_COUNT) {
      this.spawnTrackChunk();
    }
  }

  // --- Particle Bursts ---

  private spawnSparkBurst(x: number, y: number, z: number, colorHex: number, count: number) {
    const pMat = getParticleMaterial(colorHex);

    for (let i = 0; i < count; i++) {
      const pMesh = new THREE.Mesh(sharedParticleGeo, pMat);
      pMesh.position.set(x, y, z);
      this.particleGroup.add(pMesh);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 8 + 2,
        (Math.random() - 0.5) * 8
      );

      this.particles.push({
        mesh: pMesh,
        vel,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
      });
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;

      if (p.life >= p.maxLife) {
        this.particleGroup.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }

      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= 14 * dt;
      const scale = 1 - p.life / p.maxLife;
      p.mesh.scale.set(scale, scale, scale);
    }
  }

  // --- External Setters ---

  public setHoverboardType(type: PlayerStats['hoverboardType']) {
    this.stats.hoverboardType = type;
    localStorage.setItem('subway_safar_board_type', type);

    this.modi.group.remove(this.modi.hoverboard);
    this.modi.hoverboard = createHoverboardMesh(type);
    this.modi.hoverboard.position.set(0, 0.1, 0);
    this.modi.hoverboard.visible = this.stats.activeHoverboard;
    this.modi.group.add(this.modi.hoverboard);
  }

  public addPurchasedBoards(count: number, cost: number) {
    if (this.stats.totalCoins >= cost) {
      this.stats.totalCoins -= cost;
      this.stats.hoverboardsOwned += count;
      localStorage.setItem('subway_safar_total_coins', String(this.stats.totalCoins));
      localStorage.setItem('subway_safar_boards', String(this.stats.hoverboardsOwned));
      return true;
    }
    return false;
  }

  public getStats(): PlayerStats {
    return { ...this.stats };
  }

  public dispose() {
    this.clearDialogues();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onWindowResize);
    window.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    soundManager.stopMusic();

    this.renderer.dispose();
    if (this.mountElement && this.renderer.domElement && this.mountElement.contains(this.renderer.domElement)) {
      this.mountElement.removeChild(this.renderer.domElement);
    }
  }
}
