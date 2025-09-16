'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  showRefresh?: boolean;
  showLogout?: boolean;
  onRefresh?: () => void;
  onLogout?: () => void;
  rightContent?: React.ReactNode;
  showBackButton?: boolean;
  backUrl?: string;
}

export default function DashboardHeader({
  title,
  subtitle,
  showRefresh = true,
  showLogout = true,
  onRefresh,
  onLogout,
  rightContent,
  showBackButton = false,
  backUrl = '/dashboard'
}: DashboardHeaderProps) {
  const router = useRouter();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      // Default logout behavior
      fetch('/api/auth/logout', { method: 'POST' })
        .then(() => {
          router.push('/dashboard/login');
        })
        .catch(console.error);
    }
  };

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      // Default refresh behavior
      window.location.reload();
    }
  };

  return (
    <div className="bg-black/50 backdrop-blur-xl border-b border-gray-800/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3">
      <div className="flex items-center justify-between" >

          <div className="flex items-center space-x-12">
            {showBackButton && (
              <button 
                onClick={() => router.push(backUrl)}
                className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <img 
              src="https://rtcleague.com/wp-content/uploads/2025/09/RTC-League-Logo.png" 
              alt="RTC League" 
              className="h-8 w-auto"
              style={{ marginRight: '40px' }}
            />
            <div>
              <h1 className="text-2xl font-bold text-white">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-gray-400">{subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {rightContent}
            {showLogout && (
              <button 
                onClick={handleLogout}
                className="px-2 py-1 bg-gray-800/50 text-white rounded text-xs font-medium hover:bg-gray-700/50 hover:shadow-[0_0_8px_rgba(30,216,246,0.2)] transition-all duration-200"
                style={{ marginLeft: '20px' }}
              >
                <svg className="w-2.5 h-2.5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
