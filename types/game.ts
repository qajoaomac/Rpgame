// Core game data structures

export interface GameState {
  // Character stats
  stats: {
    health: number;
    maxHealth: number;
    stamina: number;
    maxStamina: number;
    charisma: number;
    intelligence: number;
    luck: number;
  };
  
  // Game progression
  sceneCount: number;
  location: string;
  timeOfDay: 'dawn' | 'morning' | 'noon' | 'afternoon' | 'evening' | 'night' | 'midnight';
  day: number;
  
  // Inventory
  inventory: Item[];
  
  // Quests
  activeQuests: Quest[];
  completedQuests: Quest[];
  
  // Flags for story branching
  flags: Record<string, boolean | number | string>;
  
  // Relationships (NPCs, factions, etc.)
  relationships: Record<string, number>;
  
  // Combat state (if in combat)
  combat?: CombatState;
  
  // Story memory (last 5 scenes)
  storyMemory: Scene[];
  
  // Current scene
  currentSceneId?: string;
  
  // Image style preference
  imageStyle: 'cinematic' | 'pixel' | 'watercolor' | 'comic';
}

export interface Scene {
  id: string;
  title: string;
  text: string;
  imageUrl?: string;
  imagePrompt?: string;
  choices: Choice[];
  stateUpdates?: StateUpdate;
  timestamp: number;
}

export interface Choice {
  id: string;
  label: string;
  effects?: {
    statChanges?: Partial<GameState['stats']>;
    inventoryChanges?: { add?: string[]; remove?: string[] };
    flagChanges?: Record<string, boolean | number | string>;
    relationshipChanges?: Record<string, number>;
    locationChange?: string;
    timeChange?: number; // hours to advance
  };
  hidden?: boolean; // For conditional choices
  condition?: (state: GameState) => boolean;
}

export interface StateUpdate {
  statChanges?: Partial<GameState['stats']>;
  inventoryChanges?: { add?: string[]; remove?: string[] };
  flagChanges?: Record<string, boolean | number | string>;
  relationshipChanges?: Record<string, number>;
  locationChange?: string;
  timeChange?: number;
  questUpdates?: { start?: string; complete?: string; progress?: { questId: string; progress: number } };
}

export interface Item {
  id: string;
  name: string;
  description: string;
  type: 'consumable' | 'weapon' | 'armor' | 'tool' | 'quest' | 'misc';
  effects?: {
    health?: number;
    stamina?: number;
    statBonus?: Partial<GameState['stats']>;
  };
  value?: number;
  craftable?: { ingredients: string[]; result: string };
}

export interface Enemy {
  id: string;
  name: string;
  description: string;
  maxHp: number;
  currentHp: number;
  specialMove: {
    name: string;
    description: string;
    damage: number;
    effect?: string;
  };
  loot?: Item[];
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  progress: number; // 0-100
  rewards?: {
    items?: string[];
    stats?: Partial<GameState['stats']>;
    flags?: Record<string, boolean | number | string>;
  };
}

export interface CombatState {
  enemy: Enemy;
  turn: number;
  playerAction?: 'attack' | 'defend' | 'item' | 'flee';
  lastDamage?: { player: number; enemy: number };
}

export interface StoryResponse {
  scene_title: string;
  scene_text: string;
  choices: Array<{
    id: string;
    label: string;
    effects_summary?: string;
  }>;
  state_updates: StateUpdate;
  image_prompt: string;
}

