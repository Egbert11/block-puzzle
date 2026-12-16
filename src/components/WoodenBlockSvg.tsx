import {
  COLOR_PALETTE,
  type BlockColor,
  type BlockShape,
  type BoardScenery,
} from '../game/puzzles';

interface BlockShapeGeometryProps {
  shape: BlockShape;
  width: number;
  height: number;
  color: BlockColor;
  rotation?: number;
  variant?: 'block' | 'slot';
  isHighlighted?: boolean;
  isSnapTarget?: boolean;
  isSelected?: boolean;
}

function getShapePath(shape: BlockShape, w: number, h: number): string {
  const hw = w / 2;
  const hh = h / 2;

  switch (shape) {
    case 'triangle': {
      return `M 0 ${-hh} L ${hw} ${hh} L ${-hw} ${hh} Z`;
    }
    case 'semicircle': {
      const rx = hw;
      const ry = h;
      const bottomY = hh;
      return `M ${-rx} ${bottomY} A ${rx} ${ry} 0 0 1 ${rx} ${bottomY} Z`;
    }
    case 'diamond': {
      return `M 0 ${-hh} L ${hw} 0 L 0 ${hh} L ${-hw} 0 Z`;
    }
    case 'hexagon': {
      const qx = hw * 0.52;
      return [
        `M ${-qx} ${-hh}`,
        `L ${qx} ${-hh}`,
        `L ${hw} 0`,
        `L ${qx} ${hh}`,
        `L ${-qx} ${hh}`,
        `L ${-hw} 0`,
        'Z',
      ].join(' ');
    }
    default:
      return '';
  }
}

export function BlockShapeSvg({
  shape,
  width,
  height,
  color,
  rotation = 0,
  variant = 'block',
  isHighlighted = false,
  isSnapTarget = false,
  isSelected = false,
}: BlockShapeGeometryProps) {
  const palette = COLOR_PALETTE[color];
  const hw = width / 2;
  const hh = height / 2;
  const cornerR = Math.min(12, Math.min(width, height) * 0.2);

  if (variant === 'slot') {
    const strokeColor = isSnapTarget
      ? '#f59e0b'
      : isHighlighted
        ? '#f59e0b'
        : palette.border;
    const strokeWidth = isSnapTarget ? 4 : isHighlighted ? 3.5 : 2.5;
    const dashArray = isSnapTarget ? 'none' : '7 5';
    const fill = isSnapTarget ? palette.highlight : palette.slotFill;
    const fillOpacity = isSnapTarget ? 0.65 : isHighlighted ? 0.85 : 0.68;

    return (
      <g transform={`rotate(${rotation})`}>
        {isSnapTarget && (
          <circle
            cx={0}
            cy={0}
            r={Math.max(hw, hh) + 10}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={4}
            opacity={0.75}
          />
        )}
        {shape === 'circle' && (
          <circle
            cx={0}
            cy={0}
            r={Math.min(hw, hh)}
            fill={fill}
            fillOpacity={fillOpacity}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
          />
        )}
        {(shape === 'square' || shape === 'rect') && (
          <rect
            x={-hw}
            y={-hh}
            width={width}
            height={height}
            rx={cornerR}
            fill={fill}
            fillOpacity={fillOpacity}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
          />
        )}
        {(shape === 'triangle' ||
          shape === 'semicircle' ||
          shape === 'diamond' ||
          shape === 'hexagon') && (
          <path
            d={getShapePath(shape, width, height)}
            fill={fill}
            fillOpacity={fillOpacity}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
            strokeLinejoin="round"
          />
        )}
      </g>
    );
  }

  return (
    <g transform={`rotate(${rotation})`}>
      {isSelected && (
        <circle
          cx={0}
          cy={0}
          r={Math.max(hw, hh) + 9}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={4}
          strokeDasharray="6 4"
        />
      )}

      {/* Subtle wooden bottom bevel shadow */}
      <g transform="translate(0, 3)" opacity={0.28}>
        {shape === 'circle' && (
          <circle cx={0} cy={0} r={Math.min(hw, hh)} fill="#0f172a" />
        )}
        {(shape === 'square' || shape === 'rect') && (
          <rect x={-hw} y={-hh} width={width} height={height} rx={cornerR} fill="#0f172a" />
        )}
        {(shape === 'triangle' ||
          shape === 'semicircle' ||
          shape === 'diamond' ||
          shape === 'hexagon') && (
          <path d={getShapePath(shape, width, height)} fill="#0f172a" strokeLinejoin="round" />
        )}
      </g>

      {/* Main chunky wooden block */}
      {shape === 'circle' && (
        <>
          <circle
            cx={0}
            cy={0}
            r={Math.min(hw, hh)}
            fill={palette.fill}
            stroke={palette.border}
            strokeWidth={3.5}
          />
          <path
            d={`M ${-hw * 0.45} ${-hh * 0.48} A ${hw * 0.58} ${hh * 0.58} 0 0 1 ${hw * 0.45} ${-hh * 0.48}`}
            fill="none"
            stroke={palette.highlight}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.75}
          />
        </>
      )}

      {(shape === 'square' || shape === 'rect') && (
        <>
          <rect
            x={-hw}
            y={-hh}
            width={width}
            height={height}
            rx={cornerR}
            fill={palette.fill}
            stroke={palette.border}
            strokeWidth={3.5}
          />
          <rect
            x={-hw + 7}
            y={-hh + 6}
            width={Math.max(10, width * 0.44)}
            height={Math.min(8, height * 0.16)}
            rx={4}
            fill={palette.highlight}
            opacity={0.75}
          />
        </>
      )}

      {(shape === 'triangle' ||
        shape === 'semicircle' ||
        shape === 'diamond' ||
        shape === 'hexagon') && (
        <>
          <path
            d={getShapePath(shape, width, height)}
            fill={palette.fill}
            stroke={palette.border}
            strokeWidth={3.5}
            strokeLinejoin="round"
          />
          <circle
            cx={0}
            cy={shape === 'triangle' ? hh * 0.25 : shape === 'semicircle' ? hh * 0.2 : 0}
            r={Math.min(7, Math.min(width, height) * 0.12)}
            fill={palette.highlight}
            opacity={0.55}
          />
        </>
      )}
    </g>
  );
}

