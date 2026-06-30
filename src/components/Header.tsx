// src/components/Header.tsx
import React from 'react';
import { LogOut, User, ShieldAlert, MapPin } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { UserProfile } from '../types';

interface HeaderProps {
  userProfile: UserProfile | null;
  activeTab: 'feed' | 'new-report';
  setActiveTab: (tab: 'feed' | 'new-report') => void;
}

export default function Header({ userProfile, activeTab, setActiveTab }: HeaderProps) {
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <header className="border-b-4 border-black bg-white sticky top-0 z-40">
      {/* Top Banner Accent */}
      <div className="bg-safety-orange text-black font-mono font-bold text-xs py-1 px-4 flex justify-between items-center select-none uppercase tracking-wider">
        <span>[ SYSTEM MODE: ACTIVE ]</span>
        <span>SNAPRESOLVE AI TRIAGE v1.5</span>
        <span className="hidden sm:inline">UTC TIME DIRECT FEED</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Logo and Name */}
        <div className="flex items-center gap-3">
          <div className="bg-black text-safety-orange p-2 border-2 border-black inline-flex items-center justify-center">
            <ShieldAlert className="h-8 w-8 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-mono font-bold tracking-tighter text-black uppercase">
              SNAPRESOLVE<span className="text-safety-orange">.AI</span>
            </h1>
            <p className="text-xs text-gray-500 font-mono tracking-tight uppercase">
              Civic Infrastructure Automated Triage & Dispatches
            </p>
          </div>
        </div>

        {/* Navigation and Profile Controls */}
        <div className="flex flex-wrap items-center gap-3 md:gap-4">
          <div className="flex border-2 border-black rounded-none overflow-hidden bg-white">
            <button
              id="tab-feed"
              onClick={() => setActiveTab('feed')}
              className={`px-4 py-2 font-mono font-bold text-sm uppercase transition-colors ${
                activeTab === 'feed'
                  ? 'bg-black text-safety-orange'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              COMMUNITY FEED
            </button>
            <button
              id="tab-new-report"
              onClick={() => setActiveTab('new-report')}
              className={`px-4 py-2 font-mono font-bold text-sm uppercase transition-colors border-l-2 border-black ${
                activeTab === 'new-report'
                  ? 'bg-black text-safety-orange'
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              + NEW REPORT
            </button>
          </div>

          {userProfile && (
            <div className="flex items-center gap-2 bg-gray-100 border-2 border-black p-1.5 sm:p-2">
              <div className="bg-black text-white p-1 rounded-none">
                <User className="h-4 w-4" />
              </div>
              <div className="text-left font-mono text-xs pr-2">
                <div className="font-bold text-black truncate max-w-[120px] sm:max-w-[160px]">
                  {userProfile.fullName}
                </div>
                <div className="text-gray-500 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-safety-orange shrink-0" />
                  WARD: {userProfile.ward}
                </div>
              </div>
              <button
                id="btn-logout"
                onClick={handleLogout}
                title="Sign Out"
                className="ml-2 border-l border-gray-300 pl-2 text-gray-500 hover:text-safety-orange transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
