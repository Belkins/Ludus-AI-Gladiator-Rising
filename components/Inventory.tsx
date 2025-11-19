import React from 'react';
import { Player, Item, SlotType, Rarity } from '../types';
import { RARITY_COLORS } from '../constants';
import { Trash2, Shield } from 'lucide-react';

interface Props {
  player: Player;
  onEquip: (item: Item) => void;
  onSell: (item: Item) => void;
}

export const Inventory: React.FC<Props> = ({ player, onEquip, onSell }) => {
  return (
    <div className="bg-roman-panel p-6 rounded-xl border-2 border-roman-border h-full overflow-hidden flex flex-col">
      <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
        <h3 className="text-xl font-roman text-roman-gold flex items-center gap-2">
          <div className="w-2 h-8 bg-roman-red mr-2"></div>
          Inventory <span className="text-sm text-gray-500 font-sans ml-2">({player.inventory.length} / 20)</span>
        </h3>
      </div>
      
      {player.inventory.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-600 border-2 border-dashed border-gray-800 rounded-xl bg-black/20">
           <div className="mb-4 text-4xl opacity-20">🎒</div>
           <p className="text-lg font-roman">Your sack is empty.</p>
           <p className="text-xs">Defeat enemies to earn loot.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pr-2 custom-scrollbar pb-20">
          {player.inventory.map((item) => (
            <div key={item.id} className="bg-gray-900/80 p-3 rounded-lg border border-gray-700 hover:border-roman-gold transition-all group relative overflow-hidden shadow-md hover:shadow-lg hover:shadow-black/50">
              
              {/* Rarity Glow */}
              <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-white/5 to-transparent rounded-tr-lg pointer-events-none`}></div>
              
              <div className="flex gap-3">
                {/* Icon Box */}
                <div className="w-14 h-14 bg-black/50 rounded-lg border border-gray-600 flex items-center justify-center text-3xl shrink-0 shadow-inner">
                  {item.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h4 className={`font-bold text-sm truncate ${RARITY_COLORS[item.rarity]}`}>{item.name}</h4>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-1">{item.type} • Lvl {item.levelReq}</p>
                  
                  {/* Mini Stats */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {item.damageMin && <span className="px-1.5 py-0.5 bg-red-900/30 text-red-300 text-[10px] rounded border border-red-900/50">Dmg {item.damageMin}</span>}
                    {item.armor && <span className="px-1.5 py-0.5 bg-blue-900/30 text-blue-300 text-[10px] rounded border border-blue-900/50">AC {item.armor}</span>}
                  </div>
                </div>
              </div>

              {/* Actions Overlay - Always visible on mobile, hover on desktop if preferred, but keeping buttons visible is better for UX */}
              <div className="flex gap-2 mt-3 pt-2 border-t border-gray-800">
                <button 
                  onClick={() => onEquip(item)}
                  disabled={player.level < item.levelReq}
                  className="flex-1 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                >
                  <Shield size={12} /> Equip
                </button>
                <button 
                  onClick={() => onSell(item)}
                  className="px-3 py-1.5 bg-roman-red/10 hover:bg-roman-red hover:text-white text-roman-red text-xs font-bold rounded border border-roman-red/30 hover:border-transparent transition-all flex items-center justify-center gap-1"
                >
                   Sell {Math.floor(item.value / 2)}g
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};