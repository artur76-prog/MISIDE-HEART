import * as THREE from 'three';
import {
  createWallpaperTexture,
  createStripedWallTexture,
  createWoodFloorTexture,
  createRugTexture,
  createTileTexture
} from '../core/textures.js';

function addContactShadow(parent, w, d, x, y, z) {
  const geo = new THREE.PlaneGeometry(w, d);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x3b2238,
    transparent: true,
    opacity: 0.16,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y + 0.004, z);
  parent.add(mesh);
}

function createRoundedBox(w, h, d, color, roughness = 0.72) {
  const geo = new THREE.BoxGeometry(w, h, d, 2, 2, 2);
  const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.04 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export class ApartmentBuilder {
  constructor(scene, lighting) {
    this.scene = scene;
    this.lighting = lighting;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.interactables = [];
    this.animatedCurtains = [];
    this.dustParticles = null;
    this.seasonalGroup = new THREE.Group();
    this.root.add(this.seasonalGroup);

    this.bedroomWallMat = null;
    this.build();
  }

  build() {
    const woodTex = createWoodFloorTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.58,
      metalness: 0.05
    });

    // Основной пол квартиры (Спальня + Гостиная/Кухня + Прихожая + Ванная)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(15, 0.2, 12), floorMat);
    floor.position.set(0, -0.1, 0);
    floor.receiveShadow = true;
    this.root.add(floor);

    this.buildBedroom();
    this.buildLivingAndKitchen();
    this.buildBathroom();
    this.buildDustMotes();
    this.applySeasonDecor('default');
  }

  buildBedroom() {
    const g = new THREE.Group();
    g.position.set(-3.5, 0, -1.5);
    this.root.add(g);

    this.bedroomWallMat = new THREE.MeshStandardMaterial({
      map: createWallpaperTexture('default'),
      roughness: 0.85
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfff8fb, roughness: 0.6 });

    // Стены спальни с двускатным потолком, как в референсах MiSide
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 0.18), this.bedroomWallMat);
    backWall.position.set(0, 1.6, -3.5);
    backWall.receiveShadow = true;
    g.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 7.2), this.bedroomWallMat);
    leftWall.position.set(-3.5, 1.6, 0);
    leftWall.receiveShadow = true;
    g.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 5.2), this.bedroomWallMat);
    rightWall.position.set(3.5, 1.6, -1.0);
    rightWall.receiveShadow = true;
    g.add(rightWall);

    // Плинтусы
    const plinthBack = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.14, 0.04), trimMat);
    plinthBack.position.set(0, 0.07, -3.4);
    g.add(plinthBack);

    // Двускатный потолок
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xfdf5f9, roughness: 0.9 });
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 7.4), roofMat);
    roofL.position.set(-1.85, 3.65, 0);
    roofL.rotation.z = 0.36;
    g.add(roofL);

    const roofR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 7.4), roofMat);
    roofR.position.set(1.85, 3.65, 0);
    roofR.rotation.z = -0.36;
    g.add(roofR);

    // Окно в спальне + светящийся полумесяц над ним
    const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.65, 0.24), trimMat);
    windowFrame.position.set(0, 1.75, -3.44);
    g.add(windowFrame);

    const glassMat = new THREE.MeshBasicMaterial({ color: 0xdff3ff });
    const windowGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.38), glassMat);
    windowGlass.position.set(0, 1.75, -3.31);
    g.add(windowGlass);

    const moonMat = new THREE.MeshBasicMaterial({ color: 0xffd65c });
    const moon = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 10, 24, Math.PI * 1.25), moonMat);
    moon.position.set(0, 3.05, -3.38);
    moon.rotation.z = 0.5;
    g.add(moon);

    // Шторы (анимированные)
    const curtainMat = new THREE.MeshStandardMaterial({
      color: 0xf6b7cc,
      roughness: 0.85,
      side: THREE.DoubleSide
    });
    for (const side of [-1, 1]) {
      const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.05, 8, 8), curtainMat);
      curtain.position.set(side * 0.92, 1.65, -3.26);
      g.add(curtain);
      this.animatedCurtains.push({ mesh: curtain, phase: side > 0 ? 0 : 1.4 });
    }

    // Звёздочки на стенах (светятся вечером и ночью)
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xfff0a8,
      transparent: true,
      opacity: 0.0
    });
    this.lighting.registerStarMaterial(starMat);
    const starGeo = new THREE.OctahedronGeometry(0.032, 0);
    for (let i = 0; i < 55; i++) {
      const s = new THREE.Mesh(starGeo, starMat);
      if (i % 2 === 0) {
        s.position.set(-3.38, 0.7 + (i * 0.43) % 2.4, -3.1 + (i * 0.67) % 6.0);
      } else {
        s.position.set(-3.1 + (i * 0.73) % 6.2, 0.8 + (i * 0.37) % 2.3, -3.38);
      }
      g.add(s);
    }

    // Ковёр под кроватью
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.6),
      new THREE.MeshStandardMaterial({ map: createRugTexture('#f59cb8', '#fff5f8'), roughness: 0.9 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.1, 0.008, -1.3);
    rug.receiveShadow = true;
    g.add(rug);

    // Кровать с подушками (включая фирменную подушку-яичницу!)
    const bedGroup = new THREE.Group();
    bedGroup.position.set(0.1, 0, -1.85);
    g.add(bedGroup);
    addContactShadow(g, 1.85, 2.5, 0.1, 0, -1.85);

    const bedFrame = createRoundedBox(1.75, 0.36, 2.35, 0xfff7fa);
    bedFrame.position.y = 0.22;
    bedGroup.add(bedFrame);

    const headboard = createRoundedBox(1.82, 0.95, 0.14, 0xfff7fa);
    headboard.position.set(0, 0.52, -1.12);
    bedGroup.add(headboard);

    const mattress = createRoundedBox(1.64, 0.24, 2.22, 0xffffff, 0.85);
    mattress.position.set(0, 0.46, 0.02);
    bedGroup.add(mattress);

    const blanket = createRoundedBox(1.68, 0.14, 1.48, 0xf8d7e4, 0.9);
    blanket.position.set(0, 0.56, 0.36);
    bedGroup.add(blanket);

    for (const px of [-0.42, 0.42]) {
      const pillow = createRoundedBox(0.64, 0.16, 0.42, 0xffffff, 0.88);
      pillow.position.set(px, 0.62, -0.78);
      pillow.rotation.x = 0.18;
      bedGroup.add(pillow);
    }

    // Подушка-яичница на кровати
    const eggWhite = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.07, 18),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 })
    );
    eggWhite.scale.set(1.15, 1, 0.95);
    eggWhite.position.set(-0.28, 0.65, 0.15);
    bedGroup.add(eggWhite);

    const eggYolk = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0xffc645, roughness: 0.75 })
    );
    eggYolk.scale.set(1, 0.45, 1);
    eggYolk.position.set(-0.28, 0.68, 0.15);
    bedGroup.add(eggYolk);

    this.interactables.push({
      id: 'bed',
      label: 'Кровать (Отдохнуть / Посидеть рядом)',
      position: new THREE.Vector3(-3.4, 0.7, -3.35),
      radius: 1.8
    });

    // Тумбочка с ночником у кровати
    const nightstand = createRoundedBox(0.56, 0.54, 0.52, 0xfff7fa);
    nightstand.position.set(1.35, 0.27, -2.75);
    g.add(nightstand);
    addContactShadow(g, 0.62, 0.58, 1.35, 0, -2.75);

    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff })
    );
    lampBase.position.set(1.35, 0.61, -2.75);
    g.add(lampBase);

    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.2, 18, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xffe4b8,
        emissive: 0xffb36b,
        emissiveIntensity: 0.55,
        side: THREE.DoubleSide
      })
    );
    lampShade.position.set(1.35, 0.76, -2.75);
    g.add(lampShade);

    const bedLampLight = new THREE.PointLight(0xffbe7d, 0.1, 6.5);
    bedLampLight.position.set(1.35, 0.78, -2.75);
    g.add(bedLampLight);
    this.lighting.registerLamp(bedLampLight);

    // Плюшевый мишка на подоконнике
    const bear = new THREE.Group();
    bear.position.set(0.45, 0.98, -3.28);
    g.add(bear);
    const bearMat = new THREE.MeshStandardMaterial({ color: 0xb98258, roughness: 0.9 });
    const bearBody = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), bearMat);
    const bearHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), bearMat);
    bearHead.position.y = 0.17;
    bear.add(bearBody, bearHead);

    // Компьютерный стол слева с ПК, монитором, клавиатурой и креслом
    const desk = createRoundedBox(1.55, 0.07, 0.78, 0xfff8fb);
    desk.position.set(-2.1, 0.74, -2.55);
    g.add(desk);
    const deskDrawer = createRoundedBox(0.44, 0.72, 0.72, 0xf7c5d8);
    deskDrawer.position.set(-1.56, 0.36, -2.55);
    g.add(deskDrawer);
    const deskLeg = createRoundedBox(0.08, 0.72, 0.72, 0xfff8fb);
    deskLeg.position.set(-2.8, 0.36, -2.55);
    g.add(deskLeg);

    const monitor = createRoundedBox(0.68, 0.42, 0.04, 0x3b354a);
    monitor.position.set(-2.15, 1.08, -2.72);
    g.add(monitor);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.36),
      new THREE.MeshBasicMaterial({ color: 0xff9ec7 })
    );
    screen.position.set(-2.15, 1.08, -2.695);
    g.add(screen);

    const chair = createRoundedBox(0.54, 0.08, 0.52, 0xf8b9d0);
    chair.position.set(-2.1, 0.45, -1.85);
    g.add(chair);
    const chairBack = createRoundedBox(0.52, 0.56, 0.08, 0xf8b9d0);
    chairBack.position.set(-2.1, 0.74, -1.62);
    g.add(chairBack);

    // Шкаф и туалетный столик справа
    const wardrobe = createRoundedBox(1.15, 2.35, 0.65, 0xfff9fc);
    wardrobe.position.set(2.65, 1.175, -2.95);
    g.add(wardrobe);
    addContactShadow(g, 1.25, 0.75, 2.65, 0, -2.95);

    this.interactables.push({
      id: 'wardrobe',
      label: 'Шкаф (Выбрать наряд для Миты)',
      position: new THREE.Vector3(-0.85, 1.1, -4.45),
      radius: 1.7
    });

    const vanity = createRoundedBox(1.05, 0.06, 0.52, 0xfff9fc);
    vanity.position.set(2.85, 0.74, -1.45);
    g.add(vanity);
    const mirror = createRoundedBox(0.46, 0.56, 0.04, 0xd9f1ff);
    mirror.position.set(2.95, 1.08, -1.45);
    mirror.rotation.y = -Math.PI / 2;
    g.add(mirror);
  }

  buildLivingAndKitchen() {
    const g = new THREE.Group();
    g.position.set(3.6, 0, -0.5);
    this.root.add(g);

    const wallMat = new THREE.MeshStandardMaterial({
      map: createStripedWallTexture(),
      roughness: 0.85
    });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.2, 0.18), wallMat);
    backWall.position.set(0, 1.6, -4.5);
    backWall.receiveShadow = true;
    g.add(backWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 9.6), wallMat);
    rightWall.position.set(3.7, 1.6, 0.2);
    rightWall.receiveShadow = true;
    g.add(rightWall);

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(11.0, 3.2, 0.18), wallMat);
    frontWall.position.set(-1.8, 1.6, 4.9);
    frontWall.receiveShadow = true;
    g.add(frontWall);

    // Обеденный стол с розовой скатертью + 4 стула
    const table = createRoundedBox(1.9, 0.08, 1.15, 0xf498b6);
    table.position.set(1.2, 0.76, -1.4);
    g.add(table);
    addContactShadow(g, 2.0, 1.25, 1.2, 0, -1.4);

    for (const [lx, lz] of [[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]]) {
      const leg = createRoundedBox(0.07, 0.74, 0.07, 0xd89c6c);
      leg.position.set(1.2 + lx, 0.37, -1.4 + lz);
      g.add(leg);
    }

    for (const [cx, cz, rot] of [
      [1.2, -2.12, 0],
      [1.2, -0.68, Math.PI],
      [0.05, -1.4, Math.PI / 2],
      [2.35, -1.4, -Math.PI / 2]
    ]) {
      const seat = createRoundedBox(0.44, 0.06, 0.44, 0xe2ab79);
      seat.position.set(cx, 0.45, cz);
      seat.rotation.y = rot;
      g.add(seat);
      const back = createRoundedBox(0.44, 0.48, 0.06, 0xe2ab79);
      back.position.set(cx - Math.sin(rot) * 0.19, 0.7, cz - Math.cos(rot) * 0.19);
      back.rotation.y = rot;
      g.add(back);
    }

    // Кухонный гарнитур, холодильник, плита и чайник
    const counter = createRoundedBox(3.1, 0.86, 0.68, 0xe6b586);
    counter.position.set(1.55, 0.43, -4.05);
    g.add(counter);

    const fridge = createRoundedBox(0.76, 1.95, 0.74, 0x7fd2c8);
    fridge.position.set(-0.45, 0.975, -4.02);
    g.add(fridge);

    const stove = createRoundedBox(0.74, 0.88, 0.7, 0xd8dde6);
    stove.position.set(2.75, 0.44, -4.05);
    g.add(stove);

    const kettle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.18, 16),
      new THREE.MeshStandardMaterial({ color: 0xffe4ee, metalness: 0.35, roughness: 0.3 })
    );
    kettle.position.set(2.75, 0.97, -4.05);
    g.add(kettle);

    this.interactables.push({
      id: 'kitchen',
      label: 'Кухня (Приготовить еду вместе с Митой)',
      position: new THREE.Vector3(5.15, 0.9, -4.2),
      radius: 2.0
    });

    // Диван и телевизор с консолью в зоне гостиной
    const sofaBase = createRoundedBox(2.3, 0.42, 0.92, 0xfff6f9);
    sofaBase.position.set(-0.4, 0.24, 1.85);
    g.add(sofaBase);
    const sofaBack = createRoundedBox(2.3, 0.56, 0.22, 0xfff6f9);
    sofaBack.position.set(-0.4, 0.65, 1.5);
    g.add(sofaBack);
    addContactShadow(g, 2.45, 1.05, -0.4, 0, 1.85);

    const tvStand = createRoundedBox(1.85, 0.52, 0.52, 0xd99e6e);
    tvStand.position.set(-0.4, 0.26, 4.45);
    g.add(tvStand);

    const tv = createRoundedBox(1.35, 0.78, 0.06, 0x2a2636);
    tv.position.set(-0.4, 0.94, 4.45);
    g.add(tv);

    const tvScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.26, 0.7),
      new THREE.MeshBasicMaterial({ color: 0x99d9ff })
    );
    tvScreen.position.set(-0.4, 0.94, 4.415);
    tvScreen.rotation.y = Math.PI;
    g.add(tvScreen);

    this.interactables.push({
      id: 'console',
      label: 'Диван и ТВ (Консоль / Совместный просмотр)',
      position: new THREE.Vector3(3.2, 0.7, 2.4),
      radius: 2.1
    });

    // Карточный/настольный столик у дивана
    const coffeeTable = createRoundedBox(1.05, 0.06, 0.62, 0xebb989);
    coffeeTable.position.set(-0.4, 0.38, 2.95);
    g.add(coffeeTable);

    this.interactables.push({
      id: 'cards',
      label: 'Журнальный столик (Карточная игра / Ладушки)',
      position: new THREE.Vector3(3.2, 0.5, 2.45),
      radius: 1.9
    });
  }

  buildBathroom() {
    const g = new THREE.Group();
    g.position.set(-4.6, 0, 3.2);
    this.root.add(g);

    const tileMat = new THREE.MeshStandardMaterial({ map: createTileTexture(), roughness: 0.45 });
    const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 3.4), tileMat);
    bathFloor.position.set(0, -0.09, 0);
    bathFloor.receiveShadow = true;
    g.add(bathFloor);

    const blueWallMat = new THREE.MeshStandardMaterial({ color: 0xaad6f5, roughness: 0.7 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 0.16), blueWallMat);
    backWall.position.set(0, 1.6, -1.7);
    g.add(backWall);

    const sinkCabinet = createRoundedBox(0.95, 0.78, 0.52, 0xffffff);
    sinkCabinet.position.set(0.8, 0.39, -1.35);
    g.add(sinkCabinet);

    const mirror = createRoundedBox(0.76, 0.86, 0.04, 0xe4f5ff);
    mirror.position.set(0.8, 1.45, -1.58);
    g.add(mirror);
  }

  buildDustMotes() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = 0.4 + Math.random() * 2.6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfff5d6,
      size: 0.035,
      transparent: true,
      opacity: 0.55
    });
    this.dustParticles = new THREE.Points(geo, mat);
    this.scene.add(this.dustParticles);
  }

  applySeasonDecor(season) {
    while (this.seasonalGroup.children.length > 0) {
      this.seasonalGroup.remove(this.seasonalGroup.children[0]);
    }
    if (this.bedroomWallMat) {
      this.bedroomWallMat.map = createWallpaperTexture(season);
      this.bedroomWallMat.needsUpdate = true;
    }

    if (season === 'halloween') {
      // Уютные тыквы в спальне и на обеденном столе
      const pumpkinMat = new THREE.MeshStandardMaterial({
        color: 0xff7b29,
        emissive: 0xff5500,
        emissiveIntensity: 0.25,
        roughness: 0.65
      });
      for (const [px, py, pz] of [[-2.4, 0.22, -4.3], [4.4, 0.96, -1.8], [5.1, 0.96, -2.0]]) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), pumpkinMat);
        p.scale.set(1.15, 0.85, 1.15);
        p.position.set(px, py, pz);
        this.seasonalGroup.add(p);
      }
    } else if (season === 'newyear') {
      // Нарядная ёлочка и подарки
      const treeMat = new THREE.MeshStandardMaterial({ color: 0x2f7d4c, roughness: 0.8 });
      const treeGroup = new THREE.Group();
      treeGroup.position.set(-1.1, 0, -4.2);
      for (let tier = 0; tier < 3; tier++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.52 - tier * 0.12, 0.72, 16),
          treeMat
        );
        cone.position.y = 0.55 + tier * 0.45;
        cone.castShadow = true;
        treeGroup.add(cone);
      }
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshBasicMaterial({ color: 0xffe066 })
      );
      star.position.y = 1.92;
      treeGroup.add(star);
      this.seasonalGroup.add(treeGroup);

      // Подарочные коробки
      for (const [gx, gz, col] of [[-1.4, -3.85, 0xff6b9d], [-0.8, -3.9, 0x6bc5ff]]) {
        const box = createRoundedBox(0.26, 0.24, 0.26, col);
        box.position.set(gx, 0.12, gz);
        this.seasonalGroup.add(box);
      }
    }
  }

  update(time) {
    for (const c of this.animatedCurtains) {
      c.mesh.rotation.y = Math.sin(time * 0.9 + c.phase) * 0.06;
    }
    if (this.dustParticles) {
      this.dustParticles.rotation.y = time * 0.015;
      this.dustParticles.position.y = Math.sin(time * 0.4) * 0.06;
    }
  }
}
