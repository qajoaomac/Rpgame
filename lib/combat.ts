// Combat system logic

import { GameState, CombatState, Enemy, StateUpdate } from '@/types/game';
import { SEED_ENEMIES } from './seedContent';

export function initiateCombat(enemyId: string): CombatState | null {
  const enemyTemplate = SEED_ENEMIES[enemyId];
  if (!enemyTemplate) return null;

  return {
    enemy: {
      ...enemyTemplate,
      currentHp: enemyTemplate.maxHp,
    },
    turn: 0,
  };
}

export function processCombatAction(
  state: GameState,
  action: 'attack' | 'defend' | 'item' | 'flee'
): { newState: GameState; combatResult: 'continue' | 'victory' | 'defeat' | 'fled'; damage?: { player: number; enemy: number } } {
  if (!state.combat) {
    throw new Error('Not in combat');
  }

  const newState = { ...state };
  const combat = { ...state.combat };
  const enemy = { ...combat.enemy };
  let playerDamage = 0;
  let enemyDamage = 0;
  let result: 'continue' | 'victory' | 'defeat' | 'fled' = 'continue';

  // Process player action
  switch (action) {
    case 'attack':
      // Player attack damage based on stats
      const baseDamage = 10 + Math.floor(state.stats.intelligence / 2);
      const luckBonus = Math.random() < state.stats.luck / 20 ? baseDamage * 0.5 : 0;
      enemyDamage = Math.floor(baseDamage + luckBonus);
      enemy.currentHp = Math.max(0, enemy.currentHp - enemyDamage);
      break;

    case 'defend':
      // Defending reduces incoming damage
      playerDamage = 0; // Will be halved below
      break;

    case 'item':
      // Using an item (simplified - would need item selection UI)
      // For now, just heal a bit
      newState.stats.health = Math.min(
        newState.stats.maxHealth,
        newState.stats.health + 20
      );
      break;

    case 'flee':
      // Chance to flee based on luck
      const fleeChance = state.stats.luck / 20;
      if (Math.random() < fleeChance) {
        result = 'fled';
        newState.combat = undefined;
        return { newState, combatResult: result };
      }
      // Failed to flee, take damage
      playerDamage = 5;
      break;
  }

  // Enemy attacks (unless defeated or player fled)
  if (enemy.currentHp > 0 && result === 'continue') {
    const enemyAttackDamage = 8 + Math.floor(Math.random() * 5);
    const finalDamage = action === 'defend' ? Math.floor(enemyAttackDamage / 2) : enemyAttackDamage;
    playerDamage = finalDamage;
    newState.stats.health = Math.max(0, newState.stats.health - playerDamage);
  }

  // Update combat state
  combat.enemy = enemy;
  combat.turn += 1;
  combat.lastDamage = { player: playerDamage, enemy: enemyDamage };
  combat.playerAction = action;
  newState.combat = combat;

  // Check for victory/defeat
  if (enemy.currentHp <= 0) {
    result = 'victory';
    newState.combat = undefined;
    
    // Add loot to inventory
    if (enemy.loot) {
      enemy.loot.forEach(item => {
        if (!newState.inventory.find(i => i.id === item.id)) {
          newState.inventory.push(item);
        }
      });
    }
    
    // Stat rewards
    newState.stats.intelligence += 1;
  } else if (newState.stats.health <= 0) {
    result = 'defeat';
    newState.combat = undefined;
    // Could trigger game over or respawn logic here
  }

  return { newState, combatResult: result, damage: { player: playerDamage, enemy: enemyDamage } };
}

