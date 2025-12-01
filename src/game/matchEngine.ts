// 比赛引擎模块 - 负责比赛模拟逻辑
// 
// 扩展说明：
// 1. 添加新比赛事件：在 MatchEvent 类型中添加，然后在 simulateQuarter 中实现逻辑
// 2. 修改比赛规则：调整得分计算、回合数、时间等参数
// 3. 添加复杂战术：在 calculatePlayResult 函数中添加更多战术逻辑
// 4. 添加球员表现：记录每个球员在比赛中的表现数据

import { Team, GameLog, RegionType } from './types';

// 比赛事件类型
export type MatchEventType = 'normal' | 'score' | 'turnover' | 'special';

// 比赛结果接口
export interface MatchResult {
  homeScore: number;
  awayScore: number;
  logs: GameLog[];
  winner: 'home' | 'away' | 'tie';
}

// 比赛配置接口 - 可扩展
export interface MatchConfig {
  quarters: number;        // 节数
  playsPerQuarter: number; // 每节回合数
  playDelay: number;       // 每个回合延迟（毫秒）
  quarterDelay: number;    // 每节开始延迟（毫秒）
  // 预留扩展属性
  [key: string]: any;      // 例如：weather, stadium, rules 等
}

// 默认比赛配置
const DEFAULT_MATCH_CONFIG: MatchConfig = {
  quarters: 4,
  playsPerQuarter: 5,
  playDelay: 300,
  quarterDelay: 600,
};

/**
 * 计算一次进攻的结果
 * @param attacker 进攻方
 * @param defender 防守方
 * @returns 进攻结果和得分
 */
const calculatePlayResult = (
  attacker: Team,
  defender: Team
): { event: string; points: number; type: MatchEventType } => {
  const qb = attacker.roster.find(pl => pl.position === 'QB' && pl.starter) || attacker.roster[0];
  
  // 计算进攻值
  const offVal = attacker.strengthRating + qb.attributes.throwing * 0.15;
  
  // 计算防守值
  const defVal = defender.strengthRating + (defender.region === 'Colt' ? 5 : 0);
  
  // 随机滚动 + 实力差
  const roll = Math.random() * 100 + (offVal - defVal);
  
  // 根据滚动结果决定事件
  if (roll > 94) {
    // 达阵 (Touchdown)
    const target = attacker.roster.filter(p => ['WR', 'TE'].includes(p.position))[
      Math.floor(Math.random() * 3)
    ];
    return {
      event: `TOUCHDOWN! QB 连线 ${target?.position} ${target?.name} 达阵！`,
      points: 7,
      type: 'score',
    };
  } else if (roll > 78) {
    // 任意球 (Field Goal)
    const kicker = attacker.roster.find(p => p.position === 'K');
    return {
      event: `进攻受阻。K ${kicker?.name} (${kicker?.attributes.kicking}) 命中任意球。`,
      points: 3,
      type: 'score',
    };
  } else if (roll < 8) {
    // 抄截 (Interception)
    const safety = defender.roster.find(p => p.position === 'S' || p.position === 'CB');
    return {
      event: `失误！${qb.name} 被 ${safety?.position} ${safety?.name} 抄截！`,
      points: 0,
      type: 'turnover',
    };
  } else if (roll < 20) {
    // 擒杀 (Sack)
    const de = defender.roster.find(p => p.position === 'DE');
    return {
      event: `SACK! ${de?.name} 突破了防线擒杀了四分卫。`,
      points: 0,
      type: 'normal',
    };
  } else {
    // 普通进攻（推进或失败）
    return {
      event: `${attacker.name} 完成了一次进攻。`,
      points: 0,
      type: 'normal',
    };
  }
};

/**
 * 生成比赛时间字符串
 * @param quarter 当前节数
 * @returns 时间字符串 (MM:SS)
 */
