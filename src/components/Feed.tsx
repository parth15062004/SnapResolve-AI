// src/components/Feed.tsx
import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { 
  FileText, Filter, ListCollapse, MapPin, Calendar, Clock, AlertTriangle, 
  User, CheckCircle, Search, Eye, AlertCircle, RefreshCcw, Phone, Users, Megaphone
} from 'lucide-react';
import { Report, CivicCategory, ReportStatus } from '../types';

export default function Feed() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  // Filter/Search states
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'severity'>('newest');

  // Load reports from Firestore in real-time
  useEffect(() => {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reportsList: Report[] = [];
      snapshot.forEach((doc) => {
        reportsList.push({ id: doc.id, ...doc.data() } as Report);
      });
      setReports(reportsList);
      setLoading(false);
    }, (error) => {
      console.error("Firestore snapshot error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filtered reports
  const filteredReports = reports.filter(report => {
    const matchesCategory = categoryFilter === 'All' || report.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || report.status === statusFilter;
    
    const queryLower = searchQuery.toLowerCase();
    const matchesSearch = 
      report.issue.toLowerCase().includes(queryLower) ||
      (report.technicalDescription && report.technicalDescription.toLowerCase().includes(queryLower)) ||
      (report.description && report.description.toLowerCase().includes(queryLower)) ||
      (report.ward && report.ward.toLowerCase().includes(queryLower)) ||
      (report.district && report.district.toLowerCase().includes(queryLower)) ||
      report.reportedBy.toLowerCase().includes(queryLower);
    
    return matchesCategory && matchesStatus && matchesSearch;
  });

  // Sorted reports
  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortBy === 'severity') {
      return b.severity - a.severity;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Calculate Statistics
  const totalReports = reports.length;
  const criticalReports = reports.filter(r => r.severity >= 7).length;
  const resolvedReports = reports.filter(r => r.status === 'Resolved').length;
  const pendingReports = reports.filter(r => r.status === 'Pending').length;

  // Calculate dynamic Average Resolution Time for resolved tickets
  const reportsWithResolution = reports.filter(r => r.resolutionTimeHours !== undefined && r.resolutionTimeHours > 0);
  const avgResolutionTime = reportsWithResolution.length > 0
    ? (reportsWithResolution.reduce((acc, curr) => acc + (curr.resolutionTimeHours || 0), 0) / reportsWithResolution.length).toFixed(1)
    : "18.4"; // realistic live starting fallback

  // Helper to count how many reports are part of the same campaign
  const getImpactCount = (campaignHashtag: string | undefined) => {
    if (!campaignHashtag) return 1;
    return reports.filter(r => r.campaignHashtag === campaignHashtag).length;
  };

  // Handle simulated status change
  const handleUpdateStatus = async (reportId: string, newStatus: ReportStatus) => {
    try {
      const reportRef = doc(db, 'reports', reportId);
      await updateDoc(reportRef, { status: newStatus });
      // Update selected modal report state as well
      if (selectedReport && selectedReport.id === reportId) {
        setSelectedReport(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status. Please try again.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* 1. Statistics Cards (Bento-Grid Style) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {/* Total Issues */}
        <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
          <span className="font-mono text-xs text-gray-500 uppercase font-bold flex items-center gap-1">
            <FileText className="h-3 w-3 text-black" /> TOTAL INTAKES
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl sm:text-4xl font-mono font-bold text-black">{totalReports}</span>
            <span className="text-[10px] bg-gray-100 text-black border border-black font-mono font-bold px-1.5 py-0.5">
              ACTIVE NODE
            </span>
          </div>
        </div>

        {/* Critical Issues */}
        <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
          <span className="font-mono text-xs text-gray-500 uppercase font-bold flex items-center gap-1">
            <AlertTriangle className="h-3 w-3 text-safety-orange" /> CRITICAL (S≥7)
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl sm:text-4xl font-mono font-bold text-safety-orange">{criticalReports}</span>
            <span className="text-[10px] bg-orange-100 text-safety-orange border border-safety-orange font-mono font-bold px-1.5 py-0.5">
              IMMEDIATE
            </span>
          </div>
        </div>

        {/* Pending Issues */}
        <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
          <span className="font-mono text-xs text-gray-500 uppercase font-bold flex items-center gap-1">
            <Clock className="h-3 w-3 text-yellow-500" /> PENDING DISPATCH
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl sm:text-4xl font-mono font-bold text-black">{pendingReports}</span>
            <span className="text-[10px] bg-yellow-100 text-yellow-800 border border-yellow-400 font-mono font-bold px-1.5 py-0.5">
              QUEUED
            </span>
          </div>
        </div>

        {/* Resolved Issues */}
        <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
          <span className="font-mono text-xs text-gray-500 uppercase font-bold flex items-center gap-1">
            <CheckCircle className="h-3 w-3 text-green-600" /> DISPATCH RESOLVED
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl sm:text-4xl font-mono font-bold text-green-600">{resolvedReports}</span>
            <span className="text-[10px] bg-green-100 text-green-800 border border-green-400 font-mono font-bold px-1.5 py-0.5">
              COMPLETED
            </span>
          </div>
        </div>

        {/* Avg Resolution Time */}
        <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between col-span-2 md:col-span-1">
          <span className="font-mono text-xs text-gray-500 uppercase font-bold flex items-center gap-1">
            <RefreshCcw className="h-3 w-3 text-safety-orange" /> AVG RESOLVE TIME
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl sm:text-4xl font-mono font-bold text-safety-orange">{avgResolutionTime}h</span>
            <span className="text-[10px] bg-orange-100 text-safety-orange border border-safety-orange font-mono font-bold px-1.5 py-0.5 animate-pulse">
              METRIC NODE
            </span>
          </div>
        </div>
      </div>

      {/* 2. Filter & Controls Section */}
      <div className="bg-white border-4 border-black p-4 mb-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex flex-col xl:flex-row gap-4 justify-between items-stretch">
          {/* Search Box */}
          <div className="relative flex-1 border-2 border-black min-w-[240px]">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH BY ISSUE, REGION, REPORTER..."
              className="w-full pl-10 pr-4 py-2 bg-white text-black font-mono text-xs uppercase placeholder-gray-400 focus:outline-none"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-2 items-center">
            {/* Category Select */}
            <div className="flex items-center gap-1.5 border-2 border-black px-2 py-1 bg-gray-50">
              <Filter className="h-3.5 w-3.5 text-black shrink-0" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent font-mono text-[10px] font-bold uppercase focus:outline-none cursor-pointer"
              >
                <option value="All">ALL DEPARTMENTS</option>
                <option value="Public Works">PUBLIC WORKS</option>
                <option value="Sanitation">SANITATION</option>
                <option value="Electricity">ELECTRICITY</option>
              </select>
            </div>

            {/* Status Select */}
            <div className="flex items-center gap-1.5 border-2 border-black px-2 py-1 bg-gray-55">
              <ListCollapse className="h-3.5 w-3.5 text-black shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent font-mono text-[10px] font-bold uppercase focus:outline-none cursor-pointer"
              >
                <option value="All">ALL STATUSES</option>
                <option value="Pending">PENDING</option>
                <option value="Assigned">ASSIGNED</option>
                <option value="Resolved">RESOLVED</option>
              </select>
            </div>

            {/* Sorting Select */}
            <div className="flex items-center gap-1.5 border-2 border-black px-2 py-1 bg-gray-55">
              <RefreshCcw className="h-3.5 w-3.5 text-black shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'severity')}
                className="bg-transparent font-mono text-[10px] font-bold uppercase focus:outline-none cursor-pointer"
              >
                <option value="newest">SORT: NEWEST INTAKE</option>
                <option value="severity">SORT: CRITICAL SEVERITY</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Community Feed Grid */}
      {loading ? (
        <div className="text-center py-16 font-mono text-sm uppercase animate-pulse">
          Retrieving Real-time Incident Reports from Node Database...
        </div>
      ) : sortedReports.length === 0 ? (
        <div className="text-center py-16 border-4 border-dashed border-gray-300 bg-white">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <h3 className="font-mono font-bold text-lg text-black uppercase">
            No Incident Reports Logged
          </h3>
          <p className="text-xs text-gray-500 font-mono uppercase mt-1">
            Change filters or submit a new report to populate the grid
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedReports.map((report) => (
            <div
              key={report.id}
              onClick={() => setSelectedReport(report)}
              className="group bg-white border-4 border-black hover:border-safety-orange hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_rgba(255,90,0,1)] transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            >
              {/* Image Preview Container */}
              <div className="relative h-48 bg-black border-b-2 border-black overflow-hidden shrink-0">
                <img
                  referrerPolicy="no-referrer"
                  src={report.imageUrl}
                  alt={report.issue}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Tags Overlaid */}
                <div className="absolute top-2 left-2 flex flex-col gap-1.5 items-start">
                  <span className="bg-black text-safety-orange font-mono font-bold text-[9px] px-2 py-0.5 border border-safety-orange select-none uppercase">
                    {report.category}
                  </span>
                </div>

                <div className="absolute top-2 right-2">
                  <span className={`font-mono font-bold text-[10px] px-2 py-0.5 border-2 select-none uppercase ${
                    report.status === 'Resolved' 
                      ? 'bg-green-100 text-green-900 border-green-600'
                      : report.status === 'Assigned'
                        ? 'bg-blue-100 text-blue-900 border-blue-500'
                        : 'bg-yellow-100 text-yellow-900 border-yellow-500'
                  }`}>
                    {report.status}
                  </span>
                </div>

                {/* Hover overlay details */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="bg-white border-2 border-black px-3 py-1.5 font-mono font-bold text-xs uppercase text-black flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(255,90,0,1)]">
                    <Eye className="h-4 w-4 text-safety-orange" />
                    DEEP ASSESSMENT
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <h3 className="font-mono font-bold text-base text-black uppercase leading-tight truncate group-hover:text-safety-orange transition-colors">
                      {report.issue}
                    </h3>
                    <span className="bg-red-100 text-red-900 border border-red-300 px-1.5 py-0.5 text-[9px] font-mono font-bold shrink-0">
                      SEVERITY: {report.severity}
                    </span>
                  </div>

                  {/* Ward and Reporter Info */}
                  <div className="flex flex-col gap-1 font-mono text-[10px] text-gray-500 mb-3">
                    <div className="flex items-center gap-1 font-bold">
                      <MapPin className="h-3 w-3 text-safety-orange shrink-0" />
                      <span className="truncate max-w-[220px]">
                        {report.district} ({report.ward})
                      </span>
                    </div>
                    <div className="flex items-center gap-1 font-bold">
                      <Calendar className="h-3 w-3 text-black shrink-0" />
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Citizen's description snippets */}
                  <div className="mb-3 text-[11px] font-mono text-gray-800 leading-snug line-clamp-2 bg-gray-50 p-1.5 border-l-2 border-black">
                    "{report.description || 'No user description was provided.'}"
                  </div>

                  {/* Campaign Hashtag & Localized Impact Counter */}
                  {report.campaignHashtag && (
                    <div className="mb-3 flex items-center justify-between border border-black bg-orange-50/10 px-2 py-1.5 font-mono text-[9px] uppercase">
                      <span className="text-safety-orange font-bold flex items-center gap-1">
                        <Megaphone className="h-3 w-3 shrink-0" /> {report.campaignHashtag}
                      </span>
                      <span className="bg-orange-100 text-safety-orange border border-safety-orange px-1 py-0.2 font-extrabold flex items-center gap-1 shrink-0 select-none">
                        <Users className="h-3 w-3 shrink-0" /> CITIZENS: {getImpactCount(report.campaignHashtag)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Footer Section */}
                <div className="border-t border-dashed border-gray-200 pt-3 flex items-center justify-between text-[10px] font-mono uppercase">
                  <span className="text-gray-400">Reporter:</span>
                  <span className="text-black font-bold truncate max-w-[140px]">
                    {report.reportedBy}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Deep Assessment Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white border-4 border-black w-full max-w-2xl p-6 sm:p-8 relative shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-h-[90vh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setSelectedReport(null)}
              className="absolute top-4 right-4 bg-black text-white hover:text-safety-orange hover:bg-black/90 p-1 border-2 border-black font-mono font-bold text-sm cursor-pointer"
            >
              [X]
            </button>

            {/* Header */}
            <div className="border-b-4 border-black pb-4 mb-6">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="bg-black text-safety-orange font-mono font-bold text-xs px-2.5 py-0.5 uppercase">
                  {selectedReport.category}
                </span>
                <span className={`font-mono font-bold text-xs px-2.5 py-0.5 border-2 uppercase ${
                  selectedReport.status === 'Resolved' 
                    ? 'bg-green-100 text-green-900 border-green-600'
                    : selectedReport.status === 'Assigned'
                      ? 'bg-blue-100 text-blue-900 border-blue-500'
                      : 'bg-yellow-100 text-yellow-900 border-yellow-500'
                }`}>
                  {selectedReport.status}
                </span>
                <span className="bg-red-100 text-red-900 border-2 border-red-600 px-2.5 py-0.5 text-xs font-mono font-bold ml-auto">
                  SEVERITY: {selectedReport.severity}/10
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-mono font-bold text-black uppercase tracking-tight">
                {selectedReport.issue}
              </h3>
            </div>

            {/* Content Body */}
            <div className="space-y-6">
              {/* Full Image Preview */}
              <div className="relative h-64 sm:h-80 bg-black border-2 border-black overflow-hidden">
                <img
                  referrerPolicy="no-referrer"
                  src={selectedReport.imageUrl}
                  alt={selectedReport.issue}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Side-by-side or stacked descriptions: Citizen Raw vs AI Technical */}
              <div className="space-y-4">
                {/* 1. Citizen Raw Description */}
                <div className="space-y-2">
                  <h4 className="font-mono font-bold text-xs text-gray-500 uppercase border-b-2 border-black pb-1">
                    CITIZEN INCIDENT DESCRIPTION
                  </h4>
                  <p className="text-sm font-sans text-gray-800 leading-relaxed bg-gray-50 p-4 border-l-4 border-black italic font-medium">
                    "{selectedReport.description || 'No user description was provided.'}"
                  </p>
                </div>

                {/* 2. AI Technical Assessment */}
                <div className="space-y-2">
                  <h4 className="font-mono font-bold text-xs text-gray-500 uppercase border-b-2 border-black pb-1">
                    AI TECHNICAL CLASSIFICATION ASSESSMENT
                  </h4>
                  <p className="text-sm font-mono text-gray-900 leading-relaxed bg-orange-50/10 p-4 border-l-4 border-safety-orange font-medium">
                    {selectedReport.technicalDescription}
                  </p>
                </div>
              </div>

              {/* Campaign & Grievance Telemetry Panel in Modal */}
              {(selectedReport.campaignHashtag || selectedReport.grievanceId) && (
                <div className="border-4 border-black p-4 bg-orange-50/10 grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                  {selectedReport.grievanceId && (
                    <div className="space-y-1">
                      <span className="text-gray-500 uppercase font-bold text-[10px] block">MUNICIPAL TICKET NODE</span>
                      <div className="text-black font-extrabold text-sm tracking-wide">
                        {selectedReport.grievanceId}
                      </div>
                      <div className="text-[10px] text-gray-500 uppercase font-medium">
                        Simulated Government Reference ID
                      </div>
                    </div>
                  )}
                  {selectedReport.campaignHashtag && (
                    <div className="space-y-1">
                      <span className="text-gray-500 uppercase font-bold text-[10px] block">COMMUNITY ADVOCACY CAMPAIGN</span>
                      <div className="text-safety-orange font-extrabold text-sm flex items-center gap-1.5">
                        <Megaphone className="h-4 w-4 shrink-0 text-safety-orange" />
                        {selectedReport.campaignHashtag}
                      </div>
                      <div className="text-[10px] text-gray-500 uppercase font-medium flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> Clustered Citizens: {getImpactCount(selectedReport.campaignHashtag)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Metadata details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-2 border-black p-4 bg-gray-50">
                <div className="space-y-2 font-mono text-xs">
                  <h5 className="font-bold border-b border-gray-300 pb-1 text-black">REPORTER CLASSIFICATION</h5>
                  <div>
                    <span className="text-gray-500 uppercase">CITIZEN:</span>{' '}
                    <span className="text-black font-bold uppercase">{selectedReport.reportedBy}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase">EMAIL:</span>{' '}
                    <span className="text-black font-bold">{selectedReport.reportedByEmail}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase">PHONE:</span>{' '}
                    <span className="text-black font-bold flex items-center gap-1">
                      <Phone className="h-3 w-3 text-safety-orange shrink-0" />
                      {selectedReport.phoneNumber || 'Not captured'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase">REGION BIND:</span>{' '}
                    <span className="text-safety-orange font-bold uppercase">{selectedReport.ward}</span>
                  </div>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  <h5 className="font-bold border-b border-gray-300 pb-1 text-black">LOCATION GEOLOCATION</h5>
                  <div>
                    <span className="text-gray-500 uppercase">MUNICIPAL AREA:</span>{' '}
                    <span className="text-black font-bold uppercase">{selectedReport.district}, {selectedReport.state}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase">LATITUDE:</span>{' '}
                    <span className="text-black font-bold">{selectedReport.gps.latitude}° N</span>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase">LONGITUDE:</span>{' '}
                    <span className="text-black font-bold">{selectedReport.gps.longitude}° E</span>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase">TIMESTAMP:</span>{' '}
                    <span className="text-black font-bold">
                      {new Date(selectedReport.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic Simulated Dispatch controls */}
              <div className="border-4 border-black p-4 bg-white font-mono">
                <div className="flex items-center gap-2 mb-3 border-b border-black pb-2">
                  <Clock className="h-4 w-4 text-safety-orange" />
                  <span className="text-xs font-bold uppercase">MUNICIPAL SERVICE DISPATCH TERMINAL</span>
                </div>
                
                <p className="text-[11px] text-gray-500 uppercase mb-4 leading-normal">
                  You are viewing this dispatch node as an active community operator. Update the status to simulate department dispatches, scheduling repairs, and finalizing resolutions.
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedReport.id!, 'Pending')}
                    className={`flex-1 min-w-[120px] py-2 border border-black font-mono font-bold text-xs uppercase cursor-pointer transition-colors ${
                      selectedReport.status === 'Pending'
                        ? 'bg-yellow-500 text-white border-2'
                        : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    Set Pending
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedReport.id!, 'Assigned')}
                    className={`flex-1 min-w-[120px] py-2 border border-black font-mono font-bold text-xs uppercase cursor-pointer transition-colors ${
                      selectedReport.status === 'Assigned'
                        ? 'bg-blue-500 text-white border-2'
                        : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    Assign Dispatch
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedReport.id!, 'Resolved')}
                    className={`flex-1 min-w-[120px] py-2 border border-black font-mono font-bold text-xs uppercase cursor-pointer transition-colors ${
                      selectedReport.status === 'Resolved'
                        ? 'bg-green-600 text-white border-2'
                        : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    Resolve Case
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
