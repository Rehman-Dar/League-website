#!/bin/bash

# Calendly Next.js Application Startup Script
echo "🚀 Starting Calendly Next.js Application..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found. Creating from template..."
    cp .env.local.example .env.local
    echo "✅ Created .env.local from template. Please update with your configuration."
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
    echo "✅ Dependencies installed successfully"
fi

# Create database directory if it doesn't exist
if [ ! -d "database" ]; then
    echo "📁 Creating database directory..."
    mkdir -p database
    echo "✅ Database directory created"
fi

# Build the application
echo "🔨 Building the application..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi
echo "✅ Application built successfully"

# Start the application
echo "🌟 Starting the application..."
# Load environment variables
if [ -f .env.local ]; then
    export $(cat .env.local | grep -v '^#' | xargs)
fi

APP_URL=${NEXT_PUBLIC_APP_URL:-http://localhost:3000}
DASHBOARD_URL=${NEXT_PUBLIC_DASHBOARD_URL:-http://localhost:3000/dashboard}

echo "📱 Application will be available at: $APP_URL"
echo "📊 Dashboard will be available at: $DASHBOARD_URL"
echo ""
echo "Press Ctrl+C to stop the application"
echo ""

npm start
