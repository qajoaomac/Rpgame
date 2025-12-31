# GitHub Repository Setup Script
# This script will create a GitHub repository and push your code

param(
    [Parameter(Mandatory=$true)]
    [string]$Username,
    
    [Parameter(Mandatory=$true)]
    [string]$Token,
    
    [string]$RepoName = "Rpgame",
    [string]$Description = "Single-player browser RPG with AI-generated narrative and images",
    [string]$Visibility = "public"  # or "private"
)

Write-Host "🚀 Setting up GitHub repository..." -ForegroundColor Cyan

# Check if already has remote
$existingRemote = git remote get-url origin 2>$null
if ($existingRemote) {
    Write-Host "⚠️  Remote 'origin' already exists: $existingRemote" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/n)"
    if ($overwrite -ne "y") {
        Write-Host "❌ Cancelled." -ForegroundColor Red
        exit 1
    }
    git remote remove origin
}

# Create repository via GitHub API
Write-Host "📦 Creating repository on GitHub..." -ForegroundColor Cyan

$body = @{
    name = $RepoName
    description = $Description
    private = ($Visibility -eq "private")
} | ConvertTo-Json

$headers = @{
    "Authorization" = "token $Token"
    "Accept" = "application/vnd.github.v3+json"
}

try {
    $response = Invoke-RestMethod -Uri "https://api.github.com/user/repos" -Method Post -Headers $headers -Body $body -ContentType "application/json"
    Write-Host "✅ Repository created successfully!" -ForegroundColor Green
    Write-Host "   URL: $($response.html_url)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create repository:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

# Add remote and push
Write-Host "🔗 Adding remote and pushing code..." -ForegroundColor Cyan

git remote add origin "https://github.com/$Username/$RepoName.git"
git branch -M main

try {
    git push -u origin main
    Write-Host "✅ Code pushed successfully!" -ForegroundColor Green
    Write-Host "🌐 Repository URL: $($response.html_url)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Failed to push code:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host "`nYou can manually push with:" -ForegroundColor Yellow
    Write-Host "  git push -u origin main" -ForegroundColor Yellow
    exit 1
}

Write-Host "`n🎉 Done! Your repository is live at: $($response.html_url)" -ForegroundColor Green

