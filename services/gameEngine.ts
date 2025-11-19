
import { Enemy, Player, CombatResult, Item, SlotType, Rarity, Stats, StatType, CombatLogEntry } from "../types";
import { LOOT_AFFIXES } from "../constants";

// Utility for random numbers
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Generate a random enemy based on location difficulty
export const generateEnemy = (locationLevel: number): Enemy => {
  const scaling = locationLevel * 1.2;
  const names = ["Wolf", "Bandit", "Rogue Gladiator", "Bear", "Legion Deserter", "Cyclops Runt"];
  const name = names[Math.min(Math.floor(Math.random() * names.length), 5)]; // Simple selection

  return {
    id: `enemy_${Date.now()}`,
    name: `${locationLevel > 5 ? 'Veteran ' : ''}${name}`,
    level: locationLevel,
    hp: 50 + (scaling * 10),
    maxHp: 50 + (scaling * 10),
    damageMin: 2 + scaling,
    damageMax: 5 + (scaling * 1.5),
    armor: locationLevel,
    xpReward: 15 * locationLevel,
    goldReward: 5 * locationLevel
  };
};

export const generateArenaOpponent = (playerLevel: number): Enemy => {
    const diff = Math.random();
    let levelMod = 0;
    let prefix = "Novice";
    
    if (diff > 0.8) { levelMod = 2; prefix = "Champion"; }
    else if (diff > 0.5) { levelMod = 1; prefix = "Skilled"; }
    
    const level = Math.max(1, playerLevel + levelMod);
    const names = ["Maximus", "Crixus", "Gannicus", "Flamma", "Spiculus", "Verus", "Priscus"];
    const name = names[Math.floor(Math.random() * names.length)];
    const scaling = level * 1.5; // Stronger than mobs

    return {
        id: `arena_${Date.now()}_${Math.random()}`,
        name: `${prefix} ${name}`,
        level: level,
        hp: 80 + (scaling * 12), // Higher HP for PvP feel
        maxHp: 80 + (scaling * 12),
        damageMin: 4 + scaling,
        damageMax: 8 + (scaling * 1.5),
        armor: level * 2,
        xpReward: 40 * level,
        goldReward: 20 * level // Better gold in arena
    };
};

export const generateDungeonEnemy = (dungeonLevel: number, floor: number): Enemy => {
  const level = dungeonLevel + floor - 1;
  const scaling = level * 1.4; // Harder scaling than expedition
  const names = ["Crypt Keeper", "Skeletal Warrior", "Dark Cultist", "Tomb Guardian", "Undead Gladiator"];
  const bossNames = ["Dungeon Master", "Lich Lord", "Minotaur", "Executioner"];
  
  // Every 5 floors or last floor is a "Boss" (simple logic here)
  const isBoss = floor % 5 === 0 || floor === 3; // Simplified boss logic
  
  const name = isBoss 
    ? bossNames[Math.floor(Math.random() * bossNames.length)]
    : names[Math.floor(Math.random() * names.length)];

  return {
    id: `dungeon_enemy_${Date.now()}_${floor}`,
    name: isBoss ? `[BOSS] ${name}` : name,
    level: level,
    hp: (60 + (scaling * 12)) * (isBoss ? 2 : 1),
    maxHp: (60 + (scaling * 12)) * (isBoss ? 2 : 1),
    damageMin: (3 + scaling) * (isBoss ? 1.5 : 1),
    damageMax: (6 + (scaling * 1.5)) * (isBoss ? 1.5 : 1),
    armor: level * (isBoss ? 1.5 : 1),
    xpReward: 25 * level * (isBoss ? 3 : 1),
    goldReward: 10 * level * (isBoss ? 3 : 1)
  };
};

