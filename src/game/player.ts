// 球员生成模块 - 负责创建球员和球队
// 
// 扩展说明：
// 1. 添加新位置：在 types.ts 的 Position 类型中添加，然后在 calculateOverall 中添加评分逻辑
// 2. 修改评分权重：在 calculateOverall 函数中调整各位置的属性权重
// 3. 修改球队结构：在 createTeam 函数中调整首发和替补阵容

import { RegionType, Position, Player, PlayerAttributes, Team } from './types';
import { FIRST_NAMES, LAST_NAMES, TEAM_SUFFIXES, REGIONS } from './constants';
import { generateDNA, parseDNA } from './dna';

/**
 * 计算球员综合评分（OVR）
 * 根据位置使用不同的属性权重
 * @param attr 球员属性
 * @param pos 位置
 * @returns 综合评分 (0-99)
 */
export const calculateOverall = (attr: PlayerAttributes, pos: Position): number => {
  let weighted = 0;
  
  switch(pos) {
    // 进攻组
    case 'QB':
      weighted = attr.throwing * 0.45 + attr.iq * 0.30 + attr.stamina * 0.15 + attr.speed * 0.10;
      break;
    
    case 'RB':
      weighted = attr.speed * 0.35 + attr.strength * 0.25 + attr.stamina * 0.20 + attr.catching * 0.10 + attr.blocking * 0.10;
      break;
    
    case 'WR':
      weighted = attr.speed * 0.40 + attr.catching * 0.40 + attr.stamina * 0.10 + attr.iq * 0.10;
      break;
    
    case 'TE':
      weighted = attr.catching * 0.35 + attr.blocking * 0.30 + attr.strength * 0.20 + attr.speed * 0.15;
      break;
    
    case 'OT':
    case 'OG':
      weighted = attr.blocking * 0.50 + attr.strength * 0.35 + attr.iq * 0.15;
      break;
    
    case 'C':
      weighted = attr.blocking * 0.45 + attr.iq * 0.30 + attr.strength * 0.25;
      break;
    
    // 防守组
    case 'DE':
      weighted = attr.strength * 0.35 + attr.tackling * 0.30 + attr.speed * 0.25 + attr.iq * 0.10;
      break;
    
    case 'DT':
      weighted = attr.strength * 0.50 + attr.tackling * 0.40 + attr.iq * 0.10;
      break;
    
    case 'LB':
      weighted = attr.tackling * 0.40 + attr.iq * 0.25 + attr.strength * 0.20 + attr.speed * 0.15;
      break;
    
    case 'CB':
      weighted = attr.speed * 0.40 + attr.iq * 0.25 + attr.catching * 0.20 + attr.tackling * 0.15;
      break;
    
    case 'S':
      weighted = attr.iq * 0.35 + attr.speed * 0.30 + attr.tackling * 0.20 + attr.catching * 0.15;
      break;
    
    // 特勤组
    case 'K':
    case 'P':
      weighted = attr.kicking * 0.80 + attr.iq * 0.10 + attr.strength * 0.10;
      break;
    
    default:
      weighted = 50; // 未知位置默认评分
  }
  
  return Math.floor(weighted);
};

/**
 * 创建单个球员
 * @param region 区域类型
 * @param pos 位置
 * @returns 生成的球员对象
 */
export const createPlayer = (region: RegionType, pos: Position): Player => {
  const dna = generateDNA();
  const attributes = parseDNA(dna, region, pos);
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    name: `${FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]}`,
    position: pos,
    age: Math.floor(Math.random() * 4) + 21, // 21-24 岁
    region,
    dna,
    attributes,
    overall: calculateOverall(attributes, pos),
    starter: false,
  };
};

/**
 * 创建球队
 * 包含首发阵容和替补阵容
 * @param name 球队名称
 * @param region 区域类型
 * @param isUser 是否为玩家球队
 * @returns 生成的球队对象
 */
