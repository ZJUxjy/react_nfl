import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Users, Activity, Play, Calendar, Hexagon, Zap, ArrowUpCircle, Globe } from 'lucide-react';

// 导入类型定义
import type { RegionType, Team, GameLog } from './src/game/types';

// 导入常量数据
import { REGIONS, TEAM_SUFFIXES } from './src/game/constants';

// 导入球员生成函数
import { createTeam } from './src/game/player';

// 导入比赛引擎
import { simulateMatch as simulateMatchEngine } from './src/game/matchEngine';

// 导入 DNA 常量（用于 UI 显示）
import { DNA_LENGTH } from './src/game/dna';

// --- UI 组件 ---

const DNABar = ({ dna }: { dna: string }) => {
  const colors = {
    '0': '#1f2937', '1': '#374151', '2': '#4b5563', '3': '#6b7280',
    '4': '#ef4444', '5': '#f87171', '6': '#fca5a5', '7': '#f59e0b',
    '8': '#fbbf24', '9': '#10b981', 'A': '#34d399', 'B': '#3b82f6',
    'C': '#60a5fa', 'D': '#8b5cf6', 'E': '#a78bfa', 'F': '#ec4899'
  };
  return (
    <div className="flex w-full h-4 overflow-hidden rounded bg-black border border-gray-700 tooltips" title={`基因序列片段 (${DNA_LENGTH} bit hex)`}>
      {dna.split('').map((char, idx) => (
        <div key={idx} style={{ width: `${100/DNA_LENGTH}%`, backgroundColor: colors[char as keyof typeof colors] }} />
      ))}
    </div>
  );
};

const StatBar = ({ label, value, max = 99 }: { label: string; value: number; max?: number }) => (
  <div className="flex items-center text-xs mb-1">
    <span className="w-20 text-gray-400 text-right pr-2">{label}</span>
    <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
      <div 
        className={`h-full ${value > 85 ? 'bg-yellow-400' : value > 70 ? 'bg-green-400' : 'bg-blue-500'}`} 
        style={{ width: `${(value / max) * 100}%` }}
      ></div>
    </div>
    <span className="ml-2 w-6 text-right font-mono">{Math.floor(value)}</span>
  </div>
);

