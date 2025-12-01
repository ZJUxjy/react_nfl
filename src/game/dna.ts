// DNA 系统模块 - 负责 DNA 生成和解析
// 
// 扩展说明：
// 1. 修改 DNA 长度：修改 DNA_LENGTH 常量
// 2. 添加新属性：在 PlayerAttributes 接口中添加，然后在 parseDNA 中解析对应基因段
// 3. 修改区域加成：在 applyRegionBonus 函数中添加新区域的 case
// 4. 修改位置修正：在 applyPositionBonus 函数中添加新位置的 case

import { RegionType, Position, PlayerAttributes } from './types';
import { REGIONS } from './constants';

// DNA 长度配置 - 72 位 (9个属性块 * 8字符)
export const DNA_LENGTH = 72;

/**
 * 生成随机 DNA 序列
 * @returns 72 位十六进制 DNA 字符串
 */
export const generateDNA = (): string => {
  let dna = '';
  const hex = '0123456789ABCDEF';
  for (let i = 0; i < DNA_LENGTH; i++) {
    dna += hex[Math.floor(Math.random() * 16)];
  }
  return dna;
};

/**
 * 从 DNA 序列中提取基因值
 * @param dna DNA 序列
 * @param start 起始位置
 * @param end 结束位置
 * @returns 0-100 之间的属性值
 */
const getGeneVal = (dna: string, start: number, end: number): number => {
  const segment = dna.substring(start, end);
  let val = 0;
  for (let i = 0; i < segment.length; i++) {
    val += parseInt(segment[i], 16);
  }
  return (val / (segment.length * 15)) * 100;
};

/**
 * 应用区域加成到属性
 * @param attr 基础属性
 * @param region 区域类型
 * @returns 应用区域加成后的属性
 */
const applyRegionBonus = (attr: PlayerAttributes, region: RegionType): PlayerAttributes => {
  const newAttr = { ...attr };

  switch (region) {
    case 'Metropolis':
      // 大都会：全属性均衡加成
      Object.keys(newAttr).forEach(k => {
        if (k !== 'potential') {
          newAttr[k as keyof PlayerAttributes] += 5;
        }
      });
      newAttr.potential += 10;
      break;

    case 'Andes':
      // 安第斯：体能加成
      newAttr.stamina = Math.min(100, newAttr.stamina * 1.3);
      newAttr.speed += 5;
      break;

    case 'Ranch':
      // 牧场：传球加成
      newAttr.throwing = Math.min(100, newAttr.throwing * 1.3);
      newAttr.kicking += 10;
      break;

    case 'Colt':
      // 柯尔特：防守加成
      newAttr.tackling = Math.min(100, newAttr.tackling * 1.25);
      newAttr.strength += 8;
      break;

    case 'Kent':
      // 肯特：高随机性
      if (Math.random() > 0.8) {
        newAttr.potential += 20;
      } else {
        newAttr.potential -= 10;
      }
      break;

    default:
      // 新区域默认处理（扩展时添加）
      break;
  }

  return newAttr;
};

/**
 * 应用位置修正到属性
 * 确保生成的球员适合该位置（模拟球探只找适合该位置的人）
 * @param attr 属性
 * @param position 位置
 * @returns 应用位置修正后的属性
 */
const applyPositionBonus = (attr: PlayerAttributes, position: Position): PlayerAttributes => {
  const newAttr = { ...attr };

  switch (position) {
    case 'QB':
      newAttr.throwing += 20;
      newAttr.iq += 10;
      break;

    case 'RB':
      newAttr.speed += 15;
      newAttr.strength += 10;
      newAttr.stamina += 10;
      break;

    case 'WR':
      newAttr.speed += 20;
      newAttr.catching += 15;
      break;

    case 'TE':
      newAttr.catching += 10;
      newAttr.blocking += 10;
      newAttr.strength += 10;
      break;

    case 'OT':
    case 'OG':
      newAttr.strength += 25;
      newAttr.blocking += 25;
      newAttr.speed -= 10;
      break;

    case 'C':
      newAttr.strength += 25;
      newAttr.blocking += 25;
      newAttr.iq += 5;
      newAttr.speed -= 10;
      break;

    case 'DT':
    case 'DE':
      newAttr.strength += 20;
      newAttr.tackling += 15;
      break;

    case 'LB':
      newAttr.tackling += 20;
      newAttr.iq += 10;
      newAttr.strength += 10;
      break;

    case 'CB':
    case 'S':
      newAttr.speed += 15;
      newAttr.iq += 10;
      newAttr.catching += 10;
      break;

    case 'K':
    case 'P':
      newAttr.kicking += 35;
      newAttr.strength -= 10;
      break;

    default:
      // 新位置默认处理（扩展时添加）
      break;
  }

  return newAttr;
};

/**
 * 解析 DNA 序列为球员属性
 * @param dna DNA 序列
 * @param region 区域类型
 * @param position 位置
 * @returns 球员属性
 */
export const parseDNA = (
  dna: string, 
  region: RegionType, 
  position: Position
): PlayerAttributes => {
  // 从 DNA 中提取基础属性值
  // 每个属性占用 8 个字符（0-7, 8-15, ...）
  let attr: PlayerAttributes = {
    strength: getGeneVal(dna, 0, 8),
    speed: getGeneVal(dna, 8, 16),
    stamina: getGeneVal(dna, 16, 24),
    iq: getGeneVal(dna, 24, 32),
    throwing: getGeneVal(dna, 32, 40),
    catching: getGeneVal(dna, 40, 48),
    blocking: getGeneVal(dna, 48, 56),
    tackling: getGeneVal(dna, 56, 64),
    kicking: getGeneVal(dna, 64, 72),
    potential: getGeneVal(dna, 0, 72) * 0.5 + 40, // 潜力基于整体 DNA
  };

  // 应用区域加成
  attr = applyRegionBonus(attr, region);

  // 应用位置修正
  attr = applyPositionBonus(attr, position);

  // 封顶所有属性到 99
  (Object.keys(attr) as Array<keyof PlayerAttributes>).forEach(key => {
    attr[key] = Math.min(99, Math.floor(attr[key]));
  });

  return attr;
};

/**
 * 扩展指南：
 * 
 * 1. 添加新属性：
 *    a) 在 types.ts 的 PlayerAttributes 接口中添加新字段
 *    b) 在 parseDNA 函数中添加对应的基因段解析：
 *       newAttribute: getGeneVal(dna, 72, 80), // 使用新的基因段
 *    c) 更新 DNA_LENGTH 常量（如果需要）
 *    d) 在 applyRegionBonus 和 applyPositionBonus 中添加新属性的处理
 * 
 * 2. 添加新区域加成：
 *    a) 在 applyRegionBonus 函数中添加新的 case：
 *       case 'NewRegion':
 *         newAttr.someAttribute += 10;
 *         break;
 * 
 * 3. 添加新位置修正：
 *    a) 在 applyPositionBonus 函数中添加新的 case：
 *       case 'NewPosition':
 *         newAttr.relevantAttribute += 15;
 *         break;
 * 
 * 4. 修改 DNA 长度：
 *    a) 修改 DNA_LENGTH 常量
 *    b) 更新 generateDNA 函数中的循环次数
 *    c) 确保所有基因段解析都在有效范围内
 */

