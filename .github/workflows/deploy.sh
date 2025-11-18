#!/bin/bash

echo "🚀 Starting deployment..."

#change to root directory 
cs ~/csc330-team-WKDinc || exit

# Pull latest changes
echo "📥 Pulling latest changes..."
git pull origin main

cd src || exit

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

echo "🌐 Your application is available at: https://you-kan-do-it.com"
