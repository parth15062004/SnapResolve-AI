// src/App.tsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from './types';
import Auth from './components/Auth';
import Header from './components/Header';
import Feed from './components/Feed';
import NewReport from './components/NewReport';
import LandingPage from './components/LandingPage';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'feed' | 'new-report'>('feed');

  // Monitor Firebase Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setProfileLoading(true);
        try {
          // Fetch custom user metadata from Firestore 'users' collection
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            setUserProfile(userDoc.data() as UserProfile);
          } else {
            // Fallback profile if Firestore doc hasn't propagated yet
            setUserProfile({
              uid: firebaseUser.uid,
              fullName: firebaseUser.displayName || 'Anonymous Citizen',
              email: firebaseUser.email || '',
              phoneNumber: '+91 99999 99999',
              state: 'Maharashtra',
              district: 'Pune Municipal Corporation (PMC)',
              ward: 'Coordinates pending'
            });
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          // Fallback profile in case of permissions or fetch error
          setUserProfile({
            uid: firebaseUser.uid,
            fullName: firebaseUser.displayName || 'Anonymous Citizen',
            email: firebaseUser.email || '',
            phoneNumber: '+91 99999 99999',
            state: 'Maharashtra',
            district: 'Pune Municipal Corporation (PMC)',
            ward: 'Coordinates pending'
          });
        } finally {
          setProfileLoading(false);
        }
      } else {
        setUserProfile(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Callback to force-fetch profile on sign-up success
  const fetchProfileOnSuccess = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setProfileLoading(true);
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserProfile(userDoc.data() as UserProfile);
        }
      } catch (err) {
        console.error("Success fetch profile error:", err);
      } finally {
        setProfileLoading(false);
      }
    }
  };

  if (authLoading || (user && profileLoading)) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center font-mono text-xs uppercase text-black gap-2 select-none">
        <div className="h-8 w-8 border-4 border-black border-t-safety-orange animate-spin mb-2"></div>
        <span>[SYSTEM] Connecting to SnapResolve AI Node...</span>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page Route */}
        <Route path="/" element={<LandingPage />} />

        {/* App Portal (Auth screen if logged out, Dashboard if logged in) */}
        <Route 
          path="/app" 
          element={
            !user || !userProfile ? (
              <Auth onAuthSuccess={fetchProfileOnSuccess} />
            ) : (
              <div className="min-h-screen bg-gray-50 text-sans antialiased flex flex-col justify-between">
                <div>
                  <Header 
                    userProfile={userProfile} 
                    activeTab={activeTab} 
                    setActiveTab={setActiveTab} 
                  />

                  <main className="pb-12">
                    {activeTab === 'feed' ? (
                      <Feed />
                    ) : (
                      <NewReport 
                        userProfile={userProfile} 
                        onReportSubmitted={() => setActiveTab('feed')} 
                      />
                    )}
                  </main>
                </div>

                {/* Aesthetic Footer Block */}
                <footer className="bg-black border-t-4 border-black py-6 text-center text-xs font-mono text-gray-400 select-none uppercase tracking-widest">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span>© SNAPRESOLVE.AI CIVIC LOGISTIC SOLUTIONS</span>
                    <span className="text-safety-orange font-bold">[ WARD_BASED_COMMUNITY_DISPATCH_NETWORK ]</span>
                  </div>
                </footer>
              </div>
            )
          } 
        />

        {/* Fallback Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
