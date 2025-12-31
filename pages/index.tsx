// Main game page

import React, { useState, useEffect, useCallback } from 'react';
import { GameState, Scene, Choice, StoryResponse } from '@/types/game';
import {
  getInitialGameState,
  loadGameState,
  saveGameState,
  applyStateUpdate,
  addSceneToMemory,
} from '@/lib/gameState';
import { processCombatAction } from '@/lib/combat';
import StoryFeed from '@/components/StoryFeed';
import ChoicePanel from '@/components/ChoicePanel';
import Sidebar from '@/components/Sidebar';
import SaveLoadModal from '@/components/SaveLoadModal';
import DebugPanel from '@/components/DebugPanel';
import CombatPanel from '@/components/CombatPanel';

export default function GamePage() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [currentChoices, setCurrentChoices] = useState<Choice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [showSaveLoad, setShowSaveLoad] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [skipImages, setSkipImages] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  // Helper function to generate image via backend API
  const generateImageViaBackend = async (
    scene: Scene,
    prompt: string,
    style: string,
    sessionId: string
  ) => {
    const imageResponse = await fetch('/api/image/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        style,
        sessionId,
      }),
    });

    if (imageResponse.ok) {
      const imageData = await imageResponse.json();
      scene.imageUrl = imageData.imageUrl;
    }
  };

  // Helper function to get style modifier
  const getStyleModifier = (style: string): string => {
    const modifiers: Record<string, string> = {
      cinematic: 'cinematic concept art, dramatic lighting, epic composition, fantasy art style, highly detailed, professional digital painting',
      pixel: 'pixel art style, 16-bit retro game aesthetic, vibrant colors, nostalgic RPG game graphics',
      watercolor: 'watercolor illustration, soft brush strokes, artistic painting, dreamy atmosphere, hand-painted style',
      comic: 'comic book panel style, bold lines, dynamic composition, graphic novel aesthetic, vibrant colors',
    };
    return modifiers[style] || modifiers.cinematic;
  };

  // Initialize game
  useEffect(() => {
    const saved = loadGameState();
    if (saved && saved.storyMemory.length > 0) {
      setGameState(saved);
      setScenes(saved.storyMemory);
      // Load last scene's choices if available
      const lastScene = saved.storyMemory[saved.storyMemory.length - 1];
      if (lastScene && lastScene.choices) {
        setCurrentChoices(lastScene.choices);
      } else {
        // Need to generate next scene
        generateNextScene(saved, undefined);
      }
    } else {
      // New game
      const initialState = getInitialGameState();
      setGameState(initialState);
      saveGameState(initialState);
      generateNextScene(initialState, undefined);
    }
  }, []);

  // Generate next scene
  const generateNextScene = useCallback(async (state: GameState, choiceId?: string) => {
    setIsLoading(true);
    setLoadingMessage('Writing...');

    try {
      // Call story API
      const response = await fetch('/api/story/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameState: state,
          choiceId,
          imageStyle: state.imageStyle,
        }),
      });

      if (!response.ok) {
        // Try to get the error message from the response
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to generate story`);
      }

      const storyData: StoryResponse = await response.json();

      // Apply state updates
      let updatedState = applyStateUpdate(state, storyData.state_updates);
      
      // Create new scene
      const newScene: Scene = {
        id: `scene_${Date.now()}`,
        title: storyData.scene_title,
        text: storyData.scene_text,
        imagePrompt: storyData.image_prompt,
        choices: storyData.choices.map(c => ({
          id: c.id,
          label: c.label,
          effects: storyData.state_updates, // Simplified
        })),
        timestamp: Date.now(),
      };

      // Generate image if not skipping
      if (!skipImages && storyData.image_prompt) {
        setLoadingMessage('Illustrating...');
        try {
          // Try Puter.js first (frontend, free, no API key needed)
          // Puter.js must be loaded from frontend - it's designed for client-side use
          if (typeof window !== 'undefined' && (window as any).puter) {
            try {
              const puter = (window as any).puter;
              const puterModel = 'dall-e-3'; // Default model
              const styleModifier = getStyleModifier(updatedState.imageStyle);
              const enhancedPrompt = `${storyData.image_prompt}. Style: ${styleModifier}. No text, no watermarks, no gore, no sexual content, safe for work, high quality, detailed artwork.`;
              
              // Use Puter.js from frontend
              const options: any = { 
                model: puterModel,
                quality: 'hd' // DALL-E 3 supports 'hd' quality
              };
              
              console.log('Generating image with Puter.js (frontend)...');
              const imageElement = await puter.ai.txt2img(enhancedPrompt, options);
              
              // Convert image element to data URL or blob URL
              if (imageElement) {
                if (imageElement.src) {
                  newScene.imageUrl = imageElement.src;
                } else if (imageElement instanceof HTMLImageElement) {
                  // Create a canvas to convert to data URL
                  const canvas = document.createElement('canvas');
                  canvas.width = imageElement.width || 1024;
                  canvas.height = imageElement.height || 1024;
                  const ctx = canvas.getContext('2d');
                  if (ctx) {
                    ctx.drawImage(imageElement, 0, 0);
                    newScene.imageUrl = canvas.toDataURL('image/png');
                  }
                }
                console.log('✅ Image generated via Puter.js (frontend)');
              }
            } catch (puterError: any) {
              console.log('Puter.js frontend failed:', puterError.message);
              // Fallback to backend API
              await generateImageViaBackend(newScene, storyData.image_prompt, updatedState.imageStyle, sessionId);
            }
          } else {
            // Puter.js not loaded yet, use backend API
            console.log('Puter.js not available, using backend API');
            await generateImageViaBackend(newScene, storyData.image_prompt, updatedState.imageStyle, sessionId);
          }
        } catch (error) {
          console.error('Image generation failed:', error);
          // Continue without image
        }
      }

      // Add scene to memory and update state
      updatedState = addSceneToMemory(updatedState, newScene);
      setGameState(updatedState);
      setScenes([...scenes, newScene]);
      setCurrentChoices(newScene.choices);
      saveGameState(updatedState);
    } catch (error: any) {
      console.error('Story generation error:', error);
      const errorMessage = error.message || 'Failed to generate story. Please try again.';
      alert(errorMessage);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [scenes, skipImages, sessionId]);

  // Handle combat action
  const handleCombatAction = useCallback(async (action: 'attack' | 'defend' | 'item' | 'flee') => {
    if (!gameState || isLoading || !gameState.combat) return;

    setIsLoading(true);
    setLoadingMessage('Processing combat...');

    try {
      const result = processCombatAction(gameState, action);
      setGameState(result.newState);
      saveGameState(result.newState);

      if (result.combatResult === 'continue') {
        // Still in combat, wait a moment then allow next action
        setTimeout(() => {
          setIsLoading(false);
          setLoadingMessage('');
        }, 1000);
      } else if (result.combatResult === 'victory') {
        // Combat won, generate next scene
        await generateNextScene(result.newState, `combat_victory_${gameState.combat.enemy.id}`);
      } else if (result.combatResult === 'defeat') {
        // Combat lost
        alert('You have been defeated! The story continues...');
        await generateNextScene(result.newState, `combat_defeat_${gameState.combat.enemy.id}`);
      } else if (result.combatResult === 'fled') {
        // Fled from combat
        await generateNextScene(result.newState, `combat_fled_${gameState.combat.enemy.id}`);
      }
    } catch (error) {
      console.error('Combat error:', error);
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [gameState, isLoading, generateNextScene]);

  // Handle choice selection
  const handleChoiceSelect = useCallback(async (choiceId: string) => {
    if (!gameState || isLoading) return;

    // Normal choice selection
    await generateNextScene(gameState, choiceId);
  }, [gameState, isLoading, generateNextScene]);

  // Handle image regeneration
  const handleRegenerateImage = useCallback(async (sceneId: string) => {
    if (!gameState) return;

    const scene = scenes.find(s => s.id === sceneId);
    if (!scene || !scene.imagePrompt) return;

    try {
      const response = await fetch('/api/image/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: scene.imagePrompt,
          style: gameState.imageStyle,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setScenes(prevScenes =>
          prevScenes.map(s => (s.id === sceneId ? { ...s, imageUrl: data.imageUrl } : s))
        );
      }
    } catch (error) {
      console.error('Image regeneration failed:', error);
      alert('Failed to regenerate image. Please try again.');
    }
  }, [gameState, scenes]);

  // Handle image style change
  const handleImageStyleChange = useCallback((style: GameState['imageStyle']) => {
    if (!gameState) return;
    const updated = { ...gameState, imageStyle: style };
    setGameState(updated);
    saveGameState(updated);
  }, [gameState]);

  // Handle save/load
  const handleLoad = useCallback((loadedState: GameState) => {
    setGameState(loadedState);
    setScenes(loadedState.storyMemory);
    saveGameState(loadedState);
    // Regenerate choices for last scene if needed
    if (loadedState.storyMemory.length > 0) {
      const lastScene = loadedState.storyMemory[loadedState.storyMemory.length - 1];
      if (lastScene.choices) {
        setCurrentChoices(lastScene.choices);
      } else {
        generateNextScene(loadedState, undefined);
      }
    }
  }, [generateNextScene]);

  if (!gameState) {
    return (
      <div className="min-h-screen bg-parchment-100 flex items-center justify-center">
        <div className="text-parchment-900 text-xl">Loading game...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-parchment-100">
      {/* Header */}
      <header className="bg-parchment-200 border-b-2 border-parchment-400 p-4 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-parchment-900 font-serif">RPGame</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSaveLoad(true)}
            className="bg-parchment-600 text-white px-4 py-2 rounded hover:bg-parchment-700 text-sm"
          >
            💾 Save/Load
          </button>
          <button
            onClick={() => setShowDebug(!showDebug)}
            className="bg-parchment-400 text-parchment-900 px-4 py-2 rounded hover:bg-parchment-500 text-sm"
          >
            🐛 Debug
          </button>
          <label className="flex items-center gap-2 text-sm text-parchment-700 cursor-pointer">
            <input
              type="checkbox"
              checked={skipImages}
              onChange={(e) => setSkipImages(e.target.checked)}
              className="rounded"
            />
            Skip Images
          </label>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row">
        {/* Story Feed */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto pb-24 lg:pb-8">
          <StoryFeed
            scenes={scenes}
            onRegenerateImage={handleRegenerateImage}
            imageStyle={gameState.imageStyle}
            skipImages={skipImages}
          />

          {/* Loading Indicator */}
          {isLoading && (
            <div className="bg-parchment-50 border-2 border-parchment-300 rounded-lg p-6 text-center">
              <div className="text-xl text-parchment-700 font-serif">{loadingMessage}</div>
              <div className="mt-4 animate-pulse">⏳</div>
            </div>
          )}

          {/* Choices or Combat */}
          {!isLoading && (
            <>
              {gameState.combat ? (
                <div className="mt-6">
                  <CombatPanel
                    combat={gameState.combat}
                    gameState={gameState}
                    onAction={handleCombatAction}
                    disabled={isLoading}
                  />
                </div>
              ) : (
                currentChoices.length > 0 && (
                  <div className="mt-6">
                    <ChoicePanel
                      choices={currentChoices}
                      onChoiceSelect={handleChoiceSelect}
                      disabled={isLoading}
                      showDebug={showDebug}
                    />
                  </div>
                )
              )}
            </>
          )}
        </main>

        {/* Sidebar */}
        <Sidebar gameState={gameState} onImageStyleChange={handleImageStyleChange} />
      </div>

      {/* Modals */}
      <SaveLoadModal
        isOpen={showSaveLoad}
        onClose={() => setShowSaveLoad(false)}
        gameState={gameState}
        onLoad={handleLoad}
      />
      <DebugPanel isOpen={showDebug} onClose={() => setShowDebug(false)} gameState={gameState} />

      {/* Disclaimer */}
      <div className="fixed bottom-0 left-0 right-0 bg-yellow-100 border-t-2 border-yellow-400 p-2 text-xs text-center text-yellow-900 lg:relative lg:bg-transparent lg:border-0 lg:p-4">
        <strong>Disclaimer:</strong> This game uses AI to generate content. All content is filtered for safety, but please use discretion. Images are generated using DALL-E and may take a moment to load.
      </div>
    </div>
  );
}

