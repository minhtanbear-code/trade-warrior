export interface EarthAndTextBuffers {
  earthCount: number;
  textCount: number;
  earthPos: Float32Array;
  swirlSeeds: Float32Array; // (angleOffset, radiusBoost, yJitter)
  textPos: Float32Array;
  earthColors: Float32Array;
  textColors: Float32Array;
  isExtra: Float32Array; // 0 for initial earth particles, 1 for extra 2x text density particles
  cloudPos: Float32Array;
  vietnamPos: [number, number, number];
}

const EARTH_RADIUS = 1.65;
const VIETNAM_LAT = 16.0;
const VIETNAM_LON = 108.2;

export function latLonToSphere(
  latDeg: number,
  lonDeg: number,
  radius: number
): [number, number, number] {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return [x, y, z];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Loads /textures/earth-water.png, samples equirectangular land/ocean mask,
 * and builds buffers for 12k Earth particles (weighted denser on continents)
 * + 36k 6-layer 3D "NDEC" text particles.
 */
export async function buildEarthAndTextBuffers(
  isMobile: boolean,
  targetTextWidth: number
): Promise<EarthAndTextBuffers> {
  const earthCount = isMobile ? 2500 : 12000;
  const textCount = earthCount * 3; // 3x density for NDEC
  const cloudCount = isMobile ? 450 : 1800;

  const earthPos = new Float32Array(textCount * 3);
  const swirlSeeds = new Float32Array(textCount * 3);
  const textPos = new Float32Array(textCount * 3);
  const earthColors = new Float32Array(textCount * 3);
  const textColors = new Float32Array(textCount * 3);
  const isExtra = new Float32Array(textCount);
  const cloudPos = new Float32Array(cloudCount * 3);

  // 1. Load equirectangular Earth mask
  let maskData: Uint8ClampedArray | null = null;
  let maskW = 0;
  let maskH = 0;
  let waterIsBright = true;

  try {
    const img = await loadImage('/textures/earth-water.png');
    const c = document.createElement('canvas');
    maskW = Math.min(img.width, 1024);
    maskH = Math.min(img.height, 512);
    c.width = maskW;
    c.height = maskH;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, maskW, maskH);
      maskData = ctx.getImageData(0, 0, maskW, maskH).data;
      // Auto-detect water brightness using central Pacific Ocean (lat 0, lon -140)
      const px = Math.floor(((-140 + 180) / 360) * maskW);
      const py = Math.floor(((90 - 0) / 180) * maskH);
      const pacificVal = maskData[(py * maskW + px) * 4];
      waterIsBright = pacificVal > 128;
    }
  } catch {
    maskData = null;
  }

  const sampleIsLand = (lat: number, lon: number): boolean => {
    if (!maskData || maskW === 0 || maskH === 0) {
      return Math.sin(lat * 0.12) * Math.cos(lon * 0.08) > 0.1;
    }
    const u = ((lon + 180) % 360) / 360;
    const v = (90 - lat) / 180;
    const x = Math.max(0, Math.min(maskW - 1, Math.floor(u * maskW)));
    const y = Math.max(0, Math.min(maskH - 1, Math.floor(v * maskH)));
    const val = maskData[(y * maskW + x) * 4];
    const isWater = waterIsBright ? val > 128 : val < 128;
    return !isWater;
  };

  // 2. Generate weighted Earth particles (continents ~3x denser than ocean)
  let generated = 0;
  let attempt = 0;
  while (generated < earthCount && attempt < earthCount * 12) {
    attempt++;
    const r1 = seededRand(attempt * 1.13);
    const r2 = seededRand(attempt * 2.71);
    const r3 = seededRand(attempt * 3.97);

    // Uniform sphere point via cos(phi)
    const cosPhi = 2 * r1 - 1;
    const lat = 90 - Math.acos(cosPhi) * (180 / Math.PI);
    const lon = r2 * 360 - 180;

    const isLand = sampleIsLand(lat, lon);
    // Reject ~68% of ocean points so continents are ~3x denser
    if (!isLand && r3 > 0.32) continue;

    const [x, y, z] = latLonToSphere(lat, lon, EARTH_RADIUS);
    earthPos[generated * 3] = x;
    earthPos[generated * 3 + 1] = y;
    earthPos[generated * 3 + 2] = z;

    // Color assignment
    const absLat = Math.abs(lat) + (seededRand(attempt * 5.3) - 0.5) * 6;
    let hexR = 0.043;
    let hexG = 0.239;
    let hexB = 0.569;

    if (absLat > 72) {
      // Poles: #F5F5F5
      hexR = 0.96;
      hexG = 0.96;
      hexB = 0.96;
    } else if (isLand) {
      const biome = seededRand(attempt * 7.19 + Math.floor(lon * 0.2));
      const desertBand = absLat > 14 && absLat < 36;
      if (desertBand && biome > 0.45) {
        // Desert / mountain brown #8D6E63
        hexR = 0.553;
        hexG = 0.431;
        hexB = 0.388;
      } else if (biome > 0.5) {
        // #2E7D32
        hexR = 0.18;
        hexG = 0.49;
        hexB = 0.196;
      } else {
        // #6B8E23
        hexR = 0.42;
        hexG = 0.557;
        hexB = 0.137;
      }
    } else {
      // Ocean: #0B3D91 mixed with #1565C0
      const mix = seededRand(attempt * 4.33);
      hexR = 0.043 + (0.082 - 0.043) * mix;
      hexG = 0.239 + (0.396 - 0.239) * mix;
      hexB = 0.569 + (0.753 - 0.569) * mix;
    }

    earthColors[generated * 3] = hexR;
    earthColors[generated * 3 + 1] = hexG;
    earthColors[generated * 3 + 2] = hexB;
    isExtra[generated] = 0;

    generated++;
  }

  // Fill remaining earth slots if needed & populate extra 2x particles
  for (let i = 0; i < textCount; i++) {
    if (i >= generated) {
      const src = i % Math.max(1, generated);
      earthPos[i * 3] = earthPos[src * 3];
      earthPos[i * 3 + 1] = earthPos[src * 3 + 1];
      earthPos[i * 3 + 2] = earthPos[src * 3 + 2];
      earthColors[i * 3] = earthColors[src * 3];
      earthColors[i * 3 + 1] = earthColors[src * 3 + 1];
      earthColors[i * 3 + 2] = earthColors[src * 3 + 2];
      isExtra[i] = i >= earthCount ? 1 : 0;
    }

    swirlSeeds[i * 3] = (seededRand(i * 1.91) - 0.5) * Math.PI * 3.5;
    swirlSeeds[i * 3 + 1] = 1.6 + seededRand(i * 3.17) * 2.4;
    swirlSeeds[i * 3 + 2] = (seededRand(i * 4.73) - 0.5) * 2.2;
  }

  // 3. Cloud layer at 1.02 * EARTH_RADIUS
  for (let i = 0; i < cloudCount; i++) {
    const r1 = seededRand(i * 9.13 + 500);
    const r2 = seededRand(i * 6.77 + 500);
    const cosPhi = 2 * r1 - 1;
    const lat = 90 - Math.acos(cosPhi) * (180 / Math.PI);
    const lon = r2 * 360 - 180;
    const [cx, cy, cz] = latLonToSphere(lat, lon, EARTH_RADIUS * 1.02);
    cloudPos[i * 3] = cx;
    cloudPos[i * 3 + 1] = cy;
    cloudPos[i * 3 + 2] = cz;
  }

  // 4. Sample 6-layer 3D "NDEC" text with top-edge highlight
  await document.fonts?.ready?.catch(() => undefined);
  const textSamples = sampleNdecTextPoints(900, 300);
  const textHeight = targetTextWidth * (300 / 900);
  const depthLayers = 6;
  const layerSpacing = isMobile ? 0.045 : 0.065;

  for (let i = 0; i < textCount; i++) {
    if (textSamples.length > 0) {
      const sample = textSamples[(i * 13) % textSamples.length];
      const layer = i % depthLayers;
      const zLayer = (layer - (depthLayers - 1) / 2) * layerSpacing;
      const jitterX = (seededRand(i * 2.11) - 0.5) * 0.012;
      const jitterY = (seededRand(i * 3.37) - 0.5) * 0.012;

      textPos[i * 3] = sample.x * targetTextWidth + jitterX;
      textPos[i * 3 + 1] = sample.y * textHeight + jitterY;
      textPos[i * 3 + 2] = zLayer;

      if (sample.isTopEdge) {
        // #FF8A5C -> (1.0, 0.541, 0.361)
        textColors[i * 3] = 1.0;
        textColors[i * 3 + 1] = 0.541;
        textColors[i * 3 + 2] = 0.361;
      } else {
        // #FF4F1A -> (1.0, 0.310, 0.102)
        textColors[i * 3] = 1.0;
        textColors[i * 3 + 1] = 0.31;
        textColors[i * 3 + 2] = 0.102;
      }
    }
  }

  const vietnamPos = latLonToSphere(VIETNAM_LAT, VIETNAM_LON, EARTH_RADIUS * 1.018);

  return {
    earthCount,
    textCount,
    earthPos,
    swirlSeeds,
    textPos,
    earthColors,
    textColors,
    isExtra,
    cloudPos,
    vietnamPos,
  };
}

interface TextSample {
  x: number;
  y: number;
  isTopEdge: boolean;
}

function sampleNdecTextPoints(width: number, height: number): TextSample[] {
  if (typeof document === 'undefined') return [];

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 220px "Bricolage Grotesque", "Arial Black", sans-serif';
  ctx.fillText('NDEC', width / 2, height / 2);

  const data = ctx.getImageData(0, 0, width, height).data;
  const samples: TextSample[] = [];
  const step = 2;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 128) {
        // Detect top edge: check 4px above; if transparent, this pixel is near the top edge
        const aboveY = Math.max(0, y - 5);
        const aboveAlpha = data[(aboveY * width + x) * 4 + 3];
        const isTopEdge = aboveAlpha < 96;

        samples.push({
          x: x / width - 0.5,
          y: -(y / height - 0.5),
          isTopEdge,
        });
      }
    }
  }

  return samples;
}
