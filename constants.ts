
import { Player, SlotType, StatType, Rarity, Dungeon, Job } from './types';

export const INITIAL_PLAYER: Player = {
  name: "Novice Gladiator",
  level: 1,
  xp: 0,
  xpToNext: 100,
  gold: 50,
  stats: {
    strength: 5,
    dexterity: 5,
    agility: 5,
    constitution: 10, // HP base
    intelligence: 5,
    charisma: 5
  },
  hp: 100,
  maxHp: 100,
  energy: 20,
  maxEnergy: 20,
  equipment: {
    [SlotType.Weapon]: {
      id: 'start_sword',
      name: 'Rusty Gladius',
      type: SlotType.Weapon,
      rarity: Rarity.Common,
      levelReq: 1,
      stats: { strength: 1 },
      damageMin: 3,
      damageMax: 6,
      value: 5,
      icon: '🗡️'
    },
    [SlotType.Shield]: null,
    [SlotType.Helmet]: null,
    [SlotType.Chest]: {
      id: 'start_rag',
      name: 'Torn Tunic',
      type: SlotType.Chest,
      rarity: Rarity.Common,
      levelReq: 1,
      stats: {},
      armor: 1,
      value: 2,
      icon: '👕'
    },
    [SlotType.Gloves]: null,
    [SlotType.Boots]: null,
    [SlotType.Amulet]: null,
    [SlotType.Ring]: null
  },
  inventory: []
};

export const STAT_COST_MULTIPLIER = 1.5;
export const XP_SCALE_FACTOR = 1.2;

export const LOCATIONS = [
  { id: 'training_grounds', name: 'Training Grounds', minLevel: 1, energyCost: 2 },
  { id: 'misty_woods', name: 'Misty Woods', minLevel: 5, energyCost: 3 },
  { id: 'ruined_temple', name: 'Ruined Temple', minLevel: 10, energyCost: 4 },
  { id: 'arena_underground', name: 'Arena Underground', minLevel: 15, energyCost: 5 },
];

export const DUNGEONS: Dungeon[] = [
  {
    id: 'rat_cellar',
    name: 'Infested Cellar',
    description: 'A dark basement overrun by giant vermin.',
    minLevel: 2,
    floors: 3,
    energyCost: 5
  },
  {
    id: 'catacombs',
    name: 'Catacombs of Despair',
    description: 'Dark tunnels filled with the restless dead.',
    minLevel: 10,
    floors: 5,
    energyCost: 10
  },
  {
    id: 'colosseum_pits',
    name: 'Colosseum Pits',
    description: 'Where beasts are kept before the slaughter.',
    minLevel: 20,
    floors: 8,
    energyCost: 15
  }
];

export const JOBS: Job[] = [
  {
    id: 'stable_hand',
    name: 'Stable Hand',
    description: 'Shovel manure for the chariot horses.',
    minLevel: 1,
    durationSeconds: 10,
    goldReward: 10,
    xpReward: 5,
    icon: '🐴'
  },
  {
    id: 'blacksmith_help',
    name: 'Smith Apprentice',
    description: 'Work the bellows for the local smith.',
    minLevel: 5,
    durationSeconds: 30,
    goldReward: 40,
    xpReward: 15,
    icon: '🔨'
  },
  {
    id: 'guard_duty',
    name: 'Night Watch',
    description: 'Patrol the market district at night.',
    minLevel: 10,
    durationSeconds: 60,
    goldReward: 100,
    xpReward: 40,
    icon: '🕯️'
  }
];

export const RARITY_COLORS = {
  [Rarity.Common]: 'text-gray-400',
  [Rarity.Uncommon]: 'text-green-400',
  [Rarity.Rare]: 'text-blue-400',
  [Rarity.Epic]: 'text-purple-400',
  [Rarity.Legendary]: 'text-yellow-400'
};

export const LOOT_AFFIXES = {
  PREFIXES: [
    { name: "Rusty", mod: 0.8, type: 'negative' },
    { name: "Polished", mod: 1.1, type: 'quality' },
    { name: "Sharp", mod: 1.2, type: 'damage' },
    { name: "Heavy", mod: 1.2, type: 'armor' },
    { name: "Brutal", mod: 1.3, type: 'damage' },
    { name: "Reinforced", mod: 1.3, type: 'armor' },
    { name: "Legendary", mod: 1.5, type: 'all' }
  ],
  SUFFIXES: [
    { name: "of the Bear", stat: StatType.Strength, val: 1 },
    { name: "of the Fox", stat: StatType.Dexterity, val: 1 },
    { name: "of the Owl", stat: StatType.Intelligence, val: 1 },
    { name: "of the Ox", stat: StatType.Constitution, val: 1 },
    { name: "of the Eagle", stat: StatType.Agility, val: 1 },
    { name: "of the Viper", stat: StatType.Strength, val: 2 }, // Higher tier example
    { name: "of the Titan", stat: StatType.Constitution, val: 2 }
  ]
};
