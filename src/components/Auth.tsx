// src/components/Auth.tsx
import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { ShieldAlert, Mail, Lock, User, Phone, Map, ChevronRight } from 'lucide-react';
import { LOCATION_HIERARCHY } from '../constants';

interface AuthProps {
  onAuthSuccess: () => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Location Hierarchy Dependent Dropdown States
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedWard, setSelectedWard] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-select Maharashtra if it is the only state in list
  useEffect(() => {
    if (isSignUp && LOCATION_HIERARCHY.length > 0) {
      setSelectedState(LOCATION_HIERARCHY[0].value);
    }
  }, [isSignUp]);

  // Reset dependent selection on parent changes
  useEffect(() => {
    setSelectedDistrict('');
    setSelectedWard('');
  }, [selectedState]);

  useEffect(() => {
    setSelectedWard('');
  }, [selectedDistrict]);

  const currentStateOption = LOCATION_HIERARCHY.find(s => s.value === selectedState);
  const availableDistricts = currentStateOption ? currentStateOption.districts : [];
  const currentDistrictOption = availableDistricts.find(d => d.value === selectedDistrict);
  const availableWards = currentDistrictOption ? currentDistrictOption.wards : [];

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!fullName.trim()) {
          throw new Error('Full Name is required for registration.');
        }
        if (!phoneNumber.trim()) {
          throw new Error('Phone Number is required for registration.');
        }
        if (!selectedState) {
          throw new Error('State selection is required.');
        }
        if (!selectedDistrict) {
          throw new Error('District / Municipal Corporation is required.');
        }
        if (!selectedWard) {
          throw new Error('Ward selection is required.');
        }

        // Register new user via Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update profile displayName
        await updateProfile(user, { displayName: fullName });

        // Save custom metadata in Firestore under 'users' collection
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          fullName: fullName.trim(),
          email: email.trim(),
          phoneNumber: phoneNumber.trim(),
          state: selectedState,
          district: selectedDistrict,
          ward: selectedWard
        });
      } else {
        // Sign in via Firebase Auth
        await signInWithEmailAndPassword(auth, email, password);
      }
      onAuthSuccess();
    } catch (err: any) {
      console.error('Authentication failure:', err);
      let errMsg = err.message || 'An error occurred during authentication.';
      if (err.code === 'auth/email-already-in-use') {
        errMsg = 'This email is already registered.';
      } else if (err.code === 'auth/invalid-credential') {
        errMsg = 'Invalid email or password. Please try again.';
      } else if (err.code === 'auth/weak-password') {
        errMsg = 'Password must be at least 6 characters long.';
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Brand Logo Header */}
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="bg-black text-safety-orange p-3 border-4 border-black inline-flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-4">
          <ShieldAlert className="h-12 w-12 stroke-[2.5]" />
        </div>
        <h1 className="text-4xl font-mono font-bold text-black tracking-tighter uppercase">
          SNAPRESOLVE<span className="text-safety-orange">.AI</span>
        </h1>
        <p className="text-sm font-mono text-gray-500 uppercase mt-1 tracking-tight">
          Automated Civic Issue Classification & Dispatch Node
        </p>
      </div>

      {/* Main Auth Container */}
      <div className="bg-white border-4 border-black w-full max-w-lg p-6 sm:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
        <h2 className="text-2xl font-mono font-bold text-black border-b-2 border-black pb-3 uppercase tracking-tight flex items-center justify-between">
          <span>{isSignUp ? 'REGISTER PROFILE' : 'NODE SIGN IN'}</span>
          <span className="text-xs bg-safety-orange text-black font-mono font-bold py-0.5 px-2">
            SECURE AUTH
          </span>
        </h2>

        {error && (
          <div className="mt-4 bg-red-100 border-2 border-red-600 text-red-900 px-4 py-3 font-mono text-xs uppercase flex items-center gap-2">
            <span className="font-bold shrink-0">[ERROR]</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="mt-6 space-y-4">
          {isSignUp && (
            <>
              {/* Full Name Field */}
              <div>
                <label className="block text-xs font-mono font-bold text-black uppercase mb-1">
                  FULL NAME
                </label>
                <div className="relative border-2 border-black">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-black">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full bg-white text-black pl-10 pr-4 py-2 font-mono text-sm placeholder-gray-400 focus:outline-none focus:bg-orange-50/20"
                  />
                </div>
              </div>

              {/* Phone Number Field */}
              <div>
                <label className="block text-xs font-mono font-bold text-black uppercase mb-1">
                  PHONE NUMBER
                </label>
                <div className="relative border-2 border-black">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-black">
                    <Phone className="h-4 w-4" />
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full bg-white text-black pl-10 pr-4 py-2 font-mono text-sm placeholder-gray-400 focus:outline-none focus:bg-orange-50/20"
                  />
                </div>
              </div>

              {/* Location Hierarchy Dropdowns */}
              <div className="border-2 border-black p-3 bg-gray-50 space-y-3">
                <div className="flex items-center gap-1 text-black font-mono font-bold text-xs uppercase mb-1">
                  <Map className="h-4 w-4 text-safety-orange" />
                  <span>LOCATION CLASSIFICATION HIERARCHY</span>
                </div>

                {/* State Dropdown */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase mb-1">
                    STATE
                  </label>
                  <select
                    required
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full bg-white text-black border border-black font-mono text-xs uppercase p-2 focus:outline-none cursor-pointer"
                  >
                    <option value="">Select State</option>
                    {LOCATION_HIERARCHY.map(state => (
                      <option key={state.value} value={state.value}>{state.label}</option>
                    ))}
                  </select>
                </div>

                {/* District/Municipal Corporation Dropdown */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase mb-1">
                    DISTRICT / CORPORATION
                  </label>
                  <select
                    required
                    disabled={!selectedState}
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="w-full bg-white text-black border border-black font-mono text-xs uppercase p-2 focus:outline-none cursor-pointer disabled:opacity-50"
                  >
                    <option value="">Select District / Corporation</option>
                    {availableDistricts.map(dist => (
                      <option key={dist.value} value={dist.value}>{dist.label}</option>
                    ))}
                  </select>
                </div>

                {/* Ward Dropdown */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-gray-500 uppercase mb-1">
                    WARD
                  </label>
                  <select
                    required
                    disabled={!selectedDistrict}
                    value={selectedWard}
                    onChange={(e) => setSelectedWard(e.target.value)}
                    className="w-full bg-white text-black border border-black font-mono text-xs uppercase p-2 focus:outline-none cursor-pointer disabled:opacity-50"
                  >
                    <option value="">Select Ward</option>
                    {availableWards.map(ward => (
                      <option key={ward.value} value={ward.value}>{ward.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-xs font-mono font-bold text-black uppercase mb-1">
              EMAIL ADDRESS
            </label>
            <div className="relative border-2 border-black">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-black">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="citizen@municipality.org"
                className="w-full bg-white text-black pl-10 pr-4 py-2 font-mono text-sm placeholder-gray-400 focus:outline-none focus:bg-orange-50/20"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-mono font-bold text-black uppercase mb-1">
              PASSWORD SECURE KEY
            </label>
            <div className="relative border-2 border-black">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-black">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white text-black pl-10 pr-4 py-2 font-mono text-sm placeholder-gray-400 focus:outline-none focus:bg-orange-50/20"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-black text-safety-orange border-2 border-black hover:bg-safety-orange hover:text-black hover:shadow-none font-mono font-bold uppercase py-3 px-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? 'PROCESSING CLIENT SYSTEM...' : isSignUp ? 'CREATE CITIZEN PROFILE' : 'INITIALIZE SYSTEM DISPATCH'}
          </button>
        </form>

        {/* Toggle between Login and Signup */}
        <div className="mt-6 pt-4 border-t-2 border-dashed border-gray-300 text-center">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="font-mono text-xs uppercase font-bold text-black hover:text-safety-orange underline decoration-2 underline-offset-4"
          >
            {isSignUp
              ? 'Already registered? Login here'
              : 'Need a community profile? Register here'}
          </button>
        </div>
      </div>
    </div>
  );
}
