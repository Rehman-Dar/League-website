'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { formDataStorage, FormDataStorage } from '@/lib/formDataStorage';
import DashboardHeader from '@/components/DashboardHeader';
import './booking/booking.css';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';

interface Booking {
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
    companySize: string;
    role: string;
    aiPlatforms: string;
    currentTools: string;
    useCases: string;
    interestReasons: string;
    discoverySource: string;
    industry: string;
  };
  metadata: {
    uniqueId: string;
    createdAt: string;
    userAgent?: string;
    referrer?: string;
  };
  createdAt: string;
}

interface Analytics {
  overview: {
    totalBookings: number;
    uniqueEmails: number;
    dateRange: {
      earliest: string | null;
      latest: string | null;
    };
  };
  demographics: {
    companySize: Record<string, number>;
    roles: Record<string, number>;
    industries: Record<string, number>;
  };
  behavior: {
    discoverySources: Record<string, number>;
    aiPlatforms: Record<string, number>;
    currentTools: Record<string, number>;
    useCases: Record<string, number>;
    interestReasons: Record<string, number>;
  };
  trends: {
    bookingsByDay: Record<string, number>;
    bookingsByHour: Record<string, number>;
    topCombinations: Array<{
      companySize: string;
      role: string;
      industry: string;
      count: number;
    }>;
  };
}

