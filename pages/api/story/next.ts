// API route for generating the next story scene

import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';
import { StoryResponse, GameState } from '@/types/game';
import { getStateSummary } from '@/lib/gameState';

// Support both GitHub Marketplace Models and direct OpenAI
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GITHUB_PAT;
const USE_GITHUB_MODELS = !!GITHUB_TOKEN;
const GITHUB_MODEL = process.env.GITHUB_MODEL || 'openai/gpt-5-mini'; // Model from GitHub Marketplace (use gpt-5-mini as default)

// Initialize OpenAI client
// GitHub Models use OpenAI-compatible API at https://models.github.ai/inference
const GITHUB_MODELS_ENDPOINT = 'https://models.github.ai/inference';

// For GitHub models, use the GitHub inference endpoint
// For OpenAI, use default endpoint
const openai = new OpenAI({
  apiKey: GITHUB_TOKEN || process.env.OPENAI_API_KEY,
  baseURL: USE_GITHUB_MODELS ? GITHUB_MODELS_ENDPOINT : undefined,
});

// Story Director prompt template
const STORY_DIRECTOR_PROMPT = `You are a Story Director for a single-player RPG game. Your role is to generate engaging narrative scenes based on the current game state.

GAME SETTING: Dark Fantasy
TONE: Atmospheric, mysterious, with moments of hope and danger

INSTRUCTIONS:
1. Read the current game state and recent story history
2. Generate a compelling scene (200-400 words) that:
   - Advances the narrative naturally
   - Reflects the player's choices and current state
   - Includes vivid descriptions of the environment
   - Maintains story coherence
3. Create 2-4 meaningful choices that affect the story
4. Determine state updates based on the scene
5. Generate a detailed image prompt for visual representation

OUTPUT FORMAT (JSON only, no markdown):
{
  "scene_title": "Title of the scene",
  "scene_text": "200-400 word narrative text describing what happens",
  "choices": [
    {
      "id": "choice_1",
      "label": "What the player sees as the choice option",
      "effects_summary": "Brief description of what this choice affects (for debugging)"
    }
  ],
  "state_updates": {
    "statChanges": {},
    "inventoryChanges": {},
    "flagChanges": {},
    "relationshipChanges": {},
    "locationChange": "",
    "timeChange": 0,
    "questUpdates": {}
  },
  "image_prompt": "Detailed image description including: setting, mood, time of day, key characters, composition, camera angle, lighting, style. Avoid text, watermarks, gore, or sexual content."
}

IMPORTANT:
- Keep choices meaningful and impactful
- Ensure state updates are logical
- Image prompts should be detailed and visual
- Maintain consistency with previous scenes
- If the player is in combat, reflect that in the scene
- If health is low, create tension
- If certain flags are set, reference them in the narrative`;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<StoryResponse | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Debug: Log configuration (don't log full token)
    console.log('Story API called:', {
      hasGithubToken: !!GITHUB_TOKEN,
      githubTokenPrefix: GITHUB_TOKEN ? GITHUB_TOKEN.substring(0, 10) + '...' : 'none',
      useGithubModels: USE_GITHUB_MODELS,
      githubModel: GITHUB_MODEL,
      hasOpenAIToken: !!process.env.OPENAI_API_KEY,
    });

    const { gameState, choiceId, imageStyle } = req.body as {
      gameState: GameState;
      choiceId?: string;
      imageStyle?: string;
    };

    if (!gameState) {
      return res.status(400).json({ error: 'Game state is required' });
    }

    // Build context for the Story Director
    const stateSummary = getStateSummary(gameState);
    const recentHistory = gameState.storyMemory
      .slice(-3)
      .map(s => `[${s.title}]: ${s.text.substring(0, 150)}...`)
      .join('\n\n');

    const contextPrompt = `CURRENT GAME STATE:
${stateSummary}

RECENT STORY HISTORY:
${recentHistory || 'This is the beginning of the adventure.'}

${choiceId ? `LAST CHOICE MADE: ${choiceId}` : 'STARTING THE GAME'}

IMAGE STYLE PREFERENCE: ${imageStyle || 'cinematic'}

Generate the next scene following the instructions above.`;

    const fullPrompt = `${STORY_DIRECTOR_PROMPT}\n\n${contextPrompt}`;

    // Use GitHub Marketplace model or fallback to OpenAI
    const modelName = USE_GITHUB_MODELS ? GITHUB_MODEL : (process.env.OPENAI_MODEL || 'gpt-4-turbo-preview');
    
    // Use GitHub Models API or OpenAI API
    let completion;
    try {
      if (USE_GITHUB_MODELS) {
        // Use GitHub Models inference endpoint with OpenAI SDK
        // Endpoint: https://models.github.ai/inference
        // Model format: openai/gpt-5-mini (with provider prefix)
        console.log('Using GitHub Models API:', GITHUB_MODELS_ENDPOINT, 'with model:', GITHUB_MODEL);
        
        completion = await openai.chat.completions.create({
          model: GITHUB_MODEL, // Use full model name with provider prefix, e.g., "openai/gpt-5-mini"
          messages: [
            {
              role: 'system',
              content: 'You are a Story Director for an RPG game. Always respond with valid JSON only, no markdown formatting, no code blocks.',
            },
            {
              role: 'user',
              content: fullPrompt,
            },
          ],
          temperature: 0.8,
          max_tokens: 1500,
          response_format: { type: 'json_object' },
        });
        
        console.log('Successfully got completion from GitHub Models API');
      } else {
        // Direct OpenAI API (fallback if no GitHub token)
        console.log('Using direct OpenAI API with model:', modelName);
        
        completion = await openai.chat.completions.create({
          model: modelName,
          messages: [
            {
              role: 'system',
              content: 'You are a Story Director for an RPG game. Always respond with valid JSON only, no markdown formatting, no code blocks.',
            },
            {
              role: 'user',
              content: fullPrompt,
            },
          ],
          temperature: 0.8,
          max_tokens: 1500,
          response_format: { type: 'json_object' },
        });
      }
    } catch (error: any) {
      console.error('Model API error details:', {
        message: error.message,
        status: error.status,
        statusText: error.statusText,
        response: error.response?.data,
        code: error.code,
      });
      
      // Extract more detailed error message
      let errorMsg = error.message || 'Unknown error';
      if (error.response?.data) {
        const errorData = error.response.data;
        if (typeof errorData === 'string') {
          errorMsg = errorData;
        } else if (errorData.error?.message) {
          errorMsg = errorData.error.message;
        } else if (errorData.message) {
          errorMsg = errorData.message;
        }
      }
      
      // Add status code if available
      if (error.status) {
        errorMsg = `[${error.status}] ${errorMsg}`;
      }
      
      throw new Error(`Failed to call AI model: ${errorMsg}`);
    }

    const responseText = completion.choices[0]?.message?.content;
    if (!responseText) {
      throw new Error('No response from AI model');
    }

    // Parse JSON response
    let storyResponse: StoryResponse;
    try {
      storyResponse = JSON.parse(responseText);
    } catch (parseError) {
      // Try to extract JSON if wrapped in markdown
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        storyResponse = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse JSON response');
      }
    }

    // Validate response structure
    if (!storyResponse.scene_title || !storyResponse.scene_text || !storyResponse.choices) {
      throw new Error('Invalid response structure');
    }

    // Ensure at least 2 choices
    if (storyResponse.choices.length < 2) {
      storyResponse.choices.push({
        id: 'continue',
        label: 'Continue forward',
        effects_summary: 'No significant changes',
      });
    }

    // Limit to 4 choices max
    if (storyResponse.choices.length > 4) {
      storyResponse.choices = storyResponse.choices.slice(0, 4);
    }

    res.status(200).json(storyResponse);
    } catch (error: any) {
      console.error('Story generation error:', error);
      const errorMessage = error.message || 'Failed to generate story';
      
      // Provide more helpful error messages
      let userMessage = errorMessage;
      if (errorMessage.includes('GitHub API')) {
        userMessage = `GitHub API error: ${errorMessage}. Please check your GITHUB_TOKEN and ensure it has access to GitHub Marketplace Models.`;
      } else if (errorMessage.includes('401') || errorMessage.includes('403')) {
        userMessage = 'Authentication failed. Please check your GITHUB_TOKEN is valid and has the correct permissions.';
      } else if (errorMessage.includes('404')) {
        userMessage = `Model not found: ${GITHUB_MODEL}. Please check if this model is available in GitHub Marketplace.`;
      }
      
      res.status(500).json({
        error: userMessage,
      });
    }
}

