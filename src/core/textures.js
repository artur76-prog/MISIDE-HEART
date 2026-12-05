import * as THREE from 'three';

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

export function createToonGradient() {
  const [c, ctx] = createCanvas(256, 1);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, '#8f7d99');
  grad.addColorStop(0.32, '#c8b4cf');
  grad.addColorStop(0.36, '#eadce8');
  grad.addColorStop(0.75, '#fff6fa');
  grad.addColorStop(1.0, '#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 1);
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  return tex;
}

export function createWallpaperTexture(season = 'default') {
  const [c, ctx] = createCanvas(512, 512);
  if (season === 'halloween') {
    ctx.fillStyle = '#3b244c';
  } else if (season === 'newyear') {
    ctx.fillStyle = '#e68fa7';
  } else {
    ctx.fillStyle = '#f8c8d8';
  }
  ctx.fillRect(0, 0, 512, 512);

  // Диагональная клетка и сердечки/снежинки как в спальне MiSide
  ctx.strokeStyle = season === 'halloween' ? 'rgba(255,175,90,0.22)' : 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 3;
  for (let i = -512; i < 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 512, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + 512, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  ctx.fillStyle = season === 'halloween' ? 'rgba(255,190,110,0.35)' : 'rgba(255,255,255,0.55)';
  for (let y = 32; y < 512; y += 64) {
    for (let x = 32; x < 512; x += 64) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStripedWallTexture() {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#fbf3e8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#efe2d0';
  for (let x = 0; x < 256; x += 64) {
    ctx.fillRect(x, 0, 32, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodFloorTexture() {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#d69d6c';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const tone = (row % 3) * 7 - 7;
    ctx.fillStyle = `rgb(${214 + tone}, ${157 + tone}, ${108 + tone})`;
    ctx.fillRect(0, y, 512, plankH - 2);

    // Волокна дерева
    ctx.strokeStyle = 'rgba(138, 86, 48, 0.16)';
    ctx.lineWidth = 1.5;
    for (let g = 6; g < plankH - 4; g += 9) {
      ctx.beginPath();
      ctx.moveTo(0, y + g);
      ctx.bezierCurveTo(170, y + g + 2, 340, y + g - 2, 512, y + g);
      ctx.stroke();
    }

    // Стык доски
    const offset = (row % 2) * 256;
    ctx.fillStyle = 'rgba(110, 65, 35, 0.35)';
    ctx.fillRect(offset, y, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRugTexture(primary = '#f69ab8', secondary = '#fff3f7') {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = secondary;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = primary;
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(0, y, 512, 28);
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 484, 484);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTileTexture() {
  const [c, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#f6fbff';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#cbe0ef';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);
  ctx.strokeRect(130, 2, 124, 124);
  ctx.strokeRect(2, 130, 124, 124);
  ctx.strokeRect(130, 130, 124, 124);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