// Calculate derived stats
export const getDerivedStats = (player: Player) => {
  let totalArmor = 0;
  let minDmg = 0;
  let maxDmg = 2; // Base punch
  let str = player.stats.strength;
  let dex = player.stats.dexterity;
  let agi = player.stats.agility;

  Object.values(player.equipment).forEach(item => {
    if (item) {
        if (item.armor) totalArmor += item.armor;
        if (item.damageMin) minDmg += item.damageMin;
        if (item.damageMax) maxDmg += item.damageMax;
        if (item.stats.strength) str += item.stats.strength;
        if (item.stats.dexterity) dex += item.stats.dexterity;
        if (item.stats.agility) agi += item.stats.agility;
    }
  });

  // Strength adds flat damage
  const strBonus = Math.floor(str / 2);
  
  return {
    armor: totalArmor,
    damageMin: minDmg + strBonus,
    damageMax: maxDmg + strBonus,
    critChance: Math.min(50, dex * 0.5), // 0.5% per dex
    dodgeChance: Math.min(40, agi * 0.4), // 0.4% per agi
    effectiveStr: str,
    effectiveDex: dex
  };
};

export const resolveCombat = (player: Player, enemy: Enemy): CombatResult => {
  const log: CombatLogEntry[] = [];
  let playerHp = player.hp; // Current HP (could be damaged from previous fights)
  let enemyHp = enemy.maxHp;
  let round = 1;

  const playerDerived = getDerivedStats(player);
  const enemyMaxHp = enemy.maxHp;

  log.push({ 
    round: 0, 
    message: `Combat started: ${player.name} vs ${enemy.name}`, 
    type: 'info',
    currentPlayerHp: playerHp,
    currentEnemyHp: enemyHp
  });

  while (playerHp > 0 && enemyHp > 0 && round < 50) {
    // Player Turn
    const pHitRoll = Math.random() * 100;
    const pDodgeChance = enemy.level; // Simple enemy dodge
    
    if (pHitRoll > pDodgeChance) {
      const isCrit = Math.random() * 100 < playerDerived.critChance;
      let damage = randomInt(playerDerived.damageMin, playerDerived.damageMax);
      if (isCrit) damage = Math.floor(damage * 1.5);
      
      // Enemy armor mitigation
      const mitigation = Math.min(0.5, enemy.armor / 100);
      damage = Math.floor(damage * (1 - mitigation));
      damage = Math.max(1, damage);

      enemyHp = Math.max(0, enemyHp - damage);
      
      log.push({ 
        round, 
        message: `You hit ${enemy.name} for ${damage} damage!${isCrit ? ' (CRITICAL)' : ''}`, 
        type: isCrit ? 'crit' : 'playerHit',
        damage: damage,
        currentPlayerHp: playerHp,
        currentEnemyHp: enemyHp
      });
    } else {
      log.push({ 
        round, 
        message: `You missed ${enemy.name}.`, 
        type: 'info',
        currentPlayerHp: playerHp,
        currentEnemyHp: enemyHp
      });
    }

    if (enemyHp <= 0) break;

    // Enemy Turn
    const eHitRoll = Math.random() * 100;
    if (eHitRoll > playerDerived.dodgeChance) {
      let eDamage = randomInt(enemy.damageMin, enemy.damageMax);
      // Player armor mitigation
      const pMitigation = Math.min(0.75, playerDerived.armor / 100);
      eDamage = Math.floor(eDamage * (1 - pMitigation));
      eDamage = Math.max(1, eDamage);

      playerHp = Math.max(0, playerHp - eDamage);
      
      log.push({ 
        round, 
        message: `${enemy.name} hits you for ${eDamage} damage.`, 
        type: 'enemyHit',
        damage: eDamage,
        currentPlayerHp: playerHp,
        currentEnemyHp: enemyHp
      });
    } else {
      log.push({ 
        round, 
        message: `${enemy.name} attacks but you dodge!`, 
        type: 'info',
        currentPlayerHp: playerHp,
        currentEnemyHp: enemyHp
      });
    }

    round++;
  }

  const won = playerHp > 0;
  let rewards;

  if (won) {
    rewards = {
      xp: enemy.xpReward,
      gold: enemy.goldReward,
      item: Math.random() > 0.6 ? generateLoot(enemy.level) : undefined // increased drop rate slightly
    };
  }

  return { 
    won, 
    log, 
    rewards, 
    enemyName: enemy.name, 
    enemyMaxHp,
    finalPlayerHp: Math.max(0, playerHp) 
  };
};

