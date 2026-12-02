import * as THREE from 'three';

/**
 * Procedural 3D Character Models for Subway Safar
 * - Modi ji: White hair/beard, eyebrows, ears, gold-rimmed glasses, Kurta + Saffron Nehru Jacket + buttons + wristwatch
 * - Rahul ji: Wavy black hair, stubble, rolled-up white khadi kurta, sports sneakers, detailed megaphone
 */

export interface CharacterRig {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  head: THREE.Group;
  torso: THREE.Group;
  hoverboard: THREE.Group;
  jetpack: THREE.Group;
  sneakersL: THREE.Mesh;
  sneakersR: THREE.Mesh;
  contactShadow: THREE.Mesh;
}

let sharedShadowTex: THREE.CanvasTexture | null = null;
function getContactShadowTexture(): THREE.CanvasTexture {
  if (sharedShadowTex) return sharedShadowTex;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  sharedShadowTex = new THREE.CanvasTexture(canvas);
  return sharedShadowTex;
}

function createContactShadow(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(1.3, 1.3);
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(geo, mat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  return shadow;
}

function addFaceDetails(
  headGroup: THREE.Group,
  eyeY: number,
  eyeZ: number,
  browColor: number,
  skinMat: THREE.Material
) {
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xfefefe, roughness: 0.3 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.1 });
  const browMat = new THREE.MeshStandardMaterial({ color: browColor, roughness: 0.8 });

  const eyeGeo = new THREE.SphereGeometry(0.042, 8, 8);
  const pupilGeo = new THREE.SphereGeometry(0.023, 8, 8);
  const browGeo = new THREE.BoxGeometry(0.11, 0.028, 0.035);
  const earGeo = new THREE.SphereGeometry(0.065, 8, 8);
  earGeo.scale(0.45, 0.9, 0.65);

  [-0.115, 0.115].forEach((ex, idx) => {
    const eye = new THREE.Mesh(eyeGeo, scleraMat);
    eye.position.set(ex, eyeY, eyeZ);
    headGroup.add(eye);

    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(ex, eyeY, eyeZ + 0.028);
    headGroup.add(pupil);

    const brow = new THREE.Mesh(browGeo, browMat);
    brow.position.set(ex, eyeY + 0.065, eyeZ + 0.01);
    brow.rotation.z = idx === 0 ? 0.08 : -0.08;
    headGroup.add(brow);
  });

  // Ears
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(-0.29, 0.01, 0);
  headGroup.add(earL);

  const earR = new THREE.Mesh(earGeo, skinMat);
  earR.position.set(0.29, 0.01, 0);
  headGroup.add(earR);
}

