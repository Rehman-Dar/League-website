import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database';

// GET endpoint to retrieve all bookings with optional filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = searchParams.get('limit');
    const offset = searchParams.get('offset');

    await database.connect();

    let bookings;

    if (startDate && endDate) {
      // Get bookings by date range
      bookings = await database.getBookingsByDateRange(startDate, endDate);
    } else {
      // Get all bookings
      bookings = await database.getAllBookings();
    }

    // Apply pagination if specified
    if (limit && offset) {
      const limitNum = parseInt(limit);
      const offsetNum = parseInt(offset);
      bookings = bookings.slice(offsetNum, offsetNum + limitNum);
    }

    // Return summary statistics
    const stats = {
      total: bookings.length,
      byCompanySize: {} as Record<string, number>,
      byRole: {} as Record<string, number>,
      byIndustry: {} as Record<string, number>,
      byDiscoverySource: {} as Record<string, number>,
      byAiPlatforms: {} as Record<string, number>
    };

    bookings.forEach(booking => {
      // Company size stats
      stats.byCompanySize[booking.companySize] = (stats.byCompanySize[booking.companySize] || 0) + 1;
      
      // Role stats
      stats.byRole[booking.role] = (stats.byRole[booking.role] || 0) + 1;
      
      // Industry stats
      stats.byIndustry[booking.industry] = (stats.byIndustry[booking.industry] || 0) + 1;
      
      // Discovery source stats
      stats.byDiscoverySource[booking.discoverySource] = (stats.byDiscoverySource[booking.discoverySource] || 0) + 1;
      
      // AI platforms stats
      stats.byAiPlatforms[booking.aiPlatforms] = (stats.byAiPlatforms[booking.aiPlatforms] || 0) + 1;
    });

    return NextResponse.json({
      success: true,
      count: bookings.length,
      stats,
      bookings: bookings.map(booking => ({
        id: booking.id,
        eventType: booking.eventTypeName,
        invitee: {
          name: booking.inviteeName,
          email: booking.inviteeEmail,
          phone: booking.inviteePhone
        },
        timing: {
          startTime: booking.startTime,
          endTime: booking.endTime,
          timezone: booking.timezone
        },
        formData: {
          companySize: booking.companySize,
          role: booking.role,
          aiPlatforms: booking.aiPlatforms,
          currentTools: booking.currentTools,
          useCases: booking.useCases,
          interestReasons: booking.interestReasons,
          discoverySource: booking.discoverySource,
          industry: booking.industry
        },
        createdAt: booking.createdAt
      }))
    });

  } catch (error) {
    console.error('Error retrieving bookings:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to retrieve bookings',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
