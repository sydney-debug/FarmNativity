#!/bin/bash

# Farm Connect Deployment Script
# This script helps set up the Farm Connect platform locally

echo "🚀 Farm Connect Setup Script"
echo "============================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm found"

# Set up backend
echo ""
echo "📦 Setting up backend..."
cd farm360-backend

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
else
    echo "✅ Backend dependencies already installed"
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo ""
    echo "⚠️  .env file not found!"
    echo "Please create a .env file in the farm360-backend directory with:"
    echo ""
    echo "SUPABASE_URL=your-supabase-url"
    echo "SUPABASE_ANON_KEY=your-anon-key"
    echo "SUPABASE_SERVICE_ROLE_KEY=your-service-role-key"
    echo "DATABASE_URL=your-database-connection-string"
    echo "JWT_SECRET=your-jwt-secret-here"
    echo "PORT=3000"
    echo "NODE_ENV=development"
    echo ""
    echo "Get these values from your Supabase project dashboard."
    echo ""
    read -p "Press Enter after creating the .env file..."
else
    echo "✅ .env file found"
fi

cd ..

# Set up frontend
echo ""
echo "🎨 Setting up frontend..."

# Check if we need to install any frontend dependencies
# (Currently using CDN for Chart.js and Font Awesome)

echo "✅ Frontend setup complete"

# Database setup
echo ""
echo "🗄️  Database Setup Instructions:"
echo ""
echo "1. Go to https://supabase.com and create a new project"
echo "2. In your Supabase dashboard, go to SQL Editor"
echo "3. Copy and paste the contents of database-schema.sql"
echo "4. Run the SQL script to create all tables"
echo "5. Go to Settings > API to get your credentials"
echo "6. Update the .env file with your Supabase credentials"
echo ""

# Start instructions
echo "🚀 Starting Farm Connect:"
echo ""
echo "1. Backend:"
echo "   cd farm360-backend"
echo "   npm start"
echo "   (Server will run on http://localhost:3000)"
echo ""
echo "2. Frontend:"
echo "   Open farm360-frontend/index.html in your browser"
echo "   OR"
echo "   cd farm360-frontend && python -m http.server 8080"
echo "   (Then visit http://localhost:8080)"
echo ""

echo "📚 For more information, see README.md"
echo ""
echo "🎉 Setup complete! Happy farming! 🌾"
