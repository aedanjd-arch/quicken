#!/bin/bash

echo "🚀 Quicken Finance - Automated Railway Deployment Setup"
echo "========================================================"
echo ""

# Check if git is available
if ! command -v git &> /dev/null; then
    echo "❌ Git not found. Installing Xcode command line tools..."
    xcode-select --install
    echo "Please wait for Xcode installation to complete, then run this script again."
    exit 1
fi

# Get current directory
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
echo "📁 Project directory: $PROJECT_DIR"
echo ""

# Initialize git
echo "📝 Initializing git repository..."
cd "$PROJECT_DIR"
git init
git config user.email "aedanjd@gmail.com"
git config user.name "Claude Haiku"
echo "✅ Git initialized"
echo ""

# Add all files
echo "📦 Adding all project files..."
git add .
echo "✅ Files added"
echo ""

# Create initial commit
echo "💾 Creating initial commit..."
git commit -m "Initial commit: Quicken Finance - Personal Finance App

- Full-featured personal finance management system
- Accounts, transactions, budgets, recurring payments
- Financial reports and charts
- Dark theme UI
- Ready for Railway deployment"
echo "✅ Commit created"
echo ""

# Generate GitHub username prompt
echo "📌 NEXT STEPS - GitHub Setup"
echo "========================================================"
echo ""
echo "1. Go to: https://github.com/new"
echo "2. Create a new repository named: quicken-finance"
echo "3. After creating, copy your repository URL (https://github.com/YOUR_USERNAME/quicken-finance.git)"
echo ""
echo "4. Run these commands in Terminal:"
echo ""
echo "   git remote add origin https://github.com/YOUR_USERNAME/quicken-finance.git"
echo "   git push -u origin main"
echo ""
echo "⚠️  Replace YOUR_USERNAME with your GitHub username"
echo ""

# Create a helper file with commands
cat > "$PROJECT_DIR/GITHUB_COMMANDS.txt" << 'EOF'
=== COPY-PASTE THESE COMMANDS ===

Replace YOUR_USERNAME with your GitHub username, then paste into Terminal:

git remote add origin https://github.com/YOUR_USERNAME/quicken-finance.git
git push -u origin main

=== After that, go to Railway.app ===

1. Go to: https://railway.app
2. Sign up with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Find "quicken-finance" and click it
6. Click "Deploy"
7. Wait 3-5 minutes

Your live app URL will appear! ✨
EOF

echo "💾 Created: GITHUB_COMMANDS.txt (open it for copy-paste commands)"
echo ""
echo "========================================================"
echo "✅ Setup complete!"
echo ""
echo "📋 Summary:"
echo "   • Git repository initialized ✅"
echo "   • All files committed ✅"
echo "   • Ready for GitHub push ⏭️"
echo ""
echo "🎯 Next: Open GITHUB_COMMANDS.txt and follow instructions"
echo ""
