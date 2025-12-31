# Puter.js Image Generation Setup

## What is Puter.js?

Puter.js provides **free, unlimited image generation** for developers using a "User-Pays" model:
- ✅ **Free for developers** - No API keys, no costs to you
- ✅ **Users pay for their own usage** - Each user covers their own costs
- ✅ **No backend required** - Works directly from frontend
- ✅ **Multiple models** - DALL-E 3, GPT Image, Stable Diffusion, Flux, etc.

Reference: https://developer.puter.com/tutorials/free-unlimited-image-generation-api/

## How It Works

Puter.js is designed for frontend use, but we're calling it from the backend API. The implementation tries to use Puter.js first, then falls back to GitHub Models if needed.

## Available Models

You can use any of these models (set in `.env.local`):

**Recommended:**
- `dall-e-3` - High quality, HD support
- `gpt-image-1` - Fast, good quality
- `stable-diffusion-3` - Open source, high quality

**Other options:**
- `flux.1-schnell` - Very fast
- `flux.1-pro` - High quality
- `gpt-image-1.5` - Latest GPT image model
- And many more (see Puter.js docs)

## Configuration

In `.env.local`:
```env
# Enable Puter.js (default: true)
USE_PUTER_IMAGES=true

# Choose your model
PUTER_IMAGE_MODEL=dall-e-3
```

## Quality Settings

Some models support quality settings:
- `dall-e-3`: `hd` or `standard` (default: `hd`)
- `gpt-image-1`: `high`, `medium`, or `low` (default: `high`)

The code automatically sets quality based on the model.

## Testing

Try the game now - images should generate using Puter.js! If it doesn't work, check the terminal logs for error messages.

## Troubleshooting

If Puter.js doesn't work from the backend:
1. Check the terminal for error messages
2. Puter.js might require frontend implementation
3. We can add a frontend proxy if needed

## Cost

- **For you (developer)**: FREE
- **For users**: They pay for their own usage (very cheap, pay-per-image)

