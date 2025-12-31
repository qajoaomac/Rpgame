// API route for generating scene images

import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';

// Image generation providers
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GITHUB_PAT;
const USE_GITHUB_MODELS = !!GITHUB_TOKEN;
const GITHUB_MODELS_ENDPOINT = 'https://models.github.ai/inference';
const GITHUB_IMAGE_MODEL = process.env.GITHUB_IMAGE_MODEL || 'openai/dall-e-3';

// Puter.js - Free unlimited image generation (User-Pays model)
// No API key needed! Users pay for their own usage
// Reference: https://developer.puter.com/tutorials/free-unlimited-image-generation-api/
const USE_PUTER = process.env.USE_PUTER_IMAGES !== 'false'; // Default to true
const PUTER_IMAGE_MODEL = process.env.PUTER_IMAGE_MODEL || 'dall-e-3'; // Options: dall-e-3, gpt-image-1, stable-diffusion-3, flux, etc.

// Initialize OpenAI client - use GitHub endpoint if using GitHub token
const openai = new OpenAI({
  apiKey: GITHUB_TOKEN || process.env.OPENAI_API_KEY,
  baseURL: USE_GITHUB_MODELS ? GITHUB_MODELS_ENDPOINT : undefined,
});

// Rate limiting (simple in-memory store - in production, use Redis or similar)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const MAX_IMAGES_PER_SESSION = parseInt(process.env.MAX_IMAGES_PER_SESSION || '10', 10);
const MAX_IMAGES_PER_HOUR = parseInt(process.env.MAX_IMAGES_PER_HOUR || '20', 10);
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour

