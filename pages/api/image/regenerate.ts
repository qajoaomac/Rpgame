// API route for regenerating a specific scene image

import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';

// GitHub Models endpoint for image generation
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GITHUB_PAT;
const USE_GITHUB_MODELS = !!GITHUB_TOKEN;
const GITHUB_MODELS_ENDPOINT = 'https://models.github.ai/inference';
// Try DALL-E models first (they support image generation)
// GPT models are text-only and won't work for images
const GITHUB_IMAGE_MODEL = process.env.GITHUB_IMAGE_MODEL || 'openai/dall-e-3';

// Initialize OpenAI client - use GitHub endpoint if using GitHub token
const openai = new OpenAI({
  apiKey: GITHUB_TOKEN || process.env.OPENAI_API_KEY,
  baseURL: USE_GITHUB_MODELS ? GITHUB_MODELS_ENDPOINT : undefined,
});

const STYLE_MODIFIERS = {
  cinematic: 'cinematic concept art, dramatic lighting, epic composition, fantasy art style, highly detailed, professional digital painting',
  pixel: 'pixel art style, 16-bit retro game aesthetic, vibrant colors, nostalgic RPG game graphics',
  watercolor: 'watercolor illustration, soft brush strokes, artistic painting, dreamy atmosphere, hand-painted style',
  comic: 'comic book panel style, bold lines, dynamic composition, graphic novel aesthetic, vibrant colors',
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ imageUrl: string } | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, style = 'cinematic' } = req.body as {
      prompt: string;
      style?: string;
    };

    if (!prompt) {
      return res.status(400).json({ error: 'Image prompt is required' });
    }

    const styleModifier = STYLE_MODIFIERS[style as keyof typeof STYLE_MODIFIERS] || STYLE_MODIFIERS.cinematic;
    const enhancedPrompt = `${prompt}. Style: ${styleModifier}. No text, no watermarks, no gore, no sexual content, safe for work, high quality, detailed artwork.`;

    // Try GitHub Models API first, then fallback to OpenAI
    let imageUrl: string | null = null;

    // Try GitHub Models API if token is available
    if (USE_GITHUB_MODELS) {
      try {
        const imageResponse = await openai.images.generate({
          model: GITHUB_IMAGE_MODEL,
          prompt: enhancedPrompt,
          n: 1,
          size: '1024x1024',
          quality: 'standard',
          response_format: 'url',
        });

        imageUrl = imageResponse.data[0]?.url || null;
      } catch (error) {
        // Continue to fallback
      }
    }

    // Note: GPT models are text-only and cannot generate images
    // Fallback disabled per user request to only use GitHub Models
    // if (!imageUrl && process.env.OPENAI_API_KEY) {
    //   // Fallback disabled
    // }

    if (!imageUrl) {
      return res.status(503).json({
        error: `Failed to regenerate image: GPT models (like ${GITHUB_IMAGE_MODEL}) are text-only and cannot generate images. Please use the "Skip Images" option.`,
      });
    }

    res.status(200).json({ imageUrl });
  } catch (error: any) {
    console.error('Image regeneration error:', error);
    res.status(500).json({
      error: error.message || 'Failed to regenerate image',
    });
  }
}

