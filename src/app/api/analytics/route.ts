import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database';

// GET endpoint for analytics and insights
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    await database.connect();

    let bookings;
    if (startDate && endDate) {
      bookings = await database.getBookingsByDateRange(startDate, endDate);
    } else {
      bookings = await database.getAllBookings();
    }

    // Calculate comprehensive analytics
    const analytics = {
      overview: {
        totalBookings: bookings.length,
        uniqueEmails: new Set(bookings.map(b => b.inviteeEmail)).size,
        dateRange: {
          earliest: null as string | null,
          latest: null as string | null
        }
      },
      demographics: {
        companySize: {} as Record<string, number>,
        roles: {} as Record<string, number>,
        industries: {} as Record<string, number>
      },
      behavior: {
        discoverySources: {} as Record<string, number>,
        aiPlatforms: {} as Record<string, number>,
        currentTools: {} as Record<string, number>,
        useCases: {} as Record<string, number>,
        interestReasons: {} as Record<string, number>
      },
      trends: {
        bookingsByDay: {} as Record<string, number>,
        bookingsByHour: {} as Record<string, number>,
        topCombinations: [] as Array<{
          companySize: string;
          role: string;
          industry: string;
          count: number;
        }>
      }
    };

    // Process each booking for analytics
    bookings.forEach(booking => {
      const date = new Date(booking.startTime);
      const day = date.toISOString().split('T')[0];
      const hour = date.getHours();

      // Demographics
      analytics.demographics.companySize[booking.companySize] = 
        (analytics.demographics.companySize[booking.companySize] || 0) + 1;
      
      analytics.demographics.roles[booking.role] = 
        (analytics.demographics.roles[booking.role] || 0) + 1;
      
      analytics.demographics.industries[booking.industry] = 
        (analytics.demographics.industries[booking.industry] || 0) + 1;

      // Behavior
      analytics.behavior.discoverySources[booking.discoverySource] = 
        (analytics.behavior.discoverySources[booking.discoverySource] || 0) + 1;
      
      analytics.behavior.aiPlatforms[booking.aiPlatforms] = 
        (analytics.behavior.aiPlatforms[booking.aiPlatforms] || 0) + 1;
      
      analytics.behavior.currentTools[booking.currentTools] = 
        (analytics.behavior.currentTools[booking.currentTools] || 0) + 1;
      
      analytics.behavior.useCases[booking.useCases] = 
        (analytics.behavior.useCases[booking.useCases] || 0) + 1;
      
      analytics.behavior.interestReasons[booking.interestReasons] = 
        (analytics.behavior.interestReasons[booking.interestReasons] || 0) + 1;

      // Trends
      analytics.trends.bookingsByDay[day] = (analytics.trends.bookingsByDay[day] || 0) + 1;
      analytics.trends.bookingsByHour[hour] = (analytics.trends.bookingsByHour[hour] || 0) + 1;
    });

    // Calculate top combinations
    const combinations = new Map();
    bookings.forEach(booking => {
      const key = `${booking.companySize}|${booking.role}|${booking.industry}`;
      combinations.set(key, (combinations.get(key) || 0) + 1);
    });

    analytics.trends.topCombinations = Array.from(combinations.entries())
      .map(([combination, count]) => {
        const [companySize, role, industry] = combination.split('|');
        return { companySize, role, industry, count };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Calculate date range
    if (bookings.length > 0) {
      const earliestTime = Math.min(...bookings.map(b => new Date(b.startTime).getTime()));
      const latestTime = Math.max(...bookings.map(b => new Date(b.startTime).getTime()));
      analytics.overview.dateRange.earliest = new Date(earliestTime).toISOString();
      analytics.overview.dateRange.latest = new Date(latestTime).toISOString();
    }

    // Sort all categories by count (descending)
    analytics.demographics.companySize = Object.fromEntries(
      Object.entries(analytics.demographics.companySize).sort(([,a], [,b]) => b - a)
    );
    analytics.demographics.roles = Object.fromEntries(
      Object.entries(analytics.demographics.roles).sort(([,a], [,b]) => b - a)
    );
    analytics.demographics.industries = Object.fromEntries(
      Object.entries(analytics.demographics.industries).sort(([,a], [,b]) => b - a)
    );

    analytics.behavior.discoverySources = Object.fromEntries(
      Object.entries(analytics.behavior.discoverySources).sort(([,a], [,b]) => b - a)
    );
    analytics.behavior.aiPlatforms = Object.fromEntries(
      Object.entries(analytics.behavior.aiPlatforms).sort(([,a], [,b]) => b - a)
    );
    analytics.behavior.currentTools = Object.fromEntries(
      Object.entries(analytics.behavior.currentTools).sort(([,a], [,b]) => b - a)
    );
    analytics.behavior.useCases = Object.fromEntries(
      Object.entries(analytics.behavior.useCases).sort(([,a], [,b]) => b - a)
    );
    analytics.behavior.interestReasons = Object.fromEntries(
      Object.entries(analytics.behavior.interestReasons).sort(([,a], [,b]) => b - a)
    );

    return NextResponse.json({
      success: true,
      analytics,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error generating analytics:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to generate analytics',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
