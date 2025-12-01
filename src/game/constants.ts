// 常量数据模块 - 游戏配置数据
// 
// 扩展说明：
// 1. 添加新区域：在 RegionType 中添加类型，然后在这里添加对应的配置
// 2. 扩展区域属性：在 RegionConfig 接口中添加新字段，然后更新 REGIONS 数据
// 3. 扩展球队属性：在 TeamConfig 接口中添加新字段，创建球队时使用

import { RegionType } from './types';

// 区域配置接口 - 可扩展
export interface RegionConfig {
  name: string;           // 区域中文名称
  desc: string;           // 区域描述
  color: string;          // Tailwind 文字颜色类
  bg: string;            // Tailwind 背景颜色类
  bonus: string;          // 加成描述
  // 预留扩展属性
  [key: string]: any;     // 允许添加自定义属性，例如：
  // economy?: number;    // 经济水平
  // population?: number; // 人口基数
  // facilities?: string[]; // 设施列表
}

// 球队配置接口 - 可扩展
export interface TeamConfig {
  suffixes: string[];     // 球队名称后缀列表
  // 预留扩展属性
  [key: string]: any;     // 允许添加自定义属性，例如：
  // baseBudget?: number;  // 基础预算
  // fanBase?: number;     // 球迷基数
  // stadium?: string;     // 主场名称
}

// 区域数据配置
export const REGIONS: Record<RegionType, RegionConfig> = {
  'Metropolis': { 
    name: '大都会超级联赛', 
    desc: '经济最强，青训完善', 
    color: 'text-blue-400', 
    bg: 'bg-blue-900/20', 
    bonus: '全属性均衡' 
  },
  'Andes': { 
    name: '安第斯矿业联盟', 
    desc: '高海拔环境，体能无限', 
    color: 'text-red-400', 
    bg: 'bg-red-900/20', 
    bonus: '体能++' 
  },
  'Ranch': { 
    name: '牧场枪手协会', 
    desc: '广阔平原，盛产神射手', 
    color: 'text-yellow-400', 
    bg: 'bg-yellow-900/20', 
    bonus: '传球++' 
  },
  'Colt': { 
    name: '柯尔特铁血联会', 
    desc: '尚武之风，防守强悍', 
    color: 'text-slate-400', 
    bg: 'bg-slate-700/50', 
    bonus: '擒抱/力量++' 
  },
  'Kent': { 
    name: '肯特共和联邦杯', 
    desc: '人口基数大，野蛮生长', 
    color: 'text-green-400', 
    bg: 'bg-green-900/20', 
    bonus: '高随机性' 
  },
};

// 球队后缀配置
export const TEAM_SUFFIXES: Record<RegionType, string[]> = {
  'Metropolis': ['Titans', 'Giants', 'Stars', 'United', 'City', 'Knights', 'Royals', 'Storm'],
  'Andes': ['Miners', 'Peaks', 'Hawks', 'Alphas', 'Rocks', 'Climbers', 'Yetis', 'Drillers'],
  'Ranch': ['Cowboys', 'Gunners', 'Bulls', 'Horses', 'Rangers', 'Desperados', 'Sheriffs', 'Coyotes'],
  'Colt': ['Iron', 'Walls', 'Guards', 'Shields', 'Tanks', 'Soldiers', 'Defenders', 'Bunkers'],
  'Kent': ['Horde', 'Legion', 'Crowd', 'Masses', 'Swarm', 'Mob', 'Zerg', 'Hive'],
};

// 球员姓名池
export const FIRST_NAMES = [
  'Jaxon', 'Kael', 'Tyrell', 'Zane', 'Orion', 'Dakota', 'Rex', 'Cypher', 
  'Nova', 'Leo', 'Axel', 'Magnus', 'Silas', 'Titus', 'Viper'
];

export const LAST_NAMES = [
  'Vance', 'Sterling', 'Grimm', 'Stark', 'Mercer', 'Steel', 'Drake', 'Wolf', 
  'Harrow', 'Frost', 'Blade', 'Stone', 'Ridge', 'Cannon', 'Locke'
];

/**
 * 扩展指南：
 * 
 * 1. 添加新区域：
 *    a) 在 types.ts 的 RegionType 中添加新类型，例如: 'NewRegion'
 *    b) 在 REGIONS 对象中添加配置：
 *       'NewRegion': {
 *         name: '新区域名称',
 *         desc: '区域描述',
 *         color: 'text-purple-400',
 *         bg: 'bg-purple-900/20',
 *         bonus: '特殊加成',
 *         // 可以添加自定义属性
 *         customProperty: 'value'
 *       }
 *    c) 在 TEAM_SUFFIXES 中添加球队后缀列表
 * 
 * 2. 扩展区域属性：
 *    a) 在 RegionConfig 接口中添加新字段（可选）
 *    b) 在 REGIONS 数据中添加对应的值
 *    c) 在需要使用这些属性的地方（如 dna.ts 的 parseDNA 函数）访问这些属性
 * 
 * 3. 扩展球队属性：
 *    a) 在 TeamConfig 接口中添加新字段（可选）
 *    b) 在创建球队时（player.ts 的 createTeam 函数）使用这些配置
 *    c) 在 Team 接口中已经预留了 [key: string]: any，可以直接添加属性
 * 
 * 示例：添加区域经济水平
 * 
 * // 1. 在 RegionConfig 接口中添加（可选，因为已经有 [key: string]: any）
 * export interface RegionConfig {
 *   // ... 现有字段
 *   economy?: number; // 经济水平 1-100
 * }
 * 
 * // 2. 在 REGIONS 数据中添加
 * 'Metropolis': {
 *   // ... 现有字段
 *   economy: 95, // 经济水平很高
 * }
 * 
 * // 3. 在代码中使用
 * const regionEconomy = REGIONS[team.region].economy || 50;
 */

