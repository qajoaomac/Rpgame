# Manual GitHub Setup (Alternative)

If you prefer to set up GitHub manually or the script doesn't work, follow these steps:

## Step 1: Create Personal Access Token

1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Give it a name like "Rpgame Setup"
4. Select scopes: **repo** (full control of private repositories)
5. Click "Generate token"
6. **Copy the token immediately** (you won't see it again!)

## Step 2: Create Repository

### Option A: Using the Script

Run the PowerShell script:

```powershell
.\setup-github.ps1 -Username YOUR_GITHUB_USERNAME -Token YOUR_TOKEN
```

Options:
- `-RepoName "MyRpgame"` (default: "Rpgame")
- `-Description "My description"` (default: provided)
- `-Visibility "private"` (default: "public")

### Option B: Manual Method

1. **Create repo on GitHub:**
   - Go to https://github.com/new
   - Repository name: `Rpgame`
   - Description: "Single-player browser RPG with AI-generated narrative and images"
   - Choose Public or Private
   - **DO NOT** check "Add a README file" (we already have one)
   - Click "Create repository"

2. **Push your code:**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/Rpgame.git
   git branch -M main
   git push -u origin main
   ```

   When prompted for password, use your **Personal Access Token** (not your GitHub password).

## Step 3: Verify

Visit your repository URL:
`https://github.com/YOUR_USERNAME/Rpgame`

You should see all your files there!

## Troubleshooting

### Authentication Issues

If you get authentication errors:

1. **Use Personal Access Token** instead of password
2. **Or set up SSH keys:**
   ```bash
   # Generate SSH key (if you don't have one)
   ssh-keygen -t ed25519 -C "your_email@example.com"
   
   # Add to GitHub: https://github.com/settings/keys
   # Then use SSH URL:
   git remote set-url origin git@github.com:YOUR_USERNAME/Rpgame.git
   ```

### Remote Already Exists

If you get "remote origin already exists":

```bash
# Remove existing remote
git remote remove origin

# Add new remote
git remote add origin https://github.com/YOUR_USERNAME/Rpgame.git
```

