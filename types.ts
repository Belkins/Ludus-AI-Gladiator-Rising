
export enum Rarity {
  Common = 'Common',
  Uncommon = 'Uncommon',
  Rare = 'Rare',
  Epic = 'Epic',
  Legendary = 'Legendary'
}

export enum SlotType {
  Weapon = 'Weapon',
  Helmet = 'Helmet',
  Chest = 'Chest',
  Gloves = 'Gloves',
  Boots = 'Boots',
  Shield = 'Shield',
  Amulet = 'Amulet',
  Ring = 'Ring'
}

export enum StatType {
  Strength = 'Strength',
  Dexterity = 'Dexterity',
  Agility = 'Agility',
  Constitution = 'Constitution',
  Intelligence = 'Intelligence',
  Charisma = 'Charisma'
}

export interface Stats {
  strength: number;
  dexterity: number;
  agility: number;
  constitution: number;
  intelligence: number;
  charisma: number;
}

export interface Item {
  id: string;
  name: string;
  type: SlotType;
  rarity: Rarity;
  levelReq: number;
  stats: Partial<Stats>;
  armor?: number;
  damageMin?: number;
  damageMax?: number;
  value: number;
  icon?: string; // Emoji or icon name
}

export interface Player {
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  gold: number;
  stats: Stats;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  equipment: Record<SlotType, Item | null>;
  inventory: Item[];
}

export interface Enemy {
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  damageMin: number;
  damageMax: number;
  armor: number;
  xpReward: number;
  goldReward: number;
}

export interface CombatLogEntry {
  round: number;
  message: string;
  type: 'info' | 'playerHit' | 'enemyHit' | 'crit' | 'heal';
  damage?: number; // Added for visual playback
  currentPlayerHp?: number; // Snapshot for playback
  currentEnemyHp?: number; // Snapshot for playback
}

export interface CombatResult {
  won: boolean;
  log: CombatLogEntry[];
  rewards?: {
    xp: number;
    gold: number;
    item?: Item;
  };
  enemyName: string;
  enemyMaxHp: number; // Added for visual playback
  finalPlayerHp: number;
}

export interface Dungeon {
  id: string;
  name: string;
  description: string;
  minLevel: number;
  floors: number;
  energyCost: number;
}

export interface DungeonResult {
  won: boolean;
  dungeonName: string;
  floorsCleared: number;
  totalFloors: number;
  rewards: {
    xp: number;
    gold: number;
    items: Item[];
  };
  log: string[];
}

export interface Job {
  id: string;
  name: string;
  description: string;
  minLevel: number;
  durationSeconds: number;
  goldReward: number;
  xpReward: number;
  icon: string;
}

export enum View {
  Character = 'Character',
  Expedition = 'Expedition',
  Town = 'Town',
  Arena = 'Arena',
  Dungeon = 'Dungeon',
  Oracle = 'Oracle'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
