// src/components/NewReport.tsx
import React, { useState, useRef, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { Upload, Camera, AlertCircle, CheckCircle, RefreshCw, Cpu, Globe, MapPin, FileText, Info, Megaphone, Users } from 'lucide-react';
import { UserProfile, CivicCategory, ReportStatus, GPSCoordinates } from '../types';
import { ClusterService, formatDynamicLocation } from '../services/ClusterService';
import { MockGateway } from '../services/MockGateway';

interface NewReportProps {
  userProfile: UserProfile;
  onReportSubmitted: () => void;
}

export default function NewReport({ userProfile, onReportSubmitted }: NewReportProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [incidentDescription, setIncidentDescription] = useState('');
  
  // Geolocation states
  const [isGettingGps, setIsGettingGps] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<GPSCoordinates | null>(null);
  const [gpsSource, setGpsSource] = useState<'Sensors' | 'Fallback' | null>(null);
  const [gpsError, setGpsError] = useState('');

  // Backend API AI Triage states
  const [isTriaging, setIsTriaging] = useState(false);
  const [triageLogs, setTriageLogs] = useState<string[]>([]);
  const [triageResult, setTriageResult] = useState<{
    issue: string;
    category: CivicCategory;
    severity: number;
    technicalDescription: string;
    imageUrl: string;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    grievanceId: string;
    campaignHashtag: string;
    isClustered: boolean;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Default coordinate constants centered around Pune/PCMC district
  const PUNE_LAT_FALLBACK = 18.5204;
  const PUNE_LNG_FALLBACK = 73.8567;

  // Browser Geolocation API function
  const triggerBrowserGeolocation = () => {
    setIsGettingGps(true);
    setGpsError('');
    setGpsCoords(null);
    setGpsSource(null);

    if (!navigator.geolocation) {
      setGpsError('Browser does not support native Geolocation sensors.');
      applyFallbackCoordinates();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsCoords({
          latitude: parseFloat(position.coords.latitude.toFixed(6)),
          longitude: parseFloat(position.coords.longitude.toFixed(6))
        });
        setGpsSource('Sensors');
        setIsGettingGps(false);
      },
      (err) => {
        console.warn('Geolocation sensor acquisition failed:', err);
        let message = 'Sensor access denied.';
        if (err.code === err.PERMISSION_DENIED) {
          message = 'Location access permission was denied by client.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          message = 'Sensor position is currently unavailable.';
        } else if (err.code === err.TIMEOUT) {
          message = 'Sensor acquisition request timed out.';
        }
        setGpsError(message);
        applyFallbackCoordinates();
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  const applyFallbackCoordinates = () => {
    // Inject calibrated PMC/PCMC centroid coordinate fallback to maintain operation
    setGpsCoords({
      latitude: PUNE_LAT_FALLBACK,
      longitude: PUNE_LNG_FALLBACK
    });
    setGpsSource('Fallback');
    setIsGettingGps(false);
  };

  const handleFileSelection = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG/JPG/WEBP).');
      return;
    }
    setError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setTriageResult(null); // Reset previous triage
    
    // Automatically trigger Geolocation upon file upload
    triggerBrowserGeolocation();
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  // Run Gemini API triage through the Node.js Express Backend
  const handleAiTriage = async () => {
    if (!imageFile) return;
    if (!incidentDescription.trim()) {
      setError('Please provide a short incident description before running AI triage.');
      return;
    }
    setIsTriaging(true);
    setError('');
    setTriageLogs([]);

    const logList = [
      "[SYSTEM] Commencing image upload to triage dispatch grid...",
      "[SYSTEM] Binding client Geolocation parameters...",
      "[SYSTEM] Passing textual incident description to pipeline...",
      "[AI] Initializing Gemini 3.5 Flash Model context...",
      "[AI] Structuring engineering classification guidelines...",
      "[AI] Appraising structural anomalies and grading severity...",
      "[SYSTEM] Generating structured JSON dispatch specifications..."
    ];

    // Stream logs beautifully
    let logIndex = 0;
    const logInterval = setInterval(() => {
      if (logIndex < logList.length) {
        setTriageLogs(prev => [...prev, logList[logIndex]]);
        logIndex++;
      } else {
        clearInterval(logInterval);
      }
    }, 400);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('description', incidentDescription.trim());
      formData.append('latitude', String(gpsCoords?.latitude || PUNE_LAT_FALLBACK));
      formData.append('longitude', String(gpsCoords?.longitude || PUNE_LNG_FALLBACK));

      const response = await fetch('/api/report', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server returned an error status.');
      }

      const data = await response.json();
      
      // Stop logging interval and clear it
      clearInterval(logInterval);
      
      // Complete log stack
      setTriageLogs(prev => [
        ...prev,
        "[SYSTEM] Response parsed successfully.",
        `[STATUS] 200 OK - Classification Node Triaged Successfully.`
      ]);

      setTimeout(() => {
        setTriageResult({
          issue: data.triage.issue,
          category: data.triage.category,
          severity: data.triage.severity,
          technicalDescription: data.triage.technicalDescription,
          imageUrl: data.imageUrl // Server static URL
        });
        setIsTriaging(false);
      }, 500);

    } catch (err: any) {
      clearInterval(logInterval);
      console.error("Triage API error:", err);
      setError(err?.message || "Failed to communicate with SnapResolve Triage Node.");
      setIsTriaging(false);
    }
  };

  // Commit the complete report to Firestore
  const handleCommitReport = async () => {
    if (!triageResult || !gpsCoords) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const locationLabel = formatDynamicLocation(gpsCoords);

      const reportedBy = userProfile.fullName || 'Anonymous Citizen';
      const reportedByEmail = userProfile.email || '';
      const phoneNumber = userProfile.phoneNumber || '+91 99999 99999';
      const state = userProfile.state || 'Maharashtra';
      const district = userProfile.district || 'Pune Municipal Corporation (PMC)';

      const reportPayload = {
        issue: triageResult.issue || 'Unspecified Issue',
        category: triageResult.category,
        severity: triageResult.severity,
        technicalDescription: triageResult.technicalDescription || '',
        description: incidentDescription.trim() || 'No description provided',
        imageUrl: triageResult.imageUrl || '',
        status: 'Pending' as ReportStatus,
        state,
        district,
        ward: locationLabel,
        reportedBy,
        reportedByEmail,
        phoneNumber,
        gps: {
          latitude: Number(gpsCoords.latitude),
          longitude: Number(gpsCoords.longitude)
        },
        createdAt: new Date().toISOString(),
        clusterId: '',
        campaignHashtag: '',
        isClustered: false,
        grievanceId: ''
      };

      const requiredFields = ['issue', 'category', 'severity', 'technicalDescription', 'description', 'imageUrl', 'status', 'state', 'district', 'ward', 'reportedBy', 'reportedByEmail', 'phoneNumber', 'gps', 'createdAt'] as const;
      const undefinedFields = requiredFields.filter((field) => {
        const value = reportPayload[field];
        return value === undefined || value === null || value === '';
      });

      if (undefinedFields.length > 0) {
        throw new Error(`Report payload is missing required fields: ${undefinedFields.join(', ')}`);
      }

      const clusterResult = await ClusterService.findOrCreateCluster(gpsCoords, locationLabel);

      const finalPayload = {
        ...reportPayload,
        clusterId: clusterResult.clusterId,
        campaignHashtag: clusterResult.campaignHashtag,
        isClustered: clusterResult.isClustered
      };

      const docRef = await addDoc(collection(db, 'reports'), finalPayload);

      const grievanceId = await MockGateway.submitGrievance(docRef.id);

      const reportDocRef = doc(db, 'reports', docRef.id);
      await updateDoc(reportDocRef, { grievanceId });

      setSuccessInfo({
        grievanceId,
        campaignHashtag: clusterResult.campaignHashtag,
        isClustered: clusterResult.isClustered
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to commit report. Please verify connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setGpsCoords(null);
    setGpsSource(null);
    setGpsError('');
    setTriageResult(null);
    setSuccess(false);
    setError('');
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      <div className="bg-white border-4 border-black p-6 sm:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
        {/* Accent block */}
        <div className="absolute top-0 right-0 bg-safety-orange text-black font-mono font-bold text-[10px] px-3 py-1 border-b-2 border-l-2 border-black uppercase select-none">
          INTAKE TERMINAL
        </div>

        <h2 className="text-3xl font-mono font-bold text-black uppercase tracking-tight mb-2">
          CIVIC INTAKE & TRIAGE
        </h2>
        <p className="text-sm font-sans text-gray-600 mb-6 max-w-xl">
          Upload a high-fidelity image of a municipal infrastructure issue. The system will automatically acquire geographic coordinates and apply Gemini AI to categorize and analyze the incident.
        </p>

        {/* Bound User Location Banner (Informational - replacing manual entry) */}
        <div className="bg-gray-100 border-2 border-black p-3 font-mono text-xs mb-6 uppercase flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-bold">
            <MapPin className="h-4 w-4 text-safety-orange shrink-0" />
            <span>REPORT BINDING LOCATION</span>
          </div>
          <div className="text-gray-600 tracking-tight font-bold">
            {userProfile.state} <span className="text-black">/</span> {userProfile.district} <span className="text-black">/</span> <span className="text-safety-orange">{formatDynamicLocation(gpsCoords)}</span>
          </div>
        </div>

        {success && successInfo ? (
          <div className="my-6 border-4 border-black p-6 bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-6">
            <div className="flex items-center gap-3 border-b-4 border-black pb-4">
              <div className="bg-green-100 p-2 border-2 border-black">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-mono font-bold text-black uppercase">
                  Grievance Dispatched
                </h3>
                <p className="font-mono text-[10px] text-gray-500 uppercase">
                  MUNICIPAL CORE DATABASE SYNCHRONIZED
                </p>
              </div>
            </div>

            {/* In-depth Metadata Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Grievance Ticket Panel */}
              <div className="border-2 border-black p-4 bg-gray-50 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs text-gray-500 uppercase font-bold block mb-1">
                    OFFICIAL GRIEVANCE ID
                  </span>
                  <span className="font-mono text-lg font-extrabold text-black tracking-wide block">
                    {successInfo.grievanceId}
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-dashed border-gray-300 flex items-center justify-between text-[10px] font-mono font-bold">
                  <span className="text-gray-500">SYSTEM STATUS:</span>
                  <span className="text-yellow-600 uppercase bg-yellow-50 px-1.5 py-0.5 border border-yellow-300">
                    PENDING DISPATCH
                  </span>
                </div>
              </div>

              {/* Campaign Grouping Panel */}
              <div className="border-2 border-black p-4 bg-orange-50/10 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs text-gray-500 uppercase font-bold block mb-1">
                    COMMUNITY CAMPAIGN
                  </span>
                  <span className="font-mono text-lg font-extrabold text-safety-orange tracking-wide block">
                    {successInfo.campaignHashtag}
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-dashed border-gray-300 flex items-center justify-between text-[10px] font-mono font-bold">
                  <span className="text-gray-500">CAMPAIGN TYPE:</span>
                  {successInfo.isClustered ? (
                    <span className="text-blue-600 uppercase bg-blue-50 px-1.5 py-0.5 border border-blue-300 flex items-center gap-1">
                      <Users className="h-3 w-3" /> JOINED ACTIVE CLUSTER
                    </span>
                  ) : (
                    <span className="text-safety-orange uppercase bg-orange-50 px-1.5 py-0.5 border border-safety-orange flex items-center gap-1">
                      <Megaphone className="h-3 w-3" /> NEW INITIATED
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Informative text */}
            <div className="bg-gray-100 border border-black p-3 font-sans text-xs text-gray-700 leading-relaxed">
              <div className="font-mono font-bold text-[10px] text-black mb-1 flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-safety-orange" /> DEMO DISPATCH TELEMETRY ACTIVE
              </div>
              Your report has been successfully mapped and bound to this district. The automated gateway is now coordinating with PMC/PCMC repair teams. For presentation purposes, our status listener will automatically simulate full dispatch lifecycle transitions: <span className="font-bold text-black font-mono">Pending</span> → <span className="font-bold text-black font-mono">Assigned (In-Progress)</span> in 15s → <span className="font-bold text-black font-mono">Resolved</span> in 30s. Watch the live status update on the dashboard!
            </div>

            {/* Proceed CTA button */}
            <button
              id="btn-go-to-feed"
              onClick={onReportSubmitted}
              className="w-full bg-black text-safety-orange border-2 border-black hover:bg-safety-orange hover:text-black py-4 font-mono font-bold text-sm uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none transition-all cursor-pointer"
            >
              PROCEED TO REGIONAL DASHBOARD →
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1. Drag & Drop Upload Zone */}
            {!imagePreview ? (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerFileInput}
                className={`border-4 border-dashed cursor-pointer py-12 px-6 flex flex-col items-center justify-center transition-all bg-gray-50 text-center ${
                  dragActive 
                    ? 'border-safety-orange bg-orange-50/30' 
                    : 'border-black hover:border-safety-orange hover:bg-gray-100/50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileInputChange}
                  accept="image/*"
                  className="hidden"
                />

                <div className="bg-black text-white p-4 border-2 border-black mb-4">
                  <Upload className="h-8 w-8 text-safety-orange" />
                </div>
                <p className="font-mono font-bold text-base text-black uppercase">
                  DRAG & DROP REPORT IMAGE
                </p>
                <p className="text-xs text-gray-500 mt-1 uppercase font-mono">
                  OR CLICK TO EXPLORE DIRECTORY
                </p>
                <p className="text-[10px] text-gray-400 mt-3">
                  SUPPORTS JPEG, PNG, WEBP UP TO 10MB
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-2 border-black p-4 bg-gray-50">
                {/* Image Preview Side */}
                <div className="relative border-2 border-black bg-black h-64 md:h-auto overflow-hidden group">
                  <img
                    referrerPolicy="no-referrer"
                    src={imagePreview}
                    alt="Report preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <button
                      id="btn-change-image"
                      onClick={handleReset}
                      className="bg-black text-safety-orange border-2 border-safety-orange py-2 px-4 font-mono font-bold text-xs uppercase cursor-pointer"
                    >
                      Change Image
                    </button>
                  </div>
                </div>

                {/* Extraction Metadata Panel */}
                <div className="flex flex-col justify-between py-2">
                  <div className="space-y-4">
                    <h4 className="font-mono font-bold text-sm text-black uppercase border-b-2 border-black pb-1">
                      ASSET INGESTION STATS
                    </h4>

                    {/* Metadata Items */}
                    <div className="space-y-2">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-gray-500">FILE NAME:</span>
                        <span className="text-black truncate max-w-[150px] font-bold">
                          {imageFile?.name}
                        </span>
                      </div>
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-gray-500">FILE SIZE:</span>
                        <span className="text-black font-bold">
                          {imageFile ? (imageFile.size / (1024 * 1024)).toFixed(2) : 0} MB
                        </span>
                      </div>
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-gray-500">REPORTER:</span>
                        <span className="text-black font-bold uppercase truncate max-w-[150px]">
                          {userProfile.fullName}
                        </span>
                      </div>
                    </div>

                    {/* GPS Sensors Extractor Block */}
                    <div className="border-2 border-black bg-white p-3 font-mono">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Globe className={`h-4 w-4 ${isGettingGps ? 'animate-spin text-safety-orange' : 'text-black'}`} />
                          <span className="text-xs font-bold uppercase">BROWSER GEOLOCATION</span>
                        </div>
                        <button
                          type="button"
                          disabled={isGettingGps}
                          onClick={triggerBrowserGeolocation}
                          title="Re-acquire coordinates"
                          className="text-[9px] border border-black px-1.5 py-0.5 hover:bg-black hover:text-safety-orange transition-colors cursor-pointer uppercase font-bold"
                        >
                          Refresh GPS
                        </button>
                      </div>

                      {isGettingGps ? (
                        <div className="text-[10px] text-gray-500 uppercase animate-pulse flex items-center gap-1.5">
                          <RefreshCw className="h-3 w-3 animate-spin text-safety-orange" />
                          <span>Acquiring active browser GPS satellite fix...</span>
                        </div>
                      ) : gpsCoords ? (
                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center gap-1 text-black font-bold">
                            <MapPin className="h-3 w-3 text-safety-orange shrink-0" />
                            LAT: {gpsCoords.latitude}° N
                          </div>
                          <div className="flex items-center gap-1 text-black font-bold pl-4">
                            LNG: {gpsCoords.longitude}° E
                          </div>
                          <div className="flex justify-between items-center pt-1 border-t border-dashed border-gray-200 text-[9px] font-bold">
                            <span className={gpsSource === 'Sensors' ? 'text-green-600' : 'text-orange-600'}>
                              {gpsSource === 'Sensors' ? '✔ AUTOMATIC SENSOR MATCH' : '⚠ FALLBACK CALIBRATION'}
                            </span>
                            {gpsError && (
                              <span className="text-gray-400 font-normal normal-case italic shrink-0">
                                ({gpsError})
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-red-600 uppercase">
                          No coordinate stamp loaded.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Textarea for Incident Description */}
            {imagePreview && (
              <div className="space-y-2">
                <label className="block text-xs font-mono font-bold text-black uppercase flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-safety-orange" />
                  <span>INCIDENT DESCRIPTION *</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={incidentDescription}
                  onChange={(e) => setIncidentDescription(e.target.value)}
                  placeholder="Provide precise details of the observed infrastructure hazard (e.g., 'Large deep pothole on the main road turning right after PCMC ward office, obstructing two-wheeler traffic.')"
                  className="w-full bg-white text-black border-2 border-black p-3 font-mono text-xs placeholder-gray-400 focus:outline-none focus:border-safety-orange focus:bg-orange-50/10 resize-none"
                />
                <p className="text-[10px] text-gray-400 uppercase font-mono">
                  * This description is combined with GPS coordinates to prime the Gemini Flash analysis.
                </p>
              </div>
            )}

            {/* Run Triage trigger button */}
            {imagePreview && !triageResult && !isTriaging && (
              <button
                id="btn-run-triage"
                type="button"
                onClick={handleAiTriage}
                disabled={isGettingGps || !incidentDescription.trim()}
                className="w-full bg-black text-safety-orange border-2 border-black hover:bg-safety-orange hover:text-black hover:shadow-none font-mono font-bold uppercase py-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Cpu className="h-4.5 w-4.5 stroke-[2.5]" />
                INITIATE AI TRIAGE ANALYSIS
              </button>
            )}

            {/* 3. Loading Triage State Terminal */}
            {isTriaging && (
              <div className="bg-black text-green-400 p-4 border-4 border-black font-mono text-xs space-y-2 rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center justify-between border-b border-green-800 pb-2 mb-2">
                  <span className="font-bold flex items-center gap-2">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    AI CLASSIFICATION PIPELINE ACTIVE
                  </span>
                  <span className="bg-green-900/50 text-green-300 px-1.5 py-0.5 text-[10px]">
                    GEMINI_3.5_FLASH
                  </span>
                </div>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {triageLogs.map((log, index) => (
                    <div key={index} className="leading-relaxed">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Triage Report Preview & Manual Review */}
            {triageResult && !isTriaging && (
              <div className="border-4 border-black p-5 bg-white space-y-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex flex-wrap items-center justify-between border-b-2 border-black pb-3 gap-2">
                  <h3 className="font-mono font-bold text-lg text-black uppercase">
                    AI CLASSIFICATION RESULTS
                  </h3>
                  <div className="flex gap-2">
                    <span className="bg-black text-safety-orange text-xs font-mono font-bold px-2 py-1">
                      {triageResult.category}
                    </span>
                    <span className="bg-red-100 text-red-900 text-xs font-mono font-bold px-2 py-1 border border-red-400">
                      SEVERITY: {triageResult.severity}/10
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1 space-y-3 font-mono text-xs">
                    <div>
                      <div className="text-gray-500 uppercase">IDENTIFIED ISSUE:</div>
                      <div className="text-sm font-bold text-black uppercase mt-0.5">
                        {triageResult.issue}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 uppercase">MUNICIPAL DEPT:</div>
                      <div className="text-sm font-bold text-black uppercase mt-0.5">
                        {triageResult.category === 'Public Works' && '⚒ Public Works'}
                        {triageResult.category === 'Sanitation' && '♻ Sanitation'}
                        {triageResult.category === 'Electricity' && '⚡ Electricity'}
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <div className="font-mono text-xs text-gray-500 uppercase">
                      TECHNICAL ASSESSMENT & DESCRIPTION:
                    </div>
                    <p className="text-sm font-sans text-gray-800 leading-relaxed bg-gray-50 p-3 border-l-4 border-safety-orange font-medium">
                      {triageResult.technicalDescription}
                    </p>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-100 border-2 border-red-600 text-red-900 px-4 py-3 font-mono text-xs uppercase flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Final Submit / Recalibrate Controls */}
                <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t-2 border-dashed border-gray-200">
                  <button
                    id="btn-re-triage"
                    onClick={handleAiTriage}
                    className="flex-1 border-2 border-black bg-white hover:bg-gray-100 text-black py-3 font-mono font-bold text-xs uppercase transition-colors cursor-pointer flex items-center justify-center gap-1"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    RE-ANALYZE REPORT
                  </button>
                  <button
                    id="btn-commit-report"
                    onClick={handleCommitReport}
                    disabled={isSubmitting}
                    className="flex-1 bg-safety-orange text-black border-2 border-black hover:bg-black hover:text-safety-orange py-3 font-mono font-bold text-xs uppercase transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-none cursor-pointer disabled:opacity-50 flex items-center justify-center"
                  >
                    {isSubmitting ? 'COMMITTING TO REGISTER...' : 'COMMIT REPORT TO FEED'}
                  </button>
                </div>
              </div>
            )}

            {error && !triageResult && !isTriaging && (
              <div className="bg-red-100 border-2 border-red-600 text-red-900 px-4 py-3 font-mono text-xs uppercase flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