export default function Dashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [urlFormData, setUrlFormData] = useState<Record<string, string> | null>(null);
  const [showUrlData, setShowUrlData] = useState(false);
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check for URL parameters with form data
    const urlParams = new URLSearchParams(window.location.search);
    const decodedFormData = FormDataStorage.decodeDashboardUrl(urlParams);
    
    if (decodedFormData) {
      setUrlFormData(decodedFormData);
      setShowUrlData(true);
    }
    
    // Set demo user for now (in real app, this would come from session)
    setUser({ email: 'usman@rtcleague.com', name: 'Admin User' });
    
    fetchData();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });

      if (response.ok) {
        router.push('/dashboard/login');
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Still redirect even if logout fails
      router.push('/dashboard/login');
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch bookings and analytics in parallel
      const [bookingsResponse, analyticsResponse] = await Promise.all([
        fetch('/api/bookings'),
        fetch('/api/analytics')
      ]);

      if (!bookingsResponse.ok || !analyticsResponse.ok) {
        throw new Error('Failed to fetch data');
      }

      const bookingsData = await bookingsResponse.json();
      const analyticsData = await analyticsResponse.json();

      setBookings(bookingsData.bookings || []);
      setAnalytics(analyticsData.analytics || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#1ED8F6] border-t-transparent mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold text-white mb-2">Loading Dashboard</h2>
          <p className="text-gray-400">Fetching your analytics data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Something went wrong</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <button 
            onClick={fetchData}
            className="bg-[#1ED8F6] text-black px-6 py-3 rounded-lg hover:bg-[#00C4E6] transition-colors font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Chart data preparation
  const companySizeData = analytics ? Object.entries(analytics.demographics.companySize).map(([name, value]) => ({
    name,
    value,
    fill: `hsl(${Math.random() * 360}, 70%, 60%)`
  })) : [];

  const discoverySourcesData = analytics ? Object.entries(analytics.behavior.discoverySources).map(([name, value]) => ({
    name,
    value,
    fill: '#1ED8F6'
  })) : [];

  const aiPlatformsData = analytics ? Object.entries(analytics.behavior.aiPlatforms).map(([name, value]) => ({
    name,
    value,
    fill: `hsl(${Math.random() * 360}, 70%, 60%)`
  })) : [];

  const bookingsTrendData = analytics ? Object.entries(analytics.trends.bookingsByDay).map(([date, count]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    count
  })) : [];

  const topCombinationsData = analytics ? analytics.trends.topCombinations.map((combo, index) => ({
    name: `${combo.companySize} • ${combo.role}`,
    value: combo.count,
    fill: `hsl(${200 + index * 40}, 70%, 60%)`
  })) : [];

  return (
    <div className="min-h-screen bg-[#080808]">
      <DashboardHeader
        title="Analytics Dashboard"
        subtitle="Lead insights & performance metrics"
        onRefresh={fetchData}
        onLogout={handleLogout}
        rightContent=""
      />

      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Glassmorphism Metrics Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Total Bookings */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#1ED8F6] mb-1 uppercase tracking-wide">Total Bookings</h3>
                  <p className="text-3xl font-bold text-white">{analytics.overview.totalBookings}</p>
                  <p className="text-xs text-gray-400 mt-1">All time bookings</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              {/* Sparkline Chart */}
              <div className="h-16 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={bookingsTrendData.slice(-7)}>
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#1ED8F6" 
                      fill="url(#gradient1)" 
                      strokeWidth={2}
                    />
                    <defs>
                      <linearGradient id="gradient1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1ED8F6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#1ED8F6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            {/* Unique Contacts */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#1ED8F6] mb-1 uppercase tracking-wide">Unique Contacts</h3>
                  <p className="text-3xl font-bold text-white">{analytics.overview.uniqueEmails}</p>
                  <p className="text-xs text-gray-400 mt-1">Distinct email addresses</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              {/* Sparkline Chart */}
              <div className="h-16 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bookingsTrendData.slice(-7)}>
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#1ED8F6" 
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            {/* Date Range */}
            <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#1ED8F6] mb-1 uppercase tracking-wide">Date Range</h3>
                  <p className="text-sm font-bold text-white">
                    {analytics.overview.dateRange.earliest && analytics.overview.dateRange.latest ? (
                      <>
                        {new Date(analytics.overview.dateRange.earliest).toLocaleDateString()} - {' '}
                        {new Date(analytics.overview.dateRange.latest).toLocaleDateString()}
                      </>
                    ) : (
                      'No data available'
                    )}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Activity period</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              {/* Sparkline Chart */}
              <div className="h-16 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingsTrendData.slice(-7)}>
                    <Bar dataKey="count" fill="#1ED8F6" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Company Size Pie Chart */}
          <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Company Size Distribution</h2>
                <p className="text-sm text-gray-400">Lead composition breakdown</p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={companySizeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={(entry: any) => `${entry.name} ${(entry.percent * 100).toFixed(0)}%`}
                    labelLine={false}
                    style={{ fontSize: '12px', fill: 'white' }}
                  >
                    {companySizeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.9)', 
                      border: '1px solid #1ED8F6',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '14px'
                    }}
                    labelStyle={{ color: 'white' }}
                    itemStyle={{ color: 'white' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Discovery Sources Bar Chart */}
          <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Discovery Sources</h2>
                <p className="text-sm text-gray-400">How leads found us</p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={discoverySourcesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    axisLine={{ stroke: '#374151' }}
                  />
                  <YAxis 
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    axisLine={{ stroke: '#374151' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid #1ED8F6',
                      borderRadius: '8px',
                      color: 'white'
                    }} 
                  />
                  <Bar dataKey="value" fill="#1ED8F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Second Row Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Bookings Trend Line Chart */}
          <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Bookings Trend</h2>
                <p className="text-sm text-gray-400">Daily booking activity</p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bookingsTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    axisLine={{ stroke: '#374151' }}
                  />
                  <YAxis 
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    axisLine={{ stroke: '#374151' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid #1ED8F6',
                      borderRadius: '8px',
                      color: 'white'
                    }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#1ED8F6" 
                    strokeWidth={3}
                    dot={{ fill: '#1ED8F6', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#2AF0FF' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Platform Usage Donut Chart */}
          <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">AI Platform Usage</h2>
                <p className="text-sm text-gray-400">Current AI tools adoption</p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={aiPlatformsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                    label={(entry: any) => `${entry.name} ${(entry.percent * 100).toFixed(0)}%`}
                    labelLine={false}
                    style={{ fontSize: '12px', fill: 'white' }}
                  >
                    {aiPlatformsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.9)', 
                      border: '1px solid #1ED8F6',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '14px'
                    }}
                    labelStyle={{ color: 'white' }}
                    itemStyle={{ color: 'white' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Bookings Table */}
        <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300 mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Recent Bookings</h2>
              <p className="text-sm text-gray-400">Latest lead interactions</p>
            </div>
          </div>
          
          {bookings.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gradient-to-br from-[#1ED8F6]/20 to-[#2AF0FF]/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-[#1ED8F6]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-white text-xl font-semibold mb-2">No bookings found</p>
              <p className="text-gray-400 text-sm">Bookings will appear here once users complete the form and schedule meetings</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="pb-4 text-sm font-semibold text-[#1ED8F6] uppercase tracking-wide">Name</th>
                    <th className="pb-4 text-sm font-semibold text-[#1ED8F6] uppercase tracking-wide">Email</th>
                    <th className="pb-4 text-sm font-semibold text-[#1ED8F6] uppercase tracking-wide">Company Size</th>
                    <th className="pb-4 text-sm font-semibold text-[#1ED8F6] uppercase tracking-wide">Role</th>
                    <th className="pb-4 text-sm font-semibold text-[#1ED8F6] uppercase tracking-wide">Industry</th>
                    <th className="pb-4 text-sm font-semibold text-[#1ED8F6] uppercase tracking-wide">Meeting Time</th>
                    <th className="pb-4 text-sm font-semibold text-[#1ED8F6] uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.slice(0, 10).map((booking) => (
                    <tr key={booking.id} className="border-b border-gray-800 hover:bg-gray-800/30 transition-all duration-200">
                      <td className="py-4 text-sm font-semibold text-white">{booking.invitee.name}</td>
                      <td className="py-4 text-sm text-gray-300">{booking.invitee.email}</td>
                      <td className="py-4 text-sm text-gray-300">{booking.formData.companySize}</td>
                      <td className="py-4 text-sm text-gray-300">{booking.formData.role}</td>
                      <td className="py-4 text-sm text-gray-300">{booking.formData.industry}</td>
                      <td className="py-4 text-sm text-gray-300 font-medium">
                        {new Date(booking.timing.startTime).toLocaleString()}
                      </td>
                      <td className="py-4">
                        <button 
                          onClick={() => router.push(`/dashboard/booking/${booking.metadata?.uniqueId || booking.id}`)}
                          className="px-3 py-1.5 bg-gradient-to-r from-[#1ED8F6] to-[#2AF0FF] text-black text-xs font-semibold rounded-lg hover:shadow-[0_0_15px_rgba(30,216,246,0.3)] transition-all duration-200"
                        >
                          View Booking
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top Lead Combinations - Stacked Bar Chart */}
        {analytics && analytics.trends.topCombinations.length > 0 && (
          <div className="bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-black/30 hover:border-[#1ED8F6]/30 hover:shadow-[0_0_30px_rgba(30,216,246,0.1)] transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-[#1ED8F6] to-[#2AF0FF] rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Top Lead Combinations</h2>
                <p className="text-sm text-gray-400">Most common lead profiles</p>
              </div>
            </div>
            
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCombinationsData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    type="number"
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    axisLine={{ stroke: '#374151' }}
                  />
                  <YAxis 
                    type="category"
                    dataKey="name"
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    axisLine={{ stroke: '#374151' }}
                    width={200}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid #1ED8F6',
                      borderRadius: '8px',
                      color: 'white'
                    }} 
                  />
                  <Bar dataKey="value" fill="#1ED8F6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
