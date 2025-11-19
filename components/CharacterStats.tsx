import React from 'react';
import { Player, StatType, Stats, SlotType, Rarity } from '../types';
import { Shield, Sword, Heart, Zap, Award, User, Brain, MessageCircle } from 'lucide-react';
import { RARITY_COLORS } from '../constants';

interface Props {
  player: Player;
}

const StatRow = ({ label, value, icon: Icon, color, canTrain }: { label: string, value: number, icon: any, color: string, canTrain?: boolean }) => (
  <div className="flex items-center justify-between mb-3 p-3 bg-black/40 rounded border border-roman-border hover:border-roman-gold/30 transition-colors group">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded bg-gray-900/80 ${color}`}>
        <Icon size={18} />
      </div>
      <span className="text-gray-300 font-medium tracking-wide">{label}</span>
    </div>
    <span className="font-roman font-bold text-xl text-gray-100">{value}</span>
  </div>
);

const EquipmentSlot = ({ slot, item }: { slot: string, item: any }) => {
  const rarityColor = item ? RARITY_COLORS[item.rarity] : 'text-gray-600';
  const borderColor = item ? 'border-roman-gold/50' : 'border-gray-800';
  const bgGradient = item ? 'bg-gradient-to-br from-gray-800 to-gray-900' : 'bg-black/40';

  return (
    <div className={`aspect-square rounded-lg border-2 ${borderColor} ${bgGradient} relative group transition-all hover:scale-105 hover:border-roman-gold hover:shadow-lg hover:shadow-black/50 flex flex-col items-center justify-center`}>
       {item ? (
         <>
          <span className="text-3xl drop-shadow-md filter">{item.icon}</span>
          <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 rounded z-10">
             <span className={`text-[10px] font-bold uppercase ${rarityColor} text-center mb-1`}>{item.rarity}</span>
             <span className="text-xs text-center font-medium text-white leading-tight">{item.name}</span>
             <div className="mt-2 text-[10px] text-gray-400 grid grid-cols-1 gap-0.5">
                {item.damageMin && <span>Dmg: {item.damageMin}-{item.damageMax}</span>}
                {item.armor && <span>Armor: {item.armor}</span>}
                {Object.entries(item.stats).map(([k, v]) => (
                   <span key={k}>+{v} {k.substring(0,3)}</span>
                ))}
             </div>
          </div>
          {/* Rarity Dot */}
          <div className={`absolute top-1 right-1 w-2 h-2 rounded-full ${rarityColor.replace('text-', 'bg-')}`}></div>
         </>
       ) : (
         <div className="flex flex-col items-center opacity-30">
            <span className="text-xs font-bold uppercase tracking-widest">{slot.substring(0,3)}</span>
         </div>
       )}
    </div>
  );
}

export const CharacterStats: React.FC<Props> = ({ player }) => {
  const xpPercent = Math.min(100, (player.xp / player.xpToNext) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full overflow-y-auto pb-24 pr-2 custom-scrollbar">
      
      {/* Left Column: Hero Vis & Vitals */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-roman-panel p-6 rounded-xl border-2 border-roman-border shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-roman-gold to-transparent opacity-50"></div>
           
           <div className="flex flex-col items-center mb-6">
              <div className="w-24 h-24 bg-gradient-to-b from-gray-700 to-gray-900 rounded-full flex items-center justify-center border-4 border-roman-gold shadow-lg mb-4 relative group">
                <User size={48} className="text-gray-300" />
                <div className="absolute -bottom-2 bg-roman-red px-3 py-1 rounded-full border border-roman-gold text-xs font-bold text-white">
                  Lvl {player.level}
                </div>
              </div>
              <h2 className="text-2xl font-roman font-bold text-roman-gold text-shadow">{player.name}</h2>
              <p className="text-sm text-gray-500 uppercase tracking-widest">Gladiator</p>
           </div>

           <div className="space-y-4">
              {/* HP Bar */}
              <div className="relative pt-1">
                <div className="flex mb-1 items-center justify-between">
                  <span className="text-xs font-bold uppercase text-red-400">Health</span>
                  <span className="text-xs font-bold text-white">{Math.floor(player.hp)} / {player.maxHp}</span>
                </div>
                <div className="overflow-hidden h-3 mb-4 text-xs flex rounded bg-gray-900 border border-gray-700">
                  <div style={{ width: `${(player.hp / player.maxHp) * 100}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-red-900 to-red-600 transition-all duration-500"></div>
                </div>
              </div>

              {/* XP Bar */}
              <div className="relative pt-1">
                <div className="flex mb-1 items-center justify-between">
                  <span className="text-xs font-bold uppercase text-blue-400">Experience</span>
                  <span className="text-xs font-bold text-white">{player.xp} / {player.xpToNext}</span>
                </div>
                <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-gray-900 border border-gray-700">
                  <div style={{ width: `${xpPercent}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600 transition-all duration-500"></div>
                </div>
              </div>

              {/* Energy Bar */}
              <div className="relative pt-1">
                <div className="flex mb-1 items-center justify-between">
                  <span className="text-xs font-bold uppercase text-yellow-400">Energy</span>
                  <span className="text-xs font-bold text-white">{player.energy} / {player.maxEnergy}</span>
                </div>
                <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-gray-900 border border-gray-700">
                  <div style={{ width: `${(player.energy / player.maxEnergy) * 100}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-yellow-500 transition-all duration-500"></div>
                </div>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-gray-700">
             <div className="bg-black/30 p-3 rounded border border-gray-800 text-center">
                <span className="block text-[10px] uppercase text-gray-500 tracking-wider">Wealth</span>
                <span className="text-roman-gold font-bold text-lg">{player.gold} <span className="text-sm">Gold</span></span>
             </div>
             <div className="bg-black/30 p-3 rounded border border-gray-800 text-center">
                <span className="block text-[10px] uppercase text-gray-500 tracking-wider">Arena Rank</span>
                <span className="text-gray-300 font-bold text-lg">#4,201</span>
             </div>
           </div>
        </div>
      </div>

      {/* Middle: Equipment */}
      <div className="lg:col-span-5">
        <div className="bg-roman-panel p-6 rounded-xl border-2 border-roman-border h-full relative">
          <h3 className="text-xl font-roman text-gray-200 mb-6 flex items-center gap-2">
             <Shield className="text-roman-gold" size={20}/> Equipment
          </h3>
          
          <div className="grid grid-cols-3 gap-4">
             {/* Layout mimicking a body shape loosely */}
             <div className="col-start-2"><EquipmentSlot slot={SlotType.Helmet} item={player.equipment[SlotType.Helmet]} /></div>
             <div className="col-start-1 row-start-2"><EquipmentSlot slot={SlotType.Weapon} item={player.equipment[SlotType.Weapon]} /></div>
             <div className="col-start-2 row-start-2"><EquipmentSlot slot={SlotType.Chest} item={player.equipment[SlotType.Chest]} /></div>
             <div className="col-start-3 row-start-2"><EquipmentSlot slot={SlotType.Shield} item={player.equipment[SlotType.Shield]} /></div>
             <div className="col-start-1 row-start-3"><EquipmentSlot slot={SlotType.Gloves} item={player.equipment[SlotType.Gloves]} /></div>
             <div className="col-start-2 row-start-3"><EquipmentSlot slot={SlotType.Boots} item={player.equipment[SlotType.Boots]} /></div>
             <div className="col-start-3 row-start-3"><EquipmentSlot slot={SlotType.Ring} item={player.equipment[SlotType.Ring]} /></div>
             <div className="col-start-2 row-start-4"><EquipmentSlot slot={SlotType.Amulet} item={player.equipment[SlotType.Amulet]} /></div>
          </div>
          
          <div className="mt-8 bg-black/30 p-4 rounded border border-gray-800">
             <h4 className="text-xs font-bold uppercase text-gray-500 mb-2">Combat Stats</h4>
             <div className="grid grid-cols-2 gap-x-4 text-sm">
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-400">Damage</span>
                  <span className="text-gray-200 font-bold">3-6</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-400">Armor</span>
                  <span className="text-gray-200 font-bold">1</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-400">Crit Chance</span>
                  <span className="text-yellow-500 font-bold">5.0%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-400">Dodge</span>
                  <span className="text-green-500 font-bold">2.5%</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Right: Attributes */}
      <div className="lg:col-span-3">
        <div className="bg-roman-panel p-6 rounded-xl border-2 border-roman-border h-full">
           <h3 className="text-xl font-roman text-gray-200 mb-6 flex items-center gap-2">
             <Zap className="text-roman-gold" size={20}/> Attributes
           </h3>
           
           <div className="space-y-1">
              <StatRow label="Strength" value={player.stats.strength} icon={Sword} color="text-red-500" />
              <StatRow label="Dexterity" value={player.stats.dexterity} icon={Zap} color="text-yellow-500" />
              <StatRow label="Agility" value={player.stats.agility} icon={Award} color="text-green-500" />
              <StatRow label="Constitution" value={player.stats.constitution} icon={Heart} color="text-pink-500" />
              <StatRow label="Intelligence" value={player.stats.intelligence} icon={Brain} color="text-blue-500" />
              <StatRow label="Charisma" value={player.stats.charisma} icon={MessageCircle} color="text-purple-500" />
           </div>
        </div>
      </div>

    </div>
  );
};