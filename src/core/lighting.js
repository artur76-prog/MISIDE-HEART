import * as THREE from 'three';

const TIME_PRESETS = {
  morning: {
    label: 'Утро',
    sky: 0xffe4ec,
    fog: 0xffe7ef,
    sunColor: 0xffdfb8,
    sunIntensity: 1.55,
    sunPos: [6, 8, -7],
    hemiSky: 0xfff3f8,
    hemiGround: 0xd9a88f,
    hemiIntensity: 1.05,
    lampIntensity: 0.25,
    starsOpacity: 0.0
  },
  day: {
    label: 'День',
    sky: 0xd9efff,
    fog: 0xfff0f5,
    sunColor: 0xfff8ee,
    sunIntensity: 1.85,
    sunPos: [5, 11, -6],
    hemiSky: 0xffffff,
    hemiGround: 0xe8b89a,
    hemiIntensity: 1.2,
    lampIntensity: 0.1,
    starsOpacity: 0.0
  },
  evening: {
    label: 'Вечер',
    sky: 0x7b5ea7,
    fog: 0x5c427d,
    sunColor: 0xff9a76,
    sunIntensity: 1.15,
    sunPos: [8, 4, -8],
    hemiSky: 0xd8a8e8,
    hemiGround: 0x583c63,
    hemiIntensity: 0.78,
    lampIntensity: 1.45,
    starsOpacity: 0.55
  },
  night: {
    label: 'Ночь',
    sky: 0x26234d,
    fog: 0x231e44,
    sunColor: 0x8ea8ff,
    sunIntensity: 0.65,
    sunPos: [4, 9, -8],
    hemiSky: 0x746cb8,
    hemiGround: 0x2a2142,
    hemiIntensity: 0.58,
    lampIntensity: 2.1,
    starsOpacity: 1.0
  }
};

export class LightingSystem {
  constructor(scene) {
    this.scene = scene;
    this.timeOfDay = 'day';
    this.season = 'default';
    this.lamps = [];
    this.starMeshes = [];

    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0xe8b89a, 1.2);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff8ee, 1.85);
    this.sunLight.position.set(5, 11, -6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 30;
    const d = 11;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.bounceLight = new THREE.PointLight(0xffb8d2, 0.45, 16);
    this.bounceLight.position.set(0, 1.2, 0);
    this.scene.add(this.bounceLight);

    this.scene.fog = new THREE.FogExp2(0xfff0f5, 0.018);
  }

  registerLamp(light) {
    this.lamps.push(light);
  }

  registerStarMaterial(mat) {
    this.starMeshes.push(mat);
  }

  setTimeOfDay(key) {
    if (!TIME_PRESETS[key]) return;
    this.timeOfDay = key;
    this.apply();
  }

  setSeason(season) {
    this.season = season;
    this.apply();
  }

  apply() {
    const p = TIME_PRESETS[this.timeOfDay];
    let sky = new THREE.Color(p.sky);
    let fog = new THREE.Color(p.fog);
    let sun = new THREE.Color(p.sunColor);

    if (this.season === 'halloween') {
      sky.lerp(new THREE.Color(0x3a1c4a), 0.55);
      fog.lerp(new THREE.Color(0x2d153b), 0.55);
      sun.lerp(new THREE.Color(0xff944d), 0.45);
    } else if (this.season === 'newyear') {
      sky.lerp(new THREE.Color(0xcce4ff), 0.35);
      fog.lerp(new THREE.Color(0xe6f0ff), 0.35);
    }

    this.scene.background = sky;
    this.scene.fog.color.copy(fog);
    this.sunLight.color.copy(sun);
    this.sunLight.intensity = p.sunIntensity;
    this.sunLight.position.set(...p.sunPos);

    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;

    for (const lamp of this.lamps) {
      lamp.intensity = p.lampIntensity;
    }
    for (const mat of this.starMeshes) {
      mat.opacity = p.starsOpacity;
    }
  }
}