export function createModiModel(): CharacterRig {
  const root = new THREE.Group();
  root.name = 'modi_character';

  const contactShadow = createContactShadow();
  root.add(contactShadow);

  // Materials
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xeec1a0,
    roughness: 0.62,
    metalness: 0.03,
  });

  const beardHairMat = new THREE.MeshStandardMaterial({
    color: 0xf1f1f1,
    roughness: 0.85,
    metalness: 0.02,
  });

  const kurtaMat = new THREE.MeshStandardMaterial({
    color: 0xfcf6ec,
    roughness: 0.78,
  });

  const saffronJacketMat = new THREE.MeshStandardMaterial({
    color: 0xff7722,
    roughness: 0.55,
    metalness: 0.05,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0xfafafa,
    roughness: 0.82,
  });

  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x3b2214,
    roughness: 0.35,
    metalness: 0.15,
  });

  const soleMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.85,
  });

  const glassesMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.2,
    metalness: 0.85,
  });

  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xbfdbfe,
    roughness: 0.05,
    metalness: 0.2,
    transparent: true,
    opacity: 0.28,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf5b041,
    roughness: 0.28,
    metalness: 0.75,
  });

  const watchMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.25,
    metalness: 0.85,
  });

  // Base Torso Pivot
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.35;
  root.add(torsoGroup);

  // 1. Kurta Body & Flowing Lower Hem
  const kurtaGeo = new THREE.CylinderGeometry(0.35, 0.41, 0.94, 14);
  const kurtaMesh = new THREE.Mesh(kurtaGeo, kurtaMat);
  kurtaMesh.castShadow = true;
  torsoGroup.add(kurtaMesh);

  const kurtaHemGeo = new THREE.CylinderGeometry(0.41, 0.46, 0.28, 14);
  const kurtaHem = new THREE.Mesh(kurtaHemGeo, kurtaMat);
  kurtaHem.position.y = -0.48;
  kurtaHem.castShadow = true;
  torsoGroup.add(kurtaHem);

  // 2. Saffron Nehru Jacket (Vest)
  const jacketGeo = new THREE.CylinderGeometry(0.385, 0.43, 0.78, 14);
  const jacketMesh = new THREE.Mesh(jacketGeo, saffronJacketMat);
  jacketMesh.position.y = 0.06;
  jacketMesh.castShadow = true;
  torsoGroup.add(jacketMesh);

  // Mandarin Collar
  const collarGeo = new THREE.CylinderGeometry(0.22, 0.25, 0.13, 12);
  const collarMesh = new THREE.Mesh(collarGeo, saffronJacketMat);
  collarMesh.position.y = 0.49;
  torsoGroup.add(collarMesh);

  // Inner White Kurta Collar Edge
  const innerCollarGeo = new THREE.CylinderGeometry(0.19, 0.21, 0.15, 12);
  const innerCollar = new THREE.Mesh(innerCollarGeo, kurtaMat);
  innerCollar.position.y = 0.51;
  torsoGroup.add(innerCollar);

  // Front Jacket Buttons (4 gold buttons)
  const btnGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.025, 8);
  for (let b = 0; b < 4; b++) {
    const btn = new THREE.Mesh(btnGeo, goldAccentMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, 0.34 - b * 0.16, 0.41);
    torsoGroup.add(btn);
  }

  // Pocket square
  const pocketGeo = new THREE.BoxGeometry(0.13, 0.09, 0.04);
  const pocketMesh = new THREE.Mesh(pocketGeo, goldAccentMat);
  pocketMesh.position.set(0.19, 0.2, 0.37);
  torsoGroup.add(pocketMesh);

  // 3. Head & Distinctive Modi Features
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.74, 0);
  torsoGroup.add(headGroup);

  // Neck
  const neckGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.18, 10);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = -0.18;
  headGroup.add(neck);

  // Head sphere
  const headGeo = new THREE.SphereGeometry(0.31, 18, 18);
  headGeo.scale(0.9, 1.02, 0.95);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Eyes, Eyebrows & Ears
  addFaceDetails(headGroup, 0.075, 0.255, 0xeaeaea, skinMat);

  // Styled White Hair on top & back
  const hairGeo = new THREE.SphereGeometry(0.33, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.54);
  hairGeo.scale(0.95, 0.9, 1.0);
  const hairMesh = new THREE.Mesh(hairGeo, beardHairMat);
  hairMesh.position.set(0, 0.06, -0.04);
  headGroup.add(hairMesh);

  // Side hair volume
  const sideHairL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.2, 0.26), beardHairMat);
  sideHairL.position.set(-0.27, 0.06, -0.06);
  headGroup.add(sideHairL);
  const sideHairR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.2, 0.26), beardHairMat);
  sideHairR.position.set(0.27, 0.06, -0.06);
  headGroup.add(sideHairR);

  // Layered Trimmed White Beard & Chin Taper
  const beardGeo = new THREE.CylinderGeometry(0.255, 0.17, 0.26, 14, 1, false, 0, Math.PI);
  const beardMesh = new THREE.Mesh(beardGeo, beardHairMat);
  beardMesh.rotation.y = -Math.PI / 2;
  beardMesh.position.set(0, -0.14, 0.13);
  headGroup.add(beardMesh);

  const chinBeardGeo = new THREE.SphereGeometry(0.15, 10, 10);
  chinBeardGeo.scale(0.9, 0.85, 0.75);
  const chinBeard = new THREE.Mesh(chinBeardGeo, beardHairMat);
  chinBeard.position.set(0, -0.23, 0.19);
  headGroup.add(chinBeard);

  // Sculpted Moustache
  const moustacheGeo = new THREE.BoxGeometry(0.26, 0.06, 0.075);
  const moustacheMesh = new THREE.Mesh(moustacheGeo, beardHairMat);
  moustacheMesh.position.set(0, -0.055, 0.29);
  headGroup.add(moustacheMesh);

  // Nose
  const noseGeo = new THREE.ConeGeometry(0.052, 0.12, 8);
  const noseMesh = new THREE.Mesh(noseGeo, skinMat);
  noseMesh.rotation.x = Math.PI * 0.35;
  noseMesh.position.set(0, 0.015, 0.31);
  headGroup.add(noseMesh);

  // Gold-rimmed Glasses with translucent lenses
  const glassesGroup = new THREE.Group();
  const rimGeo = new THREE.TorusGeometry(0.075, 0.012, 8, 16);
  const lensGeo = new THREE.CircleGeometry(0.07, 14);

  [-0.12, 0.12].forEach((gx) => {
    const rim = new THREE.Mesh(rimGeo, glassesMat);
    rim.position.set(gx, 0.075, 0.295);
    glassesGroup.add(rim);

    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(gx, 0.075, 0.297);
    glassesGroup.add(lens);
  });

  const bridgeGeo = new THREE.BoxGeometry(0.09, 0.014, 0.014);
  const bridge = new THREE.Mesh(bridgeGeo, glassesMat);
  bridge.position.set(0, 0.08, 0.305);
  glassesGroup.add(bridge);

  headGroup.add(glassesGroup);

  // 4. Arms with articulated pivots
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.47, 0.38, 0);
  torsoGroup.add(leftArm);

  const lSleeveGeo = new THREE.CylinderGeometry(0.12, 0.105, 0.46, 10);
  const lSleeve = new THREE.Mesh(lSleeveGeo, kurtaMat);
  lSleeve.position.y = -0.21;
  lSleeve.castShadow = true;
  leftArm.add(lSleeve);

  // Wristwatch on left wrist
  const watchGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.045, 10);
  const watch = new THREE.Mesh(watchGeo, watchMat);
  watch.position.y = -0.41;
  leftArm.add(watch);

  const lHandGeo = new THREE.SphereGeometry(0.078, 10, 10);
  const lHand = new THREE.Mesh(lHandGeo, skinMat);
  lHand.position.y = -0.48;
  leftArm.add(lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.47, 0.38, 0);
  torsoGroup.add(rightArm);

  const rSleeve = new THREE.Mesh(lSleeveGeo, kurtaMat);
  rSleeve.position.y = -0.21;
  rSleeve.castShadow = true;
  rightArm.add(rSleeve);

  const rHand = new THREE.Mesh(lHandGeo, skinMat);
  rHand.position.y = -0.48;
  rightArm.add(rHand);

  // 5. Legs with Hip Pivots & Detailed Leather Shoes
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.19, 0.85, 0);
  root.add(leftLeg);

  const pantsGeo = new THREE.CylinderGeometry(0.13, 0.095, 0.72, 10);
  const lPants = new THREE.Mesh(pantsGeo, pantsMat);
  lPants.position.y = -0.36;
  lPants.castShadow = true;
  leftLeg.add(lPants);

  const shoeUpperGeo = new THREE.BoxGeometry(0.17, 0.1, 0.33);
  const shoeSoleGeo = new THREE.BoxGeometry(0.18, 0.04, 0.35);

  const lShoe = new THREE.Mesh(shoeUpperGeo, shoeMat);
  lShoe.position.set(0, -0.73, 0.06);
  lShoe.castShadow = true;
  leftLeg.add(lShoe);
  const lSole = new THREE.Mesh(shoeSoleGeo, soleMat);
  lSole.position.set(0, -0.79, 0.06);
  leftLeg.add(lSole);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.19, 0.85, 0);
  root.add(rightLeg);

  const rPants = new THREE.Mesh(pantsGeo, pantsMat);
  rPants.position.y = -0.36;
  rPants.castShadow = true;
  rightLeg.add(rPants);

  const rShoe = new THREE.Mesh(shoeUpperGeo, shoeMat);
  rShoe.position.set(0, -0.73, 0.06);
  rShoe.castShadow = true;
  rightLeg.add(rShoe);
  const rSole = new THREE.Mesh(shoeSoleGeo, soleMat);
  rSole.position.set(0, -0.79, 0.06);
  rightLeg.add(rSole);

  // 6. Super Sneakers Attachments
  const sneakerSpringMat = new THREE.MeshStandardMaterial({
    color: 0x00ff88,
    emissive: 0x004422,
    metalness: 0.9,
    roughness: 0.2,
  });
  const sneakerGeo = new THREE.CylinderGeometry(0.15, 0.18, 0.2, 10);
  const sneakersL = new THREE.Mesh(sneakerGeo, sneakerSpringMat);
  sneakersL.position.set(0, -0.78, 0);
  sneakersL.visible = false;
  leftLeg.add(sneakersL);

  const sneakersR = new THREE.Mesh(sneakerGeo, sneakerSpringMat);
  sneakersR.position.set(0, -0.78, 0);
  sneakersR.visible = false;
  rightLeg.add(sneakersR);

  // 7. Hoverboard
  const hoverboard = createHoverboardMesh('standard');
  hoverboard.position.set(0, 0.1, 0);
  hoverboard.visible = false;
  root.add(hoverboard);

  // 8. Jetpack
  const jetpack = createJetpackMesh();
  jetpack.position.set(0, 0.1, -0.36);
  jetpack.visible = false;
  torsoGroup.add(jetpack);

  return {
    group: root,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    head: headGroup,
    torso: torsoGroup,
    hoverboard,
    jetpack,
    sneakersL,
    sneakersR,
    contactShadow,
  };
}

