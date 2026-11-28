import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { TeddyMood } from '../types';

interface TeddyCharacterProps {
  mood: TeddyMood;
  interactive?: boolean;
  onPet?: (clientX: number, clientY: number) => void;
  size?: 'normal' | 'compact';
}

function createPlushTextures(
  baseHex: string,
  lightHex: string,
  darkHex: string
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 4 + Math.random() * 8;
    const angle = (Math.random() - 0.5) * 0.9 + Math.PI / 2;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;

    const r = Math.random();
    cCtx.strokeStyle = r < 0.35 ? lightHex : r < 0.7 ? darkHex : baseHex;
    cCtx.globalAlpha = 0.28 + Math.random() * 0.35;
    cCtx.lineWidth = 1.1 + Math.random() * 1.4;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + dx, y + dy);
    cCtx.stroke();

    const shade = Math.floor(90 + Math.random() * 155);
    bCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.globalAlpha = 0.38;
    bCtx.lineWidth = 1.2 + Math.random() * 1.3;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + dx, y + dy);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

export const TeddyCharacter: React.FC<TeddyCharacterProps> = ({
  mood,
  interactive = false,
  onPet,
  size = 'normal',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const moodRef = useRef<TeddyMood>(mood);
  const isPointerDownRef = useRef(false);
  const lastPetTimeRef = useRef(0);
  const petImpulseRef = useRef(0);
  const pointerLookRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    moodRef.current = mood;
    if (mood === 'petted') {
      petImpulseRef.current = 1.0;
    }
  }, [mood]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.28, 6.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm cinematic studio lighting
    const hemiLight = new THREE.HemisphereLight(0xfff7fb, 0xcba6e8, 1.28);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2e4, 1.55);
    keyLight.position.set(3.2, 4.8, 4.5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff8cc8, 1.05);
    rimLight.position.set(-3.4, 2.2, -2.8);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xffd8ec, 0.8, 12);
    fillLight.position.set(-1.5, -0.4, 3.6);
    scene.add(fillLight);

    // Heart glow light (active when holding glowing heart)
    const heartGlowLight = new THREE.PointLight(0xff4f93, 0, 5);
    heartGlowLight.position.set(0, -0.05, 1.25);
    scene.add(heartGlowLight);

    // Procedural Plush Textures
    const brownPlush = createPlushTextures('#bd7e4f', '#dca173', '#945931');
    const creamPlush = createPlushTextures('#f5e0cb', '#fff4e8', '#dec1a6');

    const furMat = new THREE.MeshPhysicalMaterial({
      map: brownPlush.map,
      bumpMap: brownPlush.bumpMap,
      bumpScale: 0.05,
      roughness: 0.92,
      metalness: 0.0,
      sheen: 1.0,
      sheenRoughness: 0.76,
      sheenColor: new THREE.Color(0xffe9d8),
    });

    const creamMat = new THREE.MeshPhysicalMaterial({
      map: creamPlush.map,
      bumpMap: creamPlush.bumpMap,
      bumpScale: 0.032,
      roughness: 0.9,
      sheen: 0.9,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color(0xffffff),
    });

    const pinkPadMat = new THREE.MeshPhysicalMaterial({
      color: 0xf49ec0,
      roughness: 0.72,
      sheen: 0.65,
      sheenColor: new THREE.Color(0xffd9e8),
    });

    const irisMat = new THREE.MeshPhysicalMaterial({
      color: 0x3a1c12,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const pupilMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0608,
      roughness: 0.05,
      clearcoat: 1.0,
    });

    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const noseMat = new THREE.MeshPhysicalMaterial({
      color: 0x381a21,
      roughness: 0.35,
      clearcoat: 0.45,
    });

    const blushMat = new THREE.MeshBasicMaterial({
      color: 0xff6e9e,
      transparent: true,
      opacity: 0.5,
    });

    const bowMat = new THREE.MeshPhysicalMaterial({
      color: 0xf45d9b,
      roughness: 0.36,
      sheen: 0.95,
      sheenColor: new THREE.Color(0xffc2df),
    });

    const teddy = new THREE.Group();
    scene.add(teddy);

    // Body
    const bodyGroup = new THREE.Group();
    teddy.add(bodyGroup);

    // Soft velvety plush torso (no spiky cones)
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.88, 48, 48), furMat);
    torso.scale.set(1.02, 1.06, 0.94);
    torso.position.set(0, -0.36, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.6, 36, 36), creamMat);
    belly.scale.set(0.96, 1.04, 0.52);
    belly.position.set(0, -0.38, 0.56);
    bodyGroup.add(belly);

    // Satin Bow Tie
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.36, 0.68);
    const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 24), bowMat);
    const bowLeft = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 24), bowMat);
    bowLeft.rotation.z = -Math.PI / 2;
    bowLeft.scale.set(0.65, 1, 1);
    bowLeft.position.x = -0.18;
    const bowRight = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 24), bowMat);
    bowRight.rotation.z = Math.PI / 2;
    bowRight.scale.set(0.65, 1, 1);
    bowRight.position.x = 0.18;
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.03), bowMat);
    tailL.position.set(-0.08, -0.15, -0.01);
    tailL.rotation.z = 0.28;
    const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.03), bowMat);
    tailR.position.set(0.08, -0.15, -0.01);
    tailR.rotation.z = -0.28;
    bowGroup.add(bowCenter, bowLeft, bowRight, tailL, tailR);
    bodyGroup.add(bowGroup);

    // Sitting Legs with toe beans
    const createLeg = (side: number) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.56, -0.95, 0.38);
      const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.37, 32, 32), furMat);
      thigh.scale.set(0.96, 0.86, 1.24);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 28), creamMat);
      paw.scale.set(0.95, 0.95, 0.42);
      paw.position.set(0, -0.02, 0.37);
      const mainPad = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 20), pinkPadMat);
      mainPad.scale.set(1.05, 0.92, 0.36);
      mainPad.position.set(0, -0.06, 0.44);

      leg.add(thigh, paw, mainPad);

      [-0.085, 0, 0.085].forEach((tx, idx) => {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 16), pinkPadMat);
        toe.scale.set(1, 1, 0.45);
        toe.position.set(tx, idx === 1 ? 0.095 : 0.07, 0.44);
        leg.add(toe);
      });

      leg.rotation.y = side * 0.26;
      leg.rotation.x = -0.14;
      return leg;
    };
    const leftLeg = createLeg(-1);
    const rightLeg = createLeg(1);
    bodyGroup.add(leftLeg, rightLeg);

    // Plush Arms (snugly tucked into shoulders)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.66, 0.08, 0.14);
    const leftArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.245, 0.46, 20, 28), furMat);
    leftArmMesh.position.set(-0.08, -0.24, 0.1);
    const leftPawPad = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 20), pinkPadMat);
    leftPawPad.position.set(-0.08, -0.49, 0.23);
    leftArm.add(leftArmMesh, leftPawPad);
    bodyGroup.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.66, 0.08, 0.14);
    const rightArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.245, 0.46, 20, 28), furMat);
    rightArmMesh.position.set(0.08, -0.24, 0.1);
    const rightPawPad = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 20), pinkPadMat);
    rightPawPad.position.set(0.08, -0.49, 0.23);
    rightArm.add(rightArmMesh, rightPawPad);
    bodyGroup.add(rightArm);

    // Head Group
    const head = new THREE.Group();
    head.position.set(0, 0.86, 0.06);
    teddy.add(head);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.8, 48, 48), furMat);
    cranium.scale.set(1.07, 0.96, 0.96);
    cranium.castShadow = true;
    head.add(cranium);

    // Soft Rounded Ears
    const createEar = (side: number) => {
      const ear = new THREE.Group();
      ear.position.set(side * 0.62, 0.59, -0.04);
      const outer = new THREE.Mesh(new THREE.SphereGeometry(0.3, 36, 36), furMat);
      outer.scale.set(1, 1, 0.58);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.175, 28, 28), pinkPadMat);
      inner.scale.set(1, 1, 0.42);
      inner.position.set(0, 0, 0.11);
      ear.add(outer, inner);
      return ear;
    };
    const leftEar = createEar(-1);
    const rightEar = createEar(1);
    head.add(leftEar, rightEar);

    // Muzzle
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.33, 36, 36), creamMat);
    muzzle.scale.set(1.18, 0.88, 0.86);
    muzzle.position.set(0, -0.15, 0.66);
    head.add(muzzle);

    // Nose & Stitch
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.105, 28, 28), noseMat);
    nose.scale.set(1.28, 0.86, 0.78);
    nose.position.set(0, -0.03, 0.94);
    head.add(nose);

    const stitchLine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10),
      noseMat
    );
    stitchLine.position.set(0, -0.13, 0.935);
    head.add(stitchLine);

    const smileCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.145, -0.19, 0.89),
      new THREE.Vector3(0, -0.285, 0.945),
      new THREE.Vector3(0.145, -0.19, 0.89)
    );
    const smile = new THREE.Mesh(
      new THREE.TubeGeometry(smileCurve, 24, 0.02, 10, false),
      noseMat
    );
    head.add(smile);

    // Expressive Layered Eyes (Amber Iris + Pupil + Dual Catchlights)
    const createEye = (side: number) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.28, 0.12, 0.67);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.108, 28, 28), irisMat);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.072, 24, 24), pupilMat);
      pupil.position.set(0, 0, 0.048);

      const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), catchlightMat);
      catchlight.position.set(0.035, 0.04, 0.095);
      const catchlight2 = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), catchlightMat);
      catchlight2.position.set(-0.024, -0.024, 0.1);

      const happyCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.095, -0.01, 0.05),
        new THREE.Vector3(0, 0.085, 0.095),
        new THREE.Vector3(0.095, -0.01, 0.05)
      );
      const happyArc = new THREE.Mesh(
        new THREE.TubeGeometry(happyCurve, 16, 0.022, 8, false),
        noseMat
      );
      happyArc.visible = false;

      eyeGroup.add(iris, pupil, catchlight, catchlight2, happyArc);
      return { eyeGroup, iris, pupil, catchlight, catchlight2, happyArc };
    };
    const leftEye = createEye(-1);
    const rightEye = createEye(1);
    head.add(leftEye.eyeGroup, rightEye.eyeGroup);

    // Rosy Cheeks
    const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 20), blushMat);
    leftCheek.scale.set(1.22, 0.72, 0.38);
    leftCheek.position.set(-0.47, -0.09, 0.59);
    const rightCheek = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 20), blushMat);
    rightCheek.scale.set(1.22, 0.72, 0.38);
    rightCheek.position.set(0.47, -0.09, 0.59);
    head.add(leftCheek, rightCheek);

    // 3D Glowing Heart
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.28);
    heartShape.bezierCurveTo(0.02, -0.28, 0.36, -0.04, 0.36, 0.16);
    heartShape.bezierCurveTo(0.36, 0.32, 0.16, 0.4, 0, 0.24);
    heartShape.bezierCurveTo(-0.16, 0.4, -0.36, 0.32, -0.36, 0.16);
    heartShape.bezierCurveTo(-0.36, -0.04, -0.02, -0.28, 0, -0.28);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 6,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    });
    heartGeo.center();

    const heartMat = new THREE.MeshPhysicalMaterial({
      color: 0xff3b7f,
      emissive: 0xff2a6d,
      emissiveIntensity: 0.6,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 1.0,
    });
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    heartMesh.position.set(0, -0.08, 0.94);
    heartMesh.visible = false;
    teddy.add(heartMesh);

    // Ground Shadow
    const shadowGeo = new THREE.CircleGeometry(1.2, 36);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x7c3e62,
      transparent: true,
      opacity: 0.22,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(0, -1.32, 0);
    scene.add(shadowDisc);

    let animId = 0;
    let clock = 0;
    let blinkTimer = 0;
    let isBlinking = false;
    let entranceY = moodRef.current === 'entering' ? 4.2 : 0;
    let entranceVel = 0;

    const setHappyEyes = (happy: boolean) => {
      leftEye.iris.visible = !happy;
      leftEye.pupil.visible = !happy;
      leftEye.catchlight.visible = !happy;
      leftEye.catchlight2.visible = !happy;
      leftEye.happyArc.visible = happy;

      rightEye.iris.visible = !happy;
      rightEye.pupil.visible = !happy;
      rightEye.catchlight.visible = !happy;
      rightEye.catchlight2.visible = !happy;
      rightEye.happyArc.visible = happy;
    };

    const handleGlobalMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerLookRef.current = {
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      };
    };
    window.addEventListener('mousemove', handleGlobalMouseMove);

    const animate = () => {
      clock += 0.016;
      const currentMood = moodRef.current;

      blinkTimer += 0.016;
      if (blinkTimer > 3.2) {
        isBlinking = true;
        if (blinkTimer > 3.36) {
          isBlinking = false;
          blinkTimer = 0;
        }
      }

      if (currentMood === 'entering') {
        entranceVel -= 0.025;
        entranceY += entranceVel;
        if (entranceY < 0) {
          entranceY = 0;
          entranceVel = Math.abs(entranceVel) * 0.45;
          if (entranceVel < 0.05) entranceVel = 0;
        }
      } else {
        entranceY += (0 - entranceY) * 0.12;
      }

      petImpulseRef.current = Math.max(0, petImpulseRef.current - 0.022);
      const petBoost = petImpulseRef.current;

      const breath = Math.sin(clock * 2.2) * 0.024;
      const squash = petBoost * 0.045;
      bodyGroup.scale.set(1 + breath + squash, 1 - breath * 0.6 - squash * 0.8, 1 + breath + squash);

      // Bow tie gentle bob
      bowGroup.rotation.z = Math.sin(clock * 2.2) * 0.04;

      const showHappy =
        currentMood === 'petted' ||
        currentMood === 'celebrating' ||
        petBoost > 0.25 ||
        isBlinking;
      setHappyEyes(showHappy);

      blushMat.opacity = currentMood === 'petted' || currentMood === 'celebrating' ? 0.84 : 0.48;

      const lookX = pointerLookRef.current.x * 0.16;
      const lookY = pointerLookRef.current.y * 0.08;

      let targetHeadY = Math.sin(clock * 0.9) * 0.06 + lookX;
      let targetHeadZ = Math.sin(clock * 1.1) * 0.04;
      let targetHeadX = Math.sin(clock * 1.4) * 0.025 + lookY;

      if (currentMood === 'petted' || petBoost > 0.1) {
        targetHeadZ = Math.sin(clock * 12) * 0.15;
        targetHeadX = -0.09;
      } else if (currentMood === 'looking_at_poem') {
        targetHeadY = -0.35;
        targetHeadZ = 0.06;
      } else if (currentMood === 'celebrating') {
        targetHeadX = -0.1;
        targetHeadZ = Math.sin(clock * 4.5) * 0.09;
      }

      head.rotation.y += (targetHeadY - head.rotation.y) * 0.1;
      head.rotation.z += (targetHeadZ - head.rotation.z) * 0.12;
      head.rotation.x += (targetHeadX - head.rotation.x) * 0.1;

      const earWiggle =
        petBoost > 0.1 || currentMood === 'celebrating'
          ? Math.sin(clock * 14) * 0.18
          : Math.sin(clock * 2.2) * 0.035;
      leftEar.rotation.z = earWiggle;
      rightEar.rotation.z = -earWiggle;

      // Happy leg kicks when petted or celebrating
      const legKick =
        petBoost > 0.1 || currentMood === 'celebrating' ? Math.sin(clock * 10) * 0.09 : 0;
      leftLeg.rotation.x = -0.14 + legKick;
      rightLeg.rotation.x = -0.14 - legKick;

      let leftArmZ = -0.18;
      let leftArmX = -0.15;
      let rightArmZ = 0.18;
      let rightArmX = -0.15;

      if (currentMood === 'celebrating') {
        leftArmZ = 0.52;
        leftArmX = -0.95;
        rightArmZ = -0.52;
        rightArmX = -0.95;
      } else if (currentMood === 'holding_small_heart') {
        leftArmZ = 0.45;
        leftArmX = -0.82;
        rightArmZ = -0.45;
        rightArmX = -0.82;
      } else if (currentMood === 'petted' || petBoost > 0.15) {
        leftArmZ = -0.58 + Math.sin(clock * 10) * 0.16;
        rightArmZ = 0.58 - Math.sin(clock * 10) * 0.16;
      } else {
        const waveCycle = Math.sin(clock * 0.7);
        if (waveCycle > 0.42) {
          rightArmZ = 1.18 + Math.sin(clock * 7.8) * 0.26;
          rightArmX = -0.32;
        }
      }

      leftArm.rotation.z += (leftArmZ - leftArm.rotation.z) * 0.12;
      leftArm.rotation.x += (leftArmX - leftArm.rotation.x) * 0.12;
      rightArm.rotation.z += (rightArmZ - rightArm.rotation.z) * 0.12;
      rightArm.rotation.x += (rightArmX - rightArm.rotation.x) * 0.12;

      if (currentMood === 'celebrating' || currentMood === 'holding_small_heart') {
        heartMesh.visible = true;
        const baseScale = currentMood === 'celebrating' ? 1.0 : 0.66;
        const beat = 1 + Math.sin(clock * 4.5) * 0.085;
        heartMesh.scale.setScalar(baseScale * beat);
        heartMesh.position.y = -0.08 + Math.sin(clock * 3) * 0.03;
        heartGlowLight.intensity = 1.2 + Math.sin(clock * 4.5) * 0.45;
      } else {
        heartMesh.visible = false;
        heartGlowLight.intensity = 0;
      }

      const bounceOffset =
        currentMood === 'celebrating'
          ? Math.abs(Math.sin(clock * 4.5)) * 0.085
          : petBoost * 0.08;
      teddy.position.y = entranceY + bounceOffset;

      renderer.render(scene, camera);
      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      brownPlush.map.dispose();
      brownPlush.bumpMap.dispose();
      creamPlush.map.dispose();
      creamPlush.bumpMap.dispose();
      renderer.dispose();
    };
  }, []);

  const triggerPet = (clientX: number, clientY: number) => {
    if (!interactive || !onPet) return;
    const now = performance.now();
    if (now - lastPetTimeRef.current < 135) return;
    lastPetTimeRef.current = now;
    petImpulseRef.current = 1.0;
    onPet(clientX, clientY);
  };

  const dimensions =
    size === 'compact'
      ? { width: '270px', height: '300px' }
      : { width: 'min(370px, 88vw)', height: 'min(410px, 50vh)' };

  return (
    <div
      ref={mountRef}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? 'Pet your teddy bear' : 'Cute 3D plush teddy bear'}
      onPointerDown={(e) => {
        isPointerDownRef.current = true;
        triggerPet(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (isPointerDownRef.current || e.pointerType === 'mouse') {
          if (e.buttons > 0 || isPointerDownRef.current) {
            triggerPet(e.clientX, e.clientY);
          }
        }
      }}
      onPointerUp={() => {
        isPointerDownRef.current = false;
      }}
      onPointerLeave={() => {
        isPointerDownRef.current = false;
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          triggerPet(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          const rect = e.currentTarget.getBoundingClientRect();
          triggerPet(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      }}
      style={{
        ...dimensions,
        cursor: interactive ? 'grab' : 'default',
        touchAction: interactive ? 'none' : 'auto',
        userSelect: 'none',
        position: 'relative',
        margin: '0 auto',
      }}
    />
  );
};
