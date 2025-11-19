import React, { useState, useEffect, useCallback } from 'react';
import { INITIAL_PLAYER, LOCATIONS, DUNGEONS, JOBS, STAT_COST_MULTIPLIER, XP_SCALE_FACTOR } from './constants';
import { Player, View, CombatResult, Enemy, Item, StatType, Dungeon, DungeonResult, Job } from './types';
import { CharacterStats } from './components/CharacterStats';
import { Inventory } from './components/Inventory';
import { CombatView } from './components/CombatView';
import { OracleChat } from './components/OracleChat';
import { generateEnemy, generateDungeonEnemy, resolveCombat, getDerivedStats, generateArenaOpponent, generateShopItems } from './services/gameEngine';
import { getLocationFlavorText, getGladiatorTaunt } from './services/geminiService';
import { Sword, Map, Home, User, ShoppingBag, MessageSquare, Compass, Skull, AlertTriangle, ChevronRight, Trophy, Coins, Hammer, Timer, ShieldAlert, Zap } from 'lucide-react';
import { RARITY_COLORS } from './constants';

const App: React.FC = () => {
  const [player, setPlayer] = useState<Player>(INITIAL_PLAYER);
  const [view, setView] = useState<View>(View.Character);
  
  // Expedition/Combat State
  const [combatResult, setCombatResult] = useState<CombatResult | null>(null);
  const [flavorText, setFlavorText] = useState<string>("");
  const [isExploring, setIsExploring] = useState(false);
  
  // Dungeon State
  const [isDungeonActive, setIsDungeonActive] = useState(false);
  const [dungeonProgress, setDungeonProgress] = useState<{ floor: number, maxFloors: number, status: string } | null>(null);
  const [dungeonResult, setDungeonResult] = useState<DungeonResult | null>(null);

  // Arena State
  const [arenaOpponents, setArenaOpponents] = useState<(Enemy & { taunt?: string })[]>([]);
  const [arenaRank, setArenaRank] = useState(1200);

  // Shop State
  const [shopItems, setShopItems] = useState<Item[]>([]);

  // Job/Work State
  const [activeJob, setActiveJob] = useState<{ job: Job, endTime: number } | null>(null);

  const [showChat, setShowChat] = useState(false);

  // Load save
  useEffect(() => {
    const saved = localStorage.getItem('ludus_save_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPlayer(parsed);
        const savedShop = localStorage.getItem('ludus_shop_v1');
        if (savedShop) setShopItems(JSON.parse(savedShop));
        const savedJob = localStorage.getItem('ludus_job_v1');
        if (savedJob) setActiveJob(JSON.parse(savedJob));
      } catch (e) {
        console.error("Save file corrupted");
      }
    }
  }, []);

  // Auto save
  useEffect(() => {
    localStorage.setItem('ludus_save_v1', JSON.stringify(player));
    localStorage.setItem('ludus_shop_v1', JSON.stringify(shopItems));
    if(activeJob) localStorage.setItem('ludus_job_v1', JSON.stringify(activeJob));
    else localStorage.removeItem('ludus_job_v1');
  }, [player, shopItems, activeJob]);

  // Initialize Shop
  useEffect(() => {
      if (shopItems.length === 0) {
          setShopItems(generateShopItems(player.level));
      }
  }, []);

  // Regeneration Logic
  useEffect(() => {
    const interval = setInterval(() => {
      setPlayer(p => ({
        ...p,
        hp: isDungeonActive ? p.hp : Math.min(p.maxHp, p.hp + (p.maxHp * 0.05)), 
        energy: Math.min(p.maxEnergy, p.energy + 1)
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, [isDungeonActive]);

  // Job Timer Check
  useEffect(() => {
      if (!activeJob) return;
      
      const checkJob = setInterval(() => {
          if (Date.now() >= activeJob.endTime) {
              const job = activeJob.job;
              setPlayer(p => ({
                  ...p,
                  gold: p.gold + job.goldReward,
                  xp: p.xp + job.xpReward
              }));
              alert(`Job Complete: ${job.name}\nEarned ${job.goldReward}g and ${job.xpReward}xp!`);
              setActiveJob(null);
          }
      }, 1000);
      return () => clearInterval(checkJob);
  }, [activeJob]);

  // Refresh Arena Opponents
  useEffect(() => {
      if (view === View.Arena && arenaOpponents.length === 0) {
          refreshArena();
      }
  }, [view]);

  const refreshArena = async () => {
      const opps = [];
      for(let i=0; i<3; i++) {
          const enemy = generateArenaOpponent(player.level);
          opps.push(enemy);
      }
      const opponentsWithTaunts = await Promise.all(opps.map(async (o) => {
          const taunt = await getGladiatorTaunt(o.name);
          return { ...o, taunt };
      }));
      setArenaOpponents(opponentsWithTaunts);
  };

  const handleExpedition = async (loc: typeof LOCATIONS[0]) => {
    if (player.energy < loc.energyCost) {
      alert("Not enough energy!");
      return;
    }
    if (activeJob) {
        alert("You are currently working!");
        return;
    }

    setIsExploring(true);
    setPlayer(p => ({ ...p, energy: p.energy - loc.energyCost }));

    const flavor = await getLocationFlavorText(loc.name);
    setFlavorText(flavor);

    setTimeout(() => {
      const enemy = generateEnemy(randomInt(loc.minLevel, loc.minLevel + 2));
      const result = resolveCombat(player, enemy);
      applyCombatResult(result);
      setIsExploring(false);
    }, 1500);
  };

  const handleStartJob = (job: Job) => {
      if (activeJob) return;
      setActiveJob({
          job,
          endTime: Date.now() + (job.durationSeconds * 1000)
      });
  };

  const handleArenaFight = async (enemy: Enemy) => {
    if (player.energy < 5) { 
        alert("Not enough energy (Needs 5)");
        return;
    }
    if (activeJob) {
        alert("You are working!");
        return;
    }

    setIsExploring(true);
    setPlayer(p => ({ ...p, energy: p.energy - 5 }));

    setTimeout(() => {
        const result = resolveCombat(player, enemy);
        applyCombatResult(result);
        setArenaOpponents(prev => prev.filter(o => o.id !== enemy.id));
        setIsExploring(false);
        if (result.won) {
            setArenaRank(r => r - randomInt(10, 50));
        }
    }, 1000);
  };

  const applyCombatResult = (result: CombatResult) => {
      setPlayer(prev => {
        const newP = { ...prev };
        newP.hp = result.finalPlayerHp;

        if (result.won && result.rewards) {
          newP.gold += result.rewards.gold;
          newP.xp += result.rewards.xp;
          if (result.rewards.item) {
            if (newP.inventory.length < 20) {
                newP.inventory.push(result.rewards.item);
            }
          }
          if (newP.xp >= newP.xpToNext) {
             newP.level += 1;
             newP.xp -= newP.xpToNext;
             newP.xpToNext = Math.floor(newP.xpToNext * XP_SCALE_FACTOR);
             newP.maxHp += 10;
             newP.hp = newP.maxHp;
             newP.stats.strength += 1;
             newP.stats.constitution += 1;
          }
        }
        return newP;
      });
      setCombatResult(result);
  };

  const handleDungeonStart = async (dungeon: Dungeon) => {
    if (player.energy < dungeon.energyCost) {
        alert("Not enough energy");
        return;
    }
    if (activeJob) {
        alert("You are working!");
        return;
    }
    
    setIsDungeonActive(true);
    setDungeonResult(null);
    setPlayer(p => ({...p, energy: p.energy - dungeon.energyCost}));

    const flavor = await getLocationFlavorText(dungeon.name);
    setFlavorText(flavor);

    let currentHp = player.hp;
    let wonRun = true;
    const runRewards = { xp: 0, gold: 0, items: [] as Item[] };
    const runLog: string[] = [];
    let floorsCleared = 0;

    for (let floor = 1; floor <= dungeon.floors; floor++) {
       setDungeonProgress({ floor, maxFloors: dungeon.floors, status: `Approaching Floor ${floor}...` });
       await new Promise(r => setTimeout(r, 1500));

       const enemy = generateDungeonEnemy(dungeon.minLevel, floor);
       setDungeonProgress({ floor, maxFloors: dungeon.floors, status: `Fighting ${enemy.name}!` });

       const tempPlayer = { ...player, hp: currentHp };
       const result = resolveCombat(tempPlayer, enemy);
       
       await new Promise(r => setTimeout(r, 1000));

       if (result.won) {
           currentHp = result.finalPlayerHp;
           runRewards.xp += result.rewards?.xp || 0;
           runRewards.gold += result.rewards?.gold || 0;
           if (result.rewards?.item) runRewards.items.push(result.rewards.item);
           runLog.push(`Floor ${floor}: Defeated ${enemy.name}. HP Remaining: ${currentHp}`);
           floorsCleared = floor;
           
           const heal = Math.floor(player.maxHp * 0.1);
           if (floor < dungeon.floors) {
               currentHp = Math.min(player.maxHp, currentHp + heal);
               runLog.push(`Respite: Healed for ${heal} HP.`);
           }
       } else {
           wonRun = false;
           runLog.push(`Floor ${floor}: Defeated by ${enemy.name}. Run ended.`);
           currentHp = 0;
           break;
       }
    }

    setPlayer(prev => {
        const modifier = wonRun ? 1 : 0.5;
        const finalXp = Math.floor(runRewards.xp * modifier);
        const finalGold = Math.floor(runRewards.gold * modifier);
        
        let newP = { ...prev, hp: Math.max(0, currentHp), xp: prev.xp + finalXp, gold: prev.gold + finalGold };
        
        if (wonRun) {
            runRewards.items.forEach(item => {
                if (newP.inventory.length < 20) newP.inventory.push(item);
            });
        }

        if (newP.xp >= newP.xpToNext) {
             newP.level += 1;
             newP.xp -= newP.xpToNext;
             newP.xpToNext = Math.floor(newP.xpToNext * XP_SCALE_FACTOR);
             newP.maxHp += 10;
             newP.hp = newP.maxHp;
             newP.stats.strength += 1;
             newP.stats.constitution += 1;
        }
        
        return newP;
    });

    setDungeonResult({
        won: wonRun,
        dungeonName: dungeon.name,
        floorsCleared,
        totalFloors: dungeon.floors,
        rewards: {
            xp: Math.floor(runRewards.xp * (wonRun ? 1 : 0.5)),
            gold: Math.floor(runRewards.gold * (wonRun ? 1 : 0.5)),
            items: wonRun ? runRewards.items : []
        },
        log: runLog
    });
    
    setIsDungeonActive(false);
    setDungeonProgress(null);
  };

  const handleTrain = (stat: StatType) => {
      const cost = Math.floor(player.stats[stat] * STAT_COST_MULTIPLIER * 10);
      if (player.gold >= cost) {
          setPlayer(p => ({
              ...p,
              gold: p.gold - cost,
              stats: { ...p.stats, [stat]: p.stats[stat] + 1 },
              maxHp: stat === StatType.Constitution ? p.maxHp + 5 : p.maxHp
          }));
      }
  };

  const handleEquip = (item: Item) => {
    setPlayer(p => {
      const currentEquipped = p.equipment[item.type];
      const newInventory = p.inventory.filter(i => i.id !== item.id);
      if (currentEquipped) newInventory.push(currentEquipped);
      return {
        ...p,
        equipment: { ...p.equipment, [item.type]: item },
        inventory: newInventory
      };
    });
  };

  const handleSell = (item: Item) => {
      setPlayer(p => ({
          ...p,
          gold: p.gold + Math.floor(item.value / 2),
          inventory: p.inventory.filter(i => i.id !== item.id)
      }));
  };

  const handleBuy = (item: Item) => {
      if (player.gold >= item.value) {
          if (player.inventory.length >= 20) {
              alert("Inventory full!");
              return;
          }
          setPlayer(p => ({
              ...p,
              gold: p.gold - item.value,
              inventory: [...p.inventory, item]
          }));
          setShopItems(prev => prev.filter(i => i.id !== item.id));
      }
  };

  const refreshShop = () => {
      if (player.gold >= 50) {
          setPlayer(p => ({ ...p, gold: p.gold - 50 }));
          setShopItems(generateShopItems(player.level));
      }
  };

  const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  // --- UI COMPONENTS ---

  const NavButton = ({ viewName, icon: Icon, label }: { viewName: View, icon: any, label: string }) => (
    <button 
        onClick={() => setView(viewName)} 
        className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-all duration-200 ${
            view === viewName 
            ? 'text-roman-gold bg-gray-800 border border-roman-gold/50 shadow-[0_0_10px_rgba(212,175,55,0.2)]' 
            : 'text-gray-500 hover:text-gray-300 hover:bg-gray-900'
        }`}
    >
        <Icon size={24} strokeWidth={view === viewName ? 2.5 : 2} />
        <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] bg-fixed bg-roman-dark text-gray-200 font-sans">
      
      {/* Header */}
      <header className="h-16 bg-roman-panel border-b-2 border-roman-gold flex items-center px-6 justify-between z-20 shadow-lg relative">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-b from-roman-red to-red-900 p-2 rounded border border-roman-gold shadow-inner">
              <Sword className="text-white" size={20} />
          </div>
          <div className="flex flex-col">
              <h1 className="font-roman font-black text-xl text-roman-gold tracking-widest text-shadow-gold">LUDUS AI</h1>
              <span className="text-[10px] text-gray-400 uppercase tracking-[0.2em] -mt-1">Gladiator Rising</span>
          </div>
        </div>
        <div className="flex items-center gap-6 text-sm font-bold bg-black/40 px-4 py-1.5 rounded-full border border-gray-700">
            <span className="text-yellow-400 flex items-center gap-2"><Coins size={14} /> {player.gold}</span>
            <div className="w-px h-4 bg-gray-700"></div>
            <span className="text-blue-400 flex items-center gap-2"><Zap size={14} /> {player.energy}/{player.maxEnergy}</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative p-4 lg:p-6">
        
        {view === View.Character && <CharacterStats player={player} />}
        
        {view === View.Town && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full overflow-y-auto pb-20 custom-scrollbar pr-2">
                
                {/* Merchant */}
                <div className="bg-roman-panel p-5 rounded-xl border-2 border-roman-border shadow-xl">
                     <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                        <h2 className="font-roman text-xl text-roman-gold flex items-center gap-2">
                            <ShoppingBag size={20} /> Merchant
                        </h2>
                        <button onClick={refreshShop} className="text-xs text-gray-400 hover:text-white flex items-center gap-1 bg-gray-800 px-2 py-1 rounded hover:bg-gray-700 transition-colors">
                            <Coins size={12} /> Reroll (50g)
                        </button>
                     </div>
                     <div className="space-y-3">
                         {shopItems.map(item => (
                             <div key={item.id} className="flex justify-between items-center bg-gray-900 p-3 rounded border border-gray-800 hover:border-roman-gold/50 transition-colors group">
                                 <div className="flex items-center gap-3">
                                     <div className="w-10 h-10 bg-black rounded flex items-center justify-center text-2xl border border-gray-700">
                                         {item.icon}
                                     </div>
                                     <div>
                                        <div className={`text-sm font-bold ${RARITY_COLORS[item.rarity]}`}>{item.name}</div>
                                        <div className="text-[10px] text-gray-500 uppercase">{item.type} • Lvl {item.levelReq}</div>
                                     </div>
                                 </div>
                                 <button 
                                    onClick={() => handleBuy(item)}
                                    disabled={player.gold < item.value}
                                    className="px-3 py-1.5 bg-green-900/50 hover:bg-green-800 text-green-100 text-xs font-bold rounded border border-green-900 disabled:opacity-50 disabled:cursor-not-allowed"
                                 >
                                     {item.value}g
                                 </button>
                             </div>
                         ))}
                         {shopItems.length === 0 && <div className="text-center text-gray-500 text-sm py-8 italic">"Come back later, gladiator."</div>}
                     </div>
                </div>

                {/* Jobs Board */}
                <div className="bg-roman-panel p-5 rounded-xl border-2 border-roman-border shadow-xl">
                    <h2 className="font-roman text-xl text-roman-gold mb-4 border-b border-gray-700 pb-2 flex items-center gap-2">
                        <Hammer size={20} /> Job Board
                    </h2>
                    
                    {activeJob ? (
                        <div className="bg-gray-900 p-6 rounded-lg text-center border-2 border-dashed border-roman-gold animate-pulse-slow relative overflow-hidden">
                            <div className="absolute inset-0 bg-roman-gold/5 z-0"></div>
                            <div className="relative z-10">
                                <h3 className="text-white font-bold mb-2 text-lg">Working: {activeJob.job.name}</h3>
                                <div className="text-4xl mb-4 animate-bounce">🔨</div>
                                <p className="text-gray-400 text-sm mb-4 bg-black/50 inline-block px-3 py-1 rounded">Returning in <span className="text-white font-mono">{Math.max(0, Math.ceil((activeJob.endTime - Date.now()) / 1000))}s</span></p>
                                <div className="text-yellow-400 text-sm font-bold">Reward: {activeJob.job.goldReward}g</div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {JOBS.map(job => (
                                <div key={job.id} className="bg-gray-900 p-3 rounded border border-gray-800 flex justify-between items-center group hover:bg-gray-800 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-xl border border-gray-700">
                                            {job.icon}
                                        </div>
                                        <div>
                                            <div className="font-bold text-sm text-gray-200">{job.name}</div>
                                            <div className="text-[10px] text-gray-500 flex gap-2 items-center mt-0.5">
                                                <span className="flex items-center gap-1 bg-black/30 px-1.5 rounded"><Timer size={10}/> {job.durationSeconds}s</span>
                                                <span className="text-yellow-500 font-bold">{job.goldReward}g</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleStartJob(job)}
                                        disabled={player.level < job.minLevel}
                                        className="px-4 py-1.5 bg-blue-900/50 hover:bg-blue-800 text-blue-100 text-xs font-bold rounded border border-blue-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    >
                                        Work
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Training */}
                <div className="bg-roman-panel p-5 rounded-xl border-2 border-roman-border shadow-xl">
                    <h2 className="font-roman text-xl text-roman-gold mb-4 border-b border-gray-700 pb-2 flex items-center gap-2">
                        <User size={20} /> Ludus Training
                    </h2>
                    <div className="space-y-2">
                        {Object.values(StatType).map(stat => {
                            const cost = Math.floor(player.stats[stat] * STAT_COST_MULTIPLIER * 10);
                            return (
                                <div key={stat} className="flex justify-between items-center bg-gray-900 p-2.5 rounded border border-gray-800 hover:border-gray-600 transition-colors">
                                    <span className="text-sm font-medium text-gray-300">{stat} <span className="text-gray-600 text-xs ml-1">({player.stats[stat]})</span></span>
                                    <button 
                                        onClick={() => handleTrain(stat)}
                                        disabled={player.gold < cost}
                                        className="px-3 py-1 bg-roman-gold text-black text-xs font-bold rounded shadow-sm hover:bg-yellow-400 disabled:opacity-50 disabled:bg-gray-700 disabled:text-gray-500 transition-all"
                                    >
                                        {cost}g
                                    </button>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Inventory */}
                <div className="lg:col-span-3 mt-4">
                    <Inventory player={player} onEquip={handleEquip} onSell={handleSell} />
                </div>
            </div>
        )}
        
        {view === View.Expedition && (
           <div className="max-w-3xl mx-auto h-full overflow-y-auto pb-20 pr-2 custom-scrollbar">
               <div className="text-center mb-8">
                 <h2 className="font-roman text-3xl text-roman-gold font-bold text-shadow-gold">Expedition Map</h2>
                 <div className="h-1 w-24 bg-roman-gold mx-auto mt-2 rounded-full"></div>
               </div>
               
               {isExploring ? (
                   <div className="flex flex-col items-center justify-center py-20 bg-black/40 rounded-xl border border-gray-800">
                       <div className="relative">
                          <Compass size={80} className="text-roman-gold mb-6 animate-spin-slow opacity-80" />
                          <div className="absolute inset-0 bg-roman-gold/20 blur-xl rounded-full animate-pulse"></div>
                       </div>
                       <h3 className="text-2xl font-roman text-white tracking-wider mb-2">Exploring...</h3>
                       {flavorText && <p className="mt-4 text-gray-400 italic max-w-md text-center font-serif border-l-2 border-roman-gold pl-4">"{flavorText}"</p>}
                   </div>
               ) : (
                <div className="grid gap-4">
                    {LOCATIONS.map(loc => (
                        <div key={loc.id} className="group bg-roman-panel rounded-xl border-2 border-gray-700 hover:border-roman-gold transition-all duration-300 relative overflow-hidden shadow-lg hover:shadow-roman-gold/10 hover:scale-[1.01]">
                            {/* Background Image Placeholder Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-r from-black via-gray-900 to-gray-800 opacity-90 group-hover:opacity-100 transition-opacity"></div>
                            
                            <div className="relative z-10 p-6 flex justify-between items-center">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-black/50 rounded-lg border border-gray-600 group-hover:border-roman-gold transition-colors">
                                        <Map className="text-gray-400 group-hover:text-roman-gold" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-roman font-bold text-xl text-white group-hover:text-roman-gold transition-colors">{loc.name}</h3>
                                        <div className="flex gap-3 mt-1 text-xs text-gray-400">
                                            <span className="bg-gray-800 px-2 py-0.5 rounded text-gray-300">Lvl {loc.minLevel}+</span>
                                            <span className="text-blue-400 font-bold">-{loc.energyCost} Energy</span>
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleExpedition(loc)}
                                    className="px-6 py-2 bg-roman-red hover:bg-red-700 text-white font-bold rounded border-b-4 border-red-900 active:border-b-0 active:translate-y-1 transition-all shadow-lg"
                                >
                                    Explore
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
               )}
           </div>
        )}

        {view === View.Arena && (
            <div className="max-w-5xl mx-auto h-full overflow-y-auto pb-20 custom-scrollbar pr-2">
                 <div className="text-center mb-10">
                    <h2 className="font-roman text-4xl text-roman-gold font-bold drop-shadow-lg mb-2">THE COLOSSEUM</h2>
                    <div className="inline-flex items-center gap-2 bg-black/50 px-4 py-2 rounded-full border border-gray-700">
                         <span className="text-gray-400 text-sm uppercase tracking-widest">Current Rank</span>
                         <span className="text-white font-bold text-xl">#{arenaRank}</span>
                    </div>
                 </div>

                 {isExploring ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Sword size={80} className="text-red-500 mb-6 animate-bounce" />
                        <h3 className="text-2xl font-roman text-white">Entering the Arena...</h3>
                    </div>
                 ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {arenaOpponents.map((opp, idx) => (
                            <div key={opp.id} className="bg-roman-panel p-6 rounded-xl border-2 border-gray-700 hover:border-red-500 transition-all duration-300 flex flex-col items-center text-center relative group shadow-xl">
                                <div className="absolute top-3 right-3 text-gray-600 font-roman font-bold text-4xl opacity-20 group-hover:opacity-40">{idx + 1}</div>
                                
                                <div className="w-24 h-24 bg-gradient-to-b from-gray-800 to-black rounded-full flex items-center justify-center border-4 border-red-900 mb-4 shadow-[0_0_15px_rgba(127,29,29,0.5)] group-hover:scale-110 transition-transform">
                                    <Skull size={40} className="text-red-500" />
                                </div>
                                
                                <h3 className="font-roman font-bold text-xl text-white mb-1 tracking-wide">{opp.name}</h3>
                                <span className="text-xs font-bold text-red-400 uppercase tracking-wider mb-4">Lvl {opp.level} Gladiator</span>
                                
                                <div className="bg-black/40 p-3 rounded border-l-2 border-red-900 w-full mb-6 min-h-[60px] flex items-center justify-center">
                                    <p className="text-xs italic text-gray-400 font-serif">"{opp.taunt || 'I will break you.'}"</p>
                                </div>
                                
                                <div className="mt-auto w-full space-y-3">
                                    <div className="flex justify-center gap-4 text-xs text-gray-500 bg-gray-900/50 py-2 rounded">
                                        <span className="flex items-center gap-1"><Trophy size={12} className="text-yellow-600"/> ~{opp.level * 10} Rank</span>
                                        <span className="flex items-center gap-1"><Coins size={12} className="text-yellow-400"/> {opp.goldReward}g</span>
                                    </div>
                                    <button 
                                        onClick={() => handleArenaFight(opp)}
                                        className="w-full py-2.5 bg-gradient-to-r from-roman-gold to-yellow-600 hover:from-yellow-400 hover:to-yellow-600 text-black font-black uppercase tracking-widest rounded shadow-lg transform active:scale-95 transition-all"
                                    >
                                        Challenge
                                    </button>
                                </div>
                            </div>
                        ))}
                        {arenaOpponents.length === 0 && (
                             <div className="col-span-3 text-center py-12 border-2 border-dashed border-gray-800 rounded-xl">
                                 <p className="text-gray-500 mb-4">The sands are empty.</p>
                                 <button onClick={refreshArena} className="text-roman-gold underline hover:text-white">Call for Opponents</button>
                             </div>
                        )}
                    </div>
                 )}
            </div>
        )}

        {view === View.Dungeon && (
            <div className="max-w-3xl mx-auto h-full overflow-y-auto pb-20 custom-scrollbar pr-2">
                <div className="text-center mb-8">
                    <h2 className="font-roman text-3xl text-red-600 font-bold text-shadow">Deep Dungeons</h2>
                    <p className="text-gray-500 text-sm mt-1">High risk, legendary rewards</p>
                </div>

                {isDungeonActive ? (
                     <div className="text-center py-12 bg-black/30 rounded-xl border-2 border-red-900/50 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-red-900 animate-pulse"></div>
                        
                        <Skull size={64} className="mx-auto text-red-600 mb-6 animate-pulse" />
                        <h3 className="text-2xl font-roman text-white mb-2 tracking-widest">DUNGEON IN PROGRESS</h3>
                        <p className="text-roman-gold text-lg mb-8 animate-pulse">
                            {dungeonProgress?.status}
                        </p>

                        <div className="max-w-md mx-auto px-8">
                            <div className="flex justify-between text-xs text-gray-400 mb-2 uppercase tracking-wider">
                                <span>Entrance</span>
                                <span>Floor {dungeonProgress?.floor} / {dungeonProgress?.maxFloors}</span>
                                <span>Boss</span>
                            </div>
                            <div className="w-full h-4 bg-gray-800 rounded-full overflow-hidden border border-gray-600 shadow-inner">
                                <div 
                                    className="h-full bg-gradient-to-r from-red-900 via-red-600 to-red-500 transition-all duration-500 ease-linear shadow-[0_0_10px_rgba(220,38,38,0.5)]" 
                                    style={{ width: `${(dungeonProgress ? (dungeonProgress.floor / dungeonProgress.maxFloors) * 100 : 0)}%` }}
                                ></div>
                            </div>
                        </div>

                        {flavorText && <p className="mt-10 text-gray-400 italic max-w-md mx-auto font-serif border-t border-red-900/30 pt-4">"{flavorText}"</p>}
                     </div>
                ) : (
                    <div className="grid gap-4">
                        {DUNGEONS.map(dungeon => (
                            <div key={dungeon.id} className="group bg-roman-panel p-0 rounded-xl border-2 border-gray-700 hover:border-purple-500 transition-all relative overflow-hidden shadow-lg">
                                <div className="absolute top-0 left-0 w-1 h-full bg-purple-900 group-hover:bg-purple-500 transition-colors"></div>
                                
                                <div className="p-5 pl-8">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="font-roman font-bold text-xl text-white group-hover:text-purple-400 transition-colors">{dungeon.name}</h3>
                                            <span className="text-[10px] bg-black/40 px-2 py-1 rounded text-gray-400 border border-gray-700 mt-1 inline-block">
                                                Recommended Lvl {dungeon.minLevel}+
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <p className="text-sm text-gray-400 mb-6 font-serif italic border-l-2 border-gray-700 pl-3">{dungeon.description}</p>
                                    
                                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-800">
                                        <div className="text-xs text-gray-500 flex gap-4">
                                            <span className="flex items-center gap-1"><ShieldAlert size={12}/> {dungeon.floors} Floors</span>
                                            <span className="flex items-center gap-1 text-blue-400"><Zap size={12}/> {dungeon.energyCost} Energy</span>
                                        </div>
                                        <button 
                                            onClick={() => handleDungeonStart(dungeon)}
                                            disabled={player.level < dungeon.minLevel}
                                            className="px-5 py-2 bg-purple-900/80 hover:bg-purple-700 text-white font-bold rounded border border-purple-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 transition-colors shadow-lg"
                                        >
                                            Enter Darkness <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}

      </main>

      {/* Bottom Nav */}
      <nav className="h-20 bg-roman-panel border-t-2 border-roman-gold flex justify-around items-center z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.5)] pb-2">
        <NavButton viewName={View.Character} icon={User} label="Hero" />
        <NavButton viewName={View.Town} icon={Home} label="Town" />
        <NavButton viewName={View.Expedition} icon={Map} label="Explore" />
        <NavButton viewName={View.Dungeon} icon={Skull} label="Dungeon" />
        <NavButton viewName={View.Arena} icon={Sword} label="Arena" />
      </nav>

      {/* Floating Chat Button */}
      <button 
        onClick={() => setShowChat(!showChat)}
        className="fixed bottom-24 right-4 p-4 bg-roman-gold text-black rounded-full shadow-lg hover:bg-yellow-400 hover:scale-110 transition-all z-40 border-2 border-white/20"
      >
        <MessageSquare size={24} fill="black" />
      </button>

      {/* Combat Modal */}
      {combatResult && (
          <CombatView 
            result={combatResult} 
            player={player} 
            onClose={() => setCombatResult(null)} 
          />
      )}

      {/* Dungeon Result Modal */}
      {dungeonResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-300">
              <div className="w-full max-w-lg bg-roman-panel border-2 border-roman-gold rounded-lg shadow-2xl p-8 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 pointer-events-none"></div>
                  
                  <div className="relative z-10 text-center mb-8">
                      {dungeonResult.won ? (
                          <div className="inline-block p-4 rounded-full bg-yellow-900/30 border-2 border-yellow-500 mb-4 shadow-[0_0_30px_rgba(234,179,8,0.3)]">
                            <Trophy size={64} className="text-yellow-400" />
                          </div>
                      ) : (
                          <div className="inline-block p-4 rounded-full bg-red-900/30 border-2 border-red-500 mb-4">
                             <Skull size={64} className="text-red-500" />
                          </div>
                      )}
                      <h2 className="text-3xl font-roman font-black text-white mb-1 tracking-widest uppercase">
                          {dungeonResult.won ? 'Conquered!' : 'Slaughtered'}
                      </h2>
                      <p className="text-gray-400 text-lg">{dungeonResult.dungeonName}</p>
                      <div className="mt-4 inline-block bg-gray-900 px-4 py-1 rounded border border-gray-700">
                        <p className="text-sm text-gray-300">Cleared Floor {dungeonResult.floorsCleared} / {dungeonResult.totalFloors}</p>
                      </div>
                  </div>

                  <div className="relative z-10 bg-black/50 rounded-lg p-4 mb-6 border border-gray-800 max-h-40 overflow-y-auto text-xs font-mono text-gray-400 custom-scrollbar shadow-inner">
                      {dungeonResult.log.map((l, i) => (
                          <div key={i} className="mb-1.5 border-b border-gray-800/50 pb-1 last:border-0">{l}</div>
                      ))}
                  </div>

                  <div className="relative z-10 grid grid-cols-3 gap-4 mb-8">
                      <div className="bg-gray-900/80 p-3 rounded border border-gray-700 text-center">
                          <span className="block text-gray-500 text-[10px] uppercase">Gold</span>
                          <span className="text-yellow-400 font-bold text-lg">+{dungeonResult.rewards.gold}</span>
                      </div>
                      <div className="bg-gray-900/80 p-3 rounded border border-gray-700 text-center">
                          <span className="block text-gray-500 text-[10px] uppercase">XP</span>
                          <span className="text-blue-400 font-bold text-lg">+{dungeonResult.rewards.xp}</span>
                      </div>
                      <div className="bg-gray-900/80 p-3 rounded border border-gray-700 text-center">
                          <span className="block text-gray-500 text-[10px] uppercase">Loot</span>
                          <span className="text-purple-400 font-bold text-lg">{dungeonResult.rewards.items.length}</span>
                      </div>
                  </div>

                  <button 
                    onClick={() => setDungeonResult(null)}
                    className="relative z-10 w-full py-4 bg-roman-gold hover:bg-yellow-500 text-black font-black uppercase tracking-[0.2em] rounded shadow-lg transition-transform active:scale-95"
                  >
                      Surface
                  </button>
              </div>
          </div>
      )}

      <OracleChat isOpen={showChat} onClose={() => setShowChat(false)} />

    </div>
  );
};

export default App;