export function createRahulModel(): CharacterRig {
  const root = new THREE.Group();
  root.name = 'rahul_chaser';

  const contactShadow = createContactShadow();
  root.add(contactShadow);

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xefc3a3,
    roughness: 0.6,
  });

  const stubbleMat = new THREE.MeshStandardMaterial({
    color: 0x524844,
    roughness: 0.9,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.78,
  });

  const kurtaMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.72,
  });

  const pyjamaMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f6,
    roughness: 0.8,
  });

  const runnerShoeMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.35,
  });

  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.5,
  });

  const megaphoneMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    metalness: 0.45,
    roughness: 0.25,
  });

  const megaphoneTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.3,
  });

  // Torso
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.35;
  root.add(torsoGroup);

  const kurtaGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.95, 14);
  const kurtaMesh = new THREE.Mesh(kurtaGeo, kurtaMat);
  kurtaMesh.castShadow = true;
  torsoGroup.add(kurtaMesh);

  // Flowing Kurta Hem
  const kurtaHemGeo = new THREE.CylinderGeometry(0.4, 0.44, 0.26, 14);
  const kurtaHem = new THREE.Mesh(kurtaHemGeo, kurtaMat);
  kurtaHem.position.y = -0.47;
  kurtaHem.castShadow = true;
  torsoGroup.add(kurtaHem);

  // Placket & Buttons on White Khadi Kurta
  const placketGeo = new THREE.BoxGeometry(0.08, 0.38, 0.03);
  const placket = new THREE.Mesh(placketGeo, pyjamaMat);
  placket.position.set(0, 0.25, 0.36);
  torsoGroup.add(placket);

  const collarGeo = new THREE.CylinderGeometry(0.22, 0.25, 0.11, 12);
  const collarMesh = new THREE.Mesh(collarGeo, kurtaMat);
  collarMesh.position.y = 0.49;
  torsoGroup.add(collarMesh);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.74, 0);
  torsoGroup.add(headGroup);

  const neckGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.18, 10);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = -0.18;
  headGroup.add(neck);

  const headGeo = new THREE.SphereGeometry(0.305, 18, 18);
  headGeo.scale(0.88, 1.02, 0.93);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Eyes, Eyebrows & Ears
  addFaceDetails(headGroup, 0.07, 0.25, 0x18181b, skinMat);

  // Nose
  const noseGeo = new THREE.ConeGeometry(0.048, 0.11, 8);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.rotation.x = Math.PI * 0.35;
  nose.position.set(0, 0.01, 0.295);
  headGroup.add(nose);

  // Light Stubble / Jawline Beard Shadow
  const stubbleGeo = new THREE.CylinderGeometry(0.24, 0.18, 0.18, 12, 1, false, 0, Math.PI);
  const stubble = new THREE.Mesh(stubbleGeo, stubbleMat);
  stubble.rotation.y = -Math.PI / 2;
  stubble.position.set(0, -0.14, 0.12);
  headGroup.add(stubble);

  // Wavy Black Hair & Sculpted Front Sweep
  const hairGeo = new THREE.SphereGeometry(0.33, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.58);
  hairGeo.scale(0.95, 0.95, 1.05);
  const hairMesh = new THREE.Mesh(hairGeo, hairMat);
  hairMesh.position.set(0, 0.06, -0.02);
  headGroup.add(hairMesh);

  const fringeGeo = new THREE.BoxGeometry(0.32, 0.11, 0.13);
  const fringeMesh = new THREE.Mesh(fringeGeo, hairMat);
  fringeMesh.position.set(0, 0.22, 0.22);
  fringeMesh.rotation.x = 0.25;
  fringeMesh.rotation.z = -0.08;
  headGroup.add(fringeMesh);

  // Arms (rolled-up kurta sleeves)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 0.38, 0);
  torsoGroup.add(leftArm);

  const lSleeveGeo = new THREE.CylinderGeometry(0.11, 0.1, 0.28, 10);
  const lSleeve = new THREE.Mesh(lSleeveGeo, kurtaMat);
  lSleeve.position.y = -0.14;
  lSleeve.castShadow = true;
  leftArm.add(lSleeve);

  const lForearmGeo = new THREE.CylinderGeometry(0.08, 0.072, 0.25, 10);
  const lForearm = new THREE.Mesh(lForearmGeo, skinMat);
  lForearm.position.y = -0.37;
  leftArm.add(lForearm);

  const handGeo = new THREE.SphereGeometry(0.075, 8, 8);
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.5;
  leftArm.add(lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46, 0.38, 0);
  torsoGroup.add(rightArm);

  const rSleeve = new THREE.Mesh(lSleeveGeo, kurtaMat);
  rSleeve.position.y = -0.14;
  rSleeve.castShadow = true;
  rightArm.add(rSleeve);

  const rForearm = new THREE.Mesh(lForearmGeo, skinMat);
  rForearm.position.y = -0.37;
  rightArm.add(rForearm);

  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.5;
  rightArm.add(rHand);

  // Detailed Megaphone in right hand
  const megaphoneGroup = new THREE.Group();
  megaphoneGroup.position.set(0, -0.5, 0.22);

  const megaphoneCone = new THREE.ConeGeometry(0.15, 0.32, 14, 1, true);
  const megaphoneMesh = new THREE.Mesh(megaphoneCone, megaphoneMat);
  megaphoneMesh.rotation.x = Math.PI / 2;
  megaphoneGroup.add(megaphoneMesh);

  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 14), megaphoneTrimMat);
  rimRing.position.z = 0.16;
  megaphoneGroup.add(rimRing);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.05), megaphoneTrimMat);
  handle.position.set(0, -0.09, -0.05);
  megaphoneGroup.add(handle);

  rightArm.add(megaphoneGroup);

  // Legs + Sporty Blue/White Sneakers
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.19, 0.85, 0);
  root.add(leftLeg);

  const pantsGeo = new THREE.CylinderGeometry(0.12, 0.095, 0.72, 10);
  const lPants = new THREE.Mesh(pantsGeo, pyjamaMat);
  lPants.position.y = -0.36;
  lPants.castShadow = true;
  leftLeg.add(lPants);

  const rShoeUpperGeo = new THREE.BoxGeometry(0.17, 0.1, 0.33);
  const rShoeSoleGeo = new THREE.BoxGeometry(0.18, 0.045, 0.35);

  const lShoe = new THREE.Mesh(rShoeUpperGeo, runnerShoeMat);
  lShoe.position.set(0, -0.73, 0.06);
  lShoe.castShadow = true;
  leftLeg.add(lShoe);
  const lSole = new THREE.Mesh(rShoeSoleGeo, shoeSoleMat);
  lSole.position.set(0, -0.79, 0.06);
  leftLeg.add(lSole);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.19, 0.85, 0);
  root.add(rightLeg);

  const rPants = new THREE.Mesh(pantsGeo, pyjamaMat);
  rPants.position.y = -0.36;
  rPants.castShadow = true;
  rightLeg.add(rPants);

  const rShoe = new THREE.Mesh(rShoeUpperGeo, runnerShoeMat);
  rShoe.position.set(0, -0.73, 0.06);
  rShoe.castShadow = true;
  rightLeg.add(rShoe);
  const rSole = new THREE.Mesh(rShoeSoleGeo, shoeSoleMat);
  rSole.position.set(0, -0.79, 0.06);
  rightLeg.add(rSole);

  const dummyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1));
  dummyMesh.visible = false;
  const dummyGroup = new THREE.Group();

  return {
    group: root,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    head: headGroup,
    torso: torsoGroup,
    hoverboard: dummyGroup,
    jetpack: dummyGroup,
    sneakersL: dummyMesh,
    sneakersR: dummyMesh,
    contactShadow,
  };
}