// --- 主应用 ---

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'roster' | 'match' | 'league'>('dashboard');
  const [userTeam, setUserTeam] = useState<Team | null>(null);
  const [leagues, setLeagues] = useState<Record<RegionType, Team[]>>({
    'Metropolis': [], 'Andes': [], 'Ranch': [], 'Colt': [], 'Kent': []
  });
  const [viewingLeague, setViewingLeague] = useState<RegionType>('Metropolis');
  const [week, setWeek] = useState(1);
  const [matchLog, setMatchLog] = useState<GameLog[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [matchScore, setMatchScore] = useState({ home: 0, away: 0 });
  const [nextOpponent, setNextOpponent] = useState<Team | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  // 初始化世界
  useEffect(() => {
    const newLeagues: Record<RegionType, Team[]> = {
      'Metropolis': [], 'Andes': [], 'Ranch': [], 'Colt': [], 'Kent': []
    };

    (Object.keys(REGIONS) as RegionType[]).forEach(region => {
      const suffixes = TEAM_SUFFIXES[region];
      for (let i = 0; i < 8; i++) {
        if (region === 'Metropolis' && i === 0) {
          const myTeam = createTeam('大都会泰坦队 (你)', 'Metropolis', true);
          newLeagues[region].push(myTeam);
          setUserTeam(myTeam);
        } else {
          const name = `${REGIONS[region].name.slice(0, 2)} ${suffixes[i % suffixes.length]}`;
          newLeagues[region].push(createTeam(name, region));
        }
      }
    });

    setLeagues(newLeagues);
    pickNextOpponent(newLeagues['Metropolis']);
  }, []);

  const pickNextOpponent = (metropolisLeague: Team[]) => {
    const opponents = metropolisLeague.filter(t => !t.colors[0].includes('blue-600'));
    const next = opponents[Math.floor(Math.random() * opponents.length)];
    setNextOpponent(next);
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [matchLog]);

  // 核心比赛循环 - 使用比赛引擎
  const simulateMatch = async () => {
    if (!userTeam || !nextOpponent) return;
    setIsPlaying(true);
    setMatchLog([]);
    setMatchScore({ home: 0, away: 0 });

    // 使用比赛引擎进行模拟
    const result = await simulateMatchEngine(
      userTeam,
      nextOpponent,
      {}, // 使用默认配置，可以传入自定义配置
      (log: GameLog) => {
        // 日志回调
        setMatchLog(prev => [...prev, log]);
      },
      (home: number, away: number) => {
        // 比分更新回调
        setMatchScore({ home, away });
      }
    );

    setIsPlaying(false);
    
    // 更新结果
    const userWon = result.winner === 'home';
    const updatedLeagues = { ...leagues };
    
    (Object.keys(updatedLeagues) as RegionType[]).forEach(region => {
      const leagueTeams = updatedLeagues[region];
      const playedIds = region === 'Metropolis' ? [userTeam.id, nextOpponent.id] : [];
      
      leagueTeams.forEach(team => {
        if (playedIds.includes(team.id)) {
          if (team.id === userTeam.id) {
            team.wins += userWon ? 1 : 0;
            team.losses += userWon ? 0 : 1;
          } else if (team.id === nextOpponent.id) {
            team.wins += userWon ? 0 : 1;
            team.losses += userWon ? 1 : 0;
          }
        } else {
          if (Math.random() > 0.5) team.wins += 1;
          else team.losses += 1;
        }
      });
    });

    setLeagues(updatedLeagues);
    setUserTeam(prev => prev ? ({ ...prev, wins: userWon ? prev.wins + 1 : prev.wins, losses: userWon ? prev.losses : prev.losses + 1 }) : null);
  };

  const nextWeek = () => {
    setWeek(w => w + 1);
    setCurrentView('dashboard');
    const metaLeague = leagues['Metropolis'];
    const validOpponents = metaLeague.filter(t => t.id !== userTeam?.id);
    const next = validOpponents[Math.floor(Math.random() * validOpponents.length)];
    setNextOpponent(next);
    setMatchLog([]);
    setMatchScore({ home: 0, away: 0 });
  };

  // --- 视图渲染 ---

  const renderDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Trophy className="text-yellow-400" /> 球队概况
        </h2>
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-gray-900 p-4 rounded-lg">
            <div>
              <p className="text-sm text-gray-400">所属联赛</p>
              <p className="text-lg font-bold text-blue-400">大都会超级联赛</p>
            </div>
            <div className="text-right">
               <p className="text-2xl font-bold text-white">{userTeam?.name}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-gray-900 p-3 rounded">
              <div className="text-2xl font-bold text-white">{userTeam?.wins}-{userTeam?.losses}</div>
              <div className="text-xs text-gray-400">战绩</div>
            </div>
            <div className="bg-gray-900 p-3 rounded">
              <div className="text-2xl font-bold text-green-400">{userTeam?.strengthRating}</div>
              <div className="text-xs text-gray-400">战力值</div>
            </div>
            <div className="bg-gray-900 p-3 rounded">
              <div className="text-2xl font-bold text-yellow-400">${(Math.random() * 10 + 100).toFixed(1)}M</div>
              <div className="text-xs text-gray-400">预算</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Calendar className="text-blue-400" /> 日程安排 (第 {week} 周)
        </h2>
        {nextOpponent && (
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 rounded-lg text-center border border-gray-600">
            <p className="text-gray-400 mb-2">下一场对手 (大都会联赛)</p>
            <h3 className="text-2xl font-bold text-white mb-1">{nextOpponent.name}</h3>
            <p className={`text-sm ${REGIONS[nextOpponent.region].color} mb-6`}>
              实力评分: {nextOpponent.strengthRating}
            </p>
            <button 
              onClick={() => setCurrentView('match')}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold transition-all flex items-center gap-2 mx-auto"
            >
              <Play size={18} /> 进入比赛指挥室
            </button>
          </div>
        )}
      </div>
      
      {/* 联赛积分榜系统 */}
      <div className="md:col-span-2 bg-gray-800 p-6 rounded-xl border border-gray-700">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4 md:mb-0">
            <Globe className="text-purple-400" /> 区域联赛积分榜
          </h2>
          <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {(Object.keys(REGIONS) as RegionType[]).map(r => (
              <button
                key={r}
                onClick={() => setViewingLeague(r)}
                className={`px-3 py-1 rounded text-xs font-bold whitespace-nowrap transition-colors ${
                  viewingLeague === r 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                }`}
              >
                {REGIONS[r].name}
              </button>
            ))}
          </div>
        </div>

        <div className={`p-4 rounded-lg mb-4 border border-gray-700/50 ${REGIONS[viewingLeague].bg}`}>
          <div className="flex justify-between items-center">
             <div>
               <h3 className={`text-lg font-bold ${REGIONS[viewingLeague].color}`}>{REGIONS[viewingLeague].name}</h3>
               <p className="text-xs text-gray-300 opacity-80">{REGIONS[viewingLeague].desc}</p>
             </div>
             <div className="text-xs bg-black/30 px-2 py-1 rounded text-gray-300">
               区域特性: {REGIONS[viewingLeague].bonus}
             </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700 text-sm">
                <th className="pb-2 pl-2">排名</th>
                <th className="pb-2">球队</th>
                <th className="pb-2">胜</th>
                <th className="pb-2">负</th>
                <th className="pb-2">胜率</th>
                <th className="pb-2">状态</th>
              </tr>
            </thead>
            <tbody className="text-gray-300">
              {[...leagues[viewingLeague]]
                .sort((a,b) => b.wins - a.wins || b.strengthRating - a.strengthRating)
                .map((team, idx) => (
                <tr key={team.id} className={`border-b border-gray-700/50 hover:bg-gray-700/30 ${team.id === userTeam?.id ? 'bg-blue-900/20' : ''}`}>
                  <td className="py-3 pl-2 text-gray-500 font-mono">{idx + 1}</td>
                  <td className="py-3 font-medium flex flex-col">
                    <span className={team.id === userTeam?.id ? 'text-blue-400 font-bold' : ''}>
                      {team.name} {team.id === userTeam?.id && '(你)'}
                    </span>
                  </td>
                  <td className="py-3 text-green-400">{team.wins}</td>
                  <td className="py-3 text-red-400">{team.losses}</td>
                  <td className="py-3 font-mono">{(team.wins / Math.max(1, team.wins + team.losses) * 100).toFixed(0)}%</td>
                  <td className="py-3">
                    <div className="flex gap-1">
                      {Array.from({length: Math.min(5, team.wins + team.losses)}).map((_, i) => (
                         <div key={i} className={`w-1.5 h-1.5 rounded-full ${Math.random() > 0.3 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderRoster = () => (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden h-full flex flex-col">
      <div className="p-6 border-b border-gray-700 flex justify-between items-center">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Users className="text-green-400" /> 球队阵容 (DNA数据库)
        </h2>
        <div className="text-sm text-gray-400">
          球员总数: {userTeam?.roster.length}
        </div>
      </div>
      <div className="overflow-y-auto flex-1 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {userTeam?.roster.sort((a,b) => (b.starter === a.starter ? 0 : b.starter ? 1 : -1) || b.overall - a.overall).map(player => (
            <div key={player.id} className={`p-4 rounded-lg border transition-colors group relative ${player.starter ? 'bg-gray-900 border-blue-900/50 hover:border-blue-500' : 'bg-gray-900/50 border-gray-800 hover:border-gray-600'}`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold mb-1 ${
                    ['QB','RB','WR','TE','OT','OG','C'].includes(player.position) ? 'bg-blue-900 text-blue-200' :
                    ['K','P'].includes(player.position) ? 'bg-yellow-900 text-yellow-200' :
                    'bg-red-900 text-red-200'
                  }`}>{player.position}</span>
                  <h3 className="text-lg font-bold text-white">{player.name}</h3>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${player.overall > 85 ? 'text-yellow-400' : 'text-blue-400'}`}>{player.overall}</div>
                  <div className="text-xs text-gray-500">OVR</div>
                </div>
              </div>
              
              <div className="mb-3 space-y-1">
                <div className="text-xs text-gray-500 flex justify-between">
                  <span>年龄: {player.age}</span>
                  <span>产地: {REGIONS[player.region].name.split(' ')[0]}</span>
                </div>
              </div>

              <div className="mb-4">
                <DNABar dna={player.dna} />
              </div>

              {/* Dynamic Stats Display based on Position */}
              <div className="space-y-1">
                {['QB', 'K', 'P'].includes(player.position) ? (
                   <>
                     <StatBar label={player.position === 'QB' ? "传球" : "踢球"} value={player.position === 'QB' ? player.attributes.throwing : player.attributes.kicking} />
                     <StatBar label="智商" value={player.attributes.iq} />
                   </>
                ) : ['RB', 'WR', 'CB', 'S', 'DB'].includes(player.position) ? (
                   <>
                     <StatBar label="速度" value={player.attributes.speed} />
                     <StatBar label={['CB','S'].includes(player.position) ? "擒抱" : "接球"} value={['CB','S'].includes(player.position) ? player.attributes.tackling : player.attributes.catching} />
                   </>
                ) : (
                   <>
                     <StatBar label="力量" value={player.attributes.strength} />
                     <StatBar label={['OT','OG','C','TE'].includes(player.position) ? "阻挡" : "擒抱"} value={['OT','OG','C','TE'].includes(player.position) ? player.attributes.blocking : player.attributes.tackling} />
                   </>
                )}
                <StatBar label="潜力" value={player.attributes.potential} max={120} />
              </div>

              {player.starter && (
                <div className="absolute top-2 right-2" title="首发">
                   <div className="w-2 h-2 bg-green-500 rounded-full shadow-lg shadow-green-500/50"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderMatch = () => (
    <div className="h-full flex flex-col gap-4">
      {/* 记分牌 */}
      <div className="bg-black p-6 rounded-xl border border-gray-800 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/50 to-black/80 z-0"></div>
        <div className="relative z-10 grid grid-cols-3 items-center">
          <div className="text-center">
            <h3 className="text-gray-400 text-sm mb-1 uppercase tracking-widest">{userTeam?.name}</h3>
            <div className="text-6xl font-mono font-bold text-white">{matchScore.home}</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-bold text-red-500 mb-2">VS</div>
            <div className="px-3 py-1 bg-gray-800 rounded text-xs text-gray-300 inline-block">
              {isPlaying ? 'LIVE' : 'FINAL'}
            </div>
          </div>
          <div className="text-center">
            <h3 className="text-gray-400 text-sm mb-1 uppercase tracking-widest">{nextOpponent?.name}</h3>
            <div className="text-6xl font-mono font-bold text-white">{matchScore.away}</div>
          </div>
        </div>
      </div>

      {/* 比赛终端日志 */}
      <div className="flex-1 bg-gray-950 p-4 rounded-xl border border-gray-800 font-mono text-sm overflow-hidden flex flex-col shadow-inner">
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {matchLog.length === 0 && !isPlaying && (
            <div className="h-full flex flex-col items-center justify-center text-gray-600 gap-4">
              <Zap size={48} className="opacity-20" />
              <p>等待比赛信号连接...</p>
              <button 
                onClick={simulateMatch}
                className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white rounded font-bold transition-all shadow-lg shadow-green-900/20"
              >
                开始模拟
              </button>
            </div>
          )}
          {matchLog.map((log, idx) => (
            <div key={idx} className={`p-2 rounded border-l-2 animate-fade-in ${
              log.type === 'score' ? 'bg-green-900/20 border-green-500 text-green-200' :
              log.type === 'turnover' ? 'bg-red-900/20 border-red-500 text-red-200' :
              'border-gray-700 text-gray-300'
            }`}>
              <span className="text-gray-500 mr-3">[{log.time}]</span>
              <span>{log.message}</span>
            </div>
          ))}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* 赛后操作 */}
      {!isPlaying && matchLog.length > 0 && (
        <div className="flex justify-end">
          <button 
            onClick={nextWeek}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold flex items-center gap-2"
          >
            结束本周，进入下一轮 <ArrowUpCircle size={20} />
          </button>
        </div>
      )}
    </div>
  );

  if (!userTeam) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading Engine...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans selection:bg-blue-500 selection:text-white flex flex-col md:flex-row">
      {/* 侧边导航 */}
      <div className="w-full md:w-64 bg-black border-r border-gray-800 p-4 flex flex-col">
        <div className="mb-8 px-2 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <Hexagon className="text-white" size={20} />
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">Galactic<br/>Gridiron</h1>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${currentView === 'dashboard' ? 'bg-gray-800 text-white border border-gray-700' : 'text-gray-400 hover:bg-gray-800/50'}`}
          >
            <Activity size={18} /> 总览
          </button>
          <button 
            onClick={() => setCurrentView('roster')}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${currentView === 'roster' ? 'bg-gray-800 text-white border border-gray-700' : 'text-gray-400 hover:bg-gray-800/50'}`}
          >
            <Users size={18} /> 阵容 & DNA
          </button>
          <button 
            onClick={() => setCurrentView('match')}
            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${currentView === 'match' ? 'bg-gray-800 text-white border border-gray-700' : 'text-gray-400 hover:bg-gray-800/50'}`}
          >
            <Play size={18} /> 比赛模拟
          </button>
        </nav>

        <div className="mt-auto pt-4 border-t border-gray-800">
          <div className="px-4 py-2 text-xs text-gray-500">
            经理: User <br/>
            第 {week} 赛季 / {new Date().getFullYear() + 50}
          </div>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 h-screen overflow-hidden flex flex-col">
        <header className="bg-gray-900 border-b border-gray-800 p-4 flex justify-between items-center md:hidden">
          <span className="font-bold">Galactic Manager</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-grid-pattern">
          {currentView === 'dashboard' && renderDashboard()}
          {currentView === 'roster' && renderRoster()}
          {currentView === 'match' && renderMatch()}
        </main>
      </div>
    </div>
  );
};

export default App;