import * as THREE from 'three';

export function createMeridianStripeTexture(
  baseHex: string,
  stripeHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, width, height);

    const stripeCount = 16;
    const period = width / stripeCount;
    const stripeWidth = period * 0.44;

    for (let i = 0; i < stripeCount; i++) {
      const x = i * period;
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, stripeHex);
      grad.addColorStop(0.5, baseHex);
      grad.addColorStop(1, stripeHex);
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x, 0, stripeWidth, height);

      // Soft highlight edge on each meridian band
      ctx.fillStyle = stripeHex;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(x + stripeWidth * 0.18, 0, stripeWidth * 0.25, height);
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, maxAnisotropy || 1);
  texture.needsUpdate = true;
  return texture;
}

export function createConcentricRingTexture(
  baseHex: string,
  stripeHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, width, height);

    const bandCount = 10;
    const period = height / bandCount;
    const bandHeight = period * 0.46;

    for (let i = 0; i < bandCount; i++) {
      const y = i * period;
      ctx.fillStyle = stripeHex;
      ctx.globalAlpha = i % 2 === 0 ? 0.72 : 0.35;
      ctx.fillRect(0, y, width, bandHeight);
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, maxAnisotropy || 1);
  texture.needsUpdate = true;
  return texture;
}

export function createHatchedRingTexture(
  baseHex: string,
  stripeHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = stripeHex;
    ctx.lineWidth = 10;
    ctx.globalAlpha = 0.35;
    const step = 28;
    for (let offset = -size; offset < size * 2; offset += step) {
      ctx.beginPath();
      ctx.moveTo(offset, 0);
      ctx.lineTo(offset + size, size);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = Math.min(8, maxAnisotropy || 1);
  texture.needsUpdate = true;
  return texture;
}

export function createBackdropGradientTexture(
  topHex: string,
  bottomHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, topHex);
    grad.addColorStop(0.55, topHex);
    grad.addColorStop(1, bottomHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 512);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
