# GitHub Marketplace Models Setup

This guide explains how to use GitHub Marketplace Models instead of direct OpenAI API.

## What are GitHub Marketplace Models?

GitHub Marketplace provides access to AI models (like OpenAI's models) through GitHub's infrastructure. These models are hosted on Azure and accessible via GitHub's API using a Personal Access Token.

## Setup Instructions

### 1. Get Your GitHub Personal Access Token

1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a name and select the required scopes
4. Copy the token and add it to your `.env.local` file

### 2. Configure Environment Variables

Create or update `.env.local`:

```env
# GitHub Personal Access Token for GitHub Marketplace Models
GITHUB_TOKEN=your_github_personal_access_token_here

# Optional: Specify which model from GitHub Marketplace
# Available models: openai/gpt-4o-mini, openai/gpt-4o, etc.
# Check https://github.com/marketplace/models for available models
GITHUB_MODEL=openai/gpt-4o-mini

# For images, you still need OpenAI API key
# GitHub Marketplace Models typically don't include image generation models
OPENAI_API_KEY=your_openai_api_key_for_images

# Optional: Rate limiting
MAX_IMAGES_PER_SESSION=10
MAX_IMAGES_PER_HOUR=20
```

### 3. How It Works

- **Text Generation (Story)**: Uses GitHub Marketplace Models via your `GITHUB_TOKEN`
- **Image Generation**: Tries GitHub Marketplace Models first via your `GITHUB_TOKEN`, then falls back to OpenAI DALL-E via `OPENAI_API_KEY` if GitHub models aren't available

### 4. Available Models

Check GitHub Marketplace for available models:
- https://github.com/marketplace/models

Common models:
- `openai/gpt-4o-mini` - Lightweight, cost-effective
- `openai/gpt-4o` - More powerful
- `openai/gpt-4-turbo` - High performance

### 5. Cost Considerations

- GitHub Marketplace Models may have different pricing than direct OpenAI
- Check pricing at: https://github.com/marketplace/models
- Images still require OpenAI API key and follow OpenAI pricing

### 6. Troubleshooting

**Error: "GitHub API error"**
- Verify your `GITHUB_TOKEN` is valid
- Check that the token has the correct permissions
- Ensure the model name is correct (format: `provider/model-name`)

**Error: "Image generation requires OPENAI_API_KEY"**
- GitHub Marketplace Models don't include image generation
- Set `OPENAI_API_KEY` in your `.env.local` for images
- Or use the "Skip Images" option in the game

**Model not found**
- Verify the model name matches exactly what's in GitHub Marketplace
- Check: https://github.com/marketplace/models

## Security Best Practices

1. **Never commit tokens to Git** - Your `.env.local` is already in `.gitignore`
2. **Rotate tokens regularly** - If a token is exposed, revoke it immediately
3. **Use environment variables in production** - Don't hardcode tokens
4. **Limit token permissions** - Only grant necessary permissions

## API Endpoint Details

The code tries multiple approaches to connect to GitHub's API:

1. **Direct GitHub API**: `https://api.github.com/models/{model}/chat/completions`
2. **OpenAI-compatible format**: Uses OpenAI SDK with GitHub token (GitHub may proxy through Azure)

If one method fails, it automatically tries the other.

## Testing

After setup, test the configuration:

```bash
# Start the dev server
npm run dev

# The game will use GitHub Marketplace Models for story generation
# Images will use OpenAI (if OPENAI_API_KEY is set)
```

## Fallback Behavior

If GitHub token is not set, the code falls back to direct OpenAI API using `OPENAI_API_KEY`. This allows you to:
- Use GitHub for text, OpenAI for images
- Or use OpenAI for both
- Or use GitHub for both (if image generation is skipped)

