# Calendly Next.js Full-Stack Application

A complete Next.js application that captures detailed form data before Calendly bookings and stores it in a SQLite database with comprehensive analytics.

## 🚀 Features

### Frontend
- **Multistep Form**: Collects detailed information before scheduling
- **Calendly Integration**: Seamless booking experience with react-calendly
- **Responsive Design**: Works on all devices with Tailwind CSS
- **TypeScript**: Full type safety throughout the application

### Backend
- **API Routes**: Next.js API routes for data handling
- **SQLite Database**: Local database for storing booking data
- **Data Validation**: Joi validation for all incoming data
- **Analytics Dashboard**: Comprehensive insights and reporting

### Data Capture
- **Complete Form Data**: All 8 questions + answers stored
- **Calendly Integration**: Standard UTM parameters for tracking
- **Local Storage**: Persistent form data across sessions
- **Backend Storage**: All data saved to database on booking

## 📁 Project Structure

```
calendly-nextjs/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── calendly-booking/    # Main webhook endpoint
│   │   │   ├── bookings/            # Bookings retrieval
│   │   │   └── analytics/           # Analytics data
│   │   ├── dashboard/               # Analytics dashboard
│   │   ├── globals.css              # Global styles
│   │   └── page.tsx                 # Main form page
│   ├── components/
│   │   ├── FormStep.tsx             # Initial form step
│   │   ├── QuestionStep.tsx         # Question steps
│   │   ├── InlineWidget.tsx         # Calendly widget
│   │   └── MultistepForm.tsx        # Main form component
│   └── lib/
│       ├── database.ts              # Database operations
│       └── formDataStorage.ts       # Local storage utilities
├── database/                        # SQLite database files
├── .env.local.example              # Environment variables template
└── README.md                       # This file
```

## 🛠 Installation & Setup

### 1. Install Dependencies
```bash
cd calendly-nextjs
npm install
```

### 2. Environment Configuration
Copy the environment template:
```bash
cp .env.example .env.local
```

Update `.env.local` with your configuration:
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

### 3. Run the Application
```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

The application will be available at `http://localhost:3000`

## 📊 API Endpoints

### POST `/api/calendly-booking`
Main webhook endpoint that receives form data and Calendly booking information.

**Request Body:**
```json
{
  "calendly": {
    "event_uri": "https://api.calendly.com/scheduled_events/...",
    "invitee_uri": "https://api.calendly.com/scheduled_events/...",
    "event_type_name": "Sales Meeting",
    "start_time": "2024-01-15T10:00:00.000000Z",
    "end_time": "2024-01-15T10:30:00.000000Z",
    "timezone": "America/New_York",
    "invitee": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890"
    }
  },
  "formData": {
    "Your Name": "John Doe",
    "Company Email": "john@example.com",
    "Phone Number": "+1234567890",
    "1. How big your company?": "Medium (11–99 employees)",
    "2. What is your role?": "CEO / CTO / COO",
    // ... all other form fields
  },
  "metadata": {
    "timestamp": "2024-01-15T10:00:00.000Z",
    "userAgent": "Mozilla/5.0...",
    "referrer": "https://example.com"
  }
}
```

### GET `/api/bookings`
Retrieve all bookings with optional filtering.

**Query Parameters:**
- `startDate` - Filter bookings from this date
- `endDate` - Filter bookings to this date
- `limit` - Number of results to return
- `offset` - Number of results to skip

### GET `/api/analytics`
Get comprehensive analytics and insights.

**Response includes:**
- Overview statistics
- Demographics breakdown
- Behavior analysis
- Trend data
- Top lead combinations

## 🎯 Form Questions

The application collects the following information:

