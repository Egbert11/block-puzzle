export type BlockShape =
  | 'circle'
  | 'square'
  | 'rect'
  | 'triangle'
  | 'semicircle'
  | 'diamond'
  | 'hexagon';

export type BlockColor =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'sky'
  | 'purple'
  | 'pink';

export type BoardScenery =
  | 'space'
  | 'tracks'
  | 'meadow'
  | 'city'
  | 'ocean'
  | 'kingdom'
  | 'sky'
  | 'workshop';

export interface ColorStyle {
  id: BlockColor;
  name: string;
  fill: string;
  border: string;
  highlight: string;
  slotFill: string;
}

export const COLOR_PALETTE: Record<BlockColor, ColorStyle> = {
  red: {
    id: 'red',
    name: '红色',
    fill: '#ef4444',
    border: '#b91c1c',
    highlight: '#fca5a5',
    slotFill: '#fee2e2',
  },
  orange: {
    id: 'orange',
    name: '橙色',
    fill: '#f97316',
    border: '#c2410c',
    highlight: '#fdba74',
    slotFill: '#ffedd5',
  },
  yellow: {
    id: 'yellow',
    name: '黄色',
    fill: '#facc15',
    border: '#ca8a04',
    highlight: '#fef08a',
    slotFill: '#fef9c3',
  },
  green: {
    id: 'green',
    name: '绿色',
    fill: '#22c55e',
    border: '#15803d',
    highlight: '#86efac',
    slotFill: '#dcfce7',
  },
  blue: {
    id: 'blue',
    name: '蓝色',
    fill: '#3b82f6',
    border: '#1d4ed8',
    highlight: '#93c5fd',
    slotFill: '#dbeafe',
  },
  sky: {
    id: 'sky',
    name: '天蓝色',
    fill: '#0ea5e9',
    border: '#0369a1',
    highlight: '#7dd3fc',
    slotFill: '#e0f2fe',
  },
  purple: {
    id: 'purple',
    name: '紫色',
    fill: '#a855f7',
    border: '#7e22ce',
    highlight: '#d8b4fe',
    slotFill: '#f3e8ff',
  },
  pink: {
    id: 'pink',
    name: '粉色',
    fill: '#ec4899',
    border: '#be185d',
    highlight: '#f9a8d4',
    slotFill: '#fce7f3',
  },
};

export const BLOCK_COLORS: readonly BlockColor[] = [
  'red',
  'orange',
  'yellow',
  'green',
  'sky',
  'blue',
  'purple',
  'pink',
];

export interface ShapeInfo {
  id: BlockShape;
  name: string;
  defaultWidth: number;
  defaultHeight: number;
}

export const SHAPE_CATALOG: Record<BlockShape, ShapeInfo> = {
  circle: { id: 'circle', name: '圆形', defaultWidth: 64, defaultHeight: 64 },
  square: { id: 'square', name: '正方形', defaultWidth: 64, defaultHeight: 64 },
  rect: { id: 'rect', name: '长方形', defaultWidth: 86, defaultHeight: 50 },
  triangle: { id: 'triangle', name: '三角形', defaultWidth: 70, defaultHeight: 62 },
  semicircle: { id: 'semicircle', name: '半圆形', defaultWidth: 82, defaultHeight: 46 },
  diamond: { id: 'diamond', name: '菱形', defaultWidth: 60, defaultHeight: 72 },
  hexagon: { id: 'hexagon', name: '六边形', defaultWidth: 72, defaultHeight: 64 },
};

export const BLOCK_SHAPES: readonly BlockShape[] = [
  'circle',
  'square',
  'rect',
  'triangle',
  'semicircle',
  'diamond',
  'hexagon',
];

export const BOARD_WIDTH = 400;
export const BOARD_HEIGHT = 320;

export interface PuzzleSlotSpec {
  id: string;
  shape: BlockShape;
  color: BlockColor;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  partName: string;
}

export interface PuzzleDefinition {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  scenery: BoardScenery;
  victorySpeech: string;
  slots: readonly PuzzleSlotSpec[];
}

