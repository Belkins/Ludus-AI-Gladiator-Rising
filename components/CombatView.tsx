import React, { useState, useEffect, useRef } from 'react';
import { CombatResult, Player } from '../types';
import { analyzeCombatLoss, narrateBattle } from '../services/geminiService';
import { Brain, Share2, RefreshCw, FastForward, User, Skull, Sword } from 'lucide-react';

interface Props {
  result: CombatResult;
  player: Player;
  onClose: () => void;
}

export const CombatView: React.FC<Props> = ({ result, player, onClose }) => {
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [aiNarration, setAiNarration] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  
  // Playback State
  const [currentRound, setCurrentRound] = useState(0);
  const [displayedLog, setDisplayedLog] = useState<any[]>([]);
  const [visualHp, setVisualHp] = useState({ player: player.hp, enemy: result.enemyMaxHp });
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(600); 
  const [combatFinished, setCombatFinished] = useState(false);

  const logContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll log
  useEffect(() => {
    if (logContainerRef.current) {
        logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [displayedLog]);

  // Playback Logic
  useEffect(() => {
      let timer: ReturnType<typeof setTimeout>;

      if (isAutoPlaying && currentRound < result.log.length) {
          timer = setTimeout(() => {
              const entry = result.log[currentRound];
              setDisplayedLog(prev => [...prev, entry]);
              
              if (entry.currentPlayerHp !== undefined) setVisualHp(prev => ({ ...prev, player: entry.currentPlayerHp! }));
              if (entry.currentEnemyHp !== undefined) setVisualHp(prev => ({ ...prev, enemy: entry.currentEnemyHp! }));

              setCurrentRound(prev => prev + 1);
          }, playbackSpeed);
      } else if (currentRound >= result.log.length) {
          setCombatFinished(true);
          setVisualHp({ player: result.finalPlayerHp, enemy: result.won ? 0 : (result.log[result.log.length-1]?.currentEnemyHp || 0) });
      }

      return () => clearTimeout(timer);
  }, [currentRound, isAutoPlaying, result.log, playbackSpeed]);

  const skipPlayback = () => {
      setIsAutoPlaying(false);
      setDisplayedLog(result.log);
      setVisualHp({ 
          player: result.finalPlayerHp, 
          enemy: result.won ? 0 : (result.log[result.log.length-1]?.currentEnemyHp || 0) 
      });
      setCurrentRound(result.log.length);
      setCombatFinished(true);
  };

  const handleAnalyze = async () => {
    setIsThinking(true);
    const advice = await analyzeCombatLoss(result, player.stats);
    setAiAdvice(advice);
    setIsThinking(false);
  };

  const handleNarrate = async () => {
      setIsThinking(true);
      const narration = await narrateBattle(result.log.map(l => l.message), result.won ? player.name : result.enemyName, result.won ? result.enemyName : player.name);
      setAiNarration(narration);
      setIsThinking(false);
  }

  const lastLog = displayedLog[displayedLog.length-1];
  const isPlayerHit = lastLog?.type === 'enemyHit';
  const isEnemyHit = lastLog?.type === 'playerHit' || lastLog?.type === 'crit';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-roman-panel border-4 border-roman-border outline outline-2 outline-roman-gold rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative">
        
        {/* Decorative Corners */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-roman-gold"></div>
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-roman-gold"></div>
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-roman-gold"></div>
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-roman-gold"></div>

        {/* Visual Combat Area */}
        <div className="h-64 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-800 via-gray-900 to-black relative border-b-2 border-roman-gold p-6 flex justify-between items-center">
            
            {/* Player Visual */}
            <div className={`flex flex-col items-center w-1/3 transition-transform duration-100 ${isPlayerHit ? 'translate-x-[-10px] rotate-[-2deg] brightness-150' : ''}`}>
                <div className={`w-24 h-24 rounded-full border-4 border-blue-900 shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center justify-center bg-blue-950 mb-3 relative`}>
                    <User size={48} className="text-blue-400" />
                    {/* Damage Indicator */}
                    {isPlayerHit && (
                      <div className="absolute -top-4 -right-4 text-3xl font-bold text-red-500 animate-bounce drop-shadow-lg">-{lastLog.damage}</div>
                    )}
                </div>
                <div className="w-full bg-gray-900 h-4 rounded-full overflow-hidden border border-gray-600 shadow-inner relative">
                    <div 
                        className="h-full bg-gradient-to-r from-blue-800 to-blue-500 transition-all duration-300 ease-out"
                        style={{ width: `${(visualHp.player / player.maxHp) * 100}%` }}
                    ></div>
                </div>
                <span className="text-xs mt-2 font-mono text-blue-300/80">{Math.max(0, visualHp.player)} / {player.maxHp}</span>
                <span className="text-lg font-roman font-bold text-blue-200 tracking-wider mt-1">{player.name}</span>
            </div>

            {/* VS Badge */}
            <div className="text-center z-10 -mt-8">
                <div className="text-5xl font-roman text-roman-gold font-black drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]">VS</div>
                <div className="bg-black/50 px-3 py-1 rounded-full border border-gray-700 text-xs text-gray-400 mt-2 font-mono">
                    Rnd {displayedLog.length > 0 ? displayedLog[displayedLog.length-1]?.round : 0}
                </div>
            </div>

            {/* Enemy Visual */}
             <div className={`flex flex-col items-center w-1/3 transition-transform duration-100 ${isEnemyHit ? 'translate-x-[10px] rotate-[2deg] brightness-150' : ''}`}>
                <div className="w-24 h-24 rounded-full border-4 border-red-900 shadow-[0_0_20px_rgba(185,28,28,0.3)] flex items-center justify-center bg-red-950 mb-3 relative">
                    <Skull size={48} className="text-red-500" />
                    {isEnemyHit && (
                      <div className="absolute -top-4 -left-4 text-4xl font-bold text-yellow-500 animate-bounce drop-shadow-lg">
                         {lastLog.type === 'crit' ? 'CRIT ' : ''}-{lastLog.damage}
                      </div>
                    )}
                </div>
                <div className="w-full bg-gray-900 h-4 rounded-full overflow-hidden border border-gray-600 shadow-inner relative">
                    <div 
                        className="h-full bg-gradient-to-r from-red-800 to-red-500 transition-all duration-300 ease-out"
                        style={{ width: `${(visualHp.enemy / result.enemyMaxHp) * 100}%` }}
                    ></div>
                </div>
                <span className="text-xs mt-2 font-mono text-red-300/80">{Math.max(0, visualHp.enemy)} / {result.enemyMaxHp}</span>
                <span className="text-lg font-roman font-bold text-red-200 tracking-wider mt-1">{result.enemyName}</span>
            </div>
        </div>

        {/* Status Bar */}
        <div className={`p-3 text-center flex justify-between items-center px-6 border-b border-gray-800 shadow-lg z-10 ${combatFinished ? (result.won ? 'bg-gradient-to-r from-green-900/90 to-green-900/50' : 'bg-gradient-to-r from-red-900/90 to-red-900/50') : 'bg-gray-900'}`}>
          {!combatFinished ? (
              <div className="flex items-center gap-3 text-roman-gold animate-pulse">
                  <Sword size={16} />
                  <span className="font-roman text-sm tracking-widest">COMBAT IN PROGRESS...</span>
              </div>
          ) : (
              <h2 className="text-2xl font-roman font-bold text-white tracking-[0.2em] drop-shadow-md">
                {result.won ? 'VICTORY' : 'DEFEAT'}
              </h2>
          )}

          {!combatFinished && (
              <button onClick={skipPlayback} className="px-3 py-1 bg-gray-800 rounded border border-gray-600 hover:bg-gray-700 text-gray-300 text-xs flex items-center gap-1 transition-colors">
                  <FastForward size={12} /> Skip
              </button>
          )}
          
          {combatFinished && result.won && result.rewards && (
             <div className="flex gap-4 text-sm items-center bg-black/30 px-4 py-1 rounded-full border border-white/10">
                 <span className="text-yellow-400 font-bold drop-shadow-sm">+{result.rewards.gold} <span className="text-xs text-yellow-600">GLD</span></span>
                 <span className="text-blue-400 font-bold drop-shadow-sm">+{result.rewards.xp} <span className="text-xs text-blue-600">XP</span></span>
                 {result.rewards.item && <span className="text-purple-400 font-bold animate-pulse">Item Looted!</span>}
             </div>
          )}
        </div>

        {/* Combat Log */}
        <div 
            ref={logContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-2 bg-black/80 font-mono text-sm shadow-inner min-h-[200px] border-b border-gray-800"
        >
          {displayedLog.map((entry, i) => (
            <div key={i} className={`
              py-2 px-3 rounded border-l-2 
              ${entry.type === 'crit' ? 'bg-yellow-900/10 border-yellow-500 text-yellow-200' : ''}
              ${entry.type === 'playerHit' ? 'bg-green-900/10 border-green-600 text-green-300' : ''}
              ${entry.type === 'enemyHit' ? 'bg-red-900/10 border-red-600 text-red-300' : ''}
              ${entry.type === 'info' ? 'border-gray-600 text-gray-500' : ''}
            `}>
              <span className="text-gray-600 mr-3 text-xs">[{entry.round.toString().padStart(2, '0')}]</span>
              {entry.message}
            </div>
          ))}
        </div>

        {/* AI & Controls */}
        {combatFinished && (
            <div className="bg-roman-panel p-4">
                 {/* AI Features */}
                <div className="flex justify-around mb-4">
                    <button 
                        onClick={handleNarrate}
                        disabled={isThinking || !!aiNarration}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded border border-gray-600 text-xs uppercase tracking-wide disabled:opacity-50 transition-colors"
                    >
                        <Share2 size={14} />
                        {isThinking ? 'Scribing...' : 'Scribe Battle Log'}
                    </button>
                    
                    {!result.won && (
                        <button 
                        onClick={handleAnalyze}
                        disabled={isThinking || !!aiAdvice}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-900/30 hover:bg-blue-900/50 text-blue-300 rounded border border-blue-800 text-xs uppercase tracking-wide disabled:opacity-50 transition-colors"
                    >
                        <Brain size={14} />
                        Consult Tactics
                    </button>
                    )}
                </div>

                {/* AI Output */}
                {(aiNarration || aiAdvice) && (
                    <div className="mb-4 p-4 bg-black/40 rounded border border-roman-gold/30 relative">
                       <div className="absolute -top-2 left-4 bg-roman-panel px-2 text-[10px] text-roman-gold border border-roman-gold/30">THE CHRONICLES</div>
                       {aiNarration && <p className="text-gray-300 italic text-sm font-serif mb-2">"{aiNarration}"</p>}
                       {aiAdvice && <p className="text-blue-300 text-sm"><strong className="text-blue-500">Oracle:</strong> {aiAdvice}</p>}
                    </div>
                )}

                {/* Close Button */}
                <button 
                    onClick={onClose}
                    className="w-full py-3 bg-roman-gold hover:bg-yellow-500 text-black font-bold text-lg font-roman uppercase tracking-widest rounded shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:shadow-[0_0_25px_rgba(212,175,55,0.6)] transition-all flex items-center justify-center gap-2 transform active:scale-[0.99]"
                >
                    <RefreshCw size={20} /> Return to Arena
                </button>
            </div>
        )}
      </div>
    </div>
  );
};