function checkRateLimit(sessionId: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const limit = rateLimitMap.get(sessionId);

  if (!limit || now > limit.resetTime) {
    rateLimitMap.set(sessionId, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return { allowed: true, remaining: MAX_IMAGES_PER_HOUR - 1 };
  }

  if (limit.count >= MAX_IMAGES_PER_HOUR) {
    return { allowed: false, remaining: 0 };
  }

  limit.count += 1;
  return { allowed: true, remaining: MAX_IMAGES_PER_HOUR - limit.count };
}

// Style modifiers for image prompts
const STYLE_MODIFIERS = {
  cinematic: 'cinematic concept art, dramatic lighting, epic composition, fantasy art style, highly detailed, professional digital painting',
  pixel: 'pixel art style, 16-bit retro game aesthetic, vibrant colors, nostalgic RPG game graphics',
  watercolor: 'watercolor illustration, soft brush strokes, artistic painting, dreamy atmosphere, hand-painted style',
  comic: 'comic book panel style, bold lines, dynamic composition, graphic novel aesthetic, vibrant colors',
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ imageUrl: string; metadata?: any } | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, style = 'cinematic', sessionId = 'default' } = req.body as {
      prompt: string;
      style?: string;
      sessionId?: string;
    };

    if (!prompt) {
      return res.status(400).json({ error: 'Image prompt is required' });
    }

    // Check rate limiting
    const rateLimit = checkRateLimit(sessionId);
    if (!rateLimit.allowed) {
      return res.status(429).json({
        error: `Rate limit exceeded. Maximum ${MAX_IMAGES_PER_HOUR} images per hour.`,
      });
    }

    // Enhance prompt with style and safety constraints
    const styleModifier = STYLE_MODIFIERS[style as keyof typeof STYLE_MODIFIERS] || STYLE_MODIFIERS.cinematic;
    const enhancedPrompt = `${prompt}. Style: ${styleModifier}. No text, no watermarks, no gore, no sexual content, safe for work, high quality, detailed artwork.`;

    // Try Puter.js first (free, unlimited, no API key needed!)
    // Puter.js uses a "User-Pays" model - free for developers, users pay for their usage
    // Then try GitHub Models if Puter is disabled
    let imageUrl: string | null = null;
    let imageError: any = null;

    // Try Puter.js API (free, unlimited image generation)
    // Note: Puter.js is primarily frontend-focused, but we'll try their backend API
    if (USE_PUTER) {
      try {
        console.log('Trying Puter.js for image generation with model:', PUTER_IMAGE_MODEL);
        
        // Puter.js API endpoint
        // Note: Puter.js is primarily frontend-focused, but we'll try their API
        // If this doesn't work, we may need to implement a frontend proxy
        const puterApiUrl = 'https://api.puter.com/v1/ai/txt2img';
        
        // Determine quality setting based on model
        let quality: string | undefined;
        if (PUTER_IMAGE_MODEL === 'dall-e-3') {
          quality = 'hd';
        } else if (PUTER_IMAGE_MODEL === 'gpt-image-1' || PUTER_IMAGE_MODEL === 'gpt-image-1-mini') {
          quality = 'high';
        }
        
        const puterResponse = await fetch(puterApiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'RPGame/1.0',
          },
          body: JSON.stringify({
            prompt: enhancedPrompt,
            model: PUTER_IMAGE_MODEL,
            ...(quality && { quality }),
          }),
        });

        if (puterResponse.ok) {
          const puterData = await puterResponse.json();
          // Puter might return different formats - handle various response types
          imageUrl = puterData.url || puterData.imageUrl || puterData.data?.url || puterData.image;
          
          // If it's base64, convert to data URL
          if (!imageUrl && puterData.data && typeof puterData.data === 'string') {
            imageUrl = `data:image/png;base64,${puterData.data}`;
          }
          
          if (imageUrl) {
            console.log('✅ Image generated via Puter.js');
          } else {
            console.log('Puter.js response format:', JSON.stringify(puterData).substring(0, 200));
          }
        } else {
          const errorText = await puterResponse.text();
          throw new Error(`Puter API returned ${puterResponse.status}: ${errorText.substring(0, 200)}`);
        }
      } catch (error: any) {
        imageError = error;
        console.log('Puter.js API failed:', error.message);
        // Continue to try GitHub Models as fallback
      }
    }

    // Try GitHub Models API if Puter didn't work
    if (!imageUrl && USE_GITHUB_MODELS) {
      try {
        console.log('Trying GitHub Models API for image generation with model:', GITHUB_IMAGE_MODEL);
        
        const imageResponse = await openai.images.generate({
          model: GITHUB_IMAGE_MODEL,
          prompt: enhancedPrompt,
          n: 1,
          size: '1024x1024',
          quality: 'standard',
          response_format: 'url',
        });

        imageUrl = imageResponse.data[0]?.url || null;
        if (imageUrl) {
          console.log('Image generated via GitHub Models API');
        }
      } catch (error: any) {
        imageError = error;
        console.log('GitHub Models API for images failed:', error.message);
      }
    }
    // Note: GPT models (like gpt-5-mini) are text-only and cannot generate images
    // The images.generate() endpoint will return 404 for text models

    // Return success if we got an image
    if (imageUrl) {
      return res.status(200).json({
        imageUrl,
        metadata: {
          style,
          prompt: enhancedPrompt,
          remaining: rateLimit.remaining,
          source: imageUrl && USE_PUTER ? 'puter' : (USE_GITHUB_MODELS ? 'github' : 'openai'),
        },
      });
    }

    // If all attempts failed, return error
    const errorMessage = imageError?.message || 'Failed to generate image';
    
    // If all methods failed
    if (!imageUrl) {
      if (USE_PUTER && USE_GITHUB_MODELS) {
        return res.status(503).json({
          error: `Image generation failed: Both Puter.js and GitHub Models failed. ${imageError?.message || 'Please use the "Skip Images" option.'}`,
        });
      } else if (USE_GITHUB_MODELS) {
        return res.status(503).json({
          error: `Image generation failed: GPT models (like ${GITHUB_IMAGE_MODEL}) are text-only and cannot generate images. Please use the "Skip Images" option or enable Puter.js by setting USE_PUTER_IMAGES=true.`,
        });
      }
    }
    
    return res.status(500).json({
      error: `Image generation failed: ${errorMessage}`,
    });

  } catch (error: any) {
    console.error('Image generation error:', error);
    
    // Handle specific OpenAI errors
    if (error.response?.status === 429) {
      return res.status(429).json({
        error: 'OpenAI rate limit exceeded. Please try again later.',
      });
    }

    res.status(500).json({
      error: error.message || 'Failed to generate image',
    });
  }
}

