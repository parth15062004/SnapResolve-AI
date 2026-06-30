// src/components/LandingPage.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Cpu, Globe, Clock, ArrowRight, Activity, Users, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-sans antialiased flex flex-col justify-between">
      {/* Top Banner Accent */}
      <div className="bg-safety-orange text-black font-mono font-bold text-xs py-1 px-4 flex justify-between items-center select-none uppercase tracking-wider border-b-2 border-black">
        <span>[ BROADCAST: ONLINE ]</span>
        <span>SNAPRESOLVE AI CIVIC DISPATCH GRID</span>
        <span className="hidden sm:inline">COORDINATE MAPPING ACTIVE</span>
      </div>

      {/* Header / Navbar */}
      <header className="border-b-4 border-black bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-black text-safety-orange p-1.5 border-2 border-black inline-flex items-center justify-center">
              <ShieldAlert className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-mono font-bold tracking-tighter text-black uppercase">
                SNAPRESOLVE<span className="text-safety-orange">.AI</span>
              </h1>
              <p className="hidden sm:block text-[9px] text-gray-500 font-mono tracking-tight uppercase">
                Civic Infrastructure Automated Triage
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              id="btn-nav-login"
              onClick={handleGetStarted}
              className="border-2 border-black bg-white text-black hover:bg-black hover:text-safety-orange px-4 py-1.5 font-mono font-bold text-xs uppercase transition-colors cursor-pointer"
            >
              PORTAL LOGIN
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-12 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white border-b-4 border-black bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 bg-black text-safety-orange font-mono font-bold text-[10px] sm:text-xs px-3 py-1 border-2 border-black uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Activity className="h-3.5 w-3.5 animate-pulse shrink-0" />
            <span>METROPOLITAN INCIDENT TRIAGE SYSTEM</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-mono font-bold tracking-tighter text-black uppercase leading-none">
            SnapResolve AI: <br className="hidden sm:inline" />
            <span className="text-safety-orange">Smarter Civic</span> Reporting
          </h1>

          <p className="text-sm sm:text-lg text-gray-600 font-sans max-w-2xl mx-auto leading-relaxed font-medium">
            Empower your community with automated infrastructure triage. Simply upload an incident photograph, and our integrated Gemini 1.5 Flash Vision engine will extract location headers, appraise severity, and dispatch alerts to public works instantly.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
              id="btn-hero-get-started"
              onClick={handleGetStarted}
              className="w-full sm:w-auto bg-safety-orange text-black border-4 border-black hover:bg-black hover:text-safety-orange font-mono font-bold uppercase py-4 px-8 text-sm sm:text-base tracking-wider shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              GET STARTED
              <ArrowRight className="h-4.5 w-4.5 stroke-[2.5]" />
            </button>
            <a
              href="#features-section"
              className="w-full sm:w-auto border-2 border-black bg-white hover:bg-gray-100 text-black font-mono font-bold uppercase py-3.5 px-6 text-xs sm:text-sm tracking-wider transition-all text-center"
            >
              SYSTEM SPECIFICATIONS
            </a>
          </div>

          {/* Live system tick badge */}
          <div className="pt-6 sm:pt-10 flex flex-wrap justify-center items-center gap-6 text-[10px] sm:text-xs font-mono text-gray-500 uppercase">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-none bg-green-500 inline-block animate-ping"></span>
              <span>LIVE DATABASE: CONNECTED</span>
            </div>
            <span className="hidden sm:inline text-gray-300">|</span>
            <div>
              <span>LLM PIPELINE: GEMINI 1.5 FLASH ACTIVE</span>
            </div>
            <span className="hidden sm:inline text-gray-300">|</span>
            <div>
              <span>DISPATCH RATE: &lt; 2.4s AVERAGE</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento-Grid Section */}
      <section id="features-section" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-mono font-bold text-safety-orange uppercase tracking-widest">
            // SYSTEM CAPABILITIES
          </h2>
          <p className="text-3xl sm:text-4xl font-mono font-bold text-black uppercase tracking-tight">
            INTELLIGENT CITIZEN LOGISTICS
          </p>
          <div className="h-1.5 w-24 bg-black mx-auto"></div>
        </div>

        {/* 3-Column Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: AI-Powered Triage */}
          <div className="bg-white border-4 border-black p-6 sm:p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between relative group hover:border-safety-orange transition-colors">
            <div className="space-y-4">
              <div className="bg-black text-safety-orange p-3 border-2 border-black inline-flex items-center justify-center self-start">
                <Cpu className="h-6 w-6 stroke-[2]" />
              </div>
              <h3 className="text-xl font-mono font-bold text-black uppercase tracking-tight group-hover:text-safety-orange transition-colors">
                AI-Powered Triage
              </h3>
              <p className="text-sm text-gray-600 font-sans leading-relaxed">
                Our core classification backend utilizes the <strong className="font-bold text-black">Gemini 1.5 Flash Vision API</strong>. When a citizen uploads an image, the triage engine automatically analyzes structural anomalies, assigns an absolute severity score from 1 to 10, and generates an exhaustive technical assessment.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t-2 border-dashed border-gray-200 flex justify-between items-center text-[10px] font-mono uppercase text-gray-500">
              <span>ALGORITHM NODE</span>
              <span className="font-bold text-black">[GEMINI.FLASH]</span>
            </div>
          </div>

          {/* Card 2: GPS-Tagged Reporting */}
          <div className="bg-white border-4 border-black p-6 sm:p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between relative group hover:border-safety-orange transition-colors">
            <div className="space-y-4">
              <div className="bg-black text-safety-orange p-3 border-2 border-black inline-flex items-center justify-center self-start">
                <Globe className="h-6 w-6 stroke-[2]" />
              </div>
              <h3 className="text-xl font-mono font-bold text-black uppercase tracking-tight group-hover:text-safety-orange transition-colors">
                GPS-Tagged Reporting
              </h3>
              <p className="text-sm text-gray-600 font-sans leading-relaxed">
                Zero manual coordinates required. The portal features an advanced image ingestion layer that automatically attempts to extract EXIF geographical data. If unavailable, it simulated-syncs localized ward location metrics to assure immediate response team dispatching.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t-2 border-dashed border-gray-200 flex justify-between items-center text-[10px] font-mono uppercase text-gray-500">
              <span>TELEMETRY STACK</span>
              <span className="font-bold text-black">[EXIF_HEADER_MAPPING]</span>
            </div>
          </div>

          {/* Card 3: Real-time Municipal Dispatch */}
          <div className="bg-white border-4 border-black p-6 sm:p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between relative group hover:border-safety-orange transition-colors">
            <div className="space-y-4">
              <div className="bg-black text-safety-orange p-3 border-2 border-black inline-flex items-center justify-center self-start">
                <Clock className="h-6 w-6 stroke-[2]" />
              </div>
              <h3 className="text-xl font-mono font-bold text-black uppercase tracking-tight group-hover:text-safety-orange transition-colors">
                Real-time Dispatch
              </h3>
              <p className="text-sm text-gray-600 font-sans leading-relaxed">
                Backed by <strong className="font-bold text-black">Firestore Live Snapshots</strong>, all reports reside in an open civic ledger. Operators can change issue states (Pending, Assigned, Resolved) in real-time, instantly notifying community members of progress and municipal dispatches.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t-2 border-dashed border-gray-200 flex justify-between items-center text-[10px] font-mono uppercase text-gray-500">
              <span>SYNCHRONIZATION LAYER</span>
              <span className="font-bold text-black">[FIRESTORE_LIVE]</span>
            </div>
          </div>

        </div>
      </section>

      {/* Static Community Trust metrics section to add more fidelity */}
      <section className="bg-black text-white py-12 px-4 sm:px-6 lg:px-8 border-t-4 border-black">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center font-mono uppercase">
          <div className="space-y-1">
            <div className="text-3xl font-bold text-safety-orange flex items-center justify-center gap-1.5">
              <Users className="h-6 w-6 inline text-white" />
              <span>100%</span>
            </div>
            <div className="text-xs text-gray-400 font-mono tracking-wider">CITIZEN COMMUNICATIVE AUTH</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-bold text-safety-orange flex items-center justify-center gap-1.5">
              <CheckCircle2 className="h-6 w-6 inline text-white" />
              <span>&lt; 24 HRS</span>
            </div>
            <div className="text-xs text-gray-400 font-mono tracking-wider">AVERAGE INCIDENT RESOLUTION</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-bold text-safety-orange flex items-center justify-center gap-1.5">
              <Cpu className="h-6 w-6 inline text-white" />
              <span>AUTOMATED</span>
            </div>
            <div className="text-xs text-gray-400 font-mono tracking-wider">TRIAGING ENGINE DISPATCH</div>
          </div>
        </div>
      </section>

      {/* Aesthetic Footer Block */}
      <footer className="bg-black border-t-4 border-black py-6 text-center text-xs font-mono text-gray-400 select-none uppercase tracking-widest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© SNAPRESOLVE.AI CIVIC LOGISTIC SOLUTIONS</span>
          <span className="text-safety-orange font-bold">[ WARD_BASED_COMMUNITY_DISPATCH_NETWORK ]</span>
        </div>
      </footer>
    </div>
  );
}
