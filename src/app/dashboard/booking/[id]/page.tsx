'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardHeader from '@/components/DashboardHeader';
import '../booking.css';

interface BookingData {
  id: number;
  eventType: string;
  invitee: {
    name: string;
    email: string;
    phone?: string;
  };
  timing: {
    startTime: string;
    endTime: string;
    timezone: string;
  };
  formData: {
    name: string;
    email: string;
    phone: string;
    companySize: string;
    companySizeOther?: string;
    role: string;
    roleOther?: string;
    aiPlatforms: string;
    currentTools: string;
    useCases: string;
    useCasesOther?: string;
    interestReasons: string;
    interestReasonsOther?: string;
    discoverySource: string;
    discoverySourceOther?: string;
    industry: string;
  };
  metadata: {
    uniqueId: string;
    createdAt: string;
    userAgent?: string;
    referrer?: string;
  };
}

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;
  
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (bookingId) {
      fetchBookingData();
    }
  }, [bookingId]);

  const fetchBookingData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to fetch by uniqueId first, then fallback to id
      const response = await fetch(`/api/booking/${bookingId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Booking not found');
        }
        throw new Error('Failed to fetch booking data');
      }

      const data = await response.json();
      setBooking(data.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#1ED8F6] border-t-transparent mx-auto mb-6"></div>
       
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Booking Not Found</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <div className="space-x-4">
            <button 
              onClick={fetchBookingData}
              className="bg-[#1ED8F6] text-black px-6 py-3 rounded-lg hover:bg-[#00C4E6] transition-colors font-medium"
            >
              Try Again
            </button>
            <button 
              onClick={() => router.push('/dashboard')}
              className="bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#080808]">
      <DashboardHeader
        title=""
        subtitle=""
        showBackButton={true}
        backUrl="/dashboard"
        showRefresh={false}
      />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Invitee Information */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-white">Invitee Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Full Name</label>
                    <p className="text-lg font-semibold text-white mt-1">{booking.invitee.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Email Address</label>
                    <p className="text-lg font-semibold text-[#1ED8F6] mt-1">{booking.invitee.email}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Phone Number</label>
                    <p className="text-lg font-semibold text-white mt-1">
                      {booking.invitee.phone || <span className="text-gray-400 italic">Not provided</span>}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Event Type</label>
                    <p className="text-lg font-semibold text-white mt-1">{booking.eventType}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Meeting Timing */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-white">Meeting Timing</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Start Time</label>
                  <p className="text-lg font-semibold text-white mt-1">
                    {formatDateTime(booking.timing.startTime)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">End Time</label>
                  <p className="text-lg font-semibold text-white mt-1">
                    {formatDateTime(booking.timing.endTime)}
                  </p>
                </div>
              </div>
            </div>

            {/* Form Data */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-white">Form Responses</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Company Size</label>
                    <p className="text-sm font-semibold text-white mt-1">{booking.formData.companySize}</p>
                    {booking.formData.companySizeOther && (
                      <p className="text-xs text-gray-400 mt-1">Other: {booking.formData.companySizeOther}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Role</label>
                    <p className="text-sm font-semibold text-white mt-1">{booking.formData.role}</p>
                    {booking.formData.roleOther && (
                      <p className="text-xs text-gray-400 mt-1">Other: {booking.formData.roleOther}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">AI Platforms</label>
                    <p className="text-sm font-semibold text-white mt-1">{booking.formData.aiPlatforms}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Current Tools</label>
                    <p className="text-sm font-semibold text-white mt-1">{booking.formData.currentTools}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Use Cases</label>
                    <p className="text-sm font-semibold text-white mt-1">{booking.formData.useCases}</p>
                    {booking.formData.useCasesOther && (
                      <p className="text-xs text-gray-400 mt-1">Other: {booking.formData.useCasesOther}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Interest Reasons</label>
                    <p className="text-sm font-semibold text-white mt-1">{booking.formData.interestReasons}</p>
                    {booking.formData.interestReasonsOther && (
                      <p className="text-xs text-gray-400 mt-1">Other: {booking.formData.interestReasonsOther}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Discovery Source</label>
                    <p className="text-sm font-semibold text-white mt-1">{booking.formData.discoverySource}</p>
                    {booking.formData.discoverySourceOther && (
                      <p className="text-xs text-gray-400 mt-1">Other: {booking.formData.discoverySourceOther}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#1ED8F6] uppercase tracking-wide">Industry</label>
                    <p className="text-sm font-semibold text-white mt-1">{booking.formData.industry}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Quick Info Card */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Unique ID</span>
                  <span className="text-sm font-mono font-semibold text-[#1ED8F6]">{booking.metadata.uniqueId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Booking ID</span>
                  <span className="text-sm font-semibold text-white">#{booking.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Timezone</span>
                  <span className="text-sm font-semibold text-white">{booking.timing.timezone}</span>
                </div>
              </div>
            </div>

            {/* Metadata Card */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Metadata</h3>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-400 block">Created At</span>
                  <span className="text-sm font-semibold text-white">
                    {formatDateTime(booking.metadata.createdAt)}
                  </span>
                </div>
                {booking.metadata.referrer && (
                  <div>
                    <span className="text-sm text-gray-400 block">Referrer</span>
                    <span className="text-sm font-semibold text-white">{booking.metadata.referrer}</span>
                  </div>
                )}
                {booking.metadata.userAgent && (
                  <div>
                    <span className="text-sm text-gray-400 block">User Agent</span>
                    <span className="text-xs font-mono text-gray-400 break-all">
                      {booking.metadata.userAgent.substring(0, 50)}...
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions Card */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Actions</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => navigator.clipboard.writeText(booking.invitee.email)}
                  className="w-full bg-gradient-to-r from-[#1ED8F6] to-[#2AF0FF] text-black px-4 py-2 rounded-lg hover:shadow-[0_0_15px_rgba(30,216,246,0.3)] transition-all duration-200 text-sm font-medium"
                >
                  Copy Email
                </button>
                <button 
                  onClick={() => navigator.clipboard.writeText(booking.metadata.uniqueId)}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 hover:shadow-[0_0_15px_rgba(30,216,246,0.2)] transition-all duration-200 text-sm font-medium"
                >
                  Copy Unique ID
                </button>
                <button 
                  onClick={() => window.open(`mailto:${booking.invitee.email}`, '_blank')}
                  className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 hover:shadow-[0_0_15px_rgba(30,216,246,0.2)] transition-all duration-200 text-sm font-medium"
                >
                  Send Email
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}