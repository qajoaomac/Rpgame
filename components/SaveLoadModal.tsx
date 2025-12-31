// Save/Load modal component

import React, { useState } from 'react';
import { GameState } from '@/types/game';
import { exportGameState, importGameState } from '@/lib/gameState';

interface SaveLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState;
  onLoad: (state: GameState) => void;
}

export default function SaveLoadModal({ isOpen, onClose, gameState, onLoad }: SaveLoadModalProps) {
  const [activeTab, setActiveTab] = useState<'save' | 'load'>('save');
  const [saveText, setSaveText] = useState('');
  const [loadText, setLoadText] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleExport = () => {
    const exported = exportGameState(gameState);
    setSaveText(exported);
  };

  const handleImport = () => {
    setError('');
    const imported = importGameState(loadText);
    if (imported) {
      onLoad(imported);
      setLoadText('');
      onClose();
    } else {
      setError('Invalid save data. Please check the JSON format.');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(saveText);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-parchment-50 border-2 border-parchment-400 rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-parchment-900 font-serif">Save / Load Game</h2>
          <button
            onClick={onClose}
            className="text-parchment-700 hover:text-parchment-900 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-2 mb-4 border-b border-parchment-300">
          <button
            onClick={() => setActiveTab('save')}
            className={`px-4 py-2 font-semibold ${
              activeTab === 'save'
                ? 'bg-parchment-300 text-parchment-900 border-b-2 border-parchment-900'
                : 'text-parchment-700 hover:bg-parchment-200'
            }`}
          >
            Export Save
          </button>
          <button
            onClick={() => setActiveTab('load')}
            className={`px-4 py-2 font-semibold ${
              activeTab === 'load'
                ? 'bg-parchment-300 text-parchment-900 border-b-2 border-parchment-900'
                : 'text-parchment-700 hover:bg-parchment-200'
            }`}
          >
            Import Save
          </button>
        </div>

        {activeTab === 'save' ? (
          <div className="space-y-4">
            <p className="text-sm text-parchment-700">
              Copy your save data below. You can paste it into a text file or share it with others.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                className="bg-parchment-600 text-white px-4 py-2 rounded hover:bg-parchment-700"
              >
                Generate Save Data
              </button>
              {saveText && (
                <button
                  onClick={handleCopy}
                  className="bg-parchment-400 text-parchment-900 px-4 py-2 rounded hover:bg-parchment-500"
                >
                  Copy to Clipboard
                </button>
              )}
            </div>
            {saveText && (
              <textarea
                value={saveText}
                readOnly
                className="w-full h-64 bg-parchment-100 border border-parchment-300 rounded p-3 font-mono text-xs"
              />
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-parchment-700">
              Paste your save data below and click Import to load it.
            </p>
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
                {error}
              </div>
            )}
            <textarea
              value={loadText}
              onChange={(e) => {
                setLoadText(e.target.value);
                setError('');
              }}
              placeholder="Paste save data here..."
              className="w-full h-64 bg-parchment-100 border border-parchment-300 rounded p-3 font-mono text-xs"
            />
            <button
              onClick={handleImport}
              disabled={!loadText.trim()}
              className="bg-parchment-600 text-white px-4 py-2 rounded hover:bg-parchment-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Import Save
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