1. **Basic Info**: Name, Company Email, Phone Number
2. **Company Size**: Just me/Freelancer, Small (1-10), Medium (11-99), Large (100+), Other
3. **Role**: Founder/Owner, CEO/CTO/COO, Operations/Management, etc.
4. **AI Platforms**: Currently using automation or AI platforms (Yes/No)
5. **Current Tools**: CRM/Cloud/AI tools being used
6. **Use Cases**: Interested use cases (Sales calls, Customer service, etc.)
7. **Interest Reasons**: Why interested in Telecho
8. **Discovery Source**: How they heard about Telecho
9. **Industry**: Car Inspection, BPO Services Providers

## 📈 Analytics Dashboard

Access the dashboard at `/dashboard` to view:

- **Overview**: Total bookings, unique contacts, date range
- **Demographics**: Company size, roles, industries breakdown
- **Behavior**: Discovery sources, AI platform usage, interest reasons
- **Recent Bookings**: Latest booking details
- **Top Combinations**: Most common lead profiles

## 🔧 Database Schema

The SQLite database stores comprehensive booking information:

```sql
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  calendlyEventUri TEXT NOT NULL,
  calendlyInviteeUri TEXT NOT NULL,
  eventTypeName TEXT NOT NULL,
  startTime TEXT NOT NULL,
  endTime TEXT NOT NULL,
  timezone TEXT NOT NULL,
  location TEXT,
  inviteeName TEXT NOT NULL,
  inviteeEmail TEXT NOT NULL,
  inviteePhone TEXT,
  
  -- Form data fields
  formName TEXT NOT NULL,
  formEmail TEXT NOT NULL,
  formPhone TEXT NOT NULL,
  companySize TEXT NOT NULL,
  companySizeOther TEXT,
  role TEXT NOT NULL,
  roleOther TEXT,
  aiPlatforms TEXT NOT NULL,
  currentTools TEXT NOT NULL,
  useCases TEXT NOT NULL,
  useCasesOther TEXT,
  interestReasons TEXT NOT NULL,
  interestReasonsOther TEXT,
  discoverySource TEXT NOT NULL,
  discoverySourceOther TEXT,
  industry TEXT NOT NULL,
  
  -- Metadata
  createdAt TEXT NOT NULL,
  userAgent TEXT,
  referrer TEXT,
  
  UNIQUE(calendlyEventUri, calendlyInviteeUri)
);
```

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy!

### Other Platforms
The application can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🔒 Security Features

- **Data Validation**: All incoming data is validated with Joi
- **SQL Injection Protection**: Parameterized queries
- **Error Handling**: Comprehensive error handling and logging
- **Rate Limiting**: Built-in Next.js rate limiting (can be enhanced)

## 📱 Mobile Responsive

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- All modern browsers

## 🎨 Customization

### Styling
- Uses Tailwind CSS for styling
- Custom CSS in `globals.css`
- Easy to customize colors, fonts, and layout

### Form Questions
- Modify questions in `MultistepForm.tsx`
- Update validation schema in API routes
- Adjust database schema as needed

### Calendly Integration
- Update Calendly URL in environment variables
- Customize widget appearance in `InlineWidget.tsx`
- Modify UTM parameters as needed

## 🐛 Troubleshooting

### Common Issues

1. **Database not found**
   - Ensure the `database/` directory exists
   - Check file permissions

2. **Calendly widget not loading**
   - Verify Calendly URL is correct
   - Check network connectivity
   - Ensure Calendly account is active

3. **Form data not saving**
   - Check browser console for errors
   - Verify API endpoints are working
   - Check database connection

### Debug Mode
Enable debug logging by setting:
```env
NODE_ENV=development
```

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the console logs
3. Verify environment configuration
4. Check database connectivity

## 🔄 Updates & Maintenance

### Regular Maintenance
- Monitor database size
- Review analytics data
- Update dependencies regularly
- Backup database periodically

### Future Enhancements
- Email notifications
- CRM integrations
- Advanced analytics
- Multi-language support
- Custom branding options

---

**Built with ❤️ using Next.js, TypeScript, Tailwind CSS, and SQLite**