export const createTeam = (name: string, region: RegionType, isUser: boolean = false): Team => {
  const roster: Player[] = [];
  
  // 核心首发阵容 - 24人 (11 Off + 11 Def + 2 ST)
  const starters: Position[] = [
    // 进攻组 (11人)
    'QB', 'RB', 'WR', 'WR', 'WR', 'TE', 'OT', 'OT', 'OG', 'OG', 'C',
    // 防守组 (11人)
    'DE', 'DE', 'DT', 'DT', 'LB', 'LB', 'LB', 'CB', 'CB', 'S', 'S',
    // 特勤组 (2人)
    'K', 'P'
  ];
  
  // 生成首发球员
  starters.forEach(pos => {
    const p = createPlayer(region, pos);
    p.starter = true;
    roster.push(p);
  });
  
  // 替补阵容 - 12人
  const reserveCount = 12;
  const reserveTypes: (Position | 'OL' | 'DL' | 'DB')[] = ['QB', 'RB', 'WR', 'OL', 'DL', 'LB', 'DB'];
  
  for (let i = 0; i < reserveCount; i++) {
    const type = reserveTypes[Math.floor(Math.random() * reserveTypes.length)];
    let specificPos: Position;
    
    // 将通用类型映射到具体位置
    if (type === 'OL') {
      specificPos = ['OT', 'OG', 'C'][Math.floor(Math.random() * 3)] as Position;
    } else if (type === 'DL') {
      specificPos = ['DE', 'DT'][Math.floor(Math.random() * 2)] as Position;
    } else if (type === 'DB') {
      specificPos = ['CB', 'S'][Math.floor(Math.random() * 2)] as Position;
    } else {
      specificPos = type as Position;
    }
    
    roster.push(createPlayer(region, specificPos));
  }

  // 计算球队平均评分（基于首发）
  const avgOverall = roster
    .filter(p => p.starter)
    .reduce((sum, p) => sum + p.overall, 0) / starters.length;

  // 创建球队对象
  const team: Team = {
    id: Math.random().toString(36).substr(2, 9),
    name,
    region,
    colors: isUser ? ['bg-blue-600', 'text-white'] : ['bg-gray-700', 'text-gray-200'],
    roster,
    wins: 0,
    losses: 0,
    strengthRating: Math.floor(avgOverall),
  };

  // 可以在这里添加自定义属性
  // 例如：team.budget = REGIONS[region].baseBudget || 1000000;

  return team;
};

/**
 * 扩展指南：
 * 
 * 1. 添加新位置：
 *    a) 在 types.ts 的 Position 类型中添加新位置
 *    b) 在 calculateOverall 函数中添加新位置的评分逻辑：
 *       case 'NewPosition':
 *         weighted = attr.relevantAttr1 * 0.4 + attr.relevantAttr2 * 0.3 + ...;
 *         break;
 *    c) 在 createTeam 的 starters 数组中添加（如果需要首发）
 *    d) 在 dna.ts 的 applyPositionBonus 中添加位置修正
 * 
 * 2. 修改评分权重：
 *    在 calculateOverall 函数中调整对应位置的权重值
 *    例如：case 'QB': weighted = attr.throwing * 0.5 + ...; // 提高传球权重
 * 
 * 3. 修改球队结构：
 *    a) 修改 starters 数组来改变首发阵容
 *    b) 修改 reserveCount 来改变替补人数
 *    c) 修改 reserveTypes 来改变替补位置分布
 * 
 * 4. 添加球队自定义属性：
 *    在 createTeam 函数中，创建 team 对象后添加：
 *    team.customProperty = value;
 *    注意：Team 接口已经支持 [key: string]: any，可以直接添加
 * 
 * 示例：添加球队预算系统
 * 
 * const team: Team = {
 *   // ... 现有属性
 * };
 * 
 * // 从区域配置中获取预算（如果扩展了 RegionConfig）
 * team.budget = REGIONS[region].baseBudget || 1000000;
 * team.weeklyExpenses = 50000;
 * 
 * return team;
 */