export function createHoverboardMesh(type: 'standard' | 'lotus' | 'tricolor' | 'golden'): THREE.Group {
  const board = new THREE.Group();
  board.name = 'hoverboard';

  let bodyColor = 0xffffff;
  let accentColor = 0x0066cc;
  let neonColor = 0x00e5ff;

  if (type === 'lotus') {
    bodyColor = 0xffe0b2;
    accentColor = 0xff7722;
    neonColor = 0xff9900;
  } else if (type === 'tricolor') {
    bodyColor = 0xffffff;
    accentColor = 0xff7722;
    neonColor = 0x138808;
  } else if (type === 'golden') {
    bodyColor = 0xf5b041;
    accentColor = 0xd4ac0d;
    neonColor = 0xffd700;
  }

  const deckMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.3,
    metalness: 0.5,
  });

  const stripeMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.2,
    metalness: 0.6,
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: neonColor,
    emissive: neonColor,
    emissiveIntensity: 0.8,
    roughness: 0.1,
  });

  const deckGeo = new THREE.BoxGeometry(0.8, 0.08, 1.8);
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.castShadow = true;
  board.add(deck);

  const stripeGeo = new THREE.BoxGeometry(0.24, 0.09, 1.76);
  const stripe = new THREE.Mesh(stripeGeo, stripeMat);
  board.add(stripe);

  const engineGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12);
  const engineFront = new THREE.Mesh(engineGeo, glowMat);
  engineFront.position.set(0, -0.06, 0.55);
  board.add(engineFront);

  const engineBack = new THREE.Mesh(engineGeo, glowMat);
  engineBack.position.set(0, -0.06, -0.55);
  board.add(engineBack);

  return board;
}

