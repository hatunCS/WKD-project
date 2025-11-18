#!/bin/bash

echo "🚀 Starting deployment..."

# Pull latest changes
echo "📥 Pulling latest changes..."
git pull origin main

# Install/update dependencies
echo "📦 Installing dependencies..."
npm install --production

# Run any build steps if needed
if [ -f "package.json" ] && grep -q "\"build\":" package.json; then
    echo "🔨 Building application..."
    npm run build
fi

# Restart application with PM2
echo "🔄 Restarting application..."
pm2 restart team-project

# Check application status
echo "✅ Deployment complete! Application status:"
pm2 status

echo "🌐 Your application is available at: https://your-domain.com"
