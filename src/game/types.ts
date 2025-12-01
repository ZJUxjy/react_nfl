// 类型定义文件 - 所有游戏相关的类型定义

export type RegionType = 'Metropolis' | 'Andes' | 'Ranch' | 'Colt' | 'Kent';

// 真实的 NFL 位置分类
export type Position = 
  // 进攻组 Offense
  'QB' | 'RB' | 'WR' | 'TE' | 'OT' | 'OG' | 'C' |
  // 防守组 Defense
  'DE' | 'DT' | 'LB' | 'CB' | 'S' |
  // 特勤组 Special Teams
  'K' | 'P';

export interface PlayerAttributes {
  strength: number; // 力量 (Line battles)
  speed: number;    // 速度 (Skill positions)
  stamina: number;  // 体能 (Sustained performance)
  iq: number;       // 智商 (Awareness/Play recognition)
  throwing: number; // 传球 (QB specific)
  catching: number; // 接球 (WR/TE/RB/DB)
  blocking: number; // 阻挡 (OL/TE/FB)
  tackling: number; // 擒抱 (Defensive players)
  kicking: number;  // 踢球 (K/P)
  potential: number; // 潜力
}

export interface Player {
  id: string;
  name: string;
  position: Position;
  age: number;
  region: RegionType;
  dna: string; // 模拟的DNA序列
  attributes: PlayerAttributes;
  overall: number; // 综合评分
  starter: boolean; // 是否首发
}

export interface Team {
  id: string;
  name: string;
  region: RegionType;
  colors: [string, string];
  roster: Player[];
  wins: number;
  losses: number;
  strengthRating: number;
  // 预留扩展属性接口
  [key: string]: any; // 允许添加自定义属性
}

export interface GameLog {
  quarter: number;
  time: string;
  message: string;
  scoreUpdate?: { home: number; away: number };
  type: 'normal' | 'score' | 'turnover' | 'special';
}