const generateGameTime = (quarter: number): string => {
  const minutes = Math.floor(Math.random() * 15);
  const seconds = Math.floor(Math.random() * 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

/**
 * 模拟一场完整的比赛
 * @param homeTeam 主队
 * @param awayTeam 客队
 * @param config 比赛配置（可选）
 * @param onLog 日志回调函数
 * @param onScoreUpdate 比分更新回调函数
 * @returns Promise<MatchResult>
 */
export const simulateMatch = async (
  homeTeam: Team,
  awayTeam: Team,
  config: Partial<MatchConfig> = {},
  onLog?: (log: GameLog) => void,
  onScoreUpdate?: (home: number, away: number) => void
): Promise<MatchResult> => {
  const matchConfig = { ...DEFAULT_MATCH_CONFIG, ...config };
  const logs: GameLog[] = [];
  let homeScore = 0;
  let awayScore = 0;

  // 添加日志的辅助函数
  const addLog = (message: string, type: MatchEventType = 'normal') => {
    const log: GameLog = {
      quarter: currentQuarter,
      time: generateGameTime(currentQuarter),
      message,
      scoreUpdate: type === 'score' ? { home: homeScore, away: awayScore } : undefined,
      type,
    };
    logs.push(log);
    onLog?.(log);
  };

  let currentQuarter = 1;

  // 模拟每一节
  for (let q = 1; q <= matchConfig.quarters; q++) {
    currentQuarter = q;
    addLog(`=== 第 ${q} 节开始 ===`);
    await new Promise(r => setTimeout(r, matchConfig.quarterDelay));

    // 模拟每节的回合
    for (let p = 0; p < matchConfig.playsPerQuarter; p++) {
      // 随机决定谁进攻
      const isHomeAttacking = Math.random() > 0.5;
      const attacker = isHomeAttacking ? homeTeam : awayTeam;
      const defender = isHomeAttacking ? awayTeam : homeTeam;

      // 计算进攻结果
      const result = calculatePlayResult(attacker, defender);

      // 更新比分
      if (result.points > 0) {
        if (isHomeAttacking) {
          homeScore += result.points;
        } else {
          awayScore += result.points;
        }
        onScoreUpdate?.(homeScore, awayScore);
      }

      // 添加日志
      addLog(result.event, result.type);

      await new Promise(r => setTimeout(r, matchConfig.playDelay));
    }
  }

  // 比赛结束
  addLog(`=== 比赛结束 ===`, 'normal');

  // 确定获胜者
  let winner: 'home' | 'away' | 'tie';
  if (homeScore > awayScore) {
    winner = 'home';
  } else if (awayScore > homeScore) {
    winner = 'away';
  } else {
    winner = 'tie';
  }

  return {
    homeScore,
    awayScore,
    logs,
    winner,
  };
};

/**
 * 扩展指南：
 * 
 * 1. 添加新比赛事件：
 *    a) 在 MatchEventType 类型中添加新类型（如果需要）
 *    b) 在 calculatePlayResult 函数中添加新的条件分支：
 *       else if (roll > X && roll < Y) {
 *         return {
 *           event: '新事件描述',
 *           points: 分数,
 *           type: 'special',
 *         };
 *       }
 * 
 * 2. 修改比赛规则：
 *    a) 修改 DEFAULT_MATCH_CONFIG 中的配置值
 *    b) 在调用 simulateMatch 时传入自定义配置：
 *       simulateMatch(home, away, { quarters: 2, playsPerQuarter: 10 })
 * 
 * 3. 添加复杂战术系统：
 *    在 calculatePlayResult 函数中：
 *    - 根据球队战术选择（如果添加了战术系统）
 *    - 考虑更多球员属性（如 WR 的接球能力、RB 的冲球能力）
 *    - 添加防守战术的影响
 * 
 * 4. 添加球员表现统计：
 *    a) 创建 PlayerStats 接口：
 *       interface PlayerStats {
 *         playerId: string;
 *         touchdowns: number;
 *         yards: number;
 *         tackles: number;
 *         // ...
 *       }
 *    b) 在 simulateMatch 函数中跟踪统计
 *    c) 在 MatchResult 中添加 stats 字段
 * 
 * 5. 添加天气/场地影响：
 *    a) 在 MatchConfig 中添加 weather 和 stadium 属性
 *    b) 在 calculatePlayResult 中根据这些因素调整计算
 * 
 * 示例：添加球员表现统计
 * 
 * interface PlayerStats {
 *   playerId: string;
 *   touchdowns: number;
 *   passingYards: number;
 *   rushingYards: number;
 *   tackles: number;
 *   interceptions: number;
 * }
 * 
 * // 在 simulateMatch 中
 * const playerStats = new Map<string, PlayerStats>();
 * 
 * // 在 calculatePlayResult 中记录
 * if (result.points === 7) {
 *   const stats = playerStats.get(target.id) || { ... };
 *   stats.touchdowns++;
 *   playerStats.set(target.id, stats);
 * }
 * 
 * // 在返回结果中包含统计
 * return {
 *   ...result,
 *   playerStats: Array.from(playerStats.values()),
 * };
 */

