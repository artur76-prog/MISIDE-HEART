import * as THREE from 'three';
import { createToonGradient } from '../core/textures.js';

export class MitaCharacter {
  constructor(scene, config) {
    this.scene = scene;
    this.config = config;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.toonMap = createToonGradient();
    this.emotion = 'neutral';
    this.blinkTimer = 2.0;
    this.isBlinking = false;
    this.talkPhase = 0;
    this.isTalking = false;
    this.gestureTimer = 0;
    this.currentGesture = 'idle';

    this.targetPos = new THREE.Vector3(-2.6, 0, -2.5);
    this.root.position.copy(this.targetPos);

    this.buildModel();
  }

  toonMat(color) {
    return new THREE.MeshToonMaterial({
      color,
      gradientMap: this.toonMap
    });
  }

  buildModel() {
    while (this.root.children.length > 0) {
      this.root.remove(this.root.children[0]);
    }

    const skinMat = this.toonMat(0xffe4d8);
    const hairMat = this.toonMat(this.config.hairColor);
    const topMat = this.toonMat(this.config.topColor);
    const skirtMat = this.toonMat(this.config.skirtColor);
    const thighMat = this.toonMat(0xb84a55);
    const shoeMat = this.toonMat(0x365194);

    // Опорный скелет из иерархических групп для плавных анимаций
    this.hips = new THREE.Group();
    this.hips.position.y = 0.88;
    this.root.add(this.hips);

    this.torso = new THREE.Group();
    this.hips.add(this.torso);

    // Торс и свитер
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.34, 18), topMat);
    chest.position.y = 0.19;
    chest.castShadow = true;
    this.torso.add(chest);

    // Белый воротничок / полоска свитера
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.015, 8, 20),
      this.toonMat(0xf7c5cb)
    );
    collar.position.set(0, 0.35, 0.01);
    collar.rotation.x = Math.PI / 2;
    this.torso.add(collar);

    // Чокер с красным бантиком
    const choker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.058, 0.032, 16),
      this.toonMat(0xd94b5a)
    );
    choker.position.set(0, 0.4, 0);
    this.torso.add(choker);

    // Юбка в складку
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.24, 0.28, 24), skirtMat);
    skirt.position.y = -0.05;
    skirt.castShadow = true;
    this.hips.add(skirt);

    // Ноги и гольфы
    for (const side of [-1, 1]) {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.075, -0.14, 0);
      this.hips.add(legGroup);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.22, 14), skinMat);
      thigh.position.y = -0.11;
      legGroup.add(thigh);

      const stocking = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.48, 14), thighMat);
      stocking.position.y = -0.45;
      stocking.castShadow = true;
      legGroup.add(stocking);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.17), shoeMat);
      shoe.position.set(0, -0.71, 0.03);
      legGroup.add(shoe);
    }

    // Руки
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.16, 0.32, 0);
    this.torso.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.16, 0.32, 0);
    this.torso.add(this.rightArm);

    for (const [arm, side] of [[this.leftArm, -1], [this.rightArm, 1]]) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.36, 12), topMat);
      sleeve.position.y = -0.17;
      sleeve.castShadow = true;
      arm.add(sleeve);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), skinMat);
      hand.position.y = -0.37;
      arm.add(hand);

      arm.rotation.z = side * 0.14;
    }

    // Голова и выразительное аниме-лицо
    this.head = new THREE.Group();
    this.head.position.set(0, 0.44, 0);
    this.torso.add(this.head);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 20), skinMat);
    skull.scale.set(0.96, 1.04, 0.94);
    skull.position.y = 0.13;
    skull.castShadow = true;
    this.head.add(skull);

    // Румянец на щеках
    this.blushMat = new THREE.MeshBasicMaterial({
      color: 0xff7b9c,
      transparent: true,
      opacity: 0.25
    });
    for (const side of [-1, 1]) {
      const blush = new THREE.Mesh(new THREE.CircleGeometry(0.026, 12), this.blushMat);
      blush.position.set(side * 0.078, 0.095, 0.134);
      blush.rotation.y = side * 0.38;
      this.head.add(blush);
    }

    // Глаза с белками, радужкой, бликами и веками для моргания
    this.eyeGroups = [];
    this.eyelids = [];
    this.eyebrows = [];

    const scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const irisMat = new THREE.MeshBasicMaterial({ color: this.config.eyeColor });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x161830 });
    const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    for (const side of [-1, 1]) {
      const eyeSocket = new THREE.Group();
      eyeSocket.position.set(side * 0.056, 0.128, 0.136);
      eyeSocket.rotation.y = side * 0.2;
      this.head.add(eyeSocket);

      const sclera = new THREE.Mesh(new THREE.CircleGeometry(0.031, 18), scleraMat);
      eyeSocket.add(sclera);

      const irisGroup = new THREE.Group();
      irisGroup.position.z = 0.002;
      eyeSocket.add(irisGroup);

      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.022, 18), irisMat);
      irisGroup.add(iris);

      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.011, 14), pupilMat);
      pupil.position.z = 0.001;
      irisGroup.add(pupil);

      const hi = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), highlightMat);
      hi.position.set(-0.007, 0.008, 0.002);
      irisGroup.add(hi);

      // Верхнее веко
      const lid = new THREE.Mesh(
        new THREE.PlaneGeometry(0.068, 0.066),
        skinMat
      );
      lid.position.set(0, 0.062, 0.004);
      eyeSocket.add(lid);

      // Бровь
      const brow = new THREE.Mesh(
        new THREE.BoxGeometry(0.046, 0.008, 0.008),
        hairMat
      );
      brow.position.set(side * 0.056, 0.172, 0.14);
      brow.rotation.y = side * 0.2;
      this.head.add(brow);

      this.eyeGroups.push(irisGroup);
      this.eyelids.push(lid);
      this.eyebrows.push(brow);
    }

    // Живой рот для мимики и lip-sync
    this.mouthMat = new THREE.MeshBasicMaterial({ color: 0xc95b6b });
    this.mouth = new THREE.Mesh(new THREE.CircleGeometry(0.018, 16), this.mouthMat);
    this.mouth.position.set(0, 0.066, 0.146);
    this.mouth.scale.set(1.2, 0.25, 1);
    this.head.add(this.mouth);

    // Волосы (шапка волос + чёлка + вариации причёски для каждой Миты)
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.168, 24, 18), hairMat);
    hairCap.position.set(0, 0.145, -0.012);
    hairCap.castShadow = true;
    this.head.add(hairCap);

    // Пряди чёлки
    for (const [bx, rotZ] of [[-0.06, 0.15], [0, 0], [0.06, -0.15]]) {
      const bang = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 10), hairMat);
      bang.position.set(bx, 0.19, 0.145);
      bang.rotation.set(Math.PI + 0.25, 0, rotZ);
      this.head.add(bang);
    }

    if (this.config.hairStyle === 'twinTails' || this.config.hairStyle === 'longStraight' || this.config.hairStyle === 'wavyLong') {
      const len = this.config.hairStyle === 'twinTails' ? 0.46 : 0.52;
      for (const side of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.022, len, 12), hairMat);
        tail.position.set(side * 0.145, 0.14 - len * 0.45, -0.05);
        tail.rotation.z = side * 0.12;
        tail.castShadow = true;
        this.head.add(tail);
      }
    }

    // Аксессуары конкретной Миты
    if (this.config.accessory === 'catCap') {
      const capMat = this.toonMat(0x3a528a);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.175, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
      cap.position.set(0, 0.165, 0);
      this.head.add(cap);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.02, 16, 1, false, -0.9, 1.8), capMat);
      visor.position.set(0, 0.21, 0.06);
      visor.rotation.x = 0.25;
      this.head.add(visor);
      for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 4), capMat);
        ear.position.set(side * 0.1, 0.31, -0.01);
        ear.rotation.z = -side * 0.25;
        this.head.add(ear);
      }
    } else if (this.config.accessory === 'glasses') {
      const frameMat = this.toonMat(0x2c2438);
      for (const side of [-1, 1]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.004, 8, 20), frameMat);
        rim.position.set(side * 0.056, 0.128, 0.152);
        rim.rotation.y = side * 0.18;
        this.head.add(rim);
      }
    } else if (this.config.accessory === 'sleepMask') {
      const mask = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.075, 0.03),
        this.toonMat(0xe06858)
      );
      mask.position.set(-0.02, 0.25, 0.125);
      mask.rotation.set(-0.35, 0, 0.22);
      this.head.add(mask);
    } else if (this.config.accessory === 'ribbonHeadband') {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.165, 0.016, 8, 22, Math.PI * 1.15),
        this.toonMat(0xe05858)
      );
      band.position.set(0, 0.18, 0.02);
      band.rotation.z = -0.25;
      this.head.add(band);
    } else {
      // Две красные заколки сбоку
      const clipMat = this.toonMat(0xe85a5a);
      for (let c = 0; c < 2; c++) {
        const clip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.011, 0.012), clipMat);
        clip.position.set(-0.1, 0.21 - c * 0.018, 0.125);
        clip.rotation.set(0, -0.45, -0.3);
        this.head.add(clip);
      }
    }
  }

  applyOutfit(outfit) {
    this.config.topColor = outfit.top;
    this.config.skirtColor = outfit.skirt;
    this.buildModel();
  }

  setEmotion(emotion) {
    this.emotion = emotion;
  }

  triggerGesture(gesture, duration = 2.2) {
    this.currentGesture = gesture;
    this.gestureTimer = duration;
  }

  setTalking(talking) {
    this.isTalking = talking;
  }

  moveTo(vec3) {
    this.targetPos.copy(vec3);
  }

  update(dt, time, playerPosition) {
    // Плавное перемещение по квартире
    const dist = this.root.position.distanceTo(this.targetPos);
    if (dist > 0.06) {
      const dir = this.targetPos.clone().sub(this.root.position).normalize();
      this.root.position.addScaledVector(dir, Math.min(dist, dt * 1.55));
      const targetYaw = Math.atan2(dir.x, dir.z);
      this.root.rotation.y += (targetYaw - this.root.rotation.y) * Math.min(1, dt * 6);
      this.hips.position.y = 0.88 + Math.abs(Math.sin(time * 9)) * 0.025;
    } else if (playerPosition) {
      // Мягкий поворот к игроку
      const dx = playerPosition.x - this.root.position.x;
      const dz = playerPosition.z - this.root.position.z;
      const targetYaw = Math.atan2(dx, dz);
      this.root.rotation.y += (targetYaw - this.root.rotation.y) * Math.min(1, dt * 4);
      this.hips.position.y = 0.88 + Math.sin(time * 2.4) * 0.012;
    }

    // Дыхание и жесты
    this.torso.rotation.x = Math.sin(time * 2.1) * 0.025;
    if (this.gestureTimer > 0) {
      this.gestureTimer -= dt;
      if (this.currentGesture === 'wave' || this.currentGesture === 'happy') {
        this.rightArm.rotation.z = 2.4 + Math.sin(time * 10) * 0.25;
      } else if (this.currentGesture === 'shy' || this.currentGesture === 'headpat') {
        this.head.rotation.x = 0.14;
        this.head.rotation.z = Math.sin(time * 3) * 0.08;
      }
    } else {
      this.currentGesture = 'idle';
      this.rightArm.rotation.z += (0.14 - this.rightArm.rotation.z) * Math.min(1, dt * 5);
      this.head.rotation.x += (0 - this.head.rotation.x) * Math.min(1, dt * 5);
      this.head.rotation.z = Math.sin(time * 1.3) * 0.035;
    }

    // Моргание (особенно прикрытые глаза у Сонной Миты)
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0 && !this.isBlinking) {
      this.isBlinking = true;
      this.blinkTimer = 0.14;
    } else if (this.blinkTimer <= 0 && this.isBlinking) {
      this.isBlinking = false;
      this.blinkTimer = 2.2 + Math.random() * 2.8;
    }

    const sleepyOffset = this.config.id === 'sleepy' ? 0.036 : 0.062;
    const lidY = this.isBlinking || this.emotion === 'bliss' ? 0.012 : sleepyOffset;
    for (const lid of this.eyelids) {
      lid.position.y += (lidY - lid.position.y) * Math.min(1, dt * 24);
    }

    // Слежение зрачков за камерой игрока
    if (playerPosition) {
      const lookX = THREE.MathUtils.clamp((playerPosition.x - this.root.position.x) * 0.004, -0.008, 0.008);
      const lookY = THREE.MathUtils.clamp((playerPosition.y - 1.45) * 0.004, -0.006, 0.006);
      for (const iris of this.eyeGroups) {
        iris.position.x = lookX;
        iris.position.y = lookY;
      }
    }

    // Эмоции бровей, румянца и lip-sync рта
    const blushTarget = (this.emotion === 'shy' || this.emotion === 'bliss' || this.emotion === 'love') ? 0.58 : 0.22;
    this.blushMat.opacity += (blushTarget - this.blushMat.opacity) * Math.min(1, dt * 6);

    if (this.isTalking) {
      this.talkPhase += dt * 16;
      const open = 0.25 + Math.abs(Math.sin(this.talkPhase)) * 0.85;
      this.mouth.scale.set(1.0 + Math.cos(this.talkPhase * 0.7) * 0.25, open, 1);
    } else if (this.emotion === 'happy' || this.emotion === 'bliss') {
      this.mouth.scale.set(1.45, 0.42, 1);
    } else if (this.emotion === 'shy') {
      this.mouth.scale.set(0.85, 0.22, 1);
    } else {
      this.mouth.scale.set(1.15, 0.2, 1);
    }
  }
}
