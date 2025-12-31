# GitHub Setup Guide

Your project is ready to push to GitHub! Follow these steps:

## Option 1: Create Repository on GitHub First (Recommended)

1. **Go to GitHub** and create a new repository:
   - Visit https://github.com/new
   - Repository name: `Rpgame` (or your preferred name)
   - Description: "Single-player browser RPG with AI-generated narrative and images"
   - Choose **Public** or **Private**
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
   - Click "Create repository"

2. **Push your code** (GitHub will show you these commands, but here they are):

```bash
# Add the remote repository
git remote add origin https://github.com/YOUR_USERNAME/Rpgame.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## Option 2: Use GitHub CLI (if installed)

```bash
# Create repo and push in one command
gh repo create Rpgame --public --source=. --remote=origin --push
```

## Important Notes

### ⚠️ Security: Never Commit API Keys

Your `.env.local` file is already in `.gitignore`, so it won't be committed. However, make sure:

1. **Never commit** files containing:
   - `OPENAI_API_KEY=...`
   - Any secrets or API keys
   - `.env` or `.env.local` files

2. **For deployment**, add your API key as a **secret environment variable** in:
   - GitHub Actions (if using CI/CD)
   - Vercel/Netlify (for deployment)
   - Any other hosting platform

### Recommended: Add Environment Variable Template

You can create a `.env.example` file (instructions are in README.md) to help others set up the project without exposing your actual keys.

## After Pushing

Once your code is on GitHub, you can:

1. **Deploy to Vercel/Netlify** directly from GitHub
2. **Share the repository** with others
3. **Set up CI/CD** if needed
4. **Add collaborators** if working with a team

## Quick Commands Reference

```bash
# Check status
git status

# Add changes
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push

# Pull latest changes
git pull
```

## Troubleshooting

### If you get authentication errors:
- Use a Personal Access Token instead of password
- Or set up SSH keys for GitHub
- See: https://docs.github.com/en/authentication

### If you need to change the remote URL:
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/Rpgame.git
```

