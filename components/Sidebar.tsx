// Sidebar component - displays stats, inventory, and quests

import React, { useState } from 'react';
import { GameState } from '@/types/game';

interface SidebarProps {
  gameState: GameState;
  onImageStyleChange?: (style: GameState['imageStyle']) => void;
}

export default function Sidebar({ gameState, onImageStyleChange }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<'stats' | 'inventory' | 'quests' | 'settings'>('stats');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const tabs = [
    { id: 'stats' as const, label: 'Stats', icon: '⚔️' },
    { id: 'inventory' as const, label: 'Inventory', icon: '🎒' },
    { id: 'quests' as const, label: 'Quests', icon: '📜' },
    { id: 'settings' as const, label: 'Settings', icon: '⚙️' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'stats':
        return (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-parchment-900 mb-2">Character Stats</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-parchment-700">Health:</span>
                  <span className="font-semibold text-parchment-900">
                    {gameState.stats.health} / {gameState.stats.maxHealth}
                  </span>
                </div>
                <div className="w-full bg-parchment-200 rounded-full h-2">
                  <div
                    className="bg-red-600 h-2 rounded-full transition-all"
                    style={{ width: `${(gameState.stats.health / gameState.stats.maxHealth) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between">
                  <span className="text-parchment-700">Stamina:</span>
                  <span className="font-semibold text-parchment-900">
                    {gameState.stats.stamina} / {gameState.stats.maxStamina}
                  </span>
                </div>
                <div className="w-full bg-parchment-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{ width: `${(gameState.stats.stamina / gameState.stats.maxStamina) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between">
                  <span className="text-parchment-700">Charisma:</span>
                  <span className="font-semibold text-parchment-900">{gameState.stats.charisma}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-parchment-700">Intelligence:</span>
                  <span className="font-semibold text-parchment-900">{gameState.stats.intelligence}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-parchment-700">Luck:</span>
                  <span className="font-semibold text-parchment-900">{gameState.stats.luck}</span>
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-parchment-300">
              <div className="text-sm space-y-1">
                <div className="text-parchment-700">
                  <span className="font-semibold">Location:</span> {gameState.location}
                </div>
                <div className="text-parchment-700">
                  <span className="font-semibold">Time:</span> {gameState.timeOfDay}, Day {gameState.day}
                </div>
                <div className="text-parchment-700">
                  <span className="font-semibold">Scenes:</span> {gameState.sceneCount}
                </div>
              </div>
            </div>
          </div>
        );

      case 'inventory':
        return (
          <div>
            <h3 className="font-bold text-parchment-900 mb-3">Inventory</h3>
            {gameState.inventory.length === 0 ? (
              <p className="text-sm text-parchment-600 italic">Your inventory is empty.</p>
            ) : (
              <div className="space-y-2">
                {gameState.inventory.map((item) => (
                  <div
                    key={item.id}
                    className="bg-parchment-100 border border-parchment-300 rounded p-2 text-sm"
                  >
                    <div className="font-semibold text-parchment-900">{item.name}</div>
                    {item.description && (
                      <div className="text-parchment-600 text-xs mt-1">{item.description}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'quests':
        return (
          <div>
            <h3 className="font-bold text-parchment-900 mb-3">Active Quests</h3>
            {gameState.activeQuests.length === 0 ? (
              <p className="text-sm text-parchment-600 italic">No active quests.</p>
            ) : (
              <div className="space-y-3">
                {gameState.activeQuests.map((quest) => (
                  <div key={quest.id} className="bg-parchment-100 border border-parchment-300 rounded p-3">
                    <div className="font-semibold text-parchment-900 mb-1">{quest.title}</div>
                    <div className="text-xs text-parchment-700 mb-2">{quest.description}</div>
                    <div className="w-full bg-parchment-200 rounded-full h-1.5">
                      <div
                        className="bg-yellow-600 h-1.5 rounded-full"
                        style={{ width: `${quest.progress}%` }}
                      />
                    </div>
                    <div className="text-xs text-parchment-600 mt-1">{quest.progress}% complete</div>
                  </div>
                ))}
              </div>
            )}
            {gameState.completedQuests.length > 0 && (
              <div className="mt-4 pt-4 border-t border-parchment-300">
                <h4 className="font-semibold text-parchment-900 mb-2 text-sm">Completed</h4>
                <div className="space-y-1">
                  {gameState.completedQuests.map((quest) => (
                    <div key={quest.id} className="text-xs text-parchment-600 line-through">
                      {quest.title}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'settings':
        return (
          <div>
            <h3 className="font-bold text-parchment-900 mb-3">Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-parchment-700 mb-2">
                  Image Style
                </label>
                <select
                  value={gameState.imageStyle}
                  onChange={(e) => onImageStyleChange?.(e.target.value as GameState['imageStyle'])}
                  className="w-full bg-parchment-100 border border-parchment-300 rounded p-2 text-sm text-parchment-900"
                >
                  <option value="cinematic">Cinematic Concept Art</option>
                  <option value="pixel">Pixel Art</option>
                  <option value="watercolor">Watercolor Illustration</option>
                  <option value="comic">Comic Panel</option>
                </select>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* Mobile: Tab Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-parchment-200 border-t-2 border-parchment-400 z-10">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setIsMobileOpen(true);
              }}
              className={`flex-1 py-3 text-center text-sm font-semibold ${
                activeTab === tab.id
                  ? 'bg-parchment-300 text-parchment-900'
                  : 'text-parchment-700 hover:bg-parchment-250'
              }`}
            >
              <div>{tab.icon}</div>
              <div className="text-xs mt-1">{tab.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile: Content Panel (Slide up) */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-20" onClick={() => setIsMobileOpen(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-parchment-50 rounded-t-lg p-6 max-h-[70vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsMobileOpen(false)}
              className="absolute top-4 right-4 text-parchment-700 hover:text-parchment-900"
            >
              ✕
            </button>
            {renderContent()}
          </div>
        </div>
      )}

      {/* Desktop: Sidebar */}
      <div className="hidden lg:block w-80 bg-parchment-50 border-l-2 border-parchment-300 p-6 overflow-y-auto h-screen sticky top-0">
        <div className="mb-6">
          <div className="flex gap-2 border-b border-parchment-300 pb-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1 rounded text-sm font-semibold ${
                  activeTab === tab.id
                    ? 'bg-parchment-300 text-parchment-900'
                    : 'text-parchment-700 hover:bg-parchment-200'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
        {renderContent()}
      </div>
    </>
  );
}