export function createJetpackMesh(): THREE.Group {
  const jetpack = new THREE.Group();
  jetpack.name = 'jetpack';

  const rocketMat = new THREE.MeshStandardMaterial({
    color: 0xdddddd,
    metalness: 0.8,
    roughness: 0.2,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xff5500,
    metalness: 0.5,
    roughness: 0.3,
  });

  const nozzleMat = new THREE.MeshStandardMaterial({
    color: 0x333333,
    metalness: 0.9,
    roughness: 0.3,
  });

  const plateGeo = new THREE.BoxGeometry(0.48, 0.4, 0.08);
  const plate = new THREE.Mesh(plateGeo, rocketMat);
  jetpack.add(plate);

  const rocketGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.6, 12);
  const rocketL = new THREE.Mesh(rocketGeo, rocketMat);
  rocketL.position.set(-0.2, 0, 0.06);
  jetpack.add(rocketL);

  const coneGeo = new THREE.ConeGeometry(0.11, 0.18, 12);
  const coneL = new THREE.Mesh(coneGeo, accentMat);
  coneL.position.set(-0.2, 0.38, 0.06);
  jetpack.add(coneL);

  const nozzleGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.1, 12);
  const nozzleL = new THREE.Mesh(nozzleGeo, nozzleMat);
  nozzleL.position.set(-0.2, -0.34, 0.06);
  jetpack.add(nozzleL);

  const rocketR = new THREE.Mesh(rocketGeo, rocketMat);
  rocketR.position.set(0.2, 0, 0.06);
  jetpack.add(rocketR);

  const coneR = new THREE.Mesh(coneGeo, accentMat);
  coneR.position.set(0.2, 0.38, 0.06);
  jetpack.add(coneR);

  const nozzleR = new THREE.Mesh(nozzleGeo, nozzleMat);
  nozzleR.position.set(0.2, -0.34, 0.06);
  jetpack.add(nozzleR);

  return jetpack;
}
