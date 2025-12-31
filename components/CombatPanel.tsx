// Combat panel component

import React from 'react';
import { CombatState, GameState } from '@/types/game';

interface CombatPanelProps {
  combat: CombatState;
  gameState: GameState;
  onAction: (action: 'attack' | 'defend' | 'item' | 'flee') => void;
  disabled?: boolean;
}

export default function CombatPanel({ combat, gameState, onAction, disabled = false }: CombatPanelProps) {
  const enemy = combat.enemy;
  const healthPercent = (enemy.currentHp / enemy.maxHp) * 100;

  return (
    <div className="bg-red-50 border-2 border-red-300 rounded-lg p-6 shadow-lg">
      <h3 className="text-2xl font-bold text-red-900 mb-4 font-serif">⚔️ Combat</h3>
      
      {/* Enemy Info */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-xl font-semibold text-red-900">{enemy.name}</h4>
          <span className="text-sm text-red-700">
            {enemy.currentHp} / {enemy.maxHp} HP
          </span>
        </div>
        <div className="w-full bg-red-200 rounded-full h-4 mb-2">
          <div
            className="bg-red-600 h-4 rounded-full transition-all"
            style={{ width: `${healthPercent}%` }}
          />
        </div>
        <p className="text-sm text-red-800 italic">{enemy.description}</p>
        <p className="text-xs text-red-600 mt-1">
          Special Move: <span className="font-semibold">{enemy.specialMove.name}</span> - {enemy.specialMove.description}
        </p>
      </div>

      {/* Last Damage Report */}
      {combat.lastDamage && (
        <div className="mb-4 p-3 bg-red-100 rounded border border-red-300">
          <div className="text-sm text-red-900">
            {combat.lastDamage.enemy > 0 && (
              <div>You dealt <span className="font-bold">{combat.lastDamage.enemy}</span> damage!</div>
            )}
            {combat.lastDamage.player > 0 && (
              <div>You took <span className="font-bold">{combat.lastDamage.player}</span> damage!</div>
            )}
          </div>
        </div>
      )}

      {/* Player Stats */}
      <div className="mb-6 p-3 bg-parchment-100 rounded border border-parchment-300">
        <div className="text-sm">
          <div className="flex justify-between mb-1">
            <span>Your Health:</span>
            <span className="font-semibold">
              {gameState.stats.health} / {gameState.stats.maxHealth}
            </span>
          </div>
          <div className="w-full bg-parchment-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full"
              style={{ width: `${(gameState.stats.health / gameState.stats.maxHealth) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Combat Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onAction('attack')}
          disabled={disabled}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ⚔️ Attack
        </button>
        <button
          onClick={() => onAction('defend')}
          disabled={disabled}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🛡️ Defend
        </button>
        <button
          onClick={() => onAction('item')}
          disabled={disabled || gameState.inventory.length === 0}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🎒 Use Item
        </button>
        <button
          onClick={() => onAction('flee')}
          disabled={disabled}
          className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-3 rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🏃 Flee
        </button>
      </div>
    </div>
  );
}

