# 🚀 Quick Start Guide

## Get Started in 3 Steps

### 1. Run the Startup Script
```bash
./start.sh
```

This script will:
- ✅ Check dependencies
- ✅ Install packages if needed
- ✅ Create database directory
- ✅ Build the application
- ✅ Start the server

### 2. Access the Application
- **Main Form**: http://localhost:3000
- **Analytics Dashboard**: http://localhost:3000/dashboard

### 3. Test the Flow
1. Fill out the multistep form
2. Complete a Calendly booking
3. Check the dashboard for captured data

## 🎯 What You Get

### Complete Form Data Capture
- ✅ All 8 questions + answers stored
- ✅ Calendly booking data captured
- ✅ UTM parameters for tracking
- ✅ Local storage persistence

### Analytics Dashboard
- ✅ Overview statistics
- ✅ Demographics breakdown
- ✅ Behavior analysis
- ✅ Recent bookings table
- ✅ Top lead combinations

### API Endpoints
- ✅ `POST /api/calendly-booking` - Main webhook
- ✅ `GET /api/bookings` - Retrieve bookings
- ✅ `GET /api/analytics` - Analytics data

## 🔧 Configuration

### Environment Variables
Copy the example file and update `.env.local`:
```bash
cp .env.example .env.local
```

Update `.env.local`:
```env
# Application URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DASHBOARD_URL=http://localhost:3000/dashboard
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Database
DATABASE_PATH=./database/calendly_data.db

# Calendly Integration
NEXT_PUBLIC_CALENDLY_URL=https://calendly.com/your-username/your-event

# Development Port (optional)
PORT=3000
```

### Calendly Setup
1. Update the Calendly URL in the environment file
2. Ensure your Calendly account is active
3. Test the booking flow

## 📊 Database

The SQLite database is automatically created at:
```
./database/calendly_data.db
```

### Database Schema
- Complete booking information
- All form responses
- Metadata and timestamps
- Unique constraints to prevent duplicates

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Set environment variables
4. Deploy!

### Other Platforms
- Netlify
- Railway
- DigitalOcean
- AWS Amplify

## 🐛 Troubleshooting

### Common Issues
1. **Port 3000 in use**: Change port in package.json
2. **Database errors**: Check file permissions
3. **Calendly not loading**: Verify URL and network

### Debug Mode
```bash
NODE_ENV=development npm run dev
```

## 📱 Features

### Frontend
- ✅ Responsive design
- ✅ TypeScript support
- ✅ Tailwind CSS styling
- ✅ Next.js optimization

### Backend
- ✅ API routes
- ✅ Data validation
- ✅ Error handling
- ✅ SQLite database

### Data Flow
1. User fills form → Local storage
2. User books meeting → Calendly
3. Booking confirmed → API call
4. Data stored → Database
5. Analytics available → Dashboard

---

**Ready to capture all your Calendly form data! 🎉**
