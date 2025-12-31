// Seed content: items, enemies, initial scenes

import { Item, Enemy, Quest } from '@/types/game';

export const SEED_ITEMS: Record<string, Item> = {
  'health_potion': {
    id: 'health_potion',
    name: 'Health Potion',
    description: 'Restores 30 health',
    type: 'consumable',
    effects: { health: 30 },
    value: 10,
  },
  'stamina_elixir': {
    id: 'stamina_elixir',
    name: 'Stamina Elixir',
    description: 'Restores 25 stamina',
    type: 'consumable',
    effects: { stamina: 25 },
    value: 8,
  },
  'iron_sword': {
    id: 'iron_sword',
    name: 'Iron Sword',
    description: 'A sturdy blade (+5 to combat)',
    type: 'weapon',
    value: 50,
  },
  'leather_armor': {
    id: 'leather_armor',
    name: 'Leather Armor',
    description: 'Basic protection (+3 defense)',
    type: 'armor',
    value: 30,
  },
  'ancient_key': {
    id: 'ancient_key',
    name: 'Ancient Key',
    description: 'A mysterious key with strange markings',
    type: 'quest',
    value: 0,
  },
  'herbs': {
    id: 'herbs',
    name: 'Medicinal Herbs',
    description: 'Common healing herbs',
    type: 'misc',
    value: 5,
  },
  'crystal_shard': {
    id: 'crystal_shard',
    name: 'Crystal Shard',
    description: 'A glowing fragment of power',
    type: 'quest',
    value: 100,
  },
};

export const SEED_ENEMIES: Record<string, Enemy> = {
  'goblin_scout': {
    id: 'goblin_scout',
    name: 'Goblin Scout',
    description: 'A small, wiry goblin with a rusty dagger',
    maxHp: 30,
    currentHp: 30,
    specialMove: {
      name: 'Dirty Strike',
      description: 'The goblin strikes from an unexpected angle',
      damage: 8,
    },
    loot: [SEED_ITEMS.herbs],
  },
  'shadow_wolf': {
    id: 'shadow_wolf',
    name: 'Shadow Wolf',
    description: 'A dark-furred predator with glowing eyes',
    maxHp: 50,
    currentHp: 50,
    specialMove: {
      name: 'Pounce',
      description: 'The wolf leaps forward with deadly claws',
      damage: 12,
    },
    loot: [SEED_ITEMS.herbs],
  },
  'corrupted_guardian': {
    id: 'corrupted_guardian',
    name: 'Corrupted Guardian',
    description: 'A once-noble statue animated by dark magic',
    maxHp: 80,
    currentHp: 80,
    specialMove: {
      name: 'Crushing Blow',
      description: 'The guardian brings its stone fist down with immense force',
      damage: 15,
    },
    loot: [SEED_ITEMS.crystal_shard],
  },
};

export const INITIAL_QUEST: Quest = {
  id: 'main_quest',
  title: 'The Path Forward',
  description: 'You stand at a crossroads. Your journey begins now.',
  objectives: [
    'Choose your path',
    'Reach the first destination',
    'Uncover the mystery',
  ],
  progress: 0,
  rewards: {
    items: ['ancient_key'],
    stats: { charisma: 2 },
  },
};

export const RANDOM_EVENTS = [
  {
    id: 'mysterious_stranger',
    weight: 1,
    description: 'A mysterious stranger offers you a choice...',
  },
  {
    id: 'hidden_treasure',
    weight: 1,
    description: 'You discover something valuable...',
  },
  {
    id: 'weather_change',
    weight: 1,
    description: 'The weather shifts dramatically...',
  },
  {
    id: 'wildlife_encounter',
    weight: 1,
    description: 'You encounter local wildlife...',
  },
];

