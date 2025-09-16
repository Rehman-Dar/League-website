import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database';

// GET endpoint to retrieve booking by unique ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ uniqueId: string }> }
) {
  try {
    const { uniqueId } = await params;

    if (!uniqueId) {
      return NextResponse.json(
        { error: 'Unique ID is required' },
        { status: 400 }
      );
    }

    await database.connect();
    
    // Try to get booking by uniqueId first, then fallback to id if uniqueId is empty or not found
    let booking = null;
    if (uniqueId && uniqueId.trim() !== '') {
      booking = await database.getBookingByUniqueId(uniqueId);
    }
    
    // If not found by uniqueId, try by id (assuming the parameter might be an id)
    if (!booking && !isNaN(Number(uniqueId))) {
      booking = await database.getBooking(Number(uniqueId));
    }

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Return the booking data
    return NextResponse.json({
      success: true,
      booking: {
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
          name: booking.formName,
          email: booking.formEmail,
          phone: booking.formPhone,
          companySize: booking.companySize,
          companySizeOther: booking.companySizeOther,
          role: booking.role,
          roleOther: booking.roleOther,
          aiPlatforms: booking.aiPlatforms,
          currentTools: booking.currentTools,
          useCases: booking.useCases,
          useCasesOther: booking.useCasesOther,
          interestReasons: booking.interestReasons,
          interestReasonsOther: booking.interestReasonsOther,
          discoverySource: booking.discoverySource,
          discoverySourceOther: booking.discoverySourceOther,
          industry: booking.industry
        },
        metadata: {
          uniqueId: booking.uniqueId,
          createdAt: booking.createdAt,
          userAgent: booking.userAgent,
          referrer: booking.referrer
        }
      }
    });

  } catch (error) {
    console.error('Error retrieving booking by unique ID:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to retrieve booking',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
