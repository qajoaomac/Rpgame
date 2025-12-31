# Example Prompts Used in RPGame

This document contains the example prompts used for the Story Director and Image Generation systems.

## Story Director Prompt

The Story Director is the core narrative engine. It receives the current game state and generates the next scene.

### Base Prompt Template

```
You are a Story Director for a single-player RPG game. Your role is to generate engaging narrative scenes based on the current game state.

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
- If certain flags are set, reference them in the narrative
```

### Context Addition

The base prompt is enhanced with:

```
CURRENT GAME STATE:
Location: The Crossroads | Time: morning, Day 1 | Health: 100/100 | Stamina: 50/50 | Stats: CHA 10, INT 10, LUCK 10 | Inventory: | Active Quests: The Path Forward | Flags: 

RECENT STORY HISTORY:
[The Crossroads]: You stand at a crossroads, three paths stretching before you. The morning mist clings to the ground, and the ancient stones beneath your feet bear weathered runes...

LAST CHOICE MADE: choice_path_forest

IMAGE STYLE PREFERENCE: cinematic
```

## Image Prompt Builder

Image prompts are constructed from the Story Director's `image_prompt` field and enhanced with style modifiers.

### Style Modifiers

#### Cinematic
```
cinematic concept art, dramatic lighting, epic composition, fantasy art style, highly detailed, professional digital painting
```

#### Pixel Art
```
pixel art style, 16-bit retro game aesthetic, vibrant colors, nostalgic RPG game graphics
```

#### Watercolor
```
watercolor illustration, soft brush strokes, artistic painting, dreamy atmosphere, hand-painted style
```

#### Comic Panel
```
comic book panel style, bold lines, dynamic composition, graphic novel aesthetic, vibrant colors
```

### Enhanced Prompt Example

**Original from Story Director:**
```
A dark forest path at dawn, misty atmosphere, a lone traveler at a crossroads, three paths diverging, mysterious ancient stones, cinematic wide angle, soft morning light filtering through trees, fantasy RPG style
```

**Enhanced for Cinematic Style:**
```
A dark forest path at dawn, misty atmosphere, a lone traveler at a crossroads, three paths diverging, mysterious ancient stones, cinematic wide angle, soft morning light filtering through trees, fantasy RPG style. Style: cinematic concept art, dramatic lighting, epic composition, fantasy art style, highly detailed, professional digital painting. No text, no watermarks, no gore, no sexual content, safe for work, high quality, detailed artwork.
```

## Example Scene Output

### JSON Response from Story Director

```json
{
  "scene_title": "The Whispering Woods",
  "scene_text": "You step into the forest, the ancient trees towering above you like silent guardians. The path narrows, and the morning mist grows thicker, obscuring what lies ahead. Strange sounds echo from the depths—whispers that might be the wind, or something else entirely. Your footsteps crunch on fallen leaves, and you notice strange symbols carved into the bark of nearby trees. They seem to pulse with a faint, otherworldly light. A choice lies before you: follow the main path deeper into the woods, investigate the symbols, or take a detour through a clearing where sunlight breaks through the canopy.",
  "choices": [
    {
      "id": "choice_deeper",
      "label": "Follow the path deeper into the woods",
      "effects_summary": "Advances time, may encounter danger, increases exploration flag"
    },
    {
      "id": "choice_symbols",
      "label": "Investigate the glowing symbols",
      "effects_summary": "Increases intelligence, may discover secret, adds item"
    },
    {
      "id": "choice_clearing",
      "label": "Take the detour through the clearing",
      "effects_summary": "Restores stamina, safer path, may miss opportunities"
    }
  ],
  "state_updates": {
    "statChanges": {},
    "inventoryChanges": {},
    "flagChanges": {
      "entered_forest": true
    },
    "relationshipChanges": {},
    "locationChange": "The Whispering Woods",
    "timeChange": 1,
    "questUpdates": {
      "progress": {
        "questId": "main_quest",
        "progress": 25
      }
    }
  },
  "image_prompt": "A dark fantasy forest scene at dawn, misty atmosphere, ancient towering trees with glowing runic symbols carved into bark, a lone traveler on a narrow path, three diverging paths visible, soft morning light filtering through dense canopy, mysterious and atmospheric, wide cinematic angle, fantasy RPG game art style"
}
```

## Tips for Customization

### Changing the Setting

To change from Dark Fantasy to another setting, modify the base prompt:

**Cozy Fantasy:**
```
GAME SETTING: Cozy Fantasy
TONE: Warm, comforting, with gentle adventures and friendly characters
```

**Sci-Fi:**
```
GAME SETTING: Science Fiction
TONE: Futuristic, technological, with space exploration and cyberpunk elements
```

**Cyberpunk:**
```
GAME SETTING: Cyberpunk
TONE: Neon-lit, gritty, with corporate intrigue and augmented reality
```

### Adjusting Narrative Length

Change the word count requirement:
```
Generate a compelling scene (100-200 words) that...
```
or
```
Generate a compelling scene (400-600 words) that...
```

### Adding More Constraints

Add to the IMPORTANT section:
```
- Include at least one NPC interaction per scene
- Reference the player's inventory items when relevant
- Create consequences for previous choices
```

## Safety and Content Filtering

The image generation includes explicit safety constraints:

```
No text, no watermarks, no gore, no sexual content, safe for work, high quality, detailed artwork
```

These are applied to every image prompt automatically. The Story Director is also instructed to avoid inappropriate content in narrative text.

