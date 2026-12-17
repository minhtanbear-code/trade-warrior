export interface EarthTextBuffers {
  totalCount: number;
  earthCount: number;
  earthPos: Float32Array;
  swirlPos: Float32Array;
  textPos: Float32Array;
  earthColor: Float32Array;
  textColor: Float32Array;
  isExtra: Float32Array;
  cloudPos: Float32Array;
  vietnamPos: [number, number, number];
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function latLonToCartesian(
  latDeg: number,
  lonDeg: number,
  radius: number
): [number, number, number] {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function sampleNdecTextPoints(
  width: number,
  height: number
): Array<{ x: number; y: number; isTopEdge: boolean }> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 240px "Bricolage Grotesque", "Arial Black", sans-serif';
  ctx.fillText('NDEC', width / 2, height / 2);

  const imgData = ctx.getImageData(0, 0, width, height).data;
  const pts: Array<{ x: number; y: number; isTopEdge: boolean }> = [];
  const step = 2;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = imgData[(y * width + x) * 4 + 3];
      if (alpha > 140) {
        // Check 4px above to detect top-edge highlight
        const topY = Math.max(0, y - 4);
        const topAlpha = imgData[(topY * width + x) * 4 + 3];
        const isTopEdge = topAlpha < 100 || y < 4;

        pts.push({
          x: x / width - 0.5,
          y: -(y / height - 0.5),
          isTopEdge,
        });
      }
    }
  }

  return pts;
}