export const PUZZLES: readonly PuzzleDefinition[] = [
  {
    id: 'rocket',
    title: '小火箭',
    subtitle: '咻！一起飞向太空吧',
    emoji: '🚀',
    scenery: 'space',
    victorySpeech: '太棒啦！小火箭发射成功，咻！',
    slots: [
      { id: 'rocket-nose', shape: 'triangle', color: 'red', x: 200, y: 60, width: 80, height: 68, rotation: 0, partName: '火箭头' },
      { id: 'rocket-cabin', shape: 'square', color: 'sky', x: 200, y: 132, width: 76, height: 72, rotation: 0, partName: '火箭舱' },
      { id: 'rocket-fin-l', shape: 'triangle', color: 'orange', x: 130, y: 174, width: 56, height: 56, rotation: 270, partName: '左尾翼' },
      { id: 'rocket-fin-r', shape: 'triangle', color: 'orange', x: 270, y: 174, width: 56, height: 56, rotation: 90, partName: '右尾翼' },
      { id: 'rocket-flame', shape: 'triangle', color: 'yellow', x: 200, y: 206, width: 62, height: 68, rotation: 180, partName: '小火焰' },
    ],
  },
  {
    id: 'train',
    title: '小火车',
    subtitle: '呜呜！开着火车去郊游',
    emoji: '🚂',
    scenery: 'tracks',
    victorySpeech: '太棒啦！小火车呜呜出发咯！',
    slots: [
      { id: 'train-chimney', shape: 'rect', color: 'red', x: 118, y: 86, width: 36, height: 48, rotation: 0, partName: '小烟囱' },
      { id: 'train-boiler', shape: 'rect', color: 'blue', x: 146, y: 152, width: 116, height: 78, rotation: 0, partName: '火车头' },
      { id: 'train-roof', shape: 'semicircle', color: 'yellow', x: 254, y: 72, width: 96, height: 46, rotation: 0, partName: '车厢顶' },
      { id: 'train-cab', shape: 'square', color: 'green', x: 254, y: 144, width: 92, height: 94, rotation: 0, partName: '驾驶室' },
      { id: 'train-wheel-1', shape: 'circle', color: 'orange', x: 130, y: 232, width: 64, height: 64, rotation: 0, partName: '前车轮' },
      { id: 'train-wheel-2', shape: 'circle', color: 'orange', x: 254, y: 232, width: 64, height: 64, rotation: 0, partName: '后车轮' },
    ],
  },
  {
    id: 'dinosaur',
    title: '快乐小恐龙',
    subtitle: '吼呜！爱吃树叶的小恐龙',
    emoji: '🦕',
    scenery: 'meadow',
    victorySpeech: '太厉害啦！快乐小恐龙拼好啦！',
    slots: [
      { id: 'dino-head', shape: 'circle', color: 'green', x: 112, y: 92, width: 70, height: 70, rotation: 0, partName: '恐龙头' },
      { id: 'dino-crest', shape: 'triangle', color: 'orange', x: 200, y: 102, width: 48, height: 42, rotation: 0, partName: '小背刺' },
      { id: 'dino-body', shape: 'semicircle', color: 'green', x: 216, y: 168, width: 128, height: 84, rotation: 0, partName: '胖身体' },
      { id: 'dino-tail', shape: 'triangle', color: 'yellow', x: 316, y: 178, width: 56, height: 68, rotation: 90, partName: '小尾巴' },
      { id: 'dino-leg-1', shape: 'rect', color: 'blue', x: 176, y: 244, width: 40, height: 62, rotation: 0, partName: '前脚脚' },
      { id: 'dino-leg-2', shape: 'rect', color: 'blue', x: 248, y: 244, width: 40, height: 62, rotation: 0, partName: '后脚脚' },
    ],
  },
  {
    id: 'fire-truck',
    title: '消防车',
    subtitle: '嘀嘟嘀嘟！小小消防员出发',
    emoji: '🚒',
    scenery: 'city',
    victorySpeech: '嘀嘟嘀嘟！红色消防车拼好啦！',
    slots: [
      { id: 'truck-siren', shape: 'semicircle', color: 'yellow', x: 128, y: 74, width: 44, height: 34, rotation: 0, partName: '警示灯' },
      { id: 'truck-cab', shape: 'square', color: 'red', x: 128, y: 142, width: 92, height: 96, rotation: 0, partName: '驾驶室' },
      { id: 'truck-ladder', shape: 'rect', color: 'sky', x: 250, y: 108, width: 136, height: 32, rotation: 0, partName: '长云梯' },
      { id: 'truck-tank', shape: 'rect', color: 'red', x: 250, y: 158, width: 136, height: 62, rotation: 0, partName: '大水箱' },
      { id: 'truck-wheel-1', shape: 'circle', color: 'purple', x: 128, y: 232, width: 64, height: 64, rotation: 0, partName: '前车轮' },
      { id: 'truck-wheel-2', shape: 'circle', color: 'purple', x: 268, y: 232, width: 64, height: 64, rotation: 0, partName: '后车轮' },
    ],
  },
  {
    id: 'sailboat',
    title: '海上小帆船',
    subtitle: '乘风破浪去看小海豚',
    emoji: '⛵',
    scenery: 'ocean',
    victorySpeech: '哇！海上小帆船扬帆起航啦！',
    slots: [
      { id: 'boat-sun', shape: 'circle', color: 'yellow', x: 68, y: 68, width: 54, height: 54, rotation: 0, partName: '小太阳' },
      { id: 'boat-flag', shape: 'diamond', color: 'purple', x: 200, y: 50, width: 42, height: 42, rotation: 0, partName: '小旗帜' },
      { id: 'boat-sail-l', shape: 'triangle', color: 'red', x: 154, y: 130, width: 74, height: 100, rotation: 0, partName: '大红帆' },
      { id: 'boat-sail-r', shape: 'triangle', color: 'orange', x: 244, y: 136, width: 68, height: 88, rotation: 0, partName: '小橙帆' },
      { id: 'boat-hull', shape: 'semicircle', color: 'blue', x: 200, y: 224, width: 196, height: 82, rotation: 180, partName: '大船身' },
      { id: 'boat-island', shape: 'semicircle', color: 'green', x: 342, y: 236, width: 72, height: 48, rotation: 0, partName: '绿小岛' },
    ],
  },
  {
    id: 'castle',
    title: '阳光城堡',
    subtitle: '用积木搭一座高高的城堡',
    emoji: '🏰',
    scenery: 'kingdom',
    victorySpeech: '好漂亮呀！阳光城堡搭好啦！',
    slots: [
      { id: 'castle-roof-l', shape: 'triangle', color: 'red', x: 116, y: 78, width: 68, height: 58, rotation: 0, partName: '左尖顶' },
      { id: 'castle-roof-r', shape: 'triangle', color: 'red', x: 284, y: 78, width: 68, height: 58, rotation: 0, partName: '右尖顶' },
      { id: 'castle-roof-c', shape: 'triangle', color: 'purple', x: 200, y: 62, width: 82, height: 62, rotation: 0, partName: '主城堡顶' },
      { id: 'castle-tower-l', shape: 'rect', color: 'yellow', x: 116, y: 172, width: 62, height: 124, rotation: 0, partName: '左高塔' },
      { id: 'castle-tower-r', shape: 'rect', color: 'yellow', x: 284, y: 172, width: 62, height: 124, rotation: 0, partName: '右高塔' },
      { id: 'castle-wall', shape: 'square', color: 'sky', x: 200, y: 140, width: 96, height: 86, rotation: 0, partName: '城堡墙' },
      { id: 'castle-gate', shape: 'semicircle', color: 'orange', x: 200, y: 212, width: 76, height: 52, rotation: 0, partName: '拱形大门' },
    ],
  },
  {
    id: 'airplane',
    title: '蓝色小飞机',
    subtitle: '呼啦啦！飞到白云上面去',
    emoji: '✈️',
    scenery: 'sky',
    victorySpeech: '呼啦啦！蓝色小飞机起飞啦！',
    slots: [
      { id: 'plane-prop', shape: 'diamond', color: 'yellow', x: 78, y: 156, width: 42, height: 78, rotation: 0, partName: '螺旋桨' },
      { id: 'plane-nose', shape: 'semicircle', color: 'orange', x: 124, y: 156, width: 62, height: 44, rotation: 270, partName: '小机头' },
      { id: 'plane-body', shape: 'rect', color: 'blue', x: 216, y: 156, width: 134, height: 66, rotation: 0, partName: '长机身' },
      { id: 'plane-wing-t', shape: 'triangle', color: 'sky', x: 210, y: 84, width: 72, height: 72, rotation: 0, partName: '上机翼' },
      { id: 'plane-wing-b', shape: 'triangle', color: 'sky', x: 210, y: 228, width: 72, height: 72, rotation: 180, partName: '下机翼' },
      { id: 'plane-tail', shape: 'triangle', color: 'red', x: 308, y: 124, width: 54, height: 62, rotation: 0, partName: '小机尾' },
      { id: 'plane-wheel', shape: 'circle', color: 'green', x: 132, y: 224, width: 46, height: 46, rotation: 0, partName: '起落轮' },
    ],
  },
  {
    id: 'robot',
    title: '笑脸机器人',
    subtitle: '哔哔啵啵！我是积木好朋友',
    emoji: '🤖',
    scenery: 'workshop',
    victorySpeech: '哔哔啵啵！笑脸机器人拼好啦！',
    slots: [
      { id: 'bot-antenna', shape: 'circle', color: 'yellow', x: 200, y: 34, width: 34, height: 34, rotation: 0, partName: '小天线' },
      { id: 'bot-head', shape: 'square', color: 'sky', x: 200, y: 92, width: 76, height: 74, rotation: 0, partName: '机器人头' },
      { id: 'bot-ear-l', shape: 'semicircle', color: 'purple', x: 144, y: 92, width: 38, height: 28, rotation: 270, partName: '左耳朵' },
      { id: 'bot-ear-r', shape: 'semicircle', color: 'purple', x: 256, y: 92, width: 38, height: 28, rotation: 90, partName: '右耳朵' },
      { id: 'bot-body', shape: 'hexagon', color: 'blue', x: 200, y: 180, width: 108, height: 92, rotation: 0, partName: '大身体' },
      { id: 'bot-arm-l', shape: 'rect', color: 'orange', x: 114, y: 176, width: 52, height: 32, rotation: 0, partName: '左胳膊' },
      { id: 'bot-arm-r', shape: 'rect', color: 'orange', x: 286, y: 176, width: 52, height: 32, rotation: 0, partName: '右胳膊' },
      { id: 'bot-leg-l', shape: 'rect', color: 'red', x: 168, y: 260, width: 42, height: 58, rotation: 0, partName: '左腿腿' },
      { id: 'bot-leg-r', shape: 'rect', color: 'red', x: 232, y: 260, width: 42, height: 58, rotation: 0, partName: '右腿腿' },
    ],
  },
];

export function getBlockSpeechLabel(color: BlockColor, shape: BlockShape): string {
  return `${COLOR_PALETTE[color].name}${SHAPE_CATALOG[shape].name}`;
}
