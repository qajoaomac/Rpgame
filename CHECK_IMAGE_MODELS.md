# Checking GitHub Models for Image Generation

## Which Models Support Image Generation?

**Image Generation Models:**
- ✅ `openai/dall-e-3` - Latest DALL-E model (recommended)
- ✅ `openai/dall-e-2` - Older DALL-E model

**Text-Only Models (Won't Work for Images):**
- ❌ `openai/gpt-5-mini` - Text generation only
- ❌ `openai/gpt-4o-mini` - Text generation only
- ❌ `openai/gpt-4o` - Text generation only
- ❌ Any GPT model - Text generation only

## How to Check Available Models

1. **Visit GitHub Marketplace:**
   - Go to: https://github.com/marketplace/models
   - Look for models with "Image Generation" capability
   - Check if DALL-E models are listed

2. **Test with the Script:**
   ```bash
   node test-github-models.js
   ```
   This will test which models support image generation.

3. **Check Model Documentation:**
   - Click on a model in GitHub Marketplace
   - Look for "Capabilities" or "Features"
   - Image generation models will be listed separately from text models

## Current Configuration

The code is now set to try `openai/dall-e-3` first. If that doesn't work, you can:

1. Check GitHub Marketplace for available DALL-E models
2. Update `.env.local` with the correct model name:
   ```env
   GITHUB_IMAGE_MODEL=openai/dall-e-3
   ```
   or
   ```env
   GITHUB_IMAGE_MODEL=openai/dall-e-2
   ```

## If DALL-E Models Aren't Available

If GitHub Models doesn't have DALL-E models available, you have two options:

1. **Use "Skip Images"** - The game works perfectly without images
2. **Use OpenAI API for images only** - Add `OPENAI_API_KEY` just for images (text still uses GitHub Models)

