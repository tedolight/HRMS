import React, { useEffect, useId, useState } from 'react';
import { usePublicProfile } from '@/context/app/PublicProfileContext';

const processedCache = new Map();

function isNearWhite(data, idx, minBrightness = 225, maxSpread = 24) {
  const a = data[idx + 3];
  if (a === 0) return true;
  const r = data[idx];
  const g = data[idx + 1];
  const b = data[idx + 2];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min >= minBrightness && max - min <= maxSpread;
}

function processLogoImage(src, transparentBg) {
  const cacheKey = `${src}|${transparentBg ? 't' : 'o'}`;
  if (processedCache.has(cacheKey)) return Promise.resolve(processedCache.get(cacheKey));

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(src);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        if (transparentBg) {
          // Only process if the corners look like a light background
          const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
          const hasWhiteBg = corners.some((idx) => data[idx + 3] > 200 && isNearWhite(data, idx));
          if (hasWhiteBg) {
            const visited = new Uint8Array(w * h);
            const stack = [];
            const push = (x, y) => {
              if (x < 0 || y < 0 || x >= w || y >= h) return;
              const p = y * w + x;
              if (visited[p]) return;
              if (!isNearWhite(data, p * 4)) return;
              visited[p] = 1;
              stack.push(p);
            };

            for (let x = 0; x < w; x++) {
              push(x, 0);
              push(x, h - 1);
            }
            for (let y = 0; y < h; y++) {
              push(0, y);
              push(w - 1, y);
            }

            while (stack.length) {
              const p = stack.pop();
              const x = p % w;
              const y = (p - x) / w;
              data[p * 4 + 3] = 0;
              push(x - 1, y);
              push(x + 1, y);
              push(x, y - 1);
              push(x, y + 1);
            }

            // Clear enclosed white holes inside the orbital ring and the "D" counter,
            // while preserving white digits ("0"/"1") surrounded by the blue binary ribbon.
            const seenComp = new Uint8Array(w * h);
            for (let sy = 1; sy < h - 1; sy++) {
              for (let sx = 1; sx < w - 1; sx++) {
                const start = sy * w + sx;
                if (visited[start] || seenComp[start] || !isNearWhite(data, start * 4)) continue;

                const comp = [];
                const q = [start];
                seenComp[start] = 1;
                let borderR = 0;
                let borderG = 0;
                let borderB = 0;
                let borderCount = 0;
                let maxX = sx;
                let maxY = sy;

                while (q.length) {
                  const p = q.pop();
                  comp.push(p);
                  const x = p % w;
                  const y = (p - x) / w;
                  if (x > maxX) maxX = x;
                  if (y > maxY) maxY = y;

                  const neighbors = [p - 1, p + 1, p - w, p + w];
                  for (let k = 0; k < 4; k++) {
                    const np = neighbors[k];
                    const nx = np % w;
                    const ny = (np - nx) / w;
                    if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
                    if (visited[np] || seenComp[np]) continue;
                    const nIdx = np * 4;
                    if (isNearWhite(data, nIdx)) {
                      seenComp[np] = 1;
                      q.push(np);
                    } else if (data[nIdx + 3] > 180) {
                      borderR += data[nIdx];
                      borderG += data[nIdx + 1];
                      borderB += data[nIdx + 2];
                      borderCount++;
                    }
                  }
                }

                if (!comp.length) continue;
                const inLetterCounter = maxX < w * 0.30 && maxY < h * 0.45;
                const avgR = borderCount ? borderR / borderCount : 0;
                const avgB = borderCount ? borderB / borderCount : 0;
                const isBlueRibbonDigit = avgB - avgR > 35;

                if (inLetterCounter || (!isBlueRibbonDigit && comp.length >= 12)) {
                  for (let i = 0; i < comp.length; i++) {
                    const p = comp[i];
                    visited[p] = 1;
                    data[p * 4 + 3] = 0;
                  }
                }
              }
            }

            // Feather light anti-aliased edge pixels bordering the removed background
            for (let y = 1; y < h - 1; y++) {
              for (let x = 1; x < w - 1; x++) {
                const p = y * w + x;
                if (visited[p]) continue;
                if (
                  !visited[p - 1] &&
                  !visited[p + 1] &&
                  !visited[p - w] &&
                  !visited[p + w]
                ) {
                  continue;
                }
                const idx = p * 4;
                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];
                const min = Math.min(r, g, b);
                const max = Math.max(r, g, b);
                if (min >= 185 && max - min <= 35) {
                  data[idx + 3] = Math.round(data[idx + 3] * Math.max(0, (235 - min) / 50));
                }
              }
            }
          }
        }

        // Strictly find and erase ONLY the tiny static golden sphere on the far right.
        // Never flood into white background pixels, and cap the radius to <= 5.6% of width.
        const isBrightGold = (idx) => {
          const a = data[idx + 3];
          if (a < 120) return false;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          return r > 185 && g > 125 && b < 135 && r - b > 65;
        };

        const gSeen = new Uint8Array(w * h);
        let bestComp = null;
        const xMinScan = Math.floor(w * 0.80);
        const xMaxScan = Math.ceil(w * 0.96);
        const yMinScan = Math.floor(h * 0.18);
        const yMaxScan = Math.ceil(h * 0.52);
        const maxSphereRadius = w * 0.056;

        for (let sy = yMinScan; sy < yMaxScan; sy++) {
          for (let sx = xMinScan; sx < xMaxScan; sx++) {
            const start = sy * w + sx;
            if (gSeen[start] || !isBrightGold(start * 4)) continue;

            const comp = [];
            const q = [start];
            gSeen[start] = 1;
            let minX = sx;
            let maxX = sx;
            let minY = sy;
            let maxY = sy;

            while (q.length) {
              const p = q.pop();
              comp.push(p);
              const x = p % w;
              const y = (p - x) / w;
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;

              const neighbors = [p - 1, p + 1, p - w, p + w];
              for (let k = 0; k < 4; k++) {
                const np = neighbors[k];
                const nx = np % w;
                const ny = (np - nx) / w;
                if (nx < xMinScan || nx >= xMaxScan || ny < yMinScan || ny >= yMaxScan) continue;
                if (gSeen[np]) continue;
                if (isBrightGold(np * 4)) {
                  gSeen[np] = 1;
                  q.push(np);
                }
              }
            }

            if (comp.length >= 20 && (!bestComp || comp.length > bestComp.length)) {
              const r = Math.min(Math.max(maxX - minX, maxY - minY) / 2 + 1.5, maxSphereRadius);
              bestComp = {
                length: comp.length,
                cx: (minX + maxX) / 2,
                cy: (minY + maxY) / 2,
                r,
              };
            }
          }
        }

        if (bestComp) {
          const { cx: sx, cy: sy, r: sr } = bestComp;
          const sr2 = sr * sr;
          const y0 = Math.max(0, Math.floor(sy - sr - 1));
          const y1 = Math.min(h - 1, Math.ceil(sy + sr + 1));
          const x0 = Math.max(0, Math.floor(sx - sr - 1));
          const x1 = Math.min(w - 1, Math.ceil(sx + sr + 1));

          // Sample the upper & lower cut ends of the green ring around the sphere perimeter
          // so we can bridge the gap seamlessly with the exact ring color and curvature.
          let uSumX = 0;
          let uSumY = 0;
          let uCount = 0;
          let lSumX = 0;
          let lSumY = 0;
          let lCount = 0;
          let cR = 0;
          let cG = 0;
          let cB = 0;
          let cCount = 0;
          const pMin2 = (sr + 0.2) * (sr + 0.2);
          const pMax2 = (sr + 3.8) * (sr + 3.8);

          for (let y = Math.max(0, Math.floor(sy - sr - 4)); y <= Math.min(h - 1, Math.ceil(sy + sr + 4)); y++) {
            for (let x = Math.max(0, Math.floor(sx - sr - 4)); x <= Math.min(w - 1, Math.ceil(sx + sr + 4)); x++) {
              const dx = x - sx;
              const dy = y - sy;
              const d2 = dx * dx + dy * dy;
              if (d2 < pMin2 || d2 > pMax2) continue;
              const idx = (y * w + x) * 4;
              const r = data[idx];
              const g = data[idx + 1];
              const b = data[idx + 2];
              const a = data[idx + 3];
              if (a > 120 && g > r + 15 && g > b + 5 && g < 165) {
                cR += r;
                cG += g;
                cB += b;
                cCount++;
                if (y < sy) {
                  uSumX += x;
                  uSumY += y;
                  uCount++;
                } else {
                  lSumX += x;
                  lSumY += y;
                  lCount++;
                }
              }
            }
          }

          for (let y = y0; y <= y1; y++) {
            for (let x = x0; x <= x1; x++) {
              const dx = x - sx;
              const dy = y - sy;
              if (dx * dx + dy * dy <= sr2) {
                data[(y * w + x) * 4 + 3] = 0;
              }
            }
          }

          ctx.putImageData(imageData, 0, 0);

          if (uCount > 0 && lCount > 0) {
            const ux = uSumX / uCount;
            const uy = uSumY / uCount;
            const lx = lSumX / lCount;
            const ly = lSumY / lCount;
            // Bow the quadratic control point slightly outward away from the globe center
            const midX = (ux + lx) / 2;
            const midY = (uy + ly) / 2;
            const outX = midX - w * 0.55;
            const outY = midY - h * 0.5;
            const outLen = Math.hypot(outX, outY) || 1;
            const bow = sr * 0.42;
            const ctrlX = midX + (outX / outLen) * bow;
            const ctrlY = midY + (outY / outLen) * bow;

            const ringColor = cCount
              ? `rgb(${Math.round(cR / cCount)}, ${Math.round(cG / cCount)}, ${Math.round(cB / cCount)})`
              : '#0e6f43';

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(ux, uy);
            ctx.quadraticCurveTo(ctrlX, ctrlY, lx, ly);
            ctx.strokeStyle = ringColor;
            ctx.lineWidth = Math.max(1.8, w * 0.022);
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }
        } else {
          ctx.putImageData(imageData, 0, 0);
        }

        const result = canvas.toDataURL('image/png');
        processedCache.set(cacheKey, result);
        resolve(result);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export default function BrandLogo({ className = 'w-9 h-10', transparentBg = false, animate = true, ...props }) {
  const { logoUrl } = usePublicProfile();
  const [cleanUrl, setCleanUrl] = useState(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  useEffect(() => {
    if (!logoUrl) {
      setCleanUrl(null);
      return;
    }
    let active = true;
    // Strip white background whenever either transparentBg OR animate is enabled
    // so the orbiting sphere cleanly passes behind the solid globe on the back half.
    processLogoImage(logoUrl, transparentBg || animate).then((url) => {
      if (active) setCleanUrl(url);
    });
    return () => {
      active = false;
    };
  }, [logoUrl, transparentBg, animate]);

  if (logoUrl) {
    const src = cleanUrl || logoUrl;
    const gradFrontId = `logo-ring-front-${uid}`;
    const gradBackId = `logo-ring-back-${uid}`;
    const sphereFrontId = `logo-sphere-front-${uid}`;
    const sphereBackId = `logo-sphere-back-${uid}`;
    const glowId = `logo-ring-glow-${uid}`;
    const pathId = `logo-ring-path-${uid}`;

    // Exact ellipse aligned to the logo's green orbital ring in 129x89 coordinates
    // Center: (76.5, 43), rx: 54.5, ry: 16.5, rotated -35.5deg
    // t=0..0.5 (sweep=0): bottom/front half (y >= 43) -> rendered in z-20 (in front of globe)
    // t=0.5..1 (sweep=0): top/back half (y <= 43) -> rendered in z-0 (behind globe & gear)
    const ellipsePath = 'M 22,43 A 54.5,16.5 0 1,0 131,43 A 54.5,16.5 0 1,0 22,43';
    const frontClipId = `logo-clip-front-${uid}`;
    const backClipId = `logo-clip-back-${uid}`;

    return (
      <span
        className={`relative inline-flex items-center justify-center ${className}`}
        {...props}
      >
        {/* BACK HALF (z-0): passes genuinely BEHIND the globe & gear */}
        {animate && (
          <svg
            viewBox="0 0 129 89"
            preserveAspectRatio="xMidYMid meet"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradBackId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
                <stop offset="45%" stopColor="#34d399" stopOpacity="0.48" />
                <stop offset="82%" stopColor="#fde68a" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#fffbeb" stopOpacity="0.72" />
              </linearGradient>
              <radialGradient id={sphereBackId} cx="35%" cy="30%" r="68%">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="35%" stopColor="#eab308" />
                <stop offset="72%" stopColor="#b45309" />
                <stop offset="100%" stopColor="#451a03" />
              </radialGradient>
              <filter id={`${glowId}-smoke-b`} x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="2.4" />
              </filter>
              <clipPath id={backClipId}>
                <rect x="0" y="0" width="150" height="43" />
              </clipPath>
              <path id={`${pathId}-b`} d={ellipsePath} />
            </defs>

            <g transform="rotate(-35.5 76.5 43)" clipPath={`url(#${backClipId})`}>
              {/* Soft drifting golden smoke/fog wake trailing behind the sphere (back half) */}
              <g filter={`url(#${glowId}-smoke-b)`}>
                {[
                  { lag: 0.14, r: 5.2, fill: '#fde68a', op: 0.34 },
                  { lag: 0.32, r: 6.0, fill: '#f59e0b', op: 0.25 },
                  { lag: 0.52, r: 6.8, fill: '#34d399', op: 0.18 },
                  { lag: 0.74, r: 7.4, fill: '#10b981', op: 0.11 },
                ].map((puff, i) => (
                  <circle key={i} r={puff.r} fill={puff.fill} opacity={puff.op}>
                    <animateMotion
                      dur="6.2s"
                      repeatCount="indefinite"
                      begin={`${(-1.55 + puff.lag).toFixed(2)}s`}
                    >
                      <mpath href={`#${pathId}-b`} />
                    </animateMotion>
                  </circle>
                ))}
              </g>

              {/* Subtle graceful comet trail locked to the golden sphere on back half */}
              <path
                d={ellipsePath}
                stroke={`url(#${gradBackId})`}
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="16 84"
                pathLength="100"
                opacity="0.7"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="16"
                  to="-84"
                  dur="6.2s"
                  begin="-1.55s"
                  repeatCount="indefinite"
                />
              </path>

              {/* Graceful orbiting golden sphere on the back half (clipped precisely at y <= 43) */}
              <g>
                <animateMotion dur="6.2s" repeatCount="indefinite" begin="-1.55s">
                  <mpath href={`#${pathId}-b`} />
                </animateMotion>
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="scale"
                    values="0.92;0.78;0.92"
                    keyTimes="0;0.5;1"
                    dur="6.2s"
                    repeatCount="indefinite"
                    begin="-1.55s"
                  />
                  <circle r="6.4" fill={`url(#${sphereBackId})`} />
                  <ellipse
                    cx="-2.0"
                    cy="-2.2"
                    rx="2.1"
                    ry="1.25"
                    transform="rotate(-32 -2.0 -2.2)"
                    fill="#fffbeb"
                    opacity="0.58"
                  />
                </g>
              </g>
            </g>
          </svg>
        )}

        {/* MIDDLE (z-10): Crisp logo with transparent background so back-half sphere hides behind globe */}
        <img src={src} alt="" className="relative z-10 h-full w-full object-contain" />

        {/* FRONT HALF (z-20): sweeps boldly IN FRONT of the globe & gear */}
        {animate && (
          <svg
            viewBox="0 0 129 89"
            preserveAspectRatio="xMidYMid meet"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradFrontId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
                <stop offset="45%" stopColor="#34d399" stopOpacity="0.6" />
                <stop offset="82%" stopColor="#fde68a" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#fffbeb" stopOpacity="0.92" />
              </linearGradient>
              <radialGradient id={sphereFrontId} cx="34%" cy="28%" r="68%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="26%" stopColor="#fde047" />
                <stop offset="64%" stopColor="#d97706" />
                <stop offset="100%" stopColor="#92400e" />
              </radialGradient>
              <filter id={glowId} x="-70%" y="-70%" width="240%" height="240%">
                <feGaussianBlur stdDeviation="1.6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id={`${glowId}-smoke-f`} x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="2.6" />
              </filter>
              <clipPath id={frontClipId}>
                <rect x="0" y="43" width="150" height="80" />
              </clipPath>
              <path id={`${pathId}-f`} d={ellipsePath} />
            </defs>

            <g transform="rotate(-35.5 76.5 43)" clipPath={`url(#${frontClipId})`}>
              {/* Soft drifting golden smoke/fog wake trailing behind the sphere (front half) */}
              <g filter={`url(#${glowId}-smoke-f)`}>
                {[
                  { lag: 0.14, r: 6.2, fill: '#fef08a', op: 0.44 },
                  { lag: 0.30, r: 7.0, fill: '#fbbf24', op: 0.34 },
                  { lag: 0.48, r: 7.9, fill: '#f59e0b', op: 0.23 },
                  { lag: 0.68, r: 8.6, fill: '#34d399', op: 0.15 },
                  { lag: 0.90, r: 9.2, fill: '#10b981', op: 0.09 },
                ].map((puff, i) => (
                  <circle key={i} r={puff.r} fill={puff.fill} opacity={puff.op}>
                    <animateMotion
                      dur="6.2s"
                      repeatCount="indefinite"
                      begin={`${(-1.55 + puff.lag).toFixed(2)}s`}
                    >
                      <mpath href={`#${pathId}-f`} />
                    </animateMotion>
                  </circle>
                ))}
              </g>

              {/* Graceful comet trail locked to the golden sphere on front half */}
              <path
                d={ellipsePath}
                stroke={`url(#${gradFrontId})`}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="16 84"
                pathLength="100"
                filter={`url(#${glowId})`}
                opacity="0.78"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="16"
                  to="-84"
                  dur="6.2s"
                  begin="-1.55s"
                  repeatCount="indefinite"
                />
              </path>

              {/* Graceful 3D golden sphere sweeping across the front (clipped precisely at y >= 43) */}
              <g filter={`url(#${glowId})`}>
                <animateMotion dur="6.2s" repeatCount="indefinite" begin="-1.55s">
                  <mpath href={`#${pathId}-f`} />
                </animateMotion>
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="scale"
                    values="0.94;1.04;0.94"
                    keyTimes="0;0.5;1"
                    dur="6.2s"
                    repeatCount="indefinite"
                    begin="-1.55s"
                  />
                  <circle r="7.2" fill={`url(#${sphereFrontId})`} />
                  <circle
                    r="7.2"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="0.45"
                    opacity="0.5"
                  />
                  <ellipse
                    cx="-2.3"
                    cy="-2.5"
                    rx="2.4"
                    ry="1.35"
                    transform="rotate(-32 -2.3 -2.5)"
                    fill="#fffbeb"
                    opacity="0.88"
                  />
                </g>
              </g>
            </g>
          </svg>
        )}
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 35 39"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        fill="#10ba91"
        d="M15 3h13a6 6 0 0 1 6 6v22a6 6 0 0 1-10 4L11 22V9a6 6 0 0 1 4-6"
      />
      <path fill="#079d7a" d="m16 12 12 13-11 11a6 6 0 0 1-9-4V20z" />
      <path
        fill="#19c59b"
        d="M7 20h3l8 8-8 8H7a6 6 0 0 1-6-6v-4a6 6 0 0 1 6-6"
      />
    </svg>
  );
}
