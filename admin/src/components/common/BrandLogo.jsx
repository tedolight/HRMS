import React, { useId } from 'react';

export default function BrandLogo({ className = 'w-20 h-21', animate = true, ...props }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradFrontId = `logo-ring-front-${uid}`;
  const gradBackId = `logo-ring-back-${uid}`;
  const sphereFrontId = `logo-sphere-front-${uid}`;
  const sphereBackId = `logo-sphere-back-${uid}`;
  const glowId = `logo-ring-glow-${uid}`;
  const pathId = `logo-ring-path-${uid}`;
  const frontClipId = `logo-clip-front-${uid}`;
  const backClipId = `logo-clip-back-${uid}`;

  // Exact ellipse measured on 512x436 logo-core.png:
  // Center: (297.5, 221), rx: 239.6, ry: 72, tilted -36.94deg
  const ellipsePath = 'M 57.9,221 A 239.6,72 0 1,0 537.1,221 A 239.6,72 0 1,0 57.9,221';

  return (
    <span className={`relative inline-flex items-center justify-center ${className}`} {...props}>
      {animate && (
        <svg
          viewBox="0 0 512 436"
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
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <clipPath id={backClipId}>
              <rect x="-80" y="-80" width="700" height="301" />
            </clipPath>
            <path id={`${pathId}-b`} d={ellipsePath} />
          </defs>

          <g transform="rotate(-36.94 297.5 221)" clipPath={`url(#${backClipId})`}>
            <g filter={`url(#${glowId}-smoke-b)`}>
              {[
                { lag: 0.14, r: 21, fill: '#fde68a', op: 0.34 },
                { lag: 0.32, r: 24, fill: '#f59e0b', op: 0.25 },
                { lag: 0.52, r: 27, fill: '#34d399', op: 0.18 },
                { lag: 0.74, r: 30, fill: '#10b981', op: 0.11 },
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

            <path
              d={ellipsePath}
              stroke={`url(#${gradBackId})`}
              strokeWidth="5.5"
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
                <circle r="24" fill={`url(#${sphereBackId})`} />
                <ellipse
                  cx="-7.5"
                  cy="-8.5"
                  rx="8"
                  ry="4.8"
                  transform="rotate(-32 -7.5 -8.5)"
                  fill="#fffbeb"
                  opacity="0.58"
                />
              </g>
            </g>
          </g>
        </svg>
      )}

      <img
        src="/logo-core.png"
        alt=""
        aria-hidden="true"
        className="relative z-10 h-full w-full object-contain"
      />

      {animate && (
        <svg
          viewBox="0 0 512 436"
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
              <feGaussianBlur stdDeviation="6.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id={`${glowId}-smoke-f`} x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="11" />
            </filter>
            <clipPath id={frontClipId}>
              <rect x="-80" y="221" width="700" height="320" />
            </clipPath>
            <path id={`${pathId}-f`} d={ellipsePath} />
          </defs>

          <g transform="rotate(-36.94 297.5 221)" clipPath={`url(#${frontClipId})`}>
            <g filter={`url(#${glowId}-smoke-f)`}>
              {[
                { lag: 0.14, r: 24, fill: '#fef08a', op: 0.44 },
                { lag: 0.30, r: 28, fill: '#fbbf24', op: 0.34 },
                { lag: 0.48, r: 31, fill: '#f59e0b', op: 0.23 },
                { lag: 0.68, r: 34, fill: '#34d399', op: 0.15 },
                { lag: 0.90, r: 37, fill: '#10b981', op: 0.09 },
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

            <path
              d={ellipsePath}
              stroke={`url(#${gradFrontId})`}
              strokeWidth="6"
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
                <circle r="27" fill={`url(#${sphereFrontId})`} />
                <circle
                  r="27"
                  fill="none"
                  stroke="#fef08a"
                  strokeWidth="1.8"
                  opacity="0.5"
                />
                <ellipse
                  cx="-8.5"
                  cy="-9.5"
                  rx="9"
                  ry="5"
                  transform="rotate(-32 -8.5 -9.5)"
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
