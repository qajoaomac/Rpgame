# RPGame - AI-Powered Browser RPG

A single-player browser RPG featuring AI-generated narrative, dynamic storytelling, and procedural scene illustrations. Built with Next.js and powered by OpenAI's GPT-4 and DALL-E.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

## Features

- **AI-Generated Narrative** - Branching storylines that adapt to player choices
- **Dynamic Illustrations** - Scene images generated in multiple art styles (Cinematic, Pixel Art, Watercolor, Comic)
- **Character Progression** - Stats system with Health, Stamina, Charisma, Intelligence, and Luck
- **Inventory System** - Collect items, use consumables, craft new equipment
- **Turn-Based Combat** - Strategic battles with special moves and abilities
- **Quest Tracking** - Active and completed quest management
- **Save/Load System** - Export and import game state as JSON
- **Responsive Design** - Optimized for desktop and mobile

## Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **AI (Text)** | GitHub Models API / OpenAI GPT-4 |
| **AI (Images)** | DALL-E 3 / Puter.js |
| **State** | React Hooks + localStorage |

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│   React UI      │────▶│  API Routes     │
│   (Next.js)     │◀────│  (Next.js)      │
└─────────────────┘     └────────┬────────┘
                                 │
                    ┌────────────┴────────────┐
                    ▼                         ▼
           ┌───────────────┐         ┌───────────────┐
           │  GPT-4 API    │         │   DALL-E 3    │
           │  (Narrative)  │         │   (Images)    │
           └───────────────┘         └───────────────┘
```

## Getting Started

```bash
# Clone the repository
git clone https://github.com/qajoaomac/Rpgame.git
cd Rpgame

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your API keys

# Run development server
npm run dev

# Open http://localhost:3000
```

## Environment Variables

```env
# Option A: GitHub Models (Recommended)
GITHUB_TOKEN=your_github_pat

# Option B: Direct OpenAI
OPENAI_API_KEY=your_openai_key

# Rate limiting (optional)
MAX_IMAGES_PER_SESSION=10
MAX_IMAGES_PER_HOUR=20
```

## Project Structure

```
Rpgame/
├── components/           # React UI components
│   ├── StoryFeed.tsx    # Story display with images
│   ├── ChoicePanel.tsx  # Player choice buttons
│   ├── Sidebar.tsx      # Stats, inventory, quests
│   ├── CombatPanel.tsx  # Battle interface
│   └── SaveLoadModal.tsx
├── lib/                  # Game logic
│   ├── gameState.ts     # State management
│   ├── combat.ts        # Combat system
│   └── seedContent.ts   # Initial content
├── pages/
│   ├── api/             # API routes
│   │   ├── story/next.ts
│   │   └── image/generate.ts
│   └── index.tsx        # Main game page
└── types/
    └── game.ts          # TypeScript definitions
```

## Game Design

### Stats System
- **Health** - Life force (0 = defeat)
- **Stamina** - Energy for actions
- **Charisma** - Social interactions
- **Intelligence** - Problem-solving & tactics
- **Luck** - Random event outcomes

### Combat
- Turn-based tactical combat
- Actions: Attack, Defend, Use Item, Flee
- Enemy special moves and abilities
- Loot and stat rewards on victory

## Cost Management

Built-in safeguards for API usage:
- Session and hourly image limits
- "Skip Images" option for text-only play
- Image caching per scene
- Estimated cost: $0.50-1.50 per full playthrough

## Deployment

Works with any Next.js-compatible platform:
- **Vercel** (recommended)
- **Netlify**
- **Railway**

## License

MIT
