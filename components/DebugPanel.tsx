// Debug panel component - shows game state JSON

import React from 'react';
import { GameState } from '@/types/game';

interface DebugPanelProps {
  gameState: GameState;
  isOpen: boolean;
  onClose: () => void;
}

export default function DebugPanel({ gameState, isOpen, onClose }: DebugPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-parchment-50 border-2 border-parchment-400 rounded-lg p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-parchment-900 font-serif">Debug Panel</h2>
          <button
            onClick={onClose}
            className="text-parchment-700 hover:text-parchment-900 text-2xl"
          >
            ✕
          </button>
        </div>
        <pre className="bg-parchment-100 border border-parchment-300 rounded p-4 overflow-x-auto text-xs">
          {JSON.stringify(gameState, null, 2)}
        </pre>
      </div>
    </div>
  );
}