export async function buildEarthAndTextBuffers(
  isMobile: boolean,
  earthRadius: number,
  textWorldWidth: number
): Promise<EarthTextBuffers> {
  const earthCount = isMobile ? 2500 : 12000;
  const totalCount = earthCount * 3; // 3x density for NDEC text

  const earthPos = new Float32Array(totalCount * 3);
  const swirlPos = new Float32Array(totalCount * 3);
  const textPos = new Float32Array(totalCount * 3);
  const earthColor = new Float32Array(totalCount * 3);
  const textColor = new Float32Array(totalCount * 3);
  const isExtra = new Float32Array(totalCount);

  // Load equirectangular Earth mask
  let maskData: Uint8ClampedArray | null = null;
  let maskW = 0;
  let maskH = 0;
  let landIsBright = false;

  try {
    const img = await loadImage('/textures/earth-water.png');
    const c = document.createElement('canvas');
    maskW = 512;
    maskH = 256;
    c.width = maskW;
    c.height = maskH;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, maskW, maskH);
      maskData = ctx.getImageData(0, 0, maskW, maskH).data;

      // Auto-calibrate: compare Pacific Ocean (0N, -140E) vs Indochina (16N, 105E)
      const sampleLuma = (lat: number, lon: number) => {
        const u = Math.min(maskW - 1, Math.max(0, Math.floor(((lon + 180) / 360) * maskW)));
        const v = Math.min(maskH - 1, Math.max(0, Math.floor(((90 - lat) / 180) * maskH)));
        const idx = (v * maskW + u) * 4;
        return maskData![idx];
      };
      const oceanVal = sampleLuma(0, -140);
      const landVal = sampleLuma(16, 105);
      landIsBright = landVal > oceanVal;
    }
  } catch {
    maskData = null;
  }

  const isLandAt = (lat: number, lon: number): boolean => {
    if (!maskData || maskW === 0) {
      // Procedural fallback if image fails
      return Math.sin(lat * 0.12) * Math.cos(lon * 0.08) > 0.15;
    }
    const u = Math.min(maskW - 1, Math.max(0, Math.floor(((lon + 180) / 360) * maskW)));
    const v = Math.min(maskH - 1, Math.max(0, Math.floor(((90 - lat) / 180) * maskH)));
    const val = maskData[(v * maskW + u) * 4];
    return landIsBright ? val > 128 : val < 128;
  };

  // Sample Earth particles with higher density on continents (~70% land, ~30% ocean)
  let seed = 1;
  for (let i = 0; i < totalCount; i++) {
    const extra = i >= earthCount;
    isExtra[i] = extra ? 1.0 : 0.0;

    let lat = 0;
    let lon = 0;
    let onLand = false;

    if (!extra) {
      // Rejection sampling for continent density
      for (let attempt = 0; attempt < 10; attempt++) {
        seed++;
        const u = hash01(seed * 1.17);
        const v = hash01(seed * 2.31);
        lat = Math.asin(2 * v - 1) * (180 / Math.PI);
        lon = u * 360 - 180;
        onLand = isLandAt(lat, lon);
        // Keep all land samples; keep ~28% of ocean samples
        if (onLand || hash01(seed * 3.71) < 0.28) {
          break;
        }
      }
    } else {
      // Extra particles sit inside core until swirl phase
      seed++;
      lat = (hash01(seed * 1.9) - 0.5) * 160;
      lon = hash01(seed * 2.7) * 360 - 180;
      onLand = isLandAt(lat, lon);
    }

    const r = extra ? earthRadius * 0.65 : earthRadius;
    const [ex, ey, ez] = latLonToCartesian(lat, lon, r);
    earthPos[i * 3] = ex;
    earthPos[i * 3 + 1] = ey;
    earthPos[i * 3 + 2] = ez;

    // Swirl / data stream intermediate position
    const swirlAngle = lon * (Math.PI / 180) + (hash01(i + 5) - 0.5) * 2.4 + 1.8;
    const swirlRad = earthRadius * (1.35 + hash01(i + 19) * 1.55);
    const swirlY = (ey / Math.max(0.1, r)) * swirlRad * 0.85 + (hash01(i + 31) - 0.5) * 1.2;
    swirlPos[i * 3] = Math.cos(swirlAngle) * swirlRad;
    swirlPos[i * 3 + 1] = swirlY;
    swirlPos[i * 3 + 2] = Math.sin(swirlAngle) * swirlRad;

    // Earth color palette
    const mix = hash01(i * 4.13);
    if (Math.abs(lat) > 72) {
      // Poles: #F5F5F5
      earthColor[i * 3] = 0.96;
      earthColor[i * 3 + 1] = 0.96;
      earthColor[i * 3 + 2] = 0.96;
    } else if (onLand) {
      // Desert/mountain (#8D6E63) vs lush green (#2E7D32 / #6B8E23)
      const aridFactor =
        Math.abs(lat) > 14 && Math.abs(lat) < 34 && hash01(lat * 3.1 + lon * 1.7) > 0.45;
      if (aridFactor) {
        // #8D6E63
        earthColor[i * 3] = 0.553;
        earthColor[i * 3 + 1] = 0.431;
        earthColor[i * 3 + 2] = 0.388;
      } else {
        // Blend #2E7D32 (0.18, 0.49, 0.196) and #6B8E23 (0.42, 0.557, 0.137)
        earthColor[i * 3] = 0.18 + (0.42 - 0.18) * mix;
        earthColor[i * 3 + 1] = 0.49 + (0.557 - 0.49) * mix;
        earthColor[i * 3 + 2] = 0.196 + (0.137 - 0.196) * mix;
      }
    } else {
      // Ocean: blend #0B3D91 (0.043, 0.239, 0.569) and #1565C0 (0.082, 0.396, 0.753)
      earthColor[i * 3] = 0.043 + (0.082 - 0.043) * mix;
      earthColor[i * 3 + 1] = 0.239 + (0.396 - 0.239) * mix;
      earthColor[i * 3 + 2] = 0.569 + (0.753 - 0.569) * mix;
    }
  }

  // Wait for Bricolage Grotesque font before sampling NDEC
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with fallback if needed
    }
  }

  const canvasW = 1024;
  const canvasH = 340;
  const textPts = sampleNdecTextPoints(canvasW, canvasH);
  const aspect = canvasH / canvasW;
  const textWorldHeight = textWorldWidth * aspect;
  const zLayers = [-0.25, -0.15, -0.05, 0.05, 0.15, 0.25];

  for (let i = 0; i < totalCount; i++) {
    if (textPts.length > 0) {
      const pt = textPts[(i * 13) % textPts.length];
      const layerZ = zLayers[i % zLayers.length];
      const jitterX = (hash01(i * 7.1) - 0.5) * 0.018;
      const jitterY = (hash01(i * 9.3) - 0.5) * 0.018;

      textPos[i * 3] = pt.x * textWorldWidth + jitterX;
      textPos[i * 3 + 1] = pt.y * textWorldHeight + jitterY;
      textPos[i * 3 + 2] = layerZ;

      if (pt.isTopEdge) {
        // Highlighted top edge: #FF8A5C (1.0, 0.541, 0.361)
        textColor[i * 3] = 1.0;
        textColor[i * 3 + 1] = 0.541;
        textColor[i * 3 + 2] = 0.361;
      } else {
        // Body: #FF4F1A (1.0, 0.31, 0.102)
        textColor[i * 3] = 1.0;
        textColor[i * 3 + 1] = 0.31;
        textColor[i * 3 + 2] = 0.102;
      }
    }
  }

  // Cloud layer (1.02x radius)
  const cloudCount = isMobile ? 600 : 2200;
  const cloudPos = new Float32Array(cloudCount * 3);
  const cloudRadius = earthRadius * 1.02;
  for (let i = 0; i < cloudCount; i++) {
    const u = hash01(i * 5.17 + 100);
    const v = hash01(i * 8.43 + 200);
    const lat = Math.asin(2 * v - 1) * (180 / Math.PI);
    const lon = u * 360 - 180;
    const [cx, cy, cz] = latLonToCartesian(lat, lon, cloudRadius);
    cloudPos[i * 3] = cx;
    cloudPos[i * 3 + 1] = cy;
    cloudPos[i * 3 + 2] = cz;
  }

  // Vietnam marker (~16°N, 108°E)
  const vietnamPos = latLonToCartesian(16, 108, earthRadius * 1.025);

  return {
    totalCount,
    earthCount,
    earthPos,
    swirlPos,
    textPos,
    earthColor,
    textColor,
    isExtra,
    cloudPos,
    vietnamPos,
  };
}