interface StandaloneBlockSvgProps {
  shape: BlockShape;
  color: BlockColor;
  width: number;
  height: number;
  rotation?: number;
  className?: string;
}

export function StandaloneBlockSvg({
  shape,
  color,
  width,
  height,
  rotation = 0,
  className = '',
}: StandaloneBlockSvgProps) {
  const pad = 12;
  const maxDim = Math.max(width, height) + pad * 2;
  return (
    <svg
      viewBox={`${-maxDim / 2} ${-maxDim / 2} ${maxDim} ${maxDim}`}
      className={className}
      aria-hidden="true"
    >
      <BlockShapeSvg
        shape={shape}
        width={width}
        height={height}
        color={color}
        rotation={rotation}
      />
    </svg>
  );
}

export function SceneryBackdropSvg({ scenery }: { scenery: BoardScenery }) {
  switch (scenery) {
    case 'space':
      return (
        <g opacity={0.45} aria-hidden="true">
          <rect width={400} height={320} fill="#eff6ff" />
          <circle cx={68} cy={64} r={18} fill="#fde68a" />
          <circle cx={340} cy={72} r={14} fill="#ddd6fe" />
          <circle cx={58} cy={240} r={4} fill="#60a5fa" />
          <circle cx={348} cy={220} r={5} fill="#fbbf24" />
          <circle cx={110} cy={120} r={3} fill="#93c5fd" />
          <circle cx={310} cy={140} r={3} fill="#f9a8d4" />
        </g>
      );
    case 'tracks':
      return (
        <g opacity={0.55} aria-hidden="true">
          <rect width={400} height={268} fill="#f0f9ff" />
          <rect y={268} width={400} height={52} fill="#dcfce7" />
          <line x1={24} y1={270} x2={376} y2={270} stroke="#94a3b8" strokeWidth={5} strokeLinecap="round" />
          <circle cx={72} cy={54} r={22} fill="#fef08a" />
        </g>
      );
    case 'meadow':
      return (
        <g opacity={0.55} aria-hidden="true">
          <rect width={400} height={260} fill="#ecfeff" />
          <ellipse cx={200} cy={305} rx={240} ry={60} fill="#bbf7d0" />
          <circle cx={335} cy={58} r={22} fill="#fde047" />
        </g>
      );
    case 'city':
      return (
        <g opacity={0.5} aria-hidden="true">
          <rect width={400} height={268} fill="#fff7ed" />
          <rect y={268} width={400} height={52} fill="#e2e8f0" />
          <rect x={30} y={130} width={42} height={138} rx={6} fill="#e2e8f0" />
          <rect x={328} y={115} width={44} height={153} rx={6} fill="#dbeafe" />
        </g>
      );
    case 'ocean':
      return (
        <g opacity={0.55} aria-hidden="true">
          <rect width={400} height={240} fill="#e0f2fe" />
          <rect y={240} width={400} height={80} fill="#bae6fd" />
          <path
            d="M 16 258 Q 64 244 112 258 T 208 258 T 304 258 T 388 258"
            fill="none"
            stroke="#38bdf8"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>
      );
    case 'kingdom':
      return (
        <g opacity={0.55} aria-hidden="true">
          <rect width={400} height={245} fill="#fefce8" />
          <ellipse cx={200} cy={292} rx={230} ry={58} fill="#bbf7d0" />
          <circle cx={60} cy={56} r={20} fill="#fde047" />
        </g>
      );
    case 'sky':
      return (
        <g opacity={0.55} aria-hidden="true">
          <rect width={400} height={320} fill="#e0f2fe" />
          <circle cx={72} cy={70} r={20} fill="#ffffff" />
          <circle cx={96} cy={70} r={24} fill="#ffffff" />
          <circle cx={120} cy={72} r={18} fill="#ffffff" />
          <circle cx={310} cy={250} r={20} fill="#ffffff" />
          <circle cx={336} cy={248} r={24} fill="#ffffff" />
        </g>
      );
    case 'workshop':
      return (
        <g opacity={0.5} aria-hidden="true">
          <rect width={400} height={290} fill="#f8fafc" />
          <rect y={290} width={400} height={30} fill="#fde68a" />
          <circle cx={60} cy={56} r={16} fill="#bfdbfe" />
          <circle cx={340} cy={62} r={14} fill="#fbcfe8" />
        </g>
      );
  }
}
