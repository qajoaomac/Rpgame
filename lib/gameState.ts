// Game state management utilities

import { GameState, Scene, Choice, StateUpdate, Item, Quest } from '@/types/game';

const STORAGE_KEY = 'rpgame_save';
const MAX_STORY_MEMORY = 5;

export function getInitialGameState(): GameState {
  return {
    stats: {
      health: 100,
      maxHealth: 100,
      stamina: 50,
      maxStamina: 50,
      charisma: 10,
      intelligence: 10,
      luck: 10,
    },
    sceneCount: 0,
    location: 'The Crossroads',
    timeOfDay: 'morning',
    day: 1,
    inventory: [],
    activeQuests: [],
    completedQuests: [],
    flags: {},
    relationships: {},
    storyMemory: [],
    imageStyle: 'cinematic',
  };
}

export function loadGameState(): GameState | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    
    const parsed = JSON.parse(saved);
    // Ensure all required fields exist
    return {
      ...getInitialGameState(),
      ...parsed,
      stats: {
        ...getInitialGameState().stats,
        ...parsed.stats,
      },
    };
  } catch (error) {
    console.error('Failed to load game state:', error);
    return null;
  }
}

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
}

export function exportGameState(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

export function importGameState(json: string): GameState | null {
  try {
    const parsed = JSON.parse(json);
    return {
      ...getInitialGameState(),
      ...parsed,
      stats: {
        ...getInitialGameState().stats,
        ...parsed.stats,
      },
    };
  } catch (error) {
    console.error('Failed to import game state:', error);
    return null;
  }
}

export function applyStateUpdate(state: GameState, update: StateUpdate): GameState {
  const newState = { ...state };
  
  // Apply stat changes
  if (update.statChanges) {
    newState.stats = {
      ...newState.stats,
      ...update.statChanges,
    };
    // Ensure stats don't go below 0 or above max
    if (newState.stats.health < 0) newState.stats.health = 0;
    if (newState.stats.health > newState.stats.maxHealth) newState.stats.health = newState.stats.maxHealth;
    if (newState.stats.stamina < 0) newState.stats.stamina = 0;
    if (newState.stats.stamina > newState.stats.maxStamina) newState.stats.stamina = newState.stats.maxStamina;
  }
  
  // Apply inventory changes
  if (update.inventoryChanges) {
    if (update.inventoryChanges.add) {
      // Add items (simplified - in real game, would look up item definitions)
      update.inventoryChanges.add.forEach(itemId => {
        if (!newState.inventory.find(i => i.id === itemId)) {
          newState.inventory.push({ id: itemId, name: itemId, description: '', type: 'misc' });
        }
      });
    }
    if (update.inventoryChanges.remove) {
      newState.inventory = newState.inventory.filter(
        item => !update.inventoryChanges!.remove!.includes(item.id)
      );
    }
  }
  
  // Apply flag changes
  if (update.flagChanges) {
    newState.flags = {
      ...newState.flags,
      ...update.flagChanges,
    };
  }
  
  // Apply relationship changes
  if (update.relationshipChanges) {
    newState.relationships = {
      ...newState.relationships,
      ...update.relationshipChanges,
    };
  }
  
  // Apply location change
  if (update.locationChange) {
    newState.location = update.locationChange;
  }
  
  // Apply time change
  if (update.timeChange) {
    const timeOrder: GameState['timeOfDay'][] = ['dawn', 'morning', 'noon', 'afternoon', 'evening', 'night', 'midnight'];
    const currentIndex = timeOrder.indexOf(newState.timeOfDay);
    const hours = update.timeChange;
    const newIndex = (currentIndex + Math.floor(hours / 3)) % timeOrder.length;
    newState.timeOfDay = timeOrder[newIndex];
    
    // Advance day if needed
    if (currentIndex + Math.floor(hours / 3) >= timeOrder.length) {
      newState.day += 1;
    }
  }
  
  // Apply quest updates
  if (update.questUpdates) {
    if (update.questUpdates.start) {
      // Start new quest (simplified)
      const newQuest: Quest = {
        id: update.questUpdates.start,
        title: update.questUpdates.start,
        description: '',
        objectives: [],
        progress: 0,
      };
      newState.activeQuests.push(newQuest);
    }
    if (update.questUpdates.complete) {
      const quest = newState.activeQuests.find(q => q.id === update.questUpdates!.complete);
      if (quest) {
        newState.activeQuests = newState.activeQuests.filter(q => q.id !== quest.id);
        newState.completedQuests.push(quest);
      }
    }
    if (update.questUpdates.progress) {
      const quest = newState.activeQuests.find(q => q.id === update.questUpdates!.progress!.questId);
      if (quest) {
        quest.progress = update.questUpdates.progress.progress;
      }
    }
  }
  
  return newState;
}

export function addSceneToMemory(state: GameState, scene: Scene): GameState {
  const newState = { ...state };
  newState.storyMemory = [...newState.storyMemory, scene].slice(-MAX_STORY_MEMORY);
  newState.sceneCount += 1;
  newState.currentSceneId = scene.id;
  return newState;
}

export function getStateSummary(state: GameState): string {
  const parts: string[] = [];
  
  parts.push(`Location: ${state.location}`);
  parts.push(`Time: ${state.timeOfDay}, Day ${state.day}`);
  parts.push(`Health: ${state.stats.health}/${state.stats.maxHealth}`);
  parts.push(`Stamina: ${state.stats.stamina}/${state.stats.maxStamina}`);
  parts.push(`Stats: CHA ${state.stats.charisma}, INT ${state.stats.intelligence}, LUCK ${state.stats.luck}`);
  
  if (state.inventory.length > 0) {
    parts.push(`Inventory: ${state.inventory.map(i => i.name).join(', ')}`);
  }
  
  if (state.activeQuests.length > 0) {
    parts.push(`Active Quests: ${state.activeQuests.map(q => q.title).join(', ')}`);
  }
  
  if (Object.keys(state.flags).length > 0) {
    const flagEntries = Object.entries(state.flags)
      .filter(([_, v]) => v === true || (typeof v === 'number' && v > 0))
      .map(([k, v]) => `${k}: ${v}`)
      .slice(0, 5);
    if (flagEntries.length > 0) {
      parts.push(`Flags: ${flagEntries.join(', ')}`);
    }
  }
  
  return parts.join(' | ');
}