export const generateLoot = (level: number): Item => {
  const rarityRoll = Math.random();
  let rarity = Rarity.Common;
  if (rarityRoll > 0.95) rarity = Rarity.Legendary;
  else if (rarityRoll > 0.85) rarity = Rarity.Epic;
  else if (rarityRoll > 0.70) rarity = Rarity.Rare;
  else if (rarityRoll > 0.50) rarity = Rarity.Uncommon;

  const slots = Object.values(SlotType);
  const slot = slots[Math.floor(Math.random() * slots.length)];
  
  // Base stat points
  let statPoints = (Object.keys(Rarity).indexOf(rarity) + 1) * 2 + Math.floor(level / 2);
  const stats: Partial<Stats> = {};
  
  // --- AFFIX SYSTEM ---
  let nameModifier = "";
  let dmgMod = 1;
  let armorMod = 1;
  
  // 30% chance for a Prefix (Higher rarity = higher chance)
  if (Math.random() < 0.3 + (Object.keys(Rarity).indexOf(rarity) * 0.1)) {
      const prefix = LOOT_AFFIXES.PREFIXES[Math.floor(Math.random() * LOOT_AFFIXES.PREFIXES.length)];
      nameModifier += prefix.name + " ";
      if (prefix.type === 'damage') dmgMod *= prefix.mod;
      if (prefix.type === 'armor') armorMod *= prefix.mod;
      if (prefix.type === 'quality') { dmgMod *= prefix.mod; armorMod *= prefix.mod; }
  }

  // 30% chance for a Suffix
  let suffixName = "";
  if (Math.random() < 0.3 + (Object.keys(Rarity).indexOf(rarity) * 0.1)) {
      const suffix = LOOT_AFFIXES.SUFFIXES[Math.floor(Math.random() * LOOT_AFFIXES.SUFFIXES.length)];
      // Scale suffix value with item level slightly
      const val = Math.max(1, Math.floor(suffix.val + (level / 10)));
      stats[suffix.stat] = (stats[suffix.stat] || 0) + val;
      suffixName = " " + suffix.name;
  }

  // Fill remaining random stats
  if (Math.random() > 0.5) stats[StatType.Strength] = (stats[StatType.Strength] || 0) + randomInt(1, statPoints);
  if (Math.random() > 0.5) stats[StatType.Constitution] = (stats[StatType.Constitution] || 0) + randomInt(1, statPoints);

  const item: Item = {
    id: `item_${Date.now()}_${Math.random()}`,
    name: `${nameModifier}${rarity} ${slot}${suffixName}`,
    type: slot,
    rarity,
    levelReq: level,
    stats,
    value: Math.floor(level * 10 * (Object.keys(Rarity).indexOf(rarity) + 1) * dmgMod),
    icon: getIconForSlot(slot)
  };

  // Apply Mods
  if (slot === SlotType.Weapon) {
    item.damageMin = Math.floor(level * 2 * dmgMod);
    item.damageMax = Math.floor(level * 4 * dmgMod);
  } else if (slot !== SlotType.Amulet && slot !== SlotType.Ring) {
    item.armor = Math.floor(level * 2 * armorMod);
  }

  return item;
};

export const generateShopItems = (level: number): Item[] => {
    const items = [];
    for (let i = 0; i < 5; i++) {
        // Shop items are slightly more expensive and random level +- 1
        const itemLevel = Math.max(1, level + Math.floor(Math.random() * 3) - 1);
        const item = generateLoot(itemLevel);
        item.value = Math.floor(item.value * 1.5); // Merchant markup
        item.id = `shop_${Date.now()}_${i}`;
        items.push(item);
    }
    return items;
}

const getIconForSlot = (slot: SlotType): string => {
  switch(slot) {
    case SlotType.Weapon: return '🗡️';
    case SlotType.Helmet: return '🪖';
    case SlotType.Chest: return '👕';
    case SlotType.Gloves: return '🧤';
    case SlotType.Boots: return '👢';
    case SlotType.Shield: return '🛡️';
    case SlotType.Amulet: return '📿';
    case SlotType.Ring: return '💍';
    default: return '📦';
  }
};
