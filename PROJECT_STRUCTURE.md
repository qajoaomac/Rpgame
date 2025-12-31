# Project Structure

Complete file tree for the RPGame project.

```
Rpgame/
├── .gitignore
├── .env.example (blocked, but instructions in README)
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
├── README.md
├── PROMPTS.md
├── SEED_CONTENT.md
├── PROJECT_STRUCTURE.md
│
├── components/
│   ├── StoryFeed.tsx          # Displays scenes with images
│   ├── ChoicePanel.tsx        # Choice buttons UI
│   ├── Sidebar.tsx            # Stats, inventory, quests panel
│   ├── CombatPanel.tsx        # Combat interface
│   ├── SaveLoadModal.tsx      # Save/load game modal
│   └── DebugPanel.tsx         # Debug JSON viewer
│
├── lib/
│   ├── gameState.ts           # Game state management (load/save/export/import)
│   ├── combat.ts              # Combat system logic
│   └── seedContent.ts         # Initial items, enemies, quests
│
├── pages/
│   ├── _app.tsx               # Next.js app wrapper
│   ├── index.tsx              # Main game page
│   │
│   └── api/
│       ├── story/
│       │   └── next.ts        # Story generation API endpoint
│       └── image/
│           ├── generate.ts    # Image generation API endpoint
│           └── regenerate.ts # Image regeneration API endpoint
│
├── types/
│   └── game.ts                # TypeScript type definitions
│
└── styles/
    └── globals.css            # Global styles and Tailwind imports
```

## Key Files Explained

### Configuration
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `next.config.js` - Next.js configuration
- `tailwind.config.js` - Tailwind CSS theme (parchment colors)

### Core Game Logic
- `lib/gameState.ts` - All state management functions
- `lib/combat.ts` - Combat system calculations
- `lib/seedContent.ts` - Initial game content

### API Routes
- `pages/api/story/next.ts` - Calls OpenAI GPT-4 for narrative
- `pages/api/image/generate.ts` - Calls OpenAI DALL-E for images
- `pages/api/image/regenerate.ts` - Regenerates specific images

### Frontend
- `pages/index.tsx` - Main game page, orchestrates everything
- `components/StoryFeed.tsx` - Renders story scenes
- `components/ChoicePanel.tsx` - Displays player choices
- `components/Sidebar.tsx` - Character stats and info
- `components/CombatPanel.tsx` - Combat UI
- `components/SaveLoadModal.tsx` - Save/load interface
- `components/DebugPanel.tsx` - Debug tools

### Types
- `types/game.ts` - All TypeScript interfaces

## Quick Start Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Environment Setup

Create `.env.local`:
```env
OPENAI_API_KEY=your_key_here
MAX_IMAGES_PER_SESSION=10
MAX_IMAGES_PER_HOUR=20
```

