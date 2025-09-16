import { NextRequest, NextResponse } from 'next/server';
import { database, type BookingData } from '@/lib/database';
import Joi from 'joi';

// Validation schema for the request body - matches actual Calendly payload
const bookingSchema = Joi.object({
  calendly: Joi.object({
    event: Joi.object({
      uri: Joi.string().optional(),
    }).optional(),
    invitee: Joi.object({
      uri: Joi.string().optional(),
    }).optional(),
    // Allow any additional fields
  }).unknown(true).optional(),
  formData: Joi.object().pattern(Joi.string(), Joi.string().allow('')).required(),
  metadata: Joi.object({
    timestamp: Joi.string().optional(),
    userAgent: Joi.string().allow('').optional(),
    referrer: Joi.string().allow('').optional(),
    uniqueId: Joi.string().allow('').optional(),
  }).optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    
    // Log the incoming data for debugging
    console.log('Received booking data:', JSON.stringify(body, null, 2));
    console.log('Unique ID from metadata:', body.metadata?.uniqueId);
    
    // Validate request body
    const { error, value } = bookingSchema.validate(body);
    if (error) {
      console.error('Validation error:', error.details);
      console.error('Received data:', body);
      return NextResponse.json(
        { error: 'Invalid request data', details: error.details, receivedData: body },
        { status: 400 }
      );
    }

    const { calendly, formData, metadata } = value;

    // Connect to database
    await database.connect();

    // Prepare booking data with fallbacks
    const bookingData: BookingData = {
      // Calendly data with fallbacks - using actual payload structure
      calendlyEventUri: calendly?.event?.uri || 'N/A',
      calendlyInviteeUri: calendly?.invitee?.uri || 'N/A',
      eventTypeName: 'Form Submission', // Default since not in payload
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes later
      timezone: 'UTC',
      location: 'Online',
      inviteeName: formData['Your Name'] || 'Unknown',
      inviteeEmail: formData['Company Email'] || 'unknown@example.com',
      inviteePhone: formData['Phone Number'] || '',
      
      // Form data with fallbacks
      formName: formData['Your Name'] || 'Unknown',
      formEmail: formData['Company Email'] || 'unknown@example.com',
      formPhone: formData['Phone Number'] || '',
      companySize: formData['1. How big your company?'] || 'Not specified',
      companySizeOther: formData['1. How big your company?-other'] || '',
      role: formData['2. What is your role?'] || 'Not specified',
      roleOther: formData['2. What is your role?-other'] || '',
      aiPlatforms: formData['3. Are you currently using any automation or AI platforms?'] || 'Not specified',
      currentTools: formData['4. Which Tools you are currently using? (CRM / Cloud / AI)'] || 'Not specified',
      useCases: formData['5. What use cases are you most interested in?'] || 'Not specified',
      useCasesOther: formData['5. What use cases are you most interested in?-other'] || '',
      interestReasons: formData['6. Why are you interested in Telecho?'] || 'Not specified',
      interestReasonsOther: formData['6. Why are you interested in Telecho?-other'] || '',
      discoverySource: formData['7. How did you first hear about Telecho?'] || 'Not specified',
      discoverySourceOther: formData['7. How did you first hear about Telecho?-other'] || '',
      industry: formData['8. Which Industries You belong to'] || 'Not specified',
      
      // Metadata with fallbacks
      createdAt: metadata?.timestamp || new Date().toISOString(),
      userAgent: metadata?.userAgent || 'Unknown',
      referrer: metadata?.referrer || 'Direct',
      uniqueId: metadata?.uniqueId || ''
    };

    // Insert booking into database
    const bookingId = await database.insertBooking(bookingData);

    // Log successful booking
    console.log(`Booking created successfully with ID: ${bookingId}`);
    console.log('Booking details:', {
      eventType: bookingData.eventTypeName,
      invitee: bookingData.inviteeName,
      email: bookingData.inviteeEmail,
      startTime: bookingData.startTime,
      companySize: bookingData.companySize,
      role: bookingData.role,
      industry: bookingData.industry
    });

    // Return success response
    return NextResponse.json({
      success: true,
      bookingId,
      message: 'Booking created successfully',
      data: {
        eventType: bookingData.eventTypeName,
        invitee: bookingData.inviteeName,
        startTime: bookingData.startTime
      }
    });

  } catch (error) {
    console.error('Error processing booking:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Failed to process booking',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve bookings (for admin/dashboard purposes)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const id = searchParams.get('id');

    await database.connect();

    let bookings;

    if (id) {
      // Get specific booking by ID
      const booking = await database.getBooking(parseInt(id));
      bookings = booking ? [booking] : [];
    } else if (startDate && endDate) {
      // Get bookings by date range
      bookings = await database.getBookingsByDateRange(startDate, endDate);
    } else {
      // Get all bookings
      bookings = await database.getAllBookings();
    }

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings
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
