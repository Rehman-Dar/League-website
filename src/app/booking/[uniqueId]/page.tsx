'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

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

export default function BookingDetailsPage() {
  const params = useParams();
  const uniqueId = params.uniqueId as string;
  
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (uniqueId) {
      fetchBookingData();
    }
  }, [uniqueId]);

  const fetchBookingData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/booking/${uniqueId}`);
      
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-500 border-t-transparent mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Loading Booking Details</h2>
          <p className="text-slate-600">Fetching form data for ID: {uniqueId}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Booking Not Found</h1>
          <p className="text-slate-600 mb-6">{error}</p>
          <button 
            onClick={fetchBookingData}
            className="bg-indigo-500 text-white px-6 py-3 rounded-lg hover:bg-indigo-600 transition-colors font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-indigo-100">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Booking Details
                </h1>
                <p className="text-sm text-slate-600 font-medium">Form Data for ID: {uniqueId}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 font-medium">Created</p>
              <p className="text-sm font-semibold text-slate-700">
                {new Date(booking.metadata.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Meeting Information */}
        <div className="bg-white/70 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-indigo-100 mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Meeting Information
              </h2>
              <p className="text-sm text-slate-600 font-medium">Scheduled meeting details</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">Event Type</p>
                <p className="text-sm font-semibold text-slate-800">{booking.eventType}</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">Start Time</p>
                <p className="text-sm font-semibold text-slate-800">
                  {new Date(booking.timing.startTime).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">End Time</p>
                <p className="text-sm font-semibold text-slate-800">
                  {new Date(booking.timing.endTime).toLocaleString()}
                </p>
              </div>
              <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">Timezone</p>
                <p className="text-sm font-semibold text-slate-800">{booking.timing.timezone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white/70 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-purple-100 mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Contact Information
              </h2>
              <p className="text-sm text-slate-600 font-medium">Lead contact details</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
              <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Name</p>
              <p className="text-sm font-semibold text-slate-800">{booking.invitee.name}</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
              <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Email</p>
              <p className="text-sm font-semibold text-slate-800">{booking.invitee.email}</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
              <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Phone</p>
              <p className="text-sm font-semibold text-slate-800">{booking.invitee.phone || 'Not provided'}</p>
            </div>
          </div>
        </div>

        {/* Form Responses */}
        <div className="bg-white/70 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-orange-100">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                Form Responses
              </h2>
              <p className="text-sm text-slate-600 font-medium">Complete form data</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-1">Company Size</p>
                <p className="text-sm font-semibold text-slate-800">{booking.formData.companySize}</p>
                {booking.formData.companySizeOther && (
                  <p className="text-xs text-slate-600 mt-1">Other: {booking.formData.companySizeOther}</p>
                )}
              </div>
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-1">Role</p>
                <p className="text-sm font-semibold text-slate-800">{booking.formData.role}</p>
                {booking.formData.roleOther && (
                  <p className="text-xs text-slate-600 mt-1">Other: {booking.formData.roleOther}</p>
                )}
              </div>
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-1">AI Platforms</p>
                <p className="text-sm font-semibold text-slate-800">{booking.formData.aiPlatforms}</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-1">Current Tools</p>
                <p className="text-sm font-semibold text-slate-800">{booking.formData.currentTools}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-1">Use Cases</p>
                <p className="text-sm font-semibold text-slate-800">{booking.formData.useCases}</p>
                {booking.formData.useCasesOther && (
                  <p className="text-xs text-slate-600 mt-1">Other: {booking.formData.useCasesOther}</p>
                )}
              </div>
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-1">Interest Reasons</p>
                <p className="text-sm font-semibold text-slate-800">{booking.formData.interestReasons}</p>
                {booking.formData.interestReasonsOther && (
                  <p className="text-xs text-slate-600 mt-1">Other: {booking.formData.interestReasonsOther}</p>
                )}
              </div>
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-1">Discovery Source</p>
                <p className="text-sm font-semibold text-slate-800">{booking.formData.discoverySource}</p>
                {booking.formData.discoverySourceOther && (
                  <p className="text-xs text-slate-600 mt-1">Other: {booking.formData.discoverySourceOther}</p>
                )}
              </div>
              <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100">
                <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide mb-1">Industry</p>
                <p className="text-sm font-semibold text-slate-800">{booking.formData.industry}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
