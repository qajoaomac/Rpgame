// Story feed component - displays scenes with text and images

import React, { useState } from 'react';
import { Scene } from '@/types/game';

interface StoryFeedProps {
  scenes: Scene[];
  onRegenerateImage?: (sceneId: string) => void;
  imageStyle: string;
  skipImages?: boolean;
}

export default function StoryFeed({ scenes, onRegenerateImage, imageStyle, skipImages = false }: StoryFeedProps) {
  const [regenerating, setRegenerating] = useState<Set<string>>(new Set());

  const handleRegenerate = async (sceneId: string) => {
    if (!onRegenerateImage) return;
    
    setRegenerating(prev => new Set(prev).add(sceneId));
    try {
      await onRegenerateImage(sceneId);
    } finally {
      setRegenerating(prev => {
        const next = new Set(prev);
        next.delete(sceneId);
        return next;
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {scenes.map((scene, index) => (
        <div
          key={scene.id}
          className="bg-parchment-50 border-2 border-parchment-300 rounded-lg p-6 shadow-lg"
        >
          {/* Scene Title */}
          <h2 className="text-2xl font-bold text-parchment-900 mb-3 font-serif">
            {scene.title}
          </h2>

          {/* Scene Image */}
          {!skipImages && scene.imageUrl && (
            <div className="mb-4 relative rounded-lg overflow-hidden border-2 border-parchment-400">
              <div className="relative w-full aspect-square">
                <img
                  src={scene.imageUrl}
                  alt={scene.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {onRegenerateImage && (
                <button
                  onClick={() => handleRegenerate(scene.id)}
                  disabled={regenerating.has(scene.id)}
                  className="absolute top-2 right-2 bg-parchment-800 text-white px-3 py-1 rounded text-sm hover:bg-parchment-900 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {regenerating.has(scene.id) ? 'Regenerating...' : '🔄 Regenerate'}
                </button>
              )}
            </div>
          )}

          {/* Scene Text */}
          <div className="text-parchment-800 leading-relaxed font-serif text-lg whitespace-pre-wrap">
            {scene.text}
          </div>

          {/* Scene Timestamp */}
          <div className="mt-4 text-sm text-parchment-600 italic">
            Scene {index + 1} • {new Date(scene.timestamp).toLocaleTimeString()}
          </div>
        </div>
      ))}
    </div>
  );
}

