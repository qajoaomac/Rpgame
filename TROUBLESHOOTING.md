# Troubleshooting Guide

## "Failed to generate story" Error

If you're getting this error, here are the steps to debug:

### 1. Check Environment Variables

Make sure `.env.local` exists and has your token:
```bash
# Windows PowerShell
Get-Content .env.local

# Should show:
GITHUB_TOKEN=github_pat_...
```

### 2. Restart the Dev Server

Next.js only reads `.env.local` on startup. After creating or modifying it:

```bash
# Stop the server (Ctrl+C)
# Then restart:
npm run dev
```

### 3. Check Server Logs

Look at the terminal where `npm run dev` is running. You should see debug logs like:
```
Story API called: { hasGithubToken: true, ... }
Trying OpenAI SDK with GitHub token, model: gpt-4o-mini
```

### 4. Common Issues

**Issue: Token not being read**
- Make sure `.env.local` is in the root directory (same level as `package.json`)
- Restart the dev server after creating/modifying `.env.local`
- Check that the file doesn't have extra spaces or quotes around the token

**Issue: GitHub API authentication fails**
- Verify your GitHub token is valid: https://github.com/settings/tokens
- Make sure the token has the correct permissions
- The token might have expired - generate a new one

**Issue: Model not found**
- Check if the model name is correct: `openai/gpt-4o-mini`
- Visit https://github.com/marketplace/models to see available models
- Try a different model in `.env.local`:
  ```
  GITHUB_MODEL=openai/gpt-4o
  ```

**Issue: GitHub Marketplace Models not accessible via API**
- GitHub Marketplace Models might only work within GitHub Actions or specific GitHub features
- You may need to use direct OpenAI API instead
- Set `OPENAI_API_KEY` in `.env.local` as a fallback

### 5. Fallback to OpenAI

If GitHub models don't work, you can use OpenAI directly:

```env
# Remove or comment out GITHUB_TOKEN
# GITHUB_TOKEN=...

# Use OpenAI directly
OPENAI_API_KEY=your_openai_api_key_here
```

### 6. Check Browser Console

Open browser DevTools (F12) and check the Console tab for detailed error messages.

### 7. Check Network Tab

In browser DevTools, go to Network tab and look for the `/api/story/next` request. Check:
- Request payload
- Response status code
- Response body (error message)

## Still Having Issues?

1. Check the terminal output for detailed error logs
2. Verify your GitHub token works by testing it manually
3. Try using OpenAI API directly as a test
4. Check GitHub Marketplace documentation for API access requirements

