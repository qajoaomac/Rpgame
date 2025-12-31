// Choice panel component - displays available choices

import React from 'react';
import { Choice } from '@/types/game';

interface ChoicePanelProps {
  choices: Choice[];
  onChoiceSelect: (choiceId: string) => void;
  disabled?: boolean;
  showDebug?: boolean;
}

export default function ChoicePanel({ choices, onChoiceSelect, disabled = false, showDebug = false }: ChoicePanelProps) {
  const visibleChoices = choices.filter(c => !c.hidden);

  if (visibleChoices.length === 0) {
    return (
      <div className="bg-parchment-100 border-2 border-parchment-300 rounded-lg p-4 text-center text-parchment-700">
        No choices available. The story continues...
      </div>
    );
  }

  return (
    <div className="bg-parchment-50 border-2 border-parchment-300 rounded-lg p-6 shadow-lg">
      <h3 className="text-xl font-bold text-parchment-900 mb-4 font-serif">What will you do?</h3>
      <div className="flex flex-col gap-3">
        {visibleChoices.map((choice) => (
          <button
            key={choice.id}
            onClick={() => onChoiceSelect(choice.id)}
            disabled={disabled}
            className="bg-parchment-200 hover:bg-parchment-300 border-2 border-parchment-400 rounded-lg p-4 text-left transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed font-serif text-parchment-900"
          >
            <div className="font-semibold text-lg">{choice.label}</div>
            {showDebug && choice.effects && (
              <div className="mt-2 text-xs text-parchment-600 italic">
                Effects: {JSON.stringify(choice.effects, null, 2)